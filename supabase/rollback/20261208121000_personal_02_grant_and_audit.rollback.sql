-- Rollback: personal_02 PersonalDataGrant 与追加式审计（G2）
-- 对应正向迁移：supabase/migrations/20261208121000_personal_02_grant_and_audit.sql
-- 施工依据：B3 V1.15 §11.7.8.2。仅在本地隔离环境执行；生产回滚须单独专业授权。

begin;

-- 授权与审计属证据链：存在任何 Grant 或事件时默认拒绝回滚。
do $$
declare
  v_grants bigint := 0;
  v_events bigint := 0;
begin
  if to_regclass('personal.personal_data_grants') is not null then
    execute 'select count(*) from personal.personal_data_grants' into v_grants;
  end if;
  if to_regclass('personal.personal_data_grant_events') is not null then
    execute 'select count(*) from personal.personal_data_grant_events' into v_events;
  end if;
  if v_grants <> 0 or v_events <> 0 then
    raise exception 'STOP: 存在 % 条 Grant / % 条审计事件，回滚会销毁授权证据链', v_grants, v_events;
  end if;
end $$;

drop trigger if exists grant_events_no_truncate on personal.personal_data_grant_events;
drop trigger if exists grant_events_append_only on personal.personal_data_grant_events;
drop function if exists personal.reject_grant_event_mutation();

drop function if exists personal.expire_due_personal_data_grants();
drop function if exists personal.suspend_personal_data_grant(uuid, text, bigint);
drop function if exists personal.revoke_personal_data_grant(uuid, text, bigint);
drop function if exists personal.activate_personal_data_grant(uuid, text, text, timestamptz, bigint);
drop function if exists personal.create_personal_data_grant(text, text, text, jsonb, text, text[], text, text, timestamptz, uuid);
drop function if exists personal.current_grant_allows(uuid, text, text);

drop table if exists personal.personal_data_grant_events;
drop table if exists personal.personal_data_grants;
drop table if exists personal.grant_grantee_registry;
drop table if exists personal.grant_purpose_registry;

-- personal Schema 由 personal_03 共享；仅当为空时才移除。
do $$
begin
  if to_regnamespace('personal') is not null
     and not exists (
       select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'personal' and c.relkind in ('r','p','v')
     ) then
    execute 'drop schema personal';
  end if;
end $$;

commit;
