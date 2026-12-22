-- 20261223121000_stc06_studio_function_execute_least_privilege.sql
--
-- STC-06 Batch-02 / WP-G7-03（REV-G7-03-01 至 06）：Studio 五个 SECURITY DEFINER 函数
-- EXECUTE 最小权限对齐（幂等可重放）。
--
-- 现状（2026-12-23 生产只读实测）：
--   · studio.apply_execution_control(text,jsonb)            proacl NULL → PUBLIC 默认 EXECUTE
--   · studio.persist_private_director_plan(...)             proacl NULL → PUBLIC 默认 EXECUTE
--   · studio.persist_private_work_revision(...)             postgres, mohen_app_runtime
--   · studio.persist_private_submission_snapshot(...)       postgres, mohen_app_runtime
--   · studio.private_work_rights_summary(uuid,uuid,text[])  postgres（仅属主）
-- 依据：
--   · 仓内迁移原文 20261104013351（apply_execution_control 显式 revoke PUBLIC + grant app_runtime）、
--     20261114120000（persist_private_director_plan 显式 revoke PUBLIC + grant app_runtime）、
--     20261114150000 / 20261114180000（work_revision / submission_snapshot revoke PUBLIC + grant app_runtime）、
--     20261114190000（private_work_rights_summary revoke PUBLIC 等）；
--   · WP-G7-03 验收「拒绝宽泛执行」与 G7-03-D「逐函数撤销 PUBLIC 默认执行并按实际调用路径授予最小角色」。
-- 处理（按实际调用路径授予最小角色）：
--   1) 撤销 PUBLIC/anon/authenticated/service_role 及非调用职责角色的 EXECUTE；
--   2) apply_execution_control 保留 mohen_app_runtime（唯一仓内调用路径：
--      packages/data-access/src/studio-execution-repository.mjs 经 createAppTransaction 以
--      SET LOCAL ROLE mohen_app_runtime 调用，函数内已有 current_app_user_id() + Owner/ACTIVE Project 绑定）；
--   3) persist_private_director_plan / persist_private_work_revision / persist_private_submission_snapshot：
--      函数内均无可信 Actor/Project 绑定（p_creator_id / p_submitted_by 为调用方自报）；当前仓内无
--      app_runtime 调用路径（director_plan / work_revision 在生产代码无调用；submission_snapshot 仅由
--      apps/web/lib/formal-publication-chain.ts 经服务端属主连接 queryRows 调用，不经过 app_runtime），
--      故撤销全部显式 EXECUTE，收敛为仅属主；重新授予非属主角色前须先补可信 Actor 绑定（G7-03-E）；
--   4) private_work_rights_summary 仅属主（由 publication 侧 SECURITY DEFINER 函数以属主身份内部调用）。
--
-- 不改函数体、不改函数 Owner（生产为 postgres，与迁移声明 owner 的差异如实记录）、
-- 不改 search_path / SECURITY DEFINER，不改表策略与数据。
-- 回滚：supabase/rollback/20261223121000_stc06_studio_function_execute_least_privilege.rollback.sql

begin;

-- 1) apply_execution_control：撤销宽泛执行，仅保留实际调用角色 mohen_app_runtime
revoke all on function studio.apply_execution_control(text,jsonb)
  from public, anon, authenticated, service_role,
       mohen_producer, mohen_private_worker, mohen_gate_signer, mohen_gate_signer_m5_machine,
       mohen_gate_authority, mohen_editorial_operator, mohen_execution_authority;
grant execute on function studio.apply_execution_control(text,jsonb) to mohen_app_runtime;

-- 2) persist_private_director_plan：无已验证调用者且无 DB 内 Actor 绑定 → 仅属主
revoke all on function studio.persist_private_director_plan(uuid,uuid,text,uuid[],uuid[],uuid[],uuid[],jsonb,jsonb,jsonb)
  from public, anon, authenticated, service_role,
       mohen_producer, mohen_private_worker, mohen_gate_signer, mohen_gate_signer_m5_machine,
       mohen_gate_authority, mohen_editorial_operator, mohen_execution_authority, mohen_app_runtime;

-- 3) persist_private_work_revision：无生产调用路径且无 DB 内 Actor 绑定 → 仅属主
revoke all on function studio.persist_private_work_revision(uuid,uuid,integer,integer,uuid,text,text,jsonb,jsonb,jsonb,uuid)
  from public, anon, authenticated, service_role,
       mohen_producer, mohen_private_worker, mohen_gate_signer, mohen_gate_signer_m5_machine,
       mohen_gate_authority, mohen_editorial_operator, mohen_execution_authority, mohen_app_runtime;

-- 4) persist_private_submission_snapshot：仅服务端属主连接调用且无 DB 内 Actor 绑定 → 仅属主
revoke all on function studio.persist_private_submission_snapshot(uuid,uuid,uuid,text)
  from public, anon, authenticated, service_role,
       mohen_producer, mohen_private_worker, mohen_gate_signer, mohen_gate_signer_m5_machine,
       mohen_gate_authority, mohen_editorial_operator, mohen_execution_authority, mohen_app_runtime;

-- 5) private_work_rights_summary：仅属主（由 publication 受控函数内部以属主身份调用）
revoke all on function studio.private_work_rights_summary(uuid,uuid,text[])
  from public, anon, authenticated, service_role,
       mohen_producer, mohen_private_worker, mohen_gate_signer, mohen_gate_signer_m5_machine,
       mohen_gate_authority, mohen_editorial_operator, mohen_execution_authority, mohen_app_runtime;

-- 6) 后置自检断言（失败即整事务回滚）
do $$
declare
  pr record;
  fns text[] := array[
    'studio.apply_execution_control(text,jsonb)',
    'studio.persist_private_director_plan(uuid,uuid,text,uuid[],uuid[],uuid[],uuid[],jsonb,jsonb,jsonb)',
    'studio.persist_private_work_revision(uuid,uuid,integer,integer,uuid,text,text,jsonb,jsonb,jsonb,uuid)',
    'studio.persist_private_submission_snapshot(uuid,uuid,uuid,text)',
    'studio.private_work_rights_summary(uuid,uuid,text[])'
  ];
  fn text;
begin
  foreach fn in array fns loop
    select f.proacl, f.prosecdef, f.proconfig into pr
      from pg_proc f where f.oid = fn::regprocedure;
    if not found then raise exception 'STC06_STUDIO_FN_MISSING %', fn; end if;
    if not pr.prosecdef then raise exception 'STC06_STUDIO_FN_NOT_SECURITY_DEFINER %', fn; end if;
    if not exists (select 1 from unnest(coalesce(pr.proconfig, array[]::text[])) c where c like 'search_path=%') then
      raise exception 'STC06_STUDIO_FN_SEARCH_PATH_MISSING %', fn;
    end if;
    if pr.proacl is null
       or exists (select 1 from unnest(pr.proacl) a where a::text like '=X%') then
      raise exception 'STC06_STUDIO_FN_PUBLIC_EXECUTE_REMAINS %', fn;
    end if;
    if has_function_privilege('anon', fn, 'EXECUTE')
       or has_function_privilege('authenticated', fn, 'EXECUTE')
       or has_function_privilege('service_role', fn, 'EXECUTE') then
      raise exception 'STC06_STUDIO_FN_ANON_EXECUTE_PRESENT %', fn;
    end if;
    if has_function_privilege('mohen_gate_authority', fn, 'EXECUTE')
       or has_function_privilege('mohen_gate_signer_m5_machine', fn, 'EXECUTE')
       or has_function_privilege('mohen_producer', fn, 'EXECUTE')
       or has_function_privilege('mohen_editorial_operator', fn, 'EXECUTE')
       or has_function_privilege('mohen_execution_authority', fn, 'EXECUTE') then
      raise exception 'STC06_STUDIO_FN_NON_CALLER_EXECUTE_PRESENT %', fn;
    end if;
    -- 直接 ACL 只能是属主 postgres；仅 apply_execution_control 额外显式授予
    -- mohen_app_runtime（实际调用路径且函数内有可信 Actor/Owner 绑定）。
    -- 其他职责角色即便通过成员继承（如 mohen_private_worker 属于 mohen_app_runtime）
    -- 不在此处断言范围，按 ACL 直接条目为准。
    if exists (
      select 1 from unnest(pr.proacl) a
       where a::text not like 'postgres=X/%'
         and not (fn = 'studio.apply_execution_control(text,jsonb)' and a::text = 'mohen_app_runtime=X/postgres')
    ) then
      raise exception 'STC06_STUDIO_FN_ACL_TOO_BROAD %', fn;
    end if;
  end loop;

  if not has_function_privilege('mohen_app_runtime', 'studio.apply_execution_control(text,jsonb)', 'EXECUTE') then
    raise exception 'STC06_STUDIO_FN_APP_RUNTIME_CALLER_MISSING apply_execution_control';
  end if;
  if has_function_privilege('mohen_app_runtime', 'studio.persist_private_director_plan(uuid,uuid,text,uuid[],uuid[],uuid[],uuid[],jsonb,jsonb,jsonb)', 'EXECUTE') then
    raise exception 'STC06_STUDIO_FN_DIRECTOR_PLAN_STILL_GRANTED_APP_RUNTIME';
  end if;
  if has_function_privilege('mohen_app_runtime', 'studio.persist_private_work_revision(uuid,uuid,integer,integer,uuid,text,text,jsonb,jsonb,jsonb,uuid)', 'EXECUTE') then
    raise exception 'STC06_STUDIO_FN_WORK_REVISION_STILL_GRANTED_APP_RUNTIME';
  end if;
  if has_function_privilege('mohen_app_runtime', 'studio.persist_private_submission_snapshot(uuid,uuid,uuid,text)', 'EXECUTE') then
    raise exception 'STC06_STUDIO_FN_SUBMISSION_SNAPSHOT_STILL_GRANTED_APP_RUNTIME';
  end if;
  if has_function_privilege('mohen_app_runtime', 'studio.private_work_rights_summary(uuid,uuid,text[])', 'EXECUTE') then
    raise exception 'STC06_STUDIO_FN_RIGHTS_SUMMARY_STILL_GRANTED_APP_RUNTIME';
  end if;
end $$;

commit;
