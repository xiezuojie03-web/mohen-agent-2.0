// apps/web/lib/studio-director.ts — 创作编导（E1-3）数据访问与编排
//
// 复用 studio-creation 的 LLM 编导能力；持久化 A/B 方案与选定节拍到 director_plans。
import crypto from "node:crypto";
import { readStudioResearchProject } from "./studio-research-read";
import { readJsonColumn } from "./db-json";
import { currentTaskCheckpoint } from "./studio-task-material-read";
import { canonicalActorId, ownedResearchTaskPredicate, verifyStudioWorkActor } from "./studio-object-authorization";
import { queryRows, queryValue, run } from "@mohen/data-access";
import {
  readInsightDirectionProjection,
  readU2PlanProjection,
  recordU2PlanAdoptionDecision,
  type U2PlanAdoptionReceipt,
} from "./studio-u2-decision";
import {
  generateDirectorPlans,
  generateDirectorPlansFromFacts,
  generateBeats,
  generateWorkPanels,
  type DirectorPlan,
  type Beat,
  type H1Finding,
  type WorkPanels,
} from "./studio-creation";

/** Read-only ST02 binding for a private director candidate. No new asset,
 * production, model execution or external transfer is authorized here. */
export async function prepareProjectDirectorInput(projectId: string, sessionToken: string) {
  const result = await readStudioResearchProject(projectId, sessionToken, {persistReadingNotes: false});
  const snapshot = result.snapshot;
  const ids = result.materials.map(material => material.id);
  if (snapshot.project_id !== projectId || typeof snapshot.snapshot_hash !== "string"
    || !snapshot.snapshot_hash || !Array.isArray(snapshot.private_material_ids)
    || JSON.stringify(snapshot.private_material_ids) !== JSON.stringify(ids))
    throw new Error("STUDIO_RESEARCH_READ_BINDING_INVALID");
  const materialSnapshots = result.materials.map(material => ({
    ref: material.id, epistemic: material.epistemic,
    content_sha256: crypto.createHash("sha256").update(JSON.stringify({
      id: material.id, snippet: material.snippet, sourceRef: material.sourceRef,
      epistemic: material.epistemic,
    })).digest("hex"),
  }));
  return {
    state: "HOLD" as const, reason: "external_processing_not_authorized",
    execution_authorized: false as const, project_id: projectId,
    source_snapshot: snapshot, source_refs: ids, material_snapshots: materialSnapshots,
    missing_requirements: ["CURRENT_EXTERNAL_PROCESSING_RIGHTS", "CONTROLLED_PROVIDER_PURPOSE_INPUT_CONTEXT", "AUTHORIZED_SPEND"],
    gaps: result.gaps,
  };
}

export interface CreatedPlan {
  planId: string;
  planA: DirectorPlan;
  planB: DirectorPlan;
  facts: string[];
  finding: H1Finding;
}

/** The binding columns are additive. Never spend a paid model call if any is absent. */
export async function isDirectorPlanProjectBindingReady(): Promise<boolean> {
  const rows = await queryRows(
    `select count(*) = 5 as ready from information_schema.columns
      where table_schema='public' and table_name='director_plans'
        and column_name in ('project_id','delegation_id','root_task_ref','research_snapshot_hash','research_source_refs')`
  );
  const ready = rows[0]?.ready as unknown;
  return ready === true || ready === "true" || ready === "t";
}

const UUID_RE = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

export interface CreateDirectorPlanOptions {
  auth?: unknown;
  facts?: string[];
  sourceIds?: string[];
  projectId?: string;
  delegationId?: string;
  researchSnapshotHash?: string;
  researchSourceRefs?: string[];
}

/** 生成 A/B 导演方案（H1→H2）并持久化，返回 plan_id。
 * 项目、委托和研究凭证全部由服务端校验，客户端只提供标识候选。 */
export async function createDirectorPlan(
  brief: string,
  topic = "jinze",
  ownerUserId: string,
  opts?: CreateDirectorPlanOptions
): Promise<CreatedPlan | null> {
  const pid = typeof opts?.projectId === "string" && UUID_RE.test(opts.projectId) ? opts.projectId.toLowerCase() : null;
  const did = typeof opts?.delegationId === "string" && UUID_RE.test(opts.delegationId) ? opts.delegationId.toLowerCase() : null;
  if (!pid || !did) throw new Error("STUDIO_PROJECT_BINDING_REQUIRED");
  if (typeof opts?.researchSnapshotHash !== "string" || !/^[a-f0-9]{64}$/i.test(opts.researchSnapshotHash)
    || !Array.isArray(opts?.researchSourceRefs) || !opts.researchSourceRefs.length
    || !opts.researchSourceRefs.every((ref) => typeof ref === "string" && ref.trim()))
    throw new Error("STUDIO_RESEARCH_SNAPSHOT_REQUIRED");
  if (!(await isDirectorPlanProjectBindingReady()))
    throw new Error("STUDIO_PROJECT_BINDING_MIGRATION_REQUIRED");
  const bound = await queryRows(
    `select d.root_task_ref as root_task_ref
       from studio.projects p
       join studio.delegations d on d.project_id = p.project_id
      where p.project_id = :'project'::uuid
        and p.owner_user_id = :'owner'::uuid
        and p.lifecycle_status = 'ACTIVE'
        and d.delegation_id = :'delegation'::uuid`,
    { project: pid, owner: ownerUserId, delegation: did }
  );
  if (!bound.length || typeof bound[0].root_task_ref !== "string" || !bound[0].root_task_ref.trim())
    throw new Error("STUDIO_DELEGATION_PROJECT_MISMATCH");
  const result = opts?.facts
    ? await generateDirectorPlansFromFacts(opts.facts, brief, opts.auth)
    : await generateDirectorPlans(brief, topic, opts?.auth);
  if (!result) return null;
  const planId = await queryValue("select gen_random_uuid()::text");
  await run(
    `insert into public.director_plans
       (plan_id, brief, topic, plan_a, plan_b, facts, finding, owner_user_id, source_ids, project_id,
        delegation_id, root_task_ref, research_snapshot_hash, research_source_refs)
     values (:'id', :'brief', :'topic', :'a'::jsonb, :'b'::jsonb, :'facts'::jsonb, :'finding'::jsonb,
             :'owner', :'sids'::jsonb, :'project'::uuid, :'delegation'::uuid, :'root_ref', :'snapshot', :'refs'::jsonb)`,
    {
      id: planId!,
      brief,
      topic,
      a: JSON.stringify(result.planA),
      b: JSON.stringify(result.planB),
      facts: JSON.stringify(result.facts),
      finding: JSON.stringify(result.finding),
      owner: ownerUserId,
      sids: JSON.stringify(opts?.sourceIds ?? []),
      project: pid,
      delegation: did,
      root_ref: bound[0].root_task_ref,
      snapshot: opts.researchSnapshotHash.toLowerCase(),
      refs: JSON.stringify(opts.researchSourceRefs),
    }
  );
  return { planId: planId!, planA: result.planA, planB: result.planB, facts: result.facts, finding: result.finding };
}

export async function getDirectorPlan(planId: string) {
  const rows = await queryRows(
    `select plan_id::text as plan_id, to_jsonb(d)->>'project_id' as project_id,
            to_jsonb(d)->>'delegation_id' as delegation_id, root_task_ref,
            research_snapshot_hash, research_source_refs,
            brief, topic, plan_a, plan_b, facts, finding, source_ids, selected, beats,
            owner_user_id::text as owner_user_id,
            created_at::text as created_at
       from public.director_plans d where plan_id = :'id'`,
    { id: planId }
  );
  return rows[0] ?? null;
}

// STC-06 Wave-1 REV-G1-02-READBACK：选择读回必须比较「预期」与「持久化」的完整规范化内容、
// 研究快照和版本绑定，而不能只比选项、条数或哈希格式。等长异内容、快照变化、并发竞争都
// 必须被拒绝，不能把旧内容保存成功。
function stableStringify(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return `{${Object.keys(obj).sort().map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

export type SelectionReadbackExpected = {
  planId: string;
  selected: "A" | "B";
  beats: unknown;
  researchSnapshotHash: string | null;
  rootTaskRef: unknown;
  projectId: unknown;
  delegationId: unknown;
};

/**
 * 纯函数：比较选择写入后的持久化行与预期是否一致（规范化内容 + 研究快照 + 版本绑定）。
 * 返回拒绝原因时不报告成功；调用方据此失败关闭（409 明确拒绝）。
 */
export function verifySelectionReadback(
  expected: SelectionReadbackExpected,
  persisted: Record<string, unknown> | null,
): { ok: true; snapshotHash: string } | { ok: false; reason: "selection_readback_mismatch" } {
  const reject = { ok: false as const, reason: "selection_readback_mismatch" as const };
  if (!persisted) return reject;
  if (persisted.selected !== expected.selected) return reject;
  const beatsPersisted = Array.isArray(persisted.beats)
    ? persisted.beats
    : (() => { try { return JSON.parse(String(persisted.beats ?? "[]")); } catch { return null; } })();
  // 完整规范化内容比较：等长异内容也必须被识别为不一致。
  if (!Array.isArray(beatsPersisted) || stableStringify(beatsPersisted) !== stableStringify(expected.beats)) return reject;
  const snapshotHash = typeof persisted.research_snapshot_hash === "string" && /^[a-f0-9]{64}$/i.test(persisted.research_snapshot_hash)
    ? persisted.research_snapshot_hash.toLowerCase() : null;
  // 快照必须存在、格式合法且与选择时绑定的快照一致（变化即拒绝）。
  if (!snapshotHash || !expected.researchSnapshotHash || snapshotHash !== expected.researchSnapshotHash.toLowerCase()) return reject;
  // 版本/绑定字段不得被并发写入改变（并发竞争与刷新回读检测）。
  const same = (a: unknown, b: unknown) => stableStringify(a ?? null) === stableStringify(b ?? null);
  if (!same(persisted.root_task_ref, expected.rootTaskRef)) return reject;
  if (!same(persisted.project_id, expected.projectId)) return reject;
  if (!same(persisted.delegation_id, expected.delegationId)) return reject;
  if (String(persisted.plan_id ?? "") !== expected.planId) return reject;
  return { ok: true, snapshotHash };
}

const RESEARCH_ROOT_REF_RE = /^studio-research:([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/i;

/** 从导演方案根任务引用解析出研究任务（仅接受 studio-research:<uuid> 精确绑定）。 */
export function researchTaskIdOfRootRef(ref: unknown): string | null {
  if (typeof ref !== "string") return null;
  const matched = RESEARCH_ROOT_REF_RE.exec(ref.trim());
  return matched ? matched[1].toLowerCase() : null;
}

function readCheckpointObject(value: unknown): Record<string, unknown> | null {
  if (value === null || value === undefined) return {};
  if (typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? parsed as Record<string, unknown> : null;
    } catch { return null; }
  }
  return null;
}

export type SelectDirectorRefusalReason =
  | "u2_task_binding_missing"
  | "u2_direction_required"
  | "u2_adoption_rejected"
  | "u2_adoption_superseded"
  | "beats_generation_failed";

export type SelectDirectorPlanOutcome =
  | {
      ok: true;
      beats: Beat[];
      expected: SelectionReadbackExpected;
      u2: {
        direction_receipt_id: string;
        adoption_receipt: U2PlanAdoptionReceipt;
      };
    }
  | {
      ok: false;
      reason: SelectDirectorRefusalReason;
      adoption_receipt?: U2PlanAdoptionReceipt | null;
      direction_receipt_id?: string | null;
    };

/**
 * U2 导演方案采纳（02-02 / I09 / AST-009 / STD-C04）：
 * 1) 当前认识方向（I09）必须有仍有效的 Accept 决定——不由 selected 反推；
 * 2) 先把方案采纳决定作为独立回执持久化（research_tasks.checkpoint + U2 回执/事件）；
 * 3) 之后才运行 H3 生成节拍；H3 失败时两决定仍可读回，不回滚、不吞决定；
 * 4) 生成期间若发生重新选择（采纳回执已被替换），旧版本节拍不得覆盖 selected；
 * 5) selected 只是当前指针，历史决定保留在会计历史中。
 */
export async function selectDirectorPlan(
  planId: string,
  which: "A" | "B",
  auth?: unknown,
  actorUserId?: string,
  sessionToken?: string
): Promise<SelectDirectorPlanOutcome | null> {
  const row = await getDirectorPlan(planId);
  if (!row) return null;
  const actor = canonicalActorId(
    actorUserId ?? (typeof row.owner_user_id === "string" ? row.owner_user_id : null)
  );
  const taskId = researchTaskIdOfRootRef(row.root_task_ref);
  if (!actor || !taskId) return { ok: false, reason: "u2_task_binding_missing" };

  const taskRows = await queryRows(
    `select t.checkpoint
       from public.research_tasks t
      where t.task_id = :'id' and t.owner_user_id = :'owner'
        and ${ownedResearchTaskPredicate()}`,
    { id: taskId, owner: actor }
  );
  if (taskRows.length !== 1) return { ok: false, reason: "u2_task_binding_missing" };
  const rawCheckpoint = readCheckpointObject(taskRows[0].checkpoint);
  if (!rawCheckpoint) return { ok: false, reason: "u2_task_binding_missing" };
  // 证据快照摘要按“当前核验后”的检查点计算（与 getTaskStatus / evidence-accept / U2 路由同源）。
  // 原始存档不含动态 materialRead 与重验材料，直接对它计算会与路由已记录的决定摘要不一致。
  const checkpoint = await currentTaskCheckpoint(rawCheckpoint, sessionToken);

  const direction = readInsightDirectionProjection(checkpoint, taskId);
  if (!direction.can_adopt_direction || !direction.decision) {
    return { ok: false, reason: "u2_direction_required" };
  }

  const plan = which === "A" ? readJsonColumn<DirectorPlan>(row.plan_a, {} as DirectorPlan) : readJsonColumn<DirectorPlan>(row.plan_b, {} as DirectorPlan);
  const facts = readJsonColumn<string[]>(row.facts, []);
  // 同一行、同一快照的 H1 限制随 H2 取舍一起传给 H3（缺限制按空列表如实传递，不猜补）。
  const finding = readJsonColumn<Partial<H1Finding>>(row.finding, {});
  const limitations = Array.isArray(finding.limitations)
    ? finding.limitations.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((item) => item.trim())
    : [];

  // U2 先持久化：方案采纳回执写入 checkpoint / 回执表 / 事件，之后才生成 H3。
  const adoption = await recordU2PlanAdoptionDecision({
    taskId,
    actorUserId: actor,
    plan: {
      plan_id: planId,
      project_id: typeof row.project_id === "string" ? row.project_id : null,
      delegation_id: typeof row.delegation_id === "string" ? row.delegation_id : null,
      root_task_ref: typeof row.root_task_ref === "string" ? row.root_task_ref : null,
      research_snapshot_hash: typeof row.research_snapshot_hash === "string" ? row.research_snapshot_hash : null,
      research_source_refs: row.research_source_refs ?? null,
      facts,
      finding,
      planBody: plan,
      selected: typeof row.selected === "string" ? row.selected : null,
    },
    option: which,
    currentCheckpoint: checkpoint,
  });
  if (!adoption.ok) {
    if (adoption.reason === "u2_direction_required") return { ok: false, reason: "u2_direction_required" };
    if (adoption.reason === "task_not_accessible") return { ok: false, reason: "u2_task_binding_missing" };
    return { ok: false, reason: "u2_adoption_rejected" };
  }

  let generatedBeats: Beat[] | null = null;
  try {
    const beats = await generateBeats(plan, facts, auth, { limitations });
    generatedBeats = beats;
  } catch {
    generatedBeats = null;
  }
  if (!generatedBeats) {
    // H3 失败不等于决定失败：采纳回执已持久化，读回仍可看到两项决定。
    return {
      ok: false,
      reason: "beats_generation_failed",
      adoption_receipt: adoption.receipt,
      direction_receipt_id: direction.decision.receipt_id,
    };
  }

  // 生成期间若被重新选择/快照变化，本次节拍不得覆盖当前指针。
  const afterRows = await queryRows(
    `select t.checkpoint
       from public.research_tasks t
      where t.task_id = :'id' and t.owner_user_id = :'owner'
        and ${ownedResearchTaskPredicate()}`,
    { id: taskId, owner: actor }
  );
  const afterRaw = afterRows.length === 1 ? readCheckpointObject(afterRows[0].checkpoint) : null;
  const afterCheckpoint = afterRaw ? await currentTaskCheckpoint(afterRaw, sessionToken) : null;
  const current = afterCheckpoint
    ? readU2PlanProjection(afterCheckpoint, taskId, { plan_id: planId, selected: which, beats: generatedBeats }).decision
    : null;
  if (!current || !current.current_valid || current.receipt_id !== adoption.receipt.receipt_id
      || current.plan_id !== planId || current.option !== which) {
    return {
      ok: false,
      reason: "u2_adoption_superseded",
      adoption_receipt: adoption.receipt,
      direction_receipt_id: direction.decision.receipt_id,
    };
  }

  await run(
    `update public.director_plans
     set selected = :'which', beats = :'beats'::jsonb, updated_at = now()
     where plan_id = :'id'`,
    { which, beats: JSON.stringify(generatedBeats), id: planId }
  );
  // 预期值来自选择前读取的同一行：研究快照、根任务、项目/委托绑定原样带回，供读回核对。
  const expected: SelectionReadbackExpected = {
    planId, selected: which, beats: generatedBeats,
    researchSnapshotHash: typeof row.research_snapshot_hash === "string" ? row.research_snapshot_hash : null,
    rootTaskRef: row.root_task_ref, projectId: row.project_id, delegationId: row.delegation_id,
  };
  return {
    ok: true,
    beats: generatedBeats,
    expected,
    u2: {
      direction_receipt_id: direction.decision.receipt_id,
      adoption_receipt: adoption.receipt,
    },
  };
}

/** 生成作品四面板（API-X01）：需先选定方案并生成分镜。 */
export async function getWorkPanels(planId: string, auth?: unknown): Promise<WorkPanels | null> {
  const row = await getDirectorPlan(planId);
  if (!row || !row.selected) return null;
  const which = row.selected === "B" ? "B" : "A";
  const plan = readJsonColumn<DirectorPlan>(which === "B" ? row.plan_b : row.plan_a, {} as DirectorPlan);
  const facts = readJsonColumn<string[]>(row.facts, []);
  const beats = readJsonColumn<Beat[]>(row.beats, []);
  if (!beats.length) return null;
  return generateWorkPanels(plan, facts, beats, auth);
}

/** WATCH 展示用真实媒体项。每个值都必须是库内既有真实数据（asset 台账 / 原件存储），
 * 只允许指向本服务自己的只读取图路由，不允许外部 URL 或占位内容。 */
export interface WorkMediaItem {
  asset_id: string;
  kind: string;
  title: string;
  license: string;
  rights_status: "cleared";
  src: string;
  caption?: string;
  provenance?: Record<string, string | number>;
}

const WORK_MEDIA_UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

function assertWorkMedia(media: unknown): asserts media is WorkMediaItem[] {
  if (!Array.isArray(media)) throw new Error("WORK_MEDIA_INVALID");
  for (const item of media) {
    if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error("WORK_MEDIA_INVALID");
    const entry = item as Record<string, unknown>;
    if (typeof entry.asset_id !== "string" || !WORK_MEDIA_UUID.test(entry.asset_id)) throw new Error("WORK_MEDIA_INVALID");
    if (typeof entry.kind !== "string" || !entry.kind.trim()) throw new Error("WORK_MEDIA_INVALID");
    if (typeof entry.title !== "string" || !entry.title.trim()) throw new Error("WORK_MEDIA_INVALID");
    if (typeof entry.license !== "string" || !entry.license.trim()) throw new Error("WORK_MEDIA_INVALID");
    if (entry.rights_status !== "cleared") throw new Error("WORK_MEDIA_INVALID");
    // 只接受本服务只读取图路由，避免把外部/伪造地址写进不可变修订。
    if (entry.src !== `/api/works/media/${entry.asset_id}`) throw new Error("WORK_MEDIA_INVALID");
    if (entry.caption !== undefined && typeof entry.caption !== "string") throw new Error("WORK_MEDIA_INVALID");
    if (entry.provenance !== undefined &&
        (!entry.provenance || typeof entry.provenance !== "object" || Array.isArray(entry.provenance)))
      throw new Error("WORK_MEDIA_INVALID");
  }
}

/** E1-3 WorkRevision：把选定方案 + H3 节拍存为不可变修订（content hash = CAS）。
 * opts.rightsAcknowledged 是 Creator 在保存时的显式确认：本作不含第三方媒体
 * （无第三方媒体时发布资格的必要条件之一；含媒体则须逐件许可，不得靠此声明确认）。
 * opts.media 是逐件已核权利的真实媒体（来自 public.assets + 私有原件）；
 * 一旦含媒体，就不再声明"本作不含第三方媒体"（rights_acknowledged=false）。 */
export async function commitWorkRevision(
  workId: string,
  planId: string,
  expectedRevisionNo?: number,
  opts?: { rightsAcknowledged?: boolean; media?: WorkMediaItem[]; actorUserId?: string }
): Promise<{ revisionId: string; revisionNo: number; contentHash: string; conflict?: boolean } | null> {
  if (opts?.media !== undefined) assertWorkMedia(opts.media);
  // Owning the work is not authority to append a foreign project's plan.
  // Both project identities must be present and equal; legacy unbound rows HOLD.
  const rows = await queryRows(
    `select d.plan_a, d.plan_b, d.beats, d.finding, d.selected,
            d.project_id::text as plan_project_id, d.owner_user_id::text as plan_owner,
            d.delegation_id::text as delegation_id, d.root_task_ref as root_task_ref,
            d.research_snapshot_hash as research_snapshot_hash,
            w.project_id::text as work_project_id, w.owner_user_id::text as work_owner
       from public.director_plans d
       join publication.works w on w.owner_user_id = d.owner_user_id
      where d.plan_id = :'pid' and w.work_id = :'wid'
        and d.project_id is not null and w.project_id is not null
        and d.project_id = w.project_id`,
    { pid: planId, wid: workId }
  );
  const row = rows[0];
  if (!row || (row.selected !== "A" && row.selected !== "B")) return null;
  const actor = opts?.actorUserId;
  if (actor && (String(row.plan_owner ?? "").toLowerCase() !== actor.toLowerCase()
    || String(row.work_owner ?? "").toLowerCase() !== actor.toLowerCase())) return null;
  const which: "A" | "B" = row.selected;
  const plan = readJsonColumn<DirectorPlan>(which === "B" ? row.plan_b : row.plan_a, {} as DirectorPlan);
  const beats = readJsonColumn<Beat[]>(row.beats, []);
  const finding = readJsonColumn<Partial<H1Finding>>(row.finding, {});
  if (!plan || !Array.isArray(beats) || !beats.length) return null;

  // Bind the exact source plan and selected side to the immutable work revision.
  // An unchanged retry must not create a second revision.
  const content = {
    director_source: {
      plan_id: planId, selected: which,
      project_id: row.plan_project_id ? String(row.plan_project_id) : null,
      delegation_id: row.delegation_id ? String(row.delegation_id) : null,
      root_task_ref: row.root_task_ref ?? null,
      research_snapshot_hash: row.research_snapshot_hash ?? null,
    },
    h1Finding: finding,
    motif: finding.motifCodes ?? [],
    historicalQuestion: finding.historicalQuestion ?? "",
    understandingDelta: finding.understandingDelta ?? "",
    plan: { angle: plan.angle ?? "", points: plan.points ?? [], cover: plan.cover ?? "", directorDecisions: plan.directorDecisions ?? [] },
    beats,
    ...(opts?.media !== undefined
      ? (opts.media.length
          ? { media: opts.media, rights_acknowledged: false }
          : { media: [] as unknown[], rights_acknowledged: true })
      : opts?.rightsAcknowledged ? { media: [] as unknown[], rights_acknowledged: true } : {}),
  };
  const contentHash = crypto.createHash("sha256").update(JSON.stringify(content)).digest("hex");
  const latest = await queryRows(
    `select revision_id::text as revision_id, revision_no, content
       from publication.work_revisions where work_id = :'wid'
      order by revision_no desc limit 1`,
    { wid: workId }
  );
  const currentNo = latest.length ? Number(latest[0].revision_no) : 0;
  const sameRevision = (r: Record<string, unknown> | undefined) => {
    if (!r) return false;
    try {
      const c = readJsonColumn<Record<string, unknown>>(r.content, {});
      return c.content_hash === contentHash &&
        (c.director_source as {plan_id?: string; selected?: string} | undefined)?.plan_id === planId &&
        (c.director_source as {plan_id?: string; selected?: string} | undefined)?.selected === which;
    } catch { return false; }
  };
  const conflict = (no: number) => ({ revisionId: "", revisionNo: no, contentHash, conflict: true as const });
  // A lost HTTP acknowledgement must be safe to retry with the *original*
  // expected head: the exact same saved source/content is an acknowledged
  // idempotent result. A genuinely different saved revision still conflicts.
  if (sameRevision(latest[0])) {
    return { revisionId: String(latest[0].revision_id), revisionNo: currentNo, contentHash };
  }
  if (expectedRevisionNo !== undefined && expectedRevisionNo !== currentNo) return conflict(currentNo);

  const revisionId = await queryValue("select gen_random_uuid()::text");
  // The one INSERT is the arbiter: a concurrent editor, foreign plan, or
  // changed selected plan/beat snapshot cannot win by racing a prior read.
  const saved = await queryRows(
    `insert into publication.work_revisions
       (revision_id, work_id, revision_no, title, description, content, status)
     select :'rid', :'wid', :'no', :'title', :'desc', :'content'::jsonb, 'draft'
      where (select coalesce(max(revision_no),0) from publication.work_revisions where work_id=:'wid')=:'expected'
        and exists (
          select 1 from public.director_plans d
          join publication.works w on w.owner_user_id=d.owner_user_id
          where d.plan_id=:'pid' and w.work_id=:'wid' and d.selected=:'which'
            and d.project_id is not null and w.project_id is not null
            and d.project_id=w.project_id
            and (:'actor'::text is null or lower(w.owner_user_id::text)=lower(:'actor'::text))
            and d.beats=:'beats'::jsonb and d.finding=:'finding'::jsonb
            and (case when d.selected='B' then d.plan_b else d.plan_a end)=:'plan'::jsonb
        )
     on conflict (work_id,revision_no) do nothing
     returning revision_id::text as revision_id`,
    {
      rid: revisionId!, wid: workId, no: currentNo + 1, expected: currentNo,
      title: (plan.angle ?? "").slice(0, 80) || "未命名作品",
      desc: finding.understandingDelta ?? "", content: JSON.stringify({ ...content, content_hash: contentHash }),
      pid: planId, which, beats: JSON.stringify(beats), finding: JSON.stringify(finding), plan: JSON.stringify(plan),
      actor: opts?.actorUserId ?? null,
    }
  );
  if (saved.length === 1 && saved[0].revision_id) {
    return { revisionId: String(saved[0].revision_id), revisionNo: currentNo + 1, contentHash };
  }
  // Distinguish a byte-identical retry from a real concurrent edit. Do not
  // report success for an unacknowledged INSERT.
  const observed = await queryRows(
    `select revision_id::text as revision_id, revision_no, content
       from publication.work_revisions where work_id=:'wid'
      order by revision_no desc limit 1`,
    { wid: workId }
  );
  if (sameRevision(observed[0])) {
    return { revisionId: String(observed[0].revision_id), revisionNo: Number(observed[0].revision_no), contentHash };
  }
  return conflict(observed.length ? Number(observed[0].revision_no) : currentNo);
}

/** 媒体候选：从资产台账返回已登记素材的只读候选卡；逐项标注精确登记 ID、用途声明与 HOLD 原因。
 *  登记文本（license/author/intended_use）不等于逐动作权利授权；正式选择入口保持 503/HOLD 直到
 *  精确 WorkRevision + Beat + 媒资修订 + 当前权利绑定具备。缺的槽位如实说明，不伪造。 */
export async function selectMediaCandidates(): Promise<{
  assets: Array<{
    assetId: string;
    title: string;
    license: string;
    author: string;
    intendedUse: string;
    kind: string;
    status: string;
    state: "REGISTERED_CANDIDATE";
    selectionState: "HOLD";
    rightsStatus: "HOLD";
    holdReason: "exact_revision_and_rights_binding_required";
    declaredTextOnly: true;
    revisionId: null;
    bindingState: "MISSING_REVISION_AND_RIGHTS";
  }>;
  note: string;
}> {
  const rows = await queryRows(
    "select asset_id::text as asset_id, title, license, author, intended_use, kind, status from public.assets where status = 'verified' order by created_at asc limit 12"
  );
  return {
    assets: rows.map((r) => ({
      assetId: typeof r.asset_id === "string" ? r.asset_id : "",
      title: String(r.title ?? ""),
      license: String(r.license ?? ""),
      author: String(r.author ?? ""),
      intendedUse: String(r.intended_use ?? ""),
      kind: String(r.kind ?? ""),
      status: String(r.status ?? ""),
      state: "REGISTERED_CANDIDATE" as const,
      selectionState: "HOLD" as const,
      rightsStatus: "HOLD" as const,
      holdReason: "exact_revision_and_rights_binding_required" as const,
      declaredTextOnly: true as const,
      revisionId: null,
      bindingState: "MISSING_REVISION_AND_RIGHTS" as const,
    })),
    note: "仅返回已登记资产（登记文本不得当作逐动作权利授权）；正式媒体选择仍返回 503/HOLD，需当前权利与精确 WorkRevision/Beat/媒资修订绑定。",
  };
}

/** The unique (work_id, revision_no) constraint arbitrates concurrent edits.
 * A preliminary read is not CAS: only an acknowledged INSERT may report success. */
async function appendEditedRevision(
  workId: string,
  currentNo: number,
  latest: Record<string, unknown>,
  content: Record<string, unknown>
): Promise<{ revisionId: string; revisionNo: number; conflict: boolean }> {
  const contentHash = crypto.createHash("sha256").update(JSON.stringify(content)).digest("hex");
  const saved = await queryRows(
    `insert into publication.work_revisions (work_id, revision_no, title, description, content, status)
     select :'wid', :'no', :'title', :'desc', :'content'::jsonb, 'draft'
     where (select coalesce(max(revision_no),0) from publication.work_revisions where work_id=:'wid')=:'expected'
     on conflict (work_id,revision_no) do nothing
     returning revision_id::text as revision_id`,
    { wid: workId, no: currentNo + 1, expected: currentNo,
      title: String(latest.title ?? "未命名作品"), desc: String(latest.description ?? ""),
      content: JSON.stringify({ ...content, content_hash: contentHash }) }
  );
  if (saved.length === 1 && saved[0].revision_id) {
    return { revisionId: String(saved[0].revision_id), revisionNo: currentNo + 1, conflict: false };
  }
  const observed = Number(await queryValue(
    "select coalesce(max(revision_no),0) from publication.work_revisions where work_id=:'wid'", { wid: workId }
  ));
  return { revisionId: "", revisionNo: Math.max(currentNo, observed), conflict: true };
}

/** 局部改稿：CAS 校验 expected_revision_no，改动即新不可变修订；版本冲突如实返回。
 * STC-06 Batch-08：给出 actorUserId 时逐请求绑定「作品 Owner + 同 Owner ACTIVE 项目」，
 * 绑定失败返回 forbidden 且不读取/不写入任何修订（旧 operator 跨 Owner 旁路已收紧）。 */
export async function reviseBeat(
  workId: string,
  expectedRevisionNo: number,
  beatDiff: Array<{ index: number; patch: Partial<Beat> }>,
  actorUserId?: string
): Promise<{ revisionId: string; revisionNo: number; conflict: boolean; forbidden?: boolean } | null> {
  let boundWorkId = workId;
  if (actorUserId !== undefined) {
    const binding = await verifyStudioWorkActor(workId, actorUserId);
    if (!binding.ok) return { revisionId: "", revisionNo: 0, conflict: false, forbidden: true };
    boundWorkId = binding.workId;
  }
  const latest = await queryRows(
    "select revision_id::text as rid, revision_no, title, description, content from publication.work_revisions where work_id = :'id' order by revision_no desc limit 1",
    { id: boundWorkId }
  );
  if (!latest.length) return null;
  const curNo = Number(latest[0].revision_no);
  if (curNo !== expectedRevisionNo) return { revisionId: "", revisionNo: curNo, conflict: true };

  const content = readJsonColumn<{ beats?: Beat[]; [k: string]: unknown }>(latest[0].content, {});
  const beats = [...(content.beats ?? [])];
  if (!Array.isArray(beatDiff) || !beatDiff.length || new Set(beatDiff.map(d => d?.index)).size !== beatDiff.length)
    throw new Error("invalid_beat_diff");
  for (const d of beatDiff) {
    if (!d || !Number.isSafeInteger(d.index) || d.index < 0 || d.index >= beats.length
      || !d.patch || typeof d.patch !== "object" || Array.isArray(d.patch)
      || !Object.keys(d.patch).length || Object.keys(d.patch).some(key =>
        !["title", "narration", "visual", "directorTimecodeMs"].includes(key))) throw new Error("invalid_beat_diff");
    for (const [key, value] of Object.entries(d.patch)) {
      if (key === "directorTimecodeMs" ? !Number.isSafeInteger(value) || Number(value) < 0
        : typeof value !== "string" || !value.trim()) throw new Error("invalid_beat_diff");
    }
    beats[d.index] = { ...beats[d.index], ...d.patch };
  }
  if (beatDiff.some(d => Object.hasOwn(d.patch, "directorTimecodeMs")) && beats.some((beat, i) =>
    !Number.isSafeInteger(beat.directorTimecodeMs) || beat.directorTimecodeMs < 0
    || (i > 0 && beat.directorTimecodeMs <= beats[i - 1].directorTimecodeMs))) throw new Error("invalid_beat_diff");
  // A saved private edit is not an automatic H1 historical review.
  const newContent = { ...content, beats };
  return appendEditedRevision(boundWorkId, curNo, latest[0], newContent);
}

/** 分镜重排：按 order（新顺序对应的原始下标全排列）重排 beats，生成新修订（CAS）。
 * REV-G1-01-01：逐请求绑定可信主体=作品 Owner、同 Owner 的 ACTIVE 项目与精确修订；
 * 绑定失败返回 forbidden 且不读取/不写入任何修订。 */
export async function reorderBeats(
  workId: string,
  expectedRevisionNo: number,
  order: number[],
  actorUserId: string
): Promise<{ revisionId: string; revisionNo: number; conflict: boolean; forbidden?: boolean; invalidOrder?: boolean } | null> {
  const binding = await verifyStudioWorkActor(workId, actorUserId);
  if (!binding.ok) return { revisionId: "", revisionNo: 0, conflict: false, forbidden: true };
  const latest = await queryRows(
    "select revision_id::text as rid, revision_no, title, description, content from publication.work_revisions where work_id = :'id' order by revision_no desc limit 1",
    { id: binding.workId }
  );
  if (!latest.length) return null;
  const curNo = Number(latest[0].revision_no);
  if (curNo !== expectedRevisionNo) return { revisionId: "", revisionNo: curNo, conflict: true };

  const content = readJsonColumn<{ beats?: Beat[]; [k: string]: unknown }>(latest[0].content, {});
  const beats = content.beats ?? [];
  const valid =
    Array.isArray(order) &&
    order.length === beats.length &&
    order.every((n) => Number.isInteger(n) && n >= 0 && n < beats.length) &&
    new Set(order).size === order.length;
  if (!valid) return { revisionId: "", revisionNo: curNo, conflict: false, invalidOrder: true };

  const newContent = { ...content, beats: order.map((i) => beats[i]) };
  return appendEditedRevision(binding.workId, curNo, latest[0], newContent);
}
