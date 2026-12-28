// STC-06 Batch-07 / 02-02：I09 认识方向与导演方案采纳两项独立决定（先持久化再生成 H3），
// 以及认识阶段 I01—I08、I10 只读投影（缺证 UNKNOWN、不升格候选为事实、不放宽 Claim 读取）。
// 隔离测试：不连接生产、不调用 Provider。
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  queryRows: vi.fn(),
  queryValue: vi.fn(),
  run: vi.fn(),
  writeReceipt: vi.fn(async () => {}),
  generateBeats: vi.fn(),
  guardRoute: vi.fn(),
  getSession: vi.fn(),
  signDatabaseSessionToken: vi.fn(),
  getTaskStatus: vi.fn(),
  readStudioRecognition: vi.fn(),
  currentTaskCheckpoint: vi.fn(),
}));

vi.mock("../../packages/data-access/src/index.mjs", () => ({
  queryRows: m.queryRows,
  queryValue: m.queryValue,
  run: m.run,
  getNodePgPool: vi.fn(() => ({})),
  createPrivateTextReadingRepository: vi.fn(),
  createPrivateOriginalRepository: vi.fn(),
  createStudioAssetRepository: vi.fn(),
}));
vi.mock("../../apps/web/lib/studio/tool-ledger", () => ({ writeReceipt: m.writeReceipt }));
vi.mock("../../apps/web/lib/studio-creation", () => ({
  generateBeats: m.generateBeats,
  generateDirectorPlans: vi.fn(),
  generateDirectorPlansFromFacts: vi.fn(),
  generateWorkPanels: vi.fn(),
}));
vi.mock("../../apps/web/lib/guard", () => ({ guardRoute: m.guardRoute }));
vi.mock("../../apps/web/lib/session", () => ({ getSession: m.getSession }));
vi.mock("../../apps/web/lib/auth", () => ({ signDatabaseSessionToken: m.signDatabaseSessionToken }));
vi.mock("../../apps/web/lib/studio-research", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../apps/web/lib/studio-research")>();
  return { ...actual, getTaskStatus: m.getTaskStatus };
});
vi.mock("../../apps/web/lib/studio-recognition", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../apps/web/lib/studio-recognition")>();
  return { ...actual, readStudioRecognition: m.readStudioRecognition };
});
vi.mock("../../apps/web/lib/studio-task-material-read", () => ({
  currentTaskCheckpoint: (cp: unknown, token?: unknown) => m.currentTaskCheckpoint(cp, token),
}));

import {
  computeEvidenceSnapshotDigest,
  readEvidenceAcceptProjection,
} from "../../apps/web/lib/studio-evidence-accept";
import {
  computePlanOptionDigest,
  readInsightDirectionProjection,
  readU2PlanProjection,
  recordInsightDirectionDecision,
  recordU2PlanAdoptionDecision,
} from "../../apps/web/lib/studio-u2-decision";
import { selectDirectorPlan, verifySelectionReadback } from "../../apps/web/lib/studio-director";
import { buildRecognitionProjection } from "../../apps/web/lib/studio-recognition";
import { GET as getInsightDirection, POST as postInsightDirection } from "../../apps/web/app/api/studio/research-tasks/[id]/insight-direction/route";
import { GET as getRecognition } from "../../apps/web/app/api/studio/research-tasks/[id]/recognition/route";
import { POST as selectPlanRoute } from "../../apps/web/app/api/studio/director-plans/[id]/select/route";

const TASK = "9ab37577-1789-4e5a-9d5a-9e629cffdbf7";
const OWNER = "11111111-1111-4111-8111-111111111111";
const PEER = "22222222-2222-4222-8222-222222222222";
const PROJECT = "33333333-3333-4333-8333-333333333333";
const PLAN = "123e4567-e89b-42d3-a456-426614174002";
const SNAPSHOT = "a".repeat(64);
const KEY_A = "55555555-5555-4555-8555-000000000001";
const KEY_B = "55555555-5555-4555-8555-000000000002";
const KEY_C = "55555555-5555-4555-8555-000000000003";

function baseCheckpoint(): Record<string, unknown> {
  const studio = { project_id: PROJECT, root_task_id: TASK };
  const base: Record<string, unknown> = {
    studio,
    decision: { verdict: "answer", mohenLine: "证据边界说明", materials: [{ id: "m1" }] },
    materialRead: { state: "CURRENT" },
  };
  const digest = computeEvidenceSnapshotDigest(base, TASK);
  return {
    ...base,
    u1DecisionHistory: [{
      schema: "mohen.studio-u1-evidence-accept.v1", receipt_id: "u1-receipt-1", task_id: TASK,
      owner_user_id: OWNER, actor_user_id: OWNER, decision: "Accept", snapshot_digest: digest,
      idempotency_key: KEY_A, checkpoint_version: 1,
    }],
  };
}

let checkpoint: Record<string, unknown>;
let planRow: Record<string, unknown> | null;

function resetDb() {
  checkpoint = baseCheckpoint();
  planRow = null;
  m.queryRows.mockImplementation(async (sql: string, params: Record<string, unknown> = {}) => {
    if (sql.includes("from public.director_plans")) {
      if (planRow && (!params.id || planRow.plan_id === params.id)) return [{ ...planRow }];
      return [];
    }
    if (sql.includes("select t.status, t.checkpoint")) {
      if (params.owner !== OWNER || params.id !== TASK) return [];
      return [{ status: "done", checkpoint }];
    }
    if (sql.includes("select t.checkpoint")) {
      if (params.owner !== OWNER || params.id !== TASK) return [];
      return [{ checkpoint }];
    }
    if (sql.includes("update public.research_tasks")) {
      if (params.owner !== OWNER || params.id !== TASK) return [];
      if (JSON.stringify(checkpoint) !== params.expected) return [];
      checkpoint = JSON.parse(String(params.next));
      return [{ task_id: TASK }];
    }
    if (sql.includes("update public.director_plans")) {
      if (!planRow || planRow.plan_id !== params.id) return [];
      planRow = { ...planRow, selected: params.which, beats: params.beats };
      return [];
    }
    return [];
  });
  m.run.mockImplementation(async (sql: string, params: Record<string, unknown> = {}) => {
    if (sql.includes("update public.director_plans")) {
      if (planRow && planRow.plan_id === params.id) {
        planRow = { ...planRow, selected: params.which, beats: params.beats };
      }
    }
    return undefined;
  });
}

const digestNow = () => computeEvidenceSnapshotDigest(checkpoint, TASK);

const directionInput = (over: Record<string, unknown> = {}) => ({
  decision: "Accept",
  expected_checkpoint_version: 0,
  snapshot_digest: digestNow(),
  idempotency_key: KEY_B,
  project_id: PROJECT,
  root_task_id: TASK,
  ...over,
});

async function adoptDirection(over: Record<string, unknown> = {}) {
  const res = await recordInsightDirectionDecision(TASK, OWNER, directionInput(over), checkpoint);
  expect(res.ok).toBe(true);
  return res;
}

function makePlanRow(over: Record<string, unknown> = {}) {
  const planA = { angle: "方案甲", points: ["先看材料"], cover: "原件", directorDecisions: ["保留边界"] };
  const planB = { angle: "方案乙", points: ["先看关系"], cover: "地图", directorDecisions: ["并列解释"] };
  const facts = ["有来源的陈述"];
  const finding = {
    motifCodes: ["M1", "M5"], historicalQuestion: "怎样理解这里？", understandingDelta: "读清变化",
    supportScope: "现有记录", limitations: ["仅限已核材料"],
  };
  return {
    plan_id: PLAN, project_id: PROJECT, delegation_id: "123e4567-e89b-42d3-a456-426614174011",
    root_task_ref: `studio-research:${TASK}`, research_snapshot_hash: SNAPSHOT,
    research_source_refs: ["source-1"], owner_user_id: OWNER,
    brief: "讲一段历史", topic: "jinze",
    plan_a: JSON.stringify(planA), plan_b: JSON.stringify(planB),
    facts: JSON.stringify(facts), finding: JSON.stringify(finding),
    source_ids: JSON.stringify(["source-1"]), selected: null, beats: null, created_at: "2026-12-28T00:00:00Z",
    ...over,
  };
}

const beatsOk = [{ title: "第一章", narration: "有来源的陈述", visual: "原件", directorTimecodeMs: 0, provenanceRefs: ["m1"] }];

beforeEach(() => {
  vi.resetAllMocks();
  m.writeReceipt.mockResolvedValue(undefined);
  m.run.mockResolvedValue(undefined);
  m.guardRoute.mockResolvedValue(null);
  m.signDatabaseSessionToken.mockReturnValue("signed-token");
  m.getSession.mockResolvedValue({ uid: OWNER, r: ["owner"] });
  m.currentTaskCheckpoint.mockImplementation(async (cp: Record<string, unknown>) => cp);
  resetDb();
});

describe("02-02 / I09：U2 认识方向决定（独立回执）", () => {
  it("Accept 持久化为 U2 回执与事件，并可按同快照读回有效方向", async () => {
    const res = await recordInsightDirectionDecision(TASK, OWNER, directionInput(), checkpoint);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.replayed).toBe(false);
    expect(res.receipt.u2_outcome).toBe("U2_DIRECTION_ADOPTED");
    expect(res.receipt.snapshot_digest).toBe(digestNow());
    expect(res.receipt.u1_receipt_id).toBe("u1-receipt-1");
    expect(m.writeReceipt).toHaveBeenCalledTimes(1);
    expect(m.writeReceipt.mock.calls[0][0]).toMatchObject({ kind: "checkpoint", stage: "U2", status: "settled" });
    expect(m.run).toHaveBeenCalledTimes(1);
    expect(String(m.run.mock.calls[0][0])).toContain("research_events");
    expect(JSON.parse(String(m.run.mock.calls[0][1].payload)).u2_outcome).toBe("U2_DIRECTION_ADOPTED");
    const projection = readInsightDirectionProjection(checkpoint, TASK);
    expect(projection.can_adopt_direction).toBe(true);
    expect(projection.decision?.receipt_id).toBe(res.receipt.receipt_id);
    expect(projection.history).toHaveLength(1);
  });

  it("Reject/Defer/Continue 分别落回执且不形成有效方向（退研究 U2_RETURNED）", async () => {
    const expected: Record<string, string> = {
      Reject: "U2_RETURNED", Defer: "U2_DEFERRED", Continue: "U2_CONTINUED",
    };
    for (const [decision, outcome] of Object.entries(expected)) {
      resetDb();
      const res = await adoptDirection({ decision });
      expect(res.ok && res.receipt.decision).toBe(decision);
      expect(res.ok && res.receipt.u2_outcome).toBe(outcome);
      expect(readInsightDirectionProjection(checkpoint, TASK).can_adopt_direction).toBe(false);
    }
  });

  it("同幂等键同摘要同决定回放原回执且零新写入；异决定复用键拒绝", async () => {
    await adoptDirection();
    const updatesBefore = m.queryRows.mock.calls.filter(([sql]) => String(sql).includes("update public.research_tasks")).length;
    const replay = await recordInsightDirectionDecision(TASK, OWNER, directionInput({ expected_checkpoint_version: 1 }), checkpoint);
    expect(replay.ok && replay.replayed).toBe(true);
    expect(m.queryRows.mock.calls.filter(([sql]) => String(sql).includes("update public.research_tasks")).length).toBe(updatesBefore);
    const reused = await recordInsightDirectionDecision(TASK, OWNER, directionInput({
      decision: "Reject", expected_checkpoint_version: 1,
    }), checkpoint);
    expect(reused).toEqual({ ok: false, reason: "idempotency_key_reused" });
    expect(m.run).toHaveBeenCalledTimes(1);
  });

  it("缺 U1 有效 Accept、材料待核验、异快照、旧版本、非法决定、异主均失败关闭且零写入", async () => {
    const digest = digestNow();
    const input = directionInput();
    expect(await recordInsightDirectionDecision(TASK, OWNER, { ...input, decision: "Approve" }, checkpoint))
      .toEqual({ ok: false, reason: "invalid_decision" });
    expect(await recordInsightDirectionDecision(TASK, OWNER, { ...input, snapshot_digest: "stale" }, checkpoint))
      .toEqual({ ok: false, reason: "snapshot_digest_mismatch" });
    expect(await recordInsightDirectionDecision(TASK, OWNER, { ...input, expected_checkpoint_version: 4 }, checkpoint))
      .toEqual({ ok: false, reason: "checkpoint_version_conflict" });
    expect(await recordInsightDirectionDecision(TASK, OWNER, { ...input, project_id: PEER }, checkpoint))
      .toEqual({ ok: false, reason: "task_not_accessible" });
    expect(await recordInsightDirectionDecision(TASK, PEER, { ...input, snapshot_digest: digest }, checkpoint))
      .toEqual({ ok: false, reason: "task_not_accessible" });

    const holdCheckpoint = { ...checkpoint, materialRead: { state: "HOLD" } };
    checkpoint = holdCheckpoint;
    expect(await recordInsightDirectionDecision(TASK, OWNER, {
      ...input, snapshot_digest: computeEvidenceSnapshotDigest(holdCheckpoint, TASK),
    }, holdCheckpoint)).toEqual({ ok: false, reason: "material_basis_required" });

    const noAccept = { ...baseCheckpoint(), u1DecisionHistory: [] };
    checkpoint = noAccept;
    const noAcceptRes = await recordInsightDirectionDecision(TASK, OWNER, {
      ...input, snapshot_digest: computeEvidenceSnapshotDigest(noAccept, TASK),
    }, noAccept);
    expect(noAcceptRes).toEqual({ ok: false, reason: "u1_evidence_accept_required" });
    expect(m.run).not.toHaveBeenCalled();
    expect(m.writeReceipt).not.toHaveBeenCalled();
  });

  it("快照变化（补料/换版）或 U1 改为非 Accept 后，旧方向只保留历史且不再有效", async () => {
    await adoptDirection();
    expect(readInsightDirectionProjection(checkpoint, TASK).decision?.current_valid).toBe(true);

    const changed = { ...checkpoint, supplements: [{ supplement_id: "s1", asset_id: "a1", revision_id: "r2", content_hash: "h2" }] };
    const projection = readInsightDirectionProjection(changed, TASK);
    expect(projection.decision?.current_valid).toBe(false);
    expect(projection.can_adopt_direction).toBe(false);
    expect(projection.history).toHaveLength(1);

    const u1Reject = baseCheckpoint();
    const u1Digest = computeEvidenceSnapshotDigest(u1Reject, TASK);
    u1Reject.u1DecisionHistory = [{
      ...(u1Reject.u1DecisionHistory as Array<Record<string, unknown>>)[0],
      decision: "Reject", snapshot_digest: u1Digest,
    }];
    u1Reject.insightDirectionHistory = [...(checkpoint.insightDirectionHistory as unknown[])];
    expect(readInsightDirectionProjection(u1Reject, TASK).can_adopt_direction).toBe(false);
  });
});

describe("02-02 / AST-009 / STD-C04：U2 导演方案采纳决定（先持久化后生成节拍）", () => {
  function adoptionInput(over: Record<string, unknown> = {}) {
    const planA = { angle: "方案甲", points: ["先看材料"], cover: "原件", directorDecisions: ["保留边界"] };
    return {
      taskId: TASK,
      actorUserId: OWNER,
      plan: {
        plan_id: PLAN, project_id: PROJECT, delegation_id: "d", root_task_ref: `studio-research:${TASK}`,
        research_snapshot_hash: SNAPSHOT, research_source_refs: ["source-1"],
        facts: ["有来源的陈述"], finding: { motifCodes: ["M1"] }, planBody: planA, selected: null,
      },
      option: "A" as const,
      currentCheckpoint: checkpoint,
      ...over,
    };
  }

  it("未采纳有效认识方向时拒绝采纳方案（u2_direction_required）且零写入", async () => {
    const res = await recordU2PlanAdoptionDecision(adoptionInput());
    expect(res).toEqual({ ok: false, reason: "u2_direction_required" });
    expect(m.writeReceipt).not.toHaveBeenCalled();
    expect(m.run).not.toHaveBeenCalled();
  });

  it("方向已采纳：采纳回执含精确 plan/option/digest/方向回执绑定并可回放", async () => {
    await adoptDirection();
    const first = await recordU2PlanAdoptionDecision(adoptionInput());
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.replayed).toBe(false);
    expect(first.receipt.action).toBe("ADOPT_PLAN");
    expect(first.receipt.previous_option).toBeNull();
    expect(first.receipt.plan_id).toBe(PLAN);
    expect(first.receipt.option).toBe("A");
    expect(first.receipt.research_snapshot_hash).toBe(SNAPSHOT);
    expect(first.receipt.plan_digest).toMatch(/^[a-f0-9]{64}$/);
    expect(first.receipt.direction_receipt_id).toBe(
      readInsightDirectionProjection(checkpoint, TASK).decision?.receipt_id
    );
    const callsBefore = m.writeReceipt.mock.calls.length;
    const replay = await recordU2PlanAdoptionDecision(adoptionInput());
    expect(replay.ok && replay.replayed).toBe(true);
    expect(m.writeReceipt).toHaveBeenCalledTimes(callsBefore);
    expect(JSON.parse(String(m.run.mock.calls[1][1].payload)).plan_digest).toBe(first.receipt.plan_digest);
  });

  it("重新选择 B 生成 RESELECT_PLAN 新回执，保留历史且 previous_option 精确为 A", async () => {
    await adoptDirection();
    const first = await recordU2PlanAdoptionDecision(adoptionInput());
    expect(first.ok).toBe(true);
    const planB = { angle: "方案乙", points: ["先看关系"], cover: "地图", directorDecisions: ["并列解释"] };
    const input = adoptionInput({ option: "B" as const });
    input.plan = { ...input.plan, planBody: planB, selected: "A" };
    const second = await recordU2PlanAdoptionDecision(input);
    expect(second.ok).toBe(true);
    if (!first.ok || !second.ok) return;
    expect(second.receipt.action).toBe("RESELECT_PLAN");
    expect(second.receipt.previous_option).toBe("A");
    expect(second.receipt.option).toBe("B");
    expect(second.receipt.receipt_id).not.toBe(first.receipt.receipt_id);
    const projection = readU2PlanProjection(checkpoint, TASK, { plan_id: PLAN, selected: "B", beats: [] });
    expect(projection.history).toHaveLength(2);
    expect(projection.decision?.option).toBe("B");
    expect(projection.history[0].option).toBe("A");
    expect(projection.beats_state).toBe("NOT_GENERATED");
  });

  it("方案摘要对选项/正文/快照敏感（等长异内容不同摘要）", () => {
    const base = { plan_id: PLAN, option: "A" as const, planBody: { angle: "甲" }, facts: ["f1"], finding: {}, research_snapshot_hash: SNAPSHOT, research_source_refs: ["s1"] };
    const d1 = computePlanOptionDigest(base);
    expect(computePlanOptionDigest({ ...base, option: "B" })).not.toBe(d1);
    expect(computePlanOptionDigest({ ...base, planBody: { angle: "乙" } })).not.toBe(d1);
    expect(computePlanOptionDigest({ ...base, research_snapshot_hash: "b".repeat(64) })).not.toBe(d1);
  });
});

describe("02-02：selectDirectorPlan 先持久化两决定再生成节拍、失败不回滚", () => {
  beforeEach(() => {
    m.generateBeats.mockResolvedValue(beatsOk);
  });

  it("未确认认识方向 → 拒绝且不调用 H3、不改方案与任务", async () => {
    planRow = makePlanRow();
    const result = await selectDirectorPlan(PLAN, "A");
    expect(result).toEqual({ ok: false, reason: "u2_direction_required" });
    expect(m.generateBeats).not.toHaveBeenCalled();
    expect(planRow.selected).toBeNull();
    expect(m.writeReceipt).not.toHaveBeenCalled();
    expect(m.run).not.toHaveBeenCalled();
  });

  it("拒绝/退研究方向同样不生成节拍", async () => {
    await adoptDirection({ decision: "Reject" });
    planRow = makePlanRow();
    const result = await selectDirectorPlan(PLAN, "A");
    expect(result).toEqual({ ok: false, reason: "u2_direction_required" });
    expect(m.generateBeats).not.toHaveBeenCalled();
    expect(planRow.selected).toBeNull();
  });

  it("H3 故意失败：采纳回执已先行持久化，两项决定仍可读回，且选中指针不变", async () => {
    await adoptDirection();
    planRow = makePlanRow();
    m.generateBeats.mockResolvedValue(null);
    const result = await selectDirectorPlan(PLAN, "A");
    expect(result?.ok).toBe(false);
    if (!result || result.ok !== false) return;
    expect(result.reason).toBe("beats_generation_failed");
    expect(result.adoption_receipt?.plan_id).toBe(PLAN);
    expect(result.direction_receipt_id).toBe(readInsightDirectionProjection(checkpoint, TASK).decision?.receipt_id);
    expect(planRow.selected).toBeNull();
    expect(planRow.beats).toBeNull();
    // 刷新读回两决定
    const direction = readInsightDirectionProjection(checkpoint, TASK);
    const adoption = readU2PlanProjection(checkpoint, TASK, { plan_id: PLAN, selected: planRow.selected, beats: planRow.beats });
    expect(direction.decision?.current_valid).toBe(true);
    expect(direction.decision?.decision).toBe("Accept");
    expect(adoption.decision?.receipt_id).toBe(result.adoption_receipt?.receipt_id);
    expect(adoption.decision?.current_valid).toBe(true);
    expect(adoption.beats_state).toBe("NOT_GENERATED");
    expect(m.writeReceipt).toHaveBeenCalledWith(expect.objectContaining({ stage: "U2" }));
    // run = 1 条认识方向事件 + 1 条方案采纳事件；H3 失败不产生额外写入
    expect(m.run).toHaveBeenCalledTimes(2);
    expect(String(m.run.mock.calls[1][1].event)).toBe("u2_plan_adopted");
  });

  it("H3 成功：先有采纳回执再写 selected/beats，读回一致", async () => {
    await adoptDirection();
    planRow = makePlanRow();
    const result = await selectDirectorPlan(PLAN, "A");
    expect(result?.ok).toBe(true);
    if (!result || result.ok !== true) return;
    expect(result.beats).toEqual(beatsOk);
    expect(result.u2.adoption_receipt.option).toBe("A");
    expect(planRow.selected).toBe("A");
    expect(JSON.parse(String(planRow.beats))).toEqual(beatsOk);
    expect(readU2PlanProjection(checkpoint, TASK, { plan_id: PLAN, selected: planRow.selected, beats: planRow.beats }).beats_state).toBe("GENERATED");
    expect(verifySelectionReadback(result.expected, {
      ...planRow, beats: JSON.parse(String(planRow.beats)),
    })).toEqual({ ok: true, snapshotHash: SNAPSHOT });
  });

  it("H3 期间被重新选择：旧版本节拍不得覆盖当前指针", async () => {
    await adoptDirection();
    planRow = makePlanRow();
    m.generateBeats.mockImplementation(async () => {
      // 模拟并发重新选择：新的采纳回执替换当前指针
      const history = checkpoint.u2PlanDecisionHistory as Array<Record<string, unknown>>;
      checkpoint.u2PlanDecisionHistory = [...history, { ...history[history.length - 1], receipt_id: "other-receipt", option: "B" }];
      return beatsOk;
    });
    const result = await selectDirectorPlan(PLAN, "A");
    expect(result).toEqual(expect.objectContaining({ ok: false, reason: "u2_adoption_superseded" }));
    expect(planRow.selected).toBeNull();
    expect(planRow.beats).toBeNull();
  });

  it("原始检查点缺少动态 materialRead：先按当前核验重算摘要再判断方向，会话令牌透传", async () => {
    await adoptDirection();
    const verifiedDigest = digestNow();
    const rawStored = { ...checkpoint };
    delete rawStored.materialRead;
    checkpoint = rawStored;
    planRow = makePlanRow();
    // 生产路径：路由传入签发的数据库会话令牌，currentTaskCheckpoint 重验后补回 materialRead。
    m.currentTaskCheckpoint.mockImplementation(async (cp: Record<string, unknown>) => ({
      ...cp, materialRead: { state: "CURRENT" },
    }));
    const result = await selectDirectorPlan(PLAN, "A", undefined, OWNER, "db-session-token");
    expect(m.currentTaskCheckpoint).toHaveBeenCalledWith(rawStored, "db-session-token");
    expect(result?.ok).toBe(true);
    if (!result || result.ok !== true) return;
    expect(result.u2.adoption_receipt.evidence_snapshot_digest).toBe(verifiedDigest);
    expect(result.u2.direction_receipt_id).toBe(readInsightDirectionProjection(checkpoint, TASK).decision?.receipt_id);
  });

  it("当前核验判材料 HOLD（摘要改变）→ 旧方向不再可采纳，零生成", async () => {
    await adoptDirection();
    planRow = makePlanRow();
    m.currentTaskCheckpoint.mockImplementation(async (cp: Record<string, unknown>) => ({
      ...cp, decision: null, materialRead: { state: "HOLD", reason: "MATERIAL_REVOKED_OR_CHANGED" },
    }));
    const result = await selectDirectorPlan(PLAN, "A", undefined, OWNER, "db-session-token");
    expect(result).toEqual({ ok: false, reason: "u2_direction_required" });
    expect(m.generateBeats).not.toHaveBeenCalled();
    expect(planRow.selected).toBeNull();
  });

  it("源码契约：采纳回执写入先于 generateBeats（H3）", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const src = fs.readFileSync(path.resolve(process.cwd(), "apps/web/lib/studio-director.ts"), "utf8");
    const start = src.indexOf("export async function selectDirectorPlan");
    const body = src.slice(start);
    expect(body.indexOf("recordU2PlanAdoptionDecision")).toBeGreaterThan(-1);
    expect(body.indexOf("recordU2PlanAdoptionDecision")).toBeLessThan(body.indexOf("await generateBeats"));
  });
});

describe("WP-G1-09 / STD-I01—I08、I10：认识只读投影", () => {
  const O1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1";
  const U1 = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1";
  const E1 = "cccccccc-cccc-4ccc-8ccc-ccccccccccc1";
  const A_EVID = "dddddddd-dddd-4ddd-8ddd-ddddddddddd1";
  const R_EVID = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1";
  const brand = (n: number) => {
    const hex = n.toString(16).padStart(2, "0").repeat(16).slice(0, 32);
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
  };
  const A_REL = brand(2), R_REL = brand(3), A_SPACE = brand(4), R_SPACE = brand(5);
  const A_INS = brand(6), R_INS = brand(7), A_OTHER = brand(8), R_OTHER = brand(9);
  const A_MISS = brand(10), R_MISS = brand(11);

  function recognitionInput(over: Record<string, unknown> = {}) {
    const assets = [
      {
        asset_id: A_EVID, revision_id: R_EVID, revision_no: 1, asset_kind: "evidence_note",
        payload: { title: "桥记摘录", literal_reading: "桥记原文摘录", summary: "观察候选" },
        epistemic_class: "observation", content_state: "READY", access_state: "GRANTED",
        source_refs: [{ type: "private_original", id: O1, revision: "REV-1" }, { type: "evidence_id", id: E1 }],
        title: "桥记摘录",
      },
      {
        asset_id: A_REL, revision_id: R_REL, revision_no: 2, asset_kind: "relation_hypothesis",
        payload: { title: "桥—河关系候选", subject: "桥甲", predicate: "", object: "市河", summary: "关系假设" },
        epistemic_class: "hypothesis", content_state: "READY", access_state: "GRANTED",
        source_refs: [{ type: "private_original", id: O1, revision: "OTHER-REV" }],
        title: "桥—河关系候选",
      },
      {
        asset_id: A_SPACE, revision_id: R_SPACE, asset_kind: "spacetime_candidate",
        payload: { title: "万历桥址", period_original: "明万历年间", place_original: "", description: "时空候选" },
        epistemic_class: "hypothesis", content_state: "READY", access_state: "GRANTED",
        source_refs: [], title: "万历桥址",
      },
      {
        asset_id: A_INS, revision_id: R_INS, asset_kind: "humanistic_insight",
        payload: {
          title: "共生洞察",
          summary: "桥与水市共生", present_connection: "", comparison_basis: "桥记与方志对读",
          competing_explanations: ["交通需要解释", "祭祀路线解释"],
        },
        epistemic_class: "editorial", content_state: "READY", access_state: "GRANTED",
        source_refs: [], title: "共生洞察",
      },
      {
        asset_id: A_OTHER, revision_id: R_OTHER, asset_kind: "novel_kind",
        payload: { title: "其他", summary: "未分类工作资产" }, epistemic_class: "other",
        content_state: "READY", access_state: "GRANTED", source_refs: [], title: "其他",
      },
      {
        asset_id: A_MISS, revision_id: R_MISS, asset_kind: "evidence_note",
        payload: { title: "缺证摘录", literal_reading: "缺证候选" }, epistemic_class: "observation",
        content_state: "READY", access_state: "GRANTED",
        source_refs: [{ type: "private_original", id: brand(12) }, { type: "claim_ref", id: "claim-1" }],
        title: "缺证摘录",
      },
    ];
    const snapshot = {
      snapshot_hash: "s".repeat(64),
      project_id: PROJECT,
      original_refs: [{
        original_id: O1, asset_revision_id: "REV-1", file_name: "桥记.pdf", content_type: "application/pdf",
        byte_size: 1024, sha256: "f".repeat(64), rights_status: "cleared",
      }],
      read_unit_refs: [{ read_unit_id: U1 }],
      evidence_refs: [],
      asset_refs: [],
      blocked_asset_refs: [],
      layer_coverage: { L0: 1, L1: 1 },
      gaps: ["缺少方志互证"],
      private_material_ids: [],
    };
    const originalChains = [{
      original: snapshot.original_refs[0],
      readUnits: [{
        read_unit_id: U1, read_run_id: brand(13), source_version_id: brand(14), raw_item_id: brand(15),
        locator: { page: 3 }, locator_hash: "h".repeat(16), uncertainty: {},
        evidence: [{ evidence_id: E1, link_id: brand(16), qualification: "UNASSESSED", literal_reading: "原文式" }],
      }],
    }];
    const plan = {
      plan_id: PLAN, project_id: PROJECT, selected: "A", beats: [],
      research_snapshot_hash: SNAPSHOT,
      finding: {
        motifCodes: ["M1", "M5"], historicalQuestion: "这些桥属于同一个生活世界吗？",
        understandingDelta: "从孤立物件转向关系", supportScope: "现有桥记与方志",
        limitations: ["水市范围未核", "年代未细化"],
      },
    };
    return {
      taskId: TASK, projectId: PROJECT, checkpoint, snapshot, assets,
      originalChains, plan, planId: PLAN, generatedAt: "2026-12-28T00:00:00Z",
      ...over,
    };
  }

  it("同一 U1 快照：候选不升格为事实，事实/假设/解释分层，缺证保持 UNKNOWN", async () => {
    await adoptDirection();
    const recognition = buildRecognitionProjection(recognitionInput() as never);
    expect(recognition.schema).toBe("mohen.studio-recognition.v1");
    expect((recognition.scope as Record<string, unknown>).task_id).toBe(TASK);
    expect((recognition.scope as Record<string, unknown>).evidence_snapshot_digest).toBe(digestNow());
    expect((recognition.boundaries as Record<string, unknown>).candidate_is_not_fact).toBe(true);
    expect((recognition.boundaries as Record<string, unknown>).no_new_knowledge_store).toBe(true);
    expect((recognition.boundaries as Record<string, unknown>).no_provider_call).toBe(true);

    const fact = recognition.fact_and_interpretation as Record<string, unknown>;
    const categories = fact.categories as Array<{ key: string; items: Array<Record<string, unknown>> }>;
    const originalObservation = categories.find((c) => c.key === "ORIGINAL_MATERIAL_OBSERVATION")!;
    const hypothesis = categories.find((c) => c.key === "HYPOTHESIS")!;
    const editorial = categories.find((c) => c.key === "EDITORIAL_INTERPRETATION")!;
    expect(originalObservation.items.length).toBe(2);
    expect(hypothesis.items.length).toBe(2);
    expect(editorial.items.length).toBe(1);
    for (const item of categories.flatMap((c) => c.items)) {
      expect(item.qualification).toBe("UNASSESSED_CANDIDATE");
    }
    expect(categories.find((c) => c.key === "OTHER_CANDIDATE")!.items).toHaveLength(1);
    expect(String(fact.note)).toContain("不等于史实");
    expect((fact.unknowns as string[]).join("；")).toContain("UNKNOWN");

    const relations = recognition.relations as Record<string, unknown>;
    const relItems = relations.items as Array<Record<string, unknown>>;
    expect(relItems[0].missing_fields).toEqual(["predicate"]);
    expect(relItems[0].evidence_state).toBe("UNKNOWN_MISSING_FIELDS");
    expect(relItems[0].direction).toBeNull();
    expect(relations.changes).toEqual([]);
    expect(String(relations.changes_note)).toContain("变化");

    const spacetime = recognition.spacetime as Record<string, unknown>;
    const spaceItems = spacetime.items as Array<Record<string, unknown>>;
    expect(spaceItems[0].period_original).toBe("明万历年间");
    expect(spaceItems[0].missing_fields).toEqual(["place_original"]);
    expect(spaceItems[0].precision).toBe("UNKNOWN");
    expect(spaceItems[0].geometry).toBe("NOT_RENDERED_NO_GEOMETRY_CLAIM");

    const interpretations = recognition.interpretations as Record<string, unknown>;
    const interpItems = interpretations.items as Array<Record<string, unknown>>;
    expect(interpItems[0].competing_explanations).toEqual(["交通需要解释", "祭祀路线解释"]);
    expect(interpItems[0].evidence_state).toBe("COMPETING_LISTED_SUPPORT_UNASSESSED");
    expect(interpItems[0].supports).toEqual([]);
    expect(interpItems[0].contradicts).toEqual([]);
    expect(String(interpretations.note)).toContain("导演 A/B 方案是不同对象");

    const present = recognition.present_connections as Record<string, unknown>;
    expect((present.items as Array<Record<string, unknown>>)[0].present_connection).toBeNull();
    expect((present.items as Array<Record<string, unknown>>)[0].evidence_state).toBe("UNKNOWN_NO_PRESENT_CONNECTION");
    expect(String(present.note)).toContain("当代观察/体验不自动升格为历史事实");
  });

  it("I10 认识→证据回查：可解析链给原件/阅读单元/证据，缺证与异修订如实列出原因", async () => {
    await adoptDirection();
    const recognition = buildRecognitionProjection(recognitionInput() as never);
    const lookup = recognition.evidence_lookup as Array<Record<string, unknown>>;
    const evidenceEntry = lookup.find((item) => item.title === "桥记摘录")!;
    expect(evidenceEntry.lookup_status).toBe("RESOLVED");
    expect(evidenceEntry.unresolved).toEqual([]);
    expect((evidenceEntry.originals as Array<Record<string, unknown>>)[0]).toMatchObject({
      original_id: O1, file_name: "桥记.pdf", sha256: "f".repeat(64), rights_status: "cleared",
    });
    const readUnits = evidenceEntry.read_units as Array<Record<string, unknown>>;
    expect(readUnits.some((u) => u.read_unit_id === U1)).toBe(true);
    expect(readUnits.some((u) => u.evidence_id === E1)).toBe(true);

    const relEntry = lookup.find((item) => item.title === "桥—河关系候选")!;
    expect(relEntry.lookup_status).toBe("UNRESOLVED_NOT_EVIDENCE");
    expect((relEntry.unresolved as Array<Record<string, unknown>>)[0].reason).toBe("ORIGINAL_REVISION_MISMATCH");

    const missEntry = lookup.find((item) => item.title === "缺证摘录")!;
    expect(missEntry.lookup_status).toBe("UNRESOLVED_NOT_EVIDENCE");
    const reasons = (missEntry.unresolved as Array<Record<string, unknown>>).map((u) => u.reason);
    expect(reasons).toContain("ORIGINAL_NOT_IN_CURRENT_SNAPSHOT");
    expect(reasons).toContain("REF_TYPE_NOT_RESOLVED_IN_RECOGNITION_PROJECTION");
  });

  it("I06 五母题线索来自同一快照 H1 finding；缺 finding 为 UNKNOWN", async () => {
    await adoptDirection();
    const recognition = buildRecognitionProjection(recognitionInput() as never);
    const motifs = recognition.motifs as Record<string, unknown>;
    const items = motifs.items as Array<Record<string, unknown>>;
    expect(items.map((i) => i.code)).toEqual(["M1", "M5"]);
    expect(items[0].limitations).toEqual(["水市范围未核", "年代未细化"]);
    expect(items[0].evidence_state).toBe("H1_FINDING_ONLY_CANDIDATE_NOT_FACT");
    const all = motifs.all_motifs as Array<Record<string, unknown>>;
    expect(all).toHaveLength(5);
    expect(all.find((m) => m.code === "M2")!.applicable).toBe("NOT_CITED_BY_H1");
    expect(String(motifs.note)).toContain("母题是追问方向，不是答案");

    const withoutFinding = buildRecognitionProjection(recognitionInput({ plan: null, planId: null }) as never);
    const noMotif = withoutFinding.motifs as Record<string, unknown>;
    expect(noMotif.items).toEqual([]);
    expect((noMotif.all_motifs as Array<Record<string, unknown>>)[0].applicable).toBe("UNKNOWN");
    expect((noMotif.unknowns as string[]).join("")).toContain("UNKNOWN");
  });

  it("I08 未决问题来自结构化缺口投影/系统状态，不新建 OpenQuestion 真源", async () => {
    await adoptDirection();
    checkpoint = {
      ...checkpoint,
      holdReason: "material_pending",
      missingRequirements: ["CURRENT_SOURCE_RIGHT"],
      userState: "awaiting_human",
      gapProjection: {
        schema: "mohen.studio-research-gaps.v1",
        gaps: [{
          gap_id: "gap-1", kind: "SCOPE_GAP", statement: "缺方志互证", missing_condition: "缺 1949 前方志一条",
          blocking: true, responsibility: "ai", next_action: "定向检索", affected_refs: ["O1"],
          status: "OPEN", close_evidence: [],
          history: [{ gap_id: "gap-1", event: "opened", at: "2026-12-28T00:00:00Z", actor: OWNER, basis: "初检", affected_refs: ["O1"] }],
        }],
        history: [],
      },
    };
    const recognition = buildRecognitionProjection(recognitionInput() as never);
    const oq = recognition.open_questions as Record<string, unknown>;
    expect((oq.system_hold as Record<string, unknown>).task_status_hold_reason).toBe("material_pending");
    expect((oq.system_hold as Record<string, unknown>).note).toContain("不是史料争议");
    const gaps = oq.gaps as Array<Record<string, unknown>>;
    expect(gaps[0].gap_id).toBe("gap-1");
    expect((gaps[0].history as Array<Record<string, unknown>>)[0].event).toBe("opened");
    expect(oq.unknowns).toEqual([]);

    const withoutProjection = buildRecognitionProjection(recognitionInput({
      checkpoint: { ...checkpoint, gapProjection: undefined },
    }) as never);
    expect((withoutProjection.open_questions as Record<string, unknown>).unknowns?.toString()).toContain("UNKNOWN");
  });

  it("U2 两决定投影随认识视图读回；未采纳方案时 beats_state=NOT_ADOPTED", async () => {
    await adoptDirection();
    const beforeAdoption = buildRecognitionProjection(recognitionInput() as never);
    const before = beforeAdoption.decisions as Record<string, unknown>;
    expect(before.u1).toMatchObject({ decision: "Accept", receipt_id: "u1-receipt-1", current_valid: true });
    expect(before.u2_direction).toMatchObject({ decision: "Accept", u2_outcome: "U2_DIRECTION_ADOPTED", current_valid: true });
    expect((before.u2_plan_adoption as Record<string, unknown>).beats_state).toBe("NOT_ADOPTED");

    await recordU2PlanAdoptionDecision({
      taskId: TASK, actorUserId: OWNER,
      plan: {
        plan_id: PLAN, project_id: PROJECT, delegation_id: "d", root_task_ref: `studio-research:${TASK}`,
        research_snapshot_hash: SNAPSHOT, research_source_refs: ["s1"], facts: ["f"], finding: { motifCodes: ["M1"] },
        planBody: { angle: "甲" }, selected: null,
      },
      option: "A", currentCheckpoint: checkpoint,
    });
    const afterAdoption = buildRecognitionProjection(recognitionInput() as never);
    const adoption = (afterAdoption.decisions as Record<string, unknown>).u2_plan_adoption as Record<string, unknown>;
    expect((adoption.decision as Record<string, unknown>).plan_id).toBe(PLAN);
    expect(adoption.beats_state).toBe("NOT_GENERATED");
  });

  it("源码契约：认识投影不读取 world.claim_revisions、不写库、不调用 Provider", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const src = fs.readFileSync(path.resolve(process.cwd(), "apps/web/lib/studio-recognition.ts"), "utf8");
    expect(src).not.toMatch(/from\s+world\.claim_revisions/);
    expect(src).not.toMatch(/from\s+world\.claim_evidence_links/);
    expect(src).not.toMatch(/\binsert\s+into\b/i);
    expect(src).not.toMatch(/\bupdate\s+(public|studio)\./i);
    expect(src).not.toMatch(/\bdelete\s+from\b/i);
    expect(src).not.toMatch(/callLlm\s*\(/);
  });
});

describe("02-02 路由：独立回执、只读认识投影与选择门禁", () => {
  const jsonPost = (url: string, body: unknown) =>
    new Request(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const params = Promise.resolve({ id: TASK });

  it("insight-direction：未登录 401；GET 读回；POST 持久化并回放", async () => {
    m.getSession.mockResolvedValueOnce(null);
    const anon = await getInsightDirection(new Request(`http://localhost/api/studio/research-tasks/${TASK}/insight-direction`), { params });
    expect(anon.status).toBe(401);

    m.getTaskStatus.mockImplementation(async () => ({ status: "done", checkpoint }));
    const getBefore = await getInsightDirection(new Request(`http://localhost/api/studio/research-tasks/${TASK}/insight-direction`), { params });
    expect(getBefore.status).toBe(200);
    expect(getBefore.headers.get("cache-control")).toBe("private, no-store");
    expect((await getBefore.json()).can_adopt_direction).toBe(false);

    const body = directionInput();
    const posted = await postInsightDirection(
      jsonPost(`http://localhost/api/studio/research-tasks/${TASK}/insight-direction`, body), { params }
    );
    expect(posted.status).toBe(200);
    const postedBody = await posted.json();
    expect(postedBody.ok).toBe(true);
    expect(postedBody.receipt.u2_outcome).toBe("U2_DIRECTION_ADOPTED");
    expect(postedBody.replayed).toBe(false);

    const replay = await postInsightDirection(
      jsonPost(`http://localhost/api/studio/research-tasks/${TASK}/insight-direction`, { ...body, expected_checkpoint_version: 1 }), { params }
    );
    expect(replay.status).toBe(200);
    expect((await replay.json()).replayed).toBe(true);

    const getAfter = await getInsightDirection(new Request(`http://localhost/api/studio/research-tasks/${TASK}/insight-direction`), { params });
    const after = await getAfter.json();
    expect(after.can_adopt_direction).toBe(true);
    expect(after.decision.receipt_id).toBe(postedBody.receipt.receipt_id);
  });

  it("insight-direction：非法/异快照/缺 U1 映射到 4xx，不吞错误", async () => {
    m.getTaskStatus.mockResolvedValue({ status: "done", checkpoint });
    const badDecision = await postInsightDirection(
      jsonPost(`http://localhost/api/studio/research-tasks/${TASK}/insight-direction`, directionInput({ decision: "Approve" })), { params }
    );
    expect(badDecision.status).toBe(400);
    expect((await badDecision.json()).reason).toBe("invalid_decision");

    const stale = await postInsightDirection(
      jsonPost(`http://localhost/api/studio/research-tasks/${TASK}/insight-direction`, directionInput({ snapshot_digest: "stale" })), { params }
    );
    expect(stale.status).toBe(409);
    expect((await stale.json()).reason).toBe("snapshot_digest_mismatch");

    m.getTaskStatus.mockResolvedValueOnce(null);
    const denied = await postInsightDirection(
      jsonPost(`http://localhost/api/studio/research-tasks/${TASK}/insight-direction`, directionInput()), { params }
    );
    expect(denied.status).toBe(403);
    expect((await denied.json()).reason).toBe("task_not_accessible");
  });

  it("recognition：未登录 401；成功返回只读投影；任务不可访问 403", async () => {
    m.getSession.mockResolvedValueOnce(null);
    const anon = await getRecognition(new Request(`http://localhost/api/studio/research-tasks/${TASK}/recognition`), { params });
    expect(anon.status).toBe(401);

    m.readStudioRecognition.mockResolvedValueOnce({ ok: true, recognition: { schema: "mohen.studio-recognition.v1" } });
    const ok = await getRecognition(new Request(`http://localhost/api/studio/research-tasks/${TASK}/recognition?plan_id=${PLAN}`), { params });
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("private, no-store");
    expect((await ok.json()).recognition.schema).toBe("mohen.studio-recognition.v1");
    expect(m.readStudioRecognition.mock.calls[0][0]).toMatchObject({ taskId: TASK, actorUserId: OWNER, planId: PLAN });

    m.readStudioRecognition.mockResolvedValueOnce({ ok: false, reason: "task_not_accessible" });
    const forbidden = await getRecognition(new Request(`http://localhost/api/studio/research-tasks/${TASK}/recognition`), { params });
    expect(forbidden.status).toBe(403);
    expect((await forbidden.json()).reason).toBe("task_not_accessible");
  });

  it("select 路由：未确认方向 → 409 HOLD 且不返回 ok；成功后带回两决定回执", async () => {
    planRow = makePlanRow();
    const session = { uid: OWNER, r: ["owner"] };
    m.getSession.mockResolvedValue(session);

    const refused = await selectPlanRoute(
      jsonPost(`http://localhost/api/studio/director-plans/${PLAN}/select`, { which: "A" }), { params: Promise.resolve({ id: PLAN }) }
    );
    expect(refused.status).toBe(409);
    expect(refused.headers.get("cache-control")).toBe("no-store");
    expect(await refused.json()).toMatchObject({ ok: false, state: "HOLD", reason: "u2_direction_required" });
    expect(m.generateBeats).not.toHaveBeenCalled();

    await adoptDirection();
    m.generateBeats.mockResolvedValue(beatsOk);
    const ok = await selectPlanRoute(
      jsonPost(`http://localhost/api/studio/director-plans/${PLAN}/select`, { which: "A" }), { params: Promise.resolve({ id: PLAN }) }
    );
    expect(ok.status).toBe(200);
    const body = await ok.json();
    expect(body.ok).toBe(true);
    expect(body.selected).toBe("A");
    expect(body.u2.adoption_receipt.option).toBe("A");
    expect(body.u2.direction_receipt_id).toBe(readInsightDirectionProjection(checkpoint, TASK).decision?.receipt_id);
    expect(verifySelectionReadback({
      planId: PLAN, selected: "A", beats: body.beats, researchSnapshotHash: SNAPSHOT,
      rootTaskRef: `studio-research:${TASK}`, projectId: PROJECT,
      delegationId: "123e4567-e89b-42d3-a456-426614174011",
    }, { ...planRow, beats: JSON.parse(String(planRow.beats)) })).toEqual({ ok: true, snapshotHash: SNAPSHOT });
  });

  it("select 路由：H3 失败 409 但带回已持久化的采纳回执", async () => {
    await adoptDirection();
    planRow = makePlanRow();
    m.getSession.mockResolvedValue({ uid: OWNER, r: ["owner"] });
    m.generateBeats.mockResolvedValue(null);
    const res = await selectPlanRoute(
      jsonPost(`http://localhost/api/studio/director-plans/${PLAN}/select`, { which: "A" }), { params: Promise.resolve({ id: PLAN }) }
    );
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body).toMatchObject({ ok: false, reason: "beats_generation_failed" });
    expect(body.adoption_receipt.plan_id).toBe(PLAN);
    expect(body.direction_receipt_id).toBeTruthy();
    expect(planRow.selected).toBeNull();
    const adoption = readU2PlanProjection(checkpoint, TASK, { plan_id: PLAN, selected: planRow.selected, beats: planRow.beats });
    expect(adoption.decision?.receipt_id).toBe(body.adoption_receipt.receipt_id);
    expect(readInsightDirectionProjection(checkpoint, TASK).decision?.current_valid).toBe(true);
  });

  it("select 路由：异主会话（非方案 Owner）被拒绝且不生成节拍", async () => {
    await adoptDirection();
    planRow = makePlanRow();
    m.getSession.mockResolvedValue({ uid: PEER, r: ["owner"] });
    m.getTaskStatus.mockResolvedValue({ status: "done", checkpoint });
    const res = await selectPlanRoute(
      jsonPost(`http://localhost/api/studio/director-plans/${PLAN}/select`, { which: "A" }), { params: Promise.resolve({ id: PLAN }) }
    );
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(["u2_task_binding_missing", "u2_direction_required"]).toContain(body.reason);
    expect(m.generateBeats).not.toHaveBeenCalled();
    expect(planRow.selected).toBeNull();
  });
});
