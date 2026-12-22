-- 回滚 20261223120000_stc06_cloud_control_write_boundary.sql
--
-- 恢复 control.production_runs 在本迁移之前的 ACL/策略状态：
--   · 删除 cloud_control_read / cloud_control_claim_hold 两条策略；
--   · 若角色存在：撤销 mohen_cloud_control 的 schema USAGE 与表/列权限，并删除该角色；
--   · 原 relacl（postgres 属主全部 + mohen_gate_signer_m5_machine SELECT）与既有策略
--     （m5_machine_reviewer_read、producer_run_progress）不受本回滚影响，保持原样；
--   · RLS 保持启用（生产迁移前即为启用），不降级为关闭。
-- 幂等：角色不存在时重复执行不报错。
-- 注意：回滚后 Cloud Control 写入端口（createCloudControlPort）将因角色缺失而失败关闭；
-- 仅在本迁移需要撤销时执行，须经 Owner 授权。

begin;

drop policy if exists cloud_control_claim_hold on control.production_runs;
drop policy if exists cloud_control_read on control.production_runs;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'mohen_cloud_control') then
    execute 'revoke all on table control.production_runs from mohen_cloud_control';
    execute 'revoke usage on schema control from mohen_cloud_control';
    execute 'drop role mohen_cloud_control';
  end if;
end $$;

commit;
