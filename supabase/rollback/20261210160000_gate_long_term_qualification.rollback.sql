-- 回滚 20261210160000_gate_long_term_qualification.sql
-- 恢复签发函数（强制到期日）与消费侧日历过滤，均回到 20261210150000 之后的线上定义。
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
 if p_until is null or p_until<=now() or p_until>now()+p.max_validity then raise exception 'QUALIFICATION_VALIDITY_INVALID'; end if;
 if p_receipt is null or jsonb_typeof(p_receipt)<>'object' or length(coalesce(p_receipt->>'rationale',''))=0
  or p_receipt->'evidence_refs' is distinct from c.evidence_refs
  or exists(select from unnest(p.required_checks) required where
    jsonb_typeof(p_receipt->'checks'->required) is distinct from 'boolean'
    or (p_result='PASS' and p_receipt->'checks'->required is distinct from 'true'::jsonb))
 then raise exception 'REVIEW_RECEIPT_INVALID'; end if;
 fingerprint:=encode(control.sha256_bytes(convert_to(jsonb_build_object('candidate',p_candidate,'result',p_result,'rule',p_rule,'until',p_until,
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
  reviewer_user_id,reviewer_db_identity,decision_origin,valid_from,valid_until,qualification_digest,signed_at,decision_request_id,decision_request_fingerprint,details)
 values(c.run_id,c.stage,c.gate_code,c.object_type,c.object_id,p_result::control.gate_result,'mohen.six-stage.v1',c.purpose_code,c.allowed_scope,c.consumer,
  c.dependency_snapshot,c.input_fingerprint,p_rule,current_id,c.candidate_id,c.artifact_revision,c.purpose_namespace,c.purpose_code,c.purpose_version,
  principal,actor,'independent_gate',now(),p_until,fingerprint,now(),p_request,fingerprint,p_receipt) returning gate_audit_id into new_id;
 delete from control.qualification_current where architecture_generation='mohen.six-stage.v1'
  and gate_code=c.gate_code and object_type=c.object_type and object_id=c.object_id
  and purpose_namespace=c.purpose_namespace and purpose_code=c.purpose_code and purpose_version=c.purpose_version and consumer=c.consumer;
 if p_result='PASS' then
  insert into control.qualification_current(architecture_generation,gate_code,object_type,object_id,artifact_revision,purpose_namespace,purpose_code,purpose_version,
    consumer,gate_audit_id,valid_from,valid_until,dependency_fingerprint,scope_digest,rule_version,reviewer_user_id)
  values('mohen.six-stage.v1',c.gate_code,c.object_type,c.object_id,c.artifact_revision,c.purpose_namespace,c.purpose_code,c.purpose_version,c.consumer,new_id,now(),p_until,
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
  and g.valid_until>clock_timestamp()
  and control.qualification_allows(g.gate_audit_id,c->>'consumer',c->>'purpose_namespace',c->>'purpose_code',c->>'purpose_version',c->'allowed_scope')
  limit 2)a;
 if jsonb_array_length(receipts)=1 then return receipts->0;end if;return null;
end$function$;

commit;
