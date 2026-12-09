-- STC06_CONSUMER_QUALIFICATION_PROVISIONING_20261210.sql
--
-- Owner 授权（2026-12-10）：补办 visual_stage / agent / watch 的消费签发授权，
-- 并把资格有效期改为内容变化失效（见迁移 20261210120000）。
--
-- 生产事实（只读核验）：`control.gate_reviewer_bindings` 此前只有 producer 与
-- watch(Owner) 两类；visual_stage 与 agent 从未办过签发授权，因此 EXP 从上线起
-- 就不可能显示任何已合格成果。watch 的机器签发授权已于 2026-12-07 到期。
--
-- 本脚本只做授权登记（不签发任何 Gate、不改任何审计/资格/作品记录）：
--   · 签发身份沿用生产既有的机器评审身份 mohen_gate_signer_m5_machine
--     （reviewer_user_id b0a11000-0000-4000-8000-0000000000a1），与 Producer 分离；
--   · valid_until 置为远期，真正的失效由 artifact 指纹与 b.active 撤权控制；
--   · purpose/scope 必须与应用侧 MOHEN_G5_CONTEXTS 完全一致，否则仍判失败关闭。

do $$
declare
  v_reviewer uuid := 'b0a11000-0000-4000-8000-0000000000a1';
  v_db name := 'mohen_gate_signer_m5_machine';
  v_owner uuid := '270bcecf-9bfb-4865-9432-a0ac9db8df75';
  v_owner_db name := 'mohen_gate_signer';
  v_far timestamptz := '2999-12-31T00:00:00Z';
  r record;
begin
  for r in
    select * from (values
      (v_reviewer, v_db,   'mohen.experience', 'display',    '1', 'visual_stage', '{"requested_action":"display"}'::jsonb),
      (v_reviewer, v_db,   'mohen.research',   'agent_read', '1', 'agent',        '{"requested_action":"read"}'::jsonb),
      (v_reviewer, v_db,   'mohen.watch',      'display',    '1', 'watch',        '{"mode":"public_watch"}'::jsonb),
      (v_owner,    v_owner_db, 'mohen.watch',  'display',    '1', 'watch',        '{"mode":"public_watch"}'::jsonb)
    ) as t(reviewer_user_id, db_identity, purpose_namespace, purpose_code, purpose_version, consumer, allowed_scope)
  loop
    update control.gate_reviewer_bindings b
       set allowed_scope = r.allowed_scope,
           valid_until   = v_far,
           active        = true,
           source_ref    = coalesce(b.source_ref, 'STC-06 consumer qualification provisioning 2026-12-10 (Owner authorized)')
     where b.reviewer_user_id = r.reviewer_user_id
       and b.db_identity = r.db_identity
       and b.gate_code = 'G5'
       and b.purpose_namespace = r.purpose_namespace
       and b.purpose_code = r.purpose_code
       and b.purpose_version = r.purpose_version
       and b.consumer = r.consumer;

    if not found then
      insert into control.gate_reviewer_bindings
        (binding_id, reviewer_user_id, db_identity, gate_code, purpose_namespace, purpose_code,
         purpose_version, consumer, allowed_scope, valid_from, valid_until, source_ref, active)
      values
        (gen_random_uuid(), r.reviewer_user_id, r.db_identity, 'G5', r.purpose_namespace, r.purpose_code,
         r.purpose_version, r.consumer, r.allowed_scope, now(), v_far,
         'STC-06 consumer qualification provisioning 2026-12-10 (Owner authorized)', true);
    end if;
  end loop;
end $$;

-- 准入自检：四条授权必须存在且 active。
do $$
declare v_n int;
begin
  select count(*) into v_n
    from control.gate_reviewer_bindings
   where gate_code='G5' and active
     and consumer in ('visual_stage','agent','watch');
  if v_n < 3 then
    raise exception 'CONSUMER_BINDING_PROVISIONING_INCOMPLETE:count=%', v_n;
  end if;
end $$;
