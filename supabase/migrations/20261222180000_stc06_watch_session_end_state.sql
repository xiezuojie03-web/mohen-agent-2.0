-- Migration: stc06 watch_sessions WAT-017 / WAT-019 / XWK-015 — 结束本次体验、完成状态与幂等回执
-- 施工依据：B3 V1.72 §11.7.5.1 / §11.7.5.2 / §11.7.5.4；API_TOOL_CONTRACT §10.6—10.7；
--           PERSISTENCE_BINDING_CONTRACT §6.4—6.5；SECURITY_ACCESS_CONTRACT §12.4—12.5；
--           STC-06 Batch-17 WP-G3-02（WAT-017 / WAT-019 / XWK-015 整改）。
-- 承接：public.watch_sessions 已按 本人 + 精确作品修订 + 设备作用域 重建（迁移 20261222150000）。
-- 最小差异：
--   1) public.watch_sessions 增加 session_state（ACTIVE / ENDED）、ended_at、completion_state
--      （NOT_MARKED / USER_MARKED_COMPLETE）、exit_reason（USER_END / USER_MARKED_COMPLETE）；
--      END_SESSION 只表示结束本次体验，写入 ended_at + session_state=ENDED + exit_reason=USER_END，
--      completion_state 仍为 NOT_MARKED；MARK_COMPLETE 当前未获产品授权，仅保留受约束的字段语义。
--   2) 原唯一 (owner,work,revision,device) 约束改为仅覆盖 ACTIVE 的部分唯一索引：
--      ENDED 行保留为历史（不可被 SAVE_POSITION 复活）；用户再次明确继续时新建 ACTIVE 行。
--   3) 新建 append-only public.watch_session_mutation_receipts 承载幂等回执：
--      唯一 (owner_user_id, idempotency_key)，只保存请求指纹/动作/结果版本/最小响应快照，不存当前 playhead；
--      watch_sessions 仍是唯一进度真源。principal_id 为 identity.current_app_principal_id() 快照（无映射时为空）。
--   4) 安全：watch_sessions 原有 RLS 本人策略与 Runtime 无 DELETE 不变；
--      receipts RLS 本人策略（SELECT / INSERT），Runtime 仅 SELECT/INSERT（无 UPDATE/DELETE），
--      触发器拒绝 UPDATE/DELETE/TRUNCATE；anon/authenticated/service_role/PUBLIC 零权限。
-- 可重入：add column if not exists / drop constraint if exists / create index if not exists /
--         create table if not exists / drop policy if exists / create or replace function / drop trigger if exists。
begin;

-- 1) 结束状态与完成状态字段（已有行保持 ACTIVE / NOT_MARKED）
alter table public.watch_sessions
  add column if not exists session_state text not null default 'ACTIVE'
    check (session_state in ('ACTIVE', 'ENDED')),
  add column if not exists ended_at timestamptz,
  add column if not exists completion_state text not null default 'NOT_MARKED'
    check (completion_state in ('NOT_MARKED', 'USER_MARKED_COMPLETE')),
  add column if not exists exit_reason text
    check (exit_reason is null or exit_reason in ('USER_END', 'USER_MARKED_COMPLETE'));

alter table public.watch_sessions drop constraint if exists watch_sessions_end_state_consistent;
alter table public.watch_sessions add constraint watch_sessions_end_state_consistent check (
  (session_state = 'ACTIVE' and ended_at is null and exit_reason is null and completion_state = 'NOT_MARKED')
  or (
    session_state = 'ENDED'
    and ended_at is not null
    and exit_reason is not null
    and (
      (completion_state = 'NOT_MARKED' and exit_reason = 'USER_END')
      or (completion_state = 'USER_MARKED_COMPLETE' and exit_reason = 'USER_MARKED_COMPLETE')
    )
  )
);

-- 2) 仅 ACTIVE 享有唯一作用域；ENDED 保留历史，显式继续时新建 ACTIVE 行
alter table public.watch_sessions drop constraint if exists watch_sessions_owner_revision_device_key;
create unique index if not exists watch_sessions_active_owner_revision_device_key
  on public.watch_sessions (owner_user_id, work_id, revision_id, device_scope)
  where session_state = 'ACTIVE';
create index if not exists watch_sessions_owner_state_recent_idx
  on public.watch_sessions (owner_user_id, session_state, updated_at desc);

-- 3) 幂等回执（append-only；不成为第二进度源，不保存当前 playhead 作为可读进度）
create table if not exists public.watch_session_mutation_receipts (
  receipt_id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references public.users(user_id) on delete cascade,
  principal_id uuid,
  watch_session_id uuid not null references public.watch_sessions(watch_session_id),
  idempotency_key uuid not null,
  action text not null check (action in ('SAVE_POSITION', 'END_SESSION')),
  request_fingerprint text not null,
  result_version bigint not null check (result_version >= 1),
  response_snapshot jsonb not null,
  created_at timestamptz not null default now(),
  constraint watch_session_receipts_owner_idempotency_key unique (owner_user_id, idempotency_key)
);
create index if not exists watch_session_receipts_owner_recent_idx
  on public.watch_session_mutation_receipts (owner_user_id, created_at desc);
create index if not exists watch_session_receipts_session_idx
  on public.watch_session_mutation_receipts (watch_session_id);

create or replace function public.reject_watch_session_receipt_mutation()
returns trigger
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
begin
  raise exception 'APPEND_ONLY_RECEIPT' using errcode = '55000';
end $function$;

drop trigger if exists watch_session_receipts_append_only_row on public.watch_session_mutation_receipts;
create trigger watch_session_receipts_append_only_row
  before update or delete on public.watch_session_mutation_receipts
  for each row execute function public.reject_watch_session_receipt_mutation();

drop trigger if exists watch_session_receipts_append_only_truncate on public.watch_session_mutation_receipts;
create trigger watch_session_receipts_append_only_truncate
  before truncate on public.watch_session_mutation_receipts
  for each statement execute function public.reject_watch_session_receipt_mutation();

alter table public.watch_session_mutation_receipts enable row level security;
revoke all on table public.watch_session_mutation_receipts from public;
do $$ declare n text; begin
  foreach n in array array['anon','authenticated','service_role'] loop
    if exists(select 1 from pg_roles where rolname = n) then
      execute format('revoke all on table public.watch_session_mutation_receipts from %I', n);
    end if;
  end loop;
end $$;
revoke update, delete on table public.watch_session_mutation_receipts from mohen_app_runtime;
grant select, insert on table public.watch_session_mutation_receipts to mohen_app_runtime;

drop policy if exists watch_session_receipts_owner_select on public.watch_session_mutation_receipts;
create policy watch_session_receipts_owner_select on public.watch_session_mutation_receipts
  for select to mohen_app_runtime
  using (owner_user_id = control.current_app_user_id());
drop policy if exists watch_session_receipts_owner_insert on public.watch_session_mutation_receipts;
create policy watch_session_receipts_owner_insert on public.watch_session_mutation_receipts
  for insert to mohen_app_runtime
  with check (owner_user_id = control.current_app_user_id());
drop policy if exists watch_session_receipts_owner on public.watch_session_mutation_receipts;
drop policy if exists watch_session_receipts_boundary on public.watch_session_mutation_receipts;
create policy watch_session_receipts_boundary on public.watch_session_mutation_receipts
  as restrictive for all to mohen_app_runtime
  using (owner_user_id = control.current_app_user_id())
  with check (owner_user_id = control.current_app_user_id());

-- 4) 后置断言：结构/权限/回执追加式不符即 STOP（事务回滚）
do $$ begin
  if not exists(select 1 from information_schema.columns
                where table_schema='public' and table_name='watch_sessions' and column_name='session_state')
     or not exists(select 1 from information_schema.columns
                where table_schema='public' and table_name='watch_sessions' and column_name='ended_at')
     or not exists(select 1 from information_schema.columns
                where table_schema='public' and table_name='watch_sessions' and column_name='completion_state')
     or not exists(select 1 from information_schema.columns
                where table_schema='public' and table_name='watch_sessions' and column_name='exit_reason') then
    raise exception 'STOP: watch_sessions 结束状态字段缺失';
  end if;
  if exists(select 1 from pg_constraint where conname='watch_sessions_owner_revision_device_key') then
    raise exception 'STOP: watch_sessions 旧全量唯一约束仍存在（ENDED 历史与新 ACTIVE 无法并存）';
  end if;
  if not exists(select 1 from pg_indexes
                where schemaname='public' and indexname='watch_sessions_active_owner_revision_device_key'
                  and indexdef ilike '%session_state%''ACTIVE''%') then
    raise exception 'STOP: watch_sessions ACTIVE 部分唯一索引缺失';
  end if;
  if not exists(select 1 from pg_class where oid='public.watch_session_mutation_receipts'::regclass and relrowsecurity) then
    raise exception 'STOP: watch_session_mutation_receipts RLS 未启用';
  end if;
  if (select count(*) from pg_policies where schemaname='public' and tablename='watch_session_mutation_receipts') < 3 then
    raise exception 'STOP: watch_session_mutation_receipts 本人策略不完整';
  end if;
  if has_table_privilege('mohen_app_runtime','public.watch_session_mutation_receipts','UPDATE')
     or has_table_privilege('mohen_app_runtime','public.watch_session_mutation_receipts','DELETE')
     or not has_table_privilege('mohen_app_runtime','public.watch_session_mutation_receipts','INSERT')
     or not has_table_privilege('mohen_app_runtime','public.watch_session_mutation_receipts','SELECT') then
    raise exception 'STOP: watch_session_mutation_receipts Runtime 权限矩阵不符';
  end if;
  if has_table_privilege('anon','public.watch_session_mutation_receipts','SELECT')
     or has_table_privilege('authenticated','public.watch_session_mutation_receipts','SELECT')
     or has_table_privilege('service_role','public.watch_session_mutation_receipts','SELECT') then
    raise exception 'STOP: watch_session_mutation_receipts 存在非 Runtime 直接权限';
  end if;
  if has_table_privilege('mohen_app_runtime','public.watch_sessions','DELETE')
     or not has_table_privilege('mohen_app_runtime','public.watch_sessions','UPDATE') then
    raise exception 'STOP: watch_sessions Runtime 权限矩阵被破坏';
  end if;
  if (select count(*) from pg_trigger
      where tgrelid='public.watch_session_mutation_receipts'::regclass and not tgisinternal) < 2 then
    raise exception 'STOP: watch_session_mutation_receipts 追加式触发器缺失';
  end if;
end $$;

commit;
