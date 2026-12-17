-- 20261210150000_grant_gate_authority_studio_work_revision_read.sql
--
-- 缺陷修复（2026-12-10，生产只读核验发现）：
-- control.artifact_revision_for('work_revision', …) 的设计要求读取 studio.work_revisions
-- （正式封套 formal_revision_id → 正文权威 publication.work_revisions）。但该函数以
-- mohen_gate_authority 身份执行（SECURITY DEFINER），而该角色在生产上
--   · 缺 studio schema 的 USAGE；
--   · 缺 studio.work_revisions 的 SELECT。
-- 于是该函数对任何 work_revision 对象一律抛 `permission denied for schema studio`，
-- 连带 control.current_qualification_is_valid(<work_revision G5>) 抛错而不是返回真假。
-- 后果：作品修订类资格（Studio 正式作品）在生产上永远无法被判为「当前有效」，
-- 与日历无关、与内容无关——这正是作品长期不可观看的结构性原因之一。
--
-- 最小授权：只补该角色执行其既有职责所必需的两项读权限，不扩大任何登录用户的可见范围
-- （mohen_gate_authority 不是登录角色，仅作函数属主与 SET ROLE 目标），不修改任何数据、
-- 不改变 RLS 策略、不触碰 RLS 启用状态。
--
-- 终止性：grant 可重复执行。
--
-- 环境差异守卫（2026-12-11 补）：正文权威归位迁移（20261123120000）之后，隔离合成链
-- 不再创建 studio.work_revisions（正文统一走 publication.work_revisions）；生产库仍保留该表
-- （只读核验：to_regclass('studio.work_revisions') 非空，studio schema 的 USAGE 已授予）。
-- 因此本迁移改为按对象存在性授权：该表在就补该条读权，不在就跳过，不报错、不猜测。
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'mohen_gate_authority') then
    if exists (select 1 from pg_namespace where nspname = 'studio') then
      execute 'grant usage on schema studio to mohen_gate_authority';
    end if;
    if to_regclass('studio.work_revisions') is not null then
      execute 'grant select on studio.work_revisions to mohen_gate_authority';
    end if;
  end if;
end $$;
