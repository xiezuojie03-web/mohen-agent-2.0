-- 20261210140000_retire_publication_test_mode.sql
--
-- Owner 裁决（2026-12-10，第二次）：系统开发期间一律按真实流程处理，
-- 不建设「模拟/体验发布」，因此 20261210130000 引入的体验发布层整体废止。
--
-- 废止范围：
--   · publication.published_pointers.test_mode 列与 partial index；
--   · 应用侧读取该列的查询常量、开关 MOHEN_ALLOW_TEST_PUBLICATIONS 与运营接口。
--
-- 废止后唯一判据回到「逐件当前资格」：指针 + 当前独立 G5（内容指纹绑定）+ 编辑裁决。
-- 资格随内容变化失效，内容重新签发后才恢复，不存在按日历失效、也不存在体验旁路。
--
-- 安全前提：本迁移只删除一个当日新增的布尔标记列，不触碰任何作品、修订、指针或资格行。
-- 终止性：DROP COLUMN IF EXISTS 可重复执行。

-- 删除前自证：该列不得被任何数据库函数引用（若被引用则本迁移报错并中止，交人工复核）。
do $$
declare
  ref_count integer;
begin
  select count(*) into ref_count
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname in ('public', 'publication', 'studio', 'control', 'read_model')
     and p.prosrc ilike '%test_mode%';
  if ref_count > 0 then
    raise exception 'test_mode is still referenced by % database function(s); retirement aborted', ref_count;
  end if;
end $$;

drop index if exists publication.published_pointers_test_mode_idx;

alter table publication.published_pointers
  drop column if exists test_mode;
