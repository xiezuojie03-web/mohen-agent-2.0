import { it } from 'vitest';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { createPersonalGrantRepository } from '../../packages/data-access/src/personal-grant-repository.mjs';

// G2 施工依据：B3 V1.15 §11.7.3（Grant对象/状态机/审计）、§11.7.6（RLS/GRANT）、
// §11.7.7.3—§11.7.7.5（API与错误码）、§11.7.9.1 PDM-06—PDM-11/PDM-18/PDM-19。
// 本文件只验证仓库与路由契约、迁移结构；真实 RLS/GRANT/状态机行为在隔离库验证，不以本测试冒充。
const migration = fs.readFileSync(
  new URL('../../supabase/migrations/20261208121000_personal_02_grant_and_audit.sql', import.meta.url),
  'utf8',
);
const approveRoute = fs.readFileSync(
  new URL('../../apps/web/app/api/personal/grants/[grantId]/approve/route.ts', import.meta.url),
  'utf8',
);
const grantsRoute = fs.readFileSync(
  new URL('../../apps/web/app/api/personal/grants/route.ts', import.meta.url),
  'utf8',
);

const ACCOUNT = '11111111-1111-4111-8111-111111111111';
const GRANT = '44444444-4444-4444-8444-444444444444';

function fakePool(handler, actorId = ACCOUNT) {
  const calls = [];
  const client = {
    async query(sql, params = []) {
      calls.push({ sql, params });
      if (sql === 'select control.current_app_user_id()::text as user_id') {
        return { rows: [{ user_id: actorId }] };
      }
      return handler(sql, params);
    },
    release() {},
  };
  return { pool: { connect: async () => client }, calls };
}

it('G2 创建申请只经受控函数，且不带任何 Owner 字段', async () => {
  const { pool, calls } = fakePool(() => ({
    rows: [{ grant_id: GRANT, status: 'REQUESTED', grant_version: '1', audit_ref: GRANT, expires_at: null }],
  }));
  const repository = createPersonalGrantRepository(pool);

  const result = await repository.createRequest('signed-session-attestation', {
    granteeType: 'AGENT',
    granteeRef: 'agent:demo',
    scopeMode: 'EXACT_RESOURCE',
    dataScope: { data_categories: [], source_types: [], resource_refs: [{ source_type: 'work_revision' }], include_user_authored_content: false },
    purposeCode: 'research_summary',
    allowedActions: ['READ'],
    consentBasis: 'consent-demo',
    policyVersion: 'policy-1',
  });

  assert.equal(result.status, 'REQUESTED');
  assert.equal(result.grantVersion, 1);
  const createCall = calls.find((call) => /personal\.create_personal_data_grant\(/i.test(call.sql));
  assert.ok(createCall, '必须经受控函数创建，不直接 insert');
  assert.match(createCall.sql, /\$4::jsonb/);
  assert.ok(!/principal_id|owner_user_id/i.test(createCall.sql), 'Owner 必须由 Session 解析');
  assert.ok(calls.some((call) => call.sql === 'set local role mohen_app_runtime'));
});

it('G2 数据库拒绝原因映射为设计错误码，不降级为通用成功', async () => {
  const { pool } = fakePool(() => {
    throw new Error('PURPOSE_NOT_ALLOWED');
  });
  const repository = createPersonalGrantRepository(pool);
  await assert.rejects(
    () => repository.createRequest('signed-session-attestation', {
      granteeType: 'AGENT', granteeRef: 'agent:demo', scopeMode: 'EXACT_RESOURCE',
      dataScope: {}, purposeCode: 'research_summary', allowedActions: ['READ'],
      consentBasis: 'c', policyVersion: 'p',
    }),
    (error) => error.message === 'PURPOSE_NOT_ALLOWED',
  );
});

it('G2 撤回必须携带 expected_version 并要求原因', async () => {
  const { pool, calls } = fakePool(() => ({
    rows: [{ grant_id: GRANT, status: 'REVOKED', grant_version: '3', revoked_at: '2026-12-08 10:00:00+00' }],
  }));
  const repository = createPersonalGrantRepository(pool);
  const result = await repository.revoke('signed-session-attestation', GRANT, { reason: '用户撤回', expectedVersion: 2 });
  assert.equal(result.status, 'REVOKED');
  assert.equal(result.grantVersion, 3);
  const call = calls.find((c) => /personal\.revoke_personal_data_grant\(/i.test(c.sql));
  assert.match(call.sql, /\$3::bigint/);
  assert.equal(call.params[2], 2);
});

it('G2 迁移落实默认DENY、30天上限、终态与追加式审计', () => {
  // 注册表为空即默认DENY（PLAN §12.3 保守行为）。
  assert.match(migration, /grant_purpose_registry/);
  assert.match(migration, /grant_grantee_registry/);
  assert.match(migration, /未签认前用途\/受托方注册表必须为空（默认DENY）/);

  // 状态机与期限。
  for (const status of ['REQUESTED', 'ACTIVE', 'SUSPENDED', 'REVOKED', 'EXPIRED', 'REJECTED']) {
    assert.match(migration, new RegExp(`'${status}'`));
  }
  assert.match(migration, /interval '30 days'/);
  assert.match(migration, /no permanent grant/i);

  // 空数组不得当通配符；不存在"全部个人数据"隐式范围。
  assert.match(migration, /grants_scope_nonempty_check/);
  assert.match(migration, /空数组不解释为通配符/);

  // 消费端每次重验：状态、期限、用途、动作、本人。
  assert.match(migration, /create or replace function personal\.current_grant_allows/);
  assert.match(migration, /g\.expires_at > statement_timestamp\(\)/);
  assert.match(migration, /p_action = any\(g\.allowed_actions\)/);

  // 追加式审计不可改不可删。
  assert.match(migration, /APPEND_ONLY_AUDIT/);
  assert.match(migration, /before update or delete on personal\.personal_data_grant_events/);

  // Runtime 只读，写入只经受控函数。
  assert.match(migration, /grant select on table personal\.personal_data_grants to mohen_app_runtime/i);
  assert.doesNotMatch(migration, /grant (insert|update|delete)[^;]*on table personal\.personal_data_grants/i);
});

it('G2 激活端点在产品语义签认前保持 HOLD，不以默认期限代替Owner裁决', () => {
  assert.match(approveRoute, /GRANT_ACTIVATION_HOLD/);
  assert.match(approveRoute, /503/);
  assert.doesNotMatch(approveRoute, /activate_personal_data_grant\s*\(/);
  // 创建端点不得自动激活。
  assert.doesNotMatch(grantsRoute, /activate_personal_data_grant\s*\(/);
  assert.match(grantsRoute, /principal_id/);
  assert.match(grantsRoute, /PRINCIPAL_MISMATCH/);
});
