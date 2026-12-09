-- STC-06 D02 Provider 委托与来源外发许可（生产库，Owner 2026-12-09 授权）
-- 授权口径：Owner 于 2026-12-09 就 STC-06 验收明确「授权四阶段，按历史最小额度」，
-- 即沿用 2026-11-24/11-25 的 D02 委托先例：单批 0.05 USD、只含 d02_material_observation
-- 一个动作、只含本条来源（上海图书馆开放数据·地名志·金泽）、按次扣费并以真实回执对账。
-- 本文件只登记授权与权利，绝不代签任何 Gate PASS；G2 独立资格仍由独立门验证。
-- 幂等键 1ff14731-99c2-4f87-90a4-c4970578baa8；重复执行不会新增第二条委托。

insert into studio.delegations(
  delegation_id, project_id, root_task_ref, root_task_id, subtask_ref, delegation_series_id,
  delegation_revision_no, requester, executor, provider, engine_version, input_manifest,
  allowed_actions, transfer_rights_decision, policy_version, expires_at, budget_limit, currency,
  request_hash, idempotency_key, output_schema)
select
  'bc572b42-15ed-4a27-9a11-d8c1828c4e6d'::uuid,
  'b62fa88e-50ba-4fb2-adb0-e72ef6173fe4'::uuid,
  'plan-3.5C-d02-live-20261209',
  '4f3d9849-0ec7-455a-ac2e-bb323d3d2626'::uuid,
  'd02-material-observation',
  '866a2a02-60b5-4146-b6ff-45b537ae221b'::uuid,
  1,
  '2029d87a-8222-468e-94a2-dced6d5ed81d'::uuid,
  'mohen-d02-private-worker',
  'deepseek',
  'deepseek/2026-11-07',
  '{"actions":["d02_material_observation"],"source_ids":["ecb7b3a3-1cb3-44f2-9530-f2243ad75c86"],"max_calls":1,"owner_authorization":"2026-12-09","budget_cap_usd":0.05,"run_id":"8b54dee9-cab2-43b1-8d30-eafd74a18350"}'::jsonb,
  array['d02_material_observation']::text[],
  '{"external_processing":"GRANTED","decided_by":"owner","decided_at":"2026-12-09","scope":"STC-06 QA run 8b54dee9 / D02 material observation / single call","budget_cap_usd":0.05}'::jsonb,
  'm5.d02.provider-authorization.2026-12-09',
  now() + interval '7 days',
  0.05,
  'USD',
  'fba5e81771d4fd45aee5c14fa55c2b2599365542243de46025fe4d3377bfe706',
  '1ff14731-99c2-4f87-90a4-c4970578baa8',
  'mohen.private-material-observation.v1'
where not exists (select 1 from studio.delegations where idempotency_key = '1ff14731-99c2-4f87-90a4-c4970578baa8');

-- 来源外发许可：该来源经 tools/stamp-shl-open-data-rights.mjs 盖 Owner 2026-11-08 授权时，
-- external_processing 属 held（unknown）。本次按 Owner 2026-12-09 授权把它置为 allowed
-- （仅限本次单次调用），保留 held_actions 快照与解除记录，不改其他动作；版本快照 pin 未被改写。
update source.sources
set rights_by_action = rights_by_action || '{"external_processing":"allowed"}'::jsonb,
    rights_evidence = (rights_evidence - 'held_actions') || jsonb_build_object(
      'held_actions', coalesce((select jsonb_agg(value) from jsonb_array_elements_text(rights_evidence->'held_actions') value
                                where value <> 'external_processing'), '[]'::jsonb),
      'held_actions_before_2026_12_09', rights_evidence->'held_actions',
      'released_actions', jsonb_build_array('external_processing'),
      'external_processing_decision', jsonb_build_object(
        'decision', 'allowed', 'decided_by', 'owner', 'decided_at', '2026-12-09',
        'provider', 'deepseek', 'engine_version', 'deepseek/2026-11-07',
        'scope', 'STC-06 QA run 8b54dee9 / D02 material observation / single call',
        'budget_cap_usd', 0.05,
        'recorded_by', 'tasks/results/STC06_D02_PROVIDER_DELEGATION_20261209.sql'))
where source_id = 'ecb7b3a3-1cb3-44f2-9530-f2243ad75c86'::uuid
  and rights_by_action->>'external_processing' is distinct from 'allowed';

-- 后置校验（应各返回 1 行；external_processing 应为 allowed，effective 也应为 allowed）
select count(*) as delegations,
       min(budget_limit) as budget_limit, min(currency) as currency, min(expires_at)::text as expires_at
from studio.delegations where idempotency_key = '1ff14731-99c2-4f87-90a4-c4970578baa8';
select rights_by_action->>'external_processing' as external_processing,
       rights_evidence->>'external_processing_decision' as decision,
       rights_evidence->'held_actions' as held
from source.sources where source_id = 'ecb7b3a3-1cb3-44f2-9530-f2243ad75c86'::uuid;
select source.effective_rights_by_action(v.rights_snapshot, s.rights_by_action, s.rights_evidence) ->> 'external_processing'
         as effective_external_processing
from source.source_versions v join source.sources s using (source_id)
where v.source_version_id = '1b6eceaf-9309-4fe3-bacc-a8614f0a64ff'::uuid;
