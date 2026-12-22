// apps/web/lib/studio-d00-authorization.ts
//
// STC-06 5.3：D00 首次执行授权的产品化控制面。
// 申请只绑定精确输入/Registry/hold epoch，不产生任何执行许可本身；
// 批准/拒绝/撤权必须由持 operator 角色的已登录主体在受控路由中显式作出；
// 独立 d00-authority 只经数据库受控函数读取与一次性消费（见 migration 20261222160000）。
// 这里不签发阶段令牌、不写 Gate、不改变资格。
import { queryRows } from "@mohen/data-access";

export type D00AuthorizationStatus =
  | "pending" | "approved" | "rejected" | "revoked" | "expired" | "consumed";

export interface D00AuthorizationView {
  authorizationId: string;
  runId: string;
  projectId: string;
  rootTaskId: string;
  originalId: string;
  pageNumber: number;
  sourceVersionId: string;
  assetRevisionId: string;
  rawSha256: string;
  inputDigest: string;
  registryDigest: string;
  holdEpoch: string;
  status: D00AuthorizationStatus;
  requestedBy: string;
  requestedAt: string;
  decidedBy: string | null;
  decidedAt: string | null;
  decisionReason: string | null;
  authorizedConditions: Record<string, unknown> | null;
  expiresAt: string | null;
  revokedAt: string | null;
  revokedBy: string | null;
  revocationReason: string | null;
  consumedAt: string | null;
}

type RawRow = Record<string, unknown>;

function text(value: unknown): string {
  return typeof value === "string" ? value : value == null ? "" : String(value);
}
function nullableText(value: unknown): string | null {
  return typeof value === "string" && value !== "" ? value : null;
}
function conditionsOf(value: unknown): Record<string, unknown> | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value) as unknown;
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? parsed as Record<string, unknown> : null;
    } catch { return null; }
  }
  return null;
}
function mapRow(row: RawRow): D00AuthorizationView {
  return {
    authorizationId: text(row.authorization_id),
    runId: text(row.run_id),
    projectId: text(row.project_id),
    rootTaskId: text(row.root_task_id),
    originalId: text(row.original_id),
    pageNumber: Number(row.page_number),
    sourceVersionId: text(row.source_version_id),
    assetRevisionId: text(row.asset_revision_id),
    rawSha256: text(row.raw_sha256),
    inputDigest: text(row.input_digest),
    registryDigest: text(row.registry_digest),
    holdEpoch: text(row.hold_epoch),
    status: text(row.status) as D00AuthorizationStatus,
    requestedBy: text(row.requested_by),
    requestedAt: text(row.requested_at),
    decidedBy: nullableText(row.decided_by),
    decidedAt: nullableText(row.decided_at),
    decisionReason: nullableText(row.decision_reason),
    authorizedConditions: conditionsOf(row.authorized_conditions),
    expiresAt: nullableText(row.expires_at),
    revokedAt: nullableText(row.revoked_at),
    revokedBy: nullableText(row.revoked_by),
    revocationReason: nullableText(row.revocation_reason),
    consumedAt: nullableText(row.consumed_at),
  };
}

const SELECT_COLUMNS = `authorization_id::text as authorization_id, run_id::text as run_id,
  project_id::text as project_id, root_task_id::text as root_task_id, original_id::text as original_id,
  page_number, source_version_id::text as source_version_id, asset_revision_id::text as asset_revision_id,
  raw_sha256, input_digest, registry_digest, hold_epoch, status,
  requested_by::text as requested_by, requested_at::text as requested_at,
  decided_by::text as decided_by, decided_at::text as decided_at, decision_reason,
  authorized_conditions, expires_at::text as expires_at,
  revoked_at::text as revoked_at, revoked_by::text as revoked_by, revocation_reason,
  consumed_at::text as consumed_at`;

/** 当前策略 hold epoch（申请绑定与批准/消费校验都以此为准）。 */
export async function readD00HoldEpoch(): Promise<string | null> {
  const rows = await queryRows(
    "select hold_epoch from control.d00_execution_hold_policy where singleton",
  );
  const value = rows?.[0]?.hold_epoch;
  return typeof value === "string" && value.trim() ? value : null;
}

/** 系统让已批准但不再适用的授权失效（Registry/hold epoch 变更或到期清扫），保留原绑定与追加事件。 */
export async function markD00AuthorizationExpired(params: {
  authorizationId: string;
  actor: string;
  reason: string;
}): Promise<boolean> {
  const rows = await queryRows(
    `with expired as (
       update control.d00_execution_authorizations
          set status='expired'
        where authorization_id=:'id'::uuid and status='approved' and consumed_at is null
       returning authorization_id, run_id
     ), ev as (
       insert into control.d00_execution_authorization_events
         (authorization_id, run_id, event_type, actor, reason)
       select authorization_id, run_id, 'expired', :'actor', :'reason' from expired
     )
     select authorization_id::text as authorization_id from expired`,
    { id: params.authorizationId, actor: params.actor, reason: params.reason },
  );
  return rows?.length === 1;
}

/** 到期清扫：把已过期但仍是 approved 的授权标为 expired 并写追加事件（保留原绑定）。 */
export async function sweepExpiredD00Authorizations(taskId?: string): Promise<number> {
  const rows = await queryRows(
    `with expired as (
       update control.d00_execution_authorizations
          set status='expired'
        where status='approved' and expires_at <= statement_timestamp()
          ${taskId ? "and root_task_id=:'task'::uuid" : ""}
        returning authorization_id, run_id
     ), ev as (
       insert into control.d00_execution_authorization_events
         (authorization_id, run_id, event_type, actor, detail)
       select authorization_id, run_id, 'expired', 'system:expiry', '{}'::jsonb from expired
     )
     select count(*)::int as expired from expired`,
    taskId ? { task: taskId } : {},
  );
  return Number(rows?.[0]?.expired ?? 0);
}

/** 当前仍 open 的申请/批准（同任务同输入至多一条）。 */
export async function readOpenD00Authorization(
  taskId: string,
  inputDigest: string,
): Promise<D00AuthorizationView | null> {
  const rows = await queryRows(
    `select ${SELECT_COLUMNS}
       from control.d00_execution_authorizations
      where root_task_id=:'task'::uuid and input_digest=:'digest'
        and status in ('pending','approved')
      order by requested_at desc limit 1`,
    { task: taskId, digest: inputDigest },
  );
  return rows?.[0] ? mapRow(rows[0] as RawRow) : null;
}

/** 同任务同输入的最近一条历史（含拒绝/撤权/过期/已消费）。 */
export async function readLatestD00AuthorizationForInput(
  taskId: string,
  inputDigest: string,
): Promise<D00AuthorizationView | null> {
  const rows = await queryRows(
    `select ${SELECT_COLUMNS}
       from control.d00_execution_authorizations
      where root_task_id=:'task'::uuid and input_digest=:'digest'
      order by requested_at desc limit 1`,
    { task: taskId, digest: inputDigest },
  );
  return rows?.[0] ? mapRow(rows[0] as RawRow) : null;
}

/** 任务最近一条执行授权记录（供 Studio 页面回读待批/拒绝原因/续办入口）。 */
export async function readLatestD00Authorization(
  taskId: string,
): Promise<D00AuthorizationView | null> {
  const rows = await queryRows(
    `select ${SELECT_COLUMNS}
       from control.d00_execution_authorizations
      where root_task_id=:'task'::uuid
      order by requested_at desc limit 1`,
    { task: taskId },
  );
  return rows?.[0] ? mapRow(rows[0] as RawRow) : null;
}

export interface CreateD00AuthorizationInput {
  taskId: string;
  projectId: string;
  requestedBy: string;
  originalId: string;
  pageNumber: number;
  sourceVersionId: string;
  assetRevisionId: string;
  rawSha256: string;
  inputDigest: string;
  registryDigest: string;
}

/** 新建一条 pending 申请：run_id 由服务端生成；hold_epoch 取当前策略值，不接受请求方指定。 */
export async function createPendingD00Authorization(
  input: CreateD00AuthorizationInput,
): Promise<{ authorizationId: string; runId: string; requestedAt: string } | null> {
  const rows = await queryRows(
    `with inserted as (
       insert into control.d00_execution_authorizations
         (run_id, project_id, root_task_id, original_id, page_number,
          source_version_id, asset_revision_id, raw_sha256, input_digest,
          registry_digest, hold_epoch, status, requested_by)
       select gen_random_uuid(), :'project'::uuid, :'task'::uuid, :'original'::uuid, :'page'::int,
              :'sourceVersion'::uuid, :'assetRevision'::uuid, :'sha', :'inputDigest',
              :'registryDigest', hp.hold_epoch, 'pending', :'requestedBy'::uuid
         from control.d00_execution_hold_policy hp
        where hp.singleton
       returning authorization_id, run_id, requested_at
     ), ev as (
       insert into control.d00_execution_authorization_events
         (authorization_id, run_id, event_type, actor)
       select authorization_id, run_id, 'requested', 'user:' || :'requestedBy' from inserted
     )
     select authorization_id::text as authorization_id, run_id::text as run_id,
            requested_at::text as requested_at
       from inserted`,
    {
      project: input.projectId, task: input.taskId, original: input.originalId,
      page: input.pageNumber, sourceVersion: input.sourceVersionId,
      assetRevision: input.assetRevisionId, sha: input.rawSha256,
      inputDigest: input.inputDigest, registryDigest: input.registryDigest,
      requestedBy: input.requestedBy,
    },
  );
  const row = rows?.[0];
  if (!row) return null;
  return {
    authorizationId: text(row.authorization_id),
    runId: text(row.run_id),
    requestedAt: text(row.requested_at),
  };
}

export interface D00AuthorizationDecisionResult {
  ok: boolean;
  reason?: string;
  authorization?: D00AuthorizationView;
}

/** 读取单条授权（含可见字段）。 */
export async function readD00Authorization(
  authorizationId: string,
): Promise<D00AuthorizationView | null> {
  const rows = await queryRows(
    `select ${SELECT_COLUMNS}
       from control.d00_execution_authorizations
      where authorization_id=:'id'::uuid`,
    { id: authorizationId },
  );
  return rows?.[0] ? mapRow(rows[0] as RawRow) : null;
}

/**
 * 批准：只允许 pending → approved，且申请仍绑定当前 Registry 摘要与当前 hold epoch。
 * authorizedConditions 必须与当前 Registry 的 D00 enable_requires 完全一致（由调用方按策略构造并校验）。
 * 过期窗口只是批准有效期（分钟）；不改变阶段令牌自身 240 秒限制。
 */
export async function approveD00Authorization(params: {
  authorizationId: string;
  actorUserId: string;
  reason: string;
  validMinutes: number;
  registryDigest: string;
  authorizedConditions: Record<string, boolean>;
}): Promise<D00AuthorizationDecisionResult> {
  const existing = await readD00Authorization(params.authorizationId);
  if (!existing) return { ok: false, reason: "authorization_not_found" };
  if (existing.status !== "pending") return { ok: false, reason: "authorization_already_decided" };
  if (existing.registryDigest !== params.registryDigest) return { ok: false, reason: "authorization_stale_registry" };
  const rows = await queryRows(
    `with decided as (
       update control.d00_execution_authorizations a
          set status='approved', decided_by=:'actor'::uuid, decided_at=statement_timestamp(),
              decision_reason=:'reason', authorized_conditions=:'conditions'::jsonb,
              expires_at=statement_timestamp() + make_interval(mins => :'minutes'::int)
        where a.authorization_id=:'id'::uuid and a.status='pending'
          and a.registry_digest=:'registry'
          and a.hold_epoch=(select hp.hold_epoch from control.d00_execution_hold_policy hp where hp.singleton)
       returning a.authorization_id, a.run_id, a.expires_at
     ), ev as (
       insert into control.d00_execution_authorization_events
         (authorization_id, run_id, event_type, actor, reason, detail)
       select authorization_id, run_id, 'approved', 'user:' || :'actor', :'reason',
              jsonb_build_object('expires_at', expires_at, 'valid_minutes', :'minutes'::int)
         from decided
     )
     select authorization_id::text as authorization_id from decided`,
    {
      id: params.authorizationId, actor: params.actorUserId, reason: params.reason,
      conditions: JSON.stringify(params.authorizedConditions), minutes: params.validMinutes,
      registry: params.registryDigest,
    },
  );
  if (!rows?.length) {
    const latest = await readD00Authorization(params.authorizationId);
    if (!latest) return { ok: false, reason: "authorization_not_found" };
    if (latest.status !== "pending") return { ok: false, reason: "authorization_already_decided" };
    if (latest.registryDigest !== params.registryDigest) return { ok: false, reason: "authorization_stale_registry" };
    return { ok: false, reason: "authorization_stale_hold_epoch" };
  }
  return { ok: true, authorization: await readD00Authorization(params.authorizationId) ?? undefined };
}

/** 拒绝：pending → rejected，必须给出拒绝原因。 */
export async function rejectD00Authorization(params: {
  authorizationId: string;
  actorUserId: string;
  reason: string;
}): Promise<D00AuthorizationDecisionResult> {
  const existing = await readD00Authorization(params.authorizationId);
  if (!existing) return { ok: false, reason: "authorization_not_found" };
  if (existing.status !== "pending") return { ok: false, reason: "authorization_already_decided" };
  const rows = await queryRows(
    `with decided as (
       update control.d00_execution_authorizations
          set status='rejected', decided_by=:'actor'::uuid, decided_at=statement_timestamp(),
              decision_reason=:'reason'
        where authorization_id=:'id'::uuid and status='pending'
       returning authorization_id, run_id
     ), ev as (
       insert into control.d00_execution_authorization_events
         (authorization_id, run_id, event_type, actor, reason)
       select authorization_id, run_id, 'rejected', 'user:' || :'actor', :'reason' from decided
     )
     select authorization_id::text as authorization_id from decided`,
    { id: params.authorizationId, actor: params.actorUserId, reason: params.reason },
  );
  if (!rows?.length) return { ok: false, reason: "authorization_already_decided" };
  return { ok: true, authorization: await readD00Authorization(params.authorizationId) ?? undefined };
}

/** 撤权：approved（且尚未被权威消费）→ revoked，立即让后续签发/消费失败。 */
export async function revokeD00Authorization(params: {
  authorizationId: string;
  actorUserId: string;
  reason: string;
}): Promise<D00AuthorizationDecisionResult> {
  const existing = await readD00Authorization(params.authorizationId);
  if (!existing) return { ok: false, reason: "authorization_not_found" };
  if (existing.status === "consumed") return { ok: false, reason: "authorization_already_consumed" };
  if (existing.status !== "approved") return { ok: false, reason: "authorization_not_revocable" };
  const rows = await queryRows(
    `with revoked as (
       update control.d00_execution_authorizations
          set status='revoked', revoked_at=statement_timestamp(), revoked_by=:'actor'::uuid,
              revocation_reason=:'reason'
        where authorization_id=:'id'::uuid and status='approved' and consumed_at is null
       returning authorization_id, run_id
     ), ev as (
       insert into control.d00_execution_authorization_events
         (authorization_id, run_id, event_type, actor, reason)
       select authorization_id, run_id, 'revoked', 'user:' || :'actor', :'reason' from revoked
     )
     select authorization_id::text as authorization_id from revoked`,
    { id: params.authorizationId, actor: params.actorUserId, reason: params.reason },
  );
  if (!rows?.length) return { ok: false, reason: "authorization_already_consumed" };
  return { ok: true, authorization: await readD00Authorization(params.authorizationId) ?? undefined };
}

/** 管理台队列：待决在前，最近决定/撤权/消费在后。 */
export async function listD00AuthorizationQueue(
  limit = 80,
): Promise<{ pending: D00AuthorizationView[]; recent: D00AuthorizationView[] }> {
  const rows = await queryRows(
    `select ${SELECT_COLUMNS}
       from control.d00_execution_authorizations
      order by (status='pending') desc, requested_at desc
      limit :'limit'::int`,
    { limit: Math.max(1, Math.min(200, limit)) },
  );
  const views = (rows ?? []).map((row) => mapRow(row as RawRow));
  return {
    pending: views.filter((v) => v.status === "pending"),
    recent: views.filter((v) => v.status !== "pending").slice(0, 40),
  };
}

/** 授权事件（只追加审计，按时间升序）供管理台复核决定与消费回执。 */
export async function listD00AuthorizationEvents(
  authorizationId: string,
): Promise<Array<{ eventType: string; actor: string; reason: string | null; detail: Record<string, unknown>; occurredAt: string }>> {
  const rows = await queryRows(
    `select event_type, actor, reason, detail, occurred_at::text as occurred_at
       from control.d00_execution_authorization_events
      where authorization_id=:'id'::uuid
      order by occurred_at asc`,
    { id: authorizationId },
  );
  return (rows ?? []).map((row) => {
    const r = row as RawRow;
    const detail = r.detail;
    let parsed: Record<string, unknown> = {};
    if (detail && typeof detail === "object" && !Array.isArray(detail)) parsed = detail as Record<string, unknown>;
    else if (typeof detail === "string" && detail.trim()) {
      try { parsed = JSON.parse(detail) as Record<string, unknown>; } catch { parsed = {}; }
    }
    return {
      eventType: text(r.event_type), actor: text(r.actor),
      reason: nullableText(r.reason), detail: parsed, occurredAt: text(r.occurred_at),
    };
  });
}
