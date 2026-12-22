-- 20261223122000_stc06_cloud_control_runtime_membership.sql
--
-- STC-06 Batch-02 / WP-G7-05：mohen_cloud_control 运行时事务级 SET 成员资格。
--
-- 生产实测（2026-12-23）：Web 服务端连接角色 postgres 非超级用户（rolsuper=false）；
-- CREATE ROLE mohen_cloud_control 后仅获得 ADMIN 成员行（set_option=false），
-- 以 `set local role mohen_cloud_control` 执行受控写入被拒（42501 permission denied to set role）。
-- 既有 mohen_app_runtime 模式为 postgres → 角色 的成员行 inherit_option=false, set_option=true。
--
-- 本迁移仅补 SET 选项（不授予 INHERIT/ADMIN；不改变 mohen_cloud_control 自身 NOLOGIN/NOBYPASSRLS
-- 与列级权限/RLS 边界），使 Web 运行时可在独立事务中 SET LOCAL ROLE 后执行受控写入。
-- 回滚：supabase/rollback/20261223122000_stc06_cloud_control_runtime_membership.rollback.sql

begin;

grant mohen_cloud_control to postgres with admin false, inherit false, set true;

do $$
begin
  if not exists (
    select 1 from pg_auth_members m
     where m.roleid = 'mohen_cloud_control'::regrole
       and m.member = 'postgres'::regrole
       and m.set_option
       and not m.inherit_option
  ) then
    raise exception 'STC06_CLOUD_CONTROL_RUNTIME_SET_MEMBERSHIP_MISSING';
  end if;
  if exists (
    select 1 from pg_auth_members m
     where m.roleid = 'mohen_cloud_control'::regrole
       and m.member = 'postgres'::regrole
       and m.inherit_option
  ) then
    raise exception 'STC06_CLOUD_CONTROL_RUNTIME_INHERIT_PRESENT';
  end if;
  if not pg_has_role('postgres', 'mohen_cloud_control', 'SET') then
    raise exception 'STC06_CLOUD_CONTROL_RUNTIME_SET_DENIED';
  end if;
end $$;

commit;
