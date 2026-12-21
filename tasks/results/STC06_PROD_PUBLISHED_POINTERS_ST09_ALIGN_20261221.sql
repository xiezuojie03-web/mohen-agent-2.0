-- STC-06 波次4｜生产 publication.published_pointers 与迁移 20261114190000 定点对齐
--
-- 问题（生产只读+回滚事务实测）：
--   publication.publish_exact_revision 以 studio 行写入 published_pointers
--   (revision_id=null, studio_revision_id=<rev>, publication_id=<pub>, source_schema='studio')，
--   但生产表仍残留：
--     · revision_id NOT NULL                → 23502 null value in column "revision_id"
--     · published_pointers_work_id_fkey     → 指向 legacy publication.works
--     · 缺 published_pointers_source_schema_check / published_pointers_target_exclusive
--     · 缺 published_pointers_target_guard 触发器
--     · source_schema 可空且 6 条 legacy 行仍为 NULL（迁移原意为 NOT NULL DEFAULT 'publication'）
--   结果：任何 studio 精确修订发布均失败（HTTP 映射为 publish_unavailable）。
--
-- 依据：supabase/migrations/20261114190000_mab_m5_st09_editorial_publish_withdraw.sql §5
--       的原始定义；本文件只把生产实例缺失的部分补齐，不新增语义、不改函数/权限/RLS。
-- 边界：
--   - 6 条 legacy 指针只把 NULL source_schema 回填为 'publication'（语义不变，仍指向
--     legacy publication.work_revisions）。
--   - 不修改 publication.work_revisions / studio.work_revisions / 任何业务行。
--   - 幂等：约束/触发器存在时跳过，重复执行不报错。
--   - 同批另记生产未对齐项（不改）：editorial_decisions / publication_snapshots /
--     withdrawals / studio.submission_snapshots 的 RLS 未启用（迁移要求 enable），
--     以及三函数 ACL 仍允许 mohen_app_runtime 执行；属 G7/安全卫生项，另行处置。
--
-- 回滚：删除新建约束与触发器、恢复 source_schema 可空与 work_id 外键、恢复 revision_id NOT NULL
--       （见 progress Wave-4 记录的回滚 SQL；当前生产无 studio 行，回滚不丢数据）。
begin;

-- 1) source_schema：默认 'publication'，回填 legacy NULL，再置 NOT NULL（迁移原意）
alter table publication.published_pointers alter column source_schema set default 'publication';
update publication.published_pointers set source_schema = 'publication' where source_schema is null;
alter table publication.published_pointers alter column source_schema set not null;

-- 2) studio 行以 studio_revision_id 指向精确修订：revision_id 可空
alter table publication.published_pointers alter column revision_id drop not null;

-- 3) 去掉 legacy work_id -> publication.works 外键（改由目标校验触发器按链校验）
alter table publication.published_pointers drop constraint if exists published_pointers_work_id_fkey;

-- 4) 链别与目标互斥检查约束（与迁移逐字一致）
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'published_pointers_source_schema_check') then
    alter table publication.published_pointers
      add constraint published_pointers_source_schema_check
      check (source_schema in ('publication','studio'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'published_pointers_target_exclusive') then
    alter table publication.published_pointers
      add constraint published_pointers_target_exclusive check (
        (source_schema = 'publication' and revision_id is not null and studio_revision_id is null and publication_id is null)
        or (source_schema = 'studio' and studio_revision_id is not null and revision_id is null and publication_id is not null)
      );
  end if;
end $$;

-- 5) 目标校验触发器（与迁移逐字一致）
create or replace function publication.published_pointers_target_guard() returns trigger
language plpgsql security definer set search_path=publication,studio,pg_catalog as $$
begin
  if new.source_schema = 'publication' then
    if not exists (select 1 from publication.works w where w.work_id = new.work_id) then
      raise exception 'PUBLISHED_POINTER_WORK_NOT_FOUND';
    end if;
  else
    if not exists (select 1 from studio.work_revisions r
                    where r.revision_id = new.studio_revision_id and r.work_id = new.work_id) then
      raise exception 'PUBLISHED_POINTER_REVISION_MISMATCH';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists published_pointers_target_guard on publication.published_pointers;
create trigger published_pointers_target_guard
  before insert or update on publication.published_pointers
  for each row execute function publication.published_pointers_target_guard();

commit;
