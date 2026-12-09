-- 20261210120000_gate_qualification_content_bound_validity.sql
--
-- Owner 裁决（2026-12-10）：资格有效期改为「随内容变化失效」，不再按日历过期。
--
-- 理由（生产事实）：`valid_until` 墙钟租期一到，所有依赖该签发身份的资格在同一刻
-- 集体失效，导致库里已有的 L1—L5 成果（132 证据指针 / 63 发现路径 / 42 故事种子 /
-- 6 部已发布作品）全部不可见。租期并不提供实质保护：真正的保护是
--   ①artifact_revision 与当前内容指纹一致（内容一改即失效）；
--   ②dependency_snapshot 上游指纹/artifact 一致（上游一改，下游连带失效）；
--   ③reviewer 绑定必须存在且 active（撤权即刻生效，无需等到期）。
--
-- 本迁移只移除时间比较，保留上述三项实质判据与 decision_origin/result/current_valid、
-- 用户状态、策略启用等全部检查。legacy_untrusted 行与内容已漂移的行依然判为无效。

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
   and a.valid_from=q.valid_from and a.valid_until=q.valid_until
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
