-- Rollback: admin_14 用户与项目权限治理
-- 对应迁移：20261211100000_admin_14_access_governance.sql
-- 顺序：先撤函数（依赖表）→ 再撤表；identity schema 与 G1 的 principals/principal_accounts 不属于本节，不撤。
-- 注意：本回滚只用于本地隔离环境与已授权的生产回退演练；执行前必须先取证（行数、审计样本）。

begin;

drop function if exists identity.accept_access_invite(text, text);
drop function if exists identity.revoke_access_invite(uuid, uuid, text, text);
drop function if exists identity.create_access_invite(uuid, text, uuid, text, text, timestamptz, text);
drop function if exists identity.revoke_project_membership(uuid, uuid, text, bigint, text);
drop function if exists identity.expire_governance_access(uuid, text);
drop function if exists identity.revoke_governance_grant(uuid, uuid, text, bigint, text);
drop function if exists identity.decide_access_request(uuid, uuid, text, text, bigint, text);
drop function if exists identity.verify_access_request(uuid, uuid, text, text);
drop function if exists identity.create_my_access_request(uuid, text, text, jsonb, timestamptz, text);
drop function if exists identity.log_access_event(text, uuid, text, uuid, text, jsonb, jsonb, text, uuid, uuid, uuid, uuid);
drop function if exists identity.current_actor_is_owner();
drop function if exists identity.current_actor_has_role(text);

drop table if exists identity.access_events;
drop table if exists identity.invites;
drop table if exists identity.access_requests;
drop table if exists identity.governance_grants;
drop table if exists identity.project_memberships;

commit;
