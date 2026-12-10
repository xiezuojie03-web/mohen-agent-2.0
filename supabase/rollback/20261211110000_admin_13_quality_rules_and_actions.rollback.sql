-- Rollback: admin_13 质控与治理规则＋治理动作账本
-- 对应迁移：20261211110000_admin_13_quality_rules_and_actions.sql
-- 顺序：函数 → 表。control schema 与其它既有治理表不属于本节。

begin;

drop function if exists control.record_governance_action(uuid, text, text, uuid, text, text, text, text, jsonb, text, text);
drop function if exists control.record_machine_check_run(text, text, uuid, text, text, text, text, jsonb, text);
drop function if exists control.retire_escalation_rule(uuid, uuid, text, bigint, text);
drop function if exists control.issue_escalation_rule(uuid, text, text, integer, text, text, text);
drop function if exists control.revoke_machine_check(uuid, uuid, text, bigint, text);
drop function if exists control.approve_machine_check(uuid, text, text, jsonb, text, timestamptz, text);
drop function if exists control.retire_quality_rule(uuid, uuid, text, bigint, text);
drop function if exists control.issue_quality_rule(uuid, text, text, text, text, text, text, text, text);

drop table if exists control.governance_actions;
drop table if exists control.check_runs;
drop table if exists control.escalation_rules;
drop table if exists control.approved_machine_checks;
drop table if exists control.quality_rules;

commit;
