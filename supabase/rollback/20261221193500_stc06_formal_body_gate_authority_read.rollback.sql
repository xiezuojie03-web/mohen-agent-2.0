-- 回滚 20261221193500_stc06_formal_body_gate_authority_read.sql
-- 删除为 mohen_gate_authority 补建的 SELECT 读取策略。
-- 注意：回滚会让 control.artifact_revision_for 对 director_plan / work_revision
-- 重新返回 NULL，Studio 作品投稿资格链再次在 409 qualification_unavailable 失败关闭。
-- 仅在本迁移需要撤销时执行，须经 Owner 授权。

begin;

drop policy if exists k3_artifact_read on public.director_plans;
drop policy if exists k3_artifact_read on publication.work_revisions;

commit;
