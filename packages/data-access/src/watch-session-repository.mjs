/**
 * STC-06 H-04 / API-081：观看进度（public.watch_sessions）Repository。
 * 作用域：本人（control.current_app_user_id()）+ 精确 work_id + 精确 revision_id + device_scope。
 * 安全：事务内 SET LOCAL ROLE mohen_app_runtime + 会话 token；RLS 再次限定 owner_user_id；
 *       Runtime 无 DELETE；历史缺 Owner/Revision 的行已隔离到 public.watch_sessions_legacy_unattributed，不在此读取。
 * 资格：本 Repository 不自行判断 WATCH 资格；Route 层在每次读写前调用 listWatchEligible() 重新核验
 *       当前 consumer 资格/权利/撤权状态，未通过即拒绝（不落库）。
 * 并发与幂等：expected_version 乐观并发（0 表示新建）；同 idempotencyKey + 同 digest 回放不递增版本，
 *             同 key 异 digest 抛 IDEMPOTENCY_KEY_REUSED；每次带 key 的写入在
 *             public.watch_session_mutation_receipts 追加一行幂等回执（不保存当前 playhead 作为第二进度源）。
 * WAT-017 / WAT-019 / XWK-015（迁移 20261222180000）：
 *       SAVE_POSITION 仅允许 ACTIVE；END_SESSION 同事务保存最终位置、写 ended_at、session_state=ENDED、
 *       exit_reason=USER_END、completion_state 保持 NOT_MARKED 并写回执；ENDED 不可被 SAVE_POSITION 复活；
 *       用户再次明确继续（expected_version=0）时新建 ACTIVE 行，ENDED 历史保留。
 */
import { createHash } from 'node:crypto';
import { createAppTransaction } from './app-transaction.mjs';

export const WATCH_PLAYHEAD_UNITS = ['CHAPTER_INDEX', 'MEDIA_SECONDS'];
export const WATCH_DEFAULT_DEVICE_SCOPE = 'default';
export const WATCH_DEVICE_SCOPE_RE = /^[A-Za-z0-9_-]{1,64}$/;
export const WATCH_CHAPTER_REF_MAX = 128;
export const WATCH_SESSION_ACTIONS = ['SAVE_POSITION', 'END_SESSION'];
export const WATCH_SESSION_STATES = ['ACTIVE', 'ENDED'];
export const WATCH_COMPLETION_STATES = ['NOT_MARKED', 'USER_MARKED_COMPLETE'];
export const WATCH_EXIT_REASONS = ['USER_END', 'USER_MARKED_COMPLETE'];

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const COLUMNS =
  'watch_session_id::text as watch_session_id, work_id::text as work_id, revision_id::text as revision_id, ' +
  'chapter_ref, playhead::text as playhead, playhead_unit, device_scope, row_version::text as row_version, ' +
  'last_write_key::text as last_write_key, last_write_digest, session_state, ended_at::text as ended_at, ' +
  'completion_state, exit_reason, updated_at::text as updated_at';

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
    sessionState: row.session_state ?? 'ACTIVE',
    endedAt: row.ended_at ?? null,
    completionState: row.completion_state ?? 'NOT_MARKED',
    exitReason: row.exit_reason ?? null,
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
  const action = input?.action === undefined || input?.action === null || input?.action === ''
    ? 'SAVE_POSITION'
    : String(input.action);
  if (!WATCH_SESSION_ACTIONS.includes(action)) throw new Error('ACTION_NOT_ALLOWED');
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
  if (action === 'END_SESSION') {
    if (expectedVersion === null) throw new Error('VERSION_REQUIRED');
    if (!idempotencyKey) throw new Error('IDEMPOTENCY_KEY_REQUIRED');
  }
  const digest = sha256(JSON.stringify({
    endpoint: 'POST /api/watch/sessions',
    action,
    workId,
    revisionId,
    deviceScope,
    chapterRef,
    playhead: input.playhead,
    playheadUnit,
  }));
  return {
    action,
    workId,
    revisionId,
    deviceScope,
    chapterRef,
    playhead: input.playhead,
    playheadUnit,
    expectedVersion,
    idempotencyKey,
    digest,
  };
}

// 幂等回执仅保存请求指纹/动作/结果版本与最小状态快照，不保存 playhead/chapter_ref 等当前进度，不成为第二进度源。
function receiptSnapshot(action, item) {
  return {
    action,
    work_id: item.workId,
    revision_id: item.revisionId,
    device_scope: item.deviceScope,
    row_version: item.rowVersion,
    session_state: item.sessionState,
    ended_at: item.endedAt ?? null,
    completion_state: item.completionState,
    exit_reason: item.exitReason ?? null,
  };
}

async function appendReceipt(client, { sessionId, idempotencyKey, action, digest, item }) {
  if (!idempotencyKey) return null;
  const snapshot = receiptSnapshot(action, item);
  try {
    const { rows } = await client.query(
      'insert into public.watch_session_mutation_receipts ' +
      '(owner_user_id, principal_id, watch_session_id, idempotency_key, action, request_fingerprint, result_version, response_snapshot) ' +
      'values (control.current_app_user_id(), identity.current_app_principal_id(), $1::uuid, $2::uuid, $3, $4, $5, $6::jsonb) ' +
      'returning receipt_id::text as receipt_id',
      [sessionId, idempotencyKey, action, digest, item.rowVersion, JSON.stringify(snapshot)],
    );
    return rows[0]?.receipt_id ?? null;
  } catch (error) {
    if (error && typeof error === 'object' && error.code === '23505') throw new Error('IDEMPOTENCY_KEY_REUSED');
    throw error;
  }
}

export function createWatchSessionRepository(pool) {
  const transaction = createAppTransaction(pool, 'WATCH_IDENTITY_SESSION_REQUIRED');

  async function readProgress(sessionToken, input) {
    const target = validateTarget(input);
    return transaction(sessionToken, async (client) => {
      const { rows } = await client.query(
        `select ${COLUMNS} from public.watch_sessions ` +
        'where owner_user_id = control.current_app_user_id() and work_id = $1::uuid ' +
        'and revision_id = $2::uuid and device_scope = $3 ' +
        "order by (session_state = 'ACTIVE') desc, updated_at desc, watch_session_id desc limit 1",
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
        'order by (session_state = \'ACTIVE\') desc, updated_at desc, watch_session_id limit $1',
        [limit],
      );
      return { items: rows.map(shape) };
    });
  }

  async function saveProgress(sessionToken, input) {
    const target = validateSave(input);
    try {
      return await transaction(sessionToken, async (client) => {
        // 幂等回执优先：同本人 + 同 idempotency_key 重放原回执（同摘要）或拒绝（异摘要）。
        if (target.idempotencyKey) {
          const { rows: receipts } = await client.query(
            'select receipt_id::text as receipt_id, action, request_fingerprint, result_version::text as result_version, ' +
            'response_snapshot from public.watch_session_mutation_receipts ' +
            'where owner_user_id = control.current_app_user_id() and idempotency_key = $1::uuid limit 1',
            [target.idempotencyKey],
          );
          const receipt = receipts[0];
          if (receipt) {
            if (receipt.request_fingerprint !== target.digest) throw new Error('IDEMPOTENCY_KEY_REUSED');
            const snapshot = receipt.response_snapshot && typeof receipt.response_snapshot === 'object'
              ? receipt.response_snapshot
              : {};
            // 回执不含当前进度（playhead/chapter_ref）；回放只返回原动作结果版本与最小状态快照。
            return {
              item: null,
              replay: snapshot,
              rowVersion: Number(snapshot.row_version ?? receipt.result_version),
              replayed: true,
              action: receipt.action,
              receiptId: receipt.receipt_id,
            };
          }
        }

        const { rows } = await client.query(
          `select ${COLUMNS} from public.watch_sessions ` +
          'where owner_user_id = control.current_app_user_id() and work_id = $1::uuid ' +
          "and revision_id = $2::uuid and device_scope = $3 and session_state = 'ACTIVE' for update",
          [target.workId, target.revisionId, target.deviceScope],
        );
        const active = rows[0];

        if (active) {
          if (target.idempotencyKey && active.last_write_key === target.idempotencyKey) {
            if (active.last_write_digest !== target.digest) throw new Error('IDEMPOTENCY_KEY_REUSED');
            const item = shape(active);
            return { item, rowVersion: item.rowVersion, replayed: true, action: target.action };
          }
          const current = shape(active);
          if (target.expectedVersion !== null && current.rowVersion !== target.expectedVersion) {
            throw new Error('VERSION_CONFLICT');
          }
          if (target.action === 'END_SESSION') {
            const { rows: ended } = await client.query(
              `update public.watch_sessions set chapter_ref = $2, playhead = $3::numeric, playhead_unit = $4, ` +
              "session_state = 'ENDED', ended_at = now(), completion_state = 'NOT_MARKED', exit_reason = 'USER_END', " +
              'row_version = row_version + 1, last_write_key = $5::uuid, last_write_digest = $6, updated_at = now() ' +
              `where watch_session_id = $1::uuid returning ${COLUMNS}`,
              [current.id, target.chapterRef, target.playhead, target.playheadUnit, target.idempotencyKey, target.digest],
            );
            const item = shape(ended[0]);
            const receiptId = await appendReceipt(client, {
              sessionId: item.id,
              idempotencyKey: target.idempotencyKey,
              action: target.action,
              digest: target.digest,
              item,
            });
            return { item, rowVersion: item.rowVersion, replayed: false, action: target.action, receiptId };
          }
          const { rows: updated } = await client.query(
            `update public.watch_sessions set chapter_ref = $2, playhead = $3::numeric, playhead_unit = $4, ` +
            'row_version = row_version + 1, last_write_key = $5::uuid, last_write_digest = $6, updated_at = now() ' +
            `where watch_session_id = $1::uuid returning ${COLUMNS}`,
            [current.id, target.chapterRef, target.playhead, target.playheadUnit, target.idempotencyKey, target.digest],
          );
          const item = shape(updated[0]);
          const receiptId = await appendReceipt(client, {
            sessionId: item.id,
            idempotencyKey: target.idempotencyKey,
            action: target.action,
            digest: target.digest,
            item,
          });
          return { item, rowVersion: item.rowVersion, replayed: false, action: target.action, receiptId };
        }

        // 当前作用域没有 ACTIVE 行：查 ENDED 历史决定拒绝/重复结束/显式继续。
        const { rows: endedRows } = await client.query(
          `select ${COLUMNS} from public.watch_sessions ` +
          'where owner_user_id = control.current_app_user_id() and work_id = $1::uuid ' +
          "and revision_id = $2::uuid and device_scope = $3 and session_state = 'ENDED' " +
          'order by updated_at desc, watch_session_id desc limit 1 for update',
          [target.workId, target.revisionId, target.deviceScope],
        );
        const ended = shape(endedRows[0]);

        if (target.action === 'END_SESSION') {
          if (ended) {
            if (ended.rowVersion !== target.expectedVersion) throw new Error('VERSION_CONFLICT');
            const receiptId = await appendReceipt(client, {
              sessionId: ended.id,
              idempotencyKey: target.idempotencyKey,
              action: target.action,
              digest: target.digest,
              item: ended,
            });
            return {
              item: ended,
              rowVersion: ended.rowVersion,
              replayed: true,
              alreadyEnded: true,
              action: target.action,
              receiptId,
            };
          }
          if (target.expectedVersion !== 0) throw new Error('VERSION_CONFLICT');
          const { rows: insertedEnded } = await client.query(
            'insert into public.watch_sessions ' +
            '(owner_user_id, work_id, revision_id, chapter_ref, playhead, playhead_unit, device_scope, ' +
            'session_state, ended_at, completion_state, exit_reason, last_write_key, last_write_digest) ' +
            'values (control.current_app_user_id(), $1::uuid, $2::uuid, $3, $4::numeric, $5, $6, ' +
            "'ENDED', now(), 'NOT_MARKED', 'USER_END', $7::uuid, $8) " +
            `returning ${COLUMNS}`,
            [target.workId, target.revisionId, target.chapterRef, target.playhead, target.playheadUnit,
              target.deviceScope, target.idempotencyKey, target.digest],
          );
          const item = shape(insertedEnded[0]);
          const receiptId = await appendReceipt(client, {
            sessionId: item.id,
            idempotencyKey: target.idempotencyKey,
            action: target.action,
            digest: target.digest,
            item,
          });
          return { item, rowVersion: item.rowVersion, replayed: false, action: target.action, receiptId };
        }

        // SAVE_POSITION：存在 ENDED 历史时不得复活旧行；仅 expected_version=0 视为用户明确继续并新建 ACTIVE。
        if (ended) {
          if (target.expectedVersion === null) throw new Error('SESSION_ENDED');
          if (target.expectedVersion !== 0) throw new Error('VERSION_CONFLICT');
        } else if (target.expectedVersion !== null && target.expectedVersion !== 0) {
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
        const receiptId = await appendReceipt(client, {
          sessionId: item.id,
          idempotencyKey: target.idempotencyKey,
          action: target.action,
          digest: target.digest,
          item,
        });
        return { item, rowVersion: item.rowVersion, replayed: false, action: target.action, receiptId };
      });
    } catch (error) {
      if (error && typeof error === 'object' && error.code === '23505') throw new Error('VERSION_CONFLICT');
      throw error;
    }
  }

  return { readProgress, listOwnProgress, saveProgress };
}
