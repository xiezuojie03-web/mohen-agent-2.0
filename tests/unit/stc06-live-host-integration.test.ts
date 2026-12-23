import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  buildLiveResearchTaskBody,
  deriveLiveTaskView,
  liveDelegationBlockReason,
  livePreviewProposal,
} from "../../apps/web/app/lib/mohen/live-task";
import { createLiveTaskStore } from "../../apps/web/app/lib/mohen/live-task-store";
import { computeResearchNextAllowedActions } from "../../apps/web/lib/research-task-view";
import { computeMohenVisibleState } from "../../apps/web/app/lib/mohen/host-state";
import type { WorkfaceContext } from "../../apps/web/app/lib/mohen/types";

const TASK_A = "11111111-1111-4111-8111-111111111111";
const TASK_B = "22222222-2222-4222-8222-222222222222";
const PROJECT_ID = "33333333-3333-4333-8333-333333333333";
const ASSET_ID = "44444444-4444-4444-8444-444444444444";
const REVISION_ID = "55555555-5555-4555-8555-555555555555";
const RECEIPT_ID = "66666666-6666-4666-8666-666666666666";

const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function studioContext(projectId = PROJECT_ID): WorkfaceContext {
  return {
    surface: "studio",
    label: "创作 Studio",
    typedObjectRefs: [{ dataMode: "LIVE", type: "project", id: projectId, sourceSurface: "studio" }],
    projectRef: { dataMode: "LIVE", type: "project", id: projectId, sourceSurface: "studio" },
    intent: "creation",
    purpose: "studio_work",
    scope: ["委托"],
    returnAnchor: { surface: "studio", path: "/studio" },
    updatedAt: new Date().toISOString(),
  };
}

function bareContext(surface: WorkfaceContext["surface"], label: string): WorkfaceContext {
  return {
    surface,
    label,
    typedObjectRefs: [],
    intent: "browsing",
    purpose: "browsing",
    scope: [],
    returnAnchor: { surface, path: `/${surface === "home" ? "" : surface}` },
    updatedAt: new Date().toISOString(),
  };
}

function statusPayload(overrides: Record<string, unknown> = {}) {
  return {
    ok: true,
    task: {
      task_id: TASK_A,
      prompt: "万安桥和普济桥是什么关系？",
      topic: "generic",
      status: "running",
      checkpoint: {},
      created_at: "2026-12-22T00:00:00.000Z",
      updated_at: "2026-12-22T00:00:01.000Z",
      ...(overrides.task as Record<string, unknown> | undefined),
    },
    receipts: overrides.receipts ?? [],
    next_allowed_actions: overrides.next_allowed_actions ?? [],
  };
}

const eventsPayload = {
  ok: true,
  events: [
    { id: "e1", stage: "studio", event: "task_created", payload: { prompt: "万安桥和普济桥是什么关系？" }, created_at: "2026-12-22T00:00:00.000Z" },
    { id: "e2", stage: "studio", event: "brief_asset_saved", payload: {}, created_at: "2026-12-22T00:00:00.100Z" },
  ],
};

describe("STC-06 Live 委托：合法情境与未确认不启动", () => {
  it("Studio 工作面可按既有项目入口建立委托；其他工作面无本人项目绑定时诚实拒绝", () => {
    expect(liveDelegationBlockReason(null, "studio")).not.toBeNull();
    expect(liveDelegationBlockReason(bareContext("studio", "创作 Studio"), "studio")).toBeNull();
    expect(liveDelegationBlockReason(bareContext("exp", "探索 EXP"), "exp")).toContain("没有绑定本人的研究项目");
    expect(liveDelegationBlockReason(bareContext("watch", "观看 WATCH"), "watch")).toContain("不会借用其他工作面的权限");
    expect(liveDelegationBlockReason(studioContext(), "exp")).toBeNull();
  });

  it("预览只生成待确认提案，确认前不发送任何网络请求", async () => {
    const calls: Array<{ input: string; init?: RequestInit }> = [];
    const store = createLiveTaskStore({
      pollIntervalMs: 0,
      fetchImpl: async (input, init) => {
        calls.push({ input, init });
        return jsonResponse({ ok: false, reason: "unexpected" }, 500);
      },
    });
    const preview = store.previewSubmission({
      text: "万安桥和普济桥是什么关系？",
      context: { ...studioContext(), projectRef: undefined },
      surface: "studio",
    });
    expect(preview.ok).toBe(true);
    expect(calls).toHaveLength(0);
    const snapshot = store.getSnapshot();
    expect(snapshot.pendingProposal).not.toBeNull();
    expect(snapshot.pendingProposal?.requiresConfirmation).toBe(true);
    expect(snapshot.taskId).toBeNull();
    expect(snapshot.receipt).toBeNull();
  });

  it("用户拒绝后清理待确认提案且不产生任务或费用", async () => {
    const calls: string[] = [];
    const store = createLiveTaskStore({
      pollIntervalMs: 0,
      fetchImpl: async (input) => {
        calls.push(input);
        return jsonResponse({ ok: true }, 200);
      },
    });
    store.previewSubmission({ text: "古桥与寺院", context: studioContext(), surface: "studio" });
    const result = await store.confirmPending(false);
    expect(result.ok).toBe(true);
    expect(calls).toHaveLength(0);
    expect(store.getSnapshot().pendingProposal).toBeNull();
    expect(store.getSnapshot().taskId).toBeNull();
    expect(store.getSnapshot().phase).toBe("idle");
  });

  it("非 Studio 工作面未绑定项目时拒绝预览且不保留待确认提案", () => {
    const blocked = livePreviewProposal({ text: "x", surface: "exp", projectId: null });
    expect(blocked.requiresConfirmation).toBe(true);
    const store = createLiveTaskStore({ pollIntervalMs: 0, fetchImpl: async () => jsonResponse({ ok: true }) });
    const result = store.previewSubmission({ text: "古桥与寺院", context: bareContext("exp", "探索 EXP"), surface: "exp" });
    expect(result).toEqual({ ok: false, reason: "project_required" });
    expect(store.getSnapshot().pendingProposal).toBeNull();
    expect(store.getSnapshot().error).toContain("没有绑定本人的研究项目");
  });

  it("请求体构建沿用既有 Route 最小字段并拒绝非法标识", () => {
    const body = buildLiveResearchTaskBody({ text: " 问题 ", projectId: PROJECT_ID, idempotencyKey: TASK_A });
    expect(body).toEqual({
      prompt: "问题",
      topic: "generic",
      project_id: PROJECT_ID,
      idempotency_key: TASK_A,
    });
    expect(() => buildLiveResearchTaskBody({ text: "问题", projectId: "demo:project/1", idempotencyKey: TASK_A })).toThrow();
    expect(livePreviewProposal({ text: "问题", surface: "studio", projectId: PROJECT_ID }).impactScope[0]).toContain(PROJECT_ID);
  });
});

describe("STC-06 Live 委托：确认后复用既有 M5 Route 并保持幂等", () => {
  it("全新 Studio 页面经确认后先走既有项目入口、再创建研究任务并读取状态/事件/回执", async () => {
    const calls: Array<{ input: string; init?: RequestInit; body?: unknown }> = [];
    const store = createLiveTaskStore({
      pollIntervalMs: 0,
      uuid: (() => {
        const ids = ["77777777-7777-4777-8777-777777777777", TASK_A];
        return () => ids.shift() as string;
      })(),
      fetchImpl: async (input, init) => {
        const body = typeof init?.body === "string" ? JSON.parse(init.body) : undefined;
        calls.push({ input, init, body });
        if (input === "/api/studio/projects") {
          return jsonResponse({ ok: true, project: { project_id: (body as { project_id: string }).project_id, project_title: "万安桥" } });
        }
        if (input === "/api/studio/research-tasks") {
          return jsonResponse({ ok: true, status: "hold", task_id: TASK_A, brief_asset_ref: null });
        }
        if (input.endsWith(`/${TASK_A}/status`)) {
          return jsonResponse({
            ok: true,
            task: {
              task_id: TASK_A,
              prompt: "万安桥和普济桥是什么关系？",
              status: "hold",
              checkpoint: { holdReason: "research_prerequisites", missingRequirements: ["REAL_PROVIDER_UNAVAILABLE"], materialRead: { state: "CURRENT" } },
              created_at: "2026-12-22T00:00:00.000Z",
              updated_at: "2026-12-22T00:00:02.000Z",
            },
            receipts: [],
            next_allowed_actions: ["return_anchor"],
          });
        }
        if (input.endsWith(`/${TASK_A}/events`)) {
          return jsonResponse(eventsPayload);
        }
        return jsonResponse({ ok: false, reason: "unexpected" }, 404);
      },
    });
    store.previewSubmission({
      text: "万安桥和普济桥是什么关系？",
      context: { ...studioContext(), projectRef: undefined },
      surface: "studio",
    });
    expect(store.getSnapshot().phase).toBe("preview");
    const result = await store.confirmPending(true);
    expect(result.ok).toBe(true);
    expect(result.taskId).toBe(TASK_A);
    expect(calls[0].input).toBe("/api/studio/projects");
    expect(calls[0].body).toMatchObject({
      project_id: "77777777-7777-4777-8777-777777777777",
      title: "万安桥和普济桥是什么关系？",
      scope: { auto_created: true },
    });
    expect(calls[1].input).toBe("/api/studio/research-tasks");
    expect(calls[1].body).toEqual({
      prompt: "万安桥和普济桥是什么关系？",
      topic: "generic",
      project_id: "77777777-7777-4777-8777-777777777777",
      idempotency_key: TASK_A,
    });
    expect(calls[2].input).toBe(`/api/studio/research-tasks/${TASK_A}/status`);
    expect(calls[2].init?.cache).toBe("no-store");
    expect(calls[3].input).toBe(`/api/studio/research-tasks/${TASK_A}/events`);
    const snapshot = store.getSnapshot();
    expect(snapshot.taskId).toBe(TASK_A);
    expect(snapshot.receipt?.simulated).toBe(false);
    expect(snapshot.receipt?.state).toBe("BLOCKED");
    expect(snapshot.receipt?.blockedReason).toContain("研究模型尚未接通");
    expect(snapshot.receipt?.nextAllowedActions).toEqual(["return_anchor"]);
    expect(snapshot.messages.map((m) => m.id)).toContain("user:" + TASK_A);
    expect(snapshot.messages.some((m) => m.id === "event:e2")).toBe(true);
    // 同一任务确认后再次确认不会重复创建
    await store.confirmPending(true);
    expect(calls.filter((call) => call.input === "/api/studio/research-tasks")).toHaveLength(1);
  });

  it("结果未知时保留同一幂等键，重试对账而不重复创建任务", async () => {    const researchCalls: Array<Record<string, unknown>> = [];
    let failFirst = true;
    const store = createLiveTaskStore({
      pollIntervalMs: 0,
      uuid: (() => {
        const ids = [TASK_A, REVISION_ID, "88888888-8888-4888-8888-888888888888"];
        return () => ids.shift() as string;
      })(),
      fetchImpl: async (input, init) => {
        const body = typeof init?.body === "string" ? JSON.parse(init.body) : undefined;
        if (input === "/api/studio/research-tasks") {
          researchCalls.push(body as Record<string, unknown>);
          if (failFirst) {
            failFirst = false;
            throw new TypeError("network timeout");
          }
          return jsonResponse({ ok: true, status: "done", task_id: TASK_A });
        }
        if (input.endsWith(`/${TASK_A}/status`)) return jsonResponse(statusPayload({ task: { status: "running" } }));
        if (input.endsWith(`/${TASK_A}/events`)) return jsonResponse(eventsPayload);
        return jsonResponse({ ok: false }, 404);
      },
    });
    store.previewSubmission({ text: "金泽古桥", context: studioContext(), surface: "studio" });
    const first = await store.confirmPending(true);
    expect(first).toEqual({ ok: false, reason: "unknown_commit" });
    expect(store.getSnapshot().pendingProposal).not.toBeNull();
    expect(store.getSnapshot().error).toContain("不会重复创建任务或计费");
    const second = await store.confirmPending(true);
    expect(second.ok).toBe(true);
    expect(second.taskId).toBe(TASK_A);
    expect(researchCalls).toHaveLength(2);
    expect(researchCalls[0].idempotency_key).toBe(researchCalls[1].idempotency_key);
    expect(researchCalls[0]).toEqual(researchCalls[1]);
    expect(store.getSnapshot().pendingProposal).toBeNull();
  });

  it("研究委托创建使用独立长超时，慢响应不误报为结果未知且不重复创建", async () => {
    const created: Array<Record<string, unknown>> = [];
    const store = createLiveTaskStore({
      pollIntervalMs: 0,
      requestTimeoutMs: 30,
      createTimeoutMs: 600,
      uuid: (() => {
        const ids = [TASK_A, REVISION_ID];
        return () => ids.shift() as string;
      })(),
      fetchImpl: async (input, init) => {
        if (input === "/api/studio/research-tasks") {
          created.push(JSON.parse(String(init?.body ?? "{}")));
          await new Promise<void>((resolve, reject) => {
            const signal = init?.signal;
            const timer = setTimeout(resolve, 140);
            signal?.addEventListener("abort", () => {
              clearTimeout(timer);
              reject(new Error("aborted"));
            });
          });
          return jsonResponse({ ok: true, status: "hold", task_id: TASK_A });
        }
        if (input.endsWith(`/${TASK_A}/status`)) return jsonResponse(statusPayload({ task: { status: "hold" } }));
        if (input.endsWith(`/${TASK_A}/events`)) return jsonResponse(eventsPayload);
        return jsonResponse({ ok: false }, 404);
      },
    });
    store.previewSubmission({ text: "慢响应的研究委托", context: studioContext(), surface: "studio" });
    const result = await store.confirmPending(true);
    expect(result).toEqual({ ok: true, taskId: TASK_A });
    expect(created).toHaveLength(1);
    expect(store.getSnapshot().taskId).toBe(TASK_A);
    expect(store.getSnapshot().error).toBeNull();
  });

  it("幂等冲突/业务拒绝清理待确认，不留下误发任务", async () => {
    const store = createLiveTaskStore({
      pollIntervalMs: 0,
      fetchImpl: async () => jsonResponse({ ok: false, reason: "STUDIO_RESEARCH_TASK_IDEMPOTENCY_CONFLICT" }, 409),
    });
    store.previewSubmission({ text: "古桥", context: studioContext(), surface: "studio" });
    const result = await store.confirmPending(true);
    expect(result.ok).toBe(false);
    expect(store.getSnapshot().pendingProposal).toBeNull();
    expect(store.getSnapshot().taskId).toBeNull();
    expect(store.getSnapshot().error).toContain("同一委托标识已用于不同请求");
  });

  it("登录失效（401）清理私有任务投影并停止读取", async () => {
    const store = createLiveTaskStore({ pollIntervalMs: 0, fetchImpl: async () => jsonResponse({ ok: false, reason: "login_required" }, 401) });
    store.previewSubmission({ text: "古桥", context: studioContext(), surface: "studio" });
    const result = await store.confirmPending(true);
    expect(result.ok).toBe(false);
    expect(result.reason).toBe("login_required");
    expect(store.getSnapshot().taskId).toBeNull();
    expect(store.getSnapshot().error).toContain("登录状态已失效");
  });

  it("撤权/异主（403/404）读取状态时清除回执并停止轮询", async () => {
    const store = createLiveTaskStore({
      pollIntervalMs: 0,
      fetchImpl: async (input) => {
        if (input.endsWith(`/${TASK_A}/status`)) return jsonResponse({ ok: false, reason: "forbidden" }, 403);
        return jsonResponse({ ok: false }, 404);
      },
    });
    store.adoptTask(TASK_A, "studio");
    await new Promise((r) => setTimeout(r, 5));
    expect(store.getSnapshot().taskId).toBeNull();
    expect(store.getSnapshot().receipt).toBeNull();
    expect(store.getSnapshot().error).toContain("无权读取该任务");
  });
});

describe("STC-06 TaskReceipt 映射规则（§13.6.1）", () => {
  it("运行中只显示 RUNNING；完成后已有业务结果+已结算回执才 COMPLETED", () => {
    const running = deriveLiveTaskView({
      taskId: TASK_A,
      surface: "studio",
      status: statusPayload({ task: { status: "running" } }),
      events: eventsPayload,
    });
    expect(running?.receipt.state).toBe("RUNNING");
    expect(running?.receipt.simulated).toBe(false);
    expect(running?.receipt.taskId).toBe(TASK_A);
    expect(running?.receipt.executionReceiptRefs).toEqual([]);
    expect(running?.receipt.checkpointRef).toBeNull();

    const done = deriveLiveTaskView({
      taskId: TASK_A,
      surface: "studio",
      status: statusPayload({
        task: {
          status: "done",
          checkpoint: {
            decision: { verdict: "answered", materials: [{ id: "m1" }, { id: "m2" }] },
            studio: { brief_asset_ref: { asset_id: ASSET_ID, revision_id: REVISION_ID, revision_no: 1 } },
            materialRead: { state: "CURRENT" },
          },
        },
        receipts: [{ receipt_id: RECEIPT_ID, kind: "checkpoint", stage: "D04", status: "settled" }],
        next_allowed_actions: ["open_result", "return_anchor", "drop_table"],
      }),
    });
    expect(done?.receipt.state).toBe("COMPLETED");
    expect(done?.receipt.progress).toContain("2 条可读材料");
    expect(done?.receipt.nextAllowedActions).toEqual(["open_result", "return_anchor"]);
    expect(done?.receipt.checkpointRef).toEqual({
      checkpointId: RECEIPT_ID,
      kind: "m5_checkpoint",
      ref: `study_asset_receipts/${RECEIPT_ID}`,
      simulated: false,
    });
    expect(done?.receipt.resultRefs).toEqual([
      { dataMode: "LIVE", type: "research_brief", id: ASSET_ID, revision: REVISION_ID, sourceSurface: "studio" },
    ]);
  });

  it("已完成但无已结算回执为 PARTIAL；材料待核验为 WAITING_INPUT；未知状态为 BLOCKED", () => {
    const partial = deriveLiveTaskView({
      taskId: TASK_A,
      surface: "studio",
      status: statusPayload({
        task: { status: "done", checkpoint: { decision: { verdict: "answered", materials: [] }, materialRead: { state: "CURRENT" } } },
        receipts: [{ receipt_id: RECEIPT_ID, kind: "checkpoint", stage: "D04", status: "hold" }],
      }),
    });
    expect(partial?.receipt.state).toBe("PARTIAL");
    expect(partial?.receipt.checkpointRef?.checkpointId).toBe(RECEIPT_ID);

    const materialHold = deriveLiveTaskView({
      taskId: TASK_A,
      surface: "studio",
      status: statusPayload({
        task: { status: "done", checkpoint: { materialRead: { state: "HOLD", reason: "MATERIAL_REVOKED_OR_CHANGED" } } },
      }),
    });
    expect(materialHold?.receipt.state).toBe("WAITING_INPUT");
    expect(materialHold?.receipt.progress).toContain("部分材料已被撤回或内容已变化");

    const unknown = deriveLiveTaskView({
      taskId: TASK_A,
      surface: "studio",
      status: statusPayload({ task: { status: "weird" } }),
    });
    expect(unknown?.receipt.state).toBe("BLOCKED");
    expect(unknown?.receipt.blockedReason).toContain("未知任务状态");

    const noDecision = deriveLiveTaskView({
      taskId: TASK_A,
      surface: "studio",
      status: statusPayload({ task: { status: "done", checkpoint: {} } }),
    });
    expect(noDecision?.receipt.state).toBe("BLOCKED");
  });

  it("拒绝任务标识不一致、ok=false 或非 UUID 的输入，不构造任何回执", () => {
    expect(deriveLiveTaskView({ taskId: TASK_B, surface: "studio", status: statusPayload() })).toBeNull();
    expect(deriveLiveTaskView({ taskId: TASK_A, surface: "studio", status: { ok: false } })).toBeNull();
    expect(deriveLiveTaskView({ taskId: "not-a-uuid", surface: "studio", status: statusPayload() })).toBeNull();
    expect(deriveLiveTaskView({ taskId: TASK_A, surface: "studio", status: null })).toBeNull();
  });

  it("服务端可执行动作投影不提供未支持的动作", () => {
    const settled = [{ receipt_id: RECEIPT_ID, kind: "checkpoint", status: "settled" }];
    expect(computeResearchNextAllowedActions({
      status: "done",
      checkpoint: { decision: { verdict: "answered" }, materialRead: { state: "CURRENT" } },
    }, settled)).toEqual(["open_result", "return_anchor"]);
    expect(computeResearchNextAllowedActions({
      status: "done",
      checkpoint: { decision: { verdict: "answered" }, materialRead: { state: "HOLD" } },
    }, settled)).toEqual(["return_anchor"]);
    expect(computeResearchNextAllowedActions({
      status: "done",
      checkpoint: { decision: { verdict: "answered" } },
    }, [])).toEqual(["return_anchor"]);
    expect(computeResearchNextAllowedActions({ status: "hold", checkpoint: {} }, [])).toEqual(["return_anchor"]);
    expect(computeResearchNextAllowedActions({ status: "running", checkpoint: {} }, [])).toEqual([]);
    expect(computeResearchNextAllowedActions({ status: "??", checkpoint: {} }, [])).toEqual([]);
  });
});

describe("STC-06 Live 用户暂停/停止（WP-G4-04 验收：不得自动重启）", () => {
  it("用户已停止时派生 STOPPED，说明不会自动重启并保留历史", () => {
    const view = deriveLiveTaskView({
      taskId: TASK_A,
      surface: "studio",
      status: {
        ...statusPayload({
          task: { status: "hold", checkpoint: { userState: "STOPPED", holdReason: "research_prerequisites" } },
          next_allowed_actions: ["return_anchor"],
        }),
        user_state: "STOPPED",
      },
      events: {
        ok: true,
        events: [{ id: "e9", stage: "studio", event: "user_stopped", payload: {}, created_at: "2026-12-22T00:00:02.000Z" }],
      },
    });
    expect(view?.receipt.state).toBe("STOPPED");
    expect(view?.receipt.progress).toContain("不会自动重启");
    expect(view?.receipt.blockedReason).toBeUndefined();
    expect(view?.receipt.nextAllowedActions).toEqual(["return_anchor"]);
    expect(view?.messages.some((m) => m.text.includes("你已停止该研究任务"))).toBe(true);
  });

  it("用户已暂停时派生 WAITING_INPUT，不冒充运行或完成", () => {
    const view = deriveLiveTaskView({
      taskId: TASK_A,
      surface: "studio",
      status: {
        ...statusPayload({
          task: { status: "hold", checkpoint: { userState: "PAUSED" } },
        }),
        user_state: "PAUSED",
      },
      events: {
        ok: true,
        events: [{ id: "e8", stage: "studio", event: "user_paused", payload: {}, created_at: "2026-12-22T00:00:02.000Z" }],
      },
    });
    expect(view?.receipt.state).toBe("WAITING_INPUT");
    expect(view?.receipt.progress).toContain("你已暂停该研究任务");
    expect(view?.messages.some((m) => m.text.includes("也不会自动重启"))).toBe(true);
  });

  it("停止后刷新只读状态与事件，不调用暂停/停止/恢复或重建任务", async () => {
    const calls: string[] = [];
    const store = createLiveTaskStore({
      pollIntervalMs: 0,
      fetchImpl: async (input) => {
        calls.push(String(input));
        if (String(input).endsWith(`/${TASK_A}/status`)) {
          return jsonResponse({
            ...statusPayload({ task: { status: "hold", checkpoint: { userState: "STOPPED" } }, next_allowed_actions: ["return_anchor"] }),
            user_state: "STOPPED",
          });
        }
        if (String(input).endsWith(`/${TASK_A}/events`)) return jsonResponse(eventsPayload);
        return jsonResponse({ ok: false }, 404);
      },
    });
    store.adoptTask(TASK_A, "studio");
    await new Promise((r) => setTimeout(r, 10));
    await store.refresh();
    expect(store.getSnapshot().receipt?.state).toBe("STOPPED");
    expect(calls.some((c) => /resume|pause|\/stop/i.test(c))).toBe(false);
    expect(calls.every((c) => c.endsWith(`/${TASK_A}/status`) || c.endsWith(`/${TASK_A}/events`))).toBe(true);
  });
});

describe("STC-06 Live 轮询/恢复/跨面订阅边界", () => {
  it("并发刷新只发一份状态订阅请求；网络失败保留最后真实回执，恢复后清错", async () => {
    let releaseStatus: (value: Response) => void = () => {};
    let statusCalls = 0;
    let mode: "hold" | "fail" | "done" = "hold";
    const store = createLiveTaskStore({
      pollIntervalMs: 0,
      fetchImpl: async (input) => {
        if (input.endsWith(`/${TASK_A}/status`)) {
          statusCalls += 1;
          if (mode === "fail") throw new TypeError("offline");
          if (mode === "done") {
            return jsonResponse(statusPayload({
              task: { status: "done", checkpoint: { decision: { verdict: "answered", materials: [{ id: "m1" }] }, materialRead: { state: "CURRENT" } } },
              receipts: [{ receipt_id: RECEIPT_ID, kind: "checkpoint", status: "settled" }],
              next_allowed_actions: ["open_result", "return_anchor"],
            }));
          }
          return new Promise<Response>((resolveStatus) => {
            releaseStatus = resolveStatus;
          });
        }
        return jsonResponse(eventsPayload);
      },
    });
    store.adoptTask(TASK_A, "studio");
    await new Promise((r) => setTimeout(r, 0));
    expect(statusCalls).toBe(1);
    const second = store.refresh();
    expect(statusCalls).toBe(1);
    releaseStatus(jsonResponse(statusPayload()));
    await second;
    await new Promise((r) => setTimeout(r, 0));
    expect(store.getSnapshot().receipt?.state).toBe("RUNNING");

    mode = "fail";
    await store.refresh();
    expect(store.getSnapshot().receipt?.state).toBe("RUNNING");
    expect(store.getSnapshot().error).toContain("已保留最后一次真实回执");

    mode = "done";
    await store.refresh();
    expect(store.getSnapshot().receipt?.state).toBe("COMPLETED");
    expect(store.getSnapshot().error).toBeNull();
    expect(store.getSnapshot().lastReadAt).not.toBeNull();
  });

  it("已有跟踪任务时不被工作面 taskRef 覆盖；进入 Demo 可清理私有投影", async () => {
    const store = createLiveTaskStore({
      pollIntervalMs: 0,
      fetchImpl: async (input) => {
        if (input.endsWith(`/${TASK_A}/status`)) {
          return jsonResponse(statusPayload({ task: { status: "running" } }));
        }
        return jsonResponse(eventsPayload);
      },
    });
    store.adoptTask(TASK_A, "studio");
    await new Promise((r) => setTimeout(r, 0));
    store.adoptTask(TASK_B, "studio");
    expect(store.getSnapshot().taskId).toBe(TASK_A);
    store.clear();
    expect(store.getSnapshot().taskId).toBeNull();
    expect(store.getSnapshot().receipt).toBeNull();
    expect(store.getSnapshot().messages).toEqual([]);
  });

  it("Host 可见状态在有真实回执时按回执派生，无任务时不伪造 RUNNING/COMPLETED", () => {
    expect(computeMohenVisibleState({
      mode: "LIVE", open: false, presentation: "overlay", taskState: null, muted: false, autoHint: true, hint: null,
    })).toBe("QUIET");
    expect(computeMohenVisibleState({
      mode: "LIVE", open: false, presentation: "overlay", taskState: "RUNNING", muted: false, autoHint: true, hint: null,
    })).toBe("RUNNING");
    expect(computeMohenVisibleState({
      mode: "LIVE", open: false, presentation: "overlay", taskState: "COMPLETED", muted: false, autoHint: true, hint: null,
    })).toBe("RESULT");
  });

  it("六工作面适配器的 subscribeTaskState 都接入同一 Live 任务订阅，Studio 适配器提供真实 taskRef", () => {
    const surfaces: Array<[string, string]> = [
      ["apps/web/app/components/HomeDiscoveryStage.tsx", "subscribeLiveTaskState"],
      ["apps/web/app/explore/ExploreWorkbench.tsx", "subscribeLiveTaskState"],
      ["apps/web/app/studio/StudioWorkbench.tsx", "subscribeLiveTaskState"],
      ["apps/web/app/watch/WatchGallery.tsx", "subscribeLiveTaskState"],
      ["apps/web/app/admin/AdminWorkbench.tsx", "subscribeLiveTaskState"],
      ["apps/web/app/personal/PersonalSpaceWorkbench.tsx", "subscribeLiveTaskState"],
    ];
    for (const [file, symbol] of surfaces) {
      const content = src(file);
      expect(content).toContain(`subscribeTaskState: (listener) => ${symbol}(listener)`);
      expect(content).toContain(`import { ${symbol} }`);
    }
    const studio = src("apps/web/app/studio/StudioWorkbench.tsx");
    expect(studio).toContain('type: "research_task"');
    expect(studio).toContain("researchTaskIdRef");
  });
});
