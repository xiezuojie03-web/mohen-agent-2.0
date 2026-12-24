/**
 * G6 Studio→Personal 连接适配与个人副本（B3 §11.7.14 / XWK-007 / XWK-018；Batch-12 WP-G6-07）。
 *
 * 约束：
 * - Reference 默认：只保存精确 TypedRef@Revision 与最小来源摘要（标题），不复制源正文；
 *   每次读取经 personal.typed_ref_state 重新核验源 Project 可见性/当前 Revision。
 * - Copy 显式：仅由用户明确动作触发，且源权利 rights_by_action.retain 必须显式为 allowed；
 *   生成独立 Personal-owned 副本（personal.personal_copies）并记录来源谱系与复制时权利快照。
 * - 删除副本/收藏只解除 Personal 关系，绝不删除或修改 Studio 源对象；不写入 Knowledge/World 真源。
 * - Owner 只来自可信 Session → Principal；幂等回执写 personal.write_receipts。
 */
import { createHash } from 'node:crypto';
import { createAppTransaction } from './app-transaction.mjs';
import { normalizeRightsSnapshot } from './rights-actions.mjs';

const MAX_LIST = 200;

export const STUDIO_SOURCE_KINDS = Object.freeze({
  studio_research_collection: 'research_collection',
  studio_reading_note: 'reading_note',
});

const DB_REASONS = [
  'TYPED_REF_INVALID', 'SOURCE_REVISION_INVALID', 'SOURCE_NOT_VISIBLE', 'SOURCE_REVISION_CHANGED',
  'SOURCE_RIGHTS_NOT_ALLOWED', 'VERSION_CONFLICT', 'IDEMPOTENCY_KEY_REUSED', 'RESOURCE_NOT_FOUND',
  'IDENTITY_NOT_READY', 'PRINCIPAL_MISMATCH',
];

const SAVE_COLUMNS =
  'save_id::text as id, source_type, source_id, source_revision, relation_type, status, label_snapshot, ' +
  'row_version::text as row_version, created_at::text as created_at, updated_at::text as updated_at, deleted_at::text as deleted_at';
const COPY_COLUMNS =
  'copy_id::text as id, source_type, source_id, source_revision, source_revision_no, ' +
  'source_project_id::text as source_project_id, title, copy_text, copy_payload, rights_snapshot, ' +
  'provenance, status, row_version::text as row_version, created_at::text as created_at, ' +
  'updated_at::text as updated_at, deleted_at::text as deleted_at';

function digestOf(value) {
  return createHash('sha256').update(JSON.stringify(value ?? null)).digest('hex');
}

function parseJson(value) {
  if (typeof value === 'string') {
    try { return JSON.parse(value); } catch { return null; }
  }
  return value;
}

function shapeSave(row) {
  return {
    id: row.id,
    sourceType: row.source_type,
    sourceId: row.source_id,
    sourceRevision: row.source_revision,
    relationType: row.relation_type,
    status: row.status,
    labelSnapshot: row.label_snapshot ?? null,
    rowVersion: Number(row.row_version),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function shapeCopy(row) {
  return {
    id: row.id,
    sourceType: row.source_type,
    sourceId: row.source_id,
    sourceRevision: row.source_revision,
    sourceRevisionNo: row.source_revision_no == null ? null : Number(row.source_revision_no),
    sourceProjectId: row.source_project_id ?? null,
    title: row.title ?? null,
    copyText: row.copy_text ?? null,
    copyPayload: parseJson(row.copy_payload) ?? {},
    rightsSnapshot: parseJson(row.rights_snapshot) ?? {},
    provenance: parseJson(row.provenance) ?? {},
    status: row.status,
    rowVersion: Number(row.row_version),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    sourceState: row.source_state ?? undefined,
  };
}

function translate(error) {
  const message = error instanceof Error ? error.message : '';
  if (message.includes('invalid input syntax for type uuid')) return new Error('TYPED_REF_INVALID');
  if (message.includes('duplicate key value')) return new Error('VERSION_CONFLICT');
  for (const reason of DB_REASONS) {
    if (message.includes(reason)) return new Error(reason);
  }
  return new Error('PERSONAL_SERVICE_UNAVAILABLE');
}

async function principalOf(client) {
  const { rows } = await client.query(
    'select principal_id::text as principal_id from identity.ensure_current_principal()',
  );
  if (!rows[0]?.principal_id) throw new Error('IDENTITY_NOT_READY');
  return rows[0].principal_id;
}

function summaryOf(row) {
  const payload = row.payload && typeof row.payload === 'object' && !Array.isArray(row.payload) ? row.payload : {};
  const rawTitle = typeof payload.title === 'string' && payload.title.trim() ? payload.title.trim() : null;
  const rawText = row.asset_kind === 'reading_note'
    ? (typeof payload.body === 'string' ? payload.body : typeof payload.note === 'string' ? payload.note : null)
    : (typeof payload.summary === 'string' ? payload.summary : null);
  return {
    title: rawTitle ? rawTitle.slice(0, 200) : null,
    text: typeof rawText === 'string' ? rawText.slice(0, 4000) : null,
  };
}

function validateInput(input) {
  const sourceRef = input?.sourceRef ?? {};
  const sourceType = String(sourceRef.sourceType ?? '');
  const sourceId = String(sourceRef.sourceId ?? '');
  const sourceRevision = String(sourceRef.sourceRevision ?? '');
  if (!Object.prototype.hasOwnProperty.call(STUDIO_SOURCE_KINDS, sourceType)) throw new Error('TYPED_REF_INVALID');
  if (!sourceId || !sourceRevision) throw new Error('TYPED_REF_INVALID');
  return { sourceType, sourceId, sourceRevision, expectedKind: STUDIO_SOURCE_KINDS[sourceType] };
}

async function loadStudioSource(client, { sourceType, sourceId, sourceRevision, expectedKind }) {
  // Studio 源只读：项目归属与精确修订同时核对（Studio RLS 亦为 Owner-only）。
  const { rows } = await client.query(
    'select h.asset_id::text as asset_id, h.project_id::text as project_id, h.asset_kind, ' +
    'h.current_revision_id::text as current_revision_id, r.revision_id::text as revision_id, ' +
    'r.revision_no, r.payload, r.rights_by_action, r.content_state, r.access_state ' +
    'from studio.asset_heads h ' +
    'join studio.projects p on p.project_id = h.project_id ' +
    'join studio.asset_revisions r on r.asset_id = h.asset_id and r.revision_id = $2::uuid ' +
    'where h.asset_id = $1::uuid and h.asset_kind = $3 ' +
    'and p.owner_user_id = control.current_app_user_id() ' +
    'limit 1',
    [sourceId, sourceRevision, expectedKind],
  );
  const row = rows[0];
  if (!row) throw new Error('SOURCE_NOT_VISIBLE');
  const state = row.current_revision_id === row.revision_id ? 'VALID' : 'SOURCE_REVISION_CHANGED';
  return { ...row, sourceType, sourceState: state };
}

export function createStudioPersonalRepository(pool) {
  const transaction = createAppTransaction(pool, 'PERSONAL_SERVICE_UNAVAILABLE');
  const guarded = async (sessionToken, operation) => {
    try {
      return await transaction(sessionToken, operation);
    } catch (error) {
      throw translate(error);
    }
  };

  return {
    /** 显式建立 Studio→Personal 连接：REFERENCE（默认，仅引用）或 COPY（需源权利 retain=allowed）。 */
    async createConnection(sessionToken, input) {
      const action = input?.action;
      if (action !== 'REFERENCE' && action !== 'COPY') throw new Error('TYPED_REF_INVALID');
      const { sourceType, sourceId, sourceRevision, expectedKind } = validateInput(input);
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const source = await loadStudioSource(client, { sourceType, sourceId, sourceRevision, expectedKind });
        if (source.sourceState !== 'VALID') throw new Error('SOURCE_REVISION_CHANGED');
        const idempotencyKey = input.idempotencyKey || null;
        const endpoint = action === 'REFERENCE'
          ? 'POST /api/personal/studio-refs/REFERENCE'
          : 'POST /api/personal/studio-refs/COPY';
        const digest = digestOf({ action, sourceType, sourceId, sourceRevision });
        const resourceType = action === 'REFERENCE' ? 'personal_save' : 'personal_copy';

        if (idempotencyKey) {
          const { rows } = await client.query(
            'select request_digest, resource_id::text as resource_id from personal.write_receipts ' +
            'where endpoint = $1 and idempotency_key = $2::uuid',
            [endpoint, idempotencyKey],
          );
          if (rows.length) {
            if (rows[0].request_digest !== digest) throw new Error('IDEMPOTENCY_KEY_REUSED');
            if (action === 'REFERENCE') {
              const { rows: found } = await client.query(
                `select ${SAVE_COLUMNS}, personal.typed_ref_state(source_type, source_id, source_revision) as source_state ` +
                'from personal.personal_saves where save_id = $1::uuid',
                [rows[0].resource_id],
              );
              if (!found[0]) throw new Error('RESOURCE_NOT_FOUND');
              return {
                mode: 'REFERENCE', save: shapeSave(found[0]), sourceState: found[0].source_state,
                replayed: true, receiptId: rows[0].resource_id,
              };
            }
            const { rows: found } = await client.query(
              `select ${COPY_COLUMNS}, personal.typed_ref_state(source_type, source_id, source_revision) as source_state ` +
              'from personal.personal_copies where copy_id = $1::uuid',
              [rows[0].resource_id],
            );
            if (!found[0]) throw new Error('RESOURCE_NOT_FOUND');
            return {
              mode: 'COPY', copy: shapeCopy(found[0]), sourceState: found[0].source_state,
              replayed: true, receiptId: rows[0].resource_id,
            };
          }
        }

        let result;
        if (action === 'REFERENCE') {
          // Reference 默认：只保存精确 TypedRef@Revision 与最小来源摘要（标题），不复制正文。
          const summary = summaryOf(source);
          const { rows } = await client.query(
            'insert into personal.personal_saves (principal_id, source_type, source_id, source_revision, relation_type, label_snapshot) ' +
            'values ($1::uuid, $2, $3, $4, \'BOOKMARK\', $5) ' +
            'returning save_id::text as id, source_type, source_id, source_revision, relation_type, status, label_snapshot, ' +
            'row_version::text as row_version, created_at::text as created_at, updated_at::text as updated_at',
            [principalId, sourceType, sourceId, sourceRevision, summary.title],
          );
          result = {
            mode: 'REFERENCE',
            save: shapeSave(rows[0]),
            resourceId: rows[0].id,
            sourceState: 'VALID',
          };
        } else {
          // Copy 显式：源权利必须显式允许 retain；独立 Personal-owned 副本保存来源谱系与权利快照。
          const rights = normalizeRightsSnapshot(source.rights_by_action);
          if (rights.actions.retain !== 'allowed') throw new Error('SOURCE_RIGHTS_NOT_ALLOWED');
          const summary = summaryOf(source);
          const rightsSnapshot = { schema: rights.schema, ...rights.actions };
          const provenance = {
            action: 'EXPLICIT_USER_COPY',
            policy: 'B3-11.7.14',
            copiedFrom: {
              sourceType,
              sourceId,
              sourceRevision,
              sourceRevisionNo: source.revision_no ?? null,
              sourceProjectId: source.project_id,
              sourceAssetKind: source.asset_kind,
            },
            rightsBasis: { action: 'retain', value: 'allowed', schema: rights.schema },
            note: '仅用户明确动作触发；独立个人副本，不随源更新；删除副本不删除 Studio 源对象；不作为 Knowledge/World 事实。',
          };
          const { rows } = await client.query(
            'insert into personal.personal_copies ' +
            '(principal_id, source_type, source_id, source_revision, source_revision_no, source_project_id, ' +
            'title, copy_text, copy_payload, rights_snapshot, provenance) ' +
            'values ($1::uuid, $2, $3, $4, $5, $6::uuid, $7, $8, $9::jsonb, $10::jsonb, $11::jsonb) ' +
            'returning copy_id::text as id, source_type, source_id, source_revision, source_revision_no, ' +
            'source_project_id::text as source_project_id, title, copy_text, copy_payload, rights_snapshot, ' +
            'provenance, status, row_version::text as row_version, created_at::text as created_at, ' +
            'updated_at::text as updated_at, deleted_at::text as deleted_at',
            [
              principalId, sourceType, sourceId, sourceRevision, source.revision_no ?? null,
              source.project_id ?? null, summary.title, summary.text,
              JSON.stringify(source.payload ?? {}), JSON.stringify(rightsSnapshot), JSON.stringify(provenance),
            ],
          );
          result = {
            mode: 'COPY',
            copy: shapeCopy({ ...rows[0], source_state: 'VALID' }),
            resourceId: rows[0].id,
            sourceState: 'VALID',
          };
        }

        if (idempotencyKey) {
          await client.query(
            'insert into personal.write_receipts (principal_id, endpoint, idempotency_key, request_digest, resource_type, resource_id) ' +
            'values (identity.current_app_principal_id(), $1, $2::uuid, $3, $4, $5::uuid) on conflict do nothing',
            [endpoint, idempotencyKey, digest, resourceType, result.resourceId],
          );
        }
        return { ...result, replayed: false, receiptId: result.resourceId };
      });
    },

    /** 个人副本列表：每次读取经 typed_ref_state 重验来源状态（仅提示，不假定永久授权）。 */
    async listCopies(sessionToken) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          `select ${COPY_COLUMNS}, personal.typed_ref_state(source_type, source_id, source_revision) as source_state ` +
          'from personal.personal_copies where deleted_at is null ' +
          'order by updated_at desc limit ' + MAX_LIST,
        );
        return rows.map((row) => shapeCopy(row));
      });
    },

    /** 删除个人副本：仅软删除本人副本，不删除、不修改 Studio 源对象。 */
    async removeCopy(sessionToken, copyId, expectedVersion) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          'update personal.personal_copies set status = \'DELETED\', deleted_at = now(), ' +
          'row_version = row_version + 1, updated_at = now() ' +
          'where copy_id = $1::uuid and deleted_at is null and row_version = $2::bigint ' +
          'and principal_id = identity.current_app_principal_id() ' +
          'returning copy_id::text as id, source_type, source_id, source_revision, source_revision_no, ' +
          'source_project_id::text as source_project_id, title, copy_text, copy_payload, rights_snapshot, ' +
          'provenance, status, row_version::text as row_version, created_at::text as created_at, ' +
          'updated_at::text as updated_at, deleted_at::text as deleted_at',
          [copyId, expectedVersion],
        );
        if (!rows.length) {
          const { rows: probe } = await client.query(
            'select 1 from personal.personal_copies where copy_id = $1::uuid and deleted_at is null ' +
            'and principal_id = identity.current_app_principal_id() limit 1',
            [copyId],
          );
          throw new Error(probe.length ? 'VERSION_CONFLICT' : 'RESOURCE_NOT_FOUND');
        }
        return shapeCopy(rows[0]);
      });
    },
  };
}
