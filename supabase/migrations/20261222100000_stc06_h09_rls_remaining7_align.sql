-- STC-06 2026-12-22｜H-09 剩余 7 张关闭 RLS 表逐表对齐（幂等可重放）
--
-- 对象（2026-12-22 生产只读核查：123 启用 / 7 关闭）：
--   control.artifact_content_columns、control.consumption_blocks、
--   publication.publication_schedules、studio.director_plans、
--   studio.execution_control_events、studio.execution_controls、studio.work_revisions
-- 依据：
--   20261109120000（artifact_content_columns）、202611020910（consumption_blocks）、
--   20261104013351（execution_controls/events）、20261114120000（director_plans）、
--   20261114150000（work_revisions）、20261114190000（editorial_operator 读取 work_revisions）、
--   202610291400（publication_schedules）。
-- 范围：
--   1) 启用 7 张表 RLS（5 张策略已存在但开关未开；2 张按迁移无策略 → 默认拒绝）；
--   2) 按迁移原文补齐/收紧表级授权（生产此前仅属主 postgres 持有授权）；
--   3) 为 20261114190000 已授予 SELECT 但遗漏策略的 mohen_editorial_operator
--      补同类只读策略（否则启用 RLS 会使其既有读取授权返回 0 行）。
-- 不改表结构、不改函数体、不改触发器、不改任何业务数据。
-- 属主与 SECURITY DEFINER 函数（postgres BYPASSRLS / consumption_blocks 属主 gate_authority）
-- 不受本次启用影响；非属主且非 BYPASSRLS 角色一律按策略/默认拒绝。

begin;

-- 1) 启用 RLS
alter table control.artifact_content_columns enable row level security;
alter table studio.director_plans enable row level security;
alter table studio.execution_controls enable row level security;
alter table studio.execution_control_events enable row level security;
alter table studio.work_revisions enable row level security;
alter table control.consumption_blocks enable row level security;
alter table publication.publication_schedules enable row level security;

-- 2) 表级授权对齐迁移原文
-- 2.1 control.artifact_content_columns（20261109120000）：仅 gate_authority 只读
revoke all on control.artifact_content_columns
  from public, anon, authenticated, service_role, mohen_producer, mohen_gate_signer, mohen_app_runtime;
grant select on control.artifact_content_columns to mohen_gate_authority;

-- 2.2 studio.director_plans（20261114120000）
revoke all on studio.director_plans
  from public, anon, authenticated, service_role, mohen_producer, mohen_gate_signer;
grant select, insert, update, delete on studio.director_plans to mohen_app_runtime;
grant select on studio.director_plans to mohen_gate_authority;

-- 2.3 studio.execution_controls / studio.execution_control_events（20261104013351）
revoke all on studio.execution_controls, studio.execution_control_events
  from public, anon, authenticated, service_role, mohen_producer, mohen_gate_signer, mohen_app_runtime;
grant select, insert, update on studio.execution_controls to mohen_execution_authority;
grant select, insert on studio.execution_control_events to mohen_execution_authority;
grant select on studio.execution_controls, studio.execution_control_events to mohen_app_runtime;

-- 2.4 studio.work_revisions（20261114150000 + 20261114190000）
revoke all on studio.work_revisions
  from public, anon, authenticated, service_role, mohen_producer, mohen_gate_signer;
grant select, insert, update, delete on studio.work_revisions to mohen_app_runtime;
grant select on studio.work_revisions to mohen_gate_authority;
grant select on studio.work_revisions to mohen_editorial_operator;

-- 2.5 control.consumption_blocks（202611020910）：仅属主 gate_authority（SECURITY DEFINER 函数）访问
revoke all on control.consumption_blocks
  from public, anon, authenticated, service_role, mohen_app_runtime, mohen_producer, mohen_gate_signer;

-- 2.6 publication.publication_schedules（202610291400）：仅应用属主连接访问
revoke all on publication.publication_schedules
  from public, anon, authenticated, service_role, mohen_app_runtime, mohen_producer,
       mohen_gate_signer, mohen_execution_authority, mohen_gate_authority, mohen_editorial_operator;

-- 3) 补齐 editorial_operator 对 studio.work_revisions 的只读策略（对齐 20261114190000 的 SELECT 授权）
drop policy if exists work_revisions_editorial_operator_read on studio.work_revisions;
create policy work_revisions_editorial_operator_read on studio.work_revisions
  for select to mohen_editorial_operator using (true);

-- 4) control.consumption_blocks 与 publication.publication_schedules 无允许性策略，
--    RLS 启用后对非属主、非 BYPASSRLS 角色即默认拒绝（不新增宽泛策略）。

commit;
