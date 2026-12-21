-- 20261221193500_stc06_formal_body_gate_authority_read.sql
--
-- STC-06 Wave-3 真实生产取证缺陷修复：正式正文表的 gate_authority 读取策略缺失。
--
-- 背景（生产只读核验 2026-12-21）：Studio 作品投稿（POST /api/works/:id/submit）
-- 进入资格链 ensureStudioWorkQualification → control.artifact_revision_for(...) 时得到
-- 空的 artifact_revision，链在 plan_artifact_revision_unavailable 处失败关闭，
-- 对外只呈现 409 qualification_unavailable。
--   生产实测：control.artifact_revision_for('director_plan', <plan>) IS NULL，
--             control.artifact_revision_for('work_revision', <draft revision>) IS NULL，
--             而同一函数的 source_version / material_evidence / world_projection 分支正常返回哈希。
--
-- 根因：该函数为 SECURITY DEFINER，owner 为 mohen_gate_authority（nobypassrls）。
-- 迁移 20261123130000 只授了 public.director_plans、publication.work_revisions 的
-- SELECT GRANT，却未建立对应 RLS 读取策略：
--   · public.director_plans 自 202610280930 起启用 RLS 且无任何策略 → 非 owner 角色 0 行；
--   · publication.work_revisions 仅有 status='published' 的公开策略 → 草稿修订 0 行。
-- RLS 下 SELECT 0 行不报错，函数因此静默返回 NULL，整条 Studio 投稿资格链被阻断。
--
-- 修复：只补 SELECT 读取策略（与 202611010900_k3_independent_gate_authority.sql 的
-- k3_artifact_read 同形），与既有 GRANT 对齐；不开放写入、不改变表数据、不扩大其他角色可见性。
-- 幂等：先 drop policy if exists 再建。
--

begin;

drop policy if exists k3_artifact_read on public.director_plans;
create policy k3_artifact_read on public.director_plans
  for select to mohen_gate_authority using (true);

drop policy if exists k3_artifact_read on publication.work_revisions;
create policy k3_artifact_read on publication.work_revisions
  for select to mohen_gate_authority using (true);

commit;
