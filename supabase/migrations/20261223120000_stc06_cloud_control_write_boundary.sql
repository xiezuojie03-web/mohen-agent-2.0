-- 20261223120000_stc06_cloud_control_write_boundary.sql
--
-- STC-06 Batch-02 / WP-G7-05 / DLG-007：Cloud Control 最小写入边界（幂等可重放）。
--
-- 依据：
--   · B3 §13.5 / §13.6.1 / §13.8（V1.68 Cloud Control 独立身份、control.production_runs
--     最小 claim/hold/read 权限、Production/Worker/Gate 身份隔离与只读 DATABASE_URL 边界）；
--   · WP-G7-05 验收：隔离验证只读通道拒写，专用身份只能执行允许的状态转换，重复认领无二次执行；
--   · WP-G7-05 ADAPT 1/2/3：父 Cloud Executor 控制面不得复用 Web 通用 queryRows/DATABASE_URL；
--     控制面仅能 claim 一条已预登记 RUNNING 且 input_digest/scope/intent/generation 完全匹配、
--     尚未 claim 的 run；hold 只能把同一 run 从 RUNNING 落为 HOLD；readTerminal 只读。
--
-- 对象与变化：
--   1) 新建无登录职责角色 mohen_cloud_control（NOSUPERUSER / NOBYPASSRLS / NOCREATEDB /
--      NOCREATEROLE / NOINHERIT）；
--   2) control.production_runs 保持 RLS 启用（不启用 FORCE：属主 postgres 为受控函数与
--      受控运维路径保留原有能力，且本迁移不改变属主）；
--   3) 仅授予 control schema USAGE 与 control.production_runs 的列级最小权限：
--      SELECT(run_id, research_intent, scope, status, current_stage, finished_at, metadata,
--      architecture_generation) + UPDATE(status, current_stage, finished_at, metadata)；
--      不授予 INSERT / DELETE / TRUNCATE，不授予其它列；
--   4) 面向 mohen_cloud_control 新增两条 RLS 策略：
--        cloud_control_read        FOR SELECT USING (true)            —— 供 readTerminal 按 run_id 只读终态；
--        cloud_control_claim_hold  FOR UPDATE USING (status='RUNNING')
--                                  WITH CHECK (status IN ('RUNNING','HOLD'))
--        —— 只允许 RUNNING 行发生状态转换，且新状态只能是 RUNNING（认领，仅写 metadata.claimed_at）
--           或 HOLD（终态落 HOLD，写 m5_terminal/executor_diagnostic）；
--   5) 撤回 public / anon / authenticated / service_role 及非属主职责角色在
--      control.production_runs 上的任何表级权限（生产现状仅属主 postgres 与
--      mohen_gate_signer_m5_machine 有 SELECT，本迁移不触碰后者，也不改变 postgres 属主权限）；
--   6) 尾部自检断言角色属性、USAGE、列级权限、RLS 策略与既有 GateSigner 只读不被破坏。
--
-- 不改表结构、不改列/约束、不改函数、不改任何业务数据（不触碰 68 条历史 RUNNING 记录）。
-- 回滚：supabase/rollback/20261223120000_stc06_cloud_control_write_boundary.rollback.sql

begin;

-- 1) 专用无登录职责角色（幂等）
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'mohen_cloud_control') then
    create role mohen_cloud_control nologin nosuperuser nobypassrls nocreatedb nocreaterole noinherit;
  end if;
end $$;

-- 2) 保持 RLS 启用（不启用 FORCE，保持属主 postgres 能力）
alter table control.production_runs enable row level security;

-- 3) 清理非属主职责角色/public 的表级权限（不触碰 mohen_gate_signer_m5_machine 既有只读）
revoke all on table control.production_runs
  from public, anon, authenticated, service_role,
       mohen_app_runtime, mohen_producer, mohen_private_worker,
       mohen_gate_signer, mohen_gate_authority, mohen_editorial_operator,
       mohen_execution_authority, mohen_cloud_control;

-- 4) Cloud Control 最小权限：schema USAGE + 列级 SELECT / UPDATE
grant usage on schema control to mohen_cloud_control;

grant select (run_id, research_intent, scope, status, current_stage, finished_at, metadata, architecture_generation)
  on control.production_runs to mohen_cloud_control;

grant update (status, current_stage, finished_at, metadata)
  on control.production_runs to mohen_cloud_control;

-- 5) RLS 策略：仅允许 RUNNING 行的认领与 HOLD 终态转换
drop policy if exists cloud_control_read on control.production_runs;
create policy cloud_control_read on control.production_runs
  for select to mohen_cloud_control
  using (true);

drop policy if exists cloud_control_claim_hold on control.production_runs;
create policy cloud_control_claim_hold on control.production_runs
  for update to mohen_cloud_control
  using (status = 'RUNNING')
  with check (status in ('RUNNING', 'HOLD'));

-- 6) 后置自检断言（失败即整事务回滚）
do $$
declare
  r record;
begin
  select rolcanlogin, rolsuper, rolbypassrls, rolcreatedb, rolcreaterole
    into r from pg_roles where rolname = 'mohen_cloud_control';
  if not found then raise exception 'STC06_CLOUD_CONTROL_ROLE_MISSING'; end if;
  if r.rolcanlogin or r.rolsuper or r.rolbypassrls or r.rolcreatedb or r.rolcreaterole then
    raise exception 'STC06_CLOUD_CONTROL_ROLE_UNSAFE %', r;
  end if;

  if not has_schema_privilege('mohen_cloud_control', 'control', 'USAGE') then
    raise exception 'STC06_CLOUD_CONTROL_SCHEMA_USAGE_MISSING';
  end if;

  -- 列级 UPDATE：仅允许四列
  if not has_column_privilege('mohen_cloud_control', 'control.production_runs', 'status', 'UPDATE')
     or not has_column_privilege('mohen_cloud_control', 'control.production_runs', 'current_stage', 'UPDATE')
     or not has_column_privilege('mohen_cloud_control', 'control.production_runs', 'finished_at', 'UPDATE')
     or not has_column_privilege('mohen_cloud_control', 'control.production_runs', 'metadata', 'UPDATE') then
    raise exception 'STC06_CLOUD_CONTROL_UPDATE_COLUMNS_MISSING';
  end if;
  if has_column_privilege('mohen_cloud_control', 'control.production_runs', 'run_id', 'UPDATE')
     or has_column_privilege('mohen_cloud_control', 'control.production_runs', 'research_intent', 'UPDATE')
     or has_column_privilege('mohen_cloud_control', 'control.production_runs', 'scope', 'UPDATE')
     or has_column_privilege('mohen_cloud_control', 'control.production_runs', 'execution_mode', 'UPDATE')
     or has_column_privilege('mohen_cloud_control', 'control.production_runs', 'started_at', 'UPDATE')
     or has_column_privilege('mohen_cloud_control', 'control.production_runs', 'architecture_generation', 'UPDATE') then
    raise exception 'STC06_CLOUD_CONTROL_UPDATE_COLUMNS_TOO_BROAD';
  end if;

  -- 列级 SELECT：仅允许只读终态所需列
  if not has_column_privilege('mohen_cloud_control', 'control.production_runs', 'run_id', 'SELECT')
     or not has_column_privilege('mohen_cloud_control', 'control.production_runs', 'status', 'SELECT')
     or not has_column_privilege('mohen_cloud_control', 'control.production_runs', 'metadata', 'SELECT') then
    raise exception 'STC06_CLOUD_CONTROL_SELECT_COLUMNS_MISSING';
  end if;
  if has_column_privilege('mohen_cloud_control', 'control.production_runs', 'execution_mode', 'SELECT')
     or has_column_privilege('mohen_cloud_control', 'control.production_runs', 'started_at', 'SELECT') then
    raise exception 'STC06_CLOUD_CONTROL_SELECT_COLUMNS_TOO_BROAD';
  end if;

  -- 无 INSERT / DELETE / TRUNCATE
  if has_table_privilege('mohen_cloud_control', 'control.production_runs', 'INSERT')
     or has_table_privilege('mohen_cloud_control', 'control.production_runs', 'DELETE')
     or has_table_privilege('mohen_cloud_control', 'control.production_runs', 'TRUNCATE') then
    raise exception 'STC06_CLOUD_CONTROL_TABLE_PRIVILEGE_TOO_BROAD';
  end if;

  -- 匿名/浏览器身份零权限
  if has_schema_privilege('anon', 'control', 'USAGE')
     or has_schema_privilege('authenticated', 'control', 'USAGE')
     or has_schema_privilege('service_role', 'control', 'USAGE')
     or has_table_privilege('anon', 'control.production_runs', 'SELECT')
     or has_table_privilege('authenticated', 'control.production_runs', 'SELECT') then
    raise exception 'STC06_CLOUD_CONTROL_ANON_PRIVILEGE_PRESENT';
  end if;

  -- RLS 启用、策略存在
  if not (select relrowsecurity from pg_class where oid = 'control.production_runs'::regclass) then
    raise exception 'STC06_CLOUD_CONTROL_RLS_DISABLED';
  end if;
  if (select count(*) from pg_policies
       where schemaname = 'control' and tablename = 'production_runs'
         and policyname in ('cloud_control_read', 'cloud_control_claim_hold')
         and 'mohen_cloud_control' = any(roles)) <> 2 then
    raise exception 'STC06_CLOUD_CONTROL_POLICY_MISSING';
  end if;

  -- 既有 GateSigner 权限边界不被本迁移扩大（生产既有 SELECT 只读保留；
  -- 不同环境基线可能未授该 SELECT，本迁移只断言未新增 UPDATE/INSERT/DELETE）
  if has_table_privilege('mohen_gate_signer_m5_machine', 'control.production_runs', 'UPDATE')
     or has_table_privilege('mohen_gate_signer_m5_machine', 'control.production_runs', 'INSERT')
     or has_table_privilege('mohen_gate_signer_m5_machine', 'control.production_runs', 'DELETE') then
    raise exception 'STC06_CLOUD_CONTROL_GATE_SIGNER_BOUNDARY_CHANGED';
  end if;
end $$;

commit;
