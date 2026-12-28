// STC-06 Batch-06 / WP-G1-07 · STD-R15：补证落库后的回写与证据快照重评。
// 观察编辑 / 成果归档只保存既有 AssetRevision；真正的补证必须由服务端核
// Task→Project→Owner→ACTIVE 与快照一致，并回写同一 ResearchTask 的 checkpoint，
// 使 U1 证据快照摘要变化、旧决定仅保留历史（B3 §11.5.11.3.2 / API §13）。
import { randomUUID } from "node:crypto";
import { queryRows } from "@mohen/data-access";
import { canonicalActorId, ownedResearchTaskPredicate } from "./studio-object-authorization";
import { readEvidenceAcceptProjection } from "./studio-evidence-accept";
import { writeReceipt } from "./studio/tool-ledger";

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

export const TASK_SNAPSHOT_SCHEMA = "mohen.studio-task-snapshot.v1";
export const SUPPLEMENT_SCHEMA = "mohen.studio-task-supplement.v1";

export type VerifiedOriginTask = {
  task_id: string;
  project_id: string;
  status: string;
  snapshot: { schema: string; task_id: string; project_id: string; status: string };
};

export type OriginTaskVerification =
  | { ok: true; task: VerifiedOriginTask }
  | { ok: false; reason: "origin_task_not_accessible" | "origin_task_project_mismatch"
      | "origin_task_not_settled" | "origin_task_snapshot_mismatch" };

/**
 * 逐请求重验补证来源任务：Task 属于当前 Actor、所属 Project 为本人 ACTIVE、
 * 且与提交项目一致；任务需处于可写入的检查点边界（done/hold）。
 * 客户端快照只作声称，不采信：仅当它自相矛盾时拒绝，落库一律用服务端快照。
 */
export async function verifyOriginTaskForSupplement(input: {
  originTaskId: unknown;
  projectId: unknown;
  actorUserId: unknown;
  clientSnapshot?: unknown;
}): Promise<OriginTaskVerification> {
  const actor = canonicalActorId(input.actorUserId);
  if (!actor || !isUuid(input.originTaskId) || !isUuid(input.projectId))
    return { ok: false, reason: "origin_task_not_accessible" };
  const taskId = (input.originTaskId as string).toLowerCase();
  const projectId = (input.projectId as string).toLowerCase();
  const rows = await queryRows(
    `select t.task_id::text as task_id, t.status,
            t.checkpoint->'studio'->>'project_id' as project_id
       from public.research_tasks t
      where t.task_id = :'id'::uuid and t.owner_user_id = :'owner'::uuid
        and ${ownedResearchTaskPredicate()}`,
    { id: taskId, owner: actor }
  );
  if (rows.length !== 1) return { ok: false, reason: "origin_task_not_accessible" };
  const truthProject = typeof rows[0].project_id === "string" ? rows[0].project_id : null;
  if (!truthProject || truthProject.toLowerCase() !== projectId)
    return { ok: false, reason: "origin_task_project_mismatch" };
  const status = String(rows[0].status ?? "");
  if (status !== "done" && status !== "hold") return { ok: false, reason: "origin_task_not_settled" };
  const snapshot = { schema: TASK_SNAPSHOT_SCHEMA, task_id: taskId, project_id: truthProject, status };
  const claimed = input.clientSnapshot;
  if (claimed !== undefined && claimed !== null &&
      !(typeof claimed === "object" && !Array.isArray(claimed) && Object.keys(claimed as object).length === 0)) {
    if (typeof claimed !== "object" || Array.isArray(claimed))
      return { ok: false, reason: "origin_task_snapshot_mismatch" };
    const c = claimed as Record<string, unknown>;
    // 状态允许客户端滞后（服务端为准），但身份/项目不得伪造或挂错。
    if (c.schema !== snapshot.schema || c.task_id !== taskId || c.project_id !== truthProject)
      return { ok: false, reason: "origin_task_snapshot_mismatch" };
  }
  return { ok: true, task: { task_id: taskId, project_id: truthProject, status, snapshot } };
}

export type SupplementEntry = {
  schema: typeof SUPPLEMENT_SCHEMA;
  supplement_id: string;
  task_id: string;
  project_id: string;
  actor_user_id: string;
  asset_id: string;
  asset_kind: string;
  revision_id: string;
  revision_no: number | null;
  content_hash: string | null;
  original_ids: string[];
  recorded_at: string;
};

export type SupplementSnapshot = {
  current_digest: string; checkpoint_version: number;
  decision: { receipt_id: string; decision: string; checkpoint_version: number; current_valid: boolean } | null;
};

export type SupplementWriteBack =
  | { ok: true; supplement: SupplementEntry; replayed: boolean; evidence_snapshot: SupplementSnapshot | null }
  | { ok: false; reason: "task_not_accessible" | "task_checkpoint_invalid" | "checkpoint_conflict" };

function asSupplements(value: unknown): SupplementEntry[] {
  return Array.isArray(value)
    ? value.filter((item): item is SupplementEntry => Boolean(item) && typeof item === "object" &&
        typeof (item as SupplementEntry).supplement_id === "string")
    : [];
}

/**
 * 把已保存的补证修订追加进原任务 checkpoint（追加式，不改写既有条目），
 * 追加后重新投影 U1 证据快照：摘要变化即令旧决定 current_valid=false（历史保留）。
 */
export async function recordSupplementOnOriginTask(input: {
  taskId: string; projectId: string; actorUserId: string;
  asset: { asset_id: string; revision_id: string; revision_no?: number | null; content_hash?: string | null };
  assetKind: string; originalIds?: string[];
  /** 用于与 evidence-accept GET/POST 同一“当前核验后”检查点口径重算证据快照摘要。 */
  sessionToken?: string;
}): Promise<SupplementWriteBack> {
  const actor = canonicalActorId(input.actorUserId);
  if (!actor || !isUuid(input.taskId) || !isUuid(input.projectId) ||
      !isUuid(input.asset?.asset_id) || !isUuid(input.asset?.revision_id))
    return { ok: false, reason: "task_not_accessible" };
  const entry: SupplementEntry = {
    schema: SUPPLEMENT_SCHEMA,
    supplement_id: randomUUID(),
    task_id: input.taskId.toLowerCase(),
    project_id: input.projectId.toLowerCase(),
    actor_user_id: actor,
    asset_id: input.asset.asset_id,
    asset_kind: input.assetKind,
    revision_id: input.asset.revision_id,
    revision_no: typeof input.asset.revision_no === "number" ? input.asset.revision_no : null,
    content_hash: typeof input.asset.content_hash === "string" ? input.asset.content_hash : null,
    original_ids: (input.originalIds ?? []).filter(isUuid),
    recorded_at: new Date().toISOString(),
  };
  for (let attempt = 0; attempt < 2; attempt++) {
    const rows = await queryRows(
      `select t.checkpoint
         from public.research_tasks t
        where t.task_id = :'id'::uuid and t.owner_user_id = :'owner'::uuid
          and ${ownedResearchTaskPredicate()}`,
      { id: entry.task_id, owner: actor }
    );
    if (rows.length !== 1) return { ok: false, reason: "task_not_accessible" };
    let saved: Record<string, unknown>;
    try { saved = readCheckpoint(rows[0].checkpoint); }
    catch { return { ok: false, reason: "task_checkpoint_invalid" }; }
    // 同一资产的同一修订只记一次补证：请求重放/重复提交不得重复登记或重复写事件。
    const existing = asSupplements(saved.supplements)
      .find((item) => item.asset_id === entry.asset_id && item.revision_id === entry.revision_id);
    if (existing) return { ok: true, supplement: existing, replayed: true,
      evidence_snapshot: await evidenceSnapshotOf(entry.task_id, actor, input.sessionToken) };
    const next = { ...saved, supplements: [...asSupplements(saved.supplements), entry] };
    const written = await queryRows(
      `update public.research_tasks t
          set checkpoint = :'next'::jsonb, updated_at = now()
        where t.task_id = :'id'::uuid and t.owner_user_id = :'owner'::uuid
          and t.checkpoint = :'expected'::jsonb
          and ${ownedResearchTaskPredicate()}
        returning t.task_id`,
      { id: entry.task_id, owner: actor, next: JSON.stringify(next), expected: JSON.stringify(saved) }
    );
    if (written.length !== 1) continue;
    await writeReceipt({
      taskId: entry.task_id, kind: "checkpoint", stage: "U1", status: "settled",
      outputLocator: entry.supplement_id, payload: entry,
    });
    const evidence_snapshot = await evidenceSnapshotOf(entry.task_id, actor, input.sessionToken);
    await queryRows(
      "insert into public.research_events (task_id, stage, event, payload) values (:'id'::uuid, :'stage', :'event', :'payload'::jsonb)",
      {
        id: entry.task_id, stage: "U1", event: "supplement_archived",
        payload: JSON.stringify({
          actor_user_id: actor,
          supplement_id: entry.supplement_id,
          asset_id: entry.asset_id, revision_id: entry.revision_id,
          content_hash: entry.content_hash,
          evidence_snapshot_digest: evidence_snapshot?.current_digest ?? null,
          u1_decision_receipt_id: evidence_snapshot?.decision?.receipt_id ?? null,
          u1_decision_current_valid: evidence_snapshot?.decision?.current_valid ?? null,
        }),
      }
    ).catch(() => undefined);
    return { ok: true, supplement: entry, replayed: false, evidence_snapshot };
  }
  return { ok: false, reason: "checkpoint_conflict" };
}

/** 与 evidence-accept GET/POST 同口径：经 getTaskStatus 的“当前核验后”检查点投影，
 *  避免回写响应与随后读回出现两套摘要/两套可选性。 */
async function evidenceSnapshotOf(
  taskId: string, actor: string, sessionToken?: string,
): Promise<SupplementSnapshot | null> {
  if (!sessionToken) return null;
  try {
    const { getTaskStatus } = await import("./studio-research");
    const task = await getTaskStatus(taskId, sessionToken, actor);
    if (!task) return null;
    return snapshotOf(readCheckpoint(task.checkpoint), taskId);
  } catch {
    return null;
  }
}

function snapshotOf(checkpoint: Record<string, unknown>, taskId: string): SupplementSnapshot {
  const projection = readEvidenceAcceptProjection(checkpoint, taskId);
  return {
    current_digest: projection.current_digest,
    checkpoint_version: projection.checkpoint_version,
    decision: projection.decision
      ? {
          receipt_id: projection.decision.receipt_id,
          decision: projection.decision.decision,
          checkpoint_version: projection.decision.checkpoint_version,
          current_valid: projection.decision.current_valid,
        }
      : null,
  };
}

function readCheckpoint(value: unknown): Record<string, unknown> {
  if (value === null || value === undefined) return {};
  if (typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
  if (typeof value === "string") {
    const parsed = JSON.parse(value);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as Record<string, unknown>;
  }
  throw new Error("INVALID_CHECKPOINT");
}
