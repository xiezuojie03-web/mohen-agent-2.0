/**
 * STC-06 H-04 / API-081：观看进度（public.watch_sessions）Repository。
 * 作用域：本人（control.current_app_user_id()）+ 精确 work_id + 精确 revision_id + device_scope。
 * 安全：事务内 SET LOCAL ROLE mohen_app_runtime + 会话 token；RLS 再次限定 owner_user_id；
 *       Runtime 无 DELETE；历史缺 Owner/Revision 的行已隔离到 public.watch_sessions_legacy_unattributed，不在此读取。
 * 资格：本 Repository 不自行判断 WATCH 资格；Route 层在每次读写前调用 listWatchEligible() 重新核验
 *       当前 consumer 资格/权利/撤权状态，未通过即拒绝（不落库）。
 * 并发与幂等：expected_version 乐观并发（0 表示仅新建）；同 idempotencyKey + 同 digest 回放不递增版本，
 *             同 key 异 digest 抛 IDEMPOTENCY_KEY_REUSED。
 */
import { createHash } from 'node:crypto';
import { createAppTransaction } from './app-transaction.mjs';

export const WATCH_PLAYHEAD_UNITS = ['CHAPTER_INDEX', 'MEDIA_SECONDS'];
export const WATCH_DEFAULT_DEVICE_SCOPE = 'default';
export const WATCH_DEVICE_SCOPE_RE = /^[A-Za-z0-9_-]{1,64}$/;
export const WATCH_CHAPTER_REF_MAX = 128;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const COLUMNS =
  'watch_session_id::text as watch_session_id, work_id::text as work_id, revision_id::text as revision_id, ' +
  'chapter_ref, playhead::text as playhead, playhead_unit, device_scope, row_version::text as row_version, ' +
  'last_write_key::text as last_write_key, last_write_digest, updated_at::text as updated_at';

function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

function shape(row) {
  if (!row) return null;
  const playhead = Number(row.playhead);
  return {
    id: row.watch_session_id,
    workId: row.work_id,
    revisionId: row.revision_id,
    chapterRef: row.chapter_ref ?? null,
    playhead: Number.isFinite(playhead) ? playhead : 0,
    playheadUnit: row.playhead_unit,
    deviceScope: row.device_scope,
    rowVersion: Number(row.row_version),
    updatedAt: row.updated_at,
  };
}

export function validWatchPlayhead(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function validateTarget(input) {
  const workId = typeof input?.workId === 'string' ? input.workId.trim() : '';
  const revisionId = typeof input?.revisionId === 'string' ? input.revisionId.trim() : '';
  if (!UUID_RE.test(workId) || !UUID_RE.test(revisionId)) throw new Error('TYPED_REF_INVALID');
  const deviceScope = input?.deviceScope === undefined || input?.deviceScope === null
    ? WATCH_DEFAULT_DEVICE_SCOPE
    : String(input.deviceScope).trim();
  if (!WATCH_DEVICE_SCOPE_RE.test(deviceScope)) throw new Error('TYPED_REF_INVALID');
  return { workId, revisionId, deviceScope };
}

function validateSave(input) {
  const { workId, revisionId, deviceScope } = validateTarget(input);
  if (!validWatchPlayhead(input?.playhead)) throw new Error('TYPED_REF_INVALID');
  const playheadUnit = input?.playheadUnit === undefined || input?.playheadUnit === null
    ? 'CHAPTER_INDEX'
    : String(input.playheadUnit);
  if (!WATCH_PLAYHEAD_UNITS.includes(playheadUnit)) throw new Error('TYPED_REF_INVALID');
  let chapterRef = null;
  if (input?.chapterRef !== undefined && input?.chapterRef !== null) {
    if (typeof input.chapterRef !== 'string') throw new Error('TYPED_REF_INVALID');
    const trimmed = input.chapterRef.trim();
    if (trimmed.length < 1 || trimmed.length > WATCH_CHAPTER_REF_MAX) throw new Error('TYPED_REF_INVALID');
    chapterRef = trimmed;
  }
  let expectedVersion = null;
  if (input?.expectedVersion !== undefined && input?.expectedVersion !== null) {
    const parsed = Number(input.expectedVersion);
    if (!Number.isInteger(parsed) || parsed < 0) throw new Error('TYPED_REF_INVALID');
    expectedVersion = parsed;
  }
  let idempotencyKey = null;
  if (input?.idempotencyKey !== undefined && input?.idempotencyKey !== null) {
    if (typeof input.idempotencyKey !== 'string' || !UUID_RE.test(input.idempotencyKey)) {
      throw new Error('TYPED_REF_INVALID');
    }
    idempotencyKey = input.idempotencyKey;
  }
  const digest = sha256(JSON.stringify({
    endpoint: 'POST /api/watch/sessions',
    workId,
    revisionId,
    deviceScope,
    chapterRef,
    playhead: input.playhead,
    playheadUnit,
  }));
  return { workId, revisionId, deviceScope, chapterRef, playhead: input.playhead, playheadUnit, expectedVersion, idempotencyKey, digest };
}

export function createWatchSessionRepository(pool) {
  const transaction = createAppTransaction(pool, 'WATCH_IDENTITY_SESSION_REQUIRED');

  async function readProgress(sessionToken, input) {
    const target = validateTarget(input);
    return transaction(sessionToken, async (client) => {
      const { rows } = await client.query(
        `select ${COLUMNS} from public.watch_sessions ` +
        'where owner_user_id = control.current_app_user_id() and work_id = $1::uuid ' +
        'and revision_id = $2::uuid and device_scope = $3 limit 1',
        [target.workId, target.revisionId, target.deviceScope],
      );
      return { item: shape(rows[0]) };
    });
  }

  async function listOwnProgress(sessionToken, options = {}) {
    const requested = Number.isInteger(options.limit) ? options.limit : 20;
    const limit = Math.max(1, Math.min(50, requested));
    return transaction(sessionToken, async (client) => {
      const { rows } = await client.query(
        `select ${COLUMNS} from public.watch_sessions ` +
        'where owner_user_id = control.current_app_user_id() ' +
        'order by updated_at desc, watch_session_id limit $1',
        [limit],
      );
      return { items: rows.map(shape) };
    });
  }

  async function saveProgress(sessionToken, input) {
    const target = validateSave(input);
    try {
      return await transaction(sessionToken, async (client) => {
        const { rows } = await client.query(
          `select ${COLUMNS} from public.watch_sessions ` +
          'where owner_user_id = control.current_app_user_id() and work_id = $1::uuid ' +
          'and revision_id = $2::uuid and device_scope = $3 for update',
          [target.workId, target.revisionId, target.deviceScope],
        );
        const existing = rows[0];
        if (existing) {
          if (target.idempotencyKey && existing.last_write_key === target.idempotencyKey) {
            if (existing.last_write_digest !== target.digest) throw new Error('IDEMPOTENCY_KEY_REUSED');
            const item = shape(existing);
            return { item, rowVersion: item.rowVersion, replayed: true };
          }
          const current = shape(existing);
          if (target.expectedVersion !== null && current.rowVersion !== target.expectedVersion) {
            throw new Error('VERSION_CONFLICT');
          }
          const { rows: updated } = await client.query(
            `update public.watch_sessions set chapter_ref = $2, playhead = $3::numeric, playhead_unit = $4, ` +
            'row_version = row_version + 1, last_write_key = $5::uuid, last_write_digest = $6, updated_at = now() ' +
            `where watch_session_id = $1::uuid returning ${COLUMNS}`,
            [current.id, target.chapterRef, target.playhead, target.playheadUnit, target.idempotencyKey, target.digest],
          );
          const item = shape(updated[0]);
          return { item, rowVersion: item.rowVersion, replayed: false };
        }
        if (target.expectedVersion !== null && target.expectedVersion !== 0) {
          throw new Error('VERSION_CONFLICT');
        }
        const { rows: inserted } = await client.query(
          'insert into public.watch_sessions ' +
          '(owner_user_id, work_id, revision_id, chapter_ref, playhead, playhead_unit, device_scope, last_write_key, last_write_digest) ' +
          'values (control.current_app_user_id(), $1::uuid, $2::uuid, $3, $4::numeric, $5, $6, $7::uuid, $8) ' +
          `returning ${COLUMNS}`,
          [target.workId, target.revisionId, target.chapterRef, target.playhead, target.playheadUnit,
            target.deviceScope, target.idempotencyKey, target.digest],
        );
        const item = shape(inserted[0]);
        return { item, rowVersion: item.rowVersion, replayed: false };
      });
    } catch (error) {
      if (error && typeof error === 'object' && error.code === '23505') throw new Error('VERSION_CONFLICT');
      throw error;
    }
  }

  return { readProgress, listOwnProgress, saveProgress };
}
