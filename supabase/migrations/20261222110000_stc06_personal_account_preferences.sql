-- Migration: stc06 personal account preferences（MOH-005 / Owner PD-03，B3 §11.7.12）
-- 施工依据：B3 V1.72 §11.7.12（账号级长期默认偏好 + 工作面/会话临时覆盖不得回写；
--           audio_muted 与 proactive_hints_enabled 互不推导；提示类型区分，必须送达类型不可屏蔽；
--           偏好只能由用户明确设置，变更可查看、可恢复并记录作用范围与来源）；
--           API_TOOL_CONTRACT §10.1（PersonalProfile/Preference 读写逻辑操作组）；PERSISTENCE_BINDING_CONTRACT §6.1。
-- 最小差异依据：生产 personal schema 12 张表中不存在任何 Preference 存储（W6 只读核验：无表、无列、
--   无服务、无 Route）。按 B3 §11.7.12 第1条，Preference 是账号级偏好唯一真源，且不得把现有
--   uiPreferences（dock/visibility/size/position 界面布局状态）或 Host 局部 muted/autoHint 冒充账号偏好；
--   因此本迁移只新增账号级 Preference 真源与追加式变更事件两张表（同一 principal 1 行），不新增
--   第二套偏好语义、不覆盖布局状态、不写入任何用户默认行（默认值来自既有产品默认配置：
--   host-context 初始 muted=false / autoHint=true；不是 Owner PD-03 指定的固定布尔）。
-- 应用范围：生产受控迁移（STC06-HOST-20261222 持续专项授权"必要迁移"），写前已刷新备份还原演练。
-- 可重入：create table if not exists / create index if not exists / drop policy if exists；结构断言不符即 STOP。

begin;

-- 0. 前置断言
do $$
begin
  if to_regclass('identity.principals') is null
     or to_regprocedure('identity.current_app_principal_id()') is null then
    raise exception 'STOP: G1 identity 映射缺失，须先应用 personal_01';
  end if;
  if to_regrole('mohen_app_runtime') is null then
    raise exception 'STOP: mohen_app_runtime 角色缺失';
  end if;
end $$;

-- 1. 账号级偏好真源：每个 Principal 至多一行
create table if not exists personal.account_preferences (
  principal_id uuid primary key references identity.principals(principal_id) on delete restrict,
  audio_muted boolean not null default false,
  proactive_hints_enabled boolean not null default true,
  prompt_types jsonb not null default '{"research_suggestion": true, "general_proactive": true}'::jsonb,
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint account_preferences_row_version_positive check (row_version >= 1),
  constraint account_preferences_prompt_types_shape check (
    jsonb_typeof(prompt_types) = 'object'
    and prompt_types ? 'research_suggestion'
    and prompt_types ? 'general_proactive'
    and jsonb_typeof(prompt_types -> 'research_suggestion') = 'boolean'
    and jsonb_typeof(prompt_types -> 'general_proactive') = 'boolean'
  )
);

comment on table personal.account_preferences is
  'MOH-005/PD-03 账号级偏好真源（audio_muted 只控制音频输出；proactive_hints_enabled 只控制非用户请求的主动提示；prompt_types 仅保存可关闭的提示类型）。不存布局 uiPreferences；不接受自动推断写入。';

-- 2. 追加式偏好变更事件：可查看、可恢复，记录作用范围与变更来源
create table if not exists personal.preference_change_events (
  event_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  resource_type text not null default 'account_preference' check (resource_type = 'account_preference'),
  scope text not null default 'ACCOUNT' check (scope = 'ACCOUNT'),
  change_source text not null check (change_source in ('USER_EXPLICIT', 'USER_RESTORE')),
  row_version bigint not null check (row_version >= 1),
  before_state jsonb,
  after_state jsonb not null,
  restored_from_version bigint,
  changed_at timestamptz not null default now()
);

comment on table personal.preference_change_events is
  'MOH-005 偏好变更事件（仅追加）。每次显式修改/恢复写入一行；作用范围固定 ACCOUNT；来源区分 USER_EXPLICIT 与 USER_RESTORE。';

create index if not exists preference_change_events_principal_idx
  on personal.preference_change_events (principal_id, row_version desc);

create unique index if not exists preference_change_events_version_key
  on personal.preference_change_events (principal_id, row_version);

-- 3. RLS 与权限：Runtime 只能读写本人行；事件仅 SELECT/INSERT（不得 UPDATE/DELETE）
alter table personal.account_preferences enable row level security;
alter table personal.preference_change_events enable row level security;

drop policy if exists account_preferences_self_all on personal.account_preferences;
create policy account_preferences_self_all on personal.account_preferences
  for all to mohen_app_runtime
  using (principal_id = identity.current_app_principal_id())
  with check (principal_id = identity.current_app_principal_id());

drop policy if exists preference_change_events_self_all on personal.preference_change_events;
create policy preference_change_events_self_all on personal.preference_change_events
  for all to mohen_app_runtime
  using (principal_id = identity.current_app_principal_id())
  with check (principal_id = identity.current_app_principal_id());

revoke all on table personal.account_preferences from public;
revoke all on table personal.preference_change_events from public;
revoke all on table personal.account_preferences from anon, authenticated, service_role;
revoke all on table personal.preference_change_events from anon, authenticated, service_role;

grant select, insert, update on table personal.account_preferences to mohen_app_runtime;
grant select, insert on table personal.preference_change_events to mohen_app_runtime;

-- 4. 后置断言
do $$
declare
  v_count integer;
begin
  if not (select relrowsecurity from pg_class where oid = 'personal.account_preferences'::regclass) then
    raise exception 'STOP: account_preferences 未启用 RLS';
  end if;
  if not (select relrowsecurity from pg_class where oid = 'personal.preference_change_events'::regclass) then
    raise exception 'STOP: preference_change_events 未启用 RLS';
  end if;
  select count(*) into v_count
    from information_schema.columns
   where table_schema = 'personal' and table_name = 'account_preferences'
     and column_name in ('principal_id', 'audio_muted', 'proactive_hints_enabled', 'prompt_types', 'row_version');
  if v_count <> 5 then
    raise exception 'STOP: account_preferences 结构不符（同名异结构），实际列数=%', v_count;
  end if;
  if has_table_privilege('mohen_app_runtime', 'personal.account_preferences', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.preference_change_events', 'UPDATE')
     or has_table_privilege('mohen_app_runtime', 'personal.preference_change_events', 'DELETE') then
    raise exception 'STOP: 偏好事件仅追加，不得授予 UPDATE/DELETE；账号偏好不授予 DELETE';
  end if;
  if has_table_privilege('anon', 'personal.account_preferences', 'SELECT')
     or has_table_privilege('authenticated', 'personal.account_preferences', 'SELECT') then
    raise exception 'STOP: anon/authenticated 不得直接读取账号偏好';
  end if;
  if not exists (
    select 1 from pg_policies
     where schemaname = 'personal' and tablename = 'account_preferences'
       and policyname = 'account_preferences_self_all'
  ) then
    raise exception 'STOP: account_preferences 缺本人策略';
  end if;
end $$;

commit;
