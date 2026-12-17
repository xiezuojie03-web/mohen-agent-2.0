-- Migration: personal_01 identity Principal / Account 映射（G1）
-- 施工依据：B3 V1.15 §11.7.2（§11.7.2.1 对象边界、§11.7.2.2 identity.principals、
--           §11.7.2.3 identity.principal_accounts、§11.7.2.4 创建时机与Owner解析）、
--           §11.7.6 RLS/GRANT 矩阵、§11.7.8 迁移顺序与可重入性；PLAN V1.72 §12.2。
-- 应用范围：本地隔离环境（mohen_dev）。生产应用须按 §11.7.8.3 单独专业授权，本文件不构成生产迁移授权。
-- 可重入：前置断言 → IF NOT EXISTS 建对象 → 同名异结构守卫 → 后置断言。

begin;

-- 0. 前置断言：只接受 §11.7.2.3 外键核验门确认过的账户主键与身份解析函数。
do $$
declare
  col_type text;
  col_notnull boolean;
begin
  if to_regclass('public.users') is null then
    raise exception 'STOP: public.users 不存在，无法建立 account_user_id 外键';
  end if;

  select format_type(a.atttypid, a.atttypmod), a.attnotnull
    into col_type, col_notnull
    from pg_attribute a
    join pg_class c on c.oid = a.attrelid
    join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relname = 'users' and a.attname = 'user_id' and a.attnum > 0;

  if col_type is distinct from 'uuid' or col_notnull is not true then
    raise exception 'STOP: public.users.user_id 不是 uuid NOT NULL（实际 % / notnull=%），§11.7.2.3 核验口径已变化', col_type, col_notnull;
  end if;

  if not exists (
    select 1 from pg_index i
      join pg_class c on c.oid = i.indrelid
      join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relname = 'users' and i.indisprimary
       and (
         select array_agg(a.attname order by a.attname)
           from unnest(i.indkey) as k(attnum)
           join pg_attribute a on a.attrelid = i.indrelid and a.attnum = k.attnum
       ) = array['user_id']::name[]
  ) then
    raise exception 'STOP: public.users 主键不是单列 user_id，禁止猜测账户键';
  end if;

  if to_regprocedure('control.current_app_user_id()') is null then
    raise exception 'STOP: control.current_app_user_id() 缺失，无法解析可信Session身份';
  end if;

  if to_regrole('mohen_app_runtime') is null then
    raise exception 'STOP: mohen_app_runtime 角色缺失';
  end if;
end $$;

-- 1. Schema
create schema if not exists identity;

-- 2. 同名异结构守卫：已存在表必须是本节定义的结构，否则停止而不是静默跳过。
do $$
declare
  mismatch text;
begin
  if to_regclass('identity.principals') is not null then
    select string_agg(name, ',') into mismatch
      from (values
        ('principal_id','uuid'), ('principal_status','text'),
        ('created_at','timestamp with time zone'), ('updated_at','timestamp with time zone'),
        ('closed_at','timestamp with time zone'), ('row_version','bigint')
      ) as t(name, type)
     where not exists (
       select 1 from pg_attribute a
         join pg_class c on c.oid = a.attrelid
         join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'identity' and c.relname = 'principals'
          and a.attname = t.name and a.attnum > 0 and not a.attisdropped
          and format_type(a.atttypid, a.atttypmod) = t.type
     );
    if mismatch is not null then
      raise exception 'STOP: identity.principals 已存在但与 §11.7.2.2 不一致（缺列/类型不符：%）', mismatch;
    end if;
  end if;

  if to_regclass('identity.principal_accounts') is not null then
    select string_agg(name, ',') into mismatch
      from (values
        ('principal_account_id','uuid'), ('principal_id','uuid'), ('account_user_id','uuid'),
        ('link_status','text'), ('is_primary','boolean'),
        ('verified_at','timestamp with time zone'), ('linked_at','timestamp with time zone'),
        ('unlinked_at','timestamp with time zone'),
        ('created_at','timestamp with time zone'), ('updated_at','timestamp with time zone'),
        ('row_version','bigint')
      ) as t(name, type)
     where not exists (
       select 1 from pg_attribute a
         join pg_class c on c.oid = a.attrelid
         join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'identity' and c.relname = 'principal_accounts'
          and a.attname = t.name and a.attnum > 0 and not a.attisdropped
          and format_type(a.atttypid, a.atttypmod) = t.type
     );
    if mismatch is not null then
      raise exception 'STOP: identity.principal_accounts 已存在但与 §11.7.2.3 不一致（缺列/类型不符：%）', mismatch;
    end if;
  end if;
end $$;

-- 3. identity.principals —— 个人数据主体的唯一 Owner（§11.7.2.2）
create table if not exists identity.principals (
  principal_id uuid primary key default gen_random_uuid(),
  principal_status text not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  closed_at timestamptz,
  row_version bigint not null default 1,
  constraint principals_status_check check (principal_status in ('ACTIVE','SUSPENDED','CLOSED')),
  constraint principals_closed_at_check check (principal_status <> 'CLOSED' or closed_at is not null),
  constraint principals_row_version_check check (row_version >= 1)
);

comment on table identity.principals is
  'G1 个人数据主体（B3 V1.15 §11.7.2.2）。不是登录凭据/Project角色/治理身份；不得把 Account ID 当 Principal ID。';

-- 4. identity.principal_accounts —— 经验证的 Account ↔ Principal 关联（§11.7.2.3）
create table if not exists identity.principal_accounts (
  principal_account_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  account_user_id uuid not null references public.users(user_id) on delete restrict,
  link_status text not null default 'PENDING_VERIFICATION',
  is_primary boolean not null default false,
  verified_at timestamptz,
  linked_at timestamptz not null default now(),
  unlinked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1,
  constraint principal_accounts_status_check check (link_status in ('PENDING_VERIFICATION','VERIFIED','SUSPENDED','UNLINKED')),
  constraint principal_accounts_verified_at_check check (link_status <> 'VERIFIED' or verified_at is not null),
  constraint principal_accounts_primary_verified_check check (is_primary = false or link_status = 'VERIFIED'),
  constraint principal_accounts_row_version_check check (row_version >= 1)
);

comment on table identity.principal_accounts is
  'G1 经验证账户映射（B3 V1.15 §11.7.2.3）。只证明账户映射，不授予 ProjectMembership/GovernanceGrant/PersonalDataGrant。';

-- 5. 唯一性与索引（§11.7.2.3 唯一性与完整性）
-- 同一 Account 最多一条 VERIFIED 且未解绑的映射。
create unique index if not exists principal_accounts_verified_account_key
  on identity.principal_accounts (account_user_id)
  where link_status = 'VERIFIED' and unlinked_at is null;

-- (principal_id, account_user_id) 有效映射唯一，防止重复关联。
create unique index if not exists principal_accounts_effective_link_key
  on identity.principal_accounts (principal_id, account_user_id)
  where unlinked_at is null;

-- 同一 Principal 最多一个有效主账户。
create unique index if not exists principal_accounts_primary_key
  on identity.principal_accounts (principal_id)
  where is_primary and unlinked_at is null and link_status = 'VERIFIED';

create index if not exists principal_accounts_account_idx
  on identity.principal_accounts (account_user_id, link_status);

-- 6. Owner 解析：可信 Session → Account → Principal（§11.7.2.4）
-- 只读当前 Session 有效映射；不复用 Account ID 冒充 Principal，不按 email 猜测合并。
create or replace function identity.current_app_principal_id()
returns uuid
language sql
stable
security definer
set search_path to 'pg_catalog'
as $function$
  select pa.principal_id
    from identity.principal_accounts pa
   where pa.account_user_id = control.current_app_user_id()
     and pa.link_status = 'VERIFIED'
     and pa.unlinked_at is null
   limit 1
$function$;

comment on function identity.current_app_principal_id() is
  'G1 Owner解析（B3 V1.15 §11.7.2.4）。仅由可信Session映射得出；无有效映射返回 NULL，禁止降级为 user_id。';

-- 7. 幂等首建：受控 Identity 服务路径（唯一允许写入映射的入口）
create or replace function identity.ensure_current_principal()
returns table (
  principal_id uuid,
  principal_status text,
  link_status text,
  account_user_id uuid,
  verified_at timestamptz,
  row_version bigint,
  created boolean
)
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
#variable_conflict use_column
declare
  v_account uuid := control.current_app_user_id();
  v_principal uuid;
  v_created boolean := false;
  v_link_status text;
  v_principal_status text;
  v_verified_at timestamptz;
  v_row_version bigint;
begin
  if v_account is null then
    raise exception 'IDENTITY_NOT_READY' using errcode = '42501';
  end if;

  -- 同账户并发 ensure 串行化；唯一约束仍是最终backstop。
  perform pg_advisory_xact_lock(hashtext('mohen.identity.ensure:' || v_account::text));

  select pa.principal_id, pa.link_status, pa.verified_at, pa.row_version
    into v_principal, v_link_status, v_verified_at, v_row_version
    from identity.principal_accounts pa
   where pa.account_user_id = v_account
     and pa.link_status = 'VERIFIED'
     and pa.unlinked_at is null
   limit 1;

  if v_principal is null then
    insert into identity.principals as p (principal_status)
    values ('ACTIVE')
    returning p.principal_id into v_principal;
    v_created := true;

    insert into identity.principal_accounts as pa
      (principal_id, account_user_id, link_status, is_primary, verified_at, linked_at)
    values
      (v_principal, v_account, 'VERIFIED', true, statement_timestamp(), statement_timestamp())
    returning pa.link_status, pa.verified_at, pa.row_version
      into v_link_status, v_verified_at, v_row_version;
  end if;

  select p.principal_status into v_principal_status
    from identity.principals p
   where p.principal_id = v_principal;

  return query select v_principal, v_principal_status, v_link_status, v_account, v_verified_at, v_row_version, v_created;
end $function$;

comment on function identity.ensure_current_principal() is
  'G1 幂等确保Principal与VERIFIED映射（B3 V1.15 §11.7.2.4）。无有效Session抛 IDENTITY_NOT_READY；不接受客户端提交的 principal_id/owner_user_id。';

revoke all on function identity.current_app_principal_id() from public;
revoke all on function identity.ensure_current_principal() from public;
revoke all on function identity.current_app_principal_id() from anon, authenticated, service_role;
revoke all on function identity.ensure_current_principal() from anon, authenticated, service_role;
grant execute on function identity.current_app_principal_id() to mohen_app_runtime;
grant execute on function identity.ensure_current_principal() to mohen_app_runtime;

-- 8. RLS：本人只读；映射创建/变更只经受控 Identity 函数（§11.7.6.1）
alter table identity.principals enable row level security;
alter table identity.principal_accounts enable row level security;

drop policy if exists principals_self_read on identity.principals;
create policy principals_self_read on identity.principals
  for select to mohen_app_runtime
  using (principal_id = identity.current_app_principal_id());

drop policy if exists principal_accounts_self_read on identity.principal_accounts;
create policy principal_accounts_self_read on identity.principal_accounts
  for select to mohen_app_runtime
  using (account_user_id = control.current_app_user_id());

revoke all on table identity.principals from public;
revoke all on table identity.principal_accounts from public;
revoke all on table identity.principals from anon, authenticated, service_role;
revoke all on table identity.principal_accounts from anon, authenticated, service_role;

grant usage on schema identity to mohen_app_runtime;
grant select on table identity.principals to mohen_app_runtime;
grant select on table identity.principal_accounts to mohen_app_runtime;

-- 9. 后置断言
do $$
begin
  if not (select relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'identity' and c.relname = 'principals') then
    raise exception 'STOP: identity.principals RLS 未启用';
  end if;
  if not (select relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'identity' and c.relname = 'principal_accounts') then
    raise exception 'STOP: identity.principal_accounts RLS 未启用';
  end if;
  if (select count(*) from pg_policy p join pg_class c on c.oid = p.polrelid
        join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'identity') < 2 then
    raise exception 'STOP: identity Schema 行策略缺失';
  end if;
  if not has_table_privilege('mohen_app_runtime', 'identity.principals', 'SELECT')
     or has_table_privilege('mohen_app_runtime', 'identity.principals', 'INSERT')
     or has_table_privilege('mohen_app_runtime', 'identity.principals', 'UPDATE')
     or has_table_privilege('mohen_app_runtime', 'identity.principals', 'DELETE') then
    raise exception 'STOP: identity.principals 的 mohen_app_runtime 表权限越界（应仅 SELECT）';
  end if;
  if has_table_privilege('mohen_app_runtime', 'identity.principal_accounts', 'INSERT')
     or has_table_privilege('mohen_app_runtime', 'identity.principal_accounts', 'UPDATE')
     or has_table_privilege('mohen_app_runtime', 'identity.principal_accounts', 'DELETE') then
    raise exception 'STOP: identity.principal_accounts 的 mohen_app_runtime 表权限越界（应仅 SELECT）';
  end if;
  if has_table_privilege('anon', 'identity.principals', 'SELECT')
     or has_table_privilege('anon', 'identity.principal_accounts', 'SELECT') then
    raise exception 'STOP: anon 不得读取身份表';
  end if;
  if not has_function_privilege('mohen_app_runtime', 'identity.ensure_current_principal()', 'EXECUTE')
     or has_function_privilege('anon', 'identity.ensure_current_principal()', 'EXECUTE')
     or has_function_privilege('authenticated', 'identity.ensure_current_principal()', 'EXECUTE') then
    raise exception 'STOP: ensure_current_principal 执行权限边界不正确';
  end if;
end $$;

commit;
