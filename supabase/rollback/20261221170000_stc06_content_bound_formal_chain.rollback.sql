-- 回滚 20261221170000_stc06_content_bound_formal_chain.sql
-- 把四个业务函数内联的 control.current_qualification_is_valid(ga.gate_audit_id)
-- 还原为原始日历判断 (ga.valid_until is null or now() < ga.valid_until)。
-- 用 pg_get_functiondef 原地替换，保证除目标行外逐字节不变。
--
-- 注意：回滚会重新引入 STC-06 Wave-1 修复的日历过期代码回归，与 Owner 2026-12-10
-- 「随内容变化失效、不再按日历过期」裁决相悖；仅在本迁移需要撤销时执行，须经 Owner 授权。

begin;

do $rollback$
declare
  fn text;
  def text;
  new_expr text := 'control.current_qualification_is_valid(ga.gate_audit_id)';
  old_expr text := '(ga.valid_until is null or now() < ga.valid_until)';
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
    hit := length(def) - length(replace(def, new_expr, ''));
    hit := hit / length(new_expr);
    if hit <> 1 then
      raise exception 'STC06_CONTENT_BOUND_ROLLBACK_HIT_MISMATCH fn=% hit=% (expected 1)', fn, hit;
    end if;
    def := replace(def, new_expr, old_expr);
    execute def;
  end loop;
end
$rollback$;

commit;
