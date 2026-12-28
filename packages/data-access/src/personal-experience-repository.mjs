/**
 * P-03 个人体验服务 —— 兴趣脉络 / 继续体验 Resume / 我的旅程。
 *
 * 施工依据：B3 V1.72 §11.7.10（对象语义）与 §11.7.11（本地施工级技术合同）：
 *   - §11.7.11.2 最小物理模型：interest_topics / interest_candidates / interest_relations /
 *     resume_items / journeys / domain_events；
 *   - §11.7.11.3 API 资源合同：仅本人可读写（RLS）、写操作 CAS expected_version、
 *     幂等键同 Digest 回放 / 异 Digest IDEMPOTENCY_KEY_REUSED、write_receipts 持久回执；
 *   - §11.7.11.4 源模块 Checkpoint 适配器：Resume 首版仅启用已由源码+隔离测试证实的来源
 *     （JOURNEY：个人旅程自身行；WATCH：经注入的 WATCH 正式 Checkpoint 服务校验）；
 *     EXP/STUDIO 未就绪一律 SOURCE_NOT_READY，
 *     不直连 public.watch_sessions、不伪造恢复成功；
 *   - §11.7.11.5 安全与生命周期：只删个人关系/聚合（软删除），不删源对象；事件只追加。
 *
 * 边界：不复制源模块任务/会话/正文；不从点击/曝光/停留推断兴趣；
 * 当前 G2 消费链未通过前不生成 Agent 候选（本仓库不提供候选自动生成；候选由系统/证据流程产生，
 * 只暴露读取与用户决定）；导出/全量删除/分享/Provider 外传不在本服务范围。
 */
import { createHash, randomUUID } from 'node:crypto';
import { createAppTransaction } from './app-transaction.mjs';

const MAX_LIST = 200;

export const PERSONAL_INTEREST_TOPIC_STATUSES = Object.freeze(['ACTIVE', 'SUPPRESSED', 'ARCHIVED']);
export const PERSONAL_CANDIDATE_DECISIONS = Object.freeze(['ACCEPT', 'REJECT', 'HIDE', 'WITHDRAW']);
export const PERSONAL_CANDIDATE_STATUSES = Object.freeze([
  'PENDING', 'ACCEPTED', 'REJECTED', 'HIDDEN', 'WITHDRAWN', 'EXPIRED',
]);
export const PERSONAL_RESUME_SOURCE_SURFACES = Object.freeze(['EXP', 'WATCH', 'STUDIO', 'JOURNEY']);
// 已由源码与隔离测试证明具备 Checkpoint 读取/恢复服务的来源：
// 个人旅程自身（同一 personal.journeys 聚合，可逐次重查 Owner/Principal/Revision）；
// 观看 WATCH（经注入的 WATCH 正式 Checkpoint 服务重核本人/作品修订/设备作用域/发布资格，不直连观看表）。
export const PERSONAL_RESUME_READY_SURFACES = Object.freeze(['JOURNEY', 'WATCH']);
export const PERSONAL_RESUME_STATUSES = Object.freeze(['ACTIVE', 'PAUSED', 'COMPLETED', 'SOURCE_INVALID']);
export const PERSONAL_JOURNEY_STATUSES = Object.freeze(['DRAFT', 'IN_PROGRESS', 'PAUSED', 'ARCHIVED']);
export const PERSONAL_JOURNEY_COMMANDS = Object.freeze([
  'ADD_NODE', 'MOVE_NODE', 'REMOVE_NODE', 'ADD_EDGE', 'REMOVE_EDGE',
  'CREATE_BRANCH', 'SWITCH_BRANCH', 'SET_STAGE',
  'PAUSE', 'RESUME', 'ARCHIVE', 'REOPEN',
  'ACCEPT_CANDIDATE', 'REJECT_CANDIDATE',
]);
export const PERSONAL_JOURNEY_EDGE_TYPES = Object.freeze(['FOLLOWS', 'RELATED_TO']);
export const PERSONAL_EXPERIENCE_REASONS = Object.freeze([
  'AUTH_REQUIRED', 'RESOURCE_NOT_FOUND', 'PRINCIPAL_MISMATCH', 'GRANT_DENIED',
  'TYPED_REF_INVALID', 'SOURCE_REVISION_INVALID', 'CHECKPOINT_INVALID', 'SOURCE_NOT_READY',
  'RECOVERY_BLOCKED', 'RETURN_ANCHOR_INVALID', 'CANDIDATE_NOT_PENDING',
  'JOURNEY_INVALID_TRANSITION', 'VERSION_CONFLICT', 'IDEMPOTENCY_KEY_REUSED',
  'IDENTITY_NOT_READY', 'PERSONAL_SERVICE_UNAVAILABLE',
]);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const HTML_TAG_RE = /<\/?[a-zA-Z][^>]*>/;
const ACTIVATION_NOTE = 'AGENT_CANDIDATE_GENERATION_CLOSED_UNTIL_G2_CONSUMPTION_CHAIN';

const TOPIC_COLUMNS =
  'interest_topic_id::text as id, title, description, topic_status, expressions, evidence_refs, ' +
  'row_version::text as row_version, created_at::text as created_at, updated_at::text as updated_at, ' +
  'deleted_at::text as deleted_at';
const CANDIDATE_COLUMNS =
  'interest_candidate_id::text as id, proposed_title, explanation, evidence_refs, candidate_source, ' +
  'candidate_status, created_by_actor_ref, accepted_topic_id::text as accepted_topic_id, ' +
  'candidate_version::text as candidate_version, created_at::text as created_at, ' +
  'updated_at::text as updated_at, decided_at::text as decided_at';
const RELATION_COLUMNS =
  'interest_relation_id::text as id, from_topic_id::text as from_topic_id, to_topic_id::text as to_topic_id, ' +
  'relation_type, relation_note, evidence_refs, row_version::text as row_version, ' +
  'created_at::text as created_at, updated_at::text as updated_at, deleted_at::text as deleted_at';
const RESUME_COLUMNS =
  'resume_item_id::text as id, source_surface, source_type, source_id, source_revision, checkpoint_ref, ' +
  'focus_ref, recovery_summary, next_step, return_anchor, resume_status, last_recovered_at::text as last_recovered_at, ' +
  'row_version::text as row_version, created_at::text as created_at, updated_at::text as updated_at, ' +
  'deleted_at::text as deleted_at';
const JOURNEY_COLUMNS =
  'journey_id::text as id, title, goal, description, journey_status, journey_state, ' +
  'row_version::text as row_version, created_at::text as created_at, updated_at::text as updated_at, ' +
  'deleted_at::text as deleted_at';

const TOPIC_PROBE = 'select 1 from personal.interest_topics where interest_topic_id = $1::uuid '
  + 'and deleted_at is null and principal_id = identity.current_app_principal_id() limit 1';
const RESUME_PROBE = 'select 1 from personal.resume_items where resume_item_id = $1::uuid '
  + 'and deleted_at is null and principal_id = identity.current_app_principal_id() limit 1';
const JOURNEY_PROBE = 'select 1 from personal.journeys where journey_id = $1::uuid '
  + 'and deleted_at is null and principal_id = identity.current_app_principal_id() limit 1';

function digestOf(value) {
  return createHash('sha256').update(JSON.stringify(value ?? null)).digest('hex');
}

function parseJson(value) {
  if (typeof value === 'string') {
    try { return JSON.parse(value); } catch { return null; }
  }
  return value ?? null;
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function hasHtml(value) {
  return typeof value === 'string' && HTML_TAG_RE.test(value);
}

function boundedText(value, min, max) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length < min || trimmed.length > max) return null;
  if (hasHtml(trimmed)) return null;
  return trimmed;
}

function optionalText(value, max) {
  if (value === undefined || value === null) return { provided: false, value: null };
  if (typeof value !== 'string') return { provided: true, invalid: true };
  const trimmed = value.trim();
  if (!trimmed) return { provided: true, value: null };
  if (trimmed.length > max || hasHtml(trimmed)) return { provided: true, invalid: true };
  return { provided: true, value: trimmed };
}

function normalizeTitle(title) {
  return String(title).trim().replace(/\s+/g, ' ').toLowerCase();
}

function shapeTopic(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? null,
    topicStatus: row.topic_status,
    expressions: parseJson(row.expressions) ?? [],
    evidenceRefs: parseJson(row.evidence_refs) ?? [],
    rowVersion: Number(row.row_version),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at ?? null,
  };
}

function shapeCandidate(row) {
  if (!row) return null;
  return {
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
  };
}

function shapeRelation(row) {
  if (!row) return null;
  return {
    id: row.id,
    fromTopicId: row.from_topic_id,
    toTopicId: row.to_topic_id,
    relationType: row.relation_type,
    relationNote: row.relation_note ?? null,
    evidenceRefs: parseJson(row.evidence_refs) ?? [],
    rowVersion: Number(row.row_version),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at ?? null,
  };
}

function shapeResume(row) {
  if (!row) return null;
  return {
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
    deletedAt: row.deleted_at ?? null,
  };
}

function shapeJourney(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    goal: row.goal ?? null,
    description: row.description ?? null,
    journeyStatus: row.journey_status,
    journeyState: parseJson(row.journey_state) ?? emptyJourneyState(),
    rowVersion: Number(row.row_version),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at ?? null,
  };
}

export function emptyJourneyState() {
  return {
    confirmed_nodes: [],
    candidate_nodes: [],
    edges: [],
    branches: [],
    stages: [],
    unresolved_questions: [],
    current_branch_id: null,
  };
}

function jsonSize(value) {
  try { return JSON.stringify(value).length; } catch { return Number.MAX_SAFE_INTEGER; }
}

function sanitizeTree(value, depth) {
  if (depth > 4) return false;
  if (value === null) return true;
  if (typeof value === 'string') return value.length <= 500 && !hasHtml(value);
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'boolean') return true;
  if (Array.isArray(value)) {
    if (value.length > 32) return false;
    return value.every((item) => sanitizeTree(item, depth + 1));
  }
  if (isPlainObject(value)) {
    const keys = Object.keys(value);
    if (keys.length > 24) return false;
    return keys.every((key) => key.length <= 64 && sanitizeTree(value[key], depth + 1));
  }
  return false;
}

export function isPlainJsonEnvelope(value, maxBytes, maxDepth = 3) {
  if (!isPlainObject(value)) return false;
  if (jsonSize(value) > maxBytes) return false;
  return sanitizeTree(value, 1) && maxDepth >= 1;
}

export function isValidReturnAnchor(anchor) {
  if (!isPlainObject(anchor)) return false;
  const keys = Object.keys(anchor);
  const allowed = new Set(['surface', 'path', 'viewKey', 'params']);
  if (keys.length === 0 || keys.some((key) => !allowed.has(key))) return false;
  if (jsonSize(anchor) > 4096) return false;
  if (typeof anchor.path !== 'string') return false;
  if (!/^\/[A-Za-z0-9\-._~/?=&%#]*$/.test(anchor.path) || anchor.path.length > 512) return false;
  if (anchor.path.startsWith('//')) return false;
  if (anchor.surface !== undefined) {
    if (typeof anchor.surface !== 'string' || !['home', 'explore', 'studio', 'admin', 'watch', 'personal'].includes(anchor.surface)) {
      return false;
    }
  }
  if (anchor.viewKey !== undefined) {
    if (typeof anchor.viewKey !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(anchor.viewKey)) return false;
  }
  if (anchor.params !== undefined) {
    if (!isPlainObject(anchor.params)) return false;
    const entries = Object.entries(anchor.params);
    if (entries.length > 16) return false;
    for (const [key, val] of entries) {
      if (!/^[a-zA-Z0-9_]{1,40}$/.test(key)) return false;
      if (typeof val !== 'string' || val.length > 200 || hasHtml(val)) return false;
    }
  }
  return true;
}

export function isValidTypedRef(ref) {
  if (!isPlainObject(ref)) return false;
  if (typeof ref.sourceType !== 'string' || typeof ref.sourceId !== 'string' || typeof ref.sourceRevision !== 'string') {
    return false;
  }
  const st = ref.sourceType.trim();
  const si = ref.sourceId.trim();
  const sr = ref.sourceRevision.trim();
  if (!st || st.length > 64 || !si || si.length > 200 || !sr || sr.length > 200) return false;
  return !hasHtml(st) && !hasHtml(si) && !hasHtml(sr);
}

export function isValidJourneyCheckpoint(surface, checkpoint, sourceRef) {
  if (surface !== 'JOURNEY') return null;
  if (!isPlainObject(checkpoint) || jsonSize(checkpoint) > 2048) return null;
  const keys = Object.keys(checkpoint);
  if (keys.some((key) => key !== 'journey_id' && key !== 'journey_revision')) return null;
  if (typeof checkpoint.journey_id !== 'string' || !UUID_RE.test(checkpoint.journey_id)) return null;
  const revision = Number(checkpoint.journey_revision);
  if (!Number.isInteger(revision) || revision < 1) return null;
  if (!sourceRef) return { journeyId: checkpoint.journey_id, journeyRevision: revision };
  if (sourceRef.sourceType !== 'journey') return null;
  if (sourceRef.sourceId.trim() !== checkpoint.journey_id) return null;
  if (String(sourceRef.sourceRevision).trim() !== String(revision)) return null;
  return { journeyId: checkpoint.journey_id, journeyRevision: revision };
}

// WATCH 来源 Checkpoint 引用（P-03 Resume，PER-010 / XWK-010）：
// 只保存 WATCH 正式 Checkpoint 的引用（作品修订 + 设备作用域 + 观看进度行版本），
// 不复制 playhead / 章节正文；来源真源始终是 WATCH（public.watch_sessions + API-081 服务）。
export function resolveWatchResumeCheckpoint(checkpoint, sourceRef) {
  if (!isPlainObject(checkpoint) || jsonSize(checkpoint) > 2048) {
    return { ok: false, reasonCode: 'CHECKPOINT_INVALID' };
  }
  const allowed = new Set(['work_id', 'revision_id', 'device_scope', 'watch_session_version']);
  if (Object.keys(checkpoint).some((key) => !allowed.has(key))) {
    return { ok: false, reasonCode: 'CHECKPOINT_INVALID' };
  }
  const workId = typeof checkpoint.work_id === 'string' ? checkpoint.work_id.trim() : '';
  const revisionId = typeof checkpoint.revision_id === 'string' ? checkpoint.revision_id.trim() : '';
  const deviceScope = typeof checkpoint.device_scope === 'string' ? checkpoint.device_scope.trim() : '';
  const version = Number(checkpoint.watch_session_version);
  if (!UUID_RE.test(workId) || !UUID_RE.test(revisionId)) {
    return { ok: false, reasonCode: 'CHECKPOINT_INVALID' };
  }
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(deviceScope)) {
    return { ok: false, reasonCode: 'CHECKPOINT_INVALID' };
  }
  if (!Number.isInteger(version) || version < 1) {
    return { ok: false, reasonCode: 'CHECKPOINT_INVALID' };
  }
  const shaped = { workId, revisionId, deviceScope, watchSessionVersion: version };
  if (!sourceRef) return { ok: true, checkpoint: shaped };
  if (sourceRef.sourceType !== 'work_revision') return { ok: false, reasonCode: 'TYPED_REF_INVALID' };
  if (String(sourceRef.sourceId).trim() !== workId) return { ok: false, reasonCode: 'SOURCE_REVISION_INVALID' };
  if (String(sourceRef.sourceRevision).trim() !== revisionId) return { ok: false, reasonCode: 'SOURCE_REVISION_INVALID' };
  return { ok: true, checkpoint: shaped };
}

export function isValidWatchCheckpoint(surface, checkpoint, sourceRef) {
  if (surface !== 'WATCH') return null;
  const result = resolveWatchResumeCheckpoint(checkpoint, sourceRef);
  return result.ok ? result.checkpoint : null;
}

function validateExpression(expression) {
  if (!isPlainObject(expression)) return null;
  const text = boundedText(expression.text, 1, 1000);
  const kind = boundedText(expression.expression_kind, 1, 64);
  if (!text || !kind) return null;
  if (!/^[A-Z0-9_]{1,64}$/.test(kind)) return null;
  return { text, expression_kind: kind };
}

async function principalOf(client) {
  const { rows } = await client.query(
    'select principal_id::text as principal_id from identity.ensure_current_principal()',
  );
  if (!rows[0]?.principal_id) throw new Error('IDENTITY_NOT_READY');
  return rows[0].principal_id;
}

async function appendEvent(client, event) {
  const actorRef = event.actorRef ?? 'principal:self';
  await client.query(
    'insert into personal.domain_events ' +
    '(principal_id, aggregate_type, aggregate_id, aggregate_version, event_type, actor_type, actor_ref, event_refs) ' +
    'values ($1::uuid, $2, $3::uuid, $4::bigint, $5, $6, $7, $8::jsonb)',
    [
      event.principalId,
      event.aggregateType,
      event.aggregateId,
      event.aggregateVersion,
      event.eventType,
      event.actorType ?? 'USER',
      actorRef,
      JSON.stringify(event.eventRefs ?? []),
    ],
  );
}

async function checkReplay(client, endpoint, idempotencyKey, digest) {
  if (!idempotencyKey) return null;
  const { rows } = await client.query(
    'select receipt_id::text as receipt_id, request_digest, resource_type, resource_id::text as resource_id ' +
    'from personal.write_receipts where principal_id = identity.current_app_principal_id() ' +
    'and endpoint = $1 and idempotency_key = $2::uuid',
    [endpoint, idempotencyKey],
  );
  if (!rows.length) return null;
  if (rows[0].request_digest !== digest) throw new Error('IDEMPOTENCY_KEY_REUSED');
  return {
    receiptId: rows[0].receipt_id,
    resourceType: rows[0].resource_type,
    resourceId: rows[0].resource_id,
  };
}

async function recordReceipt(client, endpoint, idempotencyKey, digest, resourceType, resourceId) {
  if (!idempotencyKey) return null;
  const { rows } = await client.query(
    'insert into personal.write_receipts ' +
    '(principal_id, endpoint, idempotency_key, request_digest, resource_type, resource_id) ' +
    'values (identity.current_app_principal_id(), $1, $2::uuid, $3, $4, $5::uuid) ' +
    'on conflict do nothing returning receipt_id::text as receipt_id',
    [endpoint, idempotencyKey, digest, resourceType, resourceId],
  );
  return rows[0]?.receipt_id ?? null;
}

const DB_REASONS = [
  'TYPED_REF_INVALID', 'SOURCE_REVISION_INVALID', 'CHECKPOINT_INVALID', 'SOURCE_NOT_READY',
  'RECOVERY_BLOCKED', 'RETURN_ANCHOR_INVALID', 'CANDIDATE_NOT_PENDING', 'JOURNEY_INVALID_TRANSITION',
  'VERSION_CONFLICT', 'IDEMPOTENCY_KEY_REUSED', 'GRANT_DENIED', 'RESOURCE_NOT_FOUND',
  'IDENTITY_NOT_READY', 'PRINCIPAL_MISMATCH',
];

function translate(error) {
  const message = error instanceof Error ? error.message : '';
  if (message.includes('duplicate key value')) {
    return new Error('VERSION_CONFLICT');
  }
  if (message.includes('invalid input syntax for type uuid')) {
    return new Error('TYPED_REF_INVALID');
  }
  for (const reason of DB_REASONS) {
    if (message.includes(reason)) return new Error(reason);
  }
  return new Error('PERSONAL_SERVICE_UNAVAILABLE');
}

async function throwConflictOrNotFound(client, probeSql, id) {
  const { rows } = await client.query(probeSql, [id]);
  throw new Error(rows.length ? 'VERSION_CONFLICT' : 'RESOURCE_NOT_FOUND');
}

function validateTopicInput(input) {
  const title = boundedText(input.title, 1, 120);
  if (!title) throw new Error('TYPED_REF_INVALID');
  const description = optionalText(input.description, 2000);
  if (description.invalid) throw new Error('TYPED_REF_INVALID');
  const expression = validateExpression(input.expression);
  if (!expression) throw new Error('TYPED_REF_INVALID');
  return { title, description: description.value, expression };
}

async function loadTopicById(client, id) {
  const { rows } = await client.query(
    `select ${TOPIC_COLUMNS} from personal.interest_topics where interest_topic_id = $1::uuid ` +
    'and deleted_at is null and principal_id = identity.current_app_principal_id() limit 1',
    [id],
  );
  return shapeTopic(rows[0]);
}

async function findActiveTopicByTitle(client, principalId, title, lock) {
  const { rows } = await client.query(
    `select ${TOPIC_COLUMNS} from personal.interest_topics ` +
    'where principal_id = $1::uuid and deleted_at is null and topic_status = \'ACTIVE\' ' +
    'and lower(regexp_replace(btrim(title), \'\\s+\', \' \', \'g\')) = $2 ' +
    (lock ? 'for update' : 'limit 1'),
    [principalId, normalizeTitle(title)],
  );
  return rows[0] ?? null;
}

const TOPIC_TRANSITIONS = {
  ACCEPT: 'ACCEPTED',
  REJECT: 'REJECTED',
  HIDE: 'HIDDEN',
  WITHDRAW: 'WITHDRAWN',
};

export function createPersonalExperienceRepository(pool) {
  const transaction = createAppTransaction(pool, 'PERSONAL_IDENTITY_SESSION_REQUIRED');
  const guarded = async (sessionToken, operation) => {
    try {
      return await transaction(sessionToken, operation);
    } catch (error) {
      throw translate(error);
    }
  };

  // ---------- 兴趣脉络 ----------
  async function listInterests(sessionToken) {
    return guarded(sessionToken, async (client) => {
      const { rows: topics } = await client.query(
        `select ${TOPIC_COLUMNS} from personal.interest_topics ` +
        'where deleted_at is null and principal_id = identity.current_app_principal_id() ' +
        `order by updated_at desc, interest_topic_id limit ${MAX_LIST}`,
      );
      const { rows: relations } = await client.query(
        `select ${RELATION_COLUMNS} from personal.interest_relations r ` +
        'where r.deleted_at is null and r.principal_id = identity.current_app_principal_id() ' +
        'and exists (select 1 from personal.interest_topics t where t.interest_topic_id = r.from_topic_id and t.deleted_at is null) ' +
        'and exists (select 1 from personal.interest_topics t where t.interest_topic_id = r.to_topic_id and t.deleted_at is null) ' +
        `order by r.created_at desc, r.interest_relation_id limit ${MAX_LIST}`,
      );
      return {
        items: topics.map(shapeTopic),
        relations: relations.map(shapeRelation),
        nextCursor: null,
      };
    });
  }

  async function createInterest(sessionToken, input) {
    const { title, description, expression } = validateTopicInput(input);
    return guarded(sessionToken, async (client) => {
      const principalId = await principalOf(client);
      const endpoint = 'POST /api/personal/interests';
      const digest = digestOf({
        endpoint, title, description: description ?? null, expression,
      });
      const replay = await checkReplay(client, endpoint, input.idempotencyKey, digest);
      if (replay) {
        const item = await loadTopicById(client, replay.resourceId);
        if (!item) throw new Error('RESOURCE_NOT_FOUND');
        return { item, rowVersion: item.rowVersion, receiptId: replay.receiptId, replayed: true };
      }
      const normalized = normalizeTitle(title);
      const { rows: existingRows } = await client.query(
        `select ${TOPIC_COLUMNS} from personal.interest_topics ` +
        'where principal_id = $1::uuid and deleted_at is null and topic_status = \'ACTIVE\' ' +
        'and lower(regexp_replace(btrim(title), \'\\s+\', \' \', \'g\')) = $2 for update',
        [principalId, normalized],
      );
      const existing = existingRows[0];
      if (existing) {
        const expressions = parseJson(existing.expressions) ?? [];
        const nextExpressions = [...expressions, { ...expression, added_at: new Date().toISOString() }];
        const { rows } = await client.query(
          `update personal.interest_topics set expressions = $2::jsonb, ` +
          'description = coalesce(description, $3), row_version = row_version + 1, updated_at = now() ' +
          `where interest_topic_id = $1::uuid returning ${TOPIC_COLUMNS}`,
          [existing.id, JSON.stringify(nextExpressions), description ?? null],
        );
        const item = shapeTopic(rows[0]);
        await appendEvent(client, {
          principalId, aggregateType: 'INTEREST_TOPIC', aggregateId: item.id,
          aggregateVersion: item.rowVersion, eventType: 'INTEREST_EXPRESSION_ADDED',
          eventRefs: [{ action: 'EXPRESSION_APPENDED', expression_kind: expression.expression_kind }],
        });
        const receiptId = await recordReceipt(client, endpoint, input.idempotencyKey, digest, 'interest_topic', item.id);
        return { item, rowVersion: item.rowVersion, receiptId, replayed: false };
      }
      const firstExpression = [{ ...expression, added_at: new Date().toISOString() }];
      const { rows } = await client.query(
        `insert into personal.interest_topics (principal_id, title, description, expressions) ` +
        `values ($1::uuid, $2, $3, $4::jsonb) returning ${TOPIC_COLUMNS}`,
        [principalId, title, description ?? null, JSON.stringify(firstExpression)],
      );
      const item = shapeTopic(rows[0]);
      await appendEvent(client, {
        principalId, aggregateType: 'INTEREST_TOPIC', aggregateId: item.id,
        aggregateVersion: item.rowVersion, eventType: 'INTEREST_EXPRESSION_ADDED',
        eventRefs: [{ action: 'TOPIC_CREATED', expression_kind: expression.expression_kind }],
      });
      const receiptId = await recordReceipt(client, endpoint, input.idempotencyKey, digest, 'interest_topic', item.id);
      return { item, rowVersion: item.rowVersion, receiptId, replayed: false };
    });
  }

  async function getInterest(sessionToken, interestId) {
    if (!UUID_RE.test(String(interestId))) throw new Error('RESOURCE_NOT_FOUND');
    return guarded(sessionToken, async (client) => {
      const item = await loadTopicById(client, interestId);
      if (!item) throw new Error('RESOURCE_NOT_FOUND');
      return { item, rowVersion: item.rowVersion };
    });
  }

  async function updateInterest(sessionToken, interestId, input) {
    if (!UUID_RE.test(String(interestId))) throw new Error('RESOURCE_NOT_FOUND');
    const nextTitle = input.title === undefined ? undefined : boundedText(input.title, 1, 120);
    if (input.title !== undefined && !nextTitle) throw new Error('TYPED_REF_INVALID');
    const description = optionalText(input.description, 2000);
    if (description.invalid) throw new Error('TYPED_REF_INVALID');
    let nextStatus;
    if (input.topicStatus !== undefined) {
      if (!PERSONAL_INTEREST_TOPIC_STATUSES.includes(input.topicStatus)) throw new Error('TYPED_REF_INVALID');
      nextStatus = input.topicStatus;
    }
    if (nextTitle === undefined && !description.provided && nextStatus === undefined) {
      throw new Error('TYPED_REF_INVALID');
    }
    return guarded(sessionToken, async (client) => {
      const endpoint = `PATCH /api/personal/interests/${interestId}`;
      const digest = digestOf({
        endpoint, title: nextTitle ?? null, descriptionProvided: description.provided,
        description: description.value, topicStatus: nextStatus ?? null, expectedVersion: input.expectedVersion,
      });
      const replay = await checkReplay(client, endpoint, input.idempotencyKey, digest);
      if (replay) {
        const item = await loadTopicById(client, replay.resourceId);
        if (!item) throw new Error('RESOURCE_NOT_FOUND');
        return { item, rowVersion: item.rowVersion, receiptId: replay.receiptId, replayed: true };
      }
      const { rows } = await client.query(
        `update personal.interest_topics set title = coalesce($2, title), ` +
        'description = case when $3::boolean then $4 else description end, ' +
        'topic_status = coalesce($5, topic_status), row_version = row_version + 1, updated_at = now() ' +
        'where interest_topic_id = $1::uuid and deleted_at is null and row_version = $6::bigint ' +
        `and principal_id = identity.current_app_principal_id() returning ${TOPIC_COLUMNS}`,
        [interestId, nextTitle ?? null, description.provided, description.value, nextStatus ?? null, input.expectedVersion],
      );
      if (!rows.length) await throwConflictOrNotFound(client, TOPIC_PROBE, interestId);
      const item = shapeTopic(rows[0]);
      const changed = [];
      if (nextTitle !== undefined) changed.push('title');
      if (description.provided) changed.push('description');
      if (nextStatus !== undefined) changed.push('topic_status');
      await appendEvent(client, {
        principalId: await principalOf(client), aggregateType: 'INTEREST_TOPIC', aggregateId: item.id,
        aggregateVersion: item.rowVersion,
        eventType: nextStatus === 'SUPPRESSED' ? 'TOPIC_SUPPRESSED' : 'TOPIC_UPDATED',
        eventRefs: [{ action: 'TOPIC_PATCH', changed }],
      });
      const receiptId = await recordReceipt(client, endpoint, input.idempotencyKey, digest, 'interest_topic', item.id);
      return { item, rowVersion: item.rowVersion, receiptId, replayed: false };
    });
  }

  async function removeInterest(sessionToken, interestId, expectedVersion, idempotencyKey) {
    if (!UUID_RE.test(String(interestId))) throw new Error('RESOURCE_NOT_FOUND');
    if (!Number.isInteger(expectedVersion) || expectedVersion < 1) throw new Error('VERSION_CONFLICT');
    return guarded(sessionToken, async (client) => {
      const principalId = await principalOf(client);
      const endpoint = `DELETE /api/personal/interests/${interestId}`;
      const digest = digestOf({ endpoint, expectedVersion: Number(expectedVersion) });
      const replay = await checkReplay(client, endpoint, idempotencyKey, digest);
      if (replay) {
        const { rows } = await client.query(
          `select ${TOPIC_COLUMNS} from personal.interest_topics where interest_topic_id = $1::uuid ` +
          'and principal_id = identity.current_app_principal_id() limit 1',
          [interestId],
        );
        const item = shapeTopic(rows[0]);
        if (!item) throw new Error('RESOURCE_NOT_FOUND');
        return { item, rowVersion: item.rowVersion, receiptId: replay.receiptId, replayed: true };
      }
      const { rows } = await client.query(
        `update personal.interest_topics set deleted_at = now(), topic_status = 'ARCHIVED', ` +
        'row_version = row_version + 1, updated_at = now() ' +
        'where interest_topic_id = $1::uuid and deleted_at is null and row_version = $2::bigint ' +
        `and principal_id = identity.current_app_principal_id() returning ${TOPIC_COLUMNS}`,
        [interestId, expectedVersion],
      );
      if (!rows.length) await throwConflictOrNotFound(client, TOPIC_PROBE, interestId);
      const item = shapeTopic(rows[0]);
      // 解除该主题周围的个人关系（不删源对象），并逐条追加 RELATION_REMOVED 事件。
      const { rows: removedRelations } = await client.query(
        `update personal.interest_relations set deleted_at = now(), row_version = row_version + 1, updated_at = now() ` +
        'where principal_id = identity.current_app_principal_id() and deleted_at is null ' +
        `and (from_topic_id = $1::uuid or to_topic_id = $1::uuid) returning ${RELATION_COLUMNS}`,
        [interestId],
      );
      for (const row of removedRelations) {
        await appendEvent(client, {
          principalId, aggregateType: 'INTEREST_RELATION', aggregateId: row.id,
          aggregateVersion: Number(row.row_version), eventType: 'RELATION_REMOVED',
          eventRefs: [{ reason: 'TOPIC_DELETED' }],
        });
      }
      await appendEvent(client, {
        principalId, aggregateType: 'INTEREST_TOPIC', aggregateId: item.id,
        aggregateVersion: item.rowVersion, eventType: 'TOPIC_SUPPRESSED',
        eventRefs: [{ action: 'SOFT_DELETE' }],
      });
      const receiptId = await recordReceipt(client, endpoint, idempotencyKey, digest, 'interest_topic', item.id);
      return { item, rowVersion: item.rowVersion, receiptId, replayed: false };
    });
  }

  /** 关系写入（首版未开放独立 HTTP 路由；供领域服务与隔离集成验证使用）。 */
  async function createRelation(sessionToken, input) {
    const fromTopicId = String(input.fromTopicId ?? '');
    const toTopicId = String(input.toTopicId ?? '');
    if (!UUID_RE.test(fromTopicId) || !UUID_RE.test(toTopicId)) throw new Error('TYPED_REF_INVALID');
    if (fromTopicId === toTopicId) throw new Error('TYPED_REF_INVALID');
    const relationType = input.relationType ?? 'RELATED_TO';
    if (relationType !== 'RELATED_TO') throw new Error('TYPED_REF_INVALID');
    const note = optionalText(input.relationNote, 500);
    if (note.invalid) throw new Error('TYPED_REF_INVALID');
    const idempotencyKey = input.idempotencyKey ?? null;
    return guarded(sessionToken, async (client) => {
      const principalId = await principalOf(client);
      const endpoint = 'POST /api/personal/interests/relations';
      const digest = digestOf({
        endpoint, fromTopicId, toTopicId, relationType, relationNote: note.value ?? null,
      });
      const replay = await checkReplay(client, endpoint, idempotencyKey, digest);
      if (replay) {
        const { rows } = await client.query(
          `select ${RELATION_COLUMNS} from personal.interest_relations where interest_relation_id = $1::uuid ` +
          'and principal_id = identity.current_app_principal_id() limit 1',
          [replay.resourceId],
        );
        const item = shapeRelation(rows[0]);
        if (!item) throw new Error('RESOURCE_NOT_FOUND');
        return { item, rowVersion: item.rowVersion, receiptId: replay.receiptId, replayed: true };
      }
      // 两端必须同 Owner 且活动；复合外键与 RLS 双保险，此处先给出明确错误。
      const { rows: endpoints } = await client.query(
        `select interest_topic_id::text as id from personal.interest_topics ` +
        'where principal_id = $1::uuid and deleted_at is null and topic_status = \'ACTIVE\' ' +
        'and interest_topic_id in ($2::uuid, $3::uuid)',
        [principalId, fromTopicId, toTopicId],
      );
      if (endpoints.length !== 2) throw new Error('RESOURCE_NOT_FOUND');
      const { rows: existing } = await client.query(
        `select 1 from personal.interest_relations where principal_id = $1::uuid and deleted_at is null ` +
        'and from_topic_id = $2::uuid and to_topic_id = $3::uuid and relation_type = $4 limit 1',
        [principalId, fromTopicId, toTopicId, relationType],
      );
      if (existing.length) throw new Error('VERSION_CONFLICT');
      const { rows } = await client.query(
        `insert into personal.interest_relations (principal_id, from_topic_id, to_topic_id, relation_type, relation_note) ` +
        `values ($1::uuid, $2::uuid, $3::uuid, $4, $5) returning ${RELATION_COLUMNS}`,
        [principalId, fromTopicId, toTopicId, relationType, note.value ?? null],
      );
      const item = shapeRelation(rows[0]);
      await appendEvent(client, {
        principalId, aggregateType: 'INTEREST_RELATION', aggregateId: item.id,
        aggregateVersion: item.rowVersion, eventType: 'RELATION_CREATED',
        eventRefs: [{ from_topic_id: fromTopicId, to_topic_id: toTopicId, relation_type: relationType }],
      });
      const receiptId = await recordReceipt(client, endpoint, idempotencyKey, digest, 'interest_relation', item.id);
      return { item, rowVersion: item.rowVersion, receiptId, replayed: false };
    });
  }

  async function removeRelation(sessionToken, relationId, expectedVersion) {
    if (!UUID_RE.test(String(relationId))) throw new Error('RESOURCE_NOT_FOUND');
    if (!Number.isInteger(expectedVersion) || expectedVersion < 1) throw new Error('VERSION_CONFLICT');
    return guarded(sessionToken, async (client) => {
      const principalId = await principalOf(client);
      const { rows } = await client.query(
        `update personal.interest_relations set deleted_at = now(), row_version = row_version + 1, updated_at = now() ` +
        'where interest_relation_id = $1::uuid and deleted_at is null and row_version = $2::bigint ' +
        `and principal_id = identity.current_app_principal_id() returning ${RELATION_COLUMNS}`,
        [relationId, expectedVersion],
      );
      if (!rows.length) {
        const { rows: probe } = await client.query(
          'select 1 from personal.interest_relations where interest_relation_id = $1::uuid and deleted_at is null ' +
          'and principal_id = identity.current_app_principal_id() limit 1',
          [relationId],
        );
        throw new Error(probe.length ? 'VERSION_CONFLICT' : 'RESOURCE_NOT_FOUND');
      }
      const item = shapeRelation(rows[0]);
      await appendEvent(client, {
        principalId, aggregateType: 'INTEREST_RELATION', aggregateId: item.id,
        aggregateVersion: item.rowVersion, eventType: 'RELATION_REMOVED',
        eventRefs: [{ action: 'SOFT_DELETE' }],
      });
      return { item, rowVersion: item.rowVersion, replayed: false };
    });
  }

  async function listCandidates(sessionToken) {
    return guarded(sessionToken, async (client) => {
      const { rows } = await client.query(
        `select ${CANDIDATE_COLUMNS} from personal.interest_candidates ` +
        'where principal_id = identity.current_app_principal_id() ' +
        `order by created_at desc, interest_candidate_id limit ${MAX_LIST}`,
      );
      return { items: rows.map(shapeCandidate), nextCursor: null, closedReason: ACTIVATION_NOTE };
    });
  }

  async function decideCandidate(sessionToken, candidateId, input) {
    if (!UUID_RE.test(String(candidateId))) throw new Error('RESOURCE_NOT_FOUND');
    if (!PERSONAL_CANDIDATE_DECISIONS.includes(input.decision)) throw new Error('TYPED_REF_INVALID');
    if (!Number.isInteger(input.expectedVersion) || input.expectedVersion < 1) throw new Error('VERSION_CONFLICT');
    const targetStatus = TOPIC_TRANSITIONS[input.decision];
    return guarded(sessionToken, async (client) => {
      const principalId = await principalOf(client);
      const endpoint = `POST /api/personal/interests/candidates/${candidateId}/decision`;
      const digest = digestOf({
        endpoint, decision: input.decision, expectedVersion: Number(input.expectedVersion),
      });
      const replay = await checkReplay(client, endpoint, input.idempotencyKey, digest);
      if (replay) {
        const { rows } = await client.query(
          `select ${CANDIDATE_COLUMNS} from personal.interest_candidates where interest_candidate_id = $1::uuid ` +
          'and principal_id = identity.current_app_principal_id() limit 1',
          [candidateId],
        );
        const candidate = shapeCandidate(rows[0]);
        if (!candidate) throw new Error('RESOURCE_NOT_FOUND');
        let topic = null;
        if (candidate.acceptedTopicId) topic = await loadTopicById(client, candidate.acceptedTopicId);
        return {
          candidate, topic, rowVersion: candidate.candidateVersion,
          receiptId: replay.receiptId, replayed: true,
        };
      }
      const { rows: candidateRows } = await client.query(
        `select ${CANDIDATE_COLUMNS} from personal.interest_candidates ` +
        'where interest_candidate_id = $1::uuid and principal_id = $2::uuid for update',
        [candidateId, principalId],
      );
      const current = shapeCandidate(candidateRows[0]);
      if (!current) throw new Error('RESOURCE_NOT_FOUND');
      if (current.candidateVersion !== input.expectedVersion) throw new Error('VERSION_CONFLICT');
      if (current.candidateStatus !== 'PENDING') throw new Error('CANDIDATE_NOT_PENDING');

      let topic = null;
      if (input.decision === 'ACCEPT') {
        const proposedTitle = boundedText(current.proposedTitle, 1, 120);
        if (!proposedTitle) throw new Error('TYPED_REF_INVALID');
        const { rows: existingRows } = await client.query(
          `select ${TOPIC_COLUMNS} from personal.interest_topics ` +
          'where principal_id = $1::uuid and deleted_at is null and topic_status = \'ACTIVE\' ' +
          'and lower(regexp_replace(btrim(title), \'\\s+\', \' \', \'g\')) = $2 for update',
          [principalId, normalizeTitle(proposedTitle)],
        );
        const expressionEntry = {
          text: proposedTitle,
          expression_kind: 'CANDIDATE_CONFIRMED',
          added_at: new Date().toISOString(),
        };
        if (existingRows[0]) {
          const expressions = parseJson(existingRows[0].expressions) ?? [];
          const { rows: updatedTopic } = await client.query(
            `update personal.interest_topics set expressions = $2::jsonb, row_version = row_version + 1, updated_at = now() ` +
            `where interest_topic_id = $1::uuid returning ${TOPIC_COLUMNS}`,
            [existingRows[0].id, JSON.stringify([...expressions, expressionEntry])],
          );
          topic = shapeTopic(updatedTopic[0]);
        } else {
          const { rows: createdTopic } = await client.query(
            `insert into personal.interest_topics (principal_id, title, description, expressions) ` +
            `values ($1::uuid, $2, $3, $4::jsonb) returning ${TOPIC_COLUMNS}`,
            [principalId, proposedTitle, null, JSON.stringify([expressionEntry])],
          );
          topic = shapeTopic(createdTopic[0]);
        }
        await appendEvent(client, {
          principalId, aggregateType: 'INTEREST_TOPIC', aggregateId: topic.id,
          aggregateVersion: topic.rowVersion, eventType: 'INTEREST_EXPRESSION_ADDED',
          eventRefs: [{ action: 'CANDIDATE_ACCEPTED', candidate_id: current.id }],
        });
      }

      const { rows: updatedCandidates } = await client.query(
        `update personal.interest_candidates set candidate_status = $2, accepted_topic_id = $3::uuid, ` +
        'decided_at = now(), candidate_version = candidate_version + 1, updated_at = now() ' +
        `where interest_candidate_id = $1::uuid and candidate_version = $4::bigint returning ${CANDIDATE_COLUMNS}`,
        [candidateId, targetStatus, topic ? topic.id : null, input.expectedVersion],
      );
      if (!updatedCandidates.length) throw new Error('VERSION_CONFLICT');
      const candidate = shapeCandidate(updatedCandidates[0]);
      const eventType = input.decision === 'ACCEPT' ? 'CANDIDATE_ACCEPTED'
        : input.decision === 'REJECT' ? 'CANDIDATE_REJECTED' : 'CANDIDATE_HIDDEN';
      await appendEvent(client, {
        principalId, aggregateType: 'INTEREST_CANDIDATE', aggregateId: candidate.id,
        aggregateVersion: candidate.candidateVersion, eventType,
        eventRefs: [{ decision: input.decision, ...(topic ? { accepted_topic_id: topic.id } : {}) }],
      });
      const receiptId = await recordReceipt(client, endpoint, input.idempotencyKey, digest, 'interest_candidate', candidate.id);
      return { candidate, topic, rowVersion: candidate.candidateVersion, receiptId, replayed: false };
    });
  }

  // ---------- 继续体验 Resume ----------
  function validateResumeCreate(input) {
    if (!PERSONAL_RESUME_SOURCE_SURFACES.includes(input.sourceSurface)) throw new Error('TYPED_REF_INVALID');
    if (!isValidTypedRef(input.sourceRef)) throw new Error('TYPED_REF_INVALID');
    if (!isPlainObject(input.checkpointRef) || jsonSize(input.checkpointRef) > 2048) {
      throw new Error('CHECKPOINT_INVALID');
    }
    if (input.focusRef !== undefined && input.focusRef !== null) {
      if (!isPlainJsonEnvelope(input.focusRef, 4096) || jsonSize(input.focusRef) > 4096) {
        throw new Error('TYPED_REF_INVALID');
      }
    }
    const summary = boundedText(input.recoverySummary, 1, 2000);
    if (!summary) throw new Error('TYPED_REF_INVALID');
    const nextStep = optionalText(input.nextStep, 1000);
    if (nextStep.invalid) throw new Error('TYPED_REF_INVALID');
    if (!isValidReturnAnchor(input.returnAnchor)) throw new Error('RETURN_ANCHOR_INVALID');
    return {
      sourceSurface: input.sourceSurface,
      sourceRef: {
        sourceType: input.sourceRef.sourceType.trim(),
        sourceId: input.sourceRef.sourceId.trim(),
        sourceRevision: input.sourceRef.sourceRevision.trim(),
      },
      checkpointRef: input.checkpointRef,
      focusRef: input.focusRef ?? null,
      recoverySummary: summary,
      nextStep: nextStep.value,
      returnAnchor: input.returnAnchor,
    };
  }

  async function verifyJourneyCheckpoint(client, principalId, checkpoint, sourceRef) {
    const { rows } = await client.query(
      'select journey_id::text as journey_id, row_version::text as row_version, deleted_at is not null as deleted ' +
      'from personal.journeys where journey_id = $1::uuid and principal_id = $2::uuid',
      [checkpoint.journeyId, principalId],
    );
    const journey = rows[0];
    if (!journey || journey.deleted) return { ok: false, reasonCode: 'CHECKPOINT_INVALID', invalidSource: true };
    if (Number(journey.row_version) !== checkpoint.journeyRevision
      || String(sourceRef.sourceRevision) !== String(checkpoint.journeyRevision)) {
      return { ok: false, reasonCode: 'SOURCE_REVISION_INVALID', invalidSource: false };
    }
    return { ok: true };
  }

  // 非 JOURNEY 来源统一经注册表注入的源端校验器（WATCH 经 WATCH 正式 Checkpoint 服务；
  // 不在 Personal 事务内直连来源表）。缺少校验器或异常一律失败关闭。
  async function verifyExternalCheckpoint(registry, surface, checkpoint, sourceRef) {
    if (!registry || typeof registry.verifySource !== 'function') {
      return { ok: false, reasonCode: 'SOURCE_NOT_READY', invalidSource: false };
    }
    try {
      const result = await registry.verifySource({ surface, checkpoint, sourceRef });
      if (!result || result.ok !== true) {
        return {
          ok: false,
          reasonCode: result?.reasonCode ?? 'RECOVERY_BLOCKED',
          invalidSource: result?.markInvalid === true || result?.invalidSource === true,
        };
      }
      return { ok: true };
    } catch {
      return { ok: false, reasonCode: 'SOURCE_NOT_READY', invalidSource: false };
    }
  }

  async function createResumeItem(sessionToken, input, registry) {
    const parsed = validateResumeCreate(input);
    if (!PERSONAL_RESUME_READY_SURFACES.includes(parsed.sourceSurface)) throw new Error('SOURCE_NOT_READY');
    const resolved = registry && typeof registry.resolveCheckpoint === 'function'
      ? registry.resolveCheckpoint(parsed.sourceSurface, parsed.checkpointRef, parsed.sourceRef)
      : (() => {
        const checkpoint = isValidJourneyCheckpoint(parsed.sourceSurface, parsed.checkpointRef, parsed.sourceRef);
        return checkpoint ? { ok: true, checkpoint } : { ok: false, reasonCode: 'CHECKPOINT_INVALID' };
      })();
    if (!resolved?.ok) {
      const code = resolved?.reasonCode ?? 'CHECKPOINT_INVALID';
      throw new Error(['CHECKPOINT_INVALID', 'SOURCE_NOT_READY', 'TYPED_REF_INVALID', 'SOURCE_REVISION_INVALID'].includes(code) ? code : 'CHECKPOINT_INVALID');
    }
    return guarded(sessionToken, async (client) => {
      const principalId = await principalOf(client);
      const endpoint = 'POST /api/personal/resume';
      const digest = digestOf({ endpoint, ...parsed });
      const replay = await checkReplay(client, endpoint, input.idempotencyKey, digest);
      if (replay) {
        const { rows } = await client.query(
          `select ${RESUME_COLUMNS} from personal.resume_items where resume_item_id = $1::uuid ` +
          'and deleted_at is null and principal_id = identity.current_app_principal_id() limit 1',
          [replay.resourceId],
        );
        const item = shapeResume(rows[0]);
        if (!item) throw new Error('RESOURCE_NOT_FOUND');
        return { item, rowVersion: item.rowVersion, receiptId: replay.receiptId, replayed: true };
      }
      if (parsed.sourceSurface === 'JOURNEY') {
        const verification = await verifyJourneyCheckpoint(client, principalId, resolved.checkpoint, parsed.sourceRef);
        if (!verification.ok) throw new Error(verification.reasonCode);
      } else {
        const verification = await verifyExternalCheckpoint(registry, parsed.sourceSurface, resolved.checkpoint, parsed.sourceRef);
        if (!verification.ok) {
          const code = verification.reasonCode ?? 'CHECKPOINT_INVALID';
          throw new Error(['CHECKPOINT_INVALID', 'SOURCE_NOT_READY', 'TYPED_REF_INVALID', 'SOURCE_REVISION_INVALID'].includes(code)
            ? code : 'CHECKPOINT_INVALID');
        }
      }
      // 按 Principal + source ref + Checkpoint ref 去重：已有活动索引则返回既有项（不重复建、不重复发事件）。
      const { rows: existing } = await client.query(
        `select ${RESUME_COLUMNS} from personal.resume_items ` +
        'where principal_id = $1::uuid and deleted_at is null and source_type = $2 and source_id = $3 ' +
        'and source_revision = $4 and checkpoint_ref = $5::jsonb limit 1',
        [principalId, parsed.sourceRef.sourceType, parsed.sourceRef.sourceId, parsed.sourceRef.sourceRevision,
          JSON.stringify(parsed.checkpointRef)],
      );
      if (existing[0]) {
        const item = shapeResume(existing[0]);
        const receiptId = await recordReceipt(client, endpoint, input.idempotencyKey, digest, 'resume_item', item.id);
        return { item, rowVersion: item.rowVersion, receiptId, replayed: true };
      }
      const { rows } = await client.query(
        `insert into personal.resume_items (principal_id, source_surface, source_type, source_id, source_revision, ` +
        'checkpoint_ref, focus_ref, recovery_summary, next_step, return_anchor) ' +
        `values ($1::uuid, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8, $9, $10::jsonb) returning ${RESUME_COLUMNS}`,
        [
          principalId, parsed.sourceSurface, parsed.sourceRef.sourceType, parsed.sourceRef.sourceId,
          parsed.sourceRef.sourceRevision, JSON.stringify(parsed.checkpointRef),
          parsed.focusRef ? JSON.stringify(parsed.focusRef) : null,
          parsed.recoverySummary, parsed.nextStep ?? null, JSON.stringify(parsed.returnAnchor),
        ],
      );
      const item = shapeResume(rows[0]);
      await appendEvent(client, {
        principalId, aggregateType: 'RESUME_ITEM', aggregateId: item.id, aggregateVersion: item.rowVersion,
        eventType: 'RESUME_CREATED', eventRefs: [{ source_surface: parsed.sourceSurface }],
      });
      const receiptId = await recordReceipt(client, endpoint, input.idempotencyKey, digest, 'resume_item', item.id);
      return { item, rowVersion: item.rowVersion, receiptId, replayed: false };
    });
  }

  async function listResumeItems(sessionToken) {
    return guarded(sessionToken, async (client) => {
      const { rows } = await client.query(
        `select ${RESUME_COLUMNS} from personal.resume_items ` +
        'where deleted_at is null and principal_id = identity.current_app_principal_id() ' +
        `order by updated_at desc, resume_item_id limit ${MAX_LIST}`,
      );
      return { items: rows.map(shapeResume), nextCursor: null };
    });
  }

  async function loadResumeById(client, resumeItemId) {
    const { rows } = await client.query(
      `select ${RESUME_COLUMNS} from personal.resume_items where resume_item_id = $1::uuid ` +
      'and deleted_at is null and principal_id = identity.current_app_principal_id() limit 1',
      [resumeItemId],
    );
    return shapeResume(rows[0]);
  }

  async function getResumeItem(sessionToken, resumeItemId) {
    if (!UUID_RE.test(String(resumeItemId))) throw new Error('RESOURCE_NOT_FOUND');
    return guarded(sessionToken, async (client) => {
      const item = await loadResumeById(client, resumeItemId);
      if (!item) throw new Error('RESOURCE_NOT_FOUND');
      return { item, rowVersion: item.rowVersion };
    });
  }

  async function updateResumeItem(sessionToken, resumeItemId, input) {
    if (!UUID_RE.test(String(resumeItemId))) throw new Error('RESOURCE_NOT_FOUND');
    const summary = input.recoverySummary === undefined ? undefined : boundedText(input.recoverySummary, 1, 2000);
    if (input.recoverySummary !== undefined && !summary) throw new Error('TYPED_REF_INVALID');
    const nextStep = optionalText(input.nextStep, 1000);
    if (nextStep.invalid) throw new Error('TYPED_REF_INVALID');
    const focusRefProvided = input.focusRef !== undefined;
    if (focusRefProvided && input.focusRef !== null && (!isPlainJsonEnvelope(input.focusRef, 4096) || jsonSize(input.focusRef) > 4096)) {
      throw new Error('TYPED_REF_INVALID');
    }
    const anchorProvided = input.returnAnchor !== undefined;
    if (anchorProvided && !isValidReturnAnchor(input.returnAnchor)) throw new Error('RETURN_ANCHOR_INVALID');
    let nextStatus;
    if (input.resumeStatus !== undefined) {
      if (!['ACTIVE', 'PAUSED', 'COMPLETED'].includes(input.resumeStatus)) throw new Error('TYPED_REF_INVALID');
      nextStatus = input.resumeStatus;
    }
    if (summary === undefined && !nextStep.provided && !focusRefProvided && !anchorProvided && nextStatus === undefined) {
      throw new Error('TYPED_REF_INVALID');
    }
    return guarded(sessionToken, async (client) => {
      const endpoint = `PATCH /api/personal/resume/${resumeItemId}`;
      const digest = digestOf({
        endpoint, recoverySummary: summary ?? null, nextStepProvided: nextStep.provided,
        nextStep: nextStep.value, focusRefProvided, focusRef: focusRefProvided ? input.focusRef : null,
        anchorProvided, returnAnchor: anchorProvided ? input.returnAnchor : null,
        resumeStatus: nextStatus ?? null, expectedVersion: input.expectedVersion,
      });
      const replay = await checkReplay(client, endpoint, input.idempotencyKey, digest);
      if (replay) {
        const item = await loadResumeById(client, replay.resourceId);
        if (!item) throw new Error('RESOURCE_NOT_FOUND');
        return { item, rowVersion: item.rowVersion, receiptId: replay.receiptId, replayed: true };
      }
      const { rows } = await client.query(
        `update personal.resume_items set recovery_summary = coalesce($2, recovery_summary), ` +
        'next_step = case when $3::boolean then $4 else next_step end, ' +
        'focus_ref = case when $5::boolean then $6::jsonb else focus_ref end, ' +
        'return_anchor = case when $7::boolean then $8::jsonb else return_anchor end, ' +
        'resume_status = coalesce($9, resume_status), row_version = row_version + 1, updated_at = now() ' +
        'where resume_item_id = $1::uuid and deleted_at is null and row_version = $10::bigint ' +
        `and principal_id = identity.current_app_principal_id() returning ${RESUME_COLUMNS}`,
        [
          resumeItemId, summary ?? null, nextStep.provided, nextStep.value ?? null,
          focusRefProvided, focusRefProvided && input.focusRef !== null ? JSON.stringify(input.focusRef) : null,
          anchorProvided, anchorProvided ? JSON.stringify(input.returnAnchor) : null,
          nextStatus ?? null, input.expectedVersion,
        ],
      );
      if (!rows.length) await throwConflictOrNotFound(client, RESUME_PROBE, resumeItemId);
      const item = shapeResume(rows[0]);
      await appendEvent(client, {
        principalId: await principalOf(client), aggregateType: 'RESUME_ITEM', aggregateId: item.id,
        aggregateVersion: item.rowVersion, eventType: 'RESUME_UPDATED',
        eventRefs: [{ action: 'RESUME_PATCH' }],
      });
      const receiptId = await recordReceipt(client, endpoint, input.idempotencyKey, digest, 'resume_item', item.id);
      return { item, rowVersion: item.rowVersion, receiptId, replayed: false };
    });
  }

  async function deleteResumeItem(sessionToken, resumeItemId, expectedVersion, idempotencyKey) {
    if (!UUID_RE.test(String(resumeItemId))) throw new Error('RESOURCE_NOT_FOUND');
    if (!Number.isInteger(expectedVersion) || expectedVersion < 1) throw new Error('VERSION_CONFLICT');
    return guarded(sessionToken, async (client) => {
      const principalId = await principalOf(client);
      const endpoint = `DELETE /api/personal/resume/${resumeItemId}`;
      const digest = digestOf({ endpoint, expectedVersion: Number(expectedVersion) });
      const replay = await checkReplay(client, endpoint, idempotencyKey, digest);
      if (replay) {
        const { rows } = await client.query(
          `select ${RESUME_COLUMNS} from personal.resume_items where resume_item_id = $1::uuid ` +
          'and principal_id = identity.current_app_principal_id() limit 1',
          [resumeItemId],
        );
        const item = shapeResume(rows[0]);
        if (!item) throw new Error('RESOURCE_NOT_FOUND');
        return { item, rowVersion: item.rowVersion, receiptId: replay.receiptId, replayed: true };
      }
      const { rows } = await client.query(
        `update personal.resume_items set deleted_at = now(), row_version = row_version + 1, updated_at = now() ` +
        'where resume_item_id = $1::uuid and deleted_at is null and row_version = $2::bigint ' +
        `and principal_id = identity.current_app_principal_id() returning ${RESUME_COLUMNS}`,
        [resumeItemId, expectedVersion],
      );
      if (!rows.length) await throwConflictOrNotFound(client, RESUME_PROBE, resumeItemId);
      const item = shapeResume(rows[0]);
      await appendEvent(client, {
        principalId, aggregateType: 'RESUME_ITEM', aggregateId: item.id,
        aggregateVersion: item.rowVersion, eventType: 'RESUME_UPDATED',
        eventRefs: [{ action: 'SOFT_DELETE' }],
      });
      const receiptId = await recordReceipt(client, endpoint, idempotencyKey, digest, 'resume_item', item.id);
      return { item, rowVersion: item.rowVersion, receiptId, replayed: false };
    });
  }

  /**
   * 恢复申请：逐次重查 Owner/Principal/来源状态/Revision/Checkpoint；不刷新/不复制源 Checkpoint。
   * 返回 { status: 'READY' | 'BLOCKED', reason_code?, recovery_context?, return_anchor? }；
   * BLOCKED 是业务结果（HTTP 200），不是异常；但绝不返回伪造的恢复上下文。
   */
  async function recoverResumeItem(sessionToken, resumeItemId, registry, idempotencyKey) {
    if (!UUID_RE.test(String(resumeItemId))) throw new Error('RESOURCE_NOT_FOUND');
    return guarded(sessionToken, async (client) => {
      const principalId = await principalOf(client);
      const { rows } = await client.query(
        `select ${RESUME_COLUMNS} from personal.resume_items where resume_item_id = $1::uuid ` +
        'and deleted_at is null and principal_id = identity.current_app_principal_id() for update',
        [resumeItemId],
      );
      const current = shapeResume(rows[0]);
      if (!current) throw new Error('RESOURCE_NOT_FOUND');
      const endpoint = `POST /api/personal/resume/${resumeItemId}/recover`;
      const digest = digestOf({ endpoint, resumeItemId });
      const replay = await checkReplay(client, endpoint, idempotencyKey, digest);
      if (replay) {
        return {
          status: replay.resourceType === 'recovery_ready' ? 'READY' : 'BLOCKED',
          replayed: true,
          receipt_id: replay.receiptId,
        };
      }

      const adapter = registry && typeof registry.authorizeRecovery === 'function'
        ? registry : null;
      const block = async (reasonCode, { markInvalid = false, eventRefs = [] } = {}) => {
        const nextStatus = markInvalid ? 'SOURCE_INVALID' : current.resumeStatus;
        const { rows: updated } = await client.query(
          'update personal.resume_items set resume_status = $2, row_version = row_version + 1, updated_at = now() ' +
          `where resume_item_id = $1::uuid and deleted_at is null returning ${RESUME_COLUMNS}`,
          [resumeItemId, nextStatus],
        );
        const next = shapeResume(updated[0]);
        await appendEvent(client, {
          principalId, aggregateType: 'RESUME_ITEM', aggregateId: resumeItemId,
          aggregateVersion: next.rowVersion, eventType: 'RECOVERY_BLOCKED',
          eventRefs: [{ reason_code: reasonCode, source_surface: current.sourceSurface, ...eventRefs[0] }],
        });
        await recordReceipt(client, endpoint, idempotencyKey, digest, 'recovery_blocked', resumeItemId);
        return {
          status: 'BLOCKED',
          reason_code: reasonCode,
          return_anchor: current.returnAnchor,
          row_version: next.rowVersion,
          replayed: false,
        };
      };

      if (!PERSONAL_RESUME_READY_SURFACES.includes(current.sourceSurface)) {
        return block('SOURCE_NOT_READY');
      }
      if (current.resumeStatus === 'COMPLETED') return block('RECOVERY_BLOCKED', { eventRefs: [{ detail: 'COMPLETED' }] });
      if (current.resumeStatus === 'SOURCE_INVALID') return block('RECOVERY_BLOCKED', { eventRefs: [{ detail: 'SOURCE_INVALID' }] });

      const sourceRef = {
        sourceType: current.sourceType, sourceId: current.sourceId, sourceRevision: current.sourceRevision,
      };
      const resolved = adapter
        ? adapter.resolveCheckpoint(current.sourceSurface, current.checkpointRef, sourceRef)
        : (() => {
          const checkpoint = isValidJourneyCheckpoint(current.sourceSurface, current.checkpointRef, sourceRef);
          return checkpoint ? { ok: true, checkpoint } : { ok: false, reasonCode: 'CHECKPOINT_INVALID' };
        })();
      if (!resolved?.ok) {
        return block(resolved?.reasonCode ?? 'CHECKPOINT_INVALID', { eventRefs: [{ detail: 'CHECKPOINT' }] });
      }
      const authorization = adapter && typeof adapter.authorizeRecovery === 'function'
        ? adapter.authorizeRecovery({ principalId, item: current, sourceRef, checkpoint: resolved.checkpoint })
        : { ok: true };
      if (!authorization?.ok) {
        return block(authorization?.reasonCode ?? 'RECOVERY_BLOCKED', { markInvalid: authorization?.markInvalid === true });
      }
      const verification = current.sourceSurface === 'JOURNEY'
        ? await verifyJourneyCheckpoint(client, principalId, resolved.checkpoint, sourceRef)
        : await verifyExternalCheckpoint(registry, current.sourceSurface, resolved.checkpoint, sourceRef);
      if (!verification.ok) {
        return block(verification.reasonCode, { markInvalid: verification.invalidSource === true });
      }

      const context = {
        source_surface: current.sourceSurface,
        source_type: current.sourceType,
        source_id: current.sourceId,
        source_revision: current.sourceRevision,
        checkpoint_ref: current.checkpointRef,
        focus_ref: current.focusRef,
        recovery_summary: current.recoverySummary,
        next_step: current.nextStep,
      };
      const recoveryContext = adapter && typeof adapter.buildRecoveryContext === 'function'
        ? adapter.buildRecoveryContext({ principalId, item: current, checkpoint: resolved.checkpoint, base: context })
        : context;
      const record = adapter && typeof adapter.recordRecoveryAttempt === 'function'
        ? adapter.recordRecoveryAttempt({ resumeItemId, sourceSurface: current.sourceSurface, status: 'READY' })
        : null;
      const { rows: updated } = await client.query(
        'update personal.resume_items set last_recovered_at = now(), row_version = row_version + 1, updated_at = now() ' +
        `where resume_item_id = $1::uuid and row_version = $2::bigint and deleted_at is null returning ${RESUME_COLUMNS}`,
        [resumeItemId, current.rowVersion],
      );
      if (!updated.length) throw new Error('VERSION_CONFLICT');
      const next = shapeResume(updated[0]);
      await appendEvent(client, {
        principalId, aggregateType: 'RESUME_ITEM', aggregateId: resumeItemId,
        aggregateVersion: next.rowVersion, eventType: 'RECOVERY_READY',
        eventRefs: [{ source_surface: current.sourceSurface, ...(record ? { adapter: record } : {}) }],
      });
      await recordReceipt(client, endpoint, idempotencyKey, digest, 'recovery_ready', resumeItemId);
      return {
        status: 'READY',
        recovery_context: recoveryContext,
        return_anchor: current.returnAnchor,
        row_version: next.rowVersion,
        replayed: false,
      };
    });
  }

  // ---------- 我的旅程 ----------
  function validateJourneyMeta(input) {
    const title = input.title === undefined ? undefined : boundedText(input.title, 1, 200);
    if (input.title !== undefined && !title) throw new Error('TYPED_REF_INVALID');
    const goal = optionalText(input.goal, 2000);
    if (goal.invalid) throw new Error('TYPED_REF_INVALID');
    const description = optionalText(input.description, 4000);
    if (description.invalid) throw new Error('TYPED_REF_INVALID');
    return { title, goal, description };
  }

  async function listJourneys(sessionToken) {
    return guarded(sessionToken, async (client) => {
      const { rows } = await client.query(
        `select ${JOURNEY_COLUMNS} from personal.journeys ` +
        'where deleted_at is null and principal_id = identity.current_app_principal_id() ' +
        `order by updated_at desc, journey_id limit ${MAX_LIST}`,
      );
      return { items: rows.map(shapeJourney), nextCursor: null };
    });
  }

  async function createJourney(sessionToken, input) {
    const { title, goal, description } = validateJourneyMeta(input);
    if (!title) throw new Error('TYPED_REF_INVALID');
    return guarded(sessionToken, async (client) => {
      const principalId = await principalOf(client);
      const endpoint = 'POST /api/personal/journeys';
      const digest = digestOf({ endpoint, title, goal: goal.value ?? null, description: description.value ?? null });
      const replay = await checkReplay(client, endpoint, input.idempotencyKey, digest);
      if (replay) {
        const { rows } = await client.query(
          `select ${JOURNEY_COLUMNS} from personal.journeys where journey_id = $1::uuid ` +
          'and deleted_at is null and principal_id = identity.current_app_principal_id() limit 1',
          [replay.resourceId],
        );
        const item = shapeJourney(rows[0]);
        if (!item) throw new Error('RESOURCE_NOT_FOUND');
        return { item, rowVersion: item.rowVersion, receiptId: replay.receiptId, replayed: true };
      }
      const { rows } = await client.query(
        `insert into personal.journeys (principal_id, title, goal, description, journey_state) ` +
        `values ($1::uuid, $2, $3, $4, $5::jsonb) returning ${JOURNEY_COLUMNS}`,
        [principalId, title, goal.value ?? null, description.value ?? null, JSON.stringify(emptyJourneyState())],
      );
      const item = shapeJourney(rows[0]);
      await appendEvent(client, {
        principalId, aggregateType: 'JOURNEY', aggregateId: item.id, aggregateVersion: item.rowVersion,
        eventType: 'JOURNEY_CREATED', eventRefs: [{ journey_status: 'DRAFT' }],
      });
      const receiptId = await recordReceipt(client, endpoint, input.idempotencyKey, digest, 'journey', item.id);
      return { item, rowVersion: item.rowVersion, receiptId, replayed: false };
    });
  }

  async function loadJourneyById(client, journeyId) {
    const { rows } = await client.query(
      `select ${JOURNEY_COLUMNS} from personal.journeys where journey_id = $1::uuid ` +
      'and deleted_at is null and principal_id = identity.current_app_principal_id() limit 1',
      [journeyId],
    );
    return shapeJourney(rows[0]);
  }

  async function getJourney(sessionToken, journeyId) {
    if (!UUID_RE.test(String(journeyId))) throw new Error('RESOURCE_NOT_FOUND');
    return guarded(sessionToken, async (client) => {
      const item = await loadJourneyById(client, journeyId);
      if (!item) throw new Error('RESOURCE_NOT_FOUND');
      return { item, rowVersion: item.rowVersion };
    });
  }

  async function updateJourney(sessionToken, journeyId, input) {
    if (!UUID_RE.test(String(journeyId))) throw new Error('RESOURCE_NOT_FOUND');
    const meta = validateJourneyMeta(input);
    if (meta.title === undefined && !meta.goal.provided && !meta.description.provided) {
      throw new Error('TYPED_REF_INVALID');
    }
    return guarded(sessionToken, async (client) => {
      const principalId = await principalOf(client);
      const endpoint = `PATCH /api/personal/journeys/${journeyId}`;
      const digest = digestOf({
        endpoint, title: meta.title ?? null, goalProvided: meta.goal.provided, goal: meta.goal.value ?? null,
        descriptionProvided: meta.description.provided, description: meta.description.value ?? null,
        expectedVersion: input.expectedVersion,
      });
      const replay = await checkReplay(client, endpoint, input.idempotencyKey, digest);
      if (replay) {
        const item = await loadJourneyById(client, replay.resourceId);
        if (!item) throw new Error('RESOURCE_NOT_FOUND');
        return { item, rowVersion: item.rowVersion, receiptId: replay.receiptId, replayed: true };
      }
      // P-03-FR2.b：已归档旅程保持历史，禁止经 PATCH 做非状态编辑；恢复只能经 REOPEN 命令。
      const { rows: statusRows } = await client.query(
        'select journey_status from personal.journeys where journey_id = $1::uuid ' +
        'and deleted_at is null and principal_id = identity.current_app_principal_id() for update',
        [journeyId],
      );
      if (statusRows.length && statusRows[0].journey_status === 'ARCHIVED') {
        throw new Error('JOURNEY_INVALID_TRANSITION');
      }
      const { rows } = await client.query(
        `update personal.journeys set title = coalesce($2, title), ` +
        'goal = case when $3::boolean then $4 else goal end, ' +
        'description = case when $5::boolean then $6 else description end, ' +
        'row_version = row_version + 1, updated_at = now() ' +
        'where journey_id = $1::uuid and deleted_at is null and row_version = $7::bigint ' +
        `and journey_status <> 'ARCHIVED' ` +
        `and principal_id = identity.current_app_principal_id() returning ${JOURNEY_COLUMNS}`,
        [journeyId, meta.title ?? null, meta.goal.provided, meta.goal.value ?? null,
          meta.description.provided, meta.description.value ?? null, input.expectedVersion],
      );
      if (!rows.length) await throwConflictOrNotFound(client, JOURNEY_PROBE, journeyId);
      const item = shapeJourney(rows[0]);
      await appendEvent(client, {
        principalId, aggregateType: 'JOURNEY', aggregateId: item.id,
        aggregateVersion: item.rowVersion, eventType: 'JOURNEY_UPDATED',
        eventRefs: [{ action: 'JOURNEY_PATCH' }],
      });
      const receiptId = await recordReceipt(client, endpoint, input.idempotencyKey, digest, 'journey', item.id);
      return { item, rowVersion: item.rowVersion, receiptId, replayed: false };
    });
  }

  async function deleteJourney(sessionToken, journeyId, expectedVersion, idempotencyKey) {
    if (!UUID_RE.test(String(journeyId))) throw new Error('RESOURCE_NOT_FOUND');
    if (!Number.isInteger(expectedVersion) || expectedVersion < 1) throw new Error('VERSION_CONFLICT');
    return guarded(sessionToken, async (client) => {
      const principalId = await principalOf(client);
      const endpoint = `DELETE /api/personal/journeys/${journeyId}`;
      const digest = digestOf({ endpoint, expectedVersion: Number(expectedVersion) });
      const replay = await checkReplay(client, endpoint, idempotencyKey, digest);
      if (replay) {
        const { rows } = await client.query(
          `select ${JOURNEY_COLUMNS} from personal.journeys where journey_id = $1::uuid ` +
          'and principal_id = identity.current_app_principal_id() limit 1',
          [journeyId],
        );
        const item = shapeJourney(rows[0]);
        if (!item) throw new Error('RESOURCE_NOT_FOUND');
        return { item, rowVersion: item.rowVersion, receiptId: replay.receiptId, replayed: true };
      }
      // PER-016：已归档旅程保持历史，不能直接软删除；需先按合同 REOPEN 恢复后再删除。
      const { rows: statusRows } = await client.query(
        'select journey_status from personal.journeys where journey_id = $1::uuid ' +
        'and deleted_at is null and principal_id = identity.current_app_principal_id() for update',
        [journeyId],
      );
      if (statusRows.length && statusRows[0].journey_status === 'ARCHIVED') {
        throw new Error('JOURNEY_INVALID_TRANSITION');
      }
      const { rows } = await client.query(
        `update personal.journeys set deleted_at = now(), journey_status = 'ARCHIVED', ` +
        'row_version = row_version + 1, updated_at = now() ' +
        'where journey_id = $1::uuid and deleted_at is null and row_version = $2::bigint ' +
        `and principal_id = identity.current_app_principal_id() returning ${JOURNEY_COLUMNS}`,
        [journeyId, expectedVersion],
      );
      if (!rows.length) await throwConflictOrNotFound(client, JOURNEY_PROBE, journeyId);
      const item = shapeJourney(rows[0]);
      await appendEvent(client, {
        principalId, aggregateType: 'JOURNEY', aggregateId: item.id,
        aggregateVersion: item.rowVersion, eventType: 'JOURNEY_ARCHIVED',
        eventRefs: [{ action: 'SOFT_DELETE' }],
      });
      const receiptId = await recordReceipt(client, endpoint, idempotencyKey, digest, 'journey', item.id);
      return { item, rowVersion: item.rowVersion, receiptId, replayed: false };
    });
  }

  // 命令 payload 白名单：只允许对应命令字段，不接受任意整包 journey_state 覆盖。
  const COMMAND_PAYLOAD_KEYS = {
    ADD_NODE: ['title', 'summary', 'stage', 'branch_id', 'checkpoint_ref', 'unresolved_question'],
    MOVE_NODE: ['node_id', 'parent_node_id', 'stage', 'branch_id'],
    REMOVE_NODE: ['node_id'],
    ADD_EDGE: ['from_node_id', 'to_node_id', 'edge_type'],
    REMOVE_EDGE: ['edge_id'],
    CREATE_BRANCH: ['name', 'from_node_id'],
    SWITCH_BRANCH: ['branch_id'],
    SET_STAGE: ['stage_id', 'stage', 'node_id'],
    PAUSE: [],
    RESUME: [],
    ARCHIVE: [],
    REOPEN: [],
    ACCEPT_CANDIDATE: ['candidate_node_id'],
    REJECT_CANDIDATE: ['candidate_node_id'],
  };
  const STATUS_COMMAND = {
    PAUSE: { from: ['DRAFT', 'IN_PROGRESS'], to: 'PAUSED', event: 'JOURNEY_PAUSED' },
    RESUME: { from: ['PAUSED'], to: 'IN_PROGRESS', event: 'JOURNEY_RESUMED' },
    ARCHIVE: { from: ['DRAFT', 'IN_PROGRESS', 'PAUSED'], to: 'ARCHIVED', event: 'JOURNEY_ARCHIVED' },
    REOPEN: { from: ['ARCHIVED'], to: 'IN_PROGRESS', event: 'JOURNEY_REOPENED' },
  };

  function applyJourneyCommand(current, command, payload) {
    const state = parseJson(JSON.stringify(current.journeyState)) ?? emptyJourneyState();
    for (const key of Object.keys(state)) {
      if (!['confirmed_nodes', 'candidate_nodes', 'edges', 'branches', 'stages', 'unresolved_questions', 'current_branch_id'].includes(key)) {
        delete state[key];
      }
    }
    const allowed = COMMAND_PAYLOAD_KEYS[command];
    if (!allowed) throw new Error('TYPED_REF_INVALID');
    if (!isPlainObject(payload)) throw new Error('TYPED_REF_INVALID');
    for (const key of Object.keys(payload)) {
      if (!allowed.includes(key)) throw new Error('TYPED_REF_INVALID');
    }
    for (const key of ['confirmed_nodes', 'candidate_nodes', 'edges', 'branches', 'stages', 'unresolved_questions']) {
      if (!Array.isArray(state[key])) throw new Error('JOURNEY_INVALID_TRANSITION');
    }
    if (state.current_branch_id === undefined) state.current_branch_id = null;

    if (STATUS_COMMAND[command]) {
      const rule = STATUS_COMMAND[command];
      if (Object.keys(payload).length > 0) throw new Error('TYPED_REF_INVALID');
      if (!rule.from.includes(current.journeyStatus)) throw new Error('JOURNEY_INVALID_TRANSITION');
      return { state, status: rule.to, eventType: rule.event, eventRefs: [{ from: current.journeyStatus, to: rule.to }] };
    }

    // PER-016 A18：归档后的旅程处于终态，除显式状态命令（REOPEN 等，已在上面处理）外，
    // 普通编辑命令（增删改节点/边/分支/阶段）一律按状态机拒绝；恢复只能经 REOPEN。
    if (current.journeyStatus === 'ARCHIVED') throw new Error('JOURNEY_INVALID_TRANSITION');

    const confirmNodeId = (value, label) => {
      const id = String(value ?? '');
      if (!UUID_RE.test(id)) throw new Error('TYPED_REF_INVALID');
      if (!state.confirmed_nodes.some((node) => node && node.node_id === id)) {
        throw new Error(label === 'candidate' ? 'JOURNEY_INVALID_TRANSITION' : 'TYPED_REF_INVALID');
      }
      return id;
    };
    const confirmBranchId = (value) => {
      const id = String(value ?? '');
      if (!UUID_RE.test(id) || !state.branches.some((branch) => branch && branch.branch_id === id)) {
        throw new Error('TYPED_REF_INVALID');
      }
      return id;
    };

    switch (command) {
      case 'ADD_NODE': {
        const title = boundedText(payload.title, 1, 200);
        if (!title) throw new Error('TYPED_REF_INVALID');
        const summary = optionalText(payload.summary, 1000);
        if (summary.invalid) throw new Error('TYPED_REF_INVALID');
        let stage = null;
        if (payload.stage !== undefined) {
          stage = boundedText(payload.stage, 1, 64);
          if (!stage) throw new Error('TYPED_REF_INVALID');
        }
        let branchId = state.current_branch_id ?? null;
        if (payload.branch_id !== undefined) branchId = confirmBranchId(payload.branch_id);
        let checkpoint = null;
        if (payload.checkpoint_ref !== undefined) {
          if (!isPlainJsonEnvelope(payload.checkpoint_ref, 2048) || jsonSize(payload.checkpoint_ref) > 2048) {
            throw new Error('CHECKPOINT_INVALID');
          }
          checkpoint = payload.checkpoint_ref;
        }
        const node = {
          node_id: randomUUID(),
          title,
          summary: summary.value ?? null,
          stage,
          branch_id: branchId,
          parent_node_id: null,
          checkpoint_ref: checkpoint,
        };
        state.confirmed_nodes.push(node);
        if (payload.unresolved_question !== undefined) {
          const question = boundedText(payload.unresolved_question, 1, 500);
          if (!question) throw new Error('TYPED_REF_INVALID');
          state.unresolved_questions.push(question);
        }
        const status = current.journeyStatus === 'DRAFT' ? 'IN_PROGRESS' : current.journeyStatus;
        return {
          state, status, eventType: 'JOURNEY_NODE_ADDED',
          eventRefs: [{ node_id: node.node_id }],
        };
      }
      case 'MOVE_NODE': {
        const nodeId = confirmNodeId(payload.node_id, 'node');
        const node = state.confirmed_nodes.find((item) => item.node_id === nodeId);
        if (payload.parent_node_id !== undefined && payload.parent_node_id !== null) {
          const parentId = confirmNodeId(payload.parent_node_id, 'node');
          if (parentId === nodeId) throw new Error('JOURNEY_INVALID_TRANSITION');
          // 禁止形成环：沿 parent 链回溯不得回到本节点。
          let cursor = parentId;
          const seen = new Set();
          while (cursor) {
            if (cursor === nodeId) throw new Error('JOURNEY_INVALID_TRANSITION');
            if (seen.has(cursor)) break;
            seen.add(cursor);
            const parent = state.confirmed_nodes.find((item) => item.node_id === cursor);
            cursor = parent?.parent_node_id ?? null;
          }
          node.parent_node_id = parentId;
        } else if (payload.parent_node_id === null) {
          node.parent_node_id = null;
        }
        if (payload.stage !== undefined) {
          const stage = boundedText(payload.stage, 1, 64);
          if (!stage) throw new Error('TYPED_REF_INVALID');
          node.stage = stage;
        }
        if (payload.branch_id !== undefined) node.branch_id = confirmBranchId(payload.branch_id);
        if (payload.parent_node_id === undefined && payload.stage === undefined && payload.branch_id === undefined) {
          throw new Error('TYPED_REF_INVALID');
        }
        return { state, status: current.journeyStatus, eventType: 'JOURNEY_NODE_MOVED', eventRefs: [{ node_id: nodeId }] };
      }
      case 'REMOVE_NODE': {
        const nodeId = confirmNodeId(payload.node_id, 'node');
        state.confirmed_nodes = state.confirmed_nodes.filter((node) => node.node_id !== nodeId);
        const removedEdges = state.edges.filter((edge) => edge.from_node_id === nodeId || edge.to_node_id === nodeId);
        state.edges = state.edges.filter((edge) => edge.from_node_id !== nodeId && edge.to_node_id !== nodeId);
        for (const node of state.confirmed_nodes) {
          if (node.parent_node_id === nodeId) node.parent_node_id = null;
        }
        return {
          state, status: current.journeyStatus, eventType: 'JOURNEY_NODE_REMOVED',
          eventRefs: [{ node_id: nodeId, removed_edges: removedEdges.map((edge) => edge.edge_id) }],
        };
      }
      case 'ADD_EDGE': {
        const fromId = confirmNodeId(payload.from_node_id, 'node');
        const toId = confirmNodeId(payload.to_node_id, 'node');
        if (fromId === toId) throw new Error('JOURNEY_INVALID_TRANSITION');
        const edgeType = payload.edge_type === undefined ? 'FOLLOWS' : payload.edge_type;
        if (!PERSONAL_JOURNEY_EDGE_TYPES.includes(edgeType)) throw new Error('TYPED_REF_INVALID');
        if (state.edges.some((edge) => edge.from_node_id === fromId && edge.to_node_id === toId && edge.edge_type === edgeType)) {
          throw new Error('JOURNEY_INVALID_TRANSITION');
        }
        const edge = { edge_id: randomUUID(), from_node_id: fromId, to_node_id: toId, edge_type: edgeType };
        state.edges.push(edge);
        const status = current.journeyStatus === 'DRAFT' ? 'IN_PROGRESS' : current.journeyStatus;
        return { state, status, eventType: 'JOURNEY_EDGE_ADDED', eventRefs: [{ edge_id: edge.edge_id }] };
      }
      case 'REMOVE_EDGE': {
        const edgeId = String(payload.edge_id ?? '');
        if (!UUID_RE.test(edgeId) || !state.edges.some((edge) => edge.edge_id === edgeId)) throw new Error('TYPED_REF_INVALID');
        state.edges = state.edges.filter((edge) => edge.edge_id !== edgeId);
        return { state, status: current.journeyStatus, eventType: 'JOURNEY_EDGE_REMOVED', eventRefs: [{ edge_id: edgeId }] };
      }
      case 'CREATE_BRANCH': {
        const name = boundedText(payload.name, 1, 80);
        if (!name) throw new Error('TYPED_REF_INVALID');
        // P-03-FR2.c：分支必须从本人当前旅程的已确认节点（主线头/分支头）发起；
        // 缺锚点或错来源一律拒绝零写入，不再生成 from_node_id=null 的分支。
        if (payload.from_node_id === undefined) throw new Error('TYPED_REF_INVALID');
        const fromNodeId = confirmNodeId(payload.from_node_id, 'node');
        const branch = { branch_id: randomUUID(), name, from_node_id: fromNodeId, status: 'ACTIVE' };
        state.branches.push(branch);
        if (!state.current_branch_id) state.current_branch_id = branch.branch_id;
        return {
          state, status: current.journeyStatus, eventType: 'JOURNEY_BRANCH_CREATED',
          eventRefs: [{ branch_id: branch.branch_id }],
        };
      }
      case 'SWITCH_BRANCH': {
        const branchId = confirmBranchId(payload.branch_id);
        state.current_branch_id = branchId;
        return {
          state, status: current.journeyStatus, eventType: 'JOURNEY_BRANCH_SWITCHED',
          eventRefs: [{ branch_id: branchId }],
        };
      }
      case 'SET_STAGE': {
        const stage = boundedText(payload.stage, 1, 64);
        if (!stage) throw new Error('TYPED_REF_INVALID');
        let nodeId = null;
        if (payload.node_id !== undefined) nodeId = confirmNodeId(payload.node_id, 'node');
        if (payload.stage_id !== undefined) {
          const stageId = String(payload.stage_id);
          const existing = state.stages.find((item) => item.stage_id === stageId);
          if (!existing) throw new Error('TYPED_REF_INVALID');
          existing.stage = stage;
          if (payload.node_id !== undefined) existing.node_id = nodeId;
          return { state, status: current.journeyStatus, eventType: 'JOURNEY_STAGE_SET', eventRefs: [{ stage_id: stageId }] };
        }
        const stageId = randomUUID();
        state.stages.push({ stage_id: stageId, stage, node_id: nodeId });
        return { state, status: current.journeyStatus, eventType: 'JOURNEY_STAGE_SET', eventRefs: [{ stage_id: stageId }] };
      }
      case 'ACCEPT_CANDIDATE':
      case 'REJECT_CANDIDATE': {
        const candidateId = String(payload.candidate_node_id ?? '');
        if (!UUID_RE.test(candidateId)) throw new Error('TYPED_REF_INVALID');
        const candidate = state.candidate_nodes.find((node) => node && node.node_id === candidateId);
        if (!candidate) throw new Error('JOURNEY_INVALID_TRANSITION');
        state.candidate_nodes = state.candidate_nodes.filter((node) => node.node_id !== candidateId);
        if (command === 'ACCEPT_CANDIDATE') {
          const node = {
            node_id: candidate.node_id,
            title: candidate.title,
            summary: candidate.summary ?? null,
            stage: candidate.stage ?? null,
            branch_id: candidate.branch_id ?? state.current_branch_id ?? null,
            parent_node_id: candidate.parent_node_id ?? null,
            checkpoint_ref: candidate.checkpoint_ref ?? null,
            confirmed: true,
          };
          state.confirmed_nodes.push(node);
          const status = current.journeyStatus === 'DRAFT' ? 'IN_PROGRESS' : current.journeyStatus;
          return {
            state, status, eventType: 'JOURNEY_CANDIDATE_ACCEPTED',
            eventRefs: [{ candidate_node_id: candidateId }],
          };
        }
        return {
          state, status: current.journeyStatus, eventType: 'JOURNEY_CANDIDATE_REJECTED',
          eventRefs: [{ candidate_node_id: candidateId }],
        };
      }
      default:
        throw new Error('TYPED_REF_INVALID');
    }
  }

  // P-03-FR2.a：旅程节点 Checkpoint 只引用已启用来源（JOURNEY / WATCH）的精确 Checkpoint；
  // 拒绝任意 JSON envelope、合成引用与未就绪来源（EXP/STUDIO）。校验失败在 UPDATE 之前抛出，
  // 整条命令零写入；来源端始终拥有其 Checkpoint，本表只保存引用、不复制源业务状态。
  async function verifyNodeCheckpoint(client, principalId, checkpoint, verifyExternalCheckpoint) {
    if (!isPlainObject(checkpoint) || jsonSize(checkpoint) > 2048) throw new Error('CHECKPOINT_INVALID');
    const keys = Object.keys(checkpoint);
    const isJourneyShape = keys.every((key) => key === 'journey_id' || key === 'journey_revision');
    if (isJourneyShape) {
      const parsed = isValidJourneyCheckpoint('JOURNEY', checkpoint, null);
      if (!parsed) throw new Error('CHECKPOINT_INVALID');
      const { rows } = await client.query(
        'select row_version::text as row_version from personal.journeys ' +
        'where journey_id = $1::uuid and principal_id = $2::uuid and deleted_at is null limit 1',
        [parsed.journeyId, principalId],
      );
      if (!rows.length) throw new Error('CHECKPOINT_INVALID');
      if (Number(rows[0].row_version) !== parsed.journeyRevision) throw new Error('SOURCE_REVISION_INVALID');
      return { journey_id: parsed.journeyId, journey_revision: parsed.journeyRevision };
    }
    const watchShape = resolveWatchResumeCheckpoint(checkpoint, null);
    if (watchShape.ok) {
      if (typeof verifyExternalCheckpoint !== 'function') throw new Error('SOURCE_NOT_READY');
      const verdict = await verifyExternalCheckpoint(checkpoint);
      if (!verdict || verdict.ok !== true) {
        throw new Error(verdict && verdict.reasonCode ? verdict.reasonCode : 'CHECKPOINT_INVALID');
      }
      return {
        work_id: watchShape.checkpoint.workId,
        revision_id: watchShape.checkpoint.revisionId,
        device_scope: watchShape.checkpoint.deviceScope,
        watch_session_version: watchShape.checkpoint.watchSessionVersion,
      };
    }
    throw new Error('CHECKPOINT_INVALID');
  }

  async function commandJourney(sessionToken, journeyId, input) {
    if (!UUID_RE.test(String(journeyId))) throw new Error('RESOURCE_NOT_FOUND');
    if (!PERSONAL_JOURNEY_COMMANDS.includes(input.command)) throw new Error('TYPED_REF_INVALID');
    if (!Number.isInteger(input.expectedVersion) || input.expectedVersion < 1) throw new Error('VERSION_CONFLICT');
    if (!isPlainObject(input.payload)) throw new Error('TYPED_REF_INVALID');
    return guarded(sessionToken, async (client) => {
      const principalId = await principalOf(client);
      const endpoint = `POST /api/personal/journeys/${journeyId}/commands`;
      const digest = digestOf({
        endpoint, command: input.command, payload: input.payload, expectedVersion: Number(input.expectedVersion),
      });
      const replay = await checkReplay(client, endpoint, input.idempotencyKey, digest);
      if (replay) {
        const item = await loadJourneyById(client, replay.resourceId);
        if (!item) throw new Error('RESOURCE_NOT_FOUND');
        return { item, rowVersion: item.rowVersion, receiptId: replay.receiptId, replayed: true };
      }
      const { rows: currentRows } = await client.query(
        `select ${JOURNEY_COLUMNS} from personal.journeys where journey_id = $1::uuid ` +
        'and deleted_at is null and principal_id = identity.current_app_principal_id() for update',
        [journeyId],
      );
      const current = shapeJourney(currentRows[0]);
      if (!current) throw new Error('RESOURCE_NOT_FOUND');
      if (current.rowVersion !== input.expectedVersion) throw new Error('VERSION_CONFLICT');
      const verifiedPayload = { ...input.payload };
      if (input.command === 'ADD_NODE' && verifiedPayload.checkpoint_ref !== undefined) {
        verifiedPayload.checkpoint_ref = await verifyNodeCheckpoint(
          client, principalId, verifiedPayload.checkpoint_ref, input.verifyExternalCheckpoint,
        );
      }
      if (input.command === 'ACCEPT_CANDIDATE') {
        const candidate = (current.journeyState.candidate_nodes ?? []).find(
          (node) => node && node.node_id === String(verifiedPayload.candidate_node_id ?? ''),
        );
        if (candidate && candidate.checkpoint_ref !== undefined && candidate.checkpoint_ref !== null) {
          await verifyNodeCheckpoint(client, principalId, candidate.checkpoint_ref, input.verifyExternalCheckpoint);
        }
      }
      const applied = applyJourneyCommand(current, input.command, verifiedPayload);
      const { rows } = await client.query(
        'update personal.journeys set journey_status = $2, journey_state = $3::jsonb, ' +
        'row_version = row_version + 1, updated_at = now() ' +
        'where journey_id = $1::uuid and deleted_at is null and row_version = $4::bigint ' +
        `and principal_id = identity.current_app_principal_id() returning ${JOURNEY_COLUMNS}`,
        [journeyId, applied.status, JSON.stringify(applied.state), input.expectedVersion],
      );
      if (!rows.length) throw new Error('VERSION_CONFLICT');
      const item = shapeJourney(rows[0]);
      await appendEvent(client, {
        principalId, aggregateType: 'JOURNEY', aggregateId: item.id,
        aggregateVersion: item.rowVersion, eventType: applied.eventType,
        eventRefs: applied.eventRefs ?? [],
      });
      const receiptId = await recordReceipt(client, endpoint, input.idempotencyKey, digest, 'journey', item.id);
      return { item, rowVersion: item.rowVersion, receiptId, replayed: false };
    });
  }

  async function listDomainEvents(sessionToken, aggregateType, aggregateId) {
    return guarded(sessionToken, async (client) => {
      const { rows } = await client.query(
        'select domain_event_id::text as id, aggregate_type, aggregate_id::text as aggregate_id, ' +
        'aggregate_version::text as aggregate_version, event_type, actor_type, actor_ref, event_refs, ' +
        'occurred_at::text as occurred_at from personal.domain_events ' +
        'where principal_id = identity.current_app_principal_id() ' +
        'and ($1::text is null or aggregate_type = $1) and ($2::uuid is null or aggregate_id = $2::uuid) ' +
        `order by occurred_at asc, domain_event_id limit ${MAX_LIST}`,
        [aggregateType ?? null, aggregateId ?? null],
      );
      return rows.map((row) => ({
        id: row.id,
        aggregateType: row.aggregate_type,
        aggregateId: row.aggregate_id,
        aggregateVersion: Number(row.aggregate_version),
        eventType: row.event_type,
        actorType: row.actor_type,
        actorRef: row.actor_ref,
        eventRefs: parseJson(row.event_refs) ?? [],
        occurredAt: row.occurred_at,
      }));
    });
  }

  return {
    listInterests,
    createInterest,
    getInterest,
    updateInterest,
    removeInterest,
    listCandidates,
    decideCandidate,
    createRelation,
    removeRelation,
    listResumeItems,
    createResumeItem,
    getResumeItem,
    updateResumeItem,
    deleteResumeItem,
    recoverResumeItem,
    listJourneys,
    createJourney,
    getJourney,
    updateJourney,
    deleteJourney,
    commandJourney,
    listDomainEvents,
  };
}
