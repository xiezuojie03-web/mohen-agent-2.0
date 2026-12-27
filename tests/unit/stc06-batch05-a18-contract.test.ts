// STC-06 Batch-05 / WP-G1-06 A18 增量隔离测试：
//  - RC-REVIEW-39.a：local_only 约束下不得发生任何外发调用（理解/润色/外部发现）且零费；
//  - RC-REVIEW-39.b：Provider 真实失败不得被吞并按成功结算，必须留下失败回执并保留预留；
//  - STD-R14：结构化缺口来源类别、精确对象绑定关闭、READ_BACK 证据与前后状态历史。
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";

const { projectRead, formalRead, retrieve, run } = vi.hoisted(() => ({
  projectRead: vi.fn(), formalRead: vi.fn(), retrieve: vi.fn(), run: vi.fn(),
}));

vi.mock("@mohen/data-access", () => ({ run }));
vi.mock("../../apps/web/lib/studio-research-read", () => ({ readStudioResearchProject: projectRead }));
vi.mock("../../apps/web/lib/mohen-agent/retrieve-formal", () => ({ retrieveQualifiedFormalProject: formalRead }));
vi.mock("../../apps/web/lib/mohen-agent/retrieve", () => ({ retrieveMaterials: retrieve }));

import { runResearch } from "../../apps/web/lib/mohen-agent/research";
import {
  SATISFIABLE_GAP_KINDS,
  buildGapCandidates,
  gapReadBackEvidence,
  reconcileResearchGapProjection,
  readResearchGapProjection,
} from "../../apps/web/lib/mohen-agent/research-gaps";

const PROJECT = "14b380df-e7cc-477e-a020-bd2786d34af0";
const SESSION = "synthetic";
const context = { projectId: PROJECT, sessionToken: SESSION };

function providerConfigured() {
  vi.stubEnv("MOHEN_LLM_BASE_URL", "https://provider.example");
  vi.stubEnv("MOHEN_LLM_API_KEY", "synthetic");
  vi.stubEnv("MOHEN_G5_CONTEXTS", JSON.stringify({
    agent: { purpose: { namespace: "mohen.research", code: "agent_read", version: "1" },
      scope: { requested_action: "read" } },
  }));
}

function receiptsFor(tool: string) {
  return run.mock.calls
    .map(([, params]) => params as Record<string, unknown>)
    .filter((params) => params && params.tool === tool);
}

beforeEach(() => {
  run.mockReset();
  run.mockResolvedValue(undefined);
  projectRead.mockReset();
  formalRead.mockReset();
  retrieve.mockReset();
  projectRead.mockResolvedValue({ snapshot: {} });
  formalRead.mockResolvedValue({ refs: [], materials: [], degraded: false, projectQualifiedCoverage: "NOT_VERIFIED", truncated: false });
  retrieve.mockResolvedValue({ materials: [], degraded: false, coverage: "COMPLETE" });
});

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("STD-R05 / RC-REVIEW-39.a：local_only 不外发且零费", () => {
  it("local_only 且未结算理解时在登记前拒绝：不调用外部模型、不扣费、不留结算回执", async () => {
    providerConfigured();
    const provider = vi.fn();
    vi.stubGlobal("fetch", provider);
    const ledger = { taskId: "task-local-only", budget: { ceiling: 8, spent: 0, reserved: 0 } };

    const failure = await runResearch("研究朱家角", "generic", ledger, { ...context, externalProcessing: "local_only" })
      .catch((error) => error);

    expect(failure).toMatchObject({ missingRequirements: ["LOCAL_ONLY_EXTERNAL_PROCESSING_BLOCKED"] });
    expect(provider).not.toHaveBeenCalled();
    expect(ledger.budget).toEqual({ ceiling: 8, spent: 0, reserved: 0 });
    expect(receiptsFor("llm-understand")).toHaveLength(0);
    expect(receiptsFor("llm-polish")).toHaveLength(0);
  });

  it("local_only 已有本地结算理解时只做本地检索与确定性模板句：不调用模型也不记费", async () => {
    providerConfigured();
    const provider = vi.fn();
    vi.stubGlobal("fetch", provider);
    const ledger = { taskId: "task-local-only-settled", budget: { ceiling: 8, spent: 0, reserved: 0 } };
    const settledUnderstanding = {
      intent: "unknown" as const, objects: [], terms: ["朱家角"],
      needsClarification: false, clarifyQuestion: null, confidence: 0.5, source: "hybrid", llmResponded: true,
    };

    const result = await runResearch("研究朱家角", "generic", ledger, {
      ...context, externalProcessing: "local_only", settledUnderstanding,
    });

    expect(provider).not.toHaveBeenCalled();
    expect(ledger.budget).toEqual({ ceiling: 8, spent: 0, reserved: 0 });
    expect(retrieve).toHaveBeenCalled();
    expect(result.researchLeads).toEqual([]);
    expect(receiptsFor("llm-understand")).toHaveLength(0);
    expect(receiptsFor("llm-polish")).toHaveLength(0);
  });
});

describe("STD-R05 / RC-REVIEW-39.b：Provider 失败不吞错、不按成功结算", () => {
  it("理解调用返回 HTTP 错误时抛执行不确定并保留预留，写失败回执且无 settled 回执", async () => {
    providerConfigured();
    const provider = vi.fn(async () => new Response("upstream error", { status: 502 }));
    vi.stubGlobal("fetch", provider);
    const ledger = { taskId: "task-understand-failed", budget: { ceiling: 8, spent: 0, reserved: 0 } };

    const failure = await runResearch("研究朱家角", "generic", ledger, context).catch((error) => error);

    expect(failure).toMatchObject({ name: "ToolExecutionUncertainError", toolId: "llm-understand" });
    expect(ledger.budget).toEqual({ ceiling: 8, spent: 0, reserved: 1 });
    const understandReceipts = receiptsFor("llm-understand");
    expect(understandReceipts.map((receipt) => receipt.status)).toEqual(["reserved", "hold"]);
    expect(understandReceipts.some((receipt) => receipt.status === "settled")).toBe(false);
    const holdPayload = JSON.parse(String(understandReceipts[1].payload));
    expect(holdPayload).toMatchObject({ reason: "provider_execution_uncertain", retry_requires_reconciliation: true });
    expect(holdPayload.invocation_id).toBeTruthy();
  });

  it("润色调用失败时不按正常 settle 记成功，而是保留预留并写失败回执", async () => {
    providerConfigured();
    let call = 0;
    const provider = vi.fn(async () => {
      call += 1;
      if (call === 1) {
        return Response.json({ choices: [{ message: { content: '{"intent":"relation","objects":["wananqiao"]}' } }] });
      }
      return new Response("upstream error", { status: 503 });
    });
    vi.stubGlobal("fetch", provider);
    const ledger = { taskId: "task-polish-failed", budget: { ceiling: 8, spent: 0, reserved: 0 } };

    const failure = await runResearch("万安桥与普济桥是什么关系", "jinze", ledger, context).catch((error) => error);

    expect(failure).toMatchObject({ name: "ToolExecutionUncertainError", toolId: "llm-polish" });
    expect(ledger.budget).toEqual({ ceiling: 8, spent: 1, reserved: 1 });
    expect(receiptsFor("llm-understand").map((receipt) => receipt.status)).toEqual(["reserved", "settled"]);
    const polishReceipts = receiptsFor("llm-polish");
    expect(polishReceipts.map((receipt) => receipt.status)).toEqual(["reserved", "hold"]);
    expect(JSON.parse(String(polishReceipts[1].payload))).toMatchObject({
      reason: "provider_execution_uncertain", retry_requires_reconciliation: true,
    });
  });

  it("未配置 Provider 时在调用前以 REAL_PROVIDER_UNAVAILABLE 停止，不产生任何扣费或回执", async () => {
    vi.stubEnv("MOHEN_LLM_BASE_URL", "");
    vi.stubEnv("MOHEN_LLM_API_KEY", "");
    vi.stubEnv("DEEPSEEK_API_KEY", "");
    vi.stubEnv("MOHEN_G5_CONTEXTS", JSON.stringify({
      agent: { purpose: { namespace: "mohen.research", code: "agent_read", version: "1" },
        scope: { requested_action: "read" } },
    }));
    const provider = vi.fn();
    vi.stubGlobal("fetch", provider);
    const ledger = { taskId: "task-no-provider", budget: { ceiling: 8, spent: 0, reserved: 0 } };

    const failure = await runResearch("研究朱家角", "generic", ledger, context).catch((error) => error);

    expect(failure).toMatchObject({ missingRequirements: ["REAL_PROVIDER_UNAVAILABLE"] });
    expect(provider).not.toHaveBeenCalled();
    expect(ledger.budget).toEqual({ ceiling: 8, spent: 0, reserved: 0 });
    expect(receiptsFor("llm-understand")).toHaveLength(0);
  });
});

describe("STD-R14：结构化缺口来源、精确关闭与 READ_BACK", () => {
  const meta = { at: "2026-12-27T02:00:00.000Z", actor: "test_actor" };

  it("结构化缺口输入保留来源类别、缺失条件与精确影响对象", () => {
    const [discoveryGap, reviewGap] = buildGapCandidates({
      decisionGaps: [
        { statement: "外部检索渠道均不可用", source: "discovery", missing_condition: "外部渠道均不可用",
          affected_refs: ["provider:external_discovery"] },
        "缺少寺院与桥梁的同时代证据",
      ],
    });
    expect(discoveryGap).toMatchObject({
      kind: "DECISION_GAP", source_category: "discovery", affected_refs: ["provider:external_discovery"],
      missing_condition: "外部渠道均不可用", blocking: false, responsibility: "research",
    });
    expect(reviewGap).toMatchObject({ source_category: "decision_review", affected_refs: [], blocking: false });
    const route = buildGapCandidates({ knowledgeRoute: { disposition: "HOLD", next_action: "RETRY_AUTHORIZED_READ" } })[0];
    expect(route.source_category).toBe("knowledge_route");
    const pre = buildGapCandidates({ missingRequirements: ["LOCAL_ONLY_EXTERNAL_PROCESSING_BLOCKED"] })[0];
    expect(pre).toMatchObject({
      kind: "PREREQUISITE_HOLD", source_category: "missing_requirement",
      next_action: "SETTLE_UNDERSTANDING_LOCALLY_OR_CHANGE_EXTERNAL_PROCESSING_CONSTRAINT",
    });
  });

  it("DECISION_GAP 仅在证据精确命中其对象引用时关闭；无对象绑定的评审缺口保持 OPEN", () => {
    expect(SATISFIABLE_GAP_KINDS).toContain("DECISION_GAP");
    const [bound, unbound] = buildGapCandidates({ decisionGaps: [
      { statement: "缺同时代证据", source: "decision_review", affected_refs: ["L3:obj-1@rev-a"] },
      "泛泛评审缺口",
    ] });
    const opened = reconcileResearchGapProjection(undefined, [bound, unbound], meta);
    const evidence = [{ kind: "FORMAL_GATE_REF" as const, ref: "L3:obj-1@rev-a", layer: "L3", detail: "G3 当前有效" }];
    const closed = reconcileResearchGapProjection(opened.projection, [], {
      at: "2026-12-27T03:00:00.000Z", actor: "research_d04",
      satisfied: { kinds: SATISFIABLE_GAP_KINDS, evidence }, validRefs: ["L3:obj-1@rev-a"],
    });
    const byId = new Map(closed.projection.gaps.map((gap) => [gap.gap_id, gap]));
    expect(byId.get(bound.gap_id)).toMatchObject({ status: "RESOLVED", close_evidence: evidence });
    expect(byId.get(unbound.gap_id)).toMatchObject({ status: "OPEN", close_evidence: [] });
    expect(closed.events).toEqual([
      expect.objectContaining({
        gap_id: bound.gap_id, event: "closed", from_status: "OPEN", to_status: "RESOLVED",
        actor: "research_d04", basis: "MISSING_CONDITION_SATISFIED_BY_CURRENT_QUALIFIED_READ",
      }),
    ]);
  });

  it("READ_BACK 证据有生成路径并可关闭已绑定该回读引用的缺口；回读引用失效即重开", () => {
    const readBack = gapReadBackEvidence({
      taskId: "task-1", revisionRef: "brief-asset@rev-1", actor: "research_d04", at: meta.at,
    });
    expect(readBack).toEqual({
      kind: "READ_BACK", ref: "READ_BACK:task-1:brief-asset@rev-1",
      detail: "research_d04 于 2026-12-27T02:00:00.000Z 回读已持久化结果 brief-asset@rev-1",
    });
    const [pre] = buildGapCandidates({
      knowledgeRoute: { disposition: "HOLD", next_action: "RETRY_AUTHORIZED_READ" }, affectedRefs: [readBack.ref],
    });
    const opened = reconcileResearchGapProjection(undefined, [pre], meta);
    const closed = reconcileResearchGapProjection(opened.projection, [], {
      at: "2026-12-27T03:00:00.000Z", actor: "research_d04",
      satisfied: { kinds: SATISFIABLE_GAP_KINDS, evidence: [readBack] }, validRefs: [readBack.ref],
    });
    expect(closed.projection.gaps[0]).toMatchObject({ status: "RESOLVED", close_evidence: [readBack] });
    const reopened = reconcileResearchGapProjection(closed.projection, [], {
      at: "2026-12-27T04:00:00.000Z", actor: "research_d04",
      satisfied: { kinds: SATISFIABLE_GAP_KINDS, evidence: [{ kind: "READ_BACK", ref: "READ_BACK:task-1:brief-asset@rev-2" }] },
      validRefs: ["READ_BACK:task-1:brief-asset@rev-2"],
    });
    expect(reopened.projection.gaps[0].status).toBe("OPEN");
    expect(reopened.events).toEqual([
      expect.objectContaining({
        gap_id: pre.gap_id, event: "reopened", from_status: "RESOLVED", to_status: "OPEN",
        basis: "CLOSING_REFERENCE_NO_LONGER_CURRENT", evidence: [readBack],
      }),
    ]);
  });

  it("缺口历史记录前后状态，且逐项缺口自带自身历史并可回读", () => {
    const [candidate] = buildGapCandidates({ knowledgeRoute: { disposition: "PROJECT_SOURCE_GAP_CONFIRMED", next_action: "DISCOVER_D00_SOURCE_CANDIDATES" } });
    const opened = reconcileResearchGapProjection(undefined, [candidate], meta);
    expect(opened.projection.gaps[0].history).toEqual([
      expect.objectContaining({ gap_id: candidate.gap_id, event: "opened", from_status: "ABSENT", to_status: "OPEN" }),
    ]);
    const readBack = gapReadBackEvidence({ taskId: "task-2", revisionRef: "x", actor: "research_d04", at: meta.at });
    const closed = reconcileResearchGapProjection(opened.projection, [], {
      at: "2026-12-27T05:00:00.000Z", actor: "research_d04",
      satisfied: { kinds: SATISFIABLE_GAP_KINDS, evidence: [readBack] }, validRefs: [readBack.ref],
    });
    expect(closed.projection.gaps[0].history?.map((entry) => [entry.event, entry.from_status, entry.to_status]))
      .toEqual([["opened", "ABSENT", "OPEN"], ["closed", "OPEN", "RESOLVED"]]);
    expect(readResearchGapProjection(closed.projection)).toEqual(closed.projection);
  });
});

describe("STD-R14：runResearch 结构化缺口带来源且不改变既有文本口径", () => {
  it("无材料时 decision_review 来源保留；风险守卫来源与对象绑定显式保留", async () => {
    providerConfigured();
    const provider = vi.fn(async () => Response.json({
      choices: [{ message: { content: '{"intent":"relation","objects":["烟草公司机修仓库"]}' } }],
    }));
    vi.stubGlobal("fetch", provider);
    const ledger = { taskId: "task-risk-guard", budget: { ceiling: 8, spent: 0, reserved: 0 } };
    retrieve.mockResolvedValue({
      materials: [{
        id: "m1", kind: "evidence", entityIds: ["烟草公司机修仓库"], snippet: "前身可追溯到 1920 年怡和冷库",
        sourceRef: "测试材料", epistemic: "SUPPORTED_CANDIDATE", score: 0.8, matchScore: 0.8, year: 1920,
      }],
      degraded: false, coverage: "COMPLETE",
    });

    const result = await runResearch("绿之丘和怡和冷库是同一栋建筑吗", "a001", ledger, context);

    const riskGap = result.structuredGaps?.find((gap) => gap.source === "risk_guard");
    expect(riskGap).toMatchObject({ source: "risk_guard" });
    expect(riskGap?.statement).toContain("前身可追溯到 1920 年怡和冷库");
    expect(riskGap?.affected_refs.every((ref) => ref.startsWith("object:"))).toBe(true);
    expect(riskGap?.affected_refs).toContain("object:绿之丘");
    // 既有 decision.gaps 文本口径不变：守卫缺口仍在文本列表中
    expect(result.decision.gaps).toContain(riskGap?.statement);
  });

  it("无材料研究委托保留 decision_review 来源的缺口记录", async () => {
    providerConfigured();
    const provider = vi.fn(async () => Response.json({
      choices: [{ message: { content: '{"intent":"unknown","objects":[]}' } }],
    }));
    vi.stubGlobal("fetch", provider);
    const ledger = { taskId: "task-review-gap", budget: { ceiling: 8, spent: 0, reserved: 0 } };

    const result = await runResearch("研究朱家角", "generic", ledger, context);

    expect(result.decision.gaps).toContain("意图未确定");
    expect(result.structuredGaps).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ source: "decision_review", statement: "意图未确定", affected_refs: [] }),
      ]),
    );
  });
});

describe("STD-R14 / STD-B04：界面逐项回查与默认值明示", () => {
  const source = readFileSync(
    path.resolve(process.cwd(), "apps/web/app/studio/StudioWorkbench.tsx"), "utf8"
  );

  it("缺口列表逐项展开显示来源、缺失条件、影响对象、时间、关闭证据与历史前后状态", () => {
    expect(source).toContain("function StructuredGapList");
    for (const label of ["来源类别：", "缺失条件：", "影响对象：", "打开于：", "关闭于：", "重开于：", "关闭证据：", "依据 ", "from_status", "to_status"]) {
      expect(source).toContain(label);
    }
    expect(source).toContain('<StructuredGapList gaps={delegation.gapProjection} ariaLabel="结构化研究缺口" />');
    expect(source).toContain('<StructuredGapList gaps={knowledgeResult.gaps} ariaLabel="只读检索缺口" />');
  });

  it("系统默认预算与外部处理默认值在确认前明示，且默认不当作外发授权", () => {
    expect(source).toContain("未填写（按系统默认：${MAX_USER_BUDGET_CEILING}）");
    expect(source).toContain("允许受控外部检索；默认值不等于外发授权");
    expect(source).toContain("留空按系统默认 {MAX_USER_BUDGET_CEILING}");
  });
});
