/**
 * PER-022 / PD-02 个人数据导出服务。
 *
 * 依据：B3 §11.7.13、API_TOOL_CONTRACT §10.1、PERSISTENCE_BINDING_CONTRACT §6.5。
 * 约束：
 * - 请求主体只来自可信 Session → Account → Principal，不接受客户端指定 owner；
 * - 仅导出本人 Personal 域有效记录，来源对象仅输出 TypedRef@Revision 与最小摘要；
 * - ZIP 临时副本存 data_export_requests.package_bytes；默认 7 天有效，到期或撤销即清空；
 * - 下载凭据只保存 SHA-256 哈希，只向同一 Principal 的已认证会话提供；
 * - 生成/下载/拒绝/撤销/到期清理/生成失败/凭据签发均写追加式回执。
 */
import { randomBytes, randomUUID } from 'node:crypto';
import { createAppTransaction } from './app-transaction.mjs';
import { buildZip } from './personal-export-zip.mjs';
import {
  PERSONAL_DATA_RIGHTS_POLICY_VERSION,
  PERSONAL_EXPORT_CATEGORIES,
  PERSONAL_EXPORT_CATEGORY_KEYS,
  PERSONAL_EXPORT_EXCLUSIONS,
  PERSONAL_EXPORT_MAX_PACKAGE_BYTES,
  PERSONAL_EXPORT_SCHEMA_VERSION,
  PERSONAL_EXPORT_UNAVAILABLE_CATEGORIES,
  PERSONAL_EXPORT_VALIDITY_DAYS,
  buildExportPackage,
  digestOf,
  normalizeExportCategories,
  sha256Hex,
} from './personal-export-package.mjs';

const ENDPOINT_CREATE = 'POST /api/personal/exports';
const MAX_LIST = 50;
const MAX_PREVIEW_REVISIONS = 500;

const EXPORT_COLUMNS =
  'export_id::text as export_id, status, categories, scope, manifest, exclusions, policy_version, ' +
  'package_sha256, package_size_bytes::text as package_size_bytes, download_token_hash, ' +
  'expires_at::text as expires_at, revoked_at::text as revoked_at, revocation_reason, ' +
  'purged_at::text as purged_at, failure_reason, row_version::text as row_version, ' +
  'created_at::text as created_at, updated_at::text as updated_at';

const RECEIPT_COLUMNS =
  'receipt_id::text as receipt_id, export_id::text as export_id, receipt_type, detail, ' +
  'occurred_at::text as occurred_at';

const DB_REASONS = [
  'TYPED_REF_INVALID', 'VERSION_CONFLICT', 'IDEMPOTENCY_KEY_REUSED', 'RESOURCE_NOT_FOUND',
  'IDENTITY_NOT_READY', 'PRINCIPAL_MISMATCH', 'EXPORT_EXPIRED', 'EXPORT_REVOKED',
  'DOWNLOAD_TOKEN_INVALID', 'EXPORT_PURGED', 'EXPORT_GENERATION_FAILED', 'EXPORT_TOO_LARGE',
  'EXPORT_INTEGRITY_INVALID',
];

function parseJson(value) {
  if (typeof value === 'string') {
    try { return JSON.parse(value); } catch { return null; }
  }
  return value;
}

function shapeExport(row) {
  if (!row) return null;
  const status = row.status;
  return {
    exportId: row.export_id,
    status,
    categories: row.categories ?? [],
    scope: parseJson(row.scope) ?? {},
    manifest: parseJson(row.manifest) ?? {},
    exclusions: parseJson(row.exclusions) ?? [],
    policyVersion: row.policy_version,
    packageSha256: row.package_sha256 ?? null,
    packageSizeBytes: row.package_size_bytes == null ? null : Number(row.package_size_bytes),
    temporaryCopyState: status === 'FAILED' ? 'NONE' : (row.purged_at ? 'PURGED' : 'PRESENT'),
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at ?? null,
    revocationReason: row.revocation_reason ?? null,
    purgedAt: row.purged_at ?? null,
    failureReason: row.failure_reason ?? null,
    rowVersion: Number(row.row_version),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function shapeReceipt(row) {
  if (!row) return null;
  return {
    receiptId: row.receipt_id,
    exportId: row.export_id,
    receiptType: row.receipt_type,
    detail: parseJson(row.detail) ?? {},
    occurredAt: row.occurred_at,
  };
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
    [principalId, endpoint, idempotencyKey, digest, 'data_export', resourceId],
  );
}

async function insertExportReceipt(client, { exportId, principalId, receiptType, detail }) {
  const { rows } = await client.query(
    'insert into personal.data_export_receipts (export_id, principal_id, receipt_type, detail) ' +
    'values ($1::uuid, $2::uuid, $3, $4::jsonb) returning ' + RECEIPT_COLUMNS,
    [exportId, principalId, receiptType, JSON.stringify(detail ?? {})],
  );
  return shapeReceipt(rows[0]);
}

async function listExportReceipts(client, exportId, principalId) {
  const { rows } = await client.query(
    `select ${RECEIPT_COLUMNS} from personal.data_export_receipts ` +
    'where export_id = $1::uuid and principal_id = $2::uuid order by occurred_at asc, receipt_id asc limit 200',
    [exportId, principalId],
  );
  return rows.map(shapeReceipt);
}

async function loadExportRow(client, exportId, principalId, extra = '') {
  const { rows } = await client.query(
    `select ${EXPORT_COLUMNS}${extra ? ', ' + extra : ''} from personal.data_export_requests ` +
    'where export_id = $1::uuid and principal_id = $2::uuid',
    [exportId, principalId],
  );
  return rows[0] ?? null;
}

async function countExportable(client, principalId) {
  const { rows } = await client.query(
    'select ' +
    '(select count(*)::int from identity.principal_accounts where principal_id = $1::uuid and unlinked_at is null) as account_mappings, ' +
    '(select count(*)::int from personal.account_preferences where principal_id = $1::uuid) as preference_current, ' +
    '(select count(*)::int from personal.preference_change_events where principal_id = $1::uuid) as preference_events, ' +
    '(select count(*)::int from personal.personal_saves where principal_id = $1::uuid and deleted_at is null) as saves, ' +
    '(select count(*)::int from personal.personal_collections where principal_id = $1::uuid and deleted_at is null) as collections, ' +
    '(select count(*)::int from personal.personal_collection_items where principal_id = $1::uuid) as collection_items, ' +
    '(select count(*)::int from personal.personal_action_notes where principal_id = $1::uuid and deleted_at is null) as action_notes, ' +
    '(select count(*)::int from personal.personal_tags where principal_id = $1::uuid and deleted_at is null) as tags, ' +
    '(select count(*)::int from personal.personal_tag_assignments where principal_id = $1::uuid) as tag_assignments, ' +
    '(select count(*)::int from personal.personal_data_grants where principal_id = $1::uuid) as grants, ' +
    '(select count(*)::int from personal.personal_data_grant_events where principal_id = $1::uuid) as grant_events, ' +
    '(select count(*)::int from personal.interest_topics where principal_id = $1::uuid and deleted_at is null) as interest_topics, ' +
    '(select count(*)::int from personal.interest_candidates where principal_id = $1::uuid) as interest_candidates, ' +
    '(select count(*)::int from personal.interest_relations where principal_id = $1::uuid and deleted_at is null) as interest_relations, ' +
    '(select count(*)::int from personal.resume_items where principal_id = $1::uuid and deleted_at is null) as resume_items, ' +
    '(select count(*)::int from personal.journeys where principal_id = $1::uuid and deleted_at is null) as journeys, ' +
    '(select count(*)::int from personal.personal_copies where principal_id = $1::uuid and deleted_at is null) as copies, ' +
    '(select count(*)::int from personal.domain_events where principal_id = $1::uuid) as domain_events',
    [principalId],
  );
  const row = rows[0] ?? {};
  return {
    accountMappings: Number(row.account_mappings ?? 0),
    preferenceCurrent: Number(row.preference_current ?? 0),
    preferenceEvents: Number(row.preference_events ?? 0),
    saves: Number(row.saves ?? 0),
    collections: Number(row.collections ?? 0),
    collectionItems: Number(row.collection_items ?? 0),
    actionNotes: Number(row.action_notes ?? 0),
    tags: Number(row.tags ?? 0),
    tagAssignments: Number(row.tag_assignments ?? 0),
    grants: Number(row.grants ?? 0),
    grantEvents: Number(row.grant_events ?? 0),
    interestTopics: Number(row.interest_topics ?? 0),
    interestCandidates: Number(row.interest_candidates ?? 0),
    interestRelations: Number(row.interest_relations ?? 0),
    resumeItems: Number(row.resume_items ?? 0),
    journeys: Number(row.journeys ?? 0),
    copies: Number(row.copies ?? 0),
    domainEvents: Number(row.domain_events ?? 0),
  };
}

const SOURCE_REFERENCES_SQL =
  'select source_type, source_id, source_revision from personal.personal_saves ' +
  'where principal_id = $1::uuid and deleted_at is null ' +
  'union ' +
  'select source_type, source_id, source_revision from personal.personal_collection_items ' +
  'where principal_id = $1::uuid ' +
  'union ' +
  'select target_source_type, target_source_id, target_source_revision from personal.personal_action_notes ' +
  'where principal_id = $1::uuid and deleted_at is null ' +
  'union ' +
  'select source_type, source_id, source_revision from personal.personal_copies ' +
  'where principal_id = $1::uuid and deleted_at is null';

async function countSourceReferences(client, principalId) {
  const { rows } = await client.query(`select count(*)::int as n from (${SOURCE_REFERENCES_SQL}) r`, [principalId]);
  return Number(rows[0]?.n ?? 0);
}

async function listSourceReferences(client, principalId) {
  const { rows } = await client.query(
    `select source_type, source_id, source_revision from (${SOURCE_REFERENCES_SQL}) r ` +
    'order by source_type asc, source_id asc, source_revision asc limit ' + (MAX_PREVIEW_REVISIONS + 1),
    [principalId],
  );
  const truncated = rows.length > MAX_PREVIEW_REVISIONS;
  return {
    truncated,
    references: rows.slice(0, MAX_PREVIEW_REVISIONS).map((row) => ({
      sourceType: row.source_type,
      sourceId: row.source_id,
      sourceRevision: row.source_revision,
      ref: `${row.source_type}@${row.source_id}/${row.source_revision}`,
    })),
  };
}

function shapeSave(row) {
  return {
    id: row.id, sourceType: row.source_type, sourceId: row.source_id, sourceRevision: row.source_revision,
    relationType: row.relation_type, status: row.status, labelSnapshot: row.label_snapshot,
    rowVersion: Number(row.row_version), createdAt: row.created_at, updatedAt: row.updated_at,
  };
}
function shapeCollection(row) {
  return {
    id: row.id, title: row.title, description: row.description, visibility: row.visibility, status: row.status,
    rowVersion: Number(row.row_version), createdAt: row.created_at, updatedAt: row.updated_at,
  };
}
function shapeItem(row) {
  return {
    id: row.id, collectionId: row.collection_id, sourceType: row.source_type, sourceId: row.source_id,
    sourceRevision: row.source_revision, positionKey: row.position_key, addedAt: row.added_at,
    rowVersion: Number(row.row_version),
  };
}
function shapeNote(row) {
  return {
    id: row.id, targetSourceType: row.target_source_type, targetSourceId: row.target_source_id,
    targetSourceRevision: row.target_source_revision, noteTitle: row.note_title, noteBody: row.note_body,
    noteStatus: row.note_status, visibility: row.visibility, rowVersion: Number(row.row_version),
    createdAt: row.created_at, updatedAt: row.updated_at,
  };
}
function shapeTag(row) {
  return {
    id: row.id, tagName: row.tag_name, normalizedName: row.normalized_name, colorToken: row.color_token,
    rowVersion: Number(row.row_version), createdAt: row.created_at, updatedAt: row.updated_at,
  };
}

async function loadExportData(client, categories, principalId) {
  const selected = new Set(categories);
  const data = {};

  if (selected.has('profile')) {
    const { rows: principalRows } = await client.query(
      'select principal_id::text as id, principal_status, created_at::text as created_at, ' +
      'closed_at::text as closed_at, row_version::text as row_version ' +
      'from identity.principals where principal_id = $1::uuid',
      [principalId],
    );
    const { rows: mappingRows } = await client.query(
      'select principal_account_id::text as id, account_user_id::text as account_user_id, link_status, ' +
      'is_primary, verified_at::text as verified_at, linked_at::text as linked_at, row_version::text as row_version ' +
      'from identity.principal_accounts where principal_id = $1::uuid and unlinked_at is null order by linked_at asc',
      [principalId],
    );
    const row = principalRows[0];
    data.profile = row ? {
      principalId: row.id,
      principalStatus: row.principal_status,
      createdAt: row.created_at,
      closedAt: row.closed_at ?? null,
      rowVersion: Number(row.row_version),
      accountMappings: mappingRows.map((item) => ({
        principalAccountId: item.id,
        accountUserId: item.account_user_id,
        linkStatus: item.link_status,
        isPrimary: item.is_primary === true,
        verifiedAt: item.verified_at ?? null,
        linkedAt: item.linked_at,
        rowVersion: Number(item.row_version),
      })),
    } : null;
  }

  if (selected.has('preferences')) {
    const { rows: prefRows } = await client.query(
      'select audio_muted, proactive_hints_enabled, prompt_types, row_version::text as row_version, ' +
      'created_at::text as created_at, updated_at::text as updated_at ' +
      'from personal.account_preferences where principal_id = $1::uuid',
      [principalId],
    );
    const { rows: eventRows } = await client.query(
      'select event_id::text as event_id, change_source, row_version::text as row_version, before_state, ' +
      'after_state, restored_from_version::text as restored_from_version, changed_at::text as changed_at ' +
      'from personal.preference_change_events where principal_id = $1::uuid order by row_version asc',
      [principalId],
    );
    const pref = prefRows[0];
    data.preferences = {
      persisted: Boolean(pref),
      current: pref ? {
        audioMuted: pref.audio_muted === true,
        proactiveHintsEnabled: pref.proactive_hints_enabled === true,
        promptTypes: parseJson(pref.prompt_types) ?? {},
        rowVersion: Number(pref.row_version),
        createdAt: pref.created_at,
        updatedAt: pref.updated_at,
      } : null,
      events: eventRows.map((row) => ({
        eventId: row.event_id,
        changeSource: row.change_source,
        rowVersion: Number(row.row_version),
        beforeState: parseJson(row.before_state),
        afterState: parseJson(row.after_state),
        restoredFromVersion: row.restored_from_version == null ? null : Number(row.restored_from_version),
        changedAt: row.changed_at,
      })),
    };
  }

  if (selected.has('saves')) {
    const { rows } = await client.query(
      'select save_id::text as id, source_type, source_id, source_revision, relation_type, status, label_snapshot, ' +
      'row_version::text as row_version, created_at::text as created_at, updated_at::text as updated_at ' +
      'from personal.personal_saves where principal_id = $1::uuid and deleted_at is null order by created_at asc, save_id asc',
      [principalId],
    );
    data.saves = rows.map(shapeSave);
  }

  if (selected.has('personal_copies')) {
    const { rows } = await client.query(
      'select copy_id::text as id, source_type, source_id, source_revision, source_revision_no, ' +
      'source_project_id::text as source_project_id, title, copy_text, copy_payload, rights_snapshot, ' +
      'provenance, status, row_version::text as row_version, created_at::text as created_at, ' +
      'updated_at::text as updated_at from personal.personal_copies ' +
      'where principal_id = $1::uuid and deleted_at is null order by created_at asc, copy_id asc',
      [principalId],
    );
    data.copies = rows.map((row) => ({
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
    }));
  }

  if (selected.has('collections')) {
    const { rows: collectionRows } = await client.query(
      'select collection_id::text as id, title, description, visibility, status, ' +
      'row_version::text as row_version, created_at::text as created_at, updated_at::text as updated_at ' +
      'from personal.personal_collections where principal_id = $1::uuid and deleted_at is null ' +
      'order by created_at asc, collection_id asc',
      [principalId],
    );
    const { rows: itemRows } = await client.query(
      'select collection_item_id::text as id, collection_id::text as collection_id, source_type, source_id, ' +
      'source_revision, position_key, added_at::text as added_at, row_version::text as row_version ' +
      'from personal.personal_collection_items where principal_id = $1::uuid order by added_at asc, collection_item_id asc',
      [principalId],
    );
    data.collections = collectionRows.map(shapeCollection);
    data.collectionItems = itemRows.map(shapeItem);
  }

  if (selected.has('action_notes')) {
    const { rows } = await client.query(
      'select note_id::text as id, target_source_type, target_source_id, target_source_revision, note_title, ' +
      'note_body, note_status, visibility, row_version::text as row_version, created_at::text as created_at, ' +
      'updated_at::text as updated_at from personal.personal_action_notes ' +
      'where principal_id = $1::uuid and deleted_at is null order by created_at asc, note_id asc',
      [principalId],
    );
    data.notes = rows.map(shapeNote);
  }

  if (selected.has('tags')) {
    const { rows: tagRows } = await client.query(
      'select tag_id::text as id, tag_name, normalized_name, color_token, row_version::text as row_version, ' +
      'created_at::text as created_at, updated_at::text as updated_at ' +
      'from personal.personal_tags where principal_id = $1::uuid and deleted_at is null order by created_at asc, tag_id asc',
      [principalId],
    );
    const { rows: assignmentRows } = await client.query(
      'select assignment_id::text as id, tag_id::text as tag_id, target_type, target_id::text as target_id ' +
      'from personal.personal_tag_assignments where principal_id = $1::uuid order by created_at asc, assignment_id asc',
      [principalId],
    );
    data.tags = tagRows.map(shapeTag);
    data.tagAssignments = assignmentRows.map((row) => ({
      id: row.id, tagId: row.tag_id, targetType: row.target_type, targetId: row.target_id,
    }));
  }

  if (selected.has('grants')) {
    const { rows: grantRows } = await client.query(
      'select grant_id::text as grant_id, grantee_type, grantee_ref, scope_mode, data_scope, purpose_code, ' +
      'allowed_actions, status, consent_basis, issued_at::text as issued_at, expires_at::text as expires_at, ' +
      'revoked_at::text as revoked_at, revocation_reason, policy_version, grant_version::text as grant_version, ' +
      'audit_ref::text as audit_ref from personal.personal_data_grants where principal_id = $1::uuid order by created_at asc',
      [principalId],
    );
    const { rows: eventRows } = await client.query(
      'select grant_event_id::text as grant_event_id, grant_id::text as grant_id, event_type, purpose_code, action, ' +
      'request_ref, occurred_at::text as occurred_at, policy_version ' +
      'from personal.personal_data_grant_events where principal_id = $1::uuid order by occurred_at asc, grant_event_id asc',
      [principalId],
    );
    data.grants = grantRows.map((row) => ({
      grantId: row.grant_id,
      granteeType: row.grantee_type,
      granteeRef: row.grantee_ref,
      scopeMode: row.scope_mode,
      dataScope: parseJson(row.data_scope),
      purposeCode: row.purpose_code,
      allowedActions: row.allowed_actions,
      status: row.status,
      consentBasis: row.consent_basis,
      issuedAt: row.issued_at,
      expiresAt: row.expires_at,
      revokedAt: row.revoked_at,
      revocationReason: row.revocation_reason,
      policyVersion: row.policy_version,
      grantVersion: Number(row.grant_version),
      auditRef: row.audit_ref,
    }));
    data.grantEvents = eventRows.map((row) => ({
      eventId: row.grant_event_id,
      grantId: row.grant_id,
      eventType: row.event_type,
      purposeCode: row.purpose_code,
      action: row.action,
      requestRef: row.request_ref,
      occurredAt: row.occurred_at,
      policyVersion: row.policy_version,
    }));
  }

  if (selected.has('source_references')) {
    const { rows } = await client.query(
      `select source_type, source_id, source_revision, from_ref from (` +
      'select source_type, source_id, source_revision, \'saves\'::text as from_ref from personal.personal_saves ' +
      'where principal_id = $1::uuid and deleted_at is null ' +
      'union all ' +
      'select source_type, source_id, source_revision, \'collections\'::text as from_ref from personal.personal_collection_items ' +
      'where principal_id = $1::uuid ' +
      'union all ' +
      'select target_source_type, target_source_id, target_source_revision, \'action_notes\'::text as from_ref ' +
      'from personal.personal_action_notes where principal_id = $1::uuid and deleted_at is null ' +
      'union all ' +
      'select source_type, source_id, source_revision, \'copies\'::text as from_ref ' +
      'from personal.personal_copies where principal_id = $1::uuid and deleted_at is null' +
      ') r order by source_type asc, source_id asc, source_revision asc',
      [principalId],
    );
    data.referenceSources = rows.map((row) => ({
      sourceType: row.source_type,
      sourceId: row.source_id,
      sourceRevision: row.source_revision,
      from: row.from_ref,
    }));
  }

  if (selected.has('personal_experience')) {
    const { rows: topicRows } = await client.query(
      'select interest_topic_id::text as id, title, description, topic_status, expressions, evidence_refs, ' +
      'row_version::text as row_version, created_at::text as created_at, updated_at::text as updated_at ' +
      'from personal.interest_topics where principal_id = $1::uuid and deleted_at is null ' +
      'order by created_at asc, interest_topic_id asc',
      [principalId],
    );
    const { rows: candidateRows } = await client.query(
      'select interest_candidate_id::text as id, proposed_title, explanation, evidence_refs, candidate_source, ' +
      'candidate_status, created_by_actor_ref, accepted_topic_id::text as accepted_topic_id, ' +
      'candidate_version::text as candidate_version, created_at::text as created_at, ' +
      'updated_at::text as updated_at, decided_at::text as decided_at ' +
      'from personal.interest_candidates where principal_id = $1::uuid order by created_at asc, interest_candidate_id asc',
      [principalId],
    );
    const { rows: relationRows } = await client.query(
      'select interest_relation_id::text as id, from_topic_id::text as from_topic_id, to_topic_id::text as to_topic_id, ' +
      'relation_type, relation_note, evidence_refs, row_version::text as row_version, ' +
      'created_at::text as created_at, updated_at::text as updated_at ' +
      'from personal.interest_relations where principal_id = $1::uuid and deleted_at is null ' +
      'order by created_at asc, interest_relation_id asc',
      [principalId],
    );
    const { rows: resumeRows } = await client.query(
      'select resume_item_id::text as id, source_surface, source_type, source_id, source_revision, checkpoint_ref, ' +
      'focus_ref, recovery_summary, next_step, return_anchor, resume_status, last_recovered_at::text as last_recovered_at, ' +
      'row_version::text as row_version, created_at::text as created_at, updated_at::text as updated_at ' +
      'from personal.resume_items where principal_id = $1::uuid and deleted_at is null ' +
      'order by created_at asc, resume_item_id asc',
      [principalId],
    );
    const { rows: journeyRows } = await client.query(
      'select journey_id::text as id, title, goal, description, journey_status, journey_state, ' +
      'row_version::text as row_version, created_at::text as created_at, updated_at::text as updated_at ' +
      'from personal.journeys where principal_id = $1::uuid and deleted_at is null ' +
      'order by created_at asc, journey_id asc',
      [principalId],
    );
    const { rows: eventRows } = await client.query(
      'select domain_event_id::text as id, aggregate_type, aggregate_id::text as aggregate_id, ' +
      'aggregate_version::text as aggregate_version, event_type, actor_type, actor_ref, event_refs, ' +
      'occurred_at::text as occurred_at from personal.domain_events ' +
      'where principal_id = $1::uuid order by occurred_at asc, domain_event_id asc',
      [principalId],
    );
    data.personalExperience = {
      interestTopics: topicRows.map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description ?? null,
        topicStatus: row.topic_status,
        expressions: parseJson(row.expressions) ?? [],
        evidenceRefs: parseJson(row.evidence_refs) ?? [],
        rowVersion: Number(row.row_version),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      interestCandidates: candidateRows.map((row) => ({
        id: row.id,
        proposedTitle: row.proposed_title,
        explanation: row.explanation,
        evidenceRefs: parseJson(row.evidence_refs) ?? [],
        candidateSource: row.candidate_source,
        candidateStatus: row.candidate_status,
        createdByActorRef: row.created_by_actor_ref,
        acceptedTopicId: row.accepted_topic_id ?? null,
        candidateVersion: Number(row.candidate_version),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        decidedAt: row.decided_at ?? null,
      })),
      interestRelations: relationRows.map((row) => ({
        id: row.id,
        fromTopicId: row.from_topic_id,
        toTopicId: row.to_topic_id,
        relationType: row.relation_type,
        relationNote: row.relation_note ?? null,
        evidenceRefs: parseJson(row.evidence_refs) ?? [],
        rowVersion: Number(row.row_version),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      resumeItems: resumeRows.map((row) => ({
        id: row.id,
        sourceSurface: row.source_surface,
        sourceType: row.source_type,
        sourceId: row.source_id,
        sourceRevision: row.source_revision,
        checkpointRef: parseJson(row.checkpoint_ref) ?? {},
        focusRef: parseJson(row.focus_ref) ?? null,
        recoverySummary: row.recovery_summary,
        nextStep: row.next_step ?? null,
        returnAnchor: parseJson(row.return_anchor) ?? {},
        resumeStatus: row.resume_status,
        lastRecoveredAt: row.last_recovered_at ?? null,
        rowVersion: Number(row.row_version),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      journeys: journeyRows.map((row) => ({
        id: row.id,
        title: row.title,
        goal: row.goal ?? null,
        description: row.description ?? null,
        journeyStatus: row.journey_status,
        journeyState: parseJson(row.journey_state) ?? null,
        rowVersion: Number(row.row_version),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      domainEvents: eventRows.map((row) => ({
        id: row.id,
        aggregateType: row.aggregate_type,
        aggregateId: row.aggregate_id,
        aggregateVersion: Number(row.aggregate_version),
        eventType: row.event_type,
        actorType: row.actor_type,
        actorRef: row.actor_ref,
        eventRefs: parseJson(row.event_refs) ?? [],
        occurredAt: row.occurred_at,
      })),
    };
  }

  return data;
}

async function cleanupExpiredInTx(client, principalId) {
  const { rows } = await client.query(
    'select export_id::text as export_id from personal.data_export_requests ' +
    'where principal_id = $1::uuid and status = \'READY\' and expires_at <= now() for update',
    [principalId],
  );
  for (const row of rows) {
    await client.query(
      'update personal.data_export_requests set status = \'EXPIRED\', package_bytes = null, purged_at = now(), ' +
      'row_version = row_version + 1, updated_at = now() ' +
      'where export_id = $1::uuid and principal_id = $2::uuid',
      [row.export_id, principalId],
    );
    await insertExportReceipt(client, {
      exportId: row.export_id,
      principalId,
      receiptType: 'EXPIRED_CLEANED',
      detail: { reason: 'EXPORT_EXPIRED', packagePurged: true },
    });
  }
  return rows.length;
}

function translate(error) {
  if (error instanceof Error && error.exportId) return error;
  const message = error instanceof Error ? error.message : '';
  if (message.includes('invalid input syntax for type uuid')) return new Error('TYPED_REF_INVALID');
  if (message.includes('duplicate key value')) return new Error('VERSION_CONFLICT');
  for (const reason of DB_REASONS) {
    if (message.includes(reason)) return new Error(reason);
  }
  return new Error('PERSONAL_SERVICE_UNAVAILABLE');
}

export function createPersonalExportRepository(pool, options = {}) {
  const transaction = createAppTransaction(pool, 'PERSONAL_IDENTITY_SESSION_REQUIRED');
  const buildPackage = options.buildPackage ?? buildExportPackage;
  const zipBuilder = options.buildZip ?? buildZip;
  const now = options.now ?? (() => new Date());

  const guarded = async (sessionToken, operation) => {
    try {
      return await transaction(sessionToken, operation);
    } catch (error) {
      throw translate(error);
    }
  };

  async function previewInTx(client, principalId) {
    const counts = await countExportable(client, principalId);
    const refs = await listSourceReferences(client, principalId);
    const refCount = await countSourceReferences(client, principalId);
    const categories = PERSONAL_EXPORT_CATEGORIES.map((category) => {
      let itemCount = 0;
      let detail = {};
      if (category.key === 'profile') {
        itemCount = 1 + counts.accountMappings;
        detail = { accountMappings: counts.accountMappings };
      } else if (category.key === 'preferences') {
        itemCount = counts.preferenceCurrent + counts.preferenceEvents;
        detail = { current: counts.preferenceCurrent, events: counts.preferenceEvents };
      } else if (category.key === 'saves') {
        itemCount = counts.saves;
      } else if (category.key === 'collections') {
        itemCount = counts.collections + counts.collectionItems;
        detail = { collections: counts.collections, items: counts.collectionItems };
      } else if (category.key === 'action_notes') {
        itemCount = counts.actionNotes;
      } else if (category.key === 'tags') {
        itemCount = counts.tags + counts.tagAssignments;
        detail = { tags: counts.tags, assignments: counts.tagAssignments };
      } else if (category.key === 'grants') {
        itemCount = counts.grants + counts.grantEvents;
        detail = { grants: counts.grants, events: counts.grantEvents };
      } else if (category.key === 'source_references') {
        itemCount = refCount;
      } else if (category.key === 'personal_experience') {
        itemCount = counts.interestTopics + counts.interestCandidates + counts.interestRelations
          + counts.resumeItems + counts.journeys + counts.domainEvents;
        detail = {
          interestTopics: counts.interestTopics,
          interestCandidates: counts.interestCandidates,
          interestRelations: counts.interestRelations,
          resumeItems: counts.resumeItems,
          journeys: counts.journeys,
          domainEvents: counts.domainEvents,
        };
      } else if (category.key === 'personal_copies') {
        itemCount = counts.copies;
        detail = { copies: counts.copies };
      }
      return { ...category, formats: [...category.formats], itemCount, detail };
    });
    return {
      ok: true,
      policyVersion: PERSONAL_DATA_RIGHTS_POLICY_VERSION,
      schemaVersion: PERSONAL_EXPORT_SCHEMA_VERSION,
      validityDays: PERSONAL_EXPORT_VALIDITY_DAYS,
      defaultCategories: [...PERSONAL_EXPORT_CATEGORY_KEYS],
      categories,
      exclusions: PERSONAL_EXPORT_EXCLUSIONS.map((item) => ({ ...item })),
      unavailableCategories: PERSONAL_EXPORT_UNAVAILABLE_CATEGORIES.map((item) => ({ ...item })),
      sourceRevisions: refs.references,
      sourceRevisionsTruncated: refs.truncated,
      delivery: {
        container: 'ZIP',
        channel: 'PRIVATE_AUTHENTICATED_DOWNLOAD',
        samePrincipalOnly: true,
        revocable: true,
        defaultValidityDays: PERSONAL_EXPORT_VALIDITY_DAYS,
        clearsTemporaryCopyOn: ['EXPIRY', 'REVOCATION'],
      },
    };
  }

  return {
    async preview(sessionToken) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        return previewInTx(client, principalId);
      });
    },

    async listExports(sessionToken) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const cleaned = await cleanupExpiredInTx(client, principalId);
        const { rows } = await client.query(
          `select ${EXPORT_COLUMNS} from personal.data_export_requests ` +
          'where principal_id = $1::uuid order by created_at desc limit ' + MAX_LIST,
          [principalId],
        );
        return { exports: rows.map(shapeExport), cleaned };
      });
    },

    async getExport(sessionToken, exportId) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const cleaned = await cleanupExpiredInTx(client, principalId);
        const row = await loadExportRow(client, exportId, principalId);
        if (!row) throw new Error('RESOURCE_NOT_FOUND');
        const receipts = await listExportReceipts(client, exportId, principalId);
        return { export: shapeExport(row), receipts, cleaned };
      });
    },

    async createExport(sessionToken, input) {
      const result = await guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const categories = normalizeExportCategories(input.categories);
        const digest = digestOf({ endpoint: ENDPOINT_CREATE, categories });

        if (input.idempotencyKey) {
          const replayId = await findReceipt(client, ENDPOINT_CREATE, input.idempotencyKey, digest);
          if (replayId) {
            const row = await loadExportRow(client, replayId, principalId);
            if (!row) throw new Error('RESOURCE_NOT_FOUND');
            return {
              export: shapeExport(row),
              receipt: null,
              receipts: await listExportReceipts(client, replayId, principalId),
              downloadToken: null,
              downloadPath: null,
              replayed: true,
            };
          }
        }

        const data = await loadExportData(client, categories, principalId);
        const exportId = randomUUID();
        const createdAt = now();
        const expiresAt = new Date(createdAt.getTime() + PERSONAL_EXPORT_VALIDITY_DAYS * 24 * 60 * 60 * 1000);

        const markFailed = async (failureReason) => {
          const safeReason = DB_REASONS.includes(failureReason) ? failureReason : 'EXPORT_GENERATION_FAILED';
          const { rows } = await client.query(
            'insert into personal.data_export_requests ' +
            '(export_id, principal_id, status, categories, scope, manifest, exclusions, policy_version, ' +
            'expires_at, failure_reason) values ($1::uuid, $2::uuid, \'FAILED\', $3::text[], $4::jsonb, $5::jsonb, ' +
            '$6::jsonb, $7, $8::timestamptz, $9) returning ' + EXPORT_COLUMNS,
            [
              exportId, principalId, categories, JSON.stringify({}), JSON.stringify({}), '[]',
              PERSONAL_DATA_RIGHTS_POLICY_VERSION, expiresAt.toISOString(), safeReason,
            ],
          );
          const receipt = await insertExportReceipt(client, {
            exportId, principalId, receiptType: 'GENERATION_FAILED', detail: { reason: safeReason },
          });
          return {
            failed: true,
            reason: safeReason === 'EXPORT_TOO_LARGE' ? 'EXPORT_TOO_LARGE' : 'EXPORT_GENERATION_FAILED',
            exportId,
            export: shapeExport(rows[0]),
            receipt,
            receipts: [receipt],
            replayed: false,
          };
        };

        let pkg;
        let zip;
        try {
          pkg = buildPackage({
            exportId,
            generatedAt: createdAt.toISOString(),
            expiresAt: expiresAt.toISOString(),
            principalId,
            categories,
            data,
          });
          zip = zipBuilder(pkg.files.map((file) => ({
            path: file.path,
            data: Buffer.isBuffer(file.content) ? file.content : Buffer.from(file.content, 'utf8'),
          })), { mtime: createdAt });
          if (!Buffer.isBuffer(zip)) throw new Error('EXPORT_GENERATION_FAILED');
          if (zip.length > PERSONAL_EXPORT_MAX_PACKAGE_BYTES) throw new Error('EXPORT_TOO_LARGE');
        } catch (error) {
          const code = error instanceof Error ? error.message : '';
          if (code === 'EXPORT_TOO_LARGE') return markFailed('EXPORT_TOO_LARGE');
          return markFailed('EXPORT_GENERATION_FAILED');
        }

        const packageSha256 = sha256Hex(zip);
        const token = randomBytes(32).toString('hex');
        const tokenHash = sha256Hex(token);
        const { rows } = await client.query(
          'insert into personal.data_export_requests ' +
          '(export_id, principal_id, status, categories, scope, manifest, exclusions, policy_version, ' +
          'package_sha256, package_size_bytes, package_bytes, download_token_hash, expires_at) ' +
          'values ($1::uuid, $2::uuid, \'READY\', $3::text[], $4::jsonb, $5::jsonb, $6::jsonb, $7, $8, $9::bigint, $10::bytea, $11, $12::timestamptz) ' +
          'returning ' + EXPORT_COLUMNS,
          [
            exportId, principalId, categories,
            JSON.stringify(pkg.scope), JSON.stringify(pkg.manifest), JSON.stringify(pkg.exclusions),
            PERSONAL_DATA_RIGHTS_POLICY_VERSION, packageSha256, zip.length, zip, tokenHash, expiresAt.toISOString(),
          ],
        );
        const exportRow = shapeExport(rows[0]);
        const receipt = await insertExportReceipt(client, {
          exportId,
          principalId,
          receiptType: 'GENERATED',
          detail: { categories, packageSha256, packageSizeBytes: zip.length, validityDays: PERSONAL_EXPORT_VALIDITY_DAYS },
        });
        if (input.idempotencyKey) {
          await insertIdempotencyReceipt(client, ENDPOINT_CREATE, input.idempotencyKey, digest, principalId, exportId);
        }
        return {
          export: exportRow,
          receipt,
          receipts: [receipt],
          downloadToken: token,
          downloadPath: `/api/personal/exports/${exportId}/download?token=${token}`,
          replayed: false,
        };
      });
      if (result.failed) {
        const error = new Error(result.reason);
        error.exportId = result.exportId;
        throw error;
      }
      return result;
    },

    async revokeExport(sessionToken, exportId, input) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const row = await loadExportRow(client, exportId, principalId, 'package_bytes');
        if (!row) throw new Error('RESOURCE_NOT_FOUND');
        if (row.status === 'REVOKED') {
          return {
            export: shapeExport(row),
            receipt: null,
            receipts: await listExportReceipts(client, exportId, principalId),
            replayed: true,
          };
        }
        if (row.status === 'EXPIRED') throw new Error('EXPORT_EXPIRED');
        if (row.status === 'FAILED') throw new Error('RESOURCE_NOT_FOUND');
        if (input.expectedVersion !== undefined && input.expectedVersion !== null
          && Number(input.expectedVersion) !== Number(row.row_version)) {
          throw new Error('VERSION_CONFLICT');
        }
        const { rows } = await client.query(
          'update personal.data_export_requests set status = \'REVOKED\', revoked_at = now(), ' +
          'revocation_reason = $3, package_bytes = null, purged_at = now(), row_version = row_version + 1, ' +
          'updated_at = now() where export_id = $1::uuid and principal_id = $2::uuid returning ' + EXPORT_COLUMNS,
          [exportId, principalId, input.reason],
        );
        const receipt = await insertExportReceipt(client, {
          exportId,
          principalId,
          receiptType: 'REVOKED',
          detail: { reason: input.reason, packagePurged: true },
        });
        return {
          export: shapeExport(rows[0]),
          receipt,
          receipts: await listExportReceipts(client, exportId, principalId),
          replayed: false,
        };
      });
    },

    /** 重新签发下载凭据：旧凭据立即失效；已撤销/过期/清理的导出拒绝签发。 */
    async issueDownloadCredential(sessionToken, exportId) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const row = await loadExportRow(client, exportId, principalId, 'expires_at <= now() as is_expired');
        if (!row) throw new Error('RESOURCE_NOT_FOUND');
        if (row.status === 'REVOKED') {
          await insertExportReceipt(client, {
            exportId, principalId, receiptType: 'DOWNLOAD_DENIED', detail: { reason: 'EXPORT_REVOKED', phase: 'CREDENTIAL' },
          });
          return { denied: 'EXPORT_REVOKED' };
        }
        if (row.status === 'EXPIRED' || (row.status === 'READY' && row.is_expired === true)) {
          if (row.status === 'READY') {
            await client.query(
              'update personal.data_export_requests set status = \'EXPIRED\', package_bytes = null, purged_at = now(), ' +
              'row_version = row_version + 1, updated_at = now() where export_id = $1::uuid and principal_id = $2::uuid',
              [exportId, principalId],
            );
            await insertExportReceipt(client, {
              exportId, principalId, receiptType: 'EXPIRED_CLEANED', detail: { reason: 'EXPORT_EXPIRED', packagePurged: true },
            });
          }
          await insertExportReceipt(client, {
            exportId, principalId, receiptType: 'DOWNLOAD_DENIED', detail: { reason: 'EXPORT_EXPIRED', phase: 'CREDENTIAL' },
          });
          return { denied: 'EXPORT_EXPIRED' };
        }
        if (row.status !== 'READY') throw new Error('RESOURCE_NOT_FOUND');
        if (!row.package_sha256) {
          await insertExportReceipt(client, {
            exportId, principalId, receiptType: 'DOWNLOAD_DENIED', detail: { reason: 'EXPORT_PURGED', phase: 'CREDENTIAL' },
          });
          return { denied: 'EXPORT_PURGED' };
        }
        const token = randomBytes(32).toString('hex');
        const { rows } = await client.query(
          'update personal.data_export_requests set download_token_hash = $3, row_version = row_version + 1, ' +
          'updated_at = now() where export_id = $1::uuid and principal_id = $2::uuid returning ' + EXPORT_COLUMNS,
          [exportId, principalId, sha256Hex(token)],
        );
        await insertExportReceipt(client, {
          exportId, principalId, receiptType: 'CREDENTIAL_ISSUED', detail: { expiresAt: row.expires_at },
        });
        return {
          ok: true,
          token,
          expiresAt: row.expires_at,
          export: shapeExport(rows[0]),
          downloadPath: `/api/personal/exports/${exportId}/download?token=${token}`,
        };
      });
    },

    /**
     * 私有下载：同 Principal 会话 + 下载凭据双重校验；异主/不存在 → RESOURCE_NOT_FOUND；
     * 过期/撤销/凭据错误/已清理写 DOWNLOAD_DENIED 回执后拒绝。
     */
    async downloadExport(sessionToken, exportId, token) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const { rows } = await client.query(
          `select ${EXPORT_COLUMNS}, package_bytes, expires_at <= now() as is_expired ` +
          'from personal.data_export_requests where export_id = $1::uuid and principal_id = $2::uuid for update',
          [exportId, principalId],
        );
        const row = rows[0];
        if (!row) throw new Error('RESOURCE_NOT_FOUND');

        const deny = async (reason) => {
          await insertExportReceipt(client, {
            exportId, principalId, receiptType: 'DOWNLOAD_DENIED', detail: { reason, phase: 'DOWNLOAD' },
          });
          return { denied: reason };
        };

        if (row.status === 'REVOKED') return deny('EXPORT_REVOKED');
        if (row.status === 'EXPIRED' || (row.status === 'READY' && row.is_expired === true)) {
          if (row.status === 'READY') {
            await client.query(
              'update personal.data_export_requests set status = \'EXPIRED\', package_bytes = null, purged_at = now(), ' +
              'row_version = row_version + 1, updated_at = now() where export_id = $1::uuid and principal_id = $2::uuid',
              [exportId, principalId],
            );
            await insertExportReceipt(client, {
              exportId, principalId, receiptType: 'EXPIRED_CLEANED', detail: { reason: 'EXPORT_EXPIRED', packagePurged: true },
            });
          }
          return deny('EXPORT_EXPIRED');
        }
        if (row.status === 'FAILED') throw new Error('RESOURCE_NOT_FOUND');
        const expectedHash = row.download_token_hash ?? '';
        if (typeof token !== 'string' || !expectedHash || sha256Hex(token) !== expectedHash) {
          return deny('DOWNLOAD_TOKEN_INVALID');
        }
        if (!row.package_bytes) return deny('EXPORT_PURGED');
        const bytes = Buffer.isBuffer(row.package_bytes) ? row.package_bytes : Buffer.from(row.package_bytes);
        const sha256 = row.package_sha256;
        if (sha256Hex(bytes) !== sha256) {
          return deny('EXPORT_INTEGRITY_INVALID');
        }
        await insertExportReceipt(client, {
          exportId, principalId, receiptType: 'DOWNLOADED',
          detail: { packageSha256: sha256, packageSizeBytes: bytes.length },
        });
        return {
          ok: true,
          exportId,
          bytes,
          sha256,
          sizeBytes: bytes.length,
          filename: `mohen-personal-export-${exportId}.zip`,
          expiresAt: row.expires_at,
        };
      });
    },
  };
}

export const PERSONAL_EXPORT_REASONS = DB_REASONS;
