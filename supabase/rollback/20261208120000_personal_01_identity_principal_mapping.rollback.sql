-- Rollback: personal_01 identity Principal / Account 映射（G1）
-- 对应正向迁移：supabase/migrations/20261208120000_personal_01_identity_principal_mapping.sql
-- 施工依据：B3 V1.15 §11.7.8.2（逐迁移回滚）。仅在本地隔离环境执行；生产回滚须单独专业授权。

begin;

-- 依赖顺序：先撤函数与策略，再撤表；存在任何 principal 数据时默认拒绝回滚，避免静默丢数据。
do $$
declare
  v_principals bigint := 0;
  v_links bigint := 0;
begin
  if to_regclass('identity.principals') is not null then
    execute 'select count(*) from identity.principals' into v_principals;
  end if;
  if to_regclass('identity.principal_accounts') is not null then
    execute 'select count(*) from identity.principal_accounts' into v_links;
  end if;
  if v_principals <> 0 or v_links <> 0 then
    raise exception 'STOP: identity 存在 % 条 Principal / % 条映射，回滚会丢数据；须先经批准清理并留证', v_principals, v_links;
  end if;
end $$;

drop policy if exists principals_self_read on identity.principals;
drop policy if exists principal_accounts_self_read on identity.principal_accounts;

drop table if exists identity.principal_accounts;
drop table if exists identity.principals;

drop function if exists identity.ensure_current_principal();
drop function if exists identity.current_app_principal_id();

drop schema if exists identity;

commit;
