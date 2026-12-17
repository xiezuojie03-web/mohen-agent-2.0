-- Rollback: personal_03 个人保存/专题集/札记/标签对象（G3）
-- 对应正向迁移：supabase/migrations/20261208122000_personal_03_personal_objects.sql
-- 施工依据：B3 V1.15 §11.7.8.2。仅在本地隔离环境执行；生产回滚须单独专业授权。

begin;

-- 个人对象是用户创作内容：存在任何数据时默认拒绝回滚。
do $$
declare
  t text;
  v_count bigint := 0;
  v_total bigint := 0;
begin
  foreach t in array array[
    'personal_saves','personal_collections','personal_collection_items',
    'personal_action_notes','personal_tags','personal_tag_assignments','write_receipts'
  ] loop
    if to_regclass('personal.' || t) is not null then
      execute format('select count(*) from personal.%I', t) into v_count;
      v_total := v_total + v_count;
    end if;
  end loop;
  if v_total <> 0 then
    raise exception 'STOP: 个人域存在 % 条用户数据，回滚会销毁用户内容与回执', v_total;
  end if;
end $$;

drop trigger if exists tag_assignments_same_owner on personal.personal_tag_assignments;
drop trigger if exists action_notes_typed_ref on personal.personal_action_notes;
drop trigger if exists collection_items_typed_ref on personal.personal_collection_items;
drop trigger if exists saves_typed_ref on personal.personal_saves;
drop function if exists personal.enforce_personal_write();
drop function if exists personal.assert_typed_ref(text, text, text, text);

drop table if exists personal.personal_tag_assignments;
drop table if exists personal.personal_tags;
drop table if exists personal.personal_action_notes;
drop table if exists personal.personal_collection_items;
drop table if exists personal.personal_collections;
drop table if exists personal.personal_saves;
drop table if exists personal.write_receipts;
drop table if exists personal.typed_ref_registry;

commit;
