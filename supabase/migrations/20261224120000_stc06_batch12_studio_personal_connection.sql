-- Migration: stc06 Batch-12 私有收藏、Studio→Personal Reference/Copy 连接与个人副本（XWK-007 / XWK-018）
-- 施工依据：B3 §11.7.14（Studio→Personal连接合同：Reference默认/精确Revision每读重验、Copy显式且源权利允许、
--           Private Collection独立、源端不转移与删除边界、真源隔离）；卡 Batch-12（WP-G6-07 / WP-G6-06）。
-- 最小差异：
--   1) personal.typed_ref_registry 登记 studio_research_collection / studio_reading_note（仅显式登记可引用）；
--   2) personal.assert_typed_ref 增加 Studio 来源精确 Revision 与 Project 归属校验（owner-only 与 Studio 真源一致）；
--   3) 新增 personal.typed_ref_state 读时重验函数（VALID / SOURCE_REVISION_CHANGED / SOURCE_NOT_VISIBLE）；
--   4) 新增 personal.personal_copies：Copy 独立 Personal-owned 资产，保存来源 TypedRef@Revision、快照、来源谱系；
--      CHECK 约束要求复制时 rights_snapshot.retain = 'allowed'（源权利显式允许才可复制），RLS 仅本人，Runtime 无 DELETE；
--   5) personal.execute_personal_data_deletion 在 PERSONAL_SPACE 中新增清理 personal_copies（仅本人；不触碰 Studio 源对象）；
--   6) 不新增 Mapping 边/新 Mapping ID；不写 Studio/Knowledge/World 真源；不改变既有 work_revision 与 P-03 行为。
-- 可重入：create or replace / if not exists / drop trigger if exists；前置断言不符即 STOP。

begin;

-- 0. 前置断言
do $$
begin
  if to_regclass('personal.typed_ref_registry') is null
     or to_regclass('studio.asset_heads') is null
     or to_regclass('studio.asset_revisions') is null
     or to_regclass('studio.projects') is null then
    raise exception 'STOP: Personal/Studio 真源表缺失';
  end if;
  if to_regprocedure('personal.assert_typed_ref(text,text,text,text)') is null
     or to_regprocedure('personal.execute_personal_data_deletion(text,text,uuid,text[])') is null then
    raise exception 'STOP: Personal 受控函数缺失（须先应用 20261208122000 / 20261222130000 / 20261222170000）';
  end if;
  if to_regprocedure('control.current_app_user_id()') is null then
    raise exception 'STOP: control.current_app_user_id 缺失，无法校验 Studio Project 归属';
  end if;
  if to_regrole('mohen_app_runtime') is null then
    raise exception 'STOP: mohen_app_runtime 角色缺失';
  end if;
end $$;

-- 1. Studio 来源类型登记（Reference 默认；Copy 另需源权利 retain=allowed）
insert into personal.typed_ref_registry (source_type, revision_required, allowed_for_saves, allowed_for_collections, allowed_for_notes, enabled)
values ('studio_research_collection', true, true, true, true, true),
       ('studio_reading_note', true, true, true, true, true)
on conflict (source_type) do update
  set revision_required = true, allowed_for_saves = true, allowed_for_collections = true,
      allowed_for_notes = true, enabled = true;

-- 2. 精确 Revision 解析器：源模块校验（§11.7.4.1/§11.7.4.7）；新增 Studio 来源类型（§11.7.14）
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
  v_asset_kind text;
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
  elsif p_source_type in ('studio_research_collection','studio_reading_note') then
    if p_source_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
       or p_source_revision !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
      raise exception 'TYPED_REF_INVALID' using errcode = '22023';
    end if;
    v_asset_kind := case p_source_type when 'studio_research_collection' then 'research_collection' else 'reading_note' end;
    -- 源 Project 可见性以 Studio 真源实际访问边界为准（owner-only RLS）：仅当前用户拥有的 Project 可引用。
    if not exists (
      select 1 from studio.asset_heads h
        join studio.projects p on p.project_id = h.project_id
       where h.asset_id = p_source_id::uuid
         and p.owner_user_id = control.current_app_user_id()
    ) then
      raise exception 'SOURCE_NOT_VISIBLE' using errcode = '42501',
        hint = 'Studio 来源不存在或不属于当前用户';
    end if;
    if not exists (
      select 1 from studio.asset_heads h
       where h.asset_id = p_source_id::uuid and h.asset_kind = v_asset_kind
    ) then
      raise exception 'TYPED_REF_INVALID' using errcode = '22023',
        hint = 'Studio 来源类型与登记类型不符';
    end if;
    if not exists (
      select 1 from studio.asset_revisions r
       where r.revision_id = p_source_revision::uuid and r.asset_id = p_source_id::uuid
    ) then
      raise exception 'SOURCE_REVISION_INVALID' using errcode = '22023',
        hint = 'Studio 来源精确 Revision 不存在或与来源不匹配';
    end if;
  else
    raise exception 'TYPED_REF_INVALID' using errcode = '22023';
  end if;
end $function$;

-- 3. 读时重验（§11.7.14）：每次读取 Personal 引用时重新核验源 Project 可见性/当前 Revision；
--    撤权或不可见 -> SOURCE_NOT_VISIBLE（引用停止展示）；来源出现更新修订 -> SOURCE_REVISION_CHANGED（待重新评估）。
create or replace function personal.typed_ref_state(
  p_source_type text,
  p_source_id text,
  p_source_revision text
)
returns text
language plpgsql
stable
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_uuid constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$';
  v_asset_kind text;
begin
  if p_source_type = 'work_revision' then
    if p_source_id is null or p_source_revision is null
       or p_source_id !~* v_uuid or p_source_revision !~* v_uuid then
      return 'SOURCE_NOT_VISIBLE';
    end if;
    if exists (
      select 1 from publication.work_revisions wr
       where wr.revision_id = p_source_revision::uuid and wr.work_id = p_source_id::uuid
    ) then
      return 'VALID';
    end if;
    return 'SOURCE_NOT_VISIBLE';
  elsif p_source_type in ('studio_research_collection','studio_reading_note') then
    if p_source_id is null or p_source_revision is null
       or p_source_id !~* v_uuid or p_source_revision !~* v_uuid then
      return 'SOURCE_NOT_VISIBLE';
    end if;
    v_asset_kind := case p_source_type when 'studio_research_collection' then 'research_collection' else 'reading_note' end;
    if not exists (
      select 1 from studio.asset_heads h
        join studio.projects p on p.project_id = h.project_id
       where h.asset_id = p_source_id::uuid
         and h.asset_kind = v_asset_kind
         and p.owner_user_id = control.current_app_user_id()
    ) then
      return 'SOURCE_NOT_VISIBLE';
    end if;
    if exists (
      select 1 from studio.asset_heads h
       where h.asset_id = p_source_id::uuid and h.current_revision_id = p_source_revision::uuid
    ) then
      return 'VALID';
    end if;
    if exists (
      select 1 from studio.asset_revisions r
       where r.revision_id = p_source_revision::uuid and r.asset_id = p_source_id::uuid
    ) then
      return 'SOURCE_REVISION_CHANGED';
    end if;
    return 'SOURCE_REVISION_CHANGED';
  end if;
  return 'SOURCE_NOT_VISIBLE';
end $function$;

revoke all on function personal.assert_typed_ref(text, text, text, text) from public;
revoke all on function personal.assert_typed_ref(text, text, text, text) from anon, authenticated, service_role;
grant execute on function personal.assert_typed_ref(text, text, text, text) to mohen_app_runtime;
revoke all on function personal.typed_ref_state(text, text, text) from public;
revoke all on function personal.typed_ref_state(text, text, text) from anon, authenticated, service_role;
grant execute on function personal.typed_ref_state(text, text, text) to mohen_app_runtime;

-- 4. personal_copies：Studio→Personal 显式 Copy 的个人副本（独立 Personal-owned 资产）
create table if not exists personal.personal_copies (
  copy_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  source_type text not null,
  source_id text not null,
  source_revision text not null,
  source_revision_no integer,
  source_project_id uuid,
  title text,
  copy_text text,
  copy_payload jsonb not null default '{}'::jsonb,
  rights_snapshot jsonb not null,
  provenance jsonb not null default '{}'::jsonb,
  status text not null default 'ACTIVE',
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint personal_copies_status_check check (status in ('ACTIVE','DELETED')),
  constraint personal_copies_version_check check (row_version >= 1),
  constraint personal_copies_source_type_check check (source_type in ('studio_research_collection','studio_reading_note')),
  constraint personal_copies_rights_check check (rights_snapshot->>'retain' = 'allowed')
);

comment on table personal.personal_copies is
  'Studio→Personal 显式 Copy 的个人副本（B3 §11.7.14）：独立 Personal-owned 资产，保存来源 TypedRef@Revision、内容快照、复制时权利快照与来源谱系；不随源更新，删除副本不删除 Studio 源对象。';

create unique index if not exists personal_copies_active_ref_key
  on personal.personal_copies (principal_id, source_type, source_id, source_revision)
  where deleted_at is null;
create index if not exists personal_copies_principal_idx
  on personal.personal_copies (principal_id, updated_at desc);

create or replace function personal.enforce_personal_copy_write()
returns trigger
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
begin
  perform personal.assert_typed_ref(new.source_type, new.source_id, new.source_revision, 'saves');
  if new.rights_snapshot is null or new.rights_snapshot->>'retain' is distinct from 'allowed' then
    raise exception 'SOURCE_RIGHTS_NOT_ALLOWED' using errcode = '42501',
      hint = 'Copy 仅在源权利显式允许（rights_by_action.retain = allowed）时创建';
  end if;
  return new;
end $function$;

revoke all on function personal.enforce_personal_copy_write() from public;
revoke all on function personal.enforce_personal_copy_write() from anon, authenticated, service_role;

drop trigger if exists personal_copies_typed_ref on personal.personal_copies;
create trigger personal_copies_typed_ref
  before insert or update of source_type, source_id, source_revision
  on personal.personal_copies
  for each row execute function personal.enforce_personal_copy_write();

alter table personal.personal_copies enable row level security;
drop policy if exists personal_copies_self_all on personal.personal_copies;
create policy personal_copies_self_all on personal.personal_copies
  for all to mohen_app_runtime
  using (principal_id = identity.current_app_principal_id())
  with check (principal_id = identity.current_app_principal_id());
revoke all on table personal.personal_copies from public;
revoke all on table personal.personal_copies from anon, authenticated, service_role;
-- Runtime 无 DELETE：副本只软删除（status=DELETED/deleted_at），用户级清理经受控函数。
grant select, insert, update on table personal.personal_copies to mohen_app_runtime;

-- 5. 用户级 PERSONAL_SPACE 删除纳入个人副本（仅本人）
create or replace function personal.execute_personal_data_deletion(
  p_scope text,
  p_target_type text default null,
  p_target_id uuid default null,
  p_skip_categories text[] default array[]::text[]
)
returns jsonb
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  v_principal uuid := identity.current_app_principal_id();
  v_skip text[] := coalesce(p_skip_categories, array[]::text[]);
  v_holds text[];
  v_category text;
  v_n bigint;
  v_deleted jsonb := '{}'::jsonb;
  v_count bigint;
begin
  if v_principal is null then
    raise exception 'PRINCIPAL_MISMATCH' using errcode = '42501';
  end if;
  if p_scope is null or p_scope not in ('ITEM','PERSONAL_SPACE') then
    raise exception 'TYPED_REF_INVALID' using errcode = '22023';
  end if;

  select coalesce(array_agg(distinct h.scope), array[]::text[])
    into v_holds
    from personal.data_hold_flags h
   where h.principal_id = v_principal and h.released_at is null;

  if p_scope = 'ITEM' then
    if p_target_type is null or p_target_type not in ('SAVE','COLLECTION','ACTION_NOTE','TAG') or p_target_id is null then
      raise exception 'TYPED_REF_INVALID' using errcode = '22023';
    end if;
    v_category := case p_target_type
      when 'SAVE' then 'SAVES'
      when 'COLLECTION' then 'COLLECTIONS'
      when 'ACTION_NOTE' then 'ACTION_NOTES'
      when 'TAG' then 'TAGS'
    end;
    if 'ALL' = any(v_holds) or v_category = any(v_holds) then
      raise exception 'PERSONAL_HOLD_BLOCKED' using errcode = '42501';
    end if;

    if p_target_type = 'SAVE' then
      if not exists (
        select 1 from personal.personal_saves s
         where s.save_id = p_target_id and s.principal_id = v_principal and s.deleted_at is null
      ) then
        raise exception 'RESOURCE_NOT_FOUND' using errcode = 'P0002';
      end if;
      delete from personal.personal_tag_assignments a
       where a.principal_id = v_principal and a.target_type = 'SAVE' and a.target_id = p_target_id;
      get diagnostics v_n = row_count;
      v_deleted := jsonb_set(v_deleted, '{tagAssignments}', to_jsonb(v_n));
      delete from personal.personal_saves s
       where s.save_id = p_target_id and s.principal_id = v_principal and s.deleted_at is null;
      get diagnostics v_n = row_count;
      v_deleted := jsonb_set(v_deleted, '{saves}', to_jsonb(v_n));
    elsif p_target_type = 'COLLECTION' then
      if not exists (
        select 1 from personal.personal_collections c
         where c.collection_id = p_target_id and c.principal_id = v_principal and c.deleted_at is null
      ) then
        raise exception 'RESOURCE_NOT_FOUND' using errcode = 'P0002';
      end if;
      delete from personal.personal_tag_assignments a
       where a.principal_id = v_principal and a.target_type = 'COLLECTION' and a.target_id = p_target_id;
      get diagnostics v_n = row_count;
      v_deleted := jsonb_set(v_deleted, '{tagAssignments}', to_jsonb(v_n));
      delete from personal.personal_collection_items i
       where i.collection_id = p_target_id and i.principal_id = v_principal;
      get diagnostics v_n = row_count;
      v_deleted := jsonb_set(v_deleted, '{collectionItems}', to_jsonb(v_n));
      delete from personal.personal_collections c
       where c.collection_id = p_target_id and c.principal_id = v_principal and c.deleted_at is null;
      get diagnostics v_n = row_count;
      v_deleted := jsonb_set(v_deleted, '{collections}', to_jsonb(v_n));
    elsif p_target_type = 'ACTION_NOTE' then
      if not exists (
        select 1 from personal.personal_action_notes n
         where n.note_id = p_target_id and n.principal_id = v_principal and n.deleted_at is null
      ) then
        raise exception 'RESOURCE_NOT_FOUND' using errcode = 'P0002';
      end if;
      delete from personal.personal_tag_assignments a
       where a.principal_id = v_principal and a.target_type = 'ACTION_NOTE' and a.target_id = p_target_id;
      get diagnostics v_n = row_count;
      v_deleted := jsonb_set(v_deleted, '{tagAssignments}', to_jsonb(v_n));
      delete from personal.personal_action_notes n
       where n.note_id = p_target_id and n.principal_id = v_principal and n.deleted_at is null;
      get diagnostics v_n = row_count;
      v_deleted := jsonb_set(v_deleted, '{actionNotes}', to_jsonb(v_n));
    else
      if not exists (
        select 1 from personal.personal_tags t
         where t.tag_id = p_target_id and t.principal_id = v_principal and t.deleted_at is null
      ) then
        raise exception 'RESOURCE_NOT_FOUND' using errcode = 'P0002';
      end if;
      delete from personal.personal_tag_assignments a
       where a.principal_id = v_principal and a.tag_id = p_target_id;
      get diagnostics v_n = row_count;
      v_deleted := jsonb_set(v_deleted, '{tagAssignments}', to_jsonb(v_n));
      delete from personal.personal_tags t
       where t.tag_id = p_target_id and t.principal_id = v_principal and t.deleted_at is null;
      get diagnostics v_n = row_count;
      v_deleted := jsonb_set(v_deleted, '{tags}', to_jsonb(v_n));
    end if;

    v_deleted := jsonb_set(v_deleted, '{saves}', coalesce(v_deleted->'saves', '0'::jsonb));
    v_deleted := jsonb_set(v_deleted, '{collections}', coalesce(v_deleted->'collections', '0'::jsonb));
    v_deleted := jsonb_set(v_deleted, '{collectionItems}', coalesce(v_deleted->'collectionItems', '0'::jsonb));
    v_deleted := jsonb_set(v_deleted, '{actionNotes}', coalesce(v_deleted->'actionNotes', '0'::jsonb));
    v_deleted := jsonb_set(v_deleted, '{tags}', coalesce(v_deleted->'tags', '0'::jsonb));
    v_deleted := jsonb_set(v_deleted, '{tagAssignments}', coalesce(v_deleted->'tagAssignments', '0'::jsonb));
    v_deleted := jsonb_set(v_deleted, '{preferenceCurrent}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{preferenceEvents}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{interestTopics}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{interestCandidates}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{interestRelations}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{resumeItems}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{journeys}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{domainEvents}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{copies}', '0'::jsonb);
    return jsonb_build_object(
      'scope', 'ITEM',
      'targetType', p_target_type,
      'deleted', v_deleted
    );
  end if;

  -- PERSONAL_SPACE：活动持有必须全部列入跳过类别，否则拒绝（防止调用方绕过保留例外）。
  if 'ALL' = any(v_holds) then
    raise exception 'PERSONAL_HOLD_BLOCKED' using errcode = '42501';
  end if;
  if exists (
    select 1 from unnest(v_holds) h(scope)
     where h.scope in ('SAVES','COLLECTIONS','ACTION_NOTES','TAGS','PREFERENCES','EXPERIENCE')
       and not (h.scope = any(v_skip))
  ) then
    raise exception 'PERSONAL_HOLD_BLOCKED' using errcode = '42501';
  end if;

  -- 依赖顺序：标签关联 -> 标签；专题集条目 -> 专题集；收藏；札记；偏好事件 -> 偏好当前行。
  if not ('TAGS' = any(v_skip)) then
    delete from personal.personal_tag_assignments a where a.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{tagAssignments}', to_jsonb(v_n));
    delete from personal.personal_tags t where t.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{tags}', to_jsonb(v_n));
  else
    delete from personal.personal_tag_assignments a
     where a.principal_id = v_principal
       and (
         (a.target_type = 'SAVE' and not ('SAVES' = any(v_skip))
            and a.target_id in (select s.save_id from personal.personal_saves s where s.principal_id = v_principal))
         or (a.target_type = 'COLLECTION' and not ('COLLECTIONS' = any(v_skip))
            and a.target_id in (select c.collection_id from personal.personal_collections c where c.principal_id = v_principal))
         or (a.target_type = 'ACTION_NOTE' and not ('ACTION_NOTES' = any(v_skip))
            and a.target_id in (select n.note_id from personal.personal_action_notes n where n.principal_id = v_principal))
       );
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{tagAssignments}', to_jsonb(v_n));
    v_deleted := jsonb_set(v_deleted, '{tags}', '0'::jsonb);
  end if;

  if not ('COLLECTIONS' = any(v_skip)) then
    delete from personal.personal_collection_items i where i.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{collectionItems}', to_jsonb(v_n));
    delete from personal.personal_collections c where c.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{collections}', to_jsonb(v_n));
  else
    v_deleted := jsonb_set(v_deleted, '{collectionItems}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{collections}', '0'::jsonb);
  end if;

  if not ('SAVES' = any(v_skip)) then
    delete from personal.personal_saves s where s.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{saves}', to_jsonb(v_n));
  else
    v_deleted := jsonb_set(v_deleted, '{saves}', '0'::jsonb);
  end if;

  if not ('ACTION_NOTES' = any(v_skip)) then
    delete from personal.personal_action_notes n where n.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{actionNotes}', to_jsonb(v_n));
  else
    v_deleted := jsonb_set(v_deleted, '{actionNotes}', '0'::jsonb);
  end if;

  if not ('PREFERENCES' = any(v_skip)) then
    delete from personal.preference_change_events e where e.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{preferenceEvents}', to_jsonb(v_n));
    delete from personal.account_preferences p where p.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{preferenceCurrent}', to_jsonb(v_n));
  else
    v_deleted := jsonb_set(v_deleted, '{preferenceEvents}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{preferenceCurrent}', '0'::jsonb);
  end if;

  -- P-03 个人体验域（EXPERIENCE）：依赖顺序 领域事件 -> 候选 -> 关系 -> 主题；继续体验 -> 旅程。
  if not ('EXPERIENCE' = any(v_skip)) then
    perform set_config('mohen.personal_data_deletion', 'on', true);
    delete from personal.domain_events e where e.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{domainEvents}', to_jsonb(v_n));
    delete from personal.interest_candidates c where c.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{interestCandidates}', to_jsonb(v_n));
    delete from personal.interest_relations r where r.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{interestRelations}', to_jsonb(v_n));
    delete from personal.interest_topics t where t.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{interestTopics}', to_jsonb(v_n));
    delete from personal.resume_items i where i.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{resumeItems}', to_jsonb(v_n));
    delete from personal.journeys j where j.principal_id = v_principal;
    get diagnostics v_n = row_count;
    v_deleted := jsonb_set(v_deleted, '{journeys}', to_jsonb(v_n));
    perform set_config('mohen.personal_data_deletion', 'off', true);
  else
    v_deleted := jsonb_set(v_deleted, '{domainEvents}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{interestCandidates}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{interestRelations}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{interestTopics}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{resumeItems}', '0'::jsonb);
    v_deleted := jsonb_set(v_deleted, '{journeys}', '0'::jsonb);
  end if;

  -- Batch-12：Studio→Personal 显式 Copy 的个人副本随用户级 PERSONAL_SPACE 删除一并清理（仅本人；不触碰 Studio 源对象）。
  delete from personal.personal_copies pc where pc.principal_id = v_principal;
  get diagnostics v_n = row_count;
  v_deleted := jsonb_set(v_deleted, '{copies}', to_jsonb(v_n));

  select count(*) into v_count from personal.write_receipts w where w.principal_id = v_principal;
  return jsonb_build_object(
    'scope', 'PERSONAL_SPACE',
    'deleted', v_deleted,
    'skippedCategories', to_jsonb(v_skip)
  );
end $function$;

revoke all on function personal.execute_personal_data_deletion(text, text, uuid, text[]) from public;
revoke all on function personal.execute_personal_data_deletion(text, text, uuid, text[]) from anon, authenticated, service_role;
grant execute on function personal.execute_personal_data_deletion(text, text, uuid, text[]) to mohen_app_runtime;

-- 6. 后置断言
do $$
begin
  if (select count(*) from personal.typed_ref_registry where enabled and source_type in ('studio_research_collection','studio_reading_note')) <> 2 then
    raise exception 'STOP: Studio 来源类型登记不完整';
  end if;
  if has_table_privilege('mohen_app_runtime', 'personal.personal_copies', 'DELETE') then
    raise exception 'STOP: Runtime 不得对 personal_copies 授予 DELETE';
  end if;
  if not has_function_privilege('mohen_app_runtime', 'personal.typed_ref_state(text,text,text)', 'EXECUTE') then
    raise exception 'STOP: Runtime 缺少 typed_ref_state 执行权限';
  end if;
  if not exists (
    select 1 from pg_constraint
     where conname = 'personal_copies_rights_check'
       and conrelid = 'personal.personal_copies'::regclass
  ) then
    raise exception 'STOP: personal_copies 权利校验约束缺失';
  end if;
  if not exists (
    select 1 from pg_trigger
     where tgname = 'personal_copies_typed_ref' and tgrelid = 'personal.personal_copies'::regclass
  ) then
    raise exception 'STOP: personal_copies typed ref 触发器缺失';
  end if;
  if not exists (
    select 1 from pg_proc
     where proname = 'execute_personal_data_deletion'
       and pg_get_functiondef(oid) like '%personal.personal_copies%'
  ) then
    raise exception 'STOP: 受控删除函数未纳入 personal_copies';
  end if;
end $$;

commit;
