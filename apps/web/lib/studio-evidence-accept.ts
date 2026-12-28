// apps/web/lib/studio-evidence-accept.ts — U1 证据接受决定的服务端持久化。
// 复用既有 public.research_tasks.checkpoint + public.research_events + study_asset_receipts，
// 不新增 Decision 表或第二引擎；按 Task→Project→Owner 逐请求重验并 CAS 写入。
import { createHash, randomUUID } from "node:crypto";
import { queryRows, run } from "@mohen/data-access";
import { canonicalActorId, ownedResearchTaskPredicate } from "./studio-object-authorization";
import { writeReceipt } from "./studio/tool-ledger";

export type EvidenceAcceptDecision = "Accept" | "Reject" | "Defer" | "Continue";

export interface EvidenceAcceptReceipt {
  schema: "mohen.studio-u1-evidence-accept.v1";
  receipt_id: string;
  task_id: string;
  project_id: string | null;
  owner_user_id: string;
  actor_user_id: string;
  decision: EvidenceAcceptDecision;
  reason: string | null;
  snapshot_digest: string;
  checkpoint_version: number;
  brief_ref: unknown;
  evidence_refs: unknown[];
  idempotency_key: string;
  decided_at: string;
}

export interface EvidenceAcceptProjection {
  current_digest: string;
  checkpoint_version: number;
  decision: (EvidenceAcceptReceipt & { current_valid: boolean }) | null;
  history: EvidenceAcceptReceipt[];
}

export type EvidenceAcceptResult =
  | { ok: true; receipt: EvidenceAcceptReceipt; replayed: boolean; checkpoint_version: number }
  | { ok: false; reason: "task_not_accessible" | "task_checkpoint_invalid" | "material_basis_required" | "invalid_decision" | "idempotency_key_required" | "expected_checkpoint_version_required" | "checkpoint_version_conflict" | "snapshot_digest_required" | "snapshot_digest_mismatch" | "idempotency_key_reused" | "checkpoint_conflict" };

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);
const DECISIONS: readonly EvidenceAcceptDecision[] = ["Accept", "Reject", "Defer", "Continue"];

function stable(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (Array.isArray(value)) return "[" + value.map(stable).join(",") + "]";
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return "{" + Object.keys(obj).sort().map((k) => JSON.stringify(k) + ":" + stable(obj[k])).join(",") + "}";
  }
  return JSON.stringify(value);
}

/** 由当前 checkpoint 派生证据快照摘要；任何换版/补料/新缺口都会改变该摘要。 */
export function computeEvidenceSnapshotDigest(checkpoint: Record<string, unknown>, taskId: string): string {
  const studio = checkpoint.studio && typeof checkpoint.studio === "object" && !Array.isArray(checkpoint.studio)
    ? checkpoint.studio as Record<string, unknown> : {};
  const decision = checkpoint.decision && typeof checkpoint.decision === "object" && !Array.isArray(checkpoint.decision)
    ? checkpoint.decision as Record<string, unknown> : null;
  const gaps = checkpoint.gapProjection && typeof checkpoint.gapProjection === "object"
    ? (checkpoint.gapProjection as Record<string, unknown>).gaps ?? null : null;
  // 补证（同 Root 补料）也是证据快照的一部分：任何新增/换版修订都会改变摘要，
  // 旧 U1 决定因此只保留历史而不再生效（B3 §11.5.11.3.2）。
  // 无补证时保持原有摘要口径，避免仅因字段口径变化就把未变的旧决定误标为失效。
  const supplements = Array.isArray(checkpoint.supplements)
    ? (checkpoint.supplements as Array<Record<string, unknown>>).map((item) => ({
        supplement_id: item?.supplement_id ?? null,
        asset_id: item?.asset_id ?? null,
        revision_id: item?.revision_id ?? null,
        content_hash: item?.content_hash ?? null,
      }))
    : [];
  const snapshot: Record<string, unknown> = {
    task_id: taskId,
    project_id: studio.project_id ?? null,
    root_task_id: studio.root_task_id ?? null,
    brief_ref: studio.brief_asset ?? studio.brief_snapshot ?? checkpoint.briefAssetRef ?? null,
    decision: decision ? {
      verdict: decision.verdict ?? null,
      mohenLine: decision.mohenLine ?? null,
      materials: decision.materials ?? null,
      gaps: decision.gaps ?? null,
    } : null,
    researchLeads: checkpoint.researchLeads ?? null,
    gap_projection: gaps,
    material_read: checkpoint.materialRead ?? null,
    source_selection: checkpoint.sourceAcquisitionSelection ?? null,
  };
  if (supplements.length) snapshot.supplements = supplements;
  return createHash("sha256").update(stable(snapshot)).digest("hex");
}

function asReceipts(value: unknown): EvidenceAcceptReceipt[] {
  return Array.isArray(value)
    ? value.filter((r): r is EvidenceAcceptReceipt => Boolean(r) && typeof r === "object" &&
        typeof (r as EvidenceAcceptReceipt).receipt_id === "string" &&
        typeof (r as EvidenceAcceptReceipt).snapshot_digest === "string")
    : [];
}

export function readEvidenceAcceptProjection(
  checkpoint: Record<string, unknown>,
  taskId: string
): EvidenceAcceptProjection {
  const history = asReceipts(checkpoint.u1DecisionHistory);
  const latest = history.length ? history[history.length - 1] : null;
  const current_digest = computeEvidenceSnapshotDigest(checkpoint, taskId);
  return {
    current_digest,
    checkpoint_version: history.length,
    decision: latest ? { ...latest, current_valid: latest.snapshot_digest === current_digest } : null,
    history,
  };
}

export interface EvidenceAcceptInput {
  decision?: unknown;
  project_id?: unknown;
  root_task_id?: unknown;
  brief_ref?: unknown;
  evidence_refs?: unknown;
  expected_checkpoint_version?: unknown;
  snapshot_digest?: unknown;
  reason?: unknown;
  idempotency_key?: unknown;
}

/**
 * 在既有研究任务的检查点边界记录 U1 决定（Accept/Reject/Defer/Continue）。
 * 同幂等键同摘要同决定回放原回执；换版/异指纹/无合法材料均失败关闭且不写事件。
 */
export async function recordEvidenceAcceptDecision(
  taskId: string,
  actorUserId: string,
  input: EvidenceAcceptInput,
  currentCheckpoint: Record<string, unknown>
): Promise<EvidenceAcceptResult> {
  const actor = canonicalActorId(actorUserId);
  if (!actor || !isUuid(taskId)) return { ok: false, reason: "task_not_accessible" };
  if (!DECISIONS.includes(input.decision as EvidenceAcceptDecision)) {
    return { ok: false, reason: "invalid_decision" };
  }
  if (!isUuid(input.idempotency_key)) return { ok: false, reason: "idempotency_key_required" };
  if (typeof input.snapshot_digest !== "string" || !input.snapshot_digest) {
    return { ok: false, reason: "snapshot_digest_required" };
  }
  if (typeof input.expected_checkpoint_version !== "number" ||
      !Number.isInteger(input.expected_checkpoint_version) || input.expected_checkpoint_version < 0) {
    return { ok: false, reason: "expected_checkpoint_version_required" };
  }
  const rows = await queryRows(
    `select t.status, t.checkpoint
       from public.research_tasks t
      where t.task_id = :'id' and t.owner_user_id = :'owner'
        and ${ownedResearchTaskPredicate()}`,
    { id: taskId, owner: actor }
  );
  if (rows.length !== 1) return { ok: false, reason: "task_not_accessible" };
  let saved: Record<string, unknown>;
  try { saved = readJsonColumnSafe(rows[0].checkpoint); }
  catch { return { ok: false, reason: "task_checkpoint_invalid" }; }
  if (!saved) return { ok: false, reason: "task_checkpoint_invalid" };

  // GET 与 POST 必须对同一份“当前核验后”检查点计算摘要与材料资格；
  // 原始保存的检查点仅作为 CAS 基线与写入底本，避免把动态材料明细回写覆盖。
  const projection = readEvidenceAcceptProjection(currentCheckpoint, taskId);
  const history = projection.history;
  if (input.expected_checkpoint_version !== history.length) {
    return { ok: false, reason: "checkpoint_version_conflict" };
  }
  const repeated = history.find((r) => r.idempotency_key === input.idempotency_key);
  if (repeated) {
    if (repeated.snapshot_digest === input.snapshot_digest && repeated.decision === input.decision) {
      return { ok: true, receipt: repeated, replayed: true, checkpoint_version: history.length };
    }
    return { ok: false, reason: "idempotency_key_reused" };
  }
  if (projection.current_digest !== input.snapshot_digest) {
    return { ok: false, reason: "snapshot_digest_mismatch" };
  }
  const materialRead = currentCheckpoint.materialRead as { state?: unknown } | undefined;
  const decision = currentCheckpoint.decision as { materials?: unknown; mohenLine?: unknown } | undefined;
  const legalMaterials = materialRead?.state === "CURRENT" &&
    Boolean(decision && Array.isArray(decision.materials) && decision.materials.length > 0 && decision.mohenLine);
  if (!legalMaterials) return { ok: false, reason: "material_basis_required" };

  const studio = currentCheckpoint.studio && typeof currentCheckpoint.studio === "object" && !Array.isArray(currentCheckpoint.studio)
    ? currentCheckpoint.studio as Record<string, unknown> : {};
  if (input.project_id !== undefined && input.project_id !== studio.project_id) {
    return { ok: false, reason: "task_not_accessible" };
  }
  if (input.root_task_id !== undefined && input.root_task_id !== (studio.root_task_id ?? null)) {
    return { ok: false, reason: "task_not_accessible" };
  }
  const evidenceRefs = Array.isArray(input.evidence_refs) ? input.evidence_refs : [];
  const receipt: EvidenceAcceptReceipt = {
    schema: "mohen.studio-u1-evidence-accept.v1",
    receipt_id: randomUUID(),
    task_id: taskId,
    project_id: typeof studio.project_id === "string" ? studio.project_id : null,
    owner_user_id: actor,
    actor_user_id: actor,
    decision: input.decision as EvidenceAcceptDecision,
    reason: typeof input.reason === "string" && input.reason.trim() ? input.reason.trim() : null,
    snapshot_digest: projection.current_digest,
    checkpoint_version: history.length + 1,
    brief_ref: input.brief_ref ?? studio.brief_asset ?? null,
    evidence_refs: evidenceRefs,
    idempotency_key: input.idempotency_key,
    decided_at: new Date().toISOString(),
  };
  const next = { ...saved, u1Decision: receipt, u1DecisionHistory: [...history, receipt] };
  const updated = await queryRows(
    `update public.research_tasks t
        set checkpoint = :'next'::jsonb, updated_at = now()
      where t.task_id = :'id' and t.owner_user_id = :'owner'
        and t.checkpoint = :'expected'::jsonb
        and ${ownedResearchTaskPredicate()}
      returning t.task_id`,
    { id: taskId, owner: actor, next: JSON.stringify(next), expected: JSON.stringify(saved) }
  );
  if (updated.length !== 1) return { ok: false, reason: "checkpoint_conflict" };
  await writeReceipt({
    taskId,
    kind: "checkpoint",
    stage: "U1",
    status: "settled",
    outputLocator: receipt.receipt_id,
    payload: receipt,
  });
  await run(
    "insert into public.research_events (task_id, stage, event, payload) values (:'id', :'stage', :'event', :'payload'::jsonb)",
    {
      id: taskId,
      stage: "U1",
      event: "evidence_accept",
      payload: JSON.stringify({
        actor_user_id: actor,
        decision: receipt.decision,
        reason: receipt.reason,
        snapshot_digest: receipt.snapshot_digest,
        checkpoint_version: receipt.checkpoint_version,
        receipt_id: receipt.receipt_id,
        idempotency_key: receipt.idempotency_key,
      }),
    }
  );
  return { ok: true, receipt, replayed: false, checkpoint_version: receipt.checkpoint_version };
}

function readJsonColumnSafe(value: unknown): Record<string, unknown> {
  if (value === null || value === undefined) return {};
  if (typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
  if (typeof value === "string") {
    const parsed = JSON.parse(value);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as Record<string, unknown>;
  }
  throw new Error("INVALID_CHECKPOINT");
}
