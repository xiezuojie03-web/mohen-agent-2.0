import { describe, expect, it, vi, beforeEach } from "vitest";

// STC-06 Wave-3 真实生产取证中发现的阻塞缺陷（不连接生产、不调用 Provider）：
// 四个走受控 dispatcher 正道的 Studio 路由只签发了默认 30s 数据库会话令牌，
// 而 Provider 调用最坏 30s、回执还要在调用完成后以同一令牌写入 studio.execution_receipts。
// 生产中导演方案路由（H1+H2 两次顺序调用）实测在第二次 H2 回执写入时令牌已过期，
// 被记为 DISPATCH_RECEIPT_UNCERTAIN → 路由 409 llm_dispatch_failed（无回执行落库）。
// 修复：按既有 300s 生产运行跨度先例显式传 ttl；本测试断言路由实际签发的令牌寿命
// 覆盖「调用预算 + 回执写入」，且不是默认 30s。
const m = vi.hoisted(() => ({
  guardRoute: vi.fn(),
  getSession: vi.fn(),
  sign: vi.fn(),
  grantForStudioLlm: vi.fn(),
  listProjectSourceIds: vi.fn(),
  sourceBindingForWork: vi.fn(),
  getDirectorPlan: vi.fn(),
  getWorkPanels: vi.fn(),
  createDirectorPlan: vi.fn(),
  prepareProjectDirectorInput: vi.fn(),
  isDirectorPlanProjectBindingReady: vi.fn(),
  readStudioResearchProject: vi.fn(),
  studioAssetFailure: vi.fn(),
  suggestNarration: vi.fn(),
}));

vi.mock("../../apps/web/lib/guard", () => ({ guardRoute: m.guardRoute }));
vi.mock("../../apps/web/lib/session", () => ({ getSession: m.getSession }));
vi.mock("../../apps/web/lib/auth", () => ({ signDatabaseSessionToken: m.sign }));
vi.mock("../../apps/web/lib/studio/dispatch-grant", () => ({
  grantForStudioLlm: m.grantForStudioLlm,
  listProjectSourceIds: m.listProjectSourceIds,
  sourceBindingForWork: m.sourceBindingForWork,
}));
vi.mock("../../apps/web/lib/studio-director", () => ({
  createDirectorPlan: m.createDirectorPlan,
  prepareProjectDirectorInput: m.prepareProjectDirectorInput,
  isDirectorPlanProjectBindingReady: m.isDirectorPlanProjectBindingReady,
  getDirectorPlan: m.getDirectorPlan,
  getWorkPanels: m.getWorkPanels,
}));
vi.mock("../../apps/web/lib/studio-research-read", () => ({ readStudioResearchProject: m.readStudioResearchProject }));
vi.mock("../../apps/web/lib/studio-assets", () => ({ studioAssetFailure: m.studioAssetFailure }));
vi.mock("../../apps/web/lib/studio-creation", () => ({ suggestNarration: m.suggestNarration }));

import { POST as createDirectorPlans } from "../../apps/web/app/api/studio/director-plans/route";
import { POST as selectDirectorPlan } from "../../apps/web/app/api/studio/director-plans/[id]/select/route";
import { POST as planPanels } from "../../apps/web/app/api/studio/director-plans/[id]/panels/route";
import { POST as narrationSuggestions } from "../../apps/web/app/api/studio/works/[id]/narration-suggestions/route";

const PROJECT = "123e4567-e89b-42d3-a456-426614174000";
const DELEGATION = "123e4567-e89b-42d3-a456-426614174001";
const PLAN = "123e4567-e89b-42d3-a456-426614174002";
const WORK = "123e4567-e89b-42d3-a456-426614174003";
const SESSION = { uid: "123e4567-e89b-42d3-a456-426614174009", r: ["owner"] };
// 单次 Provider 调用最坏 30s + 回执写入；两次顺序调用（H1+H2）需 ≥ 2×30s 预算。
const SINGLE_CALL_MIN_TTL_MS = 60_000;
const DOUBLE_CALL_MIN_TTL_MS = 120_000;

const jsonPost = (url: string, body: unknown) =>
  new Request(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

const issuedTtl = (): number => {
  expect(m.sign).toHaveBeenCalledTimes(1);
  const [session, ttl] = m.sign.mock.calls[0] as [unknown, unknown];
  expect(session).toBe(SESSION);
  expect(typeof ttl).toBe("number");
  return ttl as number;
};

beforeEach(() => {
  for (const fn of Object.values(m)) fn.mockReset();
  m.guardRoute.mockResolvedValue(null);
  m.getSession.mockResolvedValue(SESSION);
  m.sign.mockReturnValue("signed-db-token");
  // grant 授权拒绝：路由在签发令牌后即失败关闭，不触碰任何 Provider。
  m.grantForStudioLlm.mockResolvedValue({ reason: "project_source_unbound" });
  m.listProjectSourceIds.mockResolvedValue(["source-1"]);
  m.isDirectorPlanProjectBindingReady.mockResolvedValue(true);
  m.sourceBindingForWork.mockResolvedValue({ projectId: PROJECT, sourceIds: ["source-1"] });
  m.getDirectorPlan.mockResolvedValue({ plan_id: PLAN, project_id: PROJECT, source_ids: ["source-1"] });
  m.studioAssetFailure.mockReturnValue(new Response(JSON.stringify({ ok: false }), { status: 500 }));
});

describe("STC-06 Wave-3 受控 dispatch 路由的数据库会话令牌必须覆盖 Provider 调用与回执写入", () => {
  it("director-plans（H1+H2 顺序两次调用）签发足够寿命的令牌", async () => {
    const res = await createDirectorPlans(jsonPost(
      "http://localhost/api/studio/director-plans",
      { brief: "讲金泽古桥", project_id: PROJECT, delegation_id: DELEGATION },
    ));
    expect(res.status).toBe(409);
    expect((await res.json()).reason).toBe("project_source_unbound");
    expect(issuedTtl()).toBeGreaterThanOrEqual(DOUBLE_CALL_MIN_TTL_MS);
  });

  it("select（H3 调用）签发足够寿命的令牌", async () => {
    const res = await selectDirectorPlan(
      jsonPost(`http://localhost/api/studio/director-plans/${PLAN}/select`, { which: "A", delegation_id: DELEGATION }),
      { params: Promise.resolve({ id: PLAN }) },
    );
    expect(res.status).toBe(409);
    expect(issuedTtl()).toBeGreaterThanOrEqual(SINGLE_CALL_MIN_TTL_MS);
  });

  it("panels（四面板 LLM 调用）签发足够寿命的令牌", async () => {
    const res = await planPanels(
      jsonPost(`http://localhost/api/studio/director-plans/${PLAN}/panels`, { delegation_id: DELEGATION }),
      { params: Promise.resolve({ id: PLAN }) },
    );
    expect(res.status).toBe(409);
    expect(issuedTtl()).toBeGreaterThanOrEqual(SINGLE_CALL_MIN_TTL_MS);
  });

  it("narration-suggestions（旁白建议 LLM 调用）签发足够寿命的令牌", async () => {
    const res = await narrationSuggestions(
      jsonPost(`http://localhost/api/studio/works/${WORK}/narration-suggestions`, {
        narration: "旁白正文", delegation_id: DELEGATION,
      }),
      { params: Promise.resolve({ id: WORK }) },
    );
    expect(res.status).toBe(409);
    expect(issuedTtl()).toBeGreaterThanOrEqual(SINGLE_CALL_MIN_TTL_MS);
  });
});
