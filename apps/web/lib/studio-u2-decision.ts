// apps/web/lib/studio-u2-decision.ts — U2 两项独立决定（认识方向 I09 / 导演方案采纳 AST-009）的服务端持久回执。
// 复用既有 public.research_tasks.checkpoint + public.research_events + public.study_asset_receipts；
// 不新增 Decision 表、不新增 Schema/引擎，不把 public.director_plans.selected 当作 U2 认识方向回执。
import { createHash, randomUUID } from "node:crypto";
import { queryRows, run } from "@mohen/data-access";
import { canonicalActorId, ownedResearchTaskPredicate } from "./studio-object-authorization";
import { writeReceipt } from "./studio/tool-ledger";
import {
  computeEvidenceSnapshotDigest,
  readEvidenceAcceptProjection,
} from "./studio-evidence-accept";

export type InsightDirectionDecision = "Accept" | "Reject" | "Defer" | "Continue";

export type InsightDirectionOutcome =
  | "U2_DIRECTION_ADOPTED"
  | "U2_RETURNED"
  | "U2_DEFERRED"
  | "U2_CONTINUED";

const OUTCOME_BY_DECISION: Record<InsightDirectionDecision, InsightDirectionOutcome> = {
  Accept: "U2_DIRECTION_ADOPTED",
  Reject: "U2_RETURNED",
  Defer: "U2_DEFERRED",
  Continue: "U2_CONTINUED",
};

const DECISIONS: readonly InsightDirectionDecision[] = ["Accept", "Reject", "Defer", "Continue"];

export interface InsightDirectionReceipt {
  schema: "mohen.studio-u2-insight-direction.v1";
  receipt_id: string;
  task_id: string;
  project_id: string | null;
  root_task_id: string | null;
  owner_user_id: string;
  actor_user_id: string;
  decision: InsightDirectionDecision;
  u2_outcome: InsightDirectionOutcome;
  reason: string | null;
  snapshot_digest: string;
  checkpoint_version: number;
  u1_receipt_id: string;
  brief_ref: unknown;
  claim_refs: unknown[];
  finding_refs: unknown[];
  evidence_refs: unknown[];
  idempotency_key: string;
  decided_at: string;
}

export interface InsightDirectionProjection {
  current_digest: string;
  checkpoint_version: number;
  decision: (InsightDirectionReceipt & { current_valid: boolean }) | null;
  history: InsightDirectionReceipt[];
  u1_accept_valid: boolean;
  can_adopt_direction: boolean;
}

export interface U2PlanAdoptionReceipt {
  schema: "mohen.studio-u2-plan-adoption.v1";
  receipt_id: string;
  task_id: string;
  project_id: string | null;
  root_task_ref: string | null;
  owner_user_id: string;
  actor_user_id: string;
  action: "ADOPT_PLAN" | "RESELECT_PLAN";
  plan_id: string;
  option: "A" | "B";
  previous_option: "A" | "B" | null;
  plan_digest: string;
  research_snapshot_hash: string;
  evidence_snapshot_digest: string;
  direction_receipt_id: string;
  idempotency_key: string;
  decided_at: string;
}

export interface U2PlanProjection {
  decision: (U2PlanAdoptionReceipt & { current_valid: boolean }) | null;
  history: U2PlanAdoptionReceipt[];
  checkpoint_version: number;
  beats_state: "NOT_GENERATED" | "GENERATED" | "NOT_ADOPTED";
}

export type InsightDirectionResult =
  | { ok: true; receipt: InsightDirectionReceipt; replayed: boolean; checkpoint_version: number }
  | {
      ok: false;
      reason:
        | "task_not_accessible"
        | "task_checkpoint_invalid"
        | "invalid_decision"
        | "idempotency_key_required"
        | "expected_checkpoint_version_required"
        | "snapshot_digest_required"
        | "checkpoint_version_conflict"
        | "snapshot_digest_mismatch"
        | "idempotency_key_reused"
        | "material_basis_required"
        | "u1_evidence_accept_required"
        | "checkpoint_conflict";
    };

export type U2PlanResult =
  | { ok: true; receipt: U2PlanAdoptionReceipt; replayed: boolean }
  | {
      ok: false;
      reason:
        | "task_not_accessible"
        | "task_checkpoint_invalid"
        | "u2_direction_required"
        | "plan_option_invalid"
        | "checkpoint_conflict";
    };

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const isUuid = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

export function stableStringifyU2(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (Array.isArray(value)) return "[" + value.map(stableStringifyU2).join(",") + "]";
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return "{" + Object.keys(obj).sort().map((key) => JSON.stringify(key) + ":" + stableStringifyU2(obj[key])).join(",") + "}";
  }
  return JSON.stringify(value);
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

function asDirectionReceipts(value: unknown): InsightDirectionReceipt[] {
  return Array.isArray(value)
    ? value.filter((item): item is InsightDirectionReceipt => Boolean(item) && typeof item === "object" &&
        typeof (item as InsightDirectionReceipt).receipt_id === "string" &&
        typeof (item as InsightDirectionReceipt).snapshot_digest === "string" &&
        DECISIONS.includes((item as InsightDirectionReceipt).decision))
    : [];
}

function asPlanReceipts(value: unknown): U2PlanAdoptionReceipt[] {
  return Array.isArray(value)
    ? value.filter((item): item is U2PlanAdoptionReceipt => Boolean(item) && typeof item === "object" &&
        typeof (item as U2PlanAdoptionReceipt).receipt_id === "string" &&
        typeof (item as U2PlanAdoptionReceipt).plan_id === "string" &&
        ((item as U2PlanAdoptionReceipt).option === "A" || (item as U2PlanAdoptionReceipt).option === "B"))
    : [];
}

/**
 * 认识方向（I09）决定的读回投影：当前证据快照摘要、最新决定及历史有效性。
 * 旧决定在快照或 U1 接受变化后只保留历史（current_valid=false），不被覆盖也不伪造为当前有效。
 */
export function readInsightDirectionProjection(
  checkpoint: Record<string, unknown>,
  taskId: string
): InsightDirectionProjection {
  const evidence = readEvidenceAcceptProjection(checkpoint, taskId);
  const history = asDirectionReceipts(checkpoint.insightDirectionHistory);
  const latest = history.length ? history[history.length - 1] : null;
  const u1_accept_valid = Boolean(
    evidence.decision && evidence.decision.current_valid && evidence.decision.decision === "Accept"
  );
  const digestValid = Boolean(latest && latest.snapshot_digest === evidence.current_digest);
  const decision = latest ? { ...latest, current_valid: digestValid && u1_accept_valid } : null;
  return {
    current_digest: evidence.current_digest,
    checkpoint_version: history.length,
    decision,
    history,
    u1_accept_valid,
    can_adopt_direction: Boolean(decision && decision.current_valid && decision.decision === "Accept"),
  };
}

/** 当前是否有一项仍有效的「采纳认识方向」U2 决定（导演方案采纳的前置）。 */
export function isInsightDirectionAdopted(checkpoint: Record<string, unknown>, taskId: string): boolean {
  return readInsightDirectionProjection(checkpoint, taskId).can_adopt_direction;
}

export function readU2PlanProjection(
  checkpoint: Record<string, unknown>,
  taskId: string,
  plan: { plan_id?: unknown; selected?: unknown; beats?: unknown } | null
): U2PlanProjection {
  const history = asPlanReceipts(checkpoint.u2PlanDecisionHistory);
  const latest = history.length ? history[history.length - 1] : null;
  const evidence = readEvidenceAcceptProjection(checkpoint, taskId);
  const current_valid = Boolean(
    latest && latest.evidence_snapshot_digest === evidence.current_digest &&
    evidence.decision && evidence.decision.current_valid && evidence.decision.decision === "Accept"
  );
  const planSelected = plan && (plan.selected === "A" || plan.selected === "B") ? plan.selected : null;
  const beats = plan ? (Array.isArray(plan.beats) ? plan.beats : (() => {
    try { const parsed = typeof plan.beats === "string" ? JSON.parse(plan.beats) : []; return Array.isArray(parsed) ? parsed : []; }
    catch { return []; }
  })()) : [];
  const beats_state: U2PlanProjection["beats_state"] = !latest
    ? "NOT_ADOPTED"
    : plan && String(plan.plan_id ?? "") === latest.plan_id && planSelected === latest.option && beats.length > 0
      ? "GENERATED"
      : "NOT_GENERATED";
  return {
    decision: latest ? { ...latest, current_valid } : null,
    history,
    checkpoint_version: history.length,
    beats_state,
  };
}

export interface InsightDirectionInput {
  decision?: unknown;
  project_id?: unknown;
  root_task_id?: unknown;
  brief_ref?: unknown;
  claim_refs?: unknown;
  finding_refs?: unknown;
  evidence_refs?: unknown;
  expected_checkpoint_version?: unknown;
  snapshot_digest?: unknown;
  reason?: unknown;
  idempotency_key?: unknown;
}

function boundedRefs(value: unknown, max = 24): unknown[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, max).filter((item) =>
    (typeof item === "string" && item.trim().length > 0 && item.length <= 400) ||
    (item && typeof item === "object" && !Array.isArray(item))
  );
}

/**
 * 记录 U2 认识方向决定（I09）：不动 director_plans.selected，不生成节拍。
 * 前置：当前材料核验通过且 U1 有仍有效的 Accept 决定；同幂等键回放原回执；换版/异指纹失败关闭零写入。
 */
export async function recordInsightDirectionDecision(
  taskId: string,
  actorUserId: string,
  input: InsightDirectionInput,
  currentCheckpoint: Record<string, unknown>
): Promise<InsightDirectionResult> {
  const actor = canonicalActorId(actorUserId);
  if (!actor || !isUuid(taskId)) return { ok: false, reason: "task_not_accessible" };
  if (!DECISIONS.includes(input.decision as InsightDirectionDecision)) return { ok: false, reason: "invalid_decision" };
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

  const projection = readInsightDirectionProjection(currentCheckpoint, taskId);
  const history = projection.history;
  if (input.expected_checkpoint_version !== history.length) {
    return { ok: false, reason: "checkpoint_version_conflict" };
  }
  const repeated = history.find((item) => item.idempotency_key === input.idempotency_key);
  if (repeated) {
    if (repeated.snapshot_digest === input.snapshot_digest && repeated.decision === input.decision) {
      return { ok: true, receipt: repeated, replayed: true, checkpoint_version: history.length };
    }
    return { ok: false, reason: "idempotency_key_reused" };
  }
  if (projection.current_digest !== input.snapshot_digest) {
    return { ok: false, reason: "snapshot_digest_mismatch" };
  }
  const evidence = readEvidenceAcceptProjection(currentCheckpoint, taskId);
  const materialRead = currentCheckpoint.materialRead as { state?: unknown } | undefined;
  const decision = currentCheckpoint.decision as { materials?: unknown; mohenLine?: unknown } | undefined;
  const legalMaterials = materialRead?.state === "CURRENT" &&
    Boolean(decision && Array.isArray(decision.materials) && decision.materials.length > 0 && decision.mohenLine);
  if (!legalMaterials) return { ok: false, reason: "material_basis_required" };
  const u1Current = evidence.decision && evidence.decision.current_valid && evidence.decision.decision === "Accept";
  if (!u1Current) return { ok: false, reason: "u1_evidence_accept_required" };

  const studio = currentCheckpoint.studio && typeof currentCheckpoint.studio === "object" && !Array.isArray(currentCheckpoint.studio)
    ? currentCheckpoint.studio as Record<string, unknown> : {};
  if (input.project_id !== undefined && input.project_id !== studio.project_id) {
    return { ok: false, reason: "task_not_accessible" };
  }
  if (input.root_task_id !== undefined && input.root_task_id !== (studio.root_task_id ?? null)) {
    return { ok: false, reason: "task_not_accessible" };
  }
  const chosen = input.decision as InsightDirectionDecision;
  const receipt: InsightDirectionReceipt = {
    schema: "mohen.studio-u2-insight-direction.v1",
    receipt_id: randomUUID(),
    task_id: taskId,
    project_id: typeof studio.project_id === "string" ? studio.project_id : null,
    root_task_id: typeof studio.root_task_id === "string" ? studio.root_task_id : null,
    owner_user_id: actor,
    actor_user_id: actor,
    decision: chosen,
    u2_outcome: OUTCOME_BY_DECISION[chosen],
    reason: typeof input.reason === "string" && input.reason.trim() ? input.reason.trim().slice(0, 500) : null,
    snapshot_digest: projection.current_digest,
    checkpoint_version: history.length + 1,
    u1_receipt_id: evidence.decision!.receipt_id,
    brief_ref: input.brief_ref ?? studio.brief_asset ?? null,
    claim_refs: boundedRefs(input.claim_refs),
    finding_refs: boundedRefs(input.finding_refs),
    evidence_refs: boundedRefs(input.evidence_refs),
    idempotency_key: input.idempotency_key,
    decided_at: new Date().toISOString(),
  };
  const next = { ...saved, insightDirection: receipt, insightDirectionHistory: [...history, receipt] };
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
    stage: "U2",
    status: "settled",
    outputLocator: receipt.receipt_id,
    payload: receipt,
  });
  await run(
    "insert into public.research_events (task_id, stage, event, payload) values (:'id', :'stage', :'event', :'payload'::jsonb)",
    {
      id: taskId,
      stage: "U2",
      event: "insight_direction",
      payload: JSON.stringify({
        actor_user_id: actor,
        decision: receipt.decision,
        u2_outcome: receipt.u2_outcome,
        reason: receipt.reason,
        snapshot_digest: receipt.snapshot_digest,
        checkpoint_version: receipt.checkpoint_version,
        receipt_id: receipt.receipt_id,
        idempotency_key: receipt.idempotency_key,
        u1_receipt_id: receipt.u1_receipt_id,
        claim_refs: receipt.claim_refs,
        finding_refs: receipt.finding_refs,
        evidence_refs: receipt.evidence_refs,
      }),
    }
  );
  return { ok: true, receipt, replayed: false, checkpoint_version: receipt.checkpoint_version };
}

/** 导演方案正文（A 或 B 侧）的可比较摘要：用于把 U2 采纳决定绑定到精确方案版本。 */
export function computePlanOptionDigest(plan: {
  plan_id: string;
  option: "A" | "B";
  planBody: unknown;
  facts: unknown;
  finding: unknown;
  research_snapshot_hash: string | null;
  research_source_refs: unknown;
}): string {
  return createHash("sha256").update(stableStringifyU2({
    plan_id: plan.plan_id,
    option: plan.option,
    plan: plan.planBody ?? null,
    facts: plan.facts ?? null,
    finding: plan.finding ?? null,
    research_snapshot_hash: plan.research_snapshot_hash ?? null,
    research_source_refs: plan.research_source_refs ?? null,
  })).digest("hex");
}

export interface PlanAdoptionInput {
  taskId: string;
  actorUserId: string;
  plan: {
    plan_id: string;
    project_id: string | null;
    delegation_id: string | null;
    root_task_ref: string | null;
    research_snapshot_hash: string | null;
    research_source_refs: unknown;
    facts: unknown;
    finding: unknown;
    planBody: unknown;
    selected: string | null;
  };
  option: "A" | "B";
  currentCheckpoint: Record<string, unknown>;
}

/**
 * 在生成节拍（H3）之前，先把 U2 导演方案采纳决定持久化为独立回执。
 * 同方案同选项同快照重入（如上次 H3 失败后的重试）回放原回执，不重复写事件。
 */
export async function recordU2PlanAdoptionDecision(input: PlanAdoptionInput): Promise<U2PlanResult> {
  const actor = canonicalActorId(input.actorUserId);
  if (!actor || !isUuid(input.taskId) || !isUuid(input.plan.plan_id)) {
    return { ok: false, reason: "task_not_accessible" };
  }
  if (input.option !== "A" && input.option !== "B") return { ok: false, reason: "plan_option_invalid" };
  const rows = await queryRows(
    `select t.status, t.checkpoint
       from public.research_tasks t
      where t.task_id = :'id' and t.owner_user_id = :'owner'
        and ${ownedResearchTaskPredicate()}`,
    { id: input.taskId, owner: actor }
  );
  if (rows.length !== 1) return { ok: false, reason: "task_not_accessible" };
  let saved: Record<string, unknown>;
  try { saved = readJsonColumnSafe(rows[0].checkpoint); }
  catch { return { ok: false, reason: "task_checkpoint_invalid" }; }

  const direction = readInsightDirectionProjection(input.currentCheckpoint, input.taskId);
  if (!direction.can_adopt_direction || !direction.decision) {
    return { ok: false, reason: "u2_direction_required" };
  }
  const history = asPlanReceipts(saved.u2PlanDecisionHistory);
  const planDigest = computePlanOptionDigest({
    plan_id: input.plan.plan_id,
    option: input.option,
    planBody: input.plan.planBody,
    facts: input.plan.facts,
    finding: input.plan.finding,
    research_snapshot_hash: input.plan.research_snapshot_hash,
    research_source_refs: input.plan.research_source_refs,
  });
  const priorOption: "A" | "B" | null =
    input.plan.selected === "A" || input.plan.selected === "B" ? input.plan.selected : null;
  const idempotencyKey = createHash("sha256").update(stableStringifyU2({
    task_id: input.taskId, plan_id: input.plan.plan_id, option: input.option,
    plan_digest: planDigest, direction_receipt_id: direction.decision.receipt_id,
  })).digest("hex");
  const previousSame = [...history].reverse().find((item) => item.idempotency_key === idempotencyKey);
  if (previousSame) return { ok: true, receipt: previousSame, replayed: true };
  if (history.some((item) => item.idempotency_key === idempotencyKey && item.plan_digest !== planDigest)) {
    return { ok: false, reason: "checkpoint_conflict" };
  }

  const receipt: U2PlanAdoptionReceipt = {
    schema: "mohen.studio-u2-plan-adoption.v1",
    receipt_id: randomUUID(),
    task_id: input.taskId,
    project_id: input.plan.project_id,
    root_task_ref: input.plan.root_task_ref,
    owner_user_id: actor,
    actor_user_id: actor,
    action: priorOption ? "RESELECT_PLAN" : "ADOPT_PLAN",
    plan_id: input.plan.plan_id,
    option: input.option,
    previous_option: priorOption,
    plan_digest: planDigest,
    research_snapshot_hash: typeof input.plan.research_snapshot_hash === "string"
      ? input.plan.research_snapshot_hash : "",
    evidence_snapshot_digest: direction.current_digest,
    direction_receipt_id: direction.decision.receipt_id,
    idempotency_key: idempotencyKey,
    decided_at: new Date().toISOString(),
  };
  const next = {
    ...saved,
    u2PlanDecision: receipt,
    u2PlanDecisionHistory: [...history, receipt],
  };
  const updated = await queryRows(
    `update public.research_tasks t
        set checkpoint = :'next'::jsonb, updated_at = now()
      where t.task_id = :'id' and t.owner_user_id = :'owner'
        and t.checkpoint = :'expected'::jsonb
        and ${ownedResearchTaskPredicate()}
      returning t.task_id`,
    { id: input.taskId, owner: actor, next: JSON.stringify(next), expected: JSON.stringify(saved) }
  );
  if (updated.length !== 1) return { ok: false, reason: "checkpoint_conflict" };
  await writeReceipt({
    taskId: input.taskId,
    kind: "checkpoint",
    stage: "U2",
    status: "settled",
    outputLocator: receipt.receipt_id,
    payload: receipt,
  });
  await run(
    "insert into public.research_events (task_id, stage, event, payload) values (:'id', :'stage', :'event', :'payload'::jsonb)",
    {
      id: input.taskId,
      stage: "U2",
      event: "u2_plan_adopted",
      payload: JSON.stringify({
        actor_user_id: actor,
        action: receipt.action,
        plan_id: receipt.plan_id,
        option: receipt.option,
        previous_option: receipt.previous_option,
        plan_digest: receipt.plan_digest,
        research_snapshot_hash: receipt.research_snapshot_hash,
        evidence_snapshot_digest: receipt.evidence_snapshot_digest,
        direction_receipt_id: receipt.direction_receipt_id,
        receipt_id: receipt.receipt_id,
        idempotency_key: receipt.idempotency_key,
      }),
    }
  );
  return { ok: true, receipt, replayed: false };
}

/** 无副作用的读回：给定任务与可选方案行，返回当前 U2 两项决定投影。 */
export function readU2Projection(
  checkpoint: Record<string, unknown>,
  taskId: string,
  plan: { plan_id?: unknown; selected?: unknown; beats?: unknown } | null
): {
  evidence_snapshot_digest: string;
  insight_direction: InsightDirectionProjection;
  plan_adoption: U2PlanProjection;
} {
  const direction = readInsightDirectionProjection(checkpoint, taskId);
  return {
    evidence_snapshot_digest: direction.current_digest,
    insight_direction: direction,
    plan_adoption: readU2PlanProjection(checkpoint, taskId, plan),
  };
}

export { computeEvidenceSnapshotDigest };
