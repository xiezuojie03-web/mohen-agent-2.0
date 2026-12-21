-- STC-06 波次4（Batch-09/16）生产对齐：ST08/ST09 RLS 与 ACL 偏差修复
-- 依据：supabase/migrations/20261114150000_mab_m5_st07_work_revision.sql、
--       20261114180000_mab_m5_st08_submission_snapshot.sql、
--       20261114190000_mab_m5_st09_editorial_publish_withdraw.sql。
-- 背景：生产已存在四张表的两条 SELECT 策略与五个 SECURITY DEFINER 函数，但
--   (a) 四张表 relrowsecurity=false（策略未生效）；
--   (b) 表权限仅 postgres 持有，缺 mohen_app_runtime / mohen_editorial_operator / mohen_gate_authority 授权；
--   (c) 五个函数 proacl 为默认值（PUBLIC/anon/authenticated 可 EXECUTE），未按迁移原文收回并仅授予指定角色。
-- 范围：仅启用 RLS、收回/授予表与函数权限；不改表结构、函数体、触发器或任何数据；幂等可重放。
-- 说明：生产应用以 postgres（表/函数属主，BYPASSRLS）连接，本次对齐不改变其既有调用路径。
begin;

-- 1) 四张表启用 RLS（策略已存在，启用后生效）
alter table publication.editorial_decisions enable row level security;
alter table publication.publication_snapshots enable row level security;
alter table publication.withdrawals enable row level security;
alter table studio.submission_snapshots enable row level security;

-- 2) 表权限对齐 ST08/ST09
revoke all on publication.editorial_decisions
  from public, anon, authenticated, service_role, mohen_producer, mohen_gate_signer;
grant select on publication.editorial_decisions to mohen_app_runtime, mohen_editorial_operator;

revoke all on publication.publication_snapshots
  from public, anon, authenticated, service_role, mohen_producer, mohen_gate_signer;
grant select on publication.publication_snapshots to mohen_app_runtime, mohen_editorial_operator;

revoke all on publication.withdrawals
  from public, anon, authenticated, service_role, mohen_producer, mohen_gate_signer;
grant select on publication.withdrawals to mohen_app_runtime, mohen_editorial_operator;

revoke all on studio.submission_snapshots
  from public, anon, authenticated, service_role, mohen_producer, mohen_gate_signer;
grant select, insert on studio.submission_snapshots to mohen_app_runtime;
grant select on studio.submission_snapshots to mohen_gate_authority;

-- 3) 函数 ACL 对齐（收回 PUBLIC 默认 EXECUTE，按迁移原文授予）
revoke all on function publication.decide_editorial(uuid,uuid,uuid,text,text,text,text)
  from public, anon, authenticated, service_role, mohen_producer, mohen_gate_signer, mohen_app_runtime;
revoke all on function publication.publish_exact_revision(uuid,uuid,uuid,text,text)
  from public, anon, authenticated, service_role, mohen_producer, mohen_gate_signer, mohen_app_runtime;
revoke all on function publication.withdraw_publication(uuid,uuid,uuid,text,text,text)
  from public, anon, authenticated, service_role, mohen_producer, mohen_gate_signer, mohen_app_runtime;
revoke all on function studio.private_work_rights_summary(uuid,uuid,text[])
  from public, anon, authenticated, service_role;
revoke all on function studio.persist_private_submission_snapshot(uuid,uuid,uuid,text)
  from public, anon, authenticated, service_role, mohen_producer, mohen_gate_signer;
revoke all on function studio.persist_private_work_revision(
  uuid,uuid,integer,integer,uuid,text,text,jsonb,jsonb,jsonb,uuid)
  from public, anon, authenticated, service_role, mohen_producer, mohen_gate_signer;

grant execute on function publication.decide_editorial(uuid,uuid,uuid,text,text,text,text)
  to mohen_editorial_operator;
grant execute on function publication.publish_exact_revision(uuid,uuid,uuid,text,text)
  to mohen_editorial_operator;
grant execute on function publication.withdraw_publication(uuid,uuid,uuid,text,text,text)
  to mohen_editorial_operator;
grant execute on function studio.persist_private_submission_snapshot(uuid,uuid,uuid,text)
  to mohen_app_runtime;
grant execute on function studio.persist_private_work_revision(
  uuid,uuid,integer,integer,uuid,text,text,jsonb,jsonb,jsonb,uuid)
  to mohen_app_runtime;

-- 4) 运营读判据与 schema 权限（ST09）
grant usage on schema publication to mohen_editorial_operator;
grant select on studio.submission_snapshots to mohen_editorial_operator;
grant select on studio.work_revisions to mohen_editorial_operator;
grant select on publication.published_pointers to mohen_editorial_operator;

commit;

-- 回滚说明：本文件为按迁移原文对齐的安全加固；如需回退，仅可按 20261114180000/20261114190000 原文
-- 恢复旧授权状态（不推荐——会恢复 PUBLIC 可执行与 RLS 关闭的偏差）。数据与结构未改变，无需数据回滚。
