// Personal API 鉴权与归属隔离负向验证（STC-06 定点整改，Auth Coverage 红灯配套证据）。
//
// 目的：在隔离库上证明 10 条 Personal API 背后的服务边界满足：
//   1. 匿名（无 Session 令牌）一律拒绝；
//   2. 跨 Owner 读取拿不到他人对象；
//   3. 跨 Owner 修改/删除一律 RESOURCE_NOT_FOUND（404，不暴露他人对象存在性）；
//   4. 本人操作仍然成功（负向修复不得顺手打断正常路径）。
//
// 边界：只允许 loopback 且库名含 dev/isolat/test 的隔离库；不连生产、不建 bucket、
// 不调用付费 Provider。真实 RLS/GRANT 由 migration 与 CI 的 K3 链负责，本脚本是 HTTP 层之前的服务边界证据。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const root = path.resolve(import.meta.dirname, '..');

function loadEnvLocal() {
  const file = path.join(root, '.env.local');
  if (!fs.existsSync(file)) return {};
  const env = {};
  for (const line of fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return env;
}

const env = loadEnvLocal();
const url = process.env.DATABASE_URL ?? env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL_REQUIRED');
const parsed = new URL(url);
const host = parsed.hostname.toLowerCase();
const dbName = decodeURIComponent(parsed.pathname).replace(/^\//, '').toLowerCase();
if (!['127.0.0.1', 'localhost', '::1'].includes(host) || !/dev|isolat|test/.test(dbName)) {
  throw new Error(`REFUSE_NON_ISOLATED_DB host=${host} db=${dbName}`);
}
process.env.DATABASE_URL = url;

const requireFromDataAccess = createRequire(path.join(root, 'packages/data-access/package.json'));
const pg = requireFromDataAccess('pg');
const admin = new pg.Pool({ connectionString: url, max: 2 });

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail === undefined ? '' : '  ' + JSON.stringify(detail).slice(0, 240)}`);
}

async function expectReject(label, run, expected) {
  try {
    await run();
    check(label, false, { reason: 'UNEXPECTED_SUCCESS' });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    check(label, message === expected, { actual: message, expected });
  }
}

const dataAccess = await import(new URL(`file:///${path.join(root, 'packages/data-access/src/index.mjs').replace(/\\/g, '/')}`).href);
const objects = dataAccess.createPersonalObjectsRepository(dataAccess.getNodePgPool());
const identity = dataAccess.createPersonalIdentityRepository(dataAccess.getNodePgPool());

const createdUsers = [];
const createdPrincipals = [];

async function seedUser(suffix) {
  const { rows } = await admin.query(
    'insert into public.users (email, username, password_hash) values ($1,$2,$3) returning user_id::text as user_id',
    [`qa.personal.${suffix}.${crypto.randomUUID().slice(0, 8)}@mohen.test`, `qa_personal_${suffix}_${crypto.randomUUID().slice(0, 8)}`, 'x'],
  );
  createdUsers.push(rows[0].user_id);
  return rows[0].user_id;
}

let key = null;
try {
  const { rows } = await admin.query('select verification_key from control.session_verification_keys where key_slot = true limit 1');
  key = rows[0]?.verification_key ?? null;
} catch (error) {
  console.log('FAIL  read_session_verification_key  ' + String(error.message).slice(0, 200));
}
if (!key) throw new Error('SESSION_VERIFICATION_KEY_MISSING');

function mint(uid) {
  const payload = Buffer.from(JSON.stringify({ uid, r: [], exp: Date.now() + 10 * 60 * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', key).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

const { rows: workRows } = await admin.query(
  'select wr.work_id::text as work_id, wr.revision_id::text as revision_id ' +
  'from publication.work_revisions wr order by wr.created_at desc limit 1',
);
if (!workRows.length) throw new Error('TYPED_REF_SOURCE_MISSING');
const sourceRef = { sourceType: 'work_revision', sourceId: workRows[0].work_id, sourceRevision: workRows[0].revision_id };

try {
  const uidA = await seedUser('a');
  const uidB = await seedUser('b');
  const tokenA = mint(uidA);
  const tokenB = mint(uidB);
  const principalA = (await identity.ensurePrincipal(tokenA)).principalId;
  const principalB = (await identity.ensurePrincipal(tokenB)).principalId;
  createdPrincipals.push(principalA, principalB);
  check('two_principals_ready', principalA !== principalB);

  // 1) 匿名：无 Session 令牌（Route 层在调用仓储前已 401；服务边界同样必须拒绝，不得放行成匿名读写）
  await expectReject('anonymous listSaves rejected', () => objects.listSaves(''), 'PERSONAL_SERVICE_UNAVAILABLE');
  await expectReject('anonymous createCollection rejected', () => objects.createCollection('', { title: 'x' }), 'PERSONAL_SERVICE_UNAVAILABLE');

  // 2) A 建立四类对象
  const saveA = await objects.createSave(tokenA, { sourceRef, relationType: 'BOOKMARK', labelSnapshot: 'A 的收藏' });
  const noteA = await objects.createNote(tokenA, {
    targetRef: sourceRef, noteTitle: 'A 札记', noteBody: 'A 的札记正文', noteStatus: 'SAVED',
  });
  const collectionA = await objects.createCollection(tokenA, { title: 'A 专题集' });
  const itemA = await objects.addCollectionItem(tokenA, collectionA.id, { sourceRef, positionKey: 'a' });
  const tagA = await objects.createTag(tokenA, { tagName: 'A 标签' });
  const assignmentA = await objects.assignTag(tokenA, { tagId: tagA.id, targetType: 'SAVE', targetId: saveA.save.id });
  check('ownerA_created_objects', Boolean(saveA.save.id && noteA.note.id && collectionA.id && itemA.item.id && tagA.id && assignmentA.assignment.id));

  // 3) 跨 Owner 读取：B 看不到 A 的任何对象
  const [savesB, notesB, collectionsB, tagsB] = await Promise.all([
    objects.listSaves(tokenB), objects.listNotes(tokenB), objects.listCollections(tokenB), objects.listTags(tokenB),
  ]);
  const leaked = [...savesB, ...notesB, ...collectionsB, ...tagsB].filter((row) =>
    [saveA.save.id, noteA.note.id, collectionA.id, tagA.id].includes(row.id));
  check('crossOwner_read_blocked', leaked.length === 0, { visible: leaked.map((row) => row.id) });

  // 4) 跨 Owner 修改/删除：一律 404
  await expectReject('crossOwner PATCH save', () => objects.updateSave(tokenB, saveA.save.id, { status: 'PAUSED', expectedVersion: 1 }), 'RESOURCE_NOT_FOUND');
  await expectReject('crossOwner DELETE save', () => objects.removeSave(tokenB, saveA.save.id, 1), 'RESOURCE_NOT_FOUND');
  await expectReject('crossOwner PATCH note', () => objects.updateNote(tokenB, noteA.note.id, { noteBody: null, expectedVersion: 1 }), 'RESOURCE_NOT_FOUND');
  await expectReject('crossOwner DELETE note', () => objects.deleteNote(tokenB, noteA.note.id, 1), 'RESOURCE_NOT_FOUND');
  await expectReject('crossOwner PATCH collection', () => objects.updateCollection(tokenB, collectionA.id, { title: 'B 抢占', expectedVersion: 1 }), 'RESOURCE_NOT_FOUND');
  await expectReject('crossOwner DELETE collection', () => objects.deleteCollection(tokenB, collectionA.id, 1), 'RESOURCE_NOT_FOUND');
  await expectReject('crossOwner PATCH tag', () => objects.updateTag(tokenB, tagA.id, { colorToken: null, expectedVersion: 1 }), 'RESOURCE_NOT_FOUND');
  await expectReject('crossOwner DELETE tag', () => objects.deleteTag(tokenB, tagA.id, 1), 'RESOURCE_NOT_FOUND');
  await expectReject('crossOwner list collection items', () => objects.listCollectionItems(tokenB, collectionA.id), 'RESOURCE_NOT_FOUND');
  await expectReject('crossOwner add collection item', () => objects.addCollectionItem(tokenB, collectionA.id, { sourceRef, positionKey: 'b' }), 'RESOURCE_NOT_FOUND');
  await expectReject('crossOwner remove collection item', () => objects.removeCollectionItem(tokenB, collectionA.id, itemA.item.id), 'RESOURCE_NOT_FOUND');
  await expectReject('crossOwner unassign tag', () => objects.unassignTag(tokenB, { tagId: tagA.id, targetType: 'SAVE', targetId: saveA.save.id }), 'RESOURCE_NOT_FOUND');

  // 5) 本人路径仍然成功（CAS 正常、软删除生效）
  const patchedA = await objects.updateSave(tokenA, saveA.save.id, { status: 'PAUSED', labelSnapshot: 'A 已更新', expectedVersion: 1 });
  check('ownerA_update_still_works', patchedA.status === 'PAUSED' && patchedA.rowVersion === 2, patchedA);
  await expectReject('ownerA_stale_version_conflict', () => objects.updateSave(tokenA, saveA.save.id, { status: 'ACTIVE', expectedVersion: 1 }), 'VERSION_CONFLICT');
  const removedA = await objects.removeSave(tokenA, saveA.save.id, 2);
  check('ownerA_soft_delete', removedA.status === 'REMOVED' && Boolean(removedA.deletedAt));
} finally {
  // 清理：只清本次合成的 Account / Principal / personal 行，不触碰既有数据。
  try {
    for (const principalId of createdPrincipals) {
      await admin.query('delete from personal.personal_tag_assignments where principal_id = $1::uuid', [principalId]);
      await admin.query('delete from personal.personal_collection_items where principal_id = $1::uuid', [principalId]);
      await admin.query('delete from personal.personal_saves where principal_id = $1::uuid', [principalId]);
      await admin.query('delete from personal.personal_collections where principal_id = $1::uuid', [principalId]);
      await admin.query('delete from personal.personal_action_notes where principal_id = $1::uuid', [principalId]);
      await admin.query('delete from personal.personal_tags where principal_id = $1::uuid', [principalId]);
      await admin.query('delete from personal.write_receipts where principal_id = $1::uuid', [principalId]);
      await admin.query('delete from identity.principal_accounts where principal_id = $1::uuid', [principalId]);
      await admin.query('delete from identity.principals where principal_id = $1::uuid', [principalId]);
    }
    for (const userId of createdUsers) await admin.query('delete from public.users where user_id = $1::uuid', [userId]);
    console.log('SYNTHETIC_IDENTITY_CLEANED');
  } catch (error) {
    console.log('CLEANUP_INCOMPLETE ' + String(error.message).slice(0, 200));
  }
  await admin.end();
  try { await dataAccess.getNodePgPool().end(); } catch { /* pool 可能已被回收 */ }
}

const failed = results.filter((r) => !r.ok);
console.log(`PERSONAL_AUTH_ISOLATION ${failed.length === 0 ? 'PASS' : 'FAIL'} checks=${results.length} failed=${failed.length}`);
if (failed.length) process.exit(1);
