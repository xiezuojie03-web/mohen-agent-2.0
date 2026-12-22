-- 回滚 20261223123000_stc06_studio_runtime_policy_least_privilege.sql
--
-- 恢复 2026-12-23 生产实测的迁移前状态：
--   · app_runtime 在三张 Studio 表上的 ALL true 策略与 execution_control_events 原 SELECT 策略；
--   · execution_authority 的两条 ALL true 策略与表权限（execution_controls=arw，execution_control_events=ar）。
-- 注意：回滚会恢复宽泛 ALL true 策略与 execution_authority 写权限（仅在需要撤销本迁移时执行）。

begin;

drop policy if exists director_plans_app_runtime_owner on studio.director_plans;
drop policy if exists director_plans_app_runtime_rw on studio.director_plans;
create policy director_plans_app_runtime_rw on studio.director_plans
  for all to mohen_app_runtime using (true) with check (true);

drop policy if exists work_revisions_app_runtime_owner on studio.work_revisions;
drop policy if exists work_revisions_app_runtime_rw on studio.work_revisions;
create policy work_revisions_app_runtime_rw on studio.work_revisions
  for all to mohen_app_runtime using (true) with check (true);

drop policy if exists submission_snapshots_app_runtime_owner on studio.submission_snapshots;
drop policy if exists submission_snapshots_app_runtime_rw on studio.submission_snapshots;
create policy submission_snapshots_app_runtime_rw on studio.submission_snapshots
  for all to mohen_app_runtime using (true) with check (true);

drop policy if exists studio_execution_event_owner on studio.execution_control_events;
create policy studio_execution_event_owner on studio.execution_control_events
  for select to mohen_app_runtime
  using (exists (
    select 1 from studio.execution_controls c
     where c.delegation_id = execution_control_events.delegation_id));

drop policy if exists studio_execution_authority on studio.execution_controls;
drop policy if exists studio_execution_authority on studio.execution_controls;
create policy studio_execution_authority on studio.execution_controls
  for all to mohen_execution_authority using (true) with check (true);
drop policy if exists studio_execution_event_authority on studio.execution_control_events;
drop policy if exists studio_execution_event_authority on studio.execution_control_events;
create policy studio_execution_event_authority on studio.execution_control_events
  for all to mohen_execution_authority using (true) with check (true);

grant select, insert, update on table studio.execution_controls to mohen_execution_authority;
grant select, insert on table studio.execution_control_events to mohen_execution_authority;

commit;
