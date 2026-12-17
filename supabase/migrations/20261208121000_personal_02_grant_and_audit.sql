-- Migration: personal_02 PersonalDataGrant 授权对象、状态机与追加式审计（G2）
-- 施工依据：B3 V1.15 §11.7.3（§11.7.3.1 目标表、§11.7.3.2 粒度与期限、§11.7.3.3 状态机、
--           §11.7.3.4 追加式审计、§11.7.3.5 消费端每次重验）、§11.7.6 RLS/GRANT、
--           §11.7.7.3 Grant API、§11.7.8 迁移顺序；PLAN V1.72 §12.3。
-- 保守运行边界（PLAN §12.3 / B3 §11.7.9.2 第2项）：产品语义未由Owner签认前，
--   用途注册表与受托方注册表保持为空 ⇒ 创建与激活一律 DENY（默认DENY），不推断永久授权。
-- 应用范围：本地隔离环境（mohen_dev）。生产应用须按 §11.7.8.3 单独专业授权。

begin;

-- 0. 前置断言
do $$
begin
  if to_regclass('identity.principals') is null
     or to_regprocedure('identity.current_app_principal_id()') is null then
    raise exception 'STOP: G1 identity.principals / current_app_principal_id() 缺失，须先应用 personal_01';
  end if;
  if to_regrole('mohen_app_runtime') is null then
    raise exception 'STOP: mohen_app_runtime 角色缺失';
  end if;
end $$;

create schema if not exists personal;

-- 1. 同名异结构守卫
do $$
declare
  mismatch text;
begin
  if to_regclass('personal.personal_data_grants') is not null then
    select string_agg(name, ',') into mismatch
      from (values
        ('grant_id','uuid'), ('principal_id','uuid'), ('grantee_type','text'), ('grantee_ref','text'),
        ('scope_mode','text'), ('data_scope','jsonb'), ('purpose_code','text'),
        ('allowed_actions','text[]'), ('consent_basis','text'), ('status','text'),
        ('issued_by_principal_id','uuid'), ('issued_by_actor_ref','text'),
        ('issued_at','timestamp with time zone'), ('expires_at','timestamp with time zone'),
        ('revoked_at','timestamp with time zone'), ('revocation_reason','text'),
        ('policy_version','text'), ('grant_version','bigint'), ('supersedes_grant_id','uuid'),
        ('audit_ref','uuid'), ('created_at','timestamp with time zone'), ('updated_at','timestamp with time zone')
      ) as t(name, type)
     where not exists (
       select 1 from pg_attribute a
         join pg_class c on c.oid = a.attrelid
         join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'personal' and c.relname = 'personal_data_grants'
          and a.attname = t.name and a.attnum > 0 and not a.attisdropped
          and format_type(a.atttypid, a.atttypmod) = t.type
     );
    if mismatch is not null then
      raise exception 'STOP: personal.personal_data_grants 已存在但与 §11.7.3.1 不一致（缺列/类型不符：%）', mismatch;
    end if;
  end if;
end $$;

-- 2. 用途与受托方注册表：空表即默认DENY（B3 §11.7.3.1「必须命中服务端用途注册表」）
create table if not exists personal.grant_purpose_registry (
  purpose_code text primary key,
  description text not null default '',
  allowed_actions text[] not null,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

comment on table personal.grant_purpose_registry is
  'G2 用途注册表。未登记用途一律拒绝；本批不预置任何用途（默认DENY）。';

create table if not exists personal.grant_grantee_registry (
  grantee_ref text primary key,
  grantee_type text not null,
  display_name text not null default '',
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  constraint grant_grantee_registry_type_check check (grantee_type in ('AGENT','INTERNAL_SERVICE','HUMAN_DELEGATE'))
);

comment on table personal.grant_grantee_registry is
  'G2 受托方注册表。未登记受托方一律拒绝；本批不预置任何受托方（默认DENY）。';

-- 3. personal.personal_data_grants（§11.7.3.1）
create table if not exists personal.personal_data_grants (
  grant_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  grantee_type text not null,
  grantee_ref text not null,
  scope_mode text not null,
  data_scope jsonb not null,
  purpose_code text not null,
  allowed_actions text[] not null,
  consent_basis text not null,
  status text not null default 'REQUESTED',
  issued_by_principal_id uuid references identity.principals(principal_id) on delete restrict,
  issued_by_actor_ref text not null,
  issued_at timestamptz,
  expires_at timestamptz,
  revoked_at timestamptz,
  revocation_reason text,
  policy_version text not null,
  grant_version bigint not null default 1,
  supersedes_grant_id uuid references personal.personal_data_grants(grant_id) on delete restrict,
  audit_ref uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint grants_status_check check (status in ('REQUESTED','ACTIVE','SUSPENDED','REVOKED','EXPIRED','REJECTED')),
  constraint grants_grantee_type_check check (grantee_type in ('AGENT','INTERNAL_SERVICE','HUMAN_DELEGATE')),
  constraint grants_scope_mode_check check (scope_mode in ('EXACT_RESOURCE','CATEGORY')),
  constraint grants_actions_check check (
    array_length(allowed_actions, 1) >= 1
    and allowed_actions <@ array['READ','SUMMARIZE','INFER_CANDIDATE','PROPOSE_CHANGE']::text[]
  ),
  constraint grants_data_scope_shape_check check (
    jsonb_typeof(data_scope) = 'object'
    and data_scope ? 'data_categories' and data_scope ? 'source_types'
    and data_scope ? 'resource_refs' and data_scope ? 'include_user_authored_content'
    and (data_scope - 'data_categories' - 'source_types' - 'resource_refs' - 'include_user_authored_content') = '{}'::jsonb
    and jsonb_typeof(data_scope->'data_categories') = 'array'
    and jsonb_typeof(data_scope->'source_types') = 'array'
    and jsonb_typeof(data_scope->'resource_refs') = 'array'
    and jsonb_typeof(data_scope->'include_user_authored_content') = 'boolean'
  ),
  -- 空数组不解释为通配符；不存在"全部个人数据"隐式范围（§11.7.3.1）。
  constraint grants_scope_nonempty_check check (
    (scope_mode = 'EXACT_RESOURCE' and jsonb_array_length(data_scope->'resource_refs') > 0)
    or (scope_mode = 'CATEGORY' and (
      jsonb_array_length(data_scope->'data_categories') > 0
      or jsonb_array_length(data_scope->'source_types') > 0
    ))
  ),
  constraint grants_active_window_check check (
    status <> 'ACTIVE' or (issued_at is not null and expires_at is not null and expires_at > issued_at)
  ),
  constraint grants_revoked_fields_check check (
    status <> 'REVOKED' or (revoked_at is not null and revocation_reason is not null)
  ),
  constraint grants_version_check check (grant_version >= 1)
);

comment on table personal.personal_data_grants is
  'G2 PersonalDataGrant（B3 V1.15 §11.7.3.1/§11.7.3.3）。状态迁移只经受控函数；REQUESTED 无任何读取能力。';

-- 4. personal.personal_data_grant_events（§11.7.3.4，追加式）
create table if not exists personal.personal_data_grant_events (
  grant_event_id uuid primary key default gen_random_uuid(),
  grant_id uuid not null references personal.personal_data_grants(grant_id) on delete restrict,
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  actor_ref text not null,
  event_type text not null,
  purpose_code text not null,
  scope_snapshot jsonb not null,
  action text,
  request_ref text,
  occurred_at timestamptz not null default now(),
  policy_version text not null,
  metadata_minimal jsonb,
  constraint grant_events_type_check check (event_type in (
    'REQUESTED','ACTIVATED','REJECTED','SUSPENDED','RESUMED','REVOKED','EXPIRED','CONSUMED','POLICY_INVALIDATED'
  )),
  -- 只记录授权、用途、动作、引用与时间，不复制被读取内容（§11.7.3.4）。
  constraint grant_events_no_payload_check check (
    metadata_minimal is null
    or (jsonb_typeof(metadata_minimal) = 'object'
        and not (metadata_minimal ? 'note_body' or metadata_minimal ? 'content' or metadata_minimal ? 'text'))
  )
);

comment on table personal.personal_data_grant_events is
  'G2 追加式授权/消费审计（B3 V1.15 §11.7.3.4）。仅受控函数追加；禁止 Runtime UPDATE/DELETE/TRUNCATE。';

-- 5. 索引（§11.7.3.1/§11.7.3.4）
create index if not exists grants_principal_status_idx
  on personal.personal_data_grants (principal_id, status, updated_at desc);
create index if not exists grants_principal_expiry_idx
  on personal.personal_data_grants (expires_at) where status = 'ACTIVE';
create unique index if not exists grants_audit_ref_key
  on personal.personal_data_grants (audit_ref);
create index if not exists grant_events_grant_idx
  on personal.personal_data_grant_events (grant_id, occurred_at desc);
create index if not exists grant_events_principal_idx
  on personal.personal_data_grant_events (principal_id, occurred_at desc);

-- 6. 有效性与消费端重验（§11.7.3.5）：状态、期限、策略版本、范围匹配全部满足才允许。
create or replace function personal.current_grant_allows(
  p_grant_id uuid,
  p_purpose_code text,
  p_action text
)
returns boolean
language sql
stable
security definer
set search_path to 'pg_catalog'
as $function$
  select coalesce((
    select g.status = 'ACTIVE'
       and g.expires_at > statement_timestamp()
       and g.purpose_code = p_purpose_code
       and p_action = any(g.allowed_actions)
       and g.principal_id = identity.current_app_principal_id()
      from personal.personal_data_grants g
     where g.grant_id = p_grant_id
  ), false)
$function$;

comment on function personal.current_grant_allows(uuid, text, text) is
  'G2 消费端每次重验（B3 V1.15 §11.7.3.5）。到期即刻失效，不依赖定时任务；撤回/暂停/用途不符/动作不符/非本人一律 false。';

-- 7. 状态机入口（§11.7.3.3）。全部 SECURITY DEFINER：Runtime 无表级写权限。
create or replace function personal.create_personal_data_grant(
  p_grantee_type text,
  p_grantee_ref text,
  p_scope_mode text,
  p_data_scope jsonb,
  p_purpose_code text,
  p_allowed_actions text[],
  p_consent_basis text,
  p_policy_version text,
  p_requested_expires_at timestamptz default null,
  p_supersedes_grant_id uuid default null
)
returns table (grant_id uuid, status text, grant_version bigint, audit_ref uuid, expires_at timestamptz)
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
#variable_conflict use_column
declare
  v_principal uuid := identity.current_app_principal_id();
  v_actions text[];
  v_purpose_allowed text[];
  v_grant uuid;
  v_audit uuid := gen_random_uuid();
begin
  if v_principal is null then
    raise exception 'PRINCIPAL_MISMATCH' using errcode = '42501';
  end if;

  -- 注册表命中即授权前提；空表 = 默认DENY。
  select r.allowed_actions into v_purpose_allowed
    from personal.grant_purpose_registry r
   where r.purpose_code = p_purpose_code and r.enabled;
  if v_purpose_allowed is null then
    raise exception 'PURPOSE_NOT_ALLOWED' using errcode = '22023';
  end if;
  if not exists (
    select 1 from personal.grant_grantee_registry gr
     where gr.grantee_ref = p_grantee_ref and gr.enabled and gr.grantee_type = p_grantee_type
  ) then
    raise exception 'GRANT_DENIED' using errcode = '42501';
  end if;

  select array_agg(distinct a order by a) into v_actions from unnest(coalesce(p_allowed_actions, array[]::text[])) as a;
  if v_actions is null or array_length(v_actions, 1) is null then
    raise exception 'ACTION_NOT_ALLOWED' using errcode = '22023';
  end if;
  if not (v_actions <@ v_purpose_allowed) then
    raise exception 'ACTION_NOT_ALLOWED' using errcode = '22023';
  end if;

  insert into personal.personal_data_grants as g (
    principal_id, grantee_type, grantee_ref, scope_mode, data_scope, purpose_code,
    allowed_actions, consent_basis, status, issued_by_actor_ref, policy_version,
    supersedes_grant_id, audit_ref
  ) values (
    v_principal, p_grantee_type, p_grantee_ref, p_scope_mode, p_data_scope, p_purpose_code,
    v_actions, p_consent_basis, 'REQUESTED', 'principal:' || v_principal::text, p_policy_version,
    p_supersedes_grant_id, v_audit
  ) returning g.grant_id into v_grant;

  -- 首个事件复用 audit_ref 作为事件ID，保持授权与事件链一一对应。
  insert into personal.personal_data_grant_events (
    grant_event_id, grant_id, principal_id, actor_ref, event_type, purpose_code,
    scope_snapshot, policy_version
  ) values (
    v_audit, v_grant, v_principal, 'principal:' || v_principal::text, 'REQUESTED', p_purpose_code,
    p_data_scope, p_policy_version
  );

  return query
    select v_grant, 'REQUESTED'::text, 1::bigint, v_audit, p_requested_expires_at;
end $function$;

create or replace function personal.activate_personal_data_grant(
  p_grant_id uuid,
  p_consent_basis text,
  p_policy_version text,
  p_expires_at timestamptz,
  p_expected_version bigint
)
returns table (grant_id uuid, status text, grant_version bigint, issued_at timestamptz, expires_at timestamptz)
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
#variable_conflict use_column
declare
  v_principal uuid := identity.current_app_principal_id();
  v_grant personal.personal_data_grants;
  v_now timestamptz := statement_timestamp();
  v_issued timestamptz;
begin
  if v_principal is null then
    raise exception 'PRINCIPAL_MISMATCH' using errcode = '42501';
  end if;

  select * into v_grant from personal.personal_data_grants g
   where g.grant_id = p_grant_id and g.principal_id = v_principal
   for update;
  if not found then
    raise exception 'RESOURCE_NOT_FOUND' using errcode = 'P0002';
  end if;

  if p_expected_version is null or v_grant.grant_version <> p_expected_version then
    raise exception 'VERSION_CONFLICT' using errcode = '40001';
  end if;
  if v_grant.status <> 'REQUESTED' then
    raise exception 'GRANT_DENIED' using errcode = '42501';
  end if;

  -- 期限从用户确认并激活时起算（§11.7.3.2）；不提供永久授权，最长 30 天。
  v_issued := v_now;
  if p_expires_at is null or p_expires_at <= v_issued then
    raise exception 'PURPOSE_NOT_ALLOWED' using errcode = '22023',
      hint = 'expires_at must be after activation time';
  end if;
  if p_expires_at > v_issued + interval '30 days' then
    raise exception 'PURPOSE_NOT_ALLOWED' using errcode = '22023',
      hint = 'no permanent grant; maximum 30 days per §11.7.3.2';
  end if;
  if p_consent_basis is null or length(btrim(p_consent_basis)) = 0
     or p_policy_version is null or length(btrim(p_policy_version)) = 0 then
    raise exception 'PURPOSE_NOT_ALLOWED' using errcode = '22023';
  end if;

  update personal.personal_data_grants g set
    status = 'ACTIVE',
    consent_basis = p_consent_basis,
    policy_version = p_policy_version,
    issued_at = v_issued,
    expires_at = p_expires_at,
    issued_by_principal_id = v_principal,
    grant_version = g.grant_version + 1,
    updated_at = v_now
   where g.grant_id = p_grant_id;

  insert into personal.personal_data_grant_events (
    grant_id, principal_id, actor_ref, event_type, purpose_code, scope_snapshot, policy_version
  ) values (
    p_grant_id, v_principal, 'principal:' || v_principal::text, 'ACTIVATED', v_grant.purpose_code,
    v_grant.data_scope, p_policy_version
  );

  return query select p_grant_id, 'ACTIVE'::text, v_grant.grant_version + 1, v_issued, p_expires_at;
end $function$;

create or replace function personal.revoke_personal_data_grant(
  p_grant_id uuid,
  p_reason text,
  p_expected_version bigint
)
returns table (grant_id uuid, status text, grant_version bigint, revoked_at timestamptz)
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
#variable_conflict use_column
declare
  v_principal uuid := identity.current_app_principal_id();
  v_grant personal.personal_data_grants;
  v_now timestamptz := statement_timestamp();
begin
  if v_principal is null then
    raise exception 'PRINCIPAL_MISMATCH' using errcode = '42501';
  end if;

  select * into v_grant from personal.personal_data_grants g
   where g.grant_id = p_grant_id and g.principal_id = v_principal
   for update;
  if not found then
    raise exception 'RESOURCE_NOT_FOUND' using errcode = 'P0002';
  end if;
  if p_expected_version is null or v_grant.grant_version <> p_expected_version then
    raise exception 'VERSION_CONFLICT' using errcode = '40001';
  end if;
  if v_grant.status in ('REVOKED','EXPIRED','REJECTED') then
    raise exception 'GRANT_REVOKED' using errcode = '42501';
  end if;
  if p_reason is null or length(btrim(p_reason)) = 0 then
    raise exception 'PURPOSE_NOT_ALLOWED' using errcode = '22023';
  end if;

  update personal.personal_data_grants g set
    status = 'REVOKED', revoked_at = v_now, revocation_reason = p_reason,
    grant_version = g.grant_version + 1, updated_at = v_now
   where g.grant_id = p_grant_id;

  insert into personal.personal_data_grant_events (
    grant_id, principal_id, actor_ref, event_type, purpose_code, scope_snapshot, policy_version, metadata_minimal
  ) values (
    p_grant_id, v_principal, 'principal:' || v_principal::text, 'REVOKED', v_grant.purpose_code,
    v_grant.data_scope, v_grant.policy_version, jsonb_build_object('reason_code', 'USER_REVOKED')
  );

  return query select p_grant_id, 'REVOKED'::text, v_grant.grant_version + 1, v_now;
end $function$;

create or replace function personal.suspend_personal_data_grant(
  p_grant_id uuid,
  p_actor_ref text,
  p_expected_version bigint
)
returns table (grant_id uuid, status text, grant_version bigint)
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
#variable_conflict use_column
declare
  v_principal uuid := identity.current_app_principal_id();
  v_grant personal.personal_data_grants;
begin
  if v_principal is null then
    raise exception 'PRINCIPAL_MISMATCH' using errcode = '42501';
  end if;
  if p_actor_ref is null or length(btrim(p_actor_ref)) = 0 then
    raise exception 'GRANT_DENIED' using errcode = '42501';
  end if;

  select * into v_grant from personal.personal_data_grants g
   where g.grant_id = p_grant_id and g.principal_id = v_principal
   for update;
  if not found then
    raise exception 'RESOURCE_NOT_FOUND' using errcode = 'P0002';
  end if;
  if p_expected_version is null or v_grant.grant_version <> p_expected_version then
    raise exception 'VERSION_CONFLICT' using errcode = '40001';
  end if;
  if v_grant.status <> 'ACTIVE' then
    raise exception 'GRANT_DENIED' using errcode = '42501';
  end if;

  update personal.personal_data_grants g set
    status = 'SUSPENDED', grant_version = g.grant_version + 1, updated_at = statement_timestamp()
   where g.grant_id = p_grant_id;

  insert into personal.personal_data_grant_events (
    grant_id, principal_id, actor_ref, event_type, purpose_code, scope_snapshot, policy_version
  ) values (
    p_grant_id, v_principal, p_actor_ref, 'SUSPENDED', v_grant.purpose_code,
    v_grant.data_scope, v_grant.policy_version
  );

  return query select p_grant_id, 'SUSPENDED'::text, v_grant.grant_version + 1;
end $function$;

-- 到期投影：只补齐状态与审计，不承担拒绝职责（拒绝在读取时即时判定，§11.7.3.3）。
create or replace function personal.expire_due_personal_data_grants()
returns integer
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_now timestamptz := statement_timestamp();
  v_row personal.personal_data_grants;
  v_count integer := 0;
begin
  for v_row in
    select * from personal.personal_data_grants g
     where g.status = 'ACTIVE' and g.expires_at <= v_now
     for update
  loop
    update personal.personal_data_grants g set
      status = 'EXPIRED', grant_version = g.grant_version + 1, updated_at = v_now
     where g.grant_id = v_row.grant_id;

    insert into personal.personal_data_grant_events (
      grant_id, principal_id, actor_ref, event_type, purpose_code, scope_snapshot, policy_version
    ) values (
      v_row.grant_id, v_row.principal_id, 'service:expiry-projection', 'EXPIRED', v_row.purpose_code,
      v_row.data_scope, v_row.policy_version
    );
    v_count := v_count + 1;
  end loop;
  return v_count;
end $function$;

-- 8. 权限：Runtime 只读；写入只经上述受控函数（§11.7.6）。
revoke all on function personal.current_grant_allows(uuid, text, text) from public;
revoke all on function personal.create_personal_data_grant(text, text, text, jsonb, text, text[], text, text, timestamptz, uuid) from public;
revoke all on function personal.activate_personal_data_grant(uuid, text, text, timestamptz, bigint) from public;
revoke all on function personal.revoke_personal_data_grant(uuid, text, bigint) from public;
revoke all on function personal.suspend_personal_data_grant(uuid, text, bigint) from public;
revoke all on function personal.expire_due_personal_data_grants() from public;

revoke all on function personal.current_grant_allows(uuid, text, text) from anon, authenticated, service_role;
revoke all on function personal.create_personal_data_grant(text, text, text, jsonb, text, text[], text, text, timestamptz, uuid) from anon, authenticated, service_role;
revoke all on function personal.activate_personal_data_grant(uuid, text, text, timestamptz, bigint) from anon, authenticated, service_role;
revoke all on function personal.revoke_personal_data_grant(uuid, text, bigint) from anon, authenticated, service_role;
revoke all on function personal.suspend_personal_data_grant(uuid, text, bigint) from anon, authenticated, service_role;
revoke all on function personal.expire_due_personal_data_grants() from anon, authenticated, service_role;

grant execute on function personal.current_grant_allows(uuid, text, text) to mohen_app_runtime;
grant execute on function personal.create_personal_data_grant(text, text, text, jsonb, text, text[], text, text, timestamptz, uuid) to mohen_app_runtime;
grant execute on function personal.activate_personal_data_grant(uuid, text, text, timestamptz, bigint) to mohen_app_runtime;
grant execute on function personal.revoke_personal_data_grant(uuid, text, bigint) to mohen_app_runtime;
grant execute on function personal.suspend_personal_data_grant(uuid, text, bigint) to mohen_app_runtime;
-- 到期投影属维护路径，不下放给普通请求身份。
-- `mohen_app` 是既有维护角色，只在确实存在它的实例（生产）上授予；全新隔离实例
-- 没有该角色，若直接 GRANT 会整条迁移失败（CI M1 authenticated HTTP acceptance）。
do $$
begin
  if exists(select from pg_roles where rolname = 'mohen_app') then
    grant execute on function personal.expire_due_personal_data_grants() to mohen_app;
  end if;
end $$;

alter table personal.personal_data_grants enable row level security;
alter table personal.personal_data_grant_events enable row level security;
alter table personal.grant_purpose_registry enable row level security;
alter table personal.grant_grantee_registry enable row level security;

drop policy if exists grants_self_read on personal.personal_data_grants;
create policy grants_self_read on personal.personal_data_grants
  for select to mohen_app_runtime
  using (principal_id = identity.current_app_principal_id());

drop policy if exists grant_events_self_read on personal.personal_data_grant_events;
create policy grant_events_self_read on personal.personal_data_grant_events
  for select to mohen_app_runtime
  using (principal_id = identity.current_app_principal_id());

-- 注册表对普通请求身份不可读，避免枚举受托方/用途清单。
drop policy if exists grant_purpose_registry_no_runtime on personal.grant_purpose_registry;
create policy grant_purpose_registry_no_runtime on personal.grant_purpose_registry
  for select to mohen_app_runtime using (false);
drop policy if exists grant_grantee_registry_no_runtime on personal.grant_grantee_registry;
create policy grant_grantee_registry_no_runtime on personal.grant_grantee_registry
  for select to mohen_app_runtime using (false);

revoke all on table personal.personal_data_grants from public;
revoke all on table personal.personal_data_grant_events from public;
revoke all on table personal.grant_purpose_registry from public;
revoke all on table personal.grant_grantee_registry from public;
revoke all on table personal.personal_data_grants from anon, authenticated, service_role;
revoke all on table personal.personal_data_grant_events from anon, authenticated, service_role;
revoke all on table personal.grant_purpose_registry from anon, authenticated, service_role;
revoke all on table personal.grant_grantee_registry from anon, authenticated, service_role;

grant usage on schema personal to mohen_app_runtime;
grant select on table personal.personal_data_grants to mohen_app_runtime;
grant select on table personal.personal_data_grant_events to mohen_app_runtime;

-- 9. 追加式审计：禁止 UPDATE/DELETE/TRUNCATE（§11.7.3.4）
create or replace function personal.reject_grant_event_mutation()
returns trigger
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
begin
  raise exception 'APPEND_ONLY_AUDIT' using errcode = '42501';
end $function$;

drop trigger if exists grant_events_append_only on personal.personal_data_grant_events;
create trigger grant_events_append_only
  before update or delete on personal.personal_data_grant_events
  for each row execute function personal.reject_grant_event_mutation();

drop trigger if exists grant_events_no_truncate on personal.personal_data_grant_events;
create trigger grant_events_no_truncate
  before truncate on personal.personal_data_grant_events
  for each statement execute function personal.reject_grant_event_mutation();

-- 10. 后置断言
do $$
begin
  if (select count(*) from pg_policy p join pg_class c on c.oid = p.polrelid
        join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'personal') < 4 then
    raise exception 'STOP: personal Schema 行策略不完整';
  end if;
  if not has_table_privilege('mohen_app_runtime', 'personal.personal_data_grants', 'SELECT')
     or has_table_privilege('mohen_app_runtime', 'personal.personal_data_grants', 'INSERT')
     or has_table_privilege('mohen_app_runtime', 'personal.personal_data_grants', 'UPDATE')
     or has_table_privilege('mohen_app_runtime', 'personal.personal_data_grant_events', 'INSERT') then
    raise exception 'STOP: Grant 表运行时权限越界（应仅 SELECT）';
  end if;
  if not has_function_privilege('mohen_app_runtime', 'personal.create_personal_data_grant(text, text, text, jsonb, text, text[], text, text, timestamptz, uuid)', 'EXECUTE')
     or has_function_privilege('anon', 'personal.create_personal_data_grant(text, text, text, jsonb, text, text[], text, text, timestamptz, uuid)', 'EXECUTE') then
    raise exception 'STOP: Grant 创建函数执行权限边界不正确';
  end if;
  if (select count(*) from personal.grant_purpose_registry) <> 0
     or (select count(*) from personal.grant_grantee_registry) <> 0 then
    raise exception 'STOP: 未签认前用途/受托方注册表必须为空（默认DENY）';
  end if;
end $$;

commit;
