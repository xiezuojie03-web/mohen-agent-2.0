-- STC-06 波次4｜生产 QA 来源「上海地名志・金泽」公开展示授权记录
--
-- 对象：source.sources.source_id = ecb7b3a3-1cb3-44f2-9530-f2243ad75c86
--       「上海地名志・金泽（上海图书馆开放数据 dmz type=3）」，STC-06 QA 项目
--       b62fa88e-50ba-4fb2-adb0-e72ef6173fe4 的唯一私有原件来源。
--
-- 依据：Owner 2026-11-24 明确答复「批准公开」上海地名志·金泽来源的公开展示权。
--       先例：本地/隔离库来源 f889a887-1320-43bb-b505-01106e881abb 已由
--       scripts/approve-m5-shinze-display-right.mjs 如实落库（public_display_authorizations
--       decision_at=2026-11-24, actions=["display"], decision_by="Owner (project owner, C0)"）。
--       生产来源 ecb7b3a3 系 2026-12-09 为 STC-06 QA 新建，建库时仅按 2026-11-08 口径盖
--       project_internal_research 章，未继承 2026-11-24 display 授权；本文件把同一 Owner
--       产品决策落到该生产来源记录上，不产生新的产品决定。
--
-- 边界：
--   - 只放开 display 一项；download / adapt / redistribute 保持 unknown（HOLD）。
--   - external_processing 保持 2026-12-09 单次授权记录不变（未改写）。
--   - 保留 2026-11-08 原始授权证据与 2026-12-09 外发决定，不覆盖历史。
--   - 幂等：重复执行不产生第二条 public_display_authorizations 记录。
--   - 仅用于 STC-06 QA 测试作品的公开 WATCH 展示验证；不改变其他来源权利。
--
-- 回滚：把 rights_by_action.display 改回 'unknown'，并从 granted_actions 移除 'display'、
--       放回 held_actions，移除对应 public_display_authorizations 条目（见 progress Wave-4）。
begin;

do $$
declare
  sid uuid := 'ecb7b3a3-1cb3-44f2-9530-f2243ad75c86';
  r record;
  v_rights jsonb;
  ev jsonb;
  entry jsonb;
begin
  select rights_by_action, rights_evidence
    into r
    from source.sources
   where source_id = sid
     for update;
  if not found then
    raise exception 'SOURCE_NOT_FOUND:%', sid;
  end if;

  v_rights := coalesce(r.rights_by_action, '{}'::jsonb);
  ev := coalesce(r.rights_evidence, '{}'::jsonb);

  if v_rights->>'display' = 'allowed'
     and jsonb_typeof(ev->'public_display_authorizations') = 'array'
     and exists (
       select 1 from jsonb_array_elements(ev->'public_display_authorizations') a
        where a->>'decision_at' = '2026-11-24'
          and (a->'actions') ? 'display'
     ) then
    raise notice 'ALREADY_APPROVED_IDEMPOTENT';
    return;
  end if;

  v_rights := jsonb_set(v_rights, '{display}', '"allowed"'::jsonb, true);

  entry := jsonb_build_object(
    'decision_at', '2026-11-24',
    'decision_by', 'Owner (project owner, C0)',
    'actions', jsonb_build_array('display'),
    'scope', 'public_watch_for_stc06_qa_jinze_work',
    'object', 'source ecb7b3a3 / 上海地名志・金泽（上海图书馆开放数据 dmz type=3）',
    'note', 'Applies Owner 2026-11-24 explicit approval of public display for 上海地名志·金泽 (same dataset as source f889a887, see scripts/approve-m5-shinze-display-right.mjs) to the production STC-06 QA source record; download/adapt/redistribute remain HOLD; external_processing unchanged (2026-12-09 single-run decision).',
    'recorded_by', 'tasks/results/STC06_QA_JINZE_DISPLAY_DECISION_20261221.sql',
    'recorded_at', '2026-12-21'
  );

  ev := jsonb_set(
    ev,
    '{granted_actions}',
    (select jsonb_agg(to_jsonb(x) order by x)
       from (
         select distinct x
           from (
             select jsonb_array_elements_text(coalesce(ev->'granted_actions', '[]'::jsonb)) as x
             union all
             select 'display'
           ) s
       ) t),
    true
  );
  ev := jsonb_set(
    ev,
    '{held_actions}',
    coalesce(
      (select jsonb_agg(to_jsonb(x) order by x)
         from (
           select jsonb_array_elements_text(coalesce(ev->'held_actions', '[]'::jsonb)) as x
           except
           select 'display'
         ) s),
      '[]'::jsonb
    ),
    true
  );
  ev := jsonb_set(
    ev,
    '{public_display_authorizations}',
    coalesce(ev->'public_display_authorizations', '[]'::jsonb) || jsonb_build_array(entry),
    true
  );
  ev := jsonb_set(
    ev,
    '{note}',
    '"Owner approved public display 2026-11-24 (see public_display_authorizations). Other held actions unchanged."'::jsonb,
    true
  );

  update source.sources
     set rights_by_action = v_rights,
         rights_evidence = ev
   where source_id = sid;
end
$$;

commit;
