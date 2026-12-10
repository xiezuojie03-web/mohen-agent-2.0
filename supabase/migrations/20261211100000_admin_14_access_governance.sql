-- Migration: admin_14 用户与项目权限治理（H-14 领域服务）
-- 施工依据：MOHEN_PRODUCT_EXPERIENCE_CONTRACT §6.3 第5条（用户/项目权限请求 → 核验主体、账户、项目、
--           动作、用途、期限 → Owner 授权或拒绝 → 更新 Membership/Grant/Session 和审计 → 到期/撤销失效）、
--           §6.4 决策身份分离、§6.6 承诺时限只是提醒不是资格有效期；
--           B3 V1.18 §11.6.2 owner 队列、§11.6.4 路径 P5、§11.6.5 关键缺失对象（Membership/Grant/Invite）；
--           MHKA-05 身份/权限/持久化；AUTHORITY_INDEX §35 `MAB-ADMIN-COMPLETE-01`。
-- 复用：identity.principals / identity.principal_accounts（G1）、public.users（账户）、
--       studio.projects（项目真源，只引用 project_id 不复制正文）、control.current_app_user_id()。
-- 不建第二身份真源；不把账户角色当项目权限。
-- 应用范围：本地隔离环境（mohen_dev）。生产应用须按报告逐项核对不变量，本文件不自行应用。
-- 可重入：前置断言 → IF NOT EXISTS 建对象 → 同名异结构守卫 → 后置断言。

begin;

-- 0. 前置断言：依赖的真实对象必须先存在，且形状与本节假设一致。
do $$
declare
  col_type text;
begin
  if to_regclass('public.users') is null then
    raise exception 'STOP: public.users 不存在，无法建立账户外键';
  end if;
  if to_regclass('identity.principals') is null then
    raise exception 'STOP: identity.principals 不存在（G1 未落地），禁止另建 Principal';
  end if;
  if to_regclass('studio.projects') is null then
    raise exception 'STOP: studio.projects 不存在，无法建立项目引用';
  end if;
  if to_regclass('control.session_verification_keys') is null then
    raise exception 'STOP: control.session_verification_keys 缺失，无法解析可信 Session';
  end if;

  select format_type(a.atttypid, a.atttypmod) into col_type
    from pg_attribute a
    join pg_class c on c.oid = a.attrelid
    join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'studio' and c.relname = 'projects' and a.attname = 'project_id' and a.attnum > 0;
  if col_type is distinct from 'uuid' then
    raise exception 'STOP: studio.projects.project_id 不是 uuid（实际 %），项目引用口径已变化', col_type;
  end if;

  if to_regprocedure('control.current_app_user_id()') is null then
    raise exception 'STOP: control.current_app_user_id() 缺失，无法解析可信 Session 身份';
  end if;
  if to_regrole('mohen_app_runtime') is null then
    raise exception 'STOP: mohen_app_runtime 角色缺失';
  end if;
end $$;

-- 1. Schema（身份域已由 G1 建立，这里只保证存在）
create schema if not exists identity;

-- 2. 同名异结构守卫：已存在表若不是本节定义的结构，停止而不是静默沿用。
do $$
declare
  mismatch text;
begin
  if to_regclass('identity.access_requests') is not null then
    select string_agg(name, ',') into mismatch
      from (values
        ('request_id','uuid'), ('subject_principal_id','uuid'), ('subject_account_user_id','uuid'),
        ('action_code','text'), ('status','text'), ('row_version','bigint')
      ) as t(name, type)
     where not exists (
       select 1 from pg_attribute a
        join pg_class c on c.oid = a.attrelid
        join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'identity' and c.relname = 'access_requests'
         and a.attname = t.name and format_type(a.atttypid, a.atttypmod) = t.type and a.attnum > 0
     );
    if mismatch is not null then
      raise exception 'STOP: identity.access_requests 已存在但缺列/类型不符：%', mismatch;
    end if;
  end if;
end $$;

-- 3. 表
create table if not exists identity.project_memberships (
  membership_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals (principal_id),
  account_user_id uuid not null references public.users (user_id),
  project_id uuid not null references studio.projects (project_id),
  role_code text not null check (role_code in ('viewer','researcher','author','curator')),
  status text not null default 'PENDING' check (status in ('PENDING','ACTIVE','SUSPENDED','REVOKED','EXPIRED')),
  granted_by_actor_ref text not null,
  request_id uuid,
  granted_at timestamptz not null default now(),
  -- null = 长期；长期不是「永久有效」，而是按复审条件失效，故不得据此当成永不过期。
  valid_until timestamptz,
  revoked_at timestamptz,
  revocation_reason text,
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists project_memberships_active_uniq
  on identity.project_memberships (principal_id, project_id, role_code)
  where status = 'ACTIVE';

create table if not exists identity.governance_grants (
  grant_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals (principal_id),
  account_user_id uuid not null references public.users (user_id),
  action_code text not null check (action_code in ('project.view','project.research','project.author','project.curate','platform.operator','platform.reviewer')),
  project_id uuid references studio.projects (project_id),
  purpose_code text not null,
  scope jsonb not null default '{}'::jsonb,
  status text not null check (status in ('ACTIVE','REVOKED','EXPIRED','SUSPENDED')),
  issued_by_user_id uuid not null references public.users (user_id),
  request_id uuid,
  issued_at timestamptz not null default now(),
  valid_until timestamptz,
  revoked_at timestamptz,
  revocation_reason text,
  supersedes_grant_id uuid references identity.governance_grants (grant_id),
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists governance_grants_active_uniq
  on identity.governance_grants (principal_id, action_code, coalesce(project_id, '00000000-0000-0000-0000-000000000000'::uuid))
  where status = 'ACTIVE';

create table if not exists identity.access_requests (
  request_id uuid primary key default gen_random_uuid(),
  subject_principal_id uuid not null references identity.principals (principal_id),
  subject_account_user_id uuid not null references public.users (user_id),
  requested_by_principal_id uuid not null references identity.principals (principal_id),
  project_id uuid references studio.projects (project_id),
  action_code text not null check (action_code in ('project.view','project.research','project.author','project.curate','platform.operator','platform.reviewer')),
  purpose_code text not null,
  requested_scope jsonb not null default '{}'::jsonb,
  requested_until timestamptz,
  status text not null default 'REQUESTED' check (status in ('REQUESTED','APPROVED','REJECTED','WITHDRAWN','EXPIRED','REVOKED')),
  verified_at timestamptz,
  verified_by_user_id uuid references public.users (user_id),
  verification_note text,
  decided_by_user_id uuid references public.users (user_id),
  decided_at timestamptz,
  decision_reason text,
  decision_ref uuid,
  idempotency_key text,
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists access_requests_idempotency_uniq
  on identity.access_requests (idempotency_key) where idempotency_key is not null;

create table if not exists identity.invites (
  invite_id uuid primary key default gen_random_uuid(),
  email text not null,
  project_id uuid references studio.projects (project_id),
  action_code text not null check (action_code in ('project.view','project.research','project.author','project.curate')),
  token_hash text not null,
  status text not null default 'PENDING' check (status in ('PENDING','ACCEPTED','EXPIRED','REVOKED')),
  invited_by_user_id uuid not null references public.users (user_id),
  expires_at timestamptz not null,
  accepted_at timestamptz,
  accepted_user_id uuid references public.users (user_id),
  accepted_principal_id uuid references identity.principals (principal_id),
  revoked_at timestamptz,
  revocation_reason text,
  idempotency_key text,
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists invites_token_uniq on identity.invites (token_hash);
create unique index if not exists invites_idempotency_uniq
  on identity.invites (idempotency_key) where idempotency_key is not null;

-- 追加式审计：没有 UPDATE/DELETE 授权，写入只经下面的 security definer 函数。
create table if not exists identity.access_events (
  event_id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in (
    'REQUEST_CREATED','REQUEST_VERIFIED','REQUEST_APPROVED','REQUEST_REJECTED','REQUEST_WITHDRAWN',
    'GRANT_ISSUED','GRANT_REVOKED','GRANT_EXPIRED','MEMBERSHIP_GRANTED','MEMBERSHIP_REVOKED','MEMBERSHIP_EXPIRED',
    'INVITE_CREATED','INVITE_ACCEPTED','INVITE_REVOKED')),
  request_ref uuid,
  grant_ref uuid,
  membership_ref uuid,
  invite_ref uuid,
  actor_user_id uuid,
  actor_role text,
  subject_principal_id uuid,
  reason text,
  before_state jsonb,
  after_state jsonb,
  idempotency_key text,
  occurred_at timestamptz not null default now()
);
create index if not exists access_events_occurred_idx on identity.access_events (occurred_at desc);
create unique index if not exists access_events_idempotency_uniq
  on identity.access_events (event_type, idempotency_key) where idempotency_key is not null;

-- 3.1 默认值兜底（表已存在时 create table if not exists 不会补默认值，这里显式对齐）
alter table identity.project_memberships alter column status set default 'PENDING';
alter table identity.access_requests alter column status set default 'REQUESTED';
alter table identity.invites alter column status set default 'PENDING';

-- 4. 会话角色判定（RLS 策略与函数共用；只读 public.users 的真实角色，不信任客户端自报）
create or replace function identity.current_actor_has_role(p_role text)
returns boolean
language sql
stable
security definer
set search_path to 'pg_catalog'
as $function$
  select coalesce((
    select p_role = any(u.roles)
      from public.users u
     where u.user_id = control.current_app_user_id()
       and u.status = 'active'
  ), false)
$function$;

/** 当前会话是否为 Owner：账户邮箱必须等于本事务内注入的 mohen.owner_email，
 *  且账户具备 Owner 开通时的四角色形态。两者任一不成立即不是 Owner。
 *  mohen.owner_email 由服务端从其自身环境注入，客户端无法自报。 */
create or replace function identity.current_actor_is_owner()
returns boolean
language sql
stable
security definer
set search_path to 'pg_catalog'
as $function$
  select coalesce((
    select lower(u.email) = lower(coalesce(nullif(current_setting('mohen.owner_email', true), ''), '\u0000'))
           and u.roles @> array['member','creator','operator','reviewer']::text[]
      from public.users u
     where u.user_id = control.current_app_user_id()
       and u.status = 'active'
  ), false)
$function$;

-- 5. 写动作（全部走 security definer；返回稳定文本码，前端不得自行推断成功）
create or replace function identity.log_access_event(
  p_event_type text, p_actor uuid, p_actor_role text, p_subject uuid,
  p_reason text, p_before jsonb, p_after jsonb, p_idempotency_key text,
  p_request uuid default null, p_grant uuid default null,
  p_membership uuid default null, p_invite uuid default null
) returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_id uuid;
begin
  if p_idempotency_key is not null then
    select e.event_id into v_id from identity.access_events e
     where e.event_type = p_event_type and e.idempotency_key = p_idempotency_key
     limit 1;
    if v_id is not null then return v_id; end if;
  end if;
  insert into identity.access_events (
    event_type, request_ref, grant_ref, membership_ref, invite_ref,
    actor_user_id, actor_role, subject_principal_id, reason, before_state, after_state,
    idempotency_key)
  values (
    p_event_type, p_request, p_grant, p_membership, p_invite,
    p_actor, p_actor_role, p_subject, p_reason, p_before, p_after,
    p_idempotency_key)
  returning event_id into v_id;
  return v_id;
end $function$;

/** 本人发起权限请求（核验前的 REQUESTED）。project.* 需真实项目；platform.* 不需要项目。 */
create or replace function identity.create_my_access_request(
  p_project uuid, p_action text, p_purpose text, p_scope jsonb, p_until timestamptz,
  p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_actor uuid := control.current_app_user_id();
  v_principal uuid;
  v_request uuid;
begin
  if v_actor is null then return 'login_required'; end if;
  -- ensure_current_principal() 返回 TABLE，必须 select 取值；它不是可直接赋值的标量函数。
  select p.principal_id into v_principal from identity.ensure_current_principal() p;
  if v_principal is null then return 'principal_unavailable'; end if;
  if p_action not in ('project.view','project.research','project.author','project.curate','platform.operator','platform.reviewer') then
    return 'invalid_action';
  end if;
  if p_purpose is null or length(btrim(p_purpose)) = 0 then return 'purpose_required'; end if;
  if p_action like 'project.%' then
    if p_project is null then return 'project_required'; end if;
    if not exists (select 1 from studio.projects where project_id = p_project) then return 'project_not_found'; end if;
  else
    if p_project is not null then return 'project_not_applicable'; end if;
  end if;
  if p_idempotency_key is not null then
    select request_id into v_request from identity.access_requests
     where idempotency_key = p_idempotency_key limit 1;
    if v_request is not null then return 'ok'; end if;
  end if;

  insert into identity.access_requests (
    subject_principal_id, subject_account_user_id, requested_by_principal_id,
    project_id, action_code, purpose_code, requested_scope, requested_until, idempotency_key)
  values (
    v_principal, v_actor, v_principal, p_project, p_action, p_purpose,
    coalesce(p_scope, '{}'::jsonb), p_until, p_idempotency_key)
  returning request_id into v_request;

  perform identity.log_access_event('REQUEST_CREATED', v_actor,
    (select array_to_string(u.roles, ',') from public.users u where u.user_id = v_actor),
    v_principal, p_purpose,
    null, jsonb_build_object('status','REQUESTED','action_code',p_action,'project_id',p_project),
    p_idempotency_key, v_request, null, null, null);
  return 'ok';
end $function$;

/** 核验一步：主体、账户、项目、动作、用途、期限逐项核（由运营执行，不代表授权）。 */
create or replace function identity.verify_access_request(
  p_actor uuid, p_request uuid, p_note text, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_req identity.access_requests;
  v_actor_roles text[];
begin
  if control.current_app_user_id() is distinct from p_actor then return 'forbidden'; end if;
  select roles into v_actor_roles from public.users where user_id = p_actor and status = 'active';
  if v_actor_roles is null then return 'forbidden'; end if;
  if not (v_actor_roles && array['operator','reviewer']::text[]) then return 'operator_required'; end if;

  select * into v_req from identity.access_requests where request_id = p_request for update;
  if not found then return 'request_not_found'; end if;
  if v_req.status <> 'REQUESTED' then return 'request_not_open'; end if;
  if v_req.verified_at is not null then return 'request_already_verified'; end if;
  if v_req.subject_account_user_id = p_actor then return 'self_verification_forbidden'; end if;
  if not exists (select 1 from public.users where user_id = v_req.subject_account_user_id and status = 'active') then
    return 'subject_account_inactive';
  end if;
  if v_req.project_id is not null
     and not exists (select 1 from studio.projects where project_id = v_req.project_id) then
    return 'project_not_found';
  end if;
  if v_req.requested_until is not null and v_req.requested_until <= statement_timestamp() then
    return 'requested_window_already_passed';
  end if;

  update identity.access_requests r set
    verified_at = statement_timestamp(), verified_by_user_id = p_actor,
    verification_note = nullif(btrim(coalesce(p_note,'')), ''),
    row_version = r.row_version + 1, updated_at = statement_timestamp()
   where r.request_id = p_request;

  perform identity.log_access_event('REQUEST_VERIFIED', p_actor, array_to_string(v_actor_roles, ','),
    v_req.subject_principal_id, nullif(btrim(coalesce(p_note,'')), ''),
    jsonb_build_object('verified_at', v_req.verified_at),
    jsonb_build_object('verified_at', statement_timestamp(), 'verified_by', p_actor),
    p_idempotency_key, p_request, null, null, null);
  return 'ok';
end $function$;

/** Owner 决定：授权即落地为 Membership（project.*）或 GovernanceGrant（platform.*），并留审计。
 *  已核验是前置；未核验的请求不得被批准。 */
create or replace function identity.decide_access_request(
  p_actor uuid, p_request uuid, p_decision text, p_reason text,
  p_expected_version bigint, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_req identity.access_requests;
  v_new_ref uuid;
  v_role text;
  v_now timestamptz := statement_timestamp();
begin
  if control.current_app_user_id() is distinct from p_actor then return 'forbidden'; end if;
  if coalesce(current_setting('mohen.owner_email', true), '') = '' then return 'owner_not_configured'; end if;
  if not identity.current_actor_is_owner() then return 'owner_required'; end if;
  if p_decision not in ('approve','reject') then return 'invalid_decision'; end if;
  if p_reason is null or length(btrim(p_reason)) = 0 then return 'reason_required'; end if;

  select * into v_req from identity.access_requests where request_id = p_request for update;
  if not found then return 'request_not_found'; end if;
  if p_expected_version is null or v_req.row_version <> p_expected_version then return 'version_conflict'; end if;
  if v_req.status <> 'REQUESTED' then return 'request_not_open'; end if;
  if v_req.verified_at is null then return 'verification_required'; end if;
  if v_req.subject_account_user_id = p_actor then return 'self_decision_forbidden'; end if;

  if p_decision = 'reject' then
    update identity.access_requests r set
      status = 'REJECTED', decided_by_user_id = p_actor, decided_at = v_now,
      decision_reason = btrim(p_reason), decision_ref = null,
      row_version = r.row_version + 1, updated_at = v_now
     where r.request_id = p_request;
    perform identity.log_access_event('REQUEST_REJECTED', p_actor, 'owner',
      v_req.subject_principal_id, btrim(p_reason),
      jsonb_build_object('status', v_req.status),
      jsonb_build_object('status','REJECTED','decided_at', v_now),
      p_idempotency_key, p_request, null, null, null);
    return 'ok';
  end if;

  if v_req.action_code like 'project.%' then
    -- 项目类动作必须落在具体项目上：project_memberships.project_id 为 not null，
    -- 缺项目时若直接 insert 会抛约束错误（HTTP 500），这里失败关闭为可解释的 400。
    if v_req.project_id is null then return 'project_required'; end if;
    v_role := case v_req.action_code
                when 'project.view' then 'viewer'
                when 'project.research' then 'researcher'
                when 'project.author' then 'author'
                else 'curator' end;
    insert into identity.project_memberships (
      principal_id, account_user_id, project_id, role_code, status,
      granted_by_actor_ref, request_id, valid_until)
    values (
      v_req.subject_principal_id, v_req.subject_account_user_id, v_req.project_id, v_role, 'ACTIVE',
      'owner:' || p_actor::text, p_request, v_req.requested_until)
    on conflict do nothing
    returning membership_id into v_new_ref;
    if v_new_ref is null then return 'membership_already_active'; end if;
    perform identity.log_access_event('MEMBERSHIP_GRANTED', p_actor, 'owner',
      v_req.subject_principal_id, btrim(p_reason), null,
      jsonb_build_object('membership_id', v_new_ref, 'role_code', v_role,
                         'project_id', v_req.project_id, 'valid_until', v_req.requested_until),
      p_idempotency_key, p_request, null, v_new_ref, null);
  else
    insert into identity.governance_grants (
      principal_id, account_user_id, action_code, project_id, purpose_code, scope,
      status, issued_by_user_id, request_id, valid_until)
    values (
      v_req.subject_principal_id, v_req.subject_account_user_id, v_req.action_code, null,
      v_req.purpose_code, v_req.requested_scope, 'ACTIVE', p_actor, p_request, v_req.requested_until)
    on conflict do nothing
    returning grant_id into v_new_ref;
    if v_new_ref is null then return 'grant_already_active'; end if;
    perform identity.log_access_event('GRANT_ISSUED', p_actor, 'owner',
      v_req.subject_principal_id, btrim(p_reason), null,
      jsonb_build_object('grant_id', v_new_ref, 'action_code', v_req.action_code,
                         'valid_until', v_req.requested_until),
      p_idempotency_key, p_request, v_new_ref, null, null);
  end if;

  update identity.access_requests r set
    status = 'APPROVED', decided_by_user_id = p_actor, decided_at = v_now,
    decision_reason = btrim(p_reason), decision_ref = v_new_ref,
    row_version = r.row_version + 1, updated_at = v_now
   where r.request_id = p_request;
  perform identity.log_access_event('REQUEST_APPROVED', p_actor, 'owner',
    v_req.subject_principal_id, btrim(p_reason),
    jsonb_build_object('status', v_req.status),
    jsonb_build_object('status','APPROVED','decision_ref', v_new_ref,'decided_at', v_now),
    p_idempotency_key || ':approved', p_request, v_new_ref, null, null);
  return 'ok';
end $function$;

/** 撤销授权（运营或 Owner）；撤销后该授权不再被任何消费路径认作有效。 */
create or replace function identity.revoke_governance_grant(
  p_actor uuid, p_grant uuid, p_reason text, p_expected_version bigint, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_g identity.governance_grants;
  v_roles text[];
  v_now timestamptz := statement_timestamp();
begin
  if control.current_app_user_id() is distinct from p_actor then return 'forbidden'; end if;
  select roles into v_roles from public.users where user_id = p_actor and status = 'active';
  if v_roles is null then return 'forbidden'; end if;
  if not (v_roles && array['operator','reviewer']::text[]) and not identity.current_actor_is_owner() then
    return 'operator_required';
  end if;
  if p_reason is null or length(btrim(p_reason)) = 0 then return 'reason_required'; end if;

  select * into v_g from identity.governance_grants where grant_id = p_grant for update;
  if not found then return 'grant_not_found'; end if;
  if p_expected_version is null or v_g.row_version <> p_expected_version then return 'version_conflict'; end if;
  if v_g.status <> 'ACTIVE' then return 'grant_not_active'; end if;

  update identity.governance_grants g set
    status = 'REVOKED', revoked_at = v_now, revocation_reason = btrim(p_reason),
    row_version = g.row_version + 1, updated_at = v_now
   where g.grant_id = p_grant;
  update identity.access_requests r set status = 'REVOKED', row_version = r.row_version + 1, updated_at = v_now
   where r.decision_ref = p_grant and r.status = 'APPROVED';

  perform identity.log_access_event('GRANT_REVOKED', p_actor, array_to_string(v_roles, ','),
    v_g.principal_id, btrim(p_reason),
    jsonb_build_object('status', v_g.status),
    jsonb_build_object('status','REVOKED','revoked_at', v_now),
    p_idempotency_key, null, p_grant, null, null);
  return 'ok';
end $function$;

/** 到期失效：只处置已过期的 ACTIVE 行，逐个留事件；不动未到期行。 */
create or replace function identity.expire_governance_access(p_actor uuid, p_idempotency_key text)
returns integer
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_roles text[];
  v_g identity.governance_grants;
  v_m identity.project_memberships;
  v_n integer := 0;
  v_now timestamptz := statement_timestamp();
begin
  if control.current_app_user_id() is distinct from p_actor then return 0; end if;
  select roles into v_roles from public.users where user_id = p_actor and status = 'active';
  if v_roles is null or not (v_roles && array['operator','reviewer']::text[]) then return 0; end if;

  for v_g in select * from identity.governance_grants
              where status = 'ACTIVE' and valid_until is not null and valid_until <= v_now
              for update loop
    update identity.governance_grants g set status = 'EXPIRED', row_version = g.row_version + 1, updated_at = v_now
     where g.grant_id = v_g.grant_id;
    perform identity.log_access_event('GRANT_EXPIRED', p_actor, array_to_string(v_roles, ','),
      v_g.principal_id, 'valid_until 已过', jsonb_build_object('status','ACTIVE'),
      jsonb_build_object('status','EXPIRED','valid_until', v_g.valid_until),
      p_idempotency_key, null, v_g.grant_id, null, null);
    v_n := v_n + 1;
  end loop;

  for v_m in select * from identity.project_memberships
              where status = 'ACTIVE' and valid_until is not null and valid_until <= v_now
              for update loop
    update identity.project_memberships m set status = 'EXPIRED', row_version = m.row_version + 1, updated_at = v_now
     where m.membership_id = v_m.membership_id;
    perform identity.log_access_event('MEMBERSHIP_EXPIRED', p_actor, array_to_string(v_roles, ','),
      v_m.principal_id, 'valid_until 已过', jsonb_build_object('status','ACTIVE'),
      jsonb_build_object('status','EXPIRED','valid_until', v_m.valid_until),
      p_idempotency_key, null, null, v_m.membership_id, null);
    v_n := v_n + 1;
  end loop;
  return v_n;
end $function$;

/** 撤销项目成员资格（运营或 Owner）。 */
create or replace function identity.revoke_project_membership(
  p_actor uuid, p_membership uuid, p_reason text, p_expected_version bigint, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_m identity.project_memberships;
  v_roles text[];
  v_now timestamptz := statement_timestamp();
begin
  if control.current_app_user_id() is distinct from p_actor then return 'forbidden'; end if;
  select roles into v_roles from public.users where user_id = p_actor and status = 'active';
  if v_roles is null or not (v_roles && array['operator','reviewer']::text[]) then return 'operator_required'; end if;
  if p_reason is null or length(btrim(p_reason)) = 0 then return 'reason_required'; end if;

  select * into v_m from identity.project_memberships where membership_id = p_membership for update;
  if not found then return 'membership_not_found'; end if;
  if p_expected_version is null or v_m.row_version <> p_expected_version then return 'version_conflict'; end if;
  if v_m.status <> 'ACTIVE' then return 'membership_not_active'; end if;

  update identity.project_memberships m set
    status = 'REVOKED', revoked_at = v_now, revocation_reason = btrim(p_reason),
    row_version = m.row_version + 1, updated_at = v_now
   where m.membership_id = p_membership;

  perform identity.log_access_event('MEMBERSHIP_REVOKED', p_actor, array_to_string(v_roles, ','),
    v_m.principal_id, btrim(p_reason), jsonb_build_object('status','ACTIVE'),
    jsonb_build_object('status','REVOKED','revoked_at', v_now),
    p_idempotency_key, null, null, p_membership, null);
  return 'ok';
end $function$;

/** 签发邀请（运营）。邀请在被人接受之前不授予任何权限。 */
create or replace function identity.create_access_invite(
  p_actor uuid, p_email text, p_project uuid, p_action text, p_token_hash text,
  p_expires_at timestamptz, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_roles text[];
  v_invite uuid;
begin
  if control.current_app_user_id() is distinct from p_actor then return 'forbidden'; end if;
  select roles into v_roles from public.users where user_id = p_actor and status = 'active';
  if v_roles is null or not (v_roles && array['operator','reviewer']::text[]) then return 'operator_required'; end if;
  if p_email is null or p_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then return 'invalid_email'; end if;
  if p_action not in ('project.view','project.research','project.author','project.curate') then return 'invalid_action'; end if;
  if p_project is null then return 'project_required'; end if;
  if not exists (select 1 from studio.projects where project_id = p_project) then return 'project_not_found'; end if;
  if p_token_hash is null or length(p_token_hash) < 32 then return 'invalid_token'; end if;
  if p_expires_at is null or p_expires_at <= statement_timestamp() then return 'invalid_expiry'; end if;
  if p_idempotency_key is not null and exists (
    select 1 from identity.invites where idempotency_key = p_idempotency_key) then return 'ok'; end if;

  insert into identity.invites (email, project_id, action_code, token_hash, status,
    invited_by_user_id, expires_at, idempotency_key)
  values (lower(btrim(p_email)), p_project, p_action, p_token_hash, 'PENDING',
    p_actor, p_expires_at, p_idempotency_key)
  returning invite_id into v_invite;

  perform identity.log_access_event('INVITE_CREATED', p_actor, array_to_string(v_roles, ','),
    null, lower(btrim(p_email)), null,
    jsonb_build_object('invite_id', v_invite, 'action_code', p_action, 'project_id', p_project,
                       'expires_at', p_expires_at),
    p_idempotency_key, null, null, null, v_invite);
  return 'ok';
end $function$;

create or replace function identity.revoke_access_invite(
  p_actor uuid, p_invite uuid, p_reason text, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_roles text[];
  v_i identity.invites;
begin
  if control.current_app_user_id() is distinct from p_actor then return 'forbidden'; end if;
  select roles into v_roles from public.users where user_id = p_actor and status = 'active';
  if v_roles is null or not (v_roles && array['operator','reviewer']::text[]) then return 'operator_required'; end if;
  select * into v_i from identity.invites where invite_id = p_invite for update;
  if not found then return 'invite_not_found'; end if;
  if v_i.status <> 'PENDING' then return 'invite_not_pending'; end if;

  update identity.invites i set status = 'REVOKED', revoked_at = statement_timestamp(),
    revocation_reason = nullif(btrim(coalesce(p_reason,'')), ''),
    row_version = i.row_version + 1, updated_at = statement_timestamp()
   where i.invite_id = p_invite;
  perform identity.log_access_event('INVITE_REVOKED', p_actor, array_to_string(v_roles, ','),
    null, nullif(btrim(coalesce(p_reason,'')), ''), jsonb_build_object('status','PENDING'),
    jsonb_build_object('status','REVOKED'), p_idempotency_key, null, null, null, p_invite);
  return 'ok';
end $function$;

/** 接受邀请：本人登录后凭 token 接受；接受前不授予权限，接受时才落地成员资格。 */
create or replace function identity.accept_access_invite(
  p_token_hash text, p_idempotency_key text
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_actor uuid := control.current_app_user_id();
  v_principal uuid;
  v_i identity.invites;
  v_email text;
  v_role text;
  v_membership uuid;
  v_now timestamptz := statement_timestamp();
begin
  if v_actor is null then return 'login_required'; end if;
  select p.principal_id into v_principal from identity.ensure_current_principal() p;
  if v_principal is null then return 'principal_unavailable'; end if;
  select email into v_email from public.users where user_id = v_actor and status = 'active';
  if v_email is null then return 'login_required'; end if;
  select * into v_i from identity.invites where token_hash = p_token_hash for update;
  if not found then return 'invite_not_found'; end if;
  if v_i.status = 'ACCEPTED' and v_i.accepted_user_id = v_actor then return 'ok'; end if;
  if v_i.status <> 'PENDING' then return 'invite_not_pending'; end if;
  if v_i.expires_at <= v_now then
    update identity.invites i set status = 'EXPIRED', row_version = i.row_version + 1, updated_at = v_now
     where i.invite_id = v_i.invite_id;
    return 'invite_expired';
  end if;
  if lower(v_email) <> lower(v_i.email) then return 'invite_email_mismatch'; end if;

  v_role := case v_i.action_code
              when 'project.view' then 'viewer'
              when 'project.research' then 'researcher'
              when 'project.author' then 'author'
              else 'curator' end;
  insert into identity.project_memberships (
    principal_id, account_user_id, project_id, role_code, status, granted_by_actor_ref, granted_at)
  values (v_principal, v_actor, v_i.project_id, v_role, 'ACTIVE', 'invite:' || v_i.invite_id::text, v_now)
  on conflict do nothing
  returning membership_id into v_membership;

  update identity.invites i set status = 'ACCEPTED', accepted_at = v_now,
    accepted_user_id = v_actor, accepted_principal_id = v_principal,
    row_version = i.row_version + 1, updated_at = v_now
   where i.invite_id = v_i.invite_id;

  perform identity.log_access_event('INVITE_ACCEPTED', v_actor, 'invitee', v_principal, null,
    jsonb_build_object('status','PENDING'),
    jsonb_build_object('status','ACCEPTED','membership_id', v_membership, 'role_code', v_role),
    p_idempotency_key, null, null, v_membership, v_i.invite_id);
  return 'ok';
end $function$;

-- 6. RLS：运营/审核可读全部；请求与被授予主体可读自己的行；写入不经表权限。
alter table identity.project_memberships enable row level security;
alter table identity.governance_grants enable row level security;
alter table identity.access_requests enable row level security;
alter table identity.invites enable row level security;
alter table identity.access_events enable row level security;

drop policy if exists project_memberships_admin_read on identity.project_memberships;
create policy project_memberships_admin_read on identity.project_memberships
  for select using (
    identity.current_actor_has_role('operator') or identity.current_actor_has_role('reviewer')
    or principal_id = identity.current_app_principal_id());

drop policy if exists governance_grants_admin_read on identity.governance_grants;
create policy governance_grants_admin_read on identity.governance_grants
  for select using (
    identity.current_actor_has_role('operator') or identity.current_actor_has_role('reviewer')
    or principal_id = identity.current_app_principal_id());

drop policy if exists access_requests_admin_read on identity.access_requests;
create policy access_requests_admin_read on identity.access_requests
  for select using (
    identity.current_actor_has_role('operator') or identity.current_actor_has_role('reviewer')
    or requested_by_principal_id = identity.current_app_principal_id());

drop policy if exists access_invites_admin_read on identity.invites;
create policy access_invites_admin_read on identity.invites
  for select using (identity.current_actor_has_role('operator') or identity.current_actor_has_role('reviewer'));

drop policy if exists access_events_admin_read on identity.access_events;
create policy access_events_admin_read on identity.access_events
  for select using (
    identity.current_actor_has_role('operator') or identity.current_actor_has_role('reviewer')
    or subject_principal_id = identity.current_app_principal_id());

-- 7. GRANT：只给只读；写动作只能经 security definer 函数。
revoke all on table identity.project_memberships from public;
revoke all on table identity.governance_grants from public;
revoke all on table identity.access_requests from public;
revoke all on table identity.invites from public;
revoke all on table identity.access_events from public;
grant select on table identity.project_memberships to mohen_app_runtime;
grant select on table identity.governance_grants to mohen_app_runtime;
grant select on table identity.access_requests to mohen_app_runtime;
grant select on table identity.invites to mohen_app_runtime;
grant select on table identity.access_events to mohen_app_runtime;

revoke all on function identity.current_actor_has_role(text) from public;
revoke all on function identity.current_actor_is_owner() from public;
revoke all on function identity.log_access_event(text, uuid, text, uuid, text, jsonb, jsonb, text, uuid, uuid, uuid, uuid) from public;
revoke all on function identity.create_my_access_request(uuid, text, text, jsonb, timestamptz, text) from public;
revoke all on function identity.verify_access_request(uuid, uuid, text, text) from public;
revoke all on function identity.decide_access_request(uuid, uuid, text, text, bigint, text) from public;
revoke all on function identity.revoke_governance_grant(uuid, uuid, text, bigint, text) from public;
revoke all on function identity.expire_governance_access(uuid, text) from public;
revoke all on function identity.revoke_project_membership(uuid, uuid, text, bigint, text) from public;
revoke all on function identity.create_access_invite(uuid, text, uuid, text, text, timestamptz, text) from public;
revoke all on function identity.revoke_access_invite(uuid, uuid, text, text) from public;
revoke all on function identity.accept_access_invite(text, text) from public;

grant execute on function identity.current_actor_has_role(text) to mohen_app_runtime;
grant execute on function identity.current_actor_is_owner() to mohen_app_runtime;
grant execute on function identity.create_my_access_request(uuid, text, text, jsonb, timestamptz, text) to mohen_app_runtime;
grant execute on function identity.verify_access_request(uuid, uuid, text, text) to mohen_app_runtime;
grant execute on function identity.decide_access_request(uuid, uuid, text, text, bigint, text) to mohen_app_runtime;
grant execute on function identity.revoke_governance_grant(uuid, uuid, text, bigint, text) to mohen_app_runtime;
grant execute on function identity.expire_governance_access(uuid, text) to mohen_app_runtime;
grant execute on function identity.revoke_project_membership(uuid, uuid, text, bigint, text) to mohen_app_runtime;
grant execute on function identity.create_access_invite(uuid, text, uuid, text, text, timestamptz, text) to mohen_app_runtime;
grant execute on function identity.revoke_access_invite(uuid, uuid, text, text) to mohen_app_runtime;
grant execute on function identity.accept_access_invite(text, text) to mohen_app_runtime;

-- 8. 后置断言：结构、RLS、权限与函数签名必须与本节承诺一致，否则整笔回滚。
do $$
declare
  v_missing text;
begin
  select string_agg(t, ',') into v_missing
    from (values ('identity.project_memberships'),('identity.governance_grants'),
                 ('identity.access_requests'),('identity.invites'),('identity.access_events')) as x(t)
   where to_regclass(t) is null;
  if v_missing is not null then
    raise exception 'POST: 表缺失 %', v_missing;
  end if;

  select string_agg(c.relname, ',') into v_missing
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'identity'
     and c.relname in ('project_memberships','governance_grants','access_requests','invites','access_events')
     and not c.relrowsecurity;
  if v_missing is not null then
    raise exception 'POST: 以下表未启用 RLS：%', v_missing;
  end if;

  -- mohen_app_runtime 只允许 SELECT；出现任何写权限即失败关闭。
  select string_agg(table_name || ':' || privilege_type, ',') into v_missing
    from information_schema.role_table_grants
   where table_schema = 'identity'
     and table_name in ('project_memberships','governance_grants','access_requests','invites','access_events')
     and grantee = 'mohen_app_runtime'
     and privilege_type <> 'SELECT';
  if v_missing is not null then
    raise exception 'POST: mohen_app_runtime 获得了写权限 %', v_missing;
  end if;

  if to_regprocedure('identity.decide_access_request(uuid,uuid,text,text,bigint,text)') is null then
    raise exception 'POST: identity.decide_access_request 缺失';
  end if;
  if to_regprocedure('identity.current_actor_is_owner()') is null then
    raise exception 'POST: identity.current_actor_is_owner 缺失';
  end if;
end $$;

commit;
