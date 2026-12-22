-- 回滚 20261223121000_stc06_studio_function_execute_least_privilege.sql
--
-- 恢复 2026-12-23 生产实测的迁移前 ACL 状态：
--   · studio.apply_execution_control(text,jsonb)：撤销显式 app_runtime 授权并恢复 PUBLIC 默认 EXECUTE；
--   · studio.persist_private_director_plan(...)：恢复 PUBLIC 默认 EXECUTE；
--   · studio.persist_private_work_revision / studio.persist_private_submission_snapshot：
--     维持属主 + mohen_app_runtime（与迁移前一致，无需改动，显式重申以防他处撤销）；
--   · studio.private_work_rights_summary：维持仅属主（与迁移前一致）。
-- 注意：回滚会重新暴露 PUBLIC 默认 EXECUTE（宽泛执行），仅在需要撤销本迁移时执行，
-- 须经 Owner 授权，并确认调用方不依赖 PUBLIC 默认执行。

begin;

revoke all on function studio.apply_execution_control(text,jsonb) from mohen_app_runtime;
grant execute on function studio.apply_execution_control(text,jsonb) to public;
grant execute on function studio.persist_private_director_plan(uuid,uuid,text,uuid[],uuid[],uuid[],uuid[],jsonb,jsonb,jsonb) to public;
grant execute on function studio.persist_private_work_revision(uuid,uuid,integer,integer,uuid,text,text,jsonb,jsonb,jsonb,uuid) to mohen_app_runtime;
grant execute on function studio.persist_private_submission_snapshot(uuid,uuid,uuid,text) to mohen_app_runtime;

commit;
