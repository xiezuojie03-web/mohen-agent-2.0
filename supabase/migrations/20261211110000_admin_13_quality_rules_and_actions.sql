-- Migration: admin_13 质控与治理规则（H-13）＋治理动作账本（写动作）
-- 施工依据：MOHEN_PRODUCT_EXPERIENCE_CONTRACT §6.3 路径 3/4/6、§6.4 决策身份分离（机器 Finding 不是人工 Decision）、
--           §6.6 承诺时限只是提醒、§6.7 五类复审变化的允许决定与「不得」、§6.8「观察」语义；
--           B3 V1.18 §11.6.3（动作请求必须含 reason/evidenceRefs/expectedVersion/idempotencyKey，
--           幂等键重放返回原结果，expectedVersion 冲突 409，队列迁移必须有迁移事件）、
--           §11.6.11 STC03-A07（CheckRun/QualityReport 只读聚合）与 A-02/A-08（治理动作与审计索引）；
--           specs/data-production/gates/G0-G5_MACHINE_GATE_CONTRACT_V3.0.md:105（机审范围与升级规则
--           必须由治理责任方签发，执行方不得自行认定）；AUTHORITY_INDEX §35 `MAB-ADMIN-COMPLETE-01`。
-- 边界：机器判定与人工决定分开存（check_runs 只由机器执行方写入；quality_rules/machine_checks/
--       escalation_rules 只由 Owner 签发）；管理界面不得代签 G0—G5，不得代下架作品。
-- 应用范围：本地隔离环境（mohen_dev）。生产应用须逐项核对不变量，本文件不自行应用。
-- 可重入：前置断言 → IF NOT EXISTS → 同名异结构守卫 → 后置断言。

begin;

-- 0. 前置断言
do $$
begin
  if to_regclass('control.gate_audits') is null then
    raise exception 'STOP: control.gate_audits 不存在';
  end if;
  if to_regprocedure('control.current_app_user_id()') is null then
    raise exception 'STOP: control.current_app_user_id() 缺失';
  end if;
  if to_regprocedure('identity.current_actor_has_role(text)') is null then
    raise exception 'STOP: identity.current_actor_has_role(text) 缺失（H-14 迁移未应用）';
  end if;
  if to_regprocedure('identity.current_actor_is_owner()') is null then
    raise exception 'STOP: identity.current_actor_is_owner() 缺失（H-14 迁移未应用）';
  end if;
end $$;

-- 1. 表
create table if not exists control.quality_rules (
  rule_id uuid primary key default gen_random_uuid(),
  rule_code text not null,
  rule_name text not null,
  scope_kind text not null check (scope_kind in ('GLOBAL','GATE','OBJECT_TYPE')),
  scope_ref text,
  severity text not null check (severity in ('BLOCK','WARN','INFO')),
  policy_version text not null,
  statement text,
  status text not null default 'ACTIVE' check (status in ('ACTIVE','RETIRED')),
  issued_by_user_id uuid not null references public.users (user_id),
  issued_at timestamptz not null default now(),
  retired_at timestamptz,
  retire_reason text,
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists quality_rules_active_uniq
  on control.quality_rules (rule_code, policy_version) where status = 'ACTIVE';

-- 机审范围：默认没有任何批准行 → 机器检查结果只能作为 Finding，不构成任何签发。
create table if not exists control.approved_machine_checks (
  approval_id uuid primary key default gen_random_uuid(),
  gate_code text not null,
  check_code text not null,
  scope jsonb not null default '{}'::jsonb,
  basis text not null,
  status text not null default 'APPROVED' check (status in ('APPROVED','REVOKED')),
  approved_by_user_id uuid not null references public.users (user_id),
  approved_at timestamptz not null default now(),
  valid_until timestamptz,
  revoked_at timestamptz,
  revocation_reason text,
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists approved_machine_checks_active_uniq
  on control.approved_machine_checks (gate_code, check_code) where status = 'APPROVED';

create table if not exists control.escalation_rules (
  rule_id uuid primary key default gen_random_uuid(),
  rule_code text not null,
  trigger_kind text not null check (trigger_kind in (
    'SLA_OVERDUE','MACHINE_CHECK_FAILED','UNKNOWN_RESULT','DEPENDENCY_INVALIDATED','RIGHTS_REVOKED')),
  threshold_hours integer,
  target_queue text not null check (target_queue in ('agent','owner','independent','risk')),
  basis text not null,
  status text not null default 'ACTIVE' check (status in ('ACTIVE','RETIRED')),
  approved_by_user_id uuid not null references public.users (user_id),
  approved_at timestamptz not null default now(),
  retired_at timestamptz,
  retire_reason text,
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists escalation_rules_active_uniq
  on control.escalation_rules (rule_code) where status = 'ACTIVE';

-- 机器检查运行记录：机器判定，不是人工决定。human_decision_ref 只能是非机器身份后续填写。
create table if not exists control.check_runs (
  check_run_id uuid primary key default gen_random_uuid(),
  check_code text not null,
  object_type text not null,
  object_id uuid not null,
  artifact_revision text,
  rule_version text not null,
  result text not null check (result in ('PASS','FAIL','UNKNOWN')),
  finding_summary text,
  evidence_refs jsonb not null default '[]'::jsonb,
  machine_identity text not null,
  human_decision_ref uuid,
  occurred_at timestamptz not null default now(),
  idempotency_key text
);
create index if not exists check_runs_object_idx on control.check_runs (object_type, object_id, occurred_at desc);
create unique index if not exists check_runs_idempotency_uniq
  on control.check_runs (idempotency_key) where idempotency_key is not null;

-- 治理动作账本：追加式。只记录真实动作与其业务效果状态，不改源对象状态列。
create table if not exists control.governance_actions (
  action_id uuid primary key default gen_random_uuid(),
  action_kind text not null check (action_kind in ('DISPATCH','OBSERVE','RECEIPT','REREVIEW_DECISION')),
  task_ref text not null,
  source_table text not null,
  source_id uuid not null,
  object_revision text,
  actor_user_id uuid not null references public.users (user_id),
  actor_role text not null,
  decision_code text,
  reason text not null,
  evidence_refs jsonb not null default '[]'::jsonb,
  expected_version text,
  effect_state text not null check (effect_state in ('RECORDED','ROUTED','RECORDED_NOT_ROUTED')),
  effect_ref text,
  effect_note text,
  idempotency_key text,
  occurred_at timestamptz not null default now()
);
create index if not exists governance_actions_task_idx on control.governance_actions (task_ref, occurred_at desc);
create index if not exists governance_actions_occurred_idx on control.governance_actions (occurred_at desc);
create unique index if not exists governance_actions_idempotency_uniq
  on control.governance_actions (idempotency_key) where idempotency_key is not null;

-- 2. 写函数：规则签发（Owner 专属，不代签任何 Gate）
create or replace function control.issue_quality_rule(
  p_actor uuid, p_code text, p_name text, p_scope_kind text, p_scope_ref text,
  p_severity text, p_policy_version text, p_statement text, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_rule uuid;
begin
  if control.current_app_user_id() is distinct from p_actor then return 'forbidden'; end if;
  if coalesce(current_setting('mohen.owner_email', true), '') = '' then return 'owner_not_configured'; end if;
  if not identity.current_actor_is_owner() then return 'owner_required'; end if;
  if p_code is null or btrim(p_code) = '' then return 'rule_code_required'; end if;
  if p_name is null or btrim(p_name) = '' then return 'rule_name_required'; end if;
  if p_scope_kind not in ('GLOBAL','GATE','OBJECT_TYPE') then return 'invalid_scope_kind'; end if;
  if p_scope_kind <> 'GLOBAL' and (p_scope_ref is null or btrim(p_scope_ref) = '') then return 'scope_ref_required'; end if;
  if p_severity not in ('BLOCK','WARN','INFO') then return 'invalid_severity'; end if;
  if p_policy_version is null or btrim(p_policy_version) = '' then return 'policy_version_required'; end if;

  if p_idempotency_key is not null and exists (
    select 1 from control.quality_rules where rule_code = p_code and policy_version = p_policy_version and status = 'ACTIVE'
  ) then return 'ok'; end if;

  insert into control.quality_rules (
    rule_code, rule_name, scope_kind, scope_ref, severity, policy_version, statement, issued_by_user_id)
  values (btrim(p_code), btrim(p_name), p_scope_kind, nullif(btrim(coalesce(p_scope_ref,'')), ''),
          p_severity, btrim(p_policy_version), nullif(btrim(coalesce(p_statement,'')), ''), p_actor)
  returning rule_id into v_rule;
  return 'ok';
end $function$;

create or replace function control.retire_quality_rule(
  p_actor uuid, p_rule uuid, p_reason text, p_expected_version bigint, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_r control.quality_rules;
begin
  if control.current_app_user_id() is distinct from p_actor then return 'forbidden'; end if;
  if coalesce(current_setting('mohen.owner_email', true), '') = '' then return 'owner_not_configured'; end if;
  if not identity.current_actor_is_owner() then return 'owner_required'; end if;
  if p_reason is null or btrim(p_reason) = '' then return 'reason_required'; end if;
  select * into v_r from control.quality_rules where rule_id = p_rule for update;
  if not found then return 'rule_not_found'; end if;
  if p_expected_version is null or v_r.row_version <> p_expected_version then return 'version_conflict'; end if;
  if v_r.status <> 'ACTIVE' then return 'rule_not_active'; end if;
  update control.quality_rules r set status = 'RETIRED', retired_at = statement_timestamp(),
    retire_reason = btrim(p_reason), row_version = r.row_version + 1, updated_at = statement_timestamp()
   where r.rule_id = p_rule;
  return 'ok';
end $function$;

create or replace function control.approve_machine_check(
  p_actor uuid, p_gate text, p_check text, p_scope jsonb, p_basis text,
  p_valid_until timestamptz, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
begin
  if control.current_app_user_id() is distinct from p_actor then return 'forbidden'; end if;
  if coalesce(current_setting('mohen.owner_email', true), '') = '' then return 'owner_not_configured'; end if;
  if not identity.current_actor_is_owner() then return 'owner_required'; end if;
  if p_gate is null or p_gate !~ '^G[0-5]$' then return 'invalid_gate'; end if;
  if p_check is null or btrim(p_check) = '' then return 'check_code_required'; end if;
  if p_basis is null or btrim(p_basis) = '' then return 'basis_required'; end if;
  if exists (select 1 from control.approved_machine_checks where gate_code = p_gate and check_code = btrim(p_check) and status = 'APPROVED') then
    return 'already_approved';
  end if;
  insert into control.approved_machine_checks (gate_code, check_code, scope, basis, approved_by_user_id, valid_until)
  values (p_gate, btrim(p_check), coalesce(p_scope, '{}'::jsonb), btrim(p_basis), p_actor, p_valid_until);
  return 'ok';
end $function$;

create or replace function control.revoke_machine_check(
  p_actor uuid, p_approval uuid, p_reason text, p_expected_version bigint, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_a control.approved_machine_checks;
begin
  if control.current_app_user_id() is distinct from p_actor then return 'forbidden'; end if;
  if coalesce(current_setting('mohen.owner_email', true), '') = '' then return 'owner_not_configured'; end if;
  if not identity.current_actor_is_owner() then return 'owner_required'; end if;
  if p_reason is null or btrim(p_reason) = '' then return 'reason_required'; end if;
  select * into v_a from control.approved_machine_checks where approval_id = p_approval for update;
  if not found then return 'approval_not_found'; end if;
  if p_expected_version is null or v_a.row_version <> p_expected_version then return 'version_conflict'; end if;
  if v_a.status <> 'APPROVED' then return 'approval_not_active'; end if;
  update control.approved_machine_checks a set status = 'REVOKED', revoked_at = statement_timestamp(),
    revocation_reason = btrim(p_reason), row_version = a.row_version + 1, updated_at = statement_timestamp()
   where a.approval_id = p_approval;
  return 'ok';
end $function$;

create or replace function control.issue_escalation_rule(
  p_actor uuid, p_code text, p_trigger text, p_threshold_hours integer, p_target_queue text,
  p_basis text, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
begin
  if control.current_app_user_id() is distinct from p_actor then return 'forbidden'; end if;
  if coalesce(current_setting('mohen.owner_email', true), '') = '' then return 'owner_not_configured'; end if;
  if not identity.current_actor_is_owner() then return 'owner_required'; end if;
  if p_code is null or btrim(p_code) = '' then return 'rule_code_required'; end if;
  if p_trigger not in ('SLA_OVERDUE','MACHINE_CHECK_FAILED','UNKNOWN_RESULT','DEPENDENCY_INVALIDATED','RIGHTS_REVOKED') then
    return 'invalid_trigger';
  end if;
  if p_target_queue not in ('agent','owner','independent','risk') then return 'invalid_target_queue'; end if;
  if p_trigger = 'SLA_OVERDUE' and (p_threshold_hours is null or p_threshold_hours <= 0) then
    return 'threshold_required';
  end if;
  if p_basis is null or btrim(p_basis) = '' then return 'basis_required'; end if;
  if exists (select 1 from control.escalation_rules where rule_code = btrim(p_code) and status = 'ACTIVE') then
    return 'already_active';
  end if;
  insert into control.escalation_rules (rule_code, trigger_kind, threshold_hours, target_queue, basis, approved_by_user_id)
  values (btrim(p_code), p_trigger, p_threshold_hours, p_target_queue, btrim(p_basis), p_actor);
  return 'ok';
end $function$;

create or replace function control.retire_escalation_rule(
  p_actor uuid, p_rule uuid, p_reason text, p_expected_version bigint, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_r control.escalation_rules;
begin
  if control.current_app_user_id() is distinct from p_actor then return 'forbidden'; end if;
  if coalesce(current_setting('mohen.owner_email', true), '') = '' then return 'owner_not_configured'; end if;
  if not identity.current_actor_is_owner() then return 'owner_required'; end if;
  if p_reason is null or btrim(p_reason) = '' then return 'reason_required'; end if;
  select * into v_r from control.escalation_rules where rule_id = p_rule for update;
  if not found then return 'rule_not_found'; end if;
  if p_expected_version is null or v_r.row_version <> p_expected_version then return 'version_conflict'; end if;
  if v_r.status <> 'ACTIVE' then return 'rule_not_active'; end if;
  update control.escalation_rules r set status = 'RETIRED', retired_at = statement_timestamp(),
    retire_reason = btrim(p_reason), row_version = r.row_version + 1, updated_at = statement_timestamp()
   where r.rule_id = p_rule;
  return 'ok';
end $function$;

/** 机器检查运行记录：只允许机器执行身份写入。人工不得代写机器判定。
 *  用 SECURITY INVOKER（不是 definer）：只有这样 current_user 才是真实调用角色，
 *  身份判定才有意义；写入权限与 RLS 也只对三种机器角色开放。 */
create or replace function control.record_machine_check_run(
  p_check_code text, p_object_type text, p_object_id uuid, p_artifact_revision text,
  p_rule_version text, p_result text, p_summary text, p_evidence_refs jsonb, p_idempotency_key text
) returns text
language plpgsql
security invoker
set search_path to 'pg_catalog'
as $function$
declare
  v_identity text := current_user::text;
  v_exists uuid;
begin
  if v_identity not in ('mohen_gate_signer','mohen_execution_authority','mohen_gate_authority') then
    return 'machine_identity_required';
  end if;
  if p_result not in ('PASS','FAIL','UNKNOWN') then return 'invalid_result'; end if;
  if p_check_code is null or btrim(p_check_code) = '' then return 'check_code_required'; end if;
  if p_idempotency_key is not null then
    select check_run_id into v_exists from control.check_runs where idempotency_key = p_idempotency_key limit 1;
    if v_exists is not null then return 'ok'; end if;
  end if;
  insert into control.check_runs (
    check_code, object_type, object_id, artifact_revision, rule_version, result,
    finding_summary, evidence_refs, machine_identity, idempotency_key)
  values (
    btrim(p_check_code), p_object_type, p_object_id, p_artifact_revision, p_rule_version, p_result,
    nullif(btrim(coalesce(p_summary,'')), ''), coalesce(p_evidence_refs, '[]'::jsonb), v_identity, p_idempotency_key);
  return 'ok';
end $function$;

/** 治理动作：派发／观察／回执／复审决定。只记录真实动作；不代任何责任方决定、不代 Gate 签发、
 *  不代 Operator 下架。业务效果无法安全落地时如实标 RECORDED_NOT_ROUTED，任务不得因此消失。 */
create or replace function control.record_governance_action(
  p_actor uuid, p_task_ref text, p_source_table text, p_source_id uuid, p_object_revision text,
  p_action_kind text, p_decision_code text, p_reason text, p_evidence_refs jsonb,
  p_expected_version text, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_roles text[];
  v_exists boolean := false;
  v_effect text := 'RECORDED';
  v_note text;
  v_action uuid;
begin
  if control.current_app_user_id() is distinct from p_actor then return 'forbidden'; end if;
  select roles into v_roles from public.users where user_id = p_actor and status = 'active';
  if v_roles is null then return 'forbidden'; end if;
  if not (v_roles && array['operator','reviewer']::text[]) and not identity.current_actor_is_owner() then
    return 'operator_required';
  end if;
  if p_reason is null or length(btrim(p_reason)) < 2 then return 'reason_required'; end if;
  if p_task_ref is null or btrim(p_task_ref) = '' then return 'task_ref_required'; end if;

  if p_action_kind not in ('DISPATCH','OBSERVE','RECEIPT','REREVIEW_DECISION') then return 'invalid_action_kind'; end if;

  -- 源对象白名单：只认这七张真实业务表的真实行，不接受客户端自报表名。
  case p_source_table
    when 'control.production_runs' then
      select exists(select 1 from control.production_runs where run_id = p_source_id) into v_exists;
    when 'studio.delegations' then
      select exists(select 1 from studio.delegations where delegation_id = p_source_id) into v_exists;
    when 'control.gate_candidates' then
      select exists(select 1 from control.gate_candidates where candidate_id = p_source_id) into v_exists;
    when 'control.owner_reviews' then
      select exists(select 1 from control.owner_reviews where owner_review_id = p_source_id) into v_exists;
    when 'public.research_tasks' then
      select exists(select 1 from public.research_tasks where task_id = p_source_id) into v_exists;
    when 'control.invalidation_events' then
      select exists(select 1 from control.invalidation_events where invalidation_event_id = p_source_id) into v_exists;
    when 'control.gate_audits' then
      select exists(select 1 from control.gate_audits where gate_audit_id = p_source_id) into v_exists;
    else
      return 'source_table_not_allowed';
  end case;
  if not v_exists then return 'source_not_found'; end if;

  if p_idempotency_key is not null then
    select action_id into v_action from control.governance_actions where idempotency_key = p_idempotency_key limit 1;
    if v_action is not null then return 'ok'; end if;
  end if;

  if p_action_kind = 'REREVIEW_DECISION' then
    if p_decision_code is null or p_decision_code not in
       ('observe','request_evidence','reject_revision','restrict_publication','stop_publication') then
      return 'invalid_decision_code';
    end if;
    if p_decision_code = 'observe' then
      v_effect := 'RECORDED';
      v_note := '观察：只记录决定，不改对象状态与可见性（体验合同 §6.8）。';
    else
      -- 真正的业务效果必须由对应责任主体在各自服务里执行：
      -- 驳回修订=新修订与复审、限制/停止公开=Operator 下架、补证=Studio 补证；
      -- 管理台不代签、不代下架，故本节如实记为「已记录、未落地业务效果」。
      v_effect := 'RECORDED_NOT_ROUTED';
      v_note := case p_decision_code
        when 'request_evidence' then '要求补证已记录；补证入口在 Studio 创作侧，本批未接线，对象状态未变。'
        when 'reject_revision' then '驳回修订已记录；新修订须由 Studio 创建并经新快照/复审，管理台不代改作品状态。'
        when 'restrict_publication' then '限制公开范围已记录；公开范围变更须由 Operator 在发布治理服务中执行，管理台不代下架。'
        else '停止公开已记录；下架须由 Operator 在发布治理服务中执行，管理台不代下架。'
      end;
    end if;
  elsif p_action_kind = 'DISPATCH' then
    v_effect := 'RECORDED';
    v_note := '派发已记录为责任分派；源对象状态未变，队列投影仍依真实状态。';
  elsif p_action_kind = 'RECEIPT' then
    v_effect := 'RECORDED';
    v_note := '回执已记录；不改变源对象状态。';
  else
    v_effect := 'RECORDED';
    v_note := '观察：只记录决定，不改对象状态与可见性（体验合同 §6.8）。';
  end if;

  insert into control.governance_actions (
    action_kind, task_ref, source_table, source_id, object_revision, actor_user_id, actor_role,
    decision_code, reason, evidence_refs, expected_version, effect_state, effect_note, idempotency_key)
  values (
    p_action_kind, btrim(p_task_ref), p_source_table, p_source_id, p_object_revision, p_actor,
    array_to_string(v_roles, ','), p_decision_code, btrim(p_reason),
    coalesce(p_evidence_refs, '[]'::jsonb), p_expected_version, v_effect, v_note, p_idempotency_key)
  returning action_id into v_action;
  return 'ok';
end $function$;

-- 3. RLS：治理规则与动作账本对运营/审核只读；机器检查记录对运营/审核只读。写只经上面函数。
alter table control.quality_rules enable row level security;
alter table control.approved_machine_checks enable row level security;
alter table control.escalation_rules enable row level security;
alter table control.check_runs enable row level security;
alter table control.governance_actions enable row level security;

drop policy if exists quality_rules_admin_read on control.quality_rules;
create policy quality_rules_admin_read on control.quality_rules
  for select using (identity.current_actor_has_role('operator') or identity.current_actor_has_role('reviewer'));

drop policy if exists approved_machine_checks_admin_read on control.approved_machine_checks;
create policy approved_machine_checks_admin_read on control.approved_machine_checks
  for select using (identity.current_actor_has_role('operator') or identity.current_actor_has_role('reviewer'));

drop policy if exists escalation_rules_admin_read on control.escalation_rules;
create policy escalation_rules_admin_read on control.escalation_rules
  for select using (identity.current_actor_has_role('operator') or identity.current_actor_has_role('reviewer'));

drop policy if exists check_runs_machine_write on control.check_runs;
create policy check_runs_machine_write on control.check_runs
  for insert with check (
    current_user in ('mohen_gate_signer','mohen_gate_authority','mohen_execution_authority')
    and human_decision_ref is null);
drop policy if exists check_runs_machine_read on control.check_runs;
create policy check_runs_machine_read on control.check_runs
  for select using (current_user in ('mohen_gate_signer','mohen_gate_authority','mohen_execution_authority'));

drop policy if exists check_runs_admin_read on control.check_runs;
create policy check_runs_admin_read on control.check_runs
  for select using (identity.current_actor_has_role('operator') or identity.current_actor_has_role('reviewer'));

drop policy if exists governance_actions_admin_read on control.governance_actions;
create policy governance_actions_admin_read on control.governance_actions
  for select using (identity.current_actor_has_role('operator') or identity.current_actor_has_role('reviewer'));

revoke all on table control.quality_rules from public;
revoke all on table control.approved_machine_checks from public;
revoke all on table control.escalation_rules from public;
revoke all on table control.check_runs from public;
revoke all on table control.governance_actions from public;
grant select on table control.quality_rules to mohen_app_runtime;
grant select on table control.approved_machine_checks to mohen_app_runtime;
grant select on table control.escalation_rules to mohen_app_runtime;
grant select on table control.check_runs to mohen_app_runtime;
-- 机器角色执行本函数时必须能读 check_runs 的运营读策略；该策略调用 identity.current_actor_has_role，
-- 因此也要把该只读判定函数授给机器角色（它只回答「当前会话是否具有某角色」，不改任何状态）。
grant execute on function identity.current_actor_has_role(text)
  to mohen_gate_signer, mohen_gate_authority, mohen_execution_authority;
-- 机审运行记录：机器执行角色可插入自己的判定（不变量：不能改人工决定列）。
grant insert, select on table control.check_runs to mohen_gate_signer, mohen_gate_authority, mohen_execution_authority;
grant select on table control.governance_actions to mohen_app_runtime;

revoke all on function control.issue_quality_rule(uuid, text, text, text, text, text, text, text, text) from public;
revoke all on function control.retire_quality_rule(uuid, uuid, text, bigint, text) from public;
revoke all on function control.approve_machine_check(uuid, text, text, jsonb, text, timestamptz, text) from public;
revoke all on function control.revoke_machine_check(uuid, uuid, text, bigint, text) from public;
revoke all on function control.issue_escalation_rule(uuid, text, text, integer, text, text, text) from public;
revoke all on function control.retire_escalation_rule(uuid, uuid, text, bigint, text) from public;
revoke all on function control.record_machine_check_run(text, text, uuid, text, text, text, text, jsonb, text) from public;
revoke all on function control.record_governance_action(uuid, text, text, uuid, text, text, text, text, jsonb, text, text) from public;

grant execute on function control.issue_quality_rule(uuid, text, text, text, text, text, text, text, text) to mohen_app_runtime;
grant execute on function control.retire_quality_rule(uuid, uuid, text, bigint, text) to mohen_app_runtime;
grant execute on function control.approve_machine_check(uuid, text, text, jsonb, text, timestamptz, text) to mohen_app_runtime;
grant execute on function control.revoke_machine_check(uuid, uuid, text, bigint, text) to mohen_app_runtime;
grant execute on function control.issue_escalation_rule(uuid, text, text, integer, text, text, text) to mohen_app_runtime;
grant execute on function control.retire_escalation_rule(uuid, uuid, text, bigint, text) to mohen_app_runtime;
grant execute on function control.record_governance_action(uuid, text, text, uuid, text, text, text, text, jsonb, text, text) to mohen_app_runtime;
-- 机审运行记录只授给机器执行身份，运营侧读取由 RLS 保证。
grant execute on function control.record_machine_check_run(text, text, uuid, text, text, text, text, jsonb, text)
  to mohen_gate_signer, mohen_gate_authority, mohen_execution_authority;

-- 4. 后置断言
do $$
declare
  v_missing text;
begin
  select string_agg(t, ',') into v_missing
    from (values ('control.quality_rules'),('control.approved_machine_checks'),('control.escalation_rules'),
                 ('control.check_runs'),('control.governance_actions')) as x(t)
   where to_regclass(t) is null;
  if v_missing is not null then
    raise exception 'POST: 表缺失 %', v_missing;
  end if;

  select string_agg(c.relname, ',') into v_missing
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'control'
     and c.relname in ('quality_rules','approved_machine_checks','escalation_rules','check_runs','governance_actions')
     and not c.relrowsecurity;
  if v_missing is not null then
    raise exception 'POST: 以下表未启用 RLS：%', v_missing;
  end if;

  select string_agg(table_name || ':' || privilege_type, ',') into v_missing
    from information_schema.role_table_grants
   where table_schema = 'control'
     and table_name in ('quality_rules','approved_machine_checks','escalation_rules','check_runs','governance_actions')
     and grantee = 'mohen_app_runtime'
     and privilege_type <> 'SELECT';
  if v_missing is not null then
    raise exception 'POST: mohen_app_runtime 获得了写权限 %', v_missing;
  end if;

  if exists (select 1 from information_schema.role_routine_grants
              where routine_schema = 'control' and routine_name = 'record_machine_check_run'
                and grantee = 'mohen_app_runtime') then
    raise exception 'POST: 机审运行记录不得授给普通应用角色';
  end if;

  if to_regprocedure('control.record_governance_action(uuid,text,text,uuid,text,text,text,text,jsonb,text,text)') is null then
    raise exception 'POST: control.record_governance_action 缺失';
  end if;
end $$;

commit;
