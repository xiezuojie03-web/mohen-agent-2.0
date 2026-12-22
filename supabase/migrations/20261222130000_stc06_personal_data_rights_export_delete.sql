-- Migration: stc06 personal data rights — export & deletion（PER-022/PER-023，Owner PD-02/PD-08，B3 §11.7.13）
-- 施工依据：B3 V1.72 §11.7.13（个人数据导出 ZIP+Manifest、7 天私有可撤销交付、临时副本清理；
--           删除区分范围、范围预览、二次确认、先停消费并撤 Grant、再按依赖清理 Personal 自有对象/关系/副本；
--           审计最小化保留、LegalHold/RetentionHold、备份周期、失败/部分完成/重试如实表达）；
--           API_TOOL_CONTRACT §10.1（本人导出请求/预览/状态/下载/撤销；删除请求/预览/状态/回执/部分完成）；
--           PERSISTENCE_BINDING_CONTRACT §6.1/§6.5。
-- 最小差异依据：生产 personal schema 12 张基础表 + MOH-005 两张偏好表中没有导出请求/临时副本/下载凭据/回执、
--   用户级删除请求/回执、LegalHold/RetentionHold 存储；现有 personal-objects-repository 仅单对象软删除，
--   且 Runtime 对主对象没有 DELETE（既有断言“删除走软删除”）。为兑现已接受的 PD-02/PD-08：
--   1) 仍在既有 personal schema 内新增最小持久化（导出请求/回执、删除请求/回执、持有标记），不建第二套平台、
--      不建 Storage Bucket、不新增 Mapping；
--   2) 导出的临时 ZIP 副本只保存在导出请求行的 package_bytes，到期/撤销即清空（bytea -> NULL）；
--   3) 用户级不可逆清理通过单一受控 SECURITY DEFINER 函数在本人作用域内按依赖顺序执行，
--      不向 mohen_app_runtime 授予主对象表 DELETE，保持既有最小权限；
--   4) 持有标记（LegalHold/RetentionHold）只读给本人，只能由数据库治理角色登记/解除，Runtime 无写权限。
-- 应用范围：本地隔离库先验，生产受控迁移前须刷新备份还原演练。
-- 可重入：create table/index if not exists / create or replace function / drop policy/trigger if exists；结构断言不符即 STOP。

begin;

-- 0. 前置断言（依赖既有 Personal 基础表、授权函数与身份解析）
do $$
begin
  if to_regclass('personal.personal_saves') is null
     or to_regclass('personal.personal_collections') is null
     or to_regclass('personal.personal_action_notes') is null
     or to_regclass('personal.personal_tags') is null
     or to_regclass('personal.personal_data_grants') is null
     or to_regclass('personal.account_preferences') is null
     or to_regclass('personal.write_receipts') is null then
    raise exception 'STOP: Personal 基础表或 MOH-005 偏好表缺失';
  end if;
  if to_regprocedure('personal.revoke_personal_data_grant(uuid,text,bigint)') is null
     or to_regprocedure('identity.current_app_principal_id()') is null then
    raise exception 'STOP: Personal 授权撤回函数或身份解析函数缺失';
  end if;
  if to_regrole('mohen_app_runtime') is null then
    raise exception 'STOP: mohen_app_runtime 角色缺失';
  end if;
end $$;

-- 1. 导出请求 / 临时包 / 下载凭据（PD-02）
create table if not exists personal.data_export_requests (
  export_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  status text not null check (status in ('READY','REVOKED','EXPIRED','FAILED')),
  categories text[] not null,
  scope jsonb not null default '{}'::jsonb,
  manifest jsonb not null default '{}'::jsonb,
  exclusions jsonb not null default '[]'::jsonb,
  policy_version text not null,
  package_sha256 text,
  package_size_bytes bigint,
  package_bytes bytea,
  download_token_hash text,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  revocation_reason text,
  purged_at timestamptz,
  failure_reason text,
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint export_categories_nonempty check (array_length(categories, 1) >= 1),
  constraint export_row_version_positive check (row_version >= 1),
  constraint export_revoked_fields_check check (
    status <> 'REVOKED' or (revoked_at is not null and revocation_reason is not null)
  ),
  constraint export_ready_fields_check check (
    status <> 'READY' or (package_sha256 is not null and package_size_bytes is not null and download_token_hash is not null)
  )
);

comment on table personal.data_export_requests is
  'PER-022/PD-02 个人数据导出请求：仅本人可见；ZIP 临时副本存 package_bytes，到期/撤销即清空；下载凭据只存哈希；默认 7 天有效。';

create index if not exists data_export_requests_principal_idx
  on personal.data_export_requests (principal_id, created_at desc);
create index if not exists data_export_requests_principal_expiry_idx
  on personal.data_export_requests (principal_id, expires_at) where status = 'READY';
create unique index if not exists data_export_requests_export_principal_key
  on personal.data_export_requests (export_id, principal_id);

-- 2. 导出回执（仅追加）：生成/下载/拒绝/撤销/到期清理/生成失败/凭据签发
create table if not exists personal.data_export_receipts (
  receipt_id uuid primary key default gen_random_uuid(),
  export_id uuid not null references personal.data_export_requests(export_id) on delete restrict,
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  receipt_type text not null check (receipt_type in (
    'GENERATED','DOWNLOADED','DOWNLOAD_DENIED','REVOKED','EXPIRED_CLEANED','GENERATION_FAILED','CREDENTIAL_ISSUED'
  )),
  detail jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);

comment on table personal.data_export_receipts is
  'PER-022 导出回执（仅追加）。只记录最小操作审计（类型/哈希/大小/原因码），不复制导出包正文。';

create index if not exists data_export_receipts_export_idx
  on personal.data_export_receipts (export_id, occurred_at desc);
create index if not exists data_export_receipts_principal_idx
  on personal.data_export_receipts (principal_id, occurred_at desc);

-- 3. 删除请求 / 范围快照 / 结果与回执（PD-08）
create table if not exists personal.data_deletion_requests (
  deletion_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  scope text not null check (scope in ('ITEM','PERSONAL_SPACE')),
  target_type text,
  target_id uuid,
  status text not null check (status in ('COMPLETED','PARTIAL','BLOCKED','FAILED')),
  preview_digest text not null,
  confirmation_text text not null,
  preview_summary jsonb not null default '{}'::jsonb,
  result jsonb not null default '{}'::jsonb,
  row_version bigint not null default 1,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint deletion_scope_target_check check (
    (scope = 'ITEM' and target_type in ('SAVE','COLLECTION','ACTION_NOTE','TAG') and target_id is not null)
    or (scope = 'PERSONAL_SPACE' and target_type is null and target_id is null)
  ),
  constraint deletion_confirmation_check check (length(btrim(confirmation_text)) > 0),
  constraint deletion_row_version_positive check (row_version >= 1)
);

comment on table personal.data_deletion_requests is
  'PER-023/PD-08 个人数据删除请求：仅本人可见；记录范围/预览摘要/二次确认/结果（已删除、暂留、保留例外、待备份周期）。';

create index if not exists data_deletion_requests_principal_idx
  on personal.data_deletion_requests (principal_id, created_at desc);
create unique index if not exists data_deletion_requests_deletion_principal_key
  on personal.data_deletion_requests (deletion_id, principal_id);

create table if not exists personal.data_deletion_receipts (
  receipt_id uuid primary key default gen_random_uuid(),
  deletion_id uuid not null references personal.data_deletion_requests(deletion_id) on delete restrict,
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  receipt_type text not null check (receipt_type in ('COMPLETED','PARTIAL','BLOCKED','FAILED','RETRY')),
  detail jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);

comment on table personal.data_deletion_receipts is
  'PER-023 删除回执（仅追加）。如实区分完成/部分完成/保留阻断/失败/重试；不复制被删正文。';

create index if not exists data_deletion_receipts_deletion_idx
  on personal.data_deletion_receipts (deletion_id, occurred_at desc);

-- 4. LegalHold / RetentionHold 标记：本人只读；仅数据库治理角色登记/解除（Runtime 无写权限）
create table if not exists personal.data_hold_flags (
  hold_id uuid primary key default gen_random_uuid(),
  principal_id uuid not null references identity.principals(principal_id) on delete restrict,
  hold_type text not null check (hold_type in ('LEGAL_HOLD','RETENTION_HOLD')),
  scope text not null check (scope in ('ALL','SAVES','COLLECTIONS','ACTION_NOTES','TAGS','PREFERENCES','EXPORTS')),
  reason text not null check (length(btrim(reason)) > 0),
  authority_ref text not null check (length(btrim(authority_ref)) > 0),
  placed_by text not null check (length(btrim(placed_by)) > 0),
  placed_at timestamptz not null default now(),
  released_at timestamptz,
  released_by text,
  release_ref text,
  constraint hold_release_pair_check check (
    (released_at is null and released_by is null and release_ref is null)
    or (released_at is not null and released_by is not null and release_ref is not null)
  )
);

comment on table personal.data_hold_flags is
  'PER-023 保留例外标记（LegalHold/RetentionHold）。本人只读；由数据库治理角色登记/解除；活动持有阻断或暂留对应范围，不得静默跳过。';

create index if not exists data_hold_flags_active_idx
  on personal.data_hold_flags (principal_id, scope) where released_at is null;

-- 5. 受控用户级清理函数：以本人为唯一作用域，按依赖顺序不可逆清理 Personal 自有对象/关系/偏好。
--    Runtime 没有主对象 DELETE 权限；该函数只清理 identity.current_app_principal_id() 名下数据，
--    并再次校验保留持有（活动 hold 未列入跳过范围时直接拒绝 PERSONAL_HOLD_BLOCKED）。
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
     where h.scope in ('SAVES','COLLECTIONS','ACTION_NOTES','TAGS','PREFERENCES')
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

  select count(*) into v_count from personal.write_receipts w where w.principal_id = v_principal;
  return jsonb_build_object(
    'scope', 'PERSONAL_SPACE',
    'deleted', v_deleted,
    'skippedCategories', to_jsonb(v_skip)
  );
end $function$;

comment on function personal.execute_personal_data_deletion(text, text, uuid, text[]) is
  'PER-023 受控不可逆清理：仅清理当前 Principal 名下 Personal 自有对象/关系/偏好，按依赖顺序执行；活动保留持有未列入跳过范围时拒绝 PERSONAL_HOLD_BLOCKED。不触碰任何源业务对象。';

revoke all on function personal.execute_personal_data_deletion(text, text, uuid, text[]) from public;
revoke all on function personal.execute_personal_data_deletion(text, text, uuid, text[]) from anon, authenticated, service_role;
grant execute on function personal.execute_personal_data_deletion(text, text, uuid, text[]) to mohen_app_runtime;

-- 6. 回执仅追加触发器：禁止 UPDATE/DELETE/TRUNCATE
create or replace function personal.reject_data_rights_receipt_mutation()
returns trigger
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
begin
  raise exception 'APPEND_ONLY_AUDIT' using errcode = '42501';
end $function$;

drop trigger if exists data_export_receipts_append_only on personal.data_export_receipts;
create trigger data_export_receipts_append_only
  before update or delete on personal.data_export_receipts
  for each row execute function personal.reject_data_rights_receipt_mutation();

drop trigger if exists data_export_receipts_no_truncate on personal.data_export_receipts;
create trigger data_export_receipts_no_truncate
  before truncate on personal.data_export_receipts
  for each statement execute function personal.reject_data_rights_receipt_mutation();

drop trigger if exists data_deletion_receipts_append_only on personal.data_deletion_receipts;
create trigger data_deletion_receipts_append_only
  before update or delete on personal.data_deletion_receipts
  for each row execute function personal.reject_data_rights_receipt_mutation();

drop trigger if exists data_deletion_receipts_no_truncate on personal.data_deletion_receipts;
create trigger data_deletion_receipts_no_truncate
  before truncate on personal.data_deletion_receipts
  for each statement execute function personal.reject_data_rights_receipt_mutation();

-- 7. RLS 与权限：Runtime 只能访问本人行；请求表无 DELETE；回执仅 SELECT/INSERT；持有仅 SELECT
alter table personal.data_export_requests enable row level security;
alter table personal.data_export_receipts enable row level security;
alter table personal.data_deletion_requests enable row level security;
alter table personal.data_deletion_receipts enable row level security;
alter table personal.data_hold_flags enable row level security;

drop policy if exists data_export_requests_self_all on personal.data_export_requests;
create policy data_export_requests_self_all on personal.data_export_requests
  for all to mohen_app_runtime
  using (principal_id = identity.current_app_principal_id())
  with check (principal_id = identity.current_app_principal_id());

drop policy if exists data_export_receipts_self_all on personal.data_export_receipts;
create policy data_export_receipts_self_all on personal.data_export_receipts
  for all to mohen_app_runtime
  using (principal_id = identity.current_app_principal_id())
  with check (principal_id = identity.current_app_principal_id());

drop policy if exists data_deletion_requests_self_all on personal.data_deletion_requests;
create policy data_deletion_requests_self_all on personal.data_deletion_requests
  for all to mohen_app_runtime
  using (principal_id = identity.current_app_principal_id())
  with check (principal_id = identity.current_app_principal_id());

drop policy if exists data_deletion_receipts_self_all on personal.data_deletion_receipts;
create policy data_deletion_receipts_self_all on personal.data_deletion_receipts
  for all to mohen_app_runtime
  using (principal_id = identity.current_app_principal_id())
  with check (principal_id = identity.current_app_principal_id());

drop policy if exists data_hold_flags_self_read on personal.data_hold_flags;
create policy data_hold_flags_self_read on personal.data_hold_flags
  for select to mohen_app_runtime
  using (principal_id = identity.current_app_principal_id());

revoke all on table personal.data_export_requests from public;
revoke all on table personal.data_export_receipts from public;
revoke all on table personal.data_deletion_requests from public;
revoke all on table personal.data_deletion_receipts from public;
revoke all on table personal.data_hold_flags from public;

revoke all on table personal.data_export_requests from anon, authenticated, service_role;
revoke all on table personal.data_export_receipts from anon, authenticated, service_role;
revoke all on table personal.data_deletion_requests from anon, authenticated, service_role;
revoke all on table personal.data_deletion_receipts from anon, authenticated, service_role;
revoke all on table personal.data_hold_flags from anon, authenticated, service_role;

grant select, insert, update on table personal.data_export_requests to mohen_app_runtime;
grant select, insert on table personal.data_export_receipts to mohen_app_runtime;
grant select, insert, update on table personal.data_deletion_requests to mohen_app_runtime;
grant select, insert on table personal.data_deletion_receipts to mohen_app_runtime;
grant select on table personal.data_hold_flags to mohen_app_runtime;

-- 8. 后置断言
do $$
begin
  if not (select relrowsecurity from pg_class where oid = 'personal.data_export_requests'::regclass)
     or not (select relrowsecurity from pg_class where oid = 'personal.data_export_receipts'::regclass)
     or not (select relrowsecurity from pg_class where oid = 'personal.data_deletion_requests'::regclass)
     or not (select relrowsecurity from pg_class where oid = 'personal.data_deletion_receipts'::regclass)
     or not (select relrowsecurity from pg_class where oid = 'personal.data_hold_flags'::regclass) then
    raise exception 'STOP: 数据权利表未启用 RLS';
  end if;

  if has_table_privilege('mohen_app_runtime', 'personal.data_export_requests', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.data_deletion_requests', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.data_export_receipts', 'UPDATE')
     or has_table_privilege('mohen_app_runtime', 'personal.data_export_receipts', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.data_deletion_receipts', 'UPDATE')
     or has_table_privilege('mohen_app_runtime', 'personal.data_deletion_receipts', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.data_hold_flags', 'INSERT')
     or has_table_privilege('mohen_app_runtime', 'personal.data_hold_flags', 'UPDATE')
     or has_table_privilege('mohen_app_runtime', 'personal.data_hold_flags', 'DELETE') then
    raise exception 'STOP: Runtime 对导出/删除请求/回执/持有标记权限越界';
  end if;

  if has_table_privilege('mohen_app_runtime', 'personal.personal_saves', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.personal_collections', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.personal_action_notes', 'DELETE')
     or has_table_privilege('mohen_app_runtime', 'personal.personal_tags', 'DELETE') then
    raise exception 'STOP: 主对象不得授予 Runtime DELETE，用户级清理只经受控函数';
  end if;

  if has_table_privilege('anon', 'personal.data_export_requests', 'SELECT')
     or has_table_privilege('authenticated', 'personal.data_export_requests', 'SELECT')
     or has_table_privilege('service_role', 'personal.data_deletion_requests', 'SELECT') then
    raise exception 'STOP: anon/authenticated/service_role 不得直接读取数据权利表';
  end if;

  if not exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'personal' and p.proname = 'execute_personal_data_deletion' and p.prosecdef
  ) then
    raise exception 'STOP: execute_personal_data_deletion 必须以 SECURITY DEFINER 定义';
  end if;

  if not exists (
    select 1 from pg_trigger where tgname = 'data_export_receipts_append_only' and not tgisinternal
  ) or not exists (
    select 1 from pg_trigger where tgname = 'data_deletion_receipts_append_only' and not tgisinternal
  ) then
    raise exception 'STOP: 数据权利回执缺仅追加触发器';
  end if;

  if (select count(*) from pg_policies
       where schemaname = 'personal'
         and tablename in ('data_export_requests','data_export_receipts','data_deletion_requests',
                           'data_deletion_receipts','data_hold_flags')) < 5 then
    raise exception 'STOP: 数据权利表缺本人策略';
  end if;
end $$;

commit;
