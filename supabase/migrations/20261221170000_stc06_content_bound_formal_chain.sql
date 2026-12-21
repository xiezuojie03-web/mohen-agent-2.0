-- 20261221170000_stc06_content_bound_formal_chain.sql
--
-- STC-06 Wave-1 / Batch-09 定点纠偏：正式发布链的四个业务函数残留日历过期判断。
--
-- 背景（隔离库实证）：mab-m5-formal-chain-wiring 两项失败（formalSubmit 返回
-- PRIVATE_SUBMISSION_KNOWLEDGE_NOT_QUALIFIED:no_current_g5、formalPublish 返回
-- PUBLISH_ELIGIBILITY_HOLD:knowledge_not_current）。同库中：
--   · 目标 work_revision 与 director_plan 的 G5 审计 current_valid=true，
--     artifact_revision 与当前内容一致，reviewer 绑定/政策/用户状态/依赖快照齐全；
--   · 权威内容绑定判定 control.current_qualification_is_valid(gate_audit_id) 对两者均返回 true；
--   · 唯一失败原因是这两个审计的 valid_until=2026-11-29 已过墙钟；
--   · 审计行不可变（SIGNED_AUDIT_IMMUTABLE），无法"刷新"到期日。
-- 结论：样本状态一致且内容有效，失败源自代码回归，不是过期样本。
--
-- 根因：Owner 2026-12-10 裁决（迁移 20261210120000 / 20261210160000）已把资格判定
-- 改为「随内容变化失效，不再按日历过期」，并据此重写了 current_qualification_is_valid
-- 与 read_gate_stage_qualification；但 ST-07/08/09 四个业务函数各自内联的
-- `(ga.valid_until is null or now() < ga.valid_until)` 未被同步，形成代码回归：
-- 内容有效但墙钟到期的资格被误判为无当前资格。
--
-- 修复：把四个内联日历判断替换为对唯一权威判定 control.current_qualification_is_valid
-- 的委托，使正式发布链与资格判定、sign_gate_candidate 同语义（内容绑定、依赖绑定、
-- reviewer 绑定、用户/政策状态、当前投影一致）；decision_origin/result/current_valid、
-- artifact_revision 内容绑定等判据全部保留。函数签名、search_path、SECURITY DEFINER、
-- ACL/GRANT 均不变（CREATE OR REPLACE 原地替换，不扩大任何权限）。
--
-- 实现：用 pg_get_functiondef 取当前定义，仅替换那一行后 EXECUTE，保证除目标行外
-- 逐字节不变（避免手工重录大体函数体的转录风险）。每个函数必须恰好命中 1 处，
-- 否则 abort，防止漏改或误改。
--
-- 回滚：supabase/rollback/20261221170000_stc06_content_bound_formal_chain.rollback.sql

begin;

do $migration$
declare
  fn text;
  def text;
  old_expr text := '(ga.valid_until is null or now() < ga.valid_until)';
  new_expr text := 'control.current_qualification_is_valid(ga.gate_audit_id)';
  hit integer;
begin
  for fn in
    select unnest(array[
      'studio.persist_private_work_revision(uuid,uuid,integer,integer,uuid,text,text,jsonb,jsonb,jsonb,uuid)',
      'studio.persist_private_submission_snapshot(uuid,uuid,uuid,text)',
      'publication.decide_editorial(uuid,uuid,uuid,text,text,text,text)',
      'publication.publish_exact_revision(uuid,uuid,uuid,text,text)'
    ])
  loop
    select pg_get_functiondef(fn::regprocedure) into def;
    hit := length(def) - length(replace(def, old_expr, ''));
    hit := hit / length(old_expr);
    if hit <> 1 then
      raise exception 'STC06_CONTENT_BOUND_FIX_HIT_MISMATCH fn=% hit=% (expected 1)', fn, hit;
    end if;
    def := replace(def, old_expr, new_expr);
    execute def;
  end loop;
end
$migration$;

commit;
