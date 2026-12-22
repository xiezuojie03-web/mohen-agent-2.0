-- 20261223123000_stc06_studio_runtime_policy_least_privilege.sql
--
-- STC-06 Batch-02 / WP-G7-03（G7-03-B、G7-03-C）：Studio 运行时表策略与 execution_authority 最小权限。
--
-- 生产只读实测（2026-12-23）：
--   · 五张 Studio 表 RLS 已启用（relforcerowsecurity=false），Owner=postgres；
--   · director_plans / work_revisions / submission_snapshots 上 mohen_app_runtime 的 ALL 策略
--     USING(true)/WITH CHECK(true) 仍为宽泛无范围策略，且 app_runtime 持有对应表权限
--     （director_plans/work_revisions=arwd，submission_snapshots=ar），可跨 Project/Owner 访问；
--   · execution_control_events 上 app_runtime SELECT 仅检查 delegation 存在，不绑定 Project Owner；
--   · execution_controls / execution_control_events 上 mohen_execution_authority 为 ALL true 策略，
--     并直接持有 arw / ar 表权限；生产实测该角色无任何登录角色成员且 postgres 对其无 SET 资格
--     （pg_has_role('postgres','mohen_execution_authority','SET')=false），当前无调用面；
--     受控写入实际经 studio.apply_execution_control（SECURITY DEFINER，属主 postgres）执行。
--
-- 整改（依据 G7-03-B「替换宽泛 true 表达式；USING 与 WITH CHECK 均覆盖 Project/Owner/对象归属」、
-- G7-03-C「机器执行角色只可在专属受控动作范围读写，不得凭角色名授权」，并保留业务读写路径）：
--   1) director_plans / work_revisions / submission_snapshots：app_runtime 策略改为
--      「Project 为 ACTIVE 且 owner_user_id = control.current_app_user_id()」的 Owner 范围；
--   2) execution_control_events：app_runtime SELECT 改为同一 Owner/ACTIVE Project 范围；
--   3) execution_controls / execution_control_events：撤销 mohen_execution_authority 的 ALL true 策略
--      与直接表权限（SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER）；
--   4) 不改表数据、不改 RLS/FORCE 开关、不撤 app_runtime/门与编辑角色的既有只读业务权限。
--
-- 回滚：supabase/rollback/20261223123000_stc06_studio_runtime_policy_least_privilege.rollback.sql
-- （恢复原 ALL true 策略与 execution_authority 原表权限 arw/ar）。

begin;

-- 1) director_plans：Owner/ACTIVE Project 范围
drop policy if exists director_plans_app_runtime_rw on studio.director_plans;
drop policy if exists director_plans_app_runtime_owner on studio.director_plans;
create policy director_plans_app_runtime_owner on studio.director_plans
  for all to mohen_app_runtime
  using (exists (
    select 1 from studio.projects p
     where p.project_id = director_plans.project_id
       and p.owner_user_id = (select control.current_app_user_id())
       and p.lifecycle_status = 'ACTIVE'))
  with check (exists (
    select 1 from studio.projects p
     where p.project_id = director_plans.project_id
       and p.owner_user_id = (select control.current_app_user_id())
       and p.lifecycle_status = 'ACTIVE'));

-- 2) work_revisions：Owner/ACTIVE Project 范围
drop policy if exists work_revisions_app_runtime_rw on studio.work_revisions;
drop policy if exists work_revisions_app_runtime_owner on studio.work_revisions;
create policy work_revisions_app_runtime_owner on studio.work_revisions
  for all to mohen_app_runtime
  using (exists (
    select 1 from studio.projects p
     where p.project_id = work_revisions.project_id
       and p.owner_user_id = (select control.current_app_user_id())
       and p.lifecycle_status = 'ACTIVE'))
  with check (exists (
    select 1 from studio.projects p
     where p.project_id = work_revisions.project_id
       and p.owner_user_id = (select control.current_app_user_id())
       and p.lifecycle_status = 'ACTIVE'));

-- 3) submission_snapshots：Owner/ACTIVE Project 范围
drop policy if exists submission_snapshots_app_runtime_rw on studio.submission_snapshots;
drop policy if exists submission_snapshots_app_runtime_owner on studio.submission_snapshots;
create policy submission_snapshots_app_runtime_owner on studio.submission_snapshots
  for all to mohen_app_runtime
  using (exists (
    select 1 from studio.projects p
     where p.project_id = submission_snapshots.project_id
       and p.owner_user_id = (select control.current_app_user_id())
       and p.lifecycle_status = 'ACTIVE'))
  with check (exists (
    select 1 from studio.projects p
     where p.project_id = submission_snapshots.project_id
       and p.owner_user_id = (select control.current_app_user_id())
       and p.lifecycle_status = 'ACTIVE'));

-- 4) execution_control_events：app_runtime SELECT 绑定 delegation → Project Owner/ACTIVE
drop policy if exists studio_execution_event_owner on studio.execution_control_events;
create policy studio_execution_event_owner on studio.execution_control_events
  for select to mohen_app_runtime
  using (exists (
    select 1 from studio.delegations d
      join studio.projects p on p.project_id = d.project_id
     where d.delegation_id = execution_control_events.delegation_id
       and p.owner_user_id = (select control.current_app_user_id())
       and p.lifecycle_status = 'ACTIVE'));

-- 5) execution_authority：撤销宽泛 ALL true 策略与直接表权限（受控写入只经 apply_execution_control）
drop policy if exists studio_execution_authority on studio.execution_controls;
drop policy if exists studio_execution_event_authority on studio.execution_control_events;
revoke all on table studio.execution_controls from mohen_execution_authority;
revoke all on table studio.execution_control_events from mohen_execution_authority;

-- 6) 后置自检断言（失败即整事务回滚）
do $$
declare
  tbl text;
  n integer;
begin
  -- 五表 RLS 均启用且不 FORCE
  select count(*) into n
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'studio'
     and c.relname in ('director_plans','work_revisions','submission_snapshots','execution_controls','execution_control_events')
     and c.relrowsecurity and not c.relforcerowsecurity;
  if n <> 5 then raise exception 'STC06_STUDIO_RLS_STATE_UNEXPECTED %', n; end if;

  -- 宽泛 ALL true 策略已移除
  if exists (
    select 1 from pg_policies
     where schemaname = 'studio'
       and tablename in ('director_plans','work_revisions','submission_snapshots')
       and 'mohen_app_runtime'::name = any(roles)
       and coalesce(qual,'') = 'true'
  ) then
    raise exception 'STC06_STUDIO_RUNTIME_POLICY_STILL_WIDE';
  end if;

  -- Owner/ACTIVE Project 范围策略存在且表达式含当前主体与 Owner
  select count(*) into n
    from pg_policies
   where schemaname = 'studio'
     and policyname in ('director_plans_app_runtime_owner','work_revisions_app_runtime_owner','submission_snapshots_app_runtime_owner')
     and 'mohen_app_runtime'::name = any(roles)
     and cmd = 'ALL'
     and qual like '%current_app_user_id%' and qual like '%owner_user_id%' and qual like '%ACTIVE%'
     and with_check like '%current_app_user_id%' and with_check like '%owner_user_id%' and with_check like '%ACTIVE%';
  if n <> 3 then raise exception 'STC06_STUDIO_RUNTIME_OWNER_POLICY_MISSING %', n; end if;

  if not exists (
    select 1 from pg_policies
     where schemaname = 'studio' and tablename = 'execution_control_events'
       and policyname = 'studio_execution_event_owner'
       and 'mohen_app_runtime'::name = any(roles) and cmd = 'SELECT'
       and qual like '%current_app_user_id%' and qual like '%owner_user_id%'
  ) then
    raise exception 'STC06_STUDIO_EVENT_OWNER_POLICY_MISSING';
  end if;

  -- execution_authority 无策略且无表权限
  if exists (
    select 1 from pg_policies
     where schemaname = 'studio'
       and tablename in ('execution_controls','execution_control_events')
       and 'mohen_execution_authority'::name = any(roles)
  ) then
    raise exception 'STC06_EXECUTION_AUTHORITY_POLICY_REMAINS';
  end if;

  foreach tbl in array array['execution_controls','execution_control_events'] loop
    if has_table_privilege('mohen_execution_authority', 'studio.' || tbl, 'SELECT')
       or has_table_privilege('mohen_execution_authority', 'studio.' || tbl, 'INSERT')
       or has_table_privilege('mohen_execution_authority', 'studio.' || tbl, 'UPDATE')
       or has_table_privilege('mohen_execution_authority', 'studio.' || tbl, 'DELETE') then
      raise exception 'STC06_EXECUTION_AUTHORITY_TABLE_PRIVILEGE_REMAINS %', tbl;
    end if;
  end loop;

  -- app_runtime 既有业务表权限未被误撤
  if not has_table_privilege('mohen_app_runtime', 'studio.work_revisions', 'SELECT')
     or not has_table_privilege('mohen_app_runtime', 'studio.execution_control_events', 'SELECT')
     or not has_table_privilege('mohen_app_runtime', 'studio.projects', 'SELECT')
     or not has_schema_privilege('mohen_app_runtime', 'studio', 'USAGE') then
    raise exception 'STC06_STUDIO_APP_RUNTIME_BASELINE_REVOKED';
  end if;
  if not has_table_privilege('mohen_gate_authority', 'studio.work_revisions', 'SELECT')
     or not has_table_privilege('mohen_editorial_operator', 'studio.work_revisions', 'SELECT') then
    raise exception 'STC06_STUDIO_READ_ROLE_BASELINE_REVOKED';
  end if;
end $$;

commit;
