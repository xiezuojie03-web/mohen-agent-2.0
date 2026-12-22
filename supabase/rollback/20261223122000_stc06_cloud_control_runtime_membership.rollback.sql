-- 回滚 20261223122000_stc06_cloud_control_runtime_membership.sql
--
-- 撤销 postgres 对 mohen_cloud_control 的事务级 SET 资格（恢复迁移前的 set_option=false）。
-- 注意：回滚后 Web 运行时 `set local role mohen_cloud_control` 将再次被拒；
-- 仅在回退 Batch-02 Cloud Control 写入边界时按顺序执行（先本回滚，再 20261223121000、20261223120000）。

begin;

revoke set option for mohen_cloud_control from postgres;

commit;
