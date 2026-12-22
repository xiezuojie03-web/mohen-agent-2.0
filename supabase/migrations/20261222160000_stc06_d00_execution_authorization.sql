-- Migration: stc06 D00 execution authorization — product-initiated, per-run, input-bound, revocable
-- 施工依据：数据生产协议 §10 第2项（新项目首次运行与续办，2026-12-22）；REMEDIATION V1.3 §2.2 正式生产；
--           STC-06 5.3 D00 正式授权及新项目生产路径。
-- 现状（应用前只读核实）：control 层仅有一次性 journal（d00_execution_grant_journal），首次 D00 完全依赖
--   部署环境变量静态绑定单一 run（web MOHEN_D00_APPROVED_RUN、d00-authority MOHEN_D00_AUTHORITY_APPROVAL、
--   读/签服务 MOHEN_*_APPROVED_RUN_ID），新项目必须改环境变量并逐项目重部署，无产品内申请/待批/拒绝原因/续办。
-- 最小差异：
--   1) control.d00_execution_authorizations：按 (run_id, project_id, root_task_id, 原件/页/版本/摘要/方法输入摘要,
--      registry 摘要, hold epoch) 精确绑定的执行授权申请与决定；状态机 pending → approved → consumed，
--      pending → rejected，approved → revoked / expired；同任务同输入摘要同时至多一条 open（pending/approved）。
--   2) control.d00_execution_authorization_events：只追加事件（requested/approved/rejected/revoked/expired/issued），
--      保留决定与消费回执；禁止 UPDATE/DELETE/TRUNCATE。
--   3) control.d00_execution_hold_policy：单行当前 hold epoch（策略值，不来自请求方；变更使旧批准失效）。
--   4) SECURITY DEFINER 受控函数：
--      - read_d00_execution_authorization(uuid)：仅按 run 读取绑定（授予 mohen_d00_authority_login）；
--      - consume_d00_execution_authorization(...)：原子校验当前批准/未过期/未撤权/未消费/输入·registry·hold epoch·
--        条件一致，插入既有 journal 并标记 consumed 与 issued 事件；任一不符整体失败不落库；
--      - d00_execution_run_in_scope(uuid)：Gate 读/签服务按 run 查询是否源自已获准 D00 授权（consumed 或
--        未过期 approved 且未撤权），替代逐 run 改环境变量；资格仍由原独立 Gate 在库内判定。
-- 安全：三张表启用 RLS 且不建策略，仅表所有者控制面可读写；权威/Gate 服务只经上述函数最小权限访问；
--      不新增平行生产链，不产生 G0—G5 资格，不替代独立 Gate 或工程授权。
-- 可重入：create table/index/function if not exists 或 create or replace；策略/触发器先 drop if exists。
-- 回滚（仅在确认无活跃授权后）：drop function ...; drop table ...（journal 保持原样）。

begin;

-- 0) 前置断言：既有 journal 与权限角色存在
do $$
begin
  if to_regclass('control.d00_execution_grant_journal') is null then
    raise exception 'STOP: control.d00_execution_grant_journal 不存在，D00 授权基线缺失';
  end if;
  if to_regrole('mohen_d00_authority_login') is null
     or to_regrole('mohen_gate_reader') is null
     or to_regrole('mohen_gate_signer_m5_machine') is null then
    raise exception 'STOP: D00 权威/Gate 最小权限角色缺失';
  end if;
end $$;

-- 1) 当前 hold epoch（策略值；初始值沿用现行 D00 授权的 hold epoch）
create table if not exists control.d00_execution_hold_policy (
  singleton boolean primary key default true check (singleton),
  hold_epoch text not null check (char_length(btrim(hold_epoch)) between 1 and 128),
  updated_at timestamptz not null default statement_timestamp(),
  updated_by text not null default 'system'
);
insert into control.d00_execution_hold_policy (hold_epoch, updated_by)
values ('d00-auth-20261121-b12', 'migration:stc06_d00_execution_authorization')
on conflict (singleton) do nothing;

-- 2) 逐 run 的执行授权申请与决定
create table if not exists control.d00_execution_authorizations (
  authorization_id uuid primary key default gen_random_uuid(),
  run_id uuid not null unique,
  project_id uuid not null,
  root_task_id uuid not null,
  original_id uuid not null,
  page_number integer not null check (page_number between 1 and 10000),
  source_version_id uuid not null,
  asset_revision_id uuid not null,
  raw_sha256 text not null check (raw_sha256 ~ '^[a-f0-9]{64}$'),
  input_digest text not null check (input_digest ~ '^[a-f0-9]{64}$'),
  registry_digest text not null check (registry_digest ~ '^[a-f0-9]{64}$'),
  hold_epoch text not null check (char_length(btrim(hold_epoch)) between 1 and 128),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'revoked', 'expired', 'consumed')),
  requested_by uuid not null,
  requested_at timestamptz not null default statement_timestamp(),
  decided_by uuid,
  decided_at timestamptz,
  decision_reason text check (decision_reason is null or char_length(decision_reason) <= 500),
  authorized_conditions jsonb,
  expires_at timestamptz,
  revoked_at timestamptz,
  revoked_by uuid,
  revocation_reason text check (revocation_reason is null or char_length(revocation_reason) <= 500),
  consumed_at timestamptz,
  consumed_jti text,
  constraint d00_execution_authorizations_state_shape check (
    (status = 'pending' and decided_at is null and expires_at is null
      and authorized_conditions is null and revoked_at is null and consumed_at is null)
    or (status = 'approved' and decided_by is not null and decided_at is not null
      and expires_at is not null and authorized_conditions is not null
      and revoked_at is null and consumed_at is null)
    or (status = 'rejected' and decided_by is not null and decided_at is not null
      and expires_at is null and authorized_conditions is null
      and revoked_at is null and consumed_at is null)
    or (status = 'revoked' and decided_by is not null and decided_at is not null
      and revoked_at is not null and revoked_by is not null and consumed_at is null)
    or (status = 'expired' and decided_by is not null and decided_at is not null
      and expires_at is not null and authorized_conditions is not null
      and revoked_at is null and consumed_at is null)
    or (status = 'consumed' and decided_by is not null and decided_at is not null
      and expires_at is not null and authorized_conditions is not null
      and revoked_at is null and consumed_at is not null and consumed_jti is not null)
  )
);

create unique index if not exists d00_execution_authorizations_one_open_per_input
  on control.d00_execution_authorizations (root_task_id, input_digest)
  where status in ('pending', 'approved');
create index if not exists d00_execution_authorizations_task_recent_idx
  on control.d00_execution_authorizations (root_task_id, requested_at desc);
create index if not exists d00_execution_authorizations_status_idx
  on control.d00_execution_authorizations (status, requested_at desc);

comment on table control.d00_execution_authorizations is
  'STC-06 5.3：D00 首次执行授权的产品化申请与决定（逐 run 精确绑定输入摘要/Registry/hold epoch；pending→approved→consumed，pending→rejected，approved→revoked/expired）。不产生 G0，不替代独立 Gate。';

-- 3) 只追加事件（决定与消费回执）
create table if not exists control.d00_execution_authorization_events (
  event_id uuid primary key default gen_random_uuid(),
  authorization_id uuid not null references control.d00_execution_authorizations(authorization_id),
  run_id uuid not null,
  event_type text not null
    check (event_type in ('requested', 'approved', 'rejected', 'revoked', 'expired', 'issued')),
  actor text not null check (char_length(actor) between 1 and 128),
  reason text check (reason is null or char_length(reason) <= 500),
  detail jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default statement_timestamp()
);
create index if not exists d00_execution_authorization_events_auth_idx
  on control.d00_execution_authorization_events (authorization_id, occurred_at);
create index if not exists d00_execution_authorization_events_run_idx
  on control.d00_execution_authorization_events (run_id, occurred_at);

create or replace function control.protect_d00_execution_authorization_events()
returns trigger language plpgsql set search_path = pg_catalog as $$
begin
  raise exception 'D00_EXECUTION_AUTHORIZATION_EVENTS_APPEND_ONLY';
end $$;
drop trigger if exists protect_d00_execution_authorization_events on control.d00_execution_authorization_events;
create trigger protect_d00_execution_authorization_events
  before update or delete on control.d00_execution_authorization_events
  for each row execute function control.protect_d00_execution_authorization_events();

-- 4) RLS 与权限：三张表仅所有者控制面可用；无策略即拒绝其他角色；匿名/前端零权限
alter table control.d00_execution_hold_policy enable row level security;
alter table control.d00_execution_authorizations enable row level security;
alter table control.d00_execution_authorization_events enable row level security;
revoke all on table control.d00_execution_hold_policy from public;
revoke all on table control.d00_execution_authorizations from public;
revoke all on table control.d00_execution_authorization_events from public;
do $$ declare n text; begin
  foreach n in array array['anon','authenticated','service_role','mohen_app_runtime','mohen_app','mohen_producer','mohen_private_worker','mohen_execution_authority'] loop
    if exists(select 1 from pg_roles where rolname = n) then
      execute format('revoke all on table control.d00_execution_hold_policy from %I', n);
      execute format('revoke all on table control.d00_execution_authorizations from %I', n);
      execute format('revoke all on table control.d00_execution_authorization_events from %I', n);
    end if;
  end loop;
end $$;

-- 5) 权威服务读取：仅按 run_id 返回精确绑定（不暴露其他 run，不暴露申请者）
create or replace function control.read_d00_execution_authorization(p_run_id uuid)
returns jsonb
language sql stable security definer set search_path = pg_catalog, control
as $$
  select jsonb_build_object(
    'authorization_id', a.authorization_id,
    'run_id', a.run_id,
    'input_digest', a.input_digest,
    'registry_digest', a.registry_digest,
    'hold_epoch', a.hold_epoch,
    'authorized_conditions', a.authorized_conditions,
    'status', a.status,
    'expires_at', a.expires_at,
    'revoked_at', a.revoked_at,
    'consumed_at', a.consumed_at
  )
  from control.d00_execution_authorizations a
  where a.run_id = p_run_id;
$$;

-- 6) 权威服务消费：原子校验 + 插入既有 journal + 标记 consumed + 写 issued 事件
create or replace function control.consume_d00_execution_authorization(
  p_run_id uuid,
  p_input_digest text,
  p_registry_digest text,
  p_binding jsonb,
  p_jti text,
  p_expires_at timestamptz,
  p_expected_conditions jsonb
) returns jsonb
language plpgsql security definer set search_path = pg_catalog, control
as $$
declare
  v_auth control.d00_execution_authorizations%rowtype;
  v_epoch text;
  v_inserted integer;
begin
  if p_run_id is null or p_jti is null or p_jti !~ '^[a-f0-9]{48}$'
     or p_binding is null or jsonb_typeof(p_binding) <> 'object' then
    return jsonb_build_object('ok', false, 'reason', 'REQUEST_INVALID');
  end if;
  -- journal 既有约束要求 binding 精确包含该 run/stage/job/mode；不构造通用放行。
  if p_binding->>'run_id' is distinct from p_run_id::text
     or p_binding->>'stage' is distinct from 'D00'
     or p_binding->>'job_id' is distinct from 'd00.source-intake'
     or p_binding->>'mode' is distinct from 'attended' then
    return jsonb_build_object('ok', false, 'reason', 'BINDING_INVALID');
  end if;
  if p_expires_at is null or p_expires_at <= statement_timestamp() then
    return jsonb_build_object('ok', false, 'reason', 'GRANT_EXPIRED');
  end if;
  select hold_epoch into v_epoch from control.d00_execution_hold_policy where singleton;
  if v_epoch is null then
    return jsonb_build_object('ok', false, 'reason', 'POLICY_UNAVAILABLE');
  end if;
  select * into v_auth from control.d00_execution_authorizations where run_id = p_run_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'NOT_FOUND');
  end if;
  if v_auth.consumed_at is not null or v_auth.status = 'consumed' then
    return jsonb_build_object('ok', false, 'reason', 'ALREADY_CONSUMED');
  end if;
  if v_auth.revoked_at is not null or v_auth.status = 'revoked' then
    return jsonb_build_object('ok', false, 'reason', 'REVOKED');
  end if;
  if v_auth.status in ('pending', 'rejected') then
    return jsonb_build_object('ok', false, 'reason', 'NOT_APPROVED');
  end if;
  if v_auth.status = 'expired' or v_auth.expires_at is null or v_auth.expires_at <= statement_timestamp() then
    return jsonb_build_object('ok', false, 'reason', 'AUTHORIZATION_EXPIRED');
  end if;
  if v_auth.status <> 'approved' or v_auth.decided_at is null or v_auth.decided_by is null then
    return jsonb_build_object('ok', false, 'reason', 'NOT_APPROVED');
  end if;
  if v_auth.input_digest is distinct from p_input_digest then
    return jsonb_build_object('ok', false, 'reason', 'INPUT_MISMATCH');
  end if;
  if v_auth.registry_digest is distinct from p_registry_digest then
    return jsonb_build_object('ok', false, 'reason', 'REGISTRY_MISMATCH');
  end if;
  if v_auth.hold_epoch is distinct from v_epoch then
    return jsonb_build_object('ok', false, 'reason', 'HOLD_EPOCH_MISMATCH');
  end if;
  if p_expected_conditions is null or jsonb_typeof(p_expected_conditions) <> 'object'
     or v_auth.authorized_conditions is distinct from p_expected_conditions then
    return jsonb_build_object('ok', false, 'reason', 'CONDITIONS_INVALID');
  end if;
  insert into control.d00_execution_grant_journal (run_id, binding, expires_at)
  values (p_run_id, p_binding, p_expires_at)
  on conflict (run_id) do nothing;
  get diagnostics v_inserted = row_count;
  if v_inserted <> 1 then
    return jsonb_build_object('ok', false, 'reason', 'JOURNAL_CONFLICT');
  end if;
  update control.d00_execution_authorizations
     set status = 'consumed', consumed_at = statement_timestamp(), consumed_jti = p_jti
   where authorization_id = v_auth.authorization_id;
  insert into control.d00_execution_authorization_events
    (authorization_id, run_id, event_type, actor, detail)
  values
    (v_auth.authorization_id, p_run_id, 'issued', 'd00-authority',
     jsonb_build_object('jti', p_jti, 'expires_at', p_expires_at));
  return jsonb_build_object('ok', true, 'authorization_id', v_auth.authorization_id);
exception when others then
  return jsonb_build_object('ok', false, 'reason', 'CONSUME_ERROR');
end $$;

-- 7) Gate 读/签服务 run 范围：源自已获准 D00 授权的 run（已消费或未过期 approved，且未撤权）
create or replace function control.d00_execution_run_in_scope(p_run_id uuid)
returns boolean
language sql stable security definer set search_path = pg_catalog, control
as $$
  select exists (
    select 1 from control.d00_execution_authorizations a
    where a.run_id = p_run_id
      and a.revoked_at is null
      and (
        a.status = 'consumed'
        or (a.status = 'approved' and a.expires_at > statement_timestamp())
      )
  );
$$;

revoke all on function control.read_d00_execution_authorization(uuid) from public;
revoke all on function control.consume_d00_execution_authorization(uuid, text, text, jsonb, text, timestamptz, jsonb) from public;
revoke all on function control.d00_execution_run_in_scope(uuid) from public;
do $$ declare n text; begin
  foreach n in array array['anon','authenticated','service_role'] loop
    if exists(select 1 from pg_roles where rolname = n) then
      execute format('revoke all on function control.read_d00_execution_authorization(uuid) from %I', n);
      execute format('revoke all on function control.consume_d00_execution_authorization(uuid, text, text, jsonb, text, timestamptz, jsonb) from %I', n);
      execute format('revoke all on function control.d00_execution_run_in_scope(uuid) from %I', n);
    end if;
  end loop;
end $$;
grant execute on function control.read_d00_execution_authorization(uuid) to mohen_d00_authority_login;
grant execute on function control.consume_d00_execution_authorization(uuid, text, text, jsonb, text, timestamptz, jsonb) to mohen_d00_authority_login;
grant execute on function control.d00_execution_run_in_scope(uuid) to mohen_gate_reader;
grant execute on function control.d00_execution_run_in_scope(uuid) to mohen_gate_signer_m5_machine;
do $$ begin
  if exists(select 1 from pg_roles where rolname = 'mohen_gate_signer') then
    grant execute on function control.d00_execution_run_in_scope(uuid) to mohen_gate_signer;
  end if;
  if exists(select 1 from pg_roles where rolname = 'mohen_d01_authority_login') then
    grant execute on function control.d00_execution_run_in_scope(uuid) to mohen_d01_authority_login;
  end if;
end $$;

commit;
