-- 20261210160000_gate_long_term_qualification.sql
--
-- Owner 裁决（2026-12-10，续 20261210120000）：资格失效只由内容/依赖变化触发，不按日历；
-- 复审条件经 Owner 确认为五类——content_changed / dependency_changed /
-- rights_or_scope_changed / purpose_or_consumer_changed / policy_version_changed。
--
-- 设计依据：
--   · `G0-G5_MACHINE_GATE_CONTRACT_V3.0.md:22` QualificationDecision 须含
--     `valid_from, valid_until_or_long_term_basis` —— 允许「到期日」或「长期依据」二选一。
--   · `MoHen_Data_Production_Protocol.md:36` 「有效区间带时区，长期资格须依据与复审条件；
--     缺值、非法区间、到期、消费者/用途错配均失败关闭。」
--   · `MHKA-03:55` 依赖变化按依赖精准失效，未知依赖先阻断。
--
-- 本迁移做两件事（不改表结构，两列 `gate_audits.long_term_basis`/`valid_until` 生产已存在且可空）：
--   1) `control.sign_gate_candidate`：允许不设到期日（长期资格），此时必须带
--      `p_receipt.long_term_basis = {basis, re_review_on[]}`，取值只允许上述五类；
--      设到期日时仍校验该门 `max_validity` 上限（保险上限，不是强制租期）。
--      长期资格写入 `gate_audits.long_term_basis`，`qualification_current.valid_until` 写 `infinity`。
--   2) `control.read_gate_stage_qualification`：移除 `g.valid_until>clock_timestamp()`
--      这条残留的日历过滤。内容/依赖判据仍完整生效——同一定义第 36 行调用
--      `control.qualification_allows`，其内部调用已内容绑定的
--      `control.current_qualification_is_valid`（20261210120000）。
--
-- 不做的事：不新增撤权能力、不改 reviewer 绑定校验、不改候选/审计写入路径、
-- 不改变 `decision_origin`/`result`/`current_valid` 语义、不触碰历史 711 行无身份记录。
-- 回滚：supabase/rollback/20261210160000_gate_long_term_qualification.rollback.sql

begin;

CREATE OR REPLACE FUNCTION control.sign_gate_candidate(p_candidate uuid, p_request uuid, p_result text, p_rule text, p_until timestamp with time zone, p_receipt jsonb, p_expected uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog'
 SET jit TO 'off'
AS $function$
declare
 c control.gate_candidates; p control.gate_policy_versions; previous control.gate_audits;
 principal uuid; actor name; current_id uuid; new_id uuid; fingerprint text; key_text text;
 v_until timestamptz; v_basis jsonb;
begin
 principal:=control.current_app_user_id();
 actor:=coalesce(nullif(current_setting('role',true),'none'),session_user)::name;
 if principal is null then raise exception 'REVIEWER_IDENTITY_REQUIRED'; end if;
 if not pg_has_role(actor,'mohen_gate_signer','MEMBER') or exists(select from pg_roles where rolname=actor and (rolsuper or rolbypassrls)) then raise exception 'REVIEWER_DB_IDENTITY_INVALID'; end if;
 select * into c from control.gate_candidates where candidate_id=p_candidate;
 if not found then raise exception 'GATE_CANDIDATE_NOT_FOUND'; end if;
 if actor=c.producer_identity::name then raise exception 'PRODUCER_CANNOT_SIGN'; end if;
 -- 授权判定：精确范围（原语义）或规则范围（只对库里真实存在的 Studio 项目成立）。
 if not exists(select from control.gate_reviewer_bindings b where b.reviewer_user_id=principal and b.db_identity=actor
  and b.gate_code=c.gate_code and b.purpose_namespace=c.purpose_namespace and b.purpose_code=c.purpose_code
  and b.purpose_version=c.purpose_version and b.consumer=c.consumer
  and (b.allowed_scope @> c.allowed_scope or (
        b.allowed_scope->>'scope_kind'='studio_project'
        and exists(select from source.source_needs sn
                    where sn.project_id::text=c.allowed_scope->>'project_id')))
  and b.active and now()>=b.valid_from and now()<b.valid_until) then raise exception 'REVIEWER_BINDING_REQUIRED'; end if;
 select * into p from control.gate_policy_versions where gate_code=c.gate_code and rule_version=p_rule and enabled;
 if not found then raise exception 'GATE_POLICY_NOT_ACTIVE'; end if;
 if p_request is null or p_result not in ('PASS','HOLD','REJECT') or p_result is null then raise exception 'GATE_DECISION_INVALID'; end if;
 -- 有效期两条路径（设计依据：G0-G5 合同 :22 `valid_until_or_long_term_basis`；
 -- MoHen_Data_Production_Protocol.md:36「长期资格须依据与复审条件」）：
 -- ①显式设到期日：仍须落在该门政策的 max_validity 以内（保险上限，不是强制租期）；
 -- ②不设到期日（长期资格）：必须给出依据 + 复审条件，失效只由内容/依赖变化触发。
 if p_until is null then
  if p_receipt is null or jsonb_typeof(p_receipt)<>'object' then raise exception 'REVIEW_RECEIPT_INVALID'; end if;
  v_basis:=p_receipt->'long_term_basis';
  if jsonb_typeof(v_basis) is distinct from 'object'
   or length(coalesce(v_basis->>'basis',''))=0
   or jsonb_typeof(v_basis->'re_review_on') is distinct from 'array'
   or jsonb_array_length(v_basis->'re_review_on')=0 then raise exception 'LONG_TERM_BASIS_REQUIRED'; end if;
  if exists(select from jsonb_array_elements_text(v_basis->'re_review_on') x where x not in
    ('content_changed','dependency_changed','rights_or_scope_changed','purpose_or_consumer_changed','policy_version_changed'))
    then raise exception 'LONG_TERM_RE_REVIEW_CONDITION_INVALID'; end if;
  v_until:=null;
 else
  if p_until<=now() or p_until>now()+p.max_validity then raise exception 'QUALIFICATION_VALIDITY_INVALID'; end if;
  v_until:=p_until; v_basis:=null;
 end if;
 if p_receipt is null or jsonb_typeof(p_receipt)<>'object' or length(coalesce(p_receipt->>'rationale',''))=0
  or p_receipt->'evidence_refs' is distinct from c.evidence_refs
  or exists(select from unnest(p.required_checks) required where
    jsonb_typeof(p_receipt->'checks'->required) is distinct from 'boolean'
    or (p_result='PASS' and p_receipt->'checks'->required is distinct from 'true'::jsonb))
 then raise exception 'REVIEW_RECEIPT_INVALID'; end if;
 fingerprint:=encode(control.sha256_bytes(convert_to(jsonb_build_object('candidate',p_candidate,'result',p_result,'rule',p_rule,'until',v_until,'basis',v_basis,
  'receipt',p_receipt,'expected',p_expected,'reviewer',principal,'db',actor)::text,'UTF8')),'hex');
 key_text:=jsonb_build_array('mohen.six-stage.v1',c.gate_code,c.object_type,c.object_id,
  c.purpose_namespace,c.purpose_code,c.purpose_version,c.consumer)::text;
 perform pg_advisory_xact_lock(hashtextextended(key_text,0));
 select * into previous from control.gate_audits where decision_request_id=p_request;
 if found then
  if previous.decision_request_fingerprint is distinct from fingerprint then raise exception 'IDEMPOTENCY_CONFLICT'; end if;
  return previous.gate_audit_id;
 end if;
 perform 1 from control.qualification_current where architecture_generation='mohen.six-stage.v1'
  and gate_code=c.gate_code and object_type=c.object_type and object_id=c.object_id
  and purpose_namespace=c.purpose_namespace and purpose_code=c.purpose_code and purpose_version=c.purpose_version and consumer=c.consumer for update;
 select gate_audit_id into current_id from control.qualification_current where architecture_generation='mohen.six-stage.v1'
  and gate_code=c.gate_code and object_type=c.object_type and object_id=c.object_id
  and purpose_namespace=c.purpose_namespace and purpose_code=c.purpose_code and purpose_version=c.purpose_version and consumer=c.consumer
  order by valid_from desc,gate_audit_id desc limit 1;
 if current_id is distinct from p_expected then raise exception 'QUALIFICATION_CAS_CONFLICT'; end if;
 if c.candidate_status not in ('SUBMITTED','HOLD') then raise exception 'CANDIDATE_ALREADY_DECIDED'; end if;
 if c.gate_code<>'G0' and (jsonb_array_length(c.dependency_snapshot)=0 or not exists(
  select from jsonb_array_elements(c.dependency_snapshot) d join control.gate_audits parent
   on parent.gate_audit_id=(d.value->>'gate_audit_id')::uuid
  where parent.gate_code='G'||(substring(c.gate_code from 2)::int-1)::text)) then raise exception 'MISSING_UPSTREAM_DEPENDENCY'; end if;

 if c.artifact_revision is distinct from control.artifact_revision_for(c.object_type,c.object_id) then raise exception 'ARTIFACT_REVISION_NOT_CURRENT'; end if;
 if exists(select from jsonb_array_elements(c.dependency_snapshot) d where
  jsonb_typeof(d.value)<>'object' or d.value->>'gate_audit_id' is null
  or not exists(select from control.gate_audits a where a.gate_audit_id=(d.value->>'gate_audit_id')::uuid
    and a.qualification_digest=d.value->>'qualification_digest' and a.artifact_revision=d.value->>'artifact_revision'
    and control.current_qualification_is_valid(a.gate_audit_id))) then raise exception 'DEPENDENCY_NOT_CURRENT'; end if;
 insert into control.gate_audits(run_id,stage,gate_code,object_type,object_id,result,architecture_generation,purpose,allowed_scope,consumer,
  dependency_snapshot,input_fingerprint,rule_version,supersedes_id,candidate_id,artifact_revision,purpose_namespace,purpose_code,purpose_version,
  reviewer_user_id,reviewer_db_identity,decision_origin,valid_from,valid_until,long_term_basis,qualification_digest,signed_at,decision_request_id,decision_request_fingerprint,details)
 values(c.run_id,c.stage,c.gate_code,c.object_type,c.object_id,p_result::control.gate_result,'mohen.six-stage.v1',c.purpose_code,c.allowed_scope,c.consumer,
  c.dependency_snapshot,c.input_fingerprint,p_rule,current_id,c.candidate_id,c.artifact_revision,c.purpose_namespace,c.purpose_code,c.purpose_version,
  principal,actor,'independent_gate',now(),v_until,v_basis,fingerprint,now(),p_request,fingerprint,p_receipt) returning gate_audit_id into new_id;
 delete from control.qualification_current where architecture_generation='mohen.six-stage.v1'
  and gate_code=c.gate_code and object_type=c.object_type and object_id=c.object_id
  and purpose_namespace=c.purpose_namespace and purpose_code=c.purpose_code and purpose_version=c.purpose_version and consumer=c.consumer;
 if p_result='PASS' then
  insert into control.qualification_current(architecture_generation,gate_code,object_type,object_id,artifact_revision,purpose_namespace,purpose_code,purpose_version,
    consumer,gate_audit_id,valid_from,valid_until,dependency_fingerprint,scope_digest,rule_version,reviewer_user_id)
  values('mohen.six-stage.v1',c.gate_code,c.object_type,c.object_id,c.artifact_revision,c.purpose_namespace,c.purpose_code,c.purpose_version,c.consumer,new_id,now(),coalesce(v_until,'infinity'::timestamptz),
   encode(control.sha256_bytes(convert_to(c.dependency_snapshot::text,'UTF8')),'hex'),encode(control.sha256_bytes(convert_to(c.allowed_scope::text,'UTF8')),'hex'),p_rule,principal);
 end if;
 update control.gate_candidates set candidate_status=case p_result when 'PASS' then 'CONSUMED' when 'HOLD' then 'HOLD' else 'REJECTED' end where candidate_id=p_candidate;
 return new_id;
end $function$;

CREATE OR REPLACE FUNCTION control.read_gate_stage_qualification(p_hash text, p_request jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog'
 SET jit TO 'off'
AS $function$
declare c jsonb;receipts jsonb;
begin
 c:=control.authenticate_gate_service(p_hash,'consume');
 if c is null or jsonb_typeof(p_request) is distinct from 'object'then return null;end if;
 if p_request->>'schema' is distinct from 'mohen.independent-gate-current-check.v1'
  or p_request->>'job_id' is distinct from c->>'job_id' or p_request->>'reviewer_binding_ref' is distinct from c->>'reviewer_binding_ref'
  or p_request->>'consumer' is distinct from c->>'consumer' or p_request->>'gate_code' is distinct from c->>'gate_code'
  or p_request->>'stage' is distinct from 'D0'||substring(c->>'gate_code',2)
  or coalesce(p_request->>'input_digest','') !~ '^[a-f0-9]{64}$' or coalesce(p_request->>'output_digest','') !~ '^[a-f0-9]{64}$'
  or exists(select from jsonb_object_keys(p_request)k where k not in('schema','job_id','reviewer_binding_ref','consumer','gate_code','stage','run_id','input_digest','output_digest'))
  then return null;end if;
 select jsonb_agg(jsonb_build_object('schema','mohen.independent-gate-current-receipt.v1',
  'qualification_current',true,'decision_origin','independent_gate','result','PASS',
  'run_id',a.run_id,'stage',a.stage,'gate_code',a.gate_code,'job_id',c->>'job_id',
  'reviewer_binding_ref',c->>'reviewer_binding_ref','consumer',c->>'consumer',
  'input_digest',p_request->>'input_digest','output_digest',p_request->>'output_digest',
  'gate_audit_id',a.gate_audit_id,'object_type',a.object_type,'object_id',a.object_id,
  'artifact_revision',a.artifact_revision,'qualification_digest',a.qualification_digest,'valid_until',a.valid_until)) into receipts
 from(select g.* from control.gate_audits g where g.architecture_generation='mohen.six-stage.v1'
  and g.decision_origin='independent_gate' and g.result='PASS' and g.run_id=(p_request->>'run_id')::uuid
  and g.stage=p_request->>'stage' and g.gate_code=c->>'gate_code'
  and g.input_fingerprint=p_request->>'input_digest'
  and g.details->'stage_binding'->>'input_digest'=p_request->>'input_digest'
  and g.details->'stage_binding'->>'output_digest'=p_request->>'output_digest'
  and g.details->'stage_binding'->>'job_id'=c->>'job_id'
  and g.details->'stage_binding'->>'reviewer_binding_ref'=c->>'reviewer_binding_ref'
  and g.details->'stage_binding'->>'consumer'=c->>'consumer'
  and control.qualification_allows(g.gate_audit_id,c->>'consumer',c->>'purpose_namespace',c->>'purpose_code',c->>'purpose_version',c->'allowed_scope')
  limit 2)a;
 if jsonb_array_length(receipts)=1 then return receipts->0;end if;return null;
end$function$;

-- 3) 内容绑定判定：长期资格下审计行 valid_until 为空、投影写 infinity，两者等价。
--    其余判据（内容指纹、依赖指纹、reviewer 绑定、用户状态、政策启用）完全不变。
CREATE OR REPLACE FUNCTION control.current_qualification_is_valid(p_audit uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'pg_catalog'
SET jit TO 'off'
AS $function$
 with recursive dependencies(id) as (
  select p_audit union
  select (d.value->>'gate_audit_id')::uuid from dependencies x
   join control.gate_audits a on a.gate_audit_id=x.id
   join control.gate_candidates c on c.candidate_id=a.candidate_id
   cross join lateral jsonb_array_elements(c.dependency_snapshot) d
 ), checked as (
  select x.id,
   a.decision_origin='independent_gate' and a.result='PASS' and a.current_valid
   and q.gate_audit_id is not null
   -- 长期资格（20261210160000）：审计行 valid_until 为空、投影写 infinity，
   -- 两者语义相同，必须等价比较，否则长期资格会被误判为失效。
   and a.valid_from=q.valid_from
   and coalesce(a.valid_until,'infinity'::timestamptz)=coalesce(q.valid_until,'infinity'::timestamptz)
   and a.artifact_revision=q.artifact_revision and a.qualification_digest is not null
   and a.artifact_revision=control.artifact_revision_for(a.object_type,a.object_id)
   and u.status='active' and p.enabled
   and exists(select from control.gate_reviewer_bindings b where b.reviewer_user_id=a.reviewer_user_id
    and b.db_identity=a.reviewer_db_identity::name and b.gate_code=a.gate_code
    and b.purpose_namespace=a.purpose_namespace and b.purpose_code=a.purpose_code and b.purpose_version=a.purpose_version
    and b.consumer=a.consumer
    and (b.allowed_scope @> a.allowed_scope or (
          b.allowed_scope->>'scope_kind'='studio_project'
          and exists(select from source.source_needs sn
                      where sn.project_id::text=a.allowed_scope->>'project_id')))
    and b.active)
   and not exists(select from jsonb_array_elements(c.dependency_snapshot) d
    left join control.gate_audits parent on parent.gate_audit_id=(d.value->>'gate_audit_id')::uuid
    where parent.gate_audit_id is null or parent.qualification_digest is distinct from d.value->>'qualification_digest'
     or parent.artifact_revision is distinct from d.value->>'artifact_revision') as valid
  from dependencies x left join control.gate_audits a on a.gate_audit_id=x.id
   left join control.gate_candidates c on c.candidate_id=a.candidate_id
   left join control.qualification_current q on q.gate_audit_id=a.gate_audit_id
   left join public.users u on u.user_id=a.reviewer_user_id
   left join control.gate_policy_versions p on p.gate_code=a.gate_code and p.rule_version=a.rule_version
 ) select coalesce(bool_and(coalesce(valid,false)),false) from checked
$function$;

commit;
