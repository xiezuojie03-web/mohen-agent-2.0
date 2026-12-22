-- Migration: stc06 personal P-03 data into export/deletion（PER-022/PER-023 范围闭合）
-- 施工依据：B3 §11.7.13（导出类别、删除范围预览含 Resume/Journey 引用、按依赖顺序清理 Personal 自有对象）、
--           B3 §11.7.11.5（P-03 表 RLS/最小权限/事件只追加）、Batch-12 WP-G6-06。
-- 最小差异：
--   1) personal.execute_personal_data_deletion 扩展 PERSONAL_SPACE 清理范围到 P-03 六表
--      （domain_events / interest_candidates / interest_relations / interest_topics / resume_items / journeys），
--      按依赖顺序删除（候选与关系先于主题；领域事件最后无 FK 依赖，先删）；新增 skip 类别 EXPERIENCE；
--   2) data_hold_flags.scope 约束增加 EXPERIENCE（支持保留例外分类暂留）；
--   3) domain_events 只追加触发器保持 UPDATE/TRUNCATE 恒拒绝；仅当处于受控删除上下文
--      （mohen.personal_data_deletion=on 且行归属当前可信 Principal）且为 DELETE 时放行，
--      Runtime 对 domain_events 仍无 DELETE 权限、RLS 亦无 DELETE 策略；
--   4) 不新增表/列/Storage/API 平台；不改变既有 20261222130000/20261222140000 行为边界。
-- 应用范围：本地隔离库先验，生产受控迁移前须刷新备份还原演练。
-- 可重入：create or replace function / drop constraint if exists / drop trigger if exists；结构断言不符即 STOP。

begin;

-- 0. 前置断言
do $$
begin
  if to_regclass('personal.interest_topics') is null
     or to_regclass('personal.interest_candidates') is null
     or to_regclass('personal.interest_relations') is null
     or to_regclass('personal.resume_items') is null
     or to_regclass('personal.journeys') is null
     or to_regclass('personal.domain_events') is null then
    raise exception 'STOP: P-03 六表缺失，须先应用 20261222140000';
  end if;
  if to_regprocedure('personal.execute_personal_data_deletion(text,text,uuid,text[])') is null then
    raise exception 'STOP: PER-023 受控删除函数缺失，须先应用 20261222130000';
  end if;
  if to_regclass('personal.data_hold_flags') is null then
    raise exception 'STOP: 保留持有表缺失';
  end if;
  if to_regrole('mohen_app_runtime') is null then
    raise exception 'STOP: mohen_app_runtime 角色缺失';
  end if;
end $$;

-- 1. 保留持有 scope 增加 EXPERIENCE（P-03 个人体验域分类暂留）
alter table personal.data_hold_flags drop constraint if exists data_hold_flags_scope_check;
alter table personal.data_hold_flags add constraint data_hold_flags_scope_check
  check (scope in ('ALL','SAVES','COLLECTIONS','ACTION_NOTES','TAGS','PREFERENCES','EXPORTS','EXPERIENCE'));

-- 2. 领域事件只追加触发器：仍拒绝 UPDATE/TRUNCATE；仅受控删除上下文 DELETE 本人行放行
create or replace function personal.reject_domain_event_mutation()
returns trigger
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
begin
  if tg_op = 'DELETE'
     and coalesce(current_setting('mohen.personal_data_deletion', true), '') = 'on'
     and old.principal_id is not null
     and old.principal_id = identity.current_app_principal_id() then
    return old;
  end if;
  raise exception 'APPEND_ONLY_EVENT' using errcode = '55000';
end $function$;

comment on function personal.reject_domain_event_mutation() is
  'P-03 领域事件仅追加：UPDATE/TRUNCATE 恒拒绝；DELETE 仅允许 PER-023 受控删除函数在本 Principal 作用域内放行（APPEND_ONLY_EVENT）。';

-- 3. 受控清理函数扩展 P-03 六表（本人作用域；按依赖顺序）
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

  select count(*) into v_count from personal.write_receipts w where w.principal_id = v_principal;
  return jsonb_build_object(
    'scope', 'PERSONAL_SPACE',
    'deleted', v_deleted,
    'skippedCategories', to_jsonb(v_skip)
  );
end $function$;

comment on function personal.execute_personal_data_deletion(text, text, uuid, text[]) is
  'PER-023 受控不可逆清理：仅清理当前 Principal 名下 Personal 自有对象/关系/偏好与 P-03 体验域（兴趣/Resume/旅程/领域事件），按依赖顺序执行；活动保留持有未列入跳过范围时拒绝 PERSONAL_HOLD_BLOCKED。不触碰任何源业务对象。';

revoke all on function personal.execute_personal_data_deletion(text, text, uuid, text[]) from public;
revoke all on function personal.execute_personal_data_deletion(text, text, uuid, text[]) from anon, authenticated, service_role;
grant execute on function personal.execute_personal_data_deletion(text, text, uuid, text[]) to mohen_app_runtime;

-- 4. 后置断言 + 权限不回退
do $$
begin
  if has_table_privilege('mohen_app_runtime', 'personal.domain_events', 'DELETE') then
    raise exception 'STOP: Runtime 不得对 domain_events 授予 DELETE';
  end if;
  if has_table_privilege('mohen_app_runtime', 'personal.interest_topics', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.interest_candidates', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.interest_relations', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.resume_items', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.journeys', 'DELETE') then
    raise exception 'STOP: Runtime 不得对 P-03 业务表授予 DELETE';
  end if;
  if not exists (
    select 1 from pg_trigger
     where tgname = 'domain_events_append_only_row'
       and tgrelid = 'personal.domain_events'::regclass
  ) then
    raise exception 'STOP: domain_events 仅追加触发器缺失';
  end if;
  if not exists (
    select 1 from pg_constraint
     where conname = 'data_hold_flags_scope_check'
       and conrelid = 'personal.data_hold_flags'::regclass
       and pg_get_constraintdef(oid) like '%EXPERIENCE%'
  ) then
    raise exception 'STOP: data_hold_flags scope 约束未包含 EXPERIENCE';
  end if;
end $$;

commit;
