/**
 * PER-023 / PD-08 个人数据删除与关系清理服务。
 *
 * 依据：B3 §11.7.13、API_TOOL_CONTRACT §10.1、PERSISTENCE_BINDING_CONTRACT §6.5。
 * 约束：
 * - 范围区分单对象（ITEM：SAVE/COLLECTION/ACTION_NOTE/TAG）与整个 Personal 空间（PERSONAL_SPACE）；
 *   账户停用/注销属于身份服务，不在本服务范围，预览单列并如实说明未实现；
 * - 执行前必须预览并二次确认（preview_digest 一致），预览变化返回 PREVIEW_MISMATCH；
 * - 先阻断新消费并撤销未终结 Grant，再按依赖顺序经受控 SECURITY DEFINER 函数清理
 *   Personal 自有对象/关系/偏好；Runtime 不获得主对象表 DELETE；
 * - 只清理本人对象；Studio/EXP/WATCH/Knowledge/World 源对象、项目原件、证据链、发布指针与
 *   其他 Principal 资产不被触碰；
 * - LegalHold/RetentionHold 活动时整体 BLOCKED 或按类别 PARTIAL 暂留，绝不静默跳过；
 * - 回执区分 COMPLETED / PARTIAL / BLOCKED / FAILED 与重试 RETRY；备份副本如实标注等待备份周期；
 * - 所有请求/回执幂等可追溯，部分完成不以单一 success 掩盖。
 */
import { randomUUID } from 'node:crypto';
import { createAppTransaction } from './app-transaction.mjs';
import { digestOf } from './personal-export-package.mjs';

const ENDPOINT_CREATE = 'POST /api/personal/deletions';
const MAX_LIST = 50;
const DELETION_REASON_CODE = 'PERSONAL_DATA_DELETION';

const ITEM_TYPES = ['SAVE', 'COLLECTION', 'ACTION_NOTE', 'TAG'];
const ITEM_CATEGORY = Object.freeze({
  SAVE: 'SAVES',
  COLLECTION: 'COLLECTIONS',
  ACTION_NOTE: 'ACTION_NOTES',
  TAG: 'TAGS',
});
const CONTENT_HOLD_SCOPES = ['SAVES', 'COLLECTIONS', 'ACTION_NOTES', 'TAGS', 'PREFERENCES', 'EXPERIENCE'];

const DELETION_COLUMNS =
  'deletion_id::text as deletion_id, scope, target_type, target_id::text as target_id, status, ' +
  'preview_digest, confirmation_text, preview_summary, result, row_version::text as row_version, ' +
  'created_at::text as created_at, completed_at::text as completed_at, updated_at::text as updated_at';
const RECEIPT_COLUMNS =
  'receipt_id::text as receipt_id, deletion_id::text as deletion_id, receipt_type, detail, ' +
  'occurred_at::text as occurred_at';

const DB_REASONS = [
  'TYPED_REF_INVALID', 'VERSION_CONFLICT', 'IDEMPOTENCY_KEY_REUSED', 'RESOURCE_NOT_FOUND',
  'IDENTITY_NOT_READY', 'PRINCIPAL_MISMATCH', 'PREVIEW_MISMATCH', 'CONFIRMATION_REQUIRED',
  'ACTION_NOT_ALLOWED', 'PERSONAL_HOLD_BLOCKED', 'DELETION_FAILED',
];

function parseJson(value) {
  if (typeof value === 'string') {
    try { return JSON.parse(value); } catch { return null; }
  }
  return value;
}

function shapeDeletion(row) {
  if (!row) return null;
  return {
    deletionId: row.deletion_id,
    scope: row.scope,
    targetType: row.target_type ?? null,
    targetId: row.target_id ?? null,
    status: row.status,
    previewDigest: row.preview_digest,
    previewSummary: parseJson(row.preview_summary) ?? {},
    result: parseJson(row.result) ?? {},
    rowVersion: Number(row.row_version),
    createdAt: row.created_at,
    completedAt: row.completed_at ?? null,
    updatedAt: row.updated_at,
  };
}

function shapeReceipt(row) {
  if (!row) return null;
  return {
    receiptId: row.receipt_id,
    deletionId: row.deletion_id,
    receiptType: row.receipt_type,
    detail: parseJson(row.detail) ?? {},
    occurredAt: row.occurred_at,
  };
}

function zeroBreakdown() {
  return {
    saves: 0, collections: 0, collectionItems: 0, actionNotes: 0, tags: 0, tagAssignments: 0,
    preferenceCurrent: 0, preferenceEvents: 0,
    interestTopics: 0, interestCandidates: 0, interestRelations: 0,
    resumeItems: 0, journeys: 0, domainEvents: 0, copies: 0,
  };
}

function normalizeBreakdown(raw) {
  const base = zeroBreakdown();
  if (!raw || typeof raw !== 'object') return base;
  for (const key of Object.keys(base)) base[key] = Number(raw[key] ?? 0);
  return base;
}

async function principalOf(client) {
  const { rows } = await client.query(
    'select principal_id::text as principal_id from identity.ensure_current_principal()',
  );
  if (!rows[0]?.principal_id) throw new Error('IDENTITY_NOT_READY');
  return rows[0].principal_id;
}

async function findReceipt(client, endpoint, idempotencyKey, digest) {
  const { rows } = await client.query(
    'select request_digest, resource_id::text as resource_id ' +
    'from personal.write_receipts where endpoint = $1 and idempotency_key = $2::uuid',
    [endpoint, idempotencyKey],
  );
  if (!rows.length) return null;
  if (rows[0].request_digest !== digest) throw new Error('IDEMPOTENCY_KEY_REUSED');
  return rows[0].resource_id;
}

async function insertIdempotencyReceipt(client, endpoint, idempotencyKey, digest, principalId, resourceId) {
  await client.query(
    'insert into personal.write_receipts (principal_id, endpoint, idempotency_key, request_digest, resource_type, resource_id) ' +
    'values ($1::uuid, $2, $3::uuid, $4, $5, $6::uuid) on conflict do nothing',
    [principalId, endpoint, idempotencyKey, digest, 'data_deletion', resourceId],
  );
}

async function insertDeletionReceipt(client, { deletionId, principalId, receiptType, detail }) {
  const { rows } = await client.query(
    'insert into personal.data_deletion_receipts (deletion_id, principal_id, receipt_type, detail) ' +
    'values ($1::uuid, $2::uuid, $3, $4::jsonb) returning ' + RECEIPT_COLUMNS,
    [deletionId, principalId, receiptType, JSON.stringify(detail ?? {})],
  );
  return shapeReceipt(rows[0]);
}

async function listDeletionReceipts(client, deletionId, principalId) {
  const { rows } = await client.query(
    `select ${RECEIPT_COLUMNS} from personal.data_deletion_receipts ` +
    'where deletion_id = $1::uuid and principal_id = $2::uuid order by occurred_at asc, receipt_id asc limit 200',
    [deletionId, principalId],
  );
  return rows.map(shapeReceipt);
}

async function loadDeletionRow(client, deletionId, principalId, forUpdate = false) {
  const { rows } = await client.query(
    `select ${DELETION_COLUMNS} from personal.data_deletion_requests ` +
    `where deletion_id = $1::uuid and principal_id = $2::uuid${forUpdate ? ' for update' : ''}`,
    [deletionId, principalId],
  );
  return rows[0] ?? null;
}

function retainedAuditDescriptions(counts) {
  return [
    {
      key: 'personal_data_grants',
      label: '个人数据授权记录与授权事件',
      count: counts.grants + counts.grantEvents,
      basis: 'PD-08 / SECURITY 审计完整性：撤权后保留最小授权历史（用途/范围/状态/时间），不含被读取的个人正文',
      reviewPath: 'GET /api/personal/grants 与授权事件只读查询；如需更长期治理复核请联系数据治理责任方',
    },
    {
      key: 'write_receipts',
      label: '幂等写入回执',
      count: counts.writeReceipts,
      basis: 'B3 §11.7.7.5 幂等回执最小审计（endpoint/请求摘要/资源 ID），不含个人正文',
      reviewPath: '服务端内部审计核对',
    },
    {
      key: 'data_rights_receipts',
      label: '导出/删除操作回执',
      count: counts.exportRequests + counts.exportReceipts,
      basis: 'PD-02/PD-08 可追溯最小回执（类型/哈希/大小/原因码），不含个人正文',
      reviewPath: 'GET /api/personal/exports 与 GET /api/personal/deletions',
    },
    {
      key: 'preference_change_events',
      label: '偏好变更审计',
      count: 0,
      basis: '随账号级偏好一并删除（不保留为删除阻碍）',
      reviewPath: 'PREFERENCES 范围内与 account_preferences 同时清理',
    },
  ];
}

async function buildPreviewInTx(client, principalId, input, options = {}) {
  const scope = input.scope;
  if (scope !== 'ITEM' && scope !== 'PERSONAL_SPACE') throw new Error('ACTION_NOT_ALLOWED');
  if (scope === 'ITEM') {
    if (!ITEM_TYPES.includes(input.targetType) || typeof input.targetId !== 'string') {
      throw new Error('TYPED_REF_INVALID');
    }
  } else if (input.targetType !== undefined && input.targetType !== null) {
    throw new Error('TYPED_REF_INVALID');
  }

  // 未终结 Grant：先阻断新消费并撤销
  const { rows: grantRows } = await client.query(
    'select grant_id::text as grant_id, status, grant_version::text as grant_version, purpose_code ' +
    'from personal.personal_data_grants where principal_id = $1::uuid ' +
    'and status in (\'REQUESTED\',\'ACTIVE\',\'SUSPENDED\') order by created_at asc, grant_id asc',
    [principalId],
  );
  const grantsToRevoke = grantRows.map((row) => ({
    grantId: row.grant_id,
    status: row.status,
    grantVersion: Number(row.grant_version),
    purposeCode: row.purpose_code,
  }));

  const { rows: countRows } = await client.query(
    'select ' +
    '(select count(*)::int from personal.personal_data_grants where principal_id = $1::uuid) as grants, ' +
    '(select count(*)::int from personal.personal_data_grant_events where principal_id = $1::uuid) as grant_events, ' +
    '(select count(*)::int from personal.write_receipts where principal_id = $1::uuid) as write_receipts, ' +
    '(select count(*)::int from personal.data_export_requests where principal_id = $1::uuid) as export_requests, ' +
    '(select count(*)::int from personal.data_export_receipts where principal_id = $1::uuid) as export_receipts, ' +
    '(select count(*)::int from personal.data_export_requests where principal_id = $1::uuid and package_bytes is not null) as export_packages',
    [principalId],
  );
  const counts = {
    grants: Number(countRows[0]?.grants ?? 0),
    grantEvents: Number(countRows[0]?.grant_events ?? 0),
    writeReceipts: Number(countRows[0]?.write_receipts ?? 0),
    exportRequests: Number(countRows[0]?.export_requests ?? 0),
    exportReceipts: Number(countRows[0]?.export_receipts ?? 0),
  };
  const exportPackagesPresent = Number(countRows[0]?.export_packages ?? 0);

  const { rows: holdRows } = await client.query(
    'select hold_id::text as hold_id, hold_type, scope, reason, authority_ref, placed_by, placed_at::text as placed_at ' +
    'from personal.data_hold_flags where principal_id = $1::uuid and released_at is null order by placed_at asc, hold_id asc',
    [principalId],
  );
  const holds = holdRows.map((row) => ({
    holdId: row.hold_id,
    holdType: row.hold_type,
    scope: row.scope,
    reason: row.reason,
    authorityRef: row.authority_ref,
    placedBy: row.placed_by,
    placedAt: row.placed_at,
  }));
  const holdScopes = [...new Set(holds.map((hold) => hold.scope))];

  let target = null;
  let targetExists = null;
  let estimatedDeletions;
  let relationCount = 0;
  if (scope === 'ITEM') {
    const type = input.targetType;
    if (type === 'SAVE') {
      const { rows } = await client.query(
        'select save_id::text as id, source_type, source_id, source_revision, status, label_snapshot ' +
        'from personal.personal_saves where save_id = $1::uuid and principal_id = $2::uuid and deleted_at is null',
        [input.targetId, principalId],
      );
      const row = rows[0] ?? null;
      if (!row && !options.allowMissingTarget) throw new Error('RESOURCE_NOT_FOUND');
      targetExists = Boolean(row);
      if (row) target = {
        type: 'SAVE', id: row.id,
        label: row.label_snapshot ?? `${row.source_type}@${row.source_id}/${row.source_revision}`,
        sourceType: row.source_type, sourceId: row.source_id, sourceRevision: row.source_revision, status: row.status,
      };
      const { rows: rel } = await client.query(
        'select count(*)::int as n from personal.personal_tag_assignments ' +
        'where principal_id = $1::uuid and target_type = \'SAVE\' and target_id = $2::uuid',
        [principalId, input.targetId],
      );
      relationCount = Number(rel[0]?.n ?? 0);
      estimatedDeletions = { ...zeroBreakdown(), saves: row ? 1 : 0, tagAssignments: relationCount };
    } else if (type === 'COLLECTION') {
      const { rows } = await client.query(
        'select collection_id::text as id, title, status, visibility ' +
        'from personal.personal_collections where collection_id = $1::uuid and principal_id = $2::uuid and deleted_at is null',
        [input.targetId, principalId],
      );
      const row = rows[0] ?? null;
      if (!row && !options.allowMissingTarget) throw new Error('RESOURCE_NOT_FOUND');
      targetExists = Boolean(row);
      if (row) target = { type: 'COLLECTION', id: row.id, label: row.title, status: row.status, visibility: row.visibility };
      const { rows: rel } = await client.query(
        'select (select count(*)::int from personal.personal_collection_items where principal_id = $1::uuid and collection_id = $2::uuid) as items, ' +
        '(select count(*)::int from personal.personal_tag_assignments where principal_id = $1::uuid and target_type = \'COLLECTION\' and target_id = $2::uuid) as assignments',
        [principalId, input.targetId],
      );
      relationCount = Number(rel[0]?.assignments ?? 0);
      estimatedDeletions = {
        ...zeroBreakdown(), collections: row ? 1 : 0,
        collectionItems: row ? Number(rel[0]?.items ?? 0) : 0, tagAssignments: relationCount,
      };
    } else if (type === 'ACTION_NOTE') {
      const { rows } = await client.query(
        'select note_id::text as id, note_title, note_status ' +
        'from personal.personal_action_notes where note_id = $1::uuid and principal_id = $2::uuid and deleted_at is null',
        [input.targetId, principalId],
      );
      const row = rows[0] ?? null;
      if (!row && !options.allowMissingTarget) throw new Error('RESOURCE_NOT_FOUND');
      targetExists = Boolean(row);
      if (row) target = { type: 'ACTION_NOTE', id: row.id, label: row.note_title ?? null, status: row.note_status };
      const { rows: rel } = await client.query(
        'select count(*)::int as n from personal.personal_tag_assignments ' +
        'where principal_id = $1::uuid and target_type = \'ACTION_NOTE\' and target_id = $2::uuid',
        [principalId, input.targetId],
      );
      relationCount = Number(rel[0]?.n ?? 0);
      estimatedDeletions = { ...zeroBreakdown(), actionNotes: row ? 1 : 0, tagAssignments: relationCount };
    } else {
      const { rows } = await client.query(
        'select tag_id::text as id, tag_name from personal.personal_tags ' +
        'where tag_id = $1::uuid and principal_id = $2::uuid and deleted_at is null',
        [input.targetId, principalId],
      );
      const row = rows[0] ?? null;
      if (!row && !options.allowMissingTarget) throw new Error('RESOURCE_NOT_FOUND');
      targetExists = Boolean(row);
      if (row) target = { type: 'TAG', id: row.id, label: row.tag_name };
      const { rows: rel } = await client.query(
        'select count(*)::int as n from personal.personal_tag_assignments where principal_id = $1::uuid and tag_id = $2::uuid',
        [principalId, input.targetId],
      );
      relationCount = Number(rel[0]?.n ?? 0);
      estimatedDeletions = { ...zeroBreakdown(), tags: row ? 1 : 0, tagAssignments: relationCount };
    }
  } else {
    const { rows } = await client.query(
      'select ' +
      '(select count(*)::int from personal.personal_saves where principal_id = $1::uuid) as saves, ' +
      '(select count(*)::int from personal.personal_collections where principal_id = $1::uuid) as collections, ' +
      '(select count(*)::int from personal.personal_collection_items where principal_id = $1::uuid) as collection_items, ' +
      '(select count(*)::int from personal.personal_action_notes where principal_id = $1::uuid) as action_notes, ' +
      '(select count(*)::int from personal.personal_tags where principal_id = $1::uuid) as tags, ' +
      '(select count(*)::int from personal.personal_tag_assignments where principal_id = $1::uuid) as tag_assignments, ' +
      '(select count(*)::int from personal.account_preferences where principal_id = $1::uuid) as preference_current, ' +
      '(select count(*)::int from personal.preference_change_events where principal_id = $1::uuid) as preference_events, ' +
      '(select count(*)::int from personal.interest_topics where principal_id = $1::uuid) as interest_topics, ' +
      '(select count(*)::int from personal.interest_candidates where principal_id = $1::uuid) as interest_candidates, ' +
      '(select count(*)::int from personal.interest_relations where principal_id = $1::uuid) as interest_relations, ' +
      '(select count(*)::int from personal.resume_items where principal_id = $1::uuid) as resume_items, ' +
      '(select count(*)::int from personal.journeys where principal_id = $1::uuid) as journeys, ' +
      '(select count(*)::int from personal.personal_copies where principal_id = $1::uuid) as copies, ' +
      '(select count(*)::int from personal.domain_events where principal_id = $1::uuid) as domain_events',
      [principalId],
    );
    const row = rows[0] ?? {};
    estimatedDeletions = {
      saves: Number(row.saves ?? 0),
      collections: Number(row.collections ?? 0),
      collectionItems: Number(row.collection_items ?? 0),
      actionNotes: Number(row.action_notes ?? 0),
      tags: Number(row.tags ?? 0),
      tagAssignments: Number(row.tag_assignments ?? 0),
      preferenceCurrent: Number(row.preference_current ?? 0),
      preferenceEvents: Number(row.preference_events ?? 0),
      interestTopics: Number(row.interest_topics ?? 0),
      interestCandidates: Number(row.interest_candidates ?? 0),
      interestRelations: Number(row.interest_relations ?? 0),
      resumeItems: Number(row.resume_items ?? 0),
      journeys: Number(row.journeys ?? 0),
      domainEvents: Number(row.domain_events ?? 0),
      copies: Number(row.copies ?? 0),
    };
  }

  let blockedWhole;
  let skipCategories = [];
  if (scope === 'ITEM') {
    blockedWhole = holdScopes.includes('ALL') || holdScopes.includes(ITEM_CATEGORY[input.targetType]);
  } else {
    blockedWhole = holdScopes.includes('ALL');
    if (!blockedWhole) skipCategories = CONTENT_HOLD_SCOPES.filter((category) => holdScopes.includes(category));
  }
  const exportsHeld = holdScopes.includes('EXPORTS');

  const previewCore = {
    scope,
    targetType: scope === 'ITEM' ? input.targetType : null,
    targetId: scope === 'ITEM' ? input.targetId : null,
    targetExists,
    estimatedDeletions,
    grantsToRevoke: grantsToRevoke.map((grant) => ({ grantId: grant.grantId, grantVersion: grant.grantVersion, status: grant.status })),
    exportPackagesToPurge: exportPackagesPresent,
    holds: holds.map((hold) => ({ holdId: hold.holdId, scope: hold.scope })),
  };
  const previewDigest = digestOf(previewCore);

  return {
    previewDigest,
    scope,
    targetType: scope === 'ITEM' ? input.targetType : null,
    targetId: scope === 'ITEM' ? input.targetId : null,
    target,
    targetExists,
    estimatedDeletions,
    relations: { tagAssignments: relationCount },
    willProcess: {
      personalObjects: estimatedDeletions,
      grantsToRevoke,
      exportPackagesToPurge: exportPackagesPresent,
      cacheDerivedCopies: {
        count: 0,
        detail: 'Personal 域没有独立缓存/索引/派生存储；导出 ZIP 临时包在本次范围内撤销并清除（保留持有除外）。',
      },
    },
    impact: {
      blockedWhole,
      skippedCategories: skipCategories,
      exportsHeld,
      heldScopes: holdScopes,
    },
    holds,
    retained: retainedAuditDescriptions(counts),
    backupNotice: {
      status: 'PENDING_BACKUP_CYCLE',
      detail: '主库清除后，既有数据库备份中的副本需按备份保留周期清除；当前未配置自动备份到期清理，本服务不宣称备份副本已清除。',
      reviewPath: '数据库备份治理与保留周期复核',
    },
    sourceObjects: {
      action: 'UNTOUCHED',
      detail: 'Studio/EXP/WATCH/Knowledge/World 源对象、项目原件、证据链、发布指针与其他 Principal 资产不因 Personal 删除而删除；Reference 仅解除 Personal 关系；Copy 仅删除独立 Personal 副本（当前 Personal 域无已登记 Copy 存储）。',
    },
    unsupported: [
      {
        scope: 'ACCOUNT',
        label: '账户停用/注销',
        reason: 'ACCOUNT_CLOSURE_NOT_IMPLEMENTED',
        detail: '账户停用/注销属于身份服务，不在 Personal 空间数据删除范围；当前未实现账户注销流程，不作虚假完成表示。',
        reviewPath: '账户管理与数据治理复核',
      },
    ],
    previewCore,
  };
}

/** 摘要化结果（用于回执 detail，避免复制正文）。 */
function outcomeSummary(status, result) {
  return {
    status,
    deleted: result.deleted ?? zeroBreakdown(),
    skippedCategories: result.skippedCategories ?? [],
    grantsRevoked: result.grants?.revokedCount ?? 0,
    exportsPurged: result.exports?.purged ?? 0,
    failedReason: result.failedReason ?? null,
  };
}

async function executeDeletionInTx(client, principalId, target, preview) {
  const holdScopes = preview.impact.heldScopes;
  const blockedWhole = preview.impact.blockedWhole;
  const skipCategories = preview.impact.skippedCategories;
  const exportsHeld = preview.impact.exportsHeld;
  const baseResult = {
    deleted: zeroBreakdown(),
    skippedCategories: [],
    relations: { tagAssignments: 0, collectionItems: 0 },
    grants: { revoked: [], revokedCount: 0, retainedAudit: true, basis: '撤权记录与事件保留为最小审计（不含个人正文）' },
    exports: { purged: 0, purgedExportIds: [], skipped: false, skipReason: null },
    caches: { removed: 0, detail: 'Personal 域无独立缓存/索引/派生存储；导出临时包在本次范围内撤销并清除。' },
    holds: preview.holds,
    retained: preview.retained,
    backup: preview.backupNotice,
    sourceObjects: preview.sourceObjects,
    recovery: { retryAvailable: false, reviewPath: null },
  };

  if (blockedWhole) {
    return {
      status: 'BLOCKED',
      result: {
        ...baseResult,
        skippedCategories: [],
        exports: { ...baseResult.exports, skipped: true, skipReason: 'PERSONAL_HOLD_BLOCKED' },
        recovery: {
          retryAvailable: true,
          blockedReason: 'PERSONAL_HOLD_BLOCKED',
          reviewPath: '由持有登记方复核并解除 LegalHold/RetentionHold（记录 release_ref）后可重试删除。',
        },
      },
    };
  }

  await client.query('savepoint deletion_exec');
  try {
    // 1. 先撤未终结 Grant（阻断新消费；终态不可恢复）
    const revoked = [];
    for (const grant of preview.willProcess.grantsToRevoke) {
      const { rows } = await client.query(
        'select grant_id::text as grant_id, status, grant_version::text as grant_version, revoked_at::text as revoked_at ' +
        'from personal.revoke_personal_data_grant($1::uuid,$2,$3::bigint)',
        [grant.grantId, DELETION_REASON_CODE, grant.grantVersion],
      );
      const row = rows[0];
      if (row) {
        revoked.push({
          grantId: row.grant_id,
          previousStatus: grant.status,
          status: row.status,
          grantVersion: Number(row.grant_version),
          revokedAt: row.revoked_at,
        });
      }
    }

    // 2. 受控不可逆清理（仅本人；保留持有已列入跳过类别或整体阻断）
    let deleted = zeroBreakdown();
    if (target.scope === 'PERSONAL_SPACE' || preview.targetExists !== false) {
      const { rows } = await client.query(
        'select personal.execute_personal_data_deletion($1, $2, $3::uuid, $4::text[]) as result',
        [target.scope, target.scope === 'ITEM' ? target.targetType : null,
          target.scope === 'ITEM' ? target.targetId : null, skipCategories],
      );
      const payload = parseJson(rows[0]?.result) ?? {};
      deleted = normalizeBreakdown(payload.deleted);
    }

    // 3. 撤销并清除本人导出临时副本（EXPORTS 持有则暂留并如实标注）
    const purgedExportIds = [];
    if (!exportsHeld) {
      const { rows: exportRows } = await client.query(
        'select export_id::text as export_id, status from personal.data_export_requests ' +
        'where principal_id = $1::uuid and (package_bytes is not null or status = \'READY\') for update',
        [principalId],
      );
      for (const exportRow of exportRows) {
        await client.query(
          'update personal.data_export_requests set ' +
          'status = case when status = \'READY\' then \'REVOKED\' else status end, ' +
          'revoked_at = coalesce(revoked_at, now()), ' +
          'revocation_reason = coalesce(revocation_reason, $3), ' +
          'package_bytes = null, purged_at = coalesce(purged_at, now()), ' +
          'row_version = row_version + 1, updated_at = now() ' +
          'where export_id = $1::uuid and principal_id = $2::uuid',
          [exportRow.export_id, principalId, DELETION_REASON_CODE],
        );
        await client.query(
          'insert into personal.data_export_receipts (export_id, principal_id, receipt_type, detail) ' +
          'values ($1::uuid, $2::uuid, $3, $4::jsonb)',
          [exportRow.export_id, principalId, 'REVOKED',
            JSON.stringify({ reason: DELETION_REASON_CODE, packagePurged: true })],
        );
        purgedExportIds.push(exportRow.export_id);
      }
    }

    const status = skipCategories.length > 0 || exportsHeld ? 'PARTIAL' : 'COMPLETED';
    const result = {
      ...baseResult,
      deleted,
      skippedCategories: [...skipCategories],
      relations: { tagAssignments: deleted.tagAssignments, collectionItems: deleted.collectionItems },
      grants: {
        ...baseResult.grants,
        revoked,
        revokedCount: revoked.length,
      },
      exports: {
        purged: purgedExportIds.length,
        purgedExportIds,
        skipped: exportsHeld,
        skipReason: exportsHeld ? 'PERSONAL_HOLD_BLOCKED' : null,
      },
      recovery: {
        retryAvailable: status !== 'COMPLETED',
        reviewPath: status === 'COMPLETED' ? null : '保留持有解除（记录 release_ref）后可重试删除或按保留周期复核。',
      },
    };
    await client.query('release savepoint deletion_exec');
    return { status, result };
  } catch (error) {
    await client.query('rollback to savepoint deletion_exec');
    try { await client.query('release savepoint deletion_exec'); } catch { /* 事务内 savepoint 已回滚 */ }
    const reason = translateReason(error);
    if (['RESOURCE_NOT_FOUND', 'TYPED_REF_INVALID', 'PRINCIPAL_MISMATCH', 'IDENTITY_NOT_READY'].includes(reason)) {
      throw new Error(reason);
    }
    return {
      status: 'FAILED',
      result: {
        ...baseResult,
        failedReason: reason,
        skippedCategories: [...skipCategories],
        exports: { ...baseResult.exports, skipped: exportsHeld, skipReason: exportsHeld ? 'PERSONAL_HOLD_BLOCKED' : null },
        recovery: { retryAvailable: true, reviewPath: '可按同一删除请求重试；失败后主库未发生部分删除（事务已回滚）。' },
      },
    };
  }
}

function previewSummaryOf(preview) {
  return {
    scope: preview.scope,
    target: preview.scope === 'ITEM' ? { type: preview.targetType ?? null, id: preview.targetId ?? null } : null,
    estimatedDeletions: preview.estimatedDeletions,
    grantsToRevokeCount: preview.willProcess.grantsToRevoke.length,
    exportPackagesToPurge: preview.willProcess.exportPackagesToPurge,
    holdCount: preview.holds.length,
    blockedWhole: preview.impact.blockedWhole,
    skippedCategories: preview.impact.skippedCategories,
    exportsHeld: preview.impact.exportsHeld,
  };
}

function translateReason(error) {
  const message = error instanceof Error ? error.message : '';
  if (message.includes('invalid input syntax for type uuid')) return 'TYPED_REF_INVALID';
  if (message.includes('duplicate key value')) return 'VERSION_CONFLICT';
  for (const reason of DB_REASONS) {
    if (message.includes(reason)) return reason;
  }
  return 'DELETION_FAILED';
}

function translate(error) {
  return new Error(translateReason(error) === 'DELETION_FAILED'
    ? 'PERSONAL_SERVICE_UNAVAILABLE'
    : translateReason(error));
}

export function createPersonalDeletionRepository(pool) {
  const transaction = createAppTransaction(pool, 'PERSONAL_IDENTITY_SESSION_REQUIRED');
  const guarded = async (sessionToken, operation) => {
    try {
      return await transaction(sessionToken, operation);
    } catch (error) {
      throw translate(error);
    }
  };

  async function insertRequestRow(client, { deletionId, principalId, scope, targetType, targetId, status, previewDigest, confirmationText, preview, result }) {
    const { rows } = await client.query(
      'insert into personal.data_deletion_requests ' +
      '(deletion_id, principal_id, scope, target_type, target_id, status, preview_digest, confirmation_text, preview_summary, result, completed_at) ' +
      'values ($1::uuid, $2::uuid, $3, $4, $5::uuid, $6, $7, $8, $9::jsonb, $10::jsonb, ' +
      'case when $6 in (\'COMPLETED\',\'PARTIAL\') then now() else null end) returning ' + DELETION_COLUMNS,
      [
        deletionId, principalId, scope, targetType ?? null, targetId ?? null, status, previewDigest,
        confirmationText, JSON.stringify(previewSummaryOf(preview)), JSON.stringify(result ?? {}),
      ],
    );
    return shapeDeletion(rows[0]);
  }

  return {
    async preview(sessionToken, input) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const preview = await buildPreviewInTx(client, principalId, input);
        const summary = previewSummaryOf(preview);
        return {
          ok: true,
          policyVersion: 'personal-data-rights-v1',
          previewDigest: preview.previewDigest,
          scope: preview.scope,
          targetType: summary.target?.type ?? null,
          targetId: summary.target?.id ?? null,
          target: preview.target,
          targetExists: preview.targetExists,
          estimatedDeletions: preview.estimatedDeletions,
          relations: preview.relations,
          willProcess: preview.willProcess,
          impact: preview.impact,
          holds: preview.holds,
          retained: preview.retained,
          backupNotice: preview.backupNotice,
          sourceObjects: preview.sourceObjects,
          unsupported: preview.unsupported,
          requiresConfirmation: true,
          confirmationInstruction: '确认执行后会先撤销未终结的个人数据授权（不可恢复），再不可逆清除所选范围内的 Personal 自有数据；请再次提交 confirm=true、confirmation_text 与本次 preview_digest。',
        };
      });
    },

    async listDeletions(sessionToken) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const { rows } = await client.query(
          `select ${DELETION_COLUMNS} from personal.data_deletion_requests ` +
          'where principal_id = $1::uuid order by created_at desc limit ' + MAX_LIST,
          [principalId],
        );
        return { deletions: rows.map(shapeDeletion) };
      });
    },

    async getDeletion(sessionToken, deletionId) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const row = await loadDeletionRow(client, deletionId, principalId);
        if (!row) throw new Error('RESOURCE_NOT_FOUND');
        return {
          deletion: shapeDeletion(row),
          receipts: await listDeletionReceipts(client, deletionId, principalId),
        };
      });
    },

    async createDeletion(sessionToken, input) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const scope = input.scope;
        if (scope !== 'ITEM' && scope !== 'PERSONAL_SPACE') throw new Error('ACTION_NOT_ALLOWED');
        if (input.confirmed !== true) throw new Error('CONFIRMATION_REQUIRED');
        const confirmationText = typeof input.confirmationText === 'string' ? input.confirmationText.trim() : '';
        if (!confirmationText) throw new Error('CONFIRMATION_REQUIRED');
        if (typeof input.previewDigest !== 'string' || !input.previewDigest) throw new Error('PREVIEW_MISMATCH');

        const targetType = scope === 'ITEM' ? input.targetType : null;
        const targetId = scope === 'ITEM' ? input.targetId : null;
        const digest = digestOf({
          endpoint: ENDPOINT_CREATE, scope, targetType, targetId,
          previewDigest: input.previewDigest, confirmationText, confirmed: true,
        });

        if (input.idempotencyKey) {
          const replayId = await findReceipt(client, ENDPOINT_CREATE, input.idempotencyKey, digest);
          if (replayId) {
            const row = await loadDeletionRow(client, replayId, principalId);
            if (!row) throw new Error('RESOURCE_NOT_FOUND');
            return {
              deletion: shapeDeletion(row),
              receipt: null,
              receipts: await listDeletionReceipts(client, replayId, principalId),
              replayed: true,
              failed: false,
            };
          }
        }

        await client.query(
          'select pg_advisory_xact_lock(hashtext(\'mohen.personal.deletion:\' || $1::text))',
          [principalId],
        );
        const preview = await buildPreviewInTx(client, principalId, { scope, targetType, targetId });
        if (preview.previewDigest !== input.previewDigest) throw new Error('PREVIEW_MISMATCH');

        const outcome = await executeDeletionInTx(
          client, principalId, { scope, targetType, targetId }, preview,
        );
        const deletionId = randomUUID();
        const deletion = await insertRequestRow(client, {
          deletionId, principalId, scope, targetType, targetId,
          status: outcome.status,
          previewDigest: preview.previewDigest,
          confirmationText,
          preview,
          result: outcome.result,
        });
        const receipt = await insertDeletionReceipt(client, {
          deletionId,
          principalId,
          receiptType: outcome.status,
          detail: { ...outcomeSummary(outcome.status, outcome.result), retry: false },
        });
        if (input.idempotencyKey) {
          await insertIdempotencyReceipt(client, ENDPOINT_CREATE, input.idempotencyKey, digest, principalId, deletionId);
        }
        return {
          deletion,
          receipt,
          receipts: [receipt],
          replayed: false,
          failed: outcome.status === 'FAILED',
        };
      });
    },

    async retryDeletion(sessionToken, deletionId, input = {}) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const endpoint = `POST /api/personal/deletions/${deletionId}/retry`;
        const digest = digestOf({ endpoint, deletionId });
        if (input.idempotencyKey) {
          const replayId = await findReceipt(client, endpoint, input.idempotencyKey, digest);
          if (replayId) {
            const current = await loadDeletionRow(client, replayId, principalId);
            if (!current) throw new Error('RESOURCE_NOT_FOUND');
            return {
              deletion: shapeDeletion(current),
              receipt: null,
              receipts: await listDeletionReceipts(client, replayId, principalId),
              replayed: true,
              failed: false,
            };
          }
        }
        await client.query(
          'select pg_advisory_xact_lock(hashtext(\'mohen.personal.deletion:\' || $1::text))',
          [principalId],
        );
        const row = await loadDeletionRow(client, deletionId, principalId, true);
        if (!row) throw new Error('RESOURCE_NOT_FOUND');
        if (row.status === 'COMPLETED') {
          return {
            deletion: shapeDeletion(row),
            receipt: null,
            receipts: await listDeletionReceipts(client, deletionId, principalId),
            replayed: true,
            failed: false,
          };
        }
        const preview = await buildPreviewInTx(
          client, principalId,
          { scope: row.scope, targetType: row.target_type, targetId: row.target_id },
          { allowMissingTarget: row.scope === 'ITEM' },
        );
        const outcome = await executeDeletionInTx(
          client, principalId,
          { scope: row.scope, targetType: row.target_type, targetId: row.target_id },
          preview,
        );
        const { rows } = await client.query(
          'update personal.data_deletion_requests set status = $3, result = $4::jsonb, preview_summary = $5::jsonb, ' +
          'row_version = row_version + 1, updated_at = now(), ' +
          'completed_at = case when $3 in (\'COMPLETED\',\'PARTIAL\') then coalesce(completed_at, now()) else completed_at end ' +
          'where deletion_id = $1::uuid and principal_id = $2::uuid returning ' + DELETION_COLUMNS,
          [deletionId, principalId, outcome.status, JSON.stringify(outcome.result), JSON.stringify(previewSummaryOf(preview))],
        );
        const updated = shapeDeletion(rows[0]);
        const receipt = await insertDeletionReceipt(client, {
          deletionId,
          principalId,
          receiptType: 'RETRY',
          detail: { ...outcomeSummary(outcome.status, outcome.result), retry: true, outcome: outcome.status },
        });
        if (input.idempotencyKey) {
          await insertIdempotencyReceipt(client, endpoint, input.idempotencyKey, digest, principalId, deletionId);
        }
        return {
          deletion: updated,
          receipt,
          receipts: await listDeletionReceipts(client, deletionId, principalId),
          replayed: false,
          failed: outcome.status === 'FAILED',
        };
      });
    },
  };
}

export const PERSONAL_DELETION_REASONS = DB_REASONS;
