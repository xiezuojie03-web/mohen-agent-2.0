import { it } from 'vitest';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  createPersonalIdentityRepository,
  PERSONAL_IDENTITY_ERRORS,
} from '../../packages/data-access/src/personal-identity-repository.mjs';

// G1 施工依据：B3 V1.15 §11.7.2（Principal / Account 映射）、§11.7.6（RLS/GRANT）、
// §11.7.9.1 PDM-03/PDM-04/PDM-05。本文件只验证仓库契约与迁移结构；真实 RLS/GRANT 行为
// 需在隔离库执行，不以本测试冒充。
const migration = fs.readFileSync(
  new URL('../../supabase/migrations/20261208120000_personal_01_identity_principal_mapping.sql', import.meta.url),
  'utf8',
);
const route = fs.readFileSync(
  new URL('../../apps/web/app/api/personal/principal/route.ts', import.meta.url),
  'utf8',
);

const ACCOUNT = '11111111-1111-4111-8111-111111111111';
const PRINCIPAL = '22222222-2222-4222-8222-222222222222';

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

function principalRow(overrides = {}) {
  return {
    principal_id: PRINCIPAL,
    principal_status: 'ACTIVE',
    link_status: 'VERIFIED',
    account_user_id: ACCOUNT,
    verified_at: '2026-12-08 10:00:00+00',
    row_version: '1',
    created: false,
    ...overrides,
  };
}

it('G1 Principal 解析走签名Session事务并只调用受控 ensure 函数', async () => {
  const { pool, calls } = fakePool(() => ({ rows: [principalRow({ created: true })] }));
  const repository = createPersonalIdentityRepository(pool);

  const identity = await repository.ensurePrincipal('signed-session-attestation');

  assert.equal(identity.principalId, PRINCIPAL);
  assert.equal(identity.accountUserId, ACCOUNT);
  assert.equal(identity.principalStatus, 'ACTIVE');
  assert.equal(identity.linkStatus, 'VERIFIED');
  assert.equal(identity.rowVersion, 1);
  assert.equal(identity.created, true);

  assert.ok(calls.some((call) => call.sql === 'set local role mohen_app_runtime'));
  const ensureCall = calls.find((call) => /identity\.ensure_current_principal\(\)/i.test(call.sql));
  assert.ok(ensureCall, '必须只经由 identity.ensure_current_principal() 写入映射');
  assert.doesNotMatch(
    calls.map((call) => call.sql).join('\n'),
    /(insert into identity\.|update identity\.|delete from identity\.)/i,
    '仓库不得直接写身份表',
  );
});

it('G1 未取得映射时安全失败为 IDENTITY_NOT_READY，不把 Account 当 Principal', async () => {
  const { pool } = fakePool(() => ({ rows: [] }));
  const repository = createPersonalIdentityRepository(pool);

  await assert.rejects(
    () => repository.ensurePrincipal('signed-session-attestation'),
    (error) => error.message === PERSONAL_IDENTITY_ERRORS.IDENTITY_NOT_READY,
  );
});

it('G1 身份链不一致（Session账户 ≠ 映射账户）时拒绝', async () => {
  const { pool } = fakePool(() => ({
    rows: [principalRow({ account_user_id: '33333333-3333-4333-8333-333333333333' })],
  }));
  const repository = createPersonalIdentityRepository(pool);

  await assert.rejects(
    () => repository.ensurePrincipal('signed-session-attestation'),
    (error) => error.message === PERSONAL_IDENTITY_ERRORS.PRINCIPAL_MISMATCH,
  );
});

it('G1 迁移结构符合 §11.7.2 与 §11.7.6：独立Principal、唯一映射、RLS、只读运行时权限', () => {
  assert.match(migration, /create table if not exists identity\.principals/i);
  assert.match(migration, /create table if not exists identity\.principal_accounts/i);
  assert.match(migration, /references public\.users\(user_id\)/i);

  // 外键核验门：不得在未核验主键时静默建立映射。
  assert.match(migration, /STOP: public\.users\.user_id 不是 uuid NOT NULL/i);
  assert.match(migration, /STOP: public\.users 主键不是单列 user_id/i);

  // 唯一性：同一 Account 至多一条 VERIFIED 未解绑映射；(principal_id, account_user_id) 有效唯一；单一主账户。
  assert.match(migration, /create unique index if not exists principal_accounts_verified_account_key[\s\S]*?where link_status = 'VERIFIED' and unlinked_at is null/i);
  assert.match(migration, /create unique index if not exists principal_accounts_effective_link_key[\s\S]*?where unlinked_at is null/i);
  assert.match(migration, /create unique index if not exists principal_accounts_primary_key[\s\S]*?where is_primary and unlinked_at is null/i);

  // 解绑只结束关联：不得级联删除 Principal。
  assert.match(migration, /on delete restrict/i);
  assert.doesNotMatch(migration, /on delete cascade/i);

  // 并发幂等：advisory lock + 唯一约束 backstop。
  assert.match(migration, /pg_advisory_xact_lock/i);

  // RLS 与最小权限。
  assert.match(migration, /alter table identity\.principals enable row level security/i);
  assert.match(migration, /alter table identity\.principal_accounts enable row level security/i);
  assert.match(migration, /grant select on table identity\.principals to mohen_app_runtime/i);
  assert.match(migration, /grant select on table identity\.principal_accounts to mohen_app_runtime/i);
  assert.doesNotMatch(migration, /grant (insert|update|delete)[^;]*on table identity\./i);
  assert.match(migration, /revoke all on table identity\.principals from anon, authenticated, service_role/i);

  // 不按 email 猜测合并。
  assert.doesNotMatch(migration, /lower\(\s*email\s*\)/i);
});

it('G1 Principal 路由不接受客户端 Owner 覆盖', () => {
  assert.match(route, /createPersonalIdentityRepository/);
  assert.match(route, /getSession\(\)/);
  assert.doesNotMatch(route, /searchParams\.get\(["']principal_id["']\)/);
  assert.doesNotMatch(route, /body\??\.\s*principal_id/);
  assert.match(route, /IDENTITY_NOT_READY/);
  assert.match(route, /no-store/i);
});
