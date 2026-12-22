-- Migration: stc06 personal experience P-03 — 兴趣脉络 / 继续体验 Resume / 我的旅程（B3 V1.72 §11.7.10—§11.7.11）
-- 施工依据：B3 §11.7.11.2 最小物理模型（interest_topics / interest_candidates / interest_relations /
--           resume_items / journeys / domain_events）、§11.7.11.5 安全与生命周期（RLS 本人策略；
--           Runtime 业务表仅 SELECT/INSERT/UPDATE 无 DELETE；domain_events 仅 SELECT/INSERT；
--           anon/authenticated/service_role 无直接权限；事件只追加不可变）。
-- 最小差异：复用 identity.ensure_current_principal()/identity.current_app_principal_id()、
--           personal.write_receipts、personal.typed_ref_registry；不重建 G1—G3 既有表，不改写其 Repository/API。
--           新增最小列 accepted_topic_id（仅 ACCEPTED 时非空）用于同事务接受候选→正式兴趣的可读回溯。
-- 应用范围：先只应用本地隔离 PG（mohen_dev_test）。生产 DDL/RLS/GRANT 属 HOLD/NOT_AUTHORIZED，
--           须取得生产迁移授权并完成写前备份还原演练后再应用；本迁移不自动应用生产库。
-- 可重入：create table/index if not exists / create or replace function / drop policy/trigger if exists；
--         前后置结构断言不符即 STOP。
-- 边界：base 合同不包含导出/全量删除/分享/Provider 外传（§11.7.11.5 明示由独立合同约束），
--       故本迁移不修改 20261222130000 的导出/删除函数，P-03 表纳入导出/删除另行登记 HOLD。

begin;

-- 0. 前置断言
do $$
begin
  if to_regclass('identity.principals') is null
     or to_regprocedure('identity.current_app_principal_id()') is null then
    raise exception 'STOP: G1 identity 映射缺失，须先应用 personal_01';
  end if;
  if to_regclass('personal.write_receipts') is null
     or to_regclass('personal.typed_ref_registry') is null
     or to_regclass('personal.personal_data_grants') is null then
    raise exception 'STOP: G2/G3 Personal 基础表缺失，须先应用 personal_02/personal_03';
  end if;
  if to_regrole('mohen_app_runtime') is null then
    raise exception 'STOP: mohen_app_runtime 角色缺失';
  end if;
  if to_regclass('personal.interest_topics') is not null
     or to_regclass('personal.journeys') is not null then
    -- 可重入：已存在则继续校验结构（见后置断言），不重复建表。
    null;
  end if;
end $$;

-- 1. 正式兴趣主题（interest_topics，§11.7.11.2）
--    活动 Topic 按 Principal + 规范化 title（trim/空白压缩/小写）唯一；仅用户主动表达可写入 expressions。
create table if not exists personal.interest_topics (
  interest_topic_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  title text not null,
  description text,
  topic_status text not null default 'ACTIVE',
  expressions jsonb not null default '[]'::jsonb,
  evidence_refs jsonb not null default '[]'::jsonb,
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint interest_topics_title_check check (length(btrim(title)) > 0 and length(title) <= 120),
  constraint interest_topics_status_check check (topic_status in ('ACTIVE','SUPPRESSED','ARCHIVED')),
  constraint interest_topics_expressions_shape check (
    jsonb_typeof(expressions) = 'array' and length(expressions::text) <= 32768
  ),
  constraint interest_topics_evidence_shape check (
    jsonb_typeof(evidence_refs) = 'array' and length(evidence_refs::text) <= 16384
  ),
  constraint interest_topics_version_check check (row_version >= 1),
  constraint interest_topics_principal_key unique (interest_topic_id, principal_id)
);

comment on table personal.interest_topics is
  'P-03 正式兴趣主题：仅用户主动表达/确认形成；点击、停留与观看不得推断兴趣；JSONB 仅服务端校验结构的受控条目。';

create unique index if not exists interest_topics_active_title_key
  on personal.interest_topics (principal_id, lower(regexp_replace(btrim(title), '\s+', ' ', 'g')))
  where deleted_at is null and topic_status = 'ACTIVE';
create index if not exists interest_topics_principal_status_idx
  on personal.interest_topics (principal_id, topic_status, updated_at desc);

-- 2. 候选兴趣（interest_candidates，§11.7.11.2）
--    与正式兴趣分表；仅 PENDING 可被用户决定；ACCEPT 时同一事务创建/复用活动 Topic 并回填 accepted_topic_id。
--    当前 G2 消费链未通过前 Agent 候选生成关闭，本表只允许服务端/用户确认流程写入，从不自动成为正式兴趣。
create table if not exists personal.interest_candidates (
  interest_candidate_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  proposed_title text not null,
  explanation text not null,
  evidence_refs jsonb not null default '[]'::jsonb,
  candidate_source text not null,
  candidate_status text not null default 'PENDING',
  created_by_actor_ref text not null,
  accepted_topic_id uuid,
  candidate_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  decided_at timestamptz,
  constraint interest_candidates_title_check check (length(btrim(proposed_title)) > 0 and length(proposed_title) <= 120),
  constraint interest_candidates_explanation_check check (length(btrim(explanation)) > 0 and length(explanation) <= 2000),
  constraint interest_candidates_source_check check (candidate_source in ('QUALIFIED_EVIDENCE','AGENT_SUGGESTION')),
  constraint interest_candidates_status_check check (
    candidate_status in ('PENDING','ACCEPTED','REJECTED','HIDDEN','WITHDRAWN','EXPIRED')
  ),
  constraint interest_candidates_evidence_shape check (
    jsonb_typeof(evidence_refs) = 'array' and length(evidence_refs::text) <= 16384
  ),
  constraint interest_candidates_version_check check (candidate_version >= 1),
  constraint interest_candidates_decided_check check (
    (candidate_status = 'PENDING' and decided_at is null and accepted_topic_id is null)
    or (candidate_status = 'ACCEPTED' and decided_at is not null and accepted_topic_id is not null)
    or (candidate_status in ('REJECTED','HIDDEN','WITHDRAWN','EXPIRED') and decided_at is not null)
  ),
  constraint interest_candidates_same_owner_fkey
    foreign key (accepted_topic_id, principal_id)
    references personal.interest_topics (interest_topic_id, principal_id)
    on delete restrict
);

comment on table personal.interest_candidates is
  'P-03 候选兴趣：与正式兴趣分表；标注「推测·待确认」；仅用户确认（ACCEPT）才在同一事务创建/复用正式兴趣；不可由点击/停留推断。';

create index if not exists interest_candidates_principal_idx
  on personal.interest_candidates (principal_id, candidate_status, created_at desc);

-- 3. 兴趣关系（interest_relations，§11.7.11.2）
--    两端必须同 Principal（复合外键），禁止自环与重复活动关系；首版仅 RELATED_TO；软删除表示解除关系。
create table if not exists personal.interest_relations (
  interest_relation_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  from_topic_id uuid not null,
  to_topic_id uuid not null,
  relation_type text not null default 'RELATED_TO',
  relation_note text,
  evidence_refs jsonb not null default '[]'::jsonb,
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint interest_relations_type_check check (relation_type in ('RELATED_TO')),
  constraint interest_relations_no_self_check check (from_topic_id <> to_topic_id),
  constraint interest_relations_note_check check (relation_note is null or length(relation_note) <= 500),
  constraint interest_relations_evidence_shape check (
    jsonb_typeof(evidence_refs) = 'array' and length(evidence_refs::text) <= 16384
  ),
  constraint interest_relations_version_check check (row_version >= 1),
  constraint interest_relations_from_same_owner_fkey
    foreign key (from_topic_id, principal_id)
    references personal.interest_topics (interest_topic_id, principal_id)
    on delete restrict,
  constraint interest_relations_to_same_owner_fkey
    foreign key (to_topic_id, principal_id)
    references personal.interest_topics (interest_topic_id, principal_id)
    on delete restrict
);

comment on table personal.interest_relations is
  'P-03 兴趣关系：两端同 Principal，禁止自环与重复活动关系；首版仅 RELATED_TO；解除关系为软删除（deleted_at）。';

create unique index if not exists interest_relations_active_key
  on personal.interest_relations (principal_id, from_topic_id, to_topic_id, relation_type)
  where deleted_at is null;
create index if not exists interest_relations_principal_idx
  on personal.interest_relations (principal_id, created_at desc);

-- 4. 继续体验索引（resume_items，§11.7.11.2）
--    只存源 TypedRef/精确 Revision、Checkpoint 引用与最小恢复摘要；不复制 playhead/任务状态/作品正文；
--    按 Principal + source ref + Checkpoint ref 去重；状态白名单；软删除。
create table if not exists personal.resume_items (
  resume_item_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  source_surface text not null,
  source_type text not null,
  source_id text not null,
  source_revision text not null,
  checkpoint_ref jsonb not null,
  focus_ref jsonb,
  recovery_summary text not null,
  next_step text,
  return_anchor jsonb not null,
  resume_status text not null default 'ACTIVE',
  last_recovered_at timestamptz,
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint resume_items_surface_check check (source_surface in ('EXP','WATCH','STUDIO','JOURNEY')),
  constraint resume_items_status_check check (resume_status in ('ACTIVE','PAUSED','COMPLETED','SOURCE_INVALID')),
  constraint resume_items_summary_check check (
    length(btrim(recovery_summary)) > 0 and length(recovery_summary) <= 2000
  ),
  constraint resume_items_next_step_check check (next_step is null or length(next_step) <= 1000),
  constraint resume_items_source_check check (
    length(btrim(source_type)) > 0 and length(source_type) <= 64
    and length(btrim(source_id)) > 0 and length(source_id) <= 200
    and length(btrim(source_revision)) > 0 and length(source_revision) <= 200
  ),
  constraint resume_items_checkpoint_shape check (
    jsonb_typeof(checkpoint_ref) = 'object' and length(checkpoint_ref::text) <= 2048
  ),
  constraint resume_items_focus_shape check (
    focus_ref is null or (jsonb_typeof(focus_ref) = 'object' and length(focus_ref::text) <= 4096)
  ),
  constraint resume_items_anchor_shape check (
    jsonb_typeof(return_anchor) = 'object' and length(return_anchor::text) <= 4096
  ),
  constraint resume_items_version_check check (row_version >= 1)
);

comment on table personal.resume_items is
  'P-03 继续体验索引：只保存源对象/精确修订/Checkpoint 引用/最小恢复摘要与站内返回锚点，不复制源状态；恢复时目标端重新核验。';

create unique index if not exists resume_items_source_checkpoint_key
  on personal.resume_items (principal_id, source_type, source_id, source_revision, checkpoint_ref)
  where deleted_at is null;
create index if not exists resume_items_principal_status_idx
  on personal.resume_items (principal_id, resume_status, updated_at desc);

-- 5. 个人旅程（journeys，§11.7.11.2）
--    journey_state 固定包含 confirmed_nodes / candidate_nodes / edges / branches / stages / unresolved_questions；
--    候选节点与确认节点分离（current_branch_id 可空作为当前分支指针）。
create table if not exists personal.journeys (
  journey_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  title text not null,
  goal text,
  description text,
  journey_status text not null default 'DRAFT',
  journey_state jsonb not null default
    '{"confirmed_nodes":[],"candidate_nodes":[],"edges":[],"branches":[],"stages":[],"unresolved_questions":[],"current_branch_id":null}'::jsonb,
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint journeys_title_check check (length(btrim(title)) > 0 and length(title) <= 200),
  constraint journeys_goal_check check (goal is null or length(goal) <= 2000),
  constraint journeys_description_check check (description is null or length(description) <= 4000),
  constraint journeys_status_check check (journey_status in ('DRAFT','IN_PROGRESS','PAUSED','ARCHIVED')),
  constraint journeys_state_shape check (
    jsonb_typeof(journey_state) = 'object'
    and journey_state ?& array['confirmed_nodes','candidate_nodes','edges','branches','stages','unresolved_questions']
    and jsonb_typeof(journey_state -> 'confirmed_nodes') = 'array'
    and jsonb_typeof(journey_state -> 'candidate_nodes') = 'array'
    and jsonb_typeof(journey_state -> 'edges') = 'array'
    and jsonb_typeof(journey_state -> 'branches') = 'array'
    and jsonb_typeof(journey_state -> 'stages') = 'array'
    and jsonb_typeof(journey_state -> 'unresolved_questions') = 'array'
    and length(journey_state::text) <= 65536
  ),
  constraint journeys_version_check check (row_version >= 1)
);

comment on table personal.journeys is
  'P-03 个人旅程聚合：固定结构包含确认节点/候选节点/边/分支/阶段/未解决问题；命令式原子更新，候选节点不自动成为正式节点。';

create index if not exists journeys_principal_status_idx
  on personal.journeys (principal_id, journey_status, updated_at desc);

-- 6. 领域事件（domain_events，§11.7.11.2）：只追加不可变；不替代 G2 Grant 事件或 M5 ExecutionReceipt。
create table if not exists personal.domain_events (
  domain_event_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  aggregate_type text not null,
  aggregate_id uuid not null,
  aggregate_version bigint not null,
  event_type text not null,
  actor_type text not null default 'USER',
  actor_ref text not null,
  event_refs jsonb not null default '[]'::jsonb,
  occurred_at timestamptz not null default now(),
  constraint domain_events_aggregate_type_check check (
    aggregate_type in ('INTEREST_TOPIC','INTEREST_CANDIDATE','INTEREST_RELATION','RESUME_ITEM','JOURNEY')
  ),
  constraint domain_events_event_type_check check (event_type in (
    'INTEREST_EXPRESSION_ADDED','TOPIC_UPDATED','TOPIC_SUPPRESSED',
    'CANDIDATE_CREATED','CANDIDATE_ACCEPTED','CANDIDATE_REJECTED','CANDIDATE_HIDDEN',
    'RELATION_CREATED','RELATION_REMOVED',
    'RESUME_CREATED','RESUME_UPDATED','RECOVERY_REQUESTED','RECOVERY_READY','RECOVERY_BLOCKED','RECOVERY_FAILED',
    'JOURNEY_CREATED','JOURNEY_UPDATED','JOURNEY_PAUSED','JOURNEY_RESUMED','JOURNEY_ARCHIVED','JOURNEY_REOPENED',
    'JOURNEY_NODE_ADDED','JOURNEY_NODE_MOVED','JOURNEY_NODE_REMOVED','JOURNEY_EDGE_ADDED','JOURNEY_EDGE_REMOVED',
    'JOURNEY_BRANCH_CREATED','JOURNEY_BRANCH_SWITCHED','JOURNEY_STAGE_SET',
    'JOURNEY_CANDIDATE_ACCEPTED','JOURNEY_CANDIDATE_REJECTED'
  )),
  constraint domain_events_actor_check check (
    actor_type in ('USER','SYSTEM') and length(btrim(actor_ref)) > 0 and length(actor_ref) <= 200
  ),
  constraint domain_events_refs_shape check (
    jsonb_typeof(event_refs) = 'array' and length(event_refs::text) <= 16384
  ),
  constraint domain_events_version_check check (aggregate_version >= 1),
  constraint domain_events_aggregate_version_key unique (aggregate_type, aggregate_id, aggregate_version)
);

comment on table personal.domain_events is
  'P-03 追加式领域事件：聚合类型/事件类型白名单、事件引用不含正文；UPDATE/DELETE/TRUNCATE 由触发器拒绝，Runtime 仅 SELECT/INSERT。';

create index if not exists domain_events_principal_idx
  on personal.domain_events (principal_id, occurred_at desc);

create or replace function personal.reject_domain_event_mutation()
returns trigger
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
begin
  raise exception 'APPEND_ONLY_EVENT' using errcode = '55000';
end $function$;

drop trigger if exists domain_events_append_only_row on personal.domain_events;
create trigger domain_events_append_only_row
  before update or delete on personal.domain_events
  for each row execute function personal.reject_domain_event_mutation();

drop trigger if exists domain_events_append_only_truncate on personal.domain_events;
create trigger domain_events_append_only_truncate
  before truncate on personal.domain_events
  for each statement execute function personal.reject_domain_event_mutation();

-- 7. RLS 与最小权限（§11.7.11.5）
alter table personal.interest_topics enable row level security;
alter table personal.interest_candidates enable row level security;
alter table personal.interest_relations enable row level security;
alter table personal.resume_items enable row level security;
alter table personal.journeys enable row level security;
alter table personal.domain_events enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array[
    'interest_topics','interest_candidates','interest_relations','resume_items','journeys'
  ] loop
    execute format('drop policy if exists %I on personal.%I', t || '_self_all', t);
    execute format(
      'create policy %I on personal.%I for all to mohen_app_runtime '
      'using (principal_id = identity.current_app_principal_id()) '
      'with check (principal_id = identity.current_app_principal_id())',
      t || '_self_all', t
    );
    execute format('revoke all on table personal.%I from public', t);
    execute format('revoke all on table personal.%I from anon, authenticated, service_role', t);
    execute format('revoke all on table personal.%I from mohen_app_runtime', t);
    execute format('grant select, insert, update on table personal.%I to mohen_app_runtime', t);
  end loop;
end $$;

drop policy if exists domain_events_self_select on personal.domain_events;
create policy domain_events_self_select on personal.domain_events
  for select to mohen_app_runtime
  using (principal_id = identity.current_app_principal_id());
drop policy if exists domain_events_self_insert on personal.domain_events;
create policy domain_events_self_insert on personal.domain_events
  for insert to mohen_app_runtime
  with check (principal_id = identity.current_app_principal_id());

revoke all on table personal.domain_events from public;
revoke all on table personal.domain_events from anon, authenticated, service_role;
revoke all on table personal.domain_events from mohen_app_runtime;
grant select, insert on table personal.domain_events to mohen_app_runtime;

-- 8. 后置断言：Runtime 无主对象 DELETE；domain_events 无 UPDATE/DELETE；anon/authenticated 无直接读取。
do $$
declare
  t text;
begin
  foreach t in array array[
    'interest_topics','interest_candidates','interest_relations','resume_items','journeys'
  ] loop
    if has_table_privilege('mohen_app_runtime', 'personal.' || t, 'DELETE') then
      raise exception 'STOP: Runtime 不得对 personal.% 授予 DELETE', t;
    end if;
    if not has_table_privilege('mohen_app_runtime', 'personal.' || t, 'SELECT')
       or not has_table_privilege('mohen_app_runtime', 'personal.' || t, 'INSERT')
       or not has_table_privilege('mohen_app_runtime', 'personal.' || t, 'UPDATE') then
      raise exception 'STOP: Runtime 需要 personal.% 的 SELECT/INSERT/UPDATE', t;
    end if;
    if has_table_privilege('anon', 'personal.' || t, 'SELECT')
       or has_table_privilege('authenticated', 'personal.' || t, 'SELECT') then
      raise exception 'STOP: anon/authenticated 不得直接读取 personal.%', t;
    end if;
  end loop;
  if has_table_privilege('mohen_app_runtime', 'personal.domain_events', 'UPDATE')
     or has_table_privilege('mohen_app_runtime', 'personal.domain_events', 'DELETE') then
    raise exception 'STOP: domain_events 对 Runtime 仅可 SELECT/INSERT';
  end if;
  if not has_table_privilege('mohen_app_runtime', 'personal.domain_events', 'SELECT')
     or not has_table_privilege('mohen_app_runtime', 'personal.domain_events', 'INSERT') then
    raise exception 'STOP: Runtime 需要 domain_events 的 SELECT/INSERT';
  end if;
  if not exists (
    select 1 from pg_indexes
     where schemaname = 'personal'
       and tablename = 'interest_topics'
       and indexname = 'interest_topics_active_title_key'
  ) then
    raise exception 'STOP: interest_topics 活动唯一索引缺失';
  end if;
  if not exists (
    select 1 from pg_trigger
     where tgname = 'domain_events_append_only_row'
       and tgrelid = 'personal.domain_events'::regclass
  ) then
    raise exception 'STOP: domain_events 仅追加触发器缺失';
  end if;
end $$;

commit;
