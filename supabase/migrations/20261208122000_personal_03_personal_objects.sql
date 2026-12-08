-- Migration: personal_03 个人对象 PersonalSave / PersonalCollection / PersonalActionNote / Tag（G3）
-- 施工依据：B3 V1.15 §11.7.4（§11.7.4.1 typed ref、§11.7.4.2 公共字段与写入规则、
--           §11.7.4.3 Save、§11.7.4.4 Collection/Item、§11.7.4.5 ActionNote、§11.7.4.6 Tag/Assignment、
--           §11.7.4.7 Revision/摘要/源对象失效）、§11.7.6 RLS/GRANT、§11.7.8 迁移顺序；PLAN V1.72 §12.4。
-- 保守运行边界：typed ref 注册表只登记 publication.work_revision（B3 §11.7.4.1 首批候选之一）；
--   知识资产修订与札记跨类型绑定属 §11.7.9.2 待Owner签认语义，未登记即拒绝（默认DENY）。
-- 应用范围：本地隔离环境（mohen_dev）。生产应用须按 §11.7.8.3 单独专业授权。

begin;

-- 0. 前置断言
do $$
begin
  if to_regclass('identity.principals') is null or to_regprocedure('identity.current_app_principal_id()') is null then
    raise exception 'STOP: G1 identity 映射缺失，须先应用 personal_01';
  end if;
  if to_regclass('publication.work_revisions') is null then
    raise exception 'STOP: publication.work_revisions 缺失，typed ref 解析器无从校验精确修订';
  end if;
  if to_regrole('mohen_app_runtime') is null then
    raise exception 'STOP: mohen_app_runtime 角色缺失';
  end if;
end $$;

-- 1. typed ref 受控注册表（§11.7.4.1）
create table if not exists personal.typed_ref_registry (
  source_type text primary key,
  revision_required boolean not null default true,
  allowed_for_saves boolean not null default false,
  allowed_for_collections boolean not null default false,
  allowed_for_notes boolean not null default false,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

comment on table personal.typed_ref_registry is
  'G3 typed ref 受控注册表（B3 V1.15 §11.7.4.1）。未登记或未对该用途开放的 source_type 一律拒绝；不接受任意字符串。';

insert into personal.typed_ref_registry (source_type, revision_required, allowed_for_saves, allowed_for_collections, allowed_for_notes)
values ('work_revision', true, true, true, true)
on conflict (source_type) do nothing;

-- 2. 精确 Revision 解析器：源模块校验（§11.7.4.1/§11.7.4.7）
create or replace function personal.assert_typed_ref(
  p_source_type text,
  p_source_id text,
  p_source_revision text,
  p_usage text
)
returns void
language plpgsql
stable
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_reg personal.typed_ref_registry;
begin
  select * into v_reg from personal.typed_ref_registry r
   where r.source_type = p_source_type and r.enabled;
  if not found then
    raise exception 'TYPED_REF_INVALID' using errcode = '22023',
      hint = 'source_type 未在服务端注册表中登记';
  end if;
  if p_usage = 'saves' and not v_reg.allowed_for_saves then
    raise exception 'TYPED_REF_INVALID' using errcode = '22023';
  elsif p_usage = 'collections' and not v_reg.allowed_for_collections then
    raise exception 'TYPED_REF_INVALID' using errcode = '22023';
  elsif p_usage = 'notes' and not v_reg.allowed_for_notes then
    raise exception 'TYPED_REF_INVALID' using errcode = '22023';
  elsif p_usage not in ('saves','collections','notes') then
    raise exception 'TYPED_REF_INVALID' using errcode = '22023';
  end if;

  if p_source_id is null or length(btrim(p_source_id)) = 0 then
    raise exception 'TYPED_REF_INVALID' using errcode = '22023';
  end if;
  if v_reg.revision_required and (p_source_revision is null or length(btrim(p_source_revision)) = 0) then
    raise exception 'TYPED_REF_INVALID' using errcode = '22023',
      hint = '版本化对象必须提供精确 Revision';
  end if;

  -- 源对象存在性 + 精确配对；不得用 latest/更新时间/伪造 Revision 代替。
  if p_source_type = 'work_revision' then
    if p_source_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
       or p_source_revision !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
      raise exception 'TYPED_REF_INVALID' using errcode = '22023';
    end if;
    if not exists (
      select 1 from publication.work_revisions wr
       where wr.revision_id = p_source_revision::uuid and wr.work_id = p_source_id::uuid
    ) then
      raise exception 'SOURCE_REVISION_INVALID' using errcode = '22023',
        hint = '精确 Revision 与作品不匹配或不存在';
    end if;
  else
    raise exception 'TYPED_REF_INVALID' using errcode = '22023';
  end if;
end $function$;

-- 3. personal_saves（§11.7.4.3）
create table if not exists personal.personal_saves (
  save_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  source_type text not null,
  source_id text not null,
  source_revision text not null,
  relation_type text not null,
  status text not null default 'ACTIVE',
  label_snapshot text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1,
  deleted_at timestamptz,
  constraint saves_relation_check check (relation_type in ('BOOKMARK','READ_LATER','FOLLOW')),
  constraint saves_status_check check (status in ('ACTIVE','PAUSED','REMOVED','SOURCE_INVALID')),
  constraint saves_version_check check (row_version >= 1)
);

create unique index if not exists saves_relation_key
  on personal.personal_saves (principal_id, source_type, source_id, source_revision, relation_type)
  where deleted_at is null;
create index if not exists saves_principal_status_idx
  on personal.personal_saves (principal_id, status, updated_at desc);
create index if not exists saves_principal_source_idx
  on personal.personal_saves (principal_id, source_type, created_at desc);

-- 4. collections / collection_items（§11.7.4.4）
create table if not exists personal.personal_collections (
  collection_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  title text not null,
  description text,
  visibility text not null default 'PRIVATE',
  status text not null default 'ACTIVE',
  cover_ref jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1,
  deleted_at timestamptz,
  constraint collections_visibility_check check (visibility in ('PRIVATE','EXPLICITLY_SHARED')),
  constraint collections_status_check check (status in ('ACTIVE','ARCHIVED','DELETED')),
  constraint collections_version_check check (row_version >= 1),
  constraint collections_principal_key unique (collection_id, principal_id)
);

create table if not exists personal.personal_collection_items (
  collection_item_id uuid primary key default gen_random_uuid(),
  collection_id uuid not null,
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  source_type text not null,
  source_id text not null,
  source_revision text not null,
  position_key text not null,
  added_at timestamptz not null default now(),
  row_version bigint not null default 1,
  constraint collection_items_version_check check (row_version >= 1),
  -- 复合外键保证 Collection 与 Item 属于同一 Principal（§11.7.4.4）。
  constraint collection_items_same_owner_fkey
    foreign key (collection_id, principal_id)
    references personal.personal_collections (collection_id, principal_id)
    on delete restrict
);

create unique index if not exists collection_items_ref_key
  on personal.personal_collection_items (collection_id, source_type, source_id, source_revision);
create index if not exists collection_items_owner_idx
  on personal.personal_collection_items (principal_id, collection_id, position_key);
create index if not exists collections_owner_idx
  on personal.personal_collections (principal_id, status, updated_at desc);

-- 5. action_notes（§11.7.4.5）
create table if not exists personal.personal_action_notes (
  note_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  target_source_type text not null,
  target_source_id text not null,
  target_source_revision text not null,
  note_title text,
  note_body text not null,
  note_status text not null default 'DRAFT',
  visibility text not null default 'PRIVATE',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1,
  deleted_at timestamptz,
  constraint notes_status_check check (note_status in ('DRAFT','SAVED','HIDDEN','DELETED')),
  constraint notes_visibility_check check (visibility in ('PRIVATE','EXPLICITLY_SHARED')),
  constraint notes_body_check check (length(btrim(note_body)) > 0),
  constraint notes_version_check check (row_version >= 1)
);

create index if not exists notes_principal_status_idx
  on personal.personal_action_notes (principal_id, note_status, updated_at desc);
create index if not exists notes_principal_target_idx
  on personal.personal_action_notes (principal_id, target_source_type, target_source_id, target_source_revision);

-- 6. tags / tag_assignments（§11.7.4.6）
create table if not exists personal.personal_tags (
  tag_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  tag_name text not null,
  normalized_name text not null,
  color_token text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1,
  deleted_at timestamptz,
  constraint tags_name_check check (length(btrim(tag_name)) > 0),
  constraint tags_version_check check (row_version >= 1),
  constraint tags_principal_key unique (tag_id, principal_id)
);

create unique index if not exists tags_principal_normalized_key
  on personal.personal_tags (principal_id, normalized_name) where deleted_at is null;
create index if not exists tags_principal_updated_idx
  on personal.personal_tags (principal_id, updated_at desc);

create table if not exists personal.personal_tag_assignments (
  assignment_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  tag_id uuid not null,
  target_type text not null,
  target_id uuid not null,
  created_at timestamptz not null default now(),
  constraint assignments_target_check check (target_type in ('SAVE','COLLECTION','ACTION_NOTE')),
  constraint assignments_same_owner_fkey
    foreign key (tag_id, principal_id) references personal.personal_tags (tag_id, principal_id)
    on delete restrict
);

create unique index if not exists assignments_unique_key
  on personal.personal_tag_assignments (principal_id, tag_id, target_type, target_id);

-- 7. 写入回执：幂等键作用域 Principal + endpoint/action（§11.7.7.5）
-- 同 Key 同规范化请求体返回同一回执；同 Key 不同请求体返回 IDEMPOTENCY_KEY_REUSED。
create table if not exists personal.write_receipts (
  receipt_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  endpoint text not null,
  idempotency_key uuid not null,
  request_digest text not null,
  resource_type text not null,
  resource_id uuid not null,
  status_code integer not null default 201,
  created_at timestamptz not null default now()
);

create unique index if not exists write_receipts_key
  on personal.write_receipts (principal_id, endpoint, idempotency_key);

alter table personal.write_receipts enable row level security;
drop policy if exists write_receipts_self_all on personal.write_receipts;
create policy write_receipts_self_all on personal.write_receipts
  for all to mohen_app_runtime
  using (principal_id = identity.current_app_principal_id())
  with check (principal_id = identity.current_app_principal_id());
revoke all on table personal.write_receipts from public;
revoke all on table personal.write_receipts from anon, authenticated, service_role;
grant select, insert, update on table personal.write_receipts to mohen_app_runtime;

-- 8. 写入守卫：typed ref、集合单一类型、标签目标同属Principal
create or replace function personal.enforce_personal_write()
returns trigger
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_existing text;
begin
  if tg_table_name = 'personal_saves' then
    perform personal.assert_typed_ref(new.source_type, new.source_id, new.source_revision, 'saves');
  elsif tg_table_name = 'personal_collection_items' then
    perform personal.assert_typed_ref(new.source_type, new.source_id, new.source_revision, 'collections');
    -- 跨类型专题集待Owner签认（§11.7.4.4/§11.7.9.2 第3项）：未签认前只允许单一 source_type。
    select ci.source_type into v_existing
      from personal.personal_collection_items ci
     where ci.collection_id = new.collection_id and ci.collection_item_id <> new.collection_item_id
     limit 1;
    if v_existing is not null and v_existing <> new.source_type then
      raise exception 'TYPED_REF_INVALID' using errcode = '22023',
        hint = '跨类型专题集未签认，仅允许单一 source_type';
    end if;
  elsif tg_table_name = 'personal_action_notes' then
    perform personal.assert_typed_ref(new.target_source_type, new.target_source_id, new.target_source_revision, 'notes');
  elsif tg_table_name = 'personal_tag_assignments' then
    if new.target_type = 'SAVE' and not exists (
      select 1 from personal.personal_saves s where s.save_id = new.target_id and s.principal_id = new.principal_id
    ) then
      raise exception 'GRANT_DENIED' using errcode = '42501', hint = 'Tag 目标与 Tag 不属于同一 Principal';
    elsif new.target_type = 'COLLECTION' and not exists (
      select 1 from personal.personal_collections c where c.collection_id = new.target_id and c.principal_id = new.principal_id
    ) then
      raise exception 'GRANT_DENIED' using errcode = '42501', hint = 'Tag 目标与 Tag 不属于同一 Principal';
    elsif new.target_type = 'ACTION_NOTE' and not exists (
      select 1 from personal.personal_action_notes n where n.note_id = new.target_id and n.principal_id = new.principal_id
    ) then
      raise exception 'GRANT_DENIED' using errcode = '42501', hint = 'Tag 目标与 Tag 不属于同一 Principal';
    end if;
  end if;
  return new;
end $function$;

drop trigger if exists saves_typed_ref on personal.personal_saves;
create trigger saves_typed_ref before insert or update on personal.personal_saves
  for each row execute function personal.enforce_personal_write();

drop trigger if exists collection_items_typed_ref on personal.personal_collection_items;
create trigger collection_items_typed_ref before insert or update on personal.personal_collection_items
  for each row execute function personal.enforce_personal_write();

drop trigger if exists action_notes_typed_ref on personal.personal_action_notes;
create trigger action_notes_typed_ref before insert or update on personal.personal_action_notes
  for each row execute function personal.enforce_personal_write();

drop trigger if exists tag_assignments_same_owner on personal.personal_tag_assignments;
create trigger tag_assignments_same_owner before insert or update on personal.personal_tag_assignments
  for each row execute function personal.enforce_personal_write();

-- 8. RLS 与权限（§11.7.6）
alter table personal.personal_saves enable row level security;
alter table personal.personal_collections enable row level security;
alter table personal.personal_collection_items enable row level security;
alter table personal.personal_action_notes enable row level security;
alter table personal.personal_tags enable row level security;
alter table personal.personal_tag_assignments enable row level security;
alter table personal.typed_ref_registry enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array[
    'personal_saves','personal_collections','personal_collection_items',
    'personal_action_notes','personal_tags','personal_tag_assignments'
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
    execute format('grant select, insert, update on table personal.%I to mohen_app_runtime', t);
  end loop;
end $$;

drop policy if exists typed_ref_registry_no_runtime on personal.typed_ref_registry;
create policy typed_ref_registry_no_runtime on personal.typed_ref_registry
  for select to mohen_app_runtime using (false);
revoke all on table personal.typed_ref_registry from public;
revoke all on table personal.typed_ref_registry from anon, authenticated, service_role;

revoke all on function personal.assert_typed_ref(text, text, text, text) from public;
revoke all on function personal.assert_typed_ref(text, text, text, text) from anon, authenticated, service_role;
grant execute on function personal.assert_typed_ref(text, text, text, text) to mohen_app_runtime;

-- 删除是"个人关系删除"，不删除源对象：Runtime 不授予主对象 DELETE，只用 deleted_at/status。
-- 关系行（专题集条目、标签关联）本身就是关系，解除关系即删除该行，故单独授予 DELETE。
grant delete on table personal.personal_collection_items to mohen_app_runtime;
grant delete on table personal.personal_tag_assignments to mohen_app_runtime;

do $$
begin
  if has_table_privilege('mohen_app_runtime', 'personal.personal_saves', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.personal_action_notes', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.personal_collections', 'DELETE') then
    raise exception 'STOP: 个人对象不得授予 Runtime DELETE，删除走软删除';
  end if;
  if has_table_privilege('anon', 'personal.personal_saves', 'SELECT') then
    raise exception 'STOP: anon 不得读取个人对象';
  end if;
  if (select count(*) from personal.typed_ref_registry where enabled) < 1 then
    raise exception 'STOP: typed ref 注册表为空，个人对象将全部被拒绝';
  end if;
end $$;

commit;
