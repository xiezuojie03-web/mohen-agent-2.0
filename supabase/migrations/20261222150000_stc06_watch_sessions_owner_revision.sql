-- Migration: stc06 watch_sessions H-04 / API-081 — 观看进度按 本人+精确作品修订+设备作用域 隔离
-- 施工依据：REMEDIATION §3 STC-05 联 STC-04/00/17、19 行；B3 V1.72；API_TOOL_CONTRACT §10.6；
--           PERSISTENCE_BINDING_CONTRACT（WatchSession 作用域）；SECURITY_ACCESS_CONTRACT（API-081）。
-- 现状（应用前只读核实）：public.watch_sessions 仅 work_id(PK)/playhead/updated_at 三列，
--           已有 2 行历史记录；RLS 已启用但策略数 0；mohen_app_runtime 无表授权；
--           代码引用的 owner_user_id/revision_id 列不存在（Historical KAD1 设计文件标注未应用）。
-- 最小差异：
--   1) 历史缺少 Owner/Revision 绑定的行一律隔离到 public.watch_sessions_legacy_unattributed，
--      标记 quarantine_reason='LEGACY_UNATTRIBUTED' 保留审计；不猜测归属、不迁移为有效进度、不回填到新表。
--   2) 新建 public.watch_sessions（watch_session_id PK、owner_user_id NOT NULL FK users、
--      work_id、revision_id、chapter_ref、playhead、playhead_unit、device_scope、row_version、
--      last_write_key/last_write_digest 幂等回放、created_at/updated_at）；
--      唯一 (owner_user_id, work_id, revision_id, device_scope)；不建跨 publication/studio 修订表外键，
--      精确修订与当前 WATCH 资格由 API-081 逐请求核验 listWatchEligible()（当前 consumer/资格/撤权）保证。
--   3) 权限：RLS 启用；本人策略 owner_user_id = control.current_app_user_id()（USING + WITH CHECK）；
--      Runtime 仅 SELECT/INSERT/UPDATE（无 DELETE）；anon/authenticated/service_role/public 零权限；
--      隔离表 Runtime 零权限（只保留给治理/运维角色审计）。
-- 应用范围：先应用本地隔离 PG（mohen_dev_test）验证，再按写前备份还原演练后经迁移记账应用生产。
-- 可重入：create table if not exists / create index if not exists / drop policy if exists / 数据复制仅首次（按列探测）。
begin;

-- 0) 隔离审计表（保留历史行原值，不归属任何用户或作品修订）
create table if not exists public.watch_sessions_legacy_unattributed (
  legacy_id bigserial primary key,
  original_work_id uuid,
  original_playhead numeric,
  original_updated_at timestamptz,
  quarantine_reason text not null default 'LEGACY_UNATTRIBUTED'
    check (quarantine_reason = 'LEGACY_UNATTRIBUTED'),
  quarantined_at timestamptz not null default now()
);
alter table public.watch_sessions_legacy_unattributed enable row level security;
revoke all on table public.watch_sessions_legacy_unattributed from public;
do $$ declare n text; begin
  foreach n in array array['anon','authenticated','service_role','mohen_app_runtime'] loop
    if exists(select 1 from pg_roles where rolname = n) then
      execute format('revoke all on table public.watch_sessions_legacy_unattributed from %I', n);
    end if;
  end loop;
end $$;

-- 1) 首次迁移：隔离旧三列历史行并移除旧表，随后按新结构重建
do $$ declare v_legacy bigint; begin
  if exists(select 1 from information_schema.columns
            where table_schema='public' and table_name='watch_sessions' and column_name='owner_user_id') then
    return; -- 已是新结构（重复执行）
  end if;
  if exists(select 1 from information_schema.tables where table_schema='public' and table_name='watch_sessions') then
    insert into public.watch_sessions_legacy_unattributed (original_work_id, original_playhead, original_updated_at)
      select work_id, playhead, updated_at from public.watch_sessions;
    get diagnostics v_legacy = row_count;
    raise notice 'watch_sessions legacy rows quarantined as LEGACY_UNATTRIBUTED: %', v_legacy;
    drop table public.watch_sessions;
  end if;
end $$;

-- 2) 新表：按 本人 + 精确作品修订 + 设备作用域 保存观看进度
create table if not exists public.watch_sessions (
  watch_session_id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references public.users(user_id) on delete cascade,
  work_id uuid not null,
  revision_id uuid not null,
  chapter_ref text check (chapter_ref is null or char_length(chapter_ref) between 1 and 128),
  playhead numeric not null default 0 check (playhead >= 0),
  playhead_unit text not null default 'CHAPTER_INDEX'
    check (playhead_unit in ('CHAPTER_INDEX','MEDIA_SECONDS')),
  device_scope text not null default 'default'
    check (device_scope ~ '^[A-Za-z0-9_-]{1,64}$'),
  row_version bigint not null default 1 check (row_version >= 1),
  last_write_key uuid,
  last_write_digest text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint watch_sessions_owner_revision_device_key
    unique (owner_user_id, work_id, revision_id, device_scope)
);
create index if not exists watch_sessions_owner_recent_idx
  on public.watch_sessions (owner_user_id, updated_at desc);

-- 3) 安全边界：RLS 本人策略；Runtime 仅 S/I/U 无 DELETE；其余角色零权限
alter table public.watch_sessions enable row level security;
revoke all on table public.watch_sessions from public;
do $$ declare n text; begin
  foreach n in array array['anon','authenticated','service_role'] loop
    if exists(select 1 from pg_roles where rolname = n) then
      execute format('revoke all on table public.watch_sessions from %I', n);
    end if;
  end loop;
end $$;
revoke delete on table public.watch_sessions from mohen_app_runtime;
grant select, insert, update on table public.watch_sessions to mohen_app_runtime;

drop policy if exists watch_sessions_owner on public.watch_sessions;
create policy watch_sessions_owner on public.watch_sessions for all to mohen_app_runtime
  using (owner_user_id = control.current_app_user_id())
  with check (owner_user_id = control.current_app_user_id());
drop policy if exists watch_sessions_boundary on public.watch_sessions;
create policy watch_sessions_boundary on public.watch_sessions as restrictive for all to mohen_app_runtime
  using (owner_user_id = control.current_app_user_id())
  with check (owner_user_id = control.current_app_user_id());

-- 4) 后置断言：结构/权限/隔离不符即 STOP（事务回滚）
do $$ begin
  if exists(select 1 from public.watch_sessions where owner_user_id is null or revision_id is null) then
    raise exception 'STOP: watch_sessions 存在缺 Owner/Revision 的行';
  end if;
  if not exists(select 1 from pg_class where oid='public.watch_sessions'::regclass and relrowsecurity) then
    raise exception 'STOP: watch_sessions RLS 未启用';
  end if;
  if (select count(*) from pg_policies where schemaname='public' and tablename='watch_sessions') < 2 then
    raise exception 'STOP: watch_sessions 本人策略不完整';
  end if;
  if has_table_privilege('mohen_app_runtime','public.watch_sessions','DELETE')
     or not has_table_privilege('mohen_app_runtime','public.watch_sessions','SELECT')
     or not has_table_privilege('mohen_app_runtime','public.watch_sessions','INSERT')
     or not has_table_privilege('mohen_app_runtime','public.watch_sessions','UPDATE') then
    raise exception 'STOP: watch_sessions Runtime 权限矩阵不符';
  end if;
  if has_table_privilege('anon','public.watch_sessions','SELECT')
     or has_table_privilege('authenticated','public.watch_sessions','SELECT')
     or has_table_privilege('service_role','public.watch_sessions','SELECT') then
    raise exception 'STOP: watch_sessions 存在非 Runtime 直接权限';
  end if;
  if has_table_privilege('mohen_app_runtime','public.watch_sessions_legacy_unattributed','SELECT')
     or has_table_privilege('mohen_app_runtime','public.watch_sessions_legacy_unattributed','INSERT') then
    raise exception 'STOP: legacy 隔离表不得向 Runtime 授权';
  end if;
  if not exists(select 1 from pg_indexes where schemaname='public' and indexname='watch_sessions_owner_recent_idx') then
    raise exception 'STOP: watch_sessions 索引缺失';
  end if;
end $$;

commit;
