import { it } from 'vitest';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';

import { createPersonalObjectsRepository } from '../../packages/data-access/src/personal-objects-repository.mjs';

// G3 施工依据：B3 V1.15 §11.7.4（typed ref、四类对象、Revision 与源对象失效）、§11.7.6（RLS/GRANT）、
// §11.7.7.2/§11.7.7.5（API、幂等、CAS）、§11.7.9.1 PDM-03/13/14/15/16/17/18/19/28/29。
// 本文件验证仓库与迁移契约；真实 RLS/GRANT/typed ref 解析在隔离库验证，不以本测试冒充。
const migration = fs.readFileSync(
  new URL('../../supabase/migrations/20261208122000_personal_03_personal_objects.sql', import.meta.url),
  'utf8',
);

const ACCOUNT = '11111111-1111-4111-8111-111111111111';
const PRINCIPAL = '22222222-2222-4222-8222-222222222222';
const SAVE = '55555555-5555-4555-8555-555555555555';
const WORK = '66666666-6666-4666-8666-666666666666';
const REV = '77777777-7777-4777-8777-777777777777';
const KEY = '88888888-8888-4888-8888-888888888888';

function fakePool(handler, actorId = ACCOUNT) {
  const calls = [];
  const client = {
    async query(sql, params = []) {
      calls.push({ sql, params });
      if (sql === 'select control.current_app_user_id()::text as user_id') {
        return { rows: [{ user_id: actorId }] };
      }
      if (/from identity\.ensure_current_principal\(\)/i.test(sql)) {
        return { rows: [{ principal_id: PRINCIPAL }] };
      }
      return handler(sql, params);
    },
    release() {},
  };
  return { pool: { connect: async () => client }, calls };
}

const SAVE_ROW = {
  id: SAVE, source_type: 'work_revision', source_id: WORK, source_revision: REV,
  relation_type: 'BOOKMARK', status: 'ACTIVE', label_snapshot: '快照',
  row_version: '1', created_at: '2026-12-08 10:00:00+00', updated_at: '2026-12-08 10:00:00+00', deleted_at: null,
};

it('G3 收藏只写 typed ref 与精确 Revision，Owner 来自受控 Principal', async () => {
  const { pool, calls } = fakePool((sql) => {
    if (/insert into personal\.personal_saves/i.test(sql)) return { rows: [SAVE_ROW] };
    return { rows: [] };
  });
  const repository = createPersonalObjectsRepository(pool);
  const result = await repository.createSave('signed-session-attestation', {
    sourceRef: { sourceType: 'work_revision', sourceId: WORK, sourceRevision: REV },
    relationType: 'BOOKMARK',
    labelSnapshot: '快照',
  });

  assert.equal(result.save.sourceRevision, REV);
  assert.equal(result.save.relationType, 'BOOKMARK');
  assert.equal(result.replayed, false);
  const insert = calls.find((call) => /insert into personal\.personal_saves/i.test(call.sql));
  assert.equal(insert.params[0], PRINCIPAL, 'Owner 必须来自 identity.ensure_current_principal()');
  assert.ok(!/note_body|content/i.test(insert.sql), '不得复制源正文');
});

it('G3 幂等键复用同体返回同回执，异体返回 IDEMPOTENCY_KEY_REUSED', async () => {
  const input = {
    sourceRef: { sourceType: 'work_revision', sourceId: WORK, sourceRevision: REV },
    relationType: 'BOOKMARK',
    labelSnapshot: null,
    idempotencyKey: KEY,
  };
  const digest = createHash('sha256').update(JSON.stringify(input)).digest('hex');

  const same = fakePool((sql) => {
    if (/from personal\.write_receipts/i.test(sql)) {
      return { rows: [{ request_digest: digest, resource_type: 'personal_save', resource_id: SAVE }] };
    }
    if (/from personal\.personal_saves/i.test(sql)) return { rows: [SAVE_ROW] };
    return { rows: [] };
  });
  const replayed = await createPersonalObjectsRepository(same.pool)
    .createSave('signed-session-attestation', input);
  assert.equal(replayed.replayed, true);
  assert.equal(replayed.id, SAVE);
  assert.equal(
    same.calls.some((call) => /insert into personal\.personal_saves/i.test(call.sql)),
    false,
    '同 Key 同请求体不得重复创建',
  );

  const conflict = fakePool((sql) => {
    if (/from personal\.write_receipts/i.test(sql)) {
      return { rows: [{ request_digest: 'another-digest', resource_type: 'personal_save', resource_id: SAVE }] };
    }
    return { rows: [] };
  });
  await assert.rejects(
    () => createPersonalObjectsRepository(conflict.pool).createSave('signed-session-attestation', input),
    (error) => error.message === 'IDEMPOTENCY_KEY_REUSED',
  );
});

it('G3 CAS 冲突与软删除不物理删除', async () => {
  const { pool, calls } = fakePool((sql) => {
    if (/update personal\.personal_saves/i.test(sql)) return { rows: [] };
    // 归属探针命中：本人对象，但 expected_version 不符。
    if (/^select 1 from personal\.personal_saves/i.test(sql)) return { rows: [{ '?column?': 1 }] };
    return { rows: [] };
  });
  const repository = createPersonalObjectsRepository(pool);
  await assert.rejects(
    () => repository.updateSave('signed-session-attestation', SAVE, { status: 'PAUSED', expectedVersion: 1 }),
    (error) => error.message === 'VERSION_CONFLICT',
  );
  const update = calls.find((call) => /update personal\.personal_saves/i.test(call.sql));
  assert.match(update.sql, /deleted_at is null and row_version = \$4::bigint/);
  assert.match(update.sql, /principal_id = identity\.current_app_principal_id\(\)/);
});

it('G3 跨 Owner / 不存在对象一律 404，不暴露他人对象存在性', async () => {
  const { pool, calls } = fakePool((sql) => {
    if (/^(update|delete|select 1 from) personal\./i.test(sql)) return { rows: [] };
    return { rows: [] };
  });
  const repository = createPersonalObjectsRepository(pool);

  for (const [label, run] of [
    ['save PATCH', () => repository.updateSave('signed-session-attestation', SAVE, { status: 'PAUSED', expectedVersion: 1 })],
    ['save DELETE', () => repository.removeSave('signed-session-attestation', SAVE, 1)],
    ['collection PATCH', () => repository.updateCollection('signed-session-attestation', SAVE, { title: null, expectedVersion: 1 })],
    ['collection DELETE', () => repository.deleteCollection('signed-session-attestation', SAVE, 1)],
    ['note PATCH', () => repository.updateNote('signed-session-attestation', SAVE, { noteBody: null, expectedVersion: 1 })],
    ['note DELETE', () => repository.deleteNote('signed-session-attestation', SAVE, 1)],
    ['tag PATCH', () => repository.updateTag('signed-session-attestation', SAVE, { colorToken: null, expectedVersion: 1 })],
    ['tag DELETE', () => repository.deleteTag('signed-session-attestation', SAVE, 1)],
    ['collection items GET', () => repository.listCollectionItems('signed-session-attestation', SAVE)],
    ['collection items POST', () => repository.addCollectionItem('signed-session-attestation', SAVE, {
      sourceRef: { sourceType: 'work_revision', sourceId: WORK, sourceRevision: REV },
      positionKey: 'a',
    })],
    ['collection items DELETE', () => repository.removeCollectionItem('signed-session-attestation', SAVE, KEY)],
    ['tag unassign', () => repository.unassignTag('signed-session-attestation', {
      tagId: SAVE, targetType: 'SAVE', targetId: KEY,
    })],
  ]) {
    await assert.rejects(run, (error) => error.message === 'RESOURCE_NOT_FOUND', label + ' 应返回 RESOURCE_NOT_FOUND');
  }

  // 所有写路径都必须带 Principal 作用域，不能只依赖 RLS 缺省。
  for (const call of calls) {
    if (/^update personal\.|^delete from personal\./i.test(call.sql)) {
      assert.match(call.sql, /principal_id = identity\.current_app_principal_id\(\)/);
    }
  }
});

it('G3 迁移落实 typed ref 注册表、精确 Revision 解析与关系删除边界', () => {
  // typed ref 只接受受控注册表类型；未登记一律拒绝。
  assert.match(migration, /create table if not exists personal\.typed_ref_registry/i);
  assert.match(migration, /create or replace function personal\.assert_typed_ref/i);
  assert.match(migration, /TYPED_REF_INVALID/);
  assert.match(migration, /SOURCE_REVISION_INVALID/);
  assert.match(migration, /from publication\.work_revisions wr/i);

  // 四类对象与关系表齐备。
  for (const table of [
    'personal_saves', 'personal_collections', 'personal_collection_items',
    'personal_action_notes', 'personal_tags', 'personal_tag_assignments', 'write_receipts',
  ]) {
    assert.match(migration, new RegExp(`create table if not exists personal\\.${table}`));
  }

  // 精确 Revision 唯一性：不同 Revision 不自动跟随最新版。
  assert.match(migration, /saves_relation_key[\s\S]*?source_revision, relation_type\)[\s\S]*?where deleted_at is null/i);
  assert.match(migration, /collection_items_ref_key/i);

  // 跨 Owner 由复合外键与触发器共同阻断。
  assert.match(migration, /collection_items_same_owner_fkey/i);
  assert.match(migration, /Tag 目标与 Tag 不属于同一 Principal/);

  // 跨类型专题集未签认前只允许单一 source_type。
  assert.match(migration, /跨类型专题集未签认，仅允许单一 source_type/);

  // 主对象不授予 DELETE（软删除）；关系行允许删除。
  assert.match(migration, /grant delete on table personal\.personal_collection_items to mohen_app_runtime/i);
  assert.doesNotMatch(migration, /grant delete on table personal\.personal_saves/i);
  assert.doesNotMatch(migration, /grant delete on table personal\.personal_action_notes/i);

  // 不复用 Studio 研究资产。
  assert.doesNotMatch(migration, /research_collection|reading_note/i);
});
