// STC-06 Batch-01 / WP-G1-04 隔离测试：研究任务 status/events/resume 的对象级授权与
// 用户 PAUSE/STOP 终态语义（Task→Project→主体带范围；恢复只一次；重试不重复执行）。
import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ queryRows: vi.fn(), queryValue: vi.fn(), run: vi.fn() }));
const researchMod = vi.hoisted(() => ({ runResearch: vi.fn(), resolveTopic: (t: unknown) => (t === "jinze" ? "jinze" : "generic") }));
vi.mock("../../packages/data-access/src/index.mjs", () => db);
vi.mock("../../apps/web/lib/mohen-agent/research", () => researchMod);
vi.mock("../../apps/web/lib/studio-production", () => ({ triggerProduction: vi.fn(), getProductionBlocker: vi.fn() }));
vi.mock("../../apps/web/lib/studio-assets", () => ({ studioAssetStore: vi.fn() }));

import {
  getTaskEvents, getTaskReceipts, getTaskStatus, pauseResearchTask, resumeResearchTask, stopResearchTask,
} from "../../apps/web/lib/studio-research";

const TASK = "123e4567-e89b-42d3-a456-426614174001";
const OWNER = "123e4567-e89b-42d3-a456-426614174002";
const PROJECT = "123e4567-e89b-42d3-a456-426614174003";
const OTHER = "123e4567-e89b-42d3-a456-426614174004";
const studio = { project_id: PROJECT };
const decision = { verdict: "partial", materials: [], gaps: ["synthetic"], confidence: 0.5 };
const researchResult = { decision, degraded: false, researchLeads: [] };

beforeEach(() => {
  vi.resetAllMocks();
  db.queryRows.mockResolvedValue([]);
  db.run.mockResolvedValue(undefined);
  researchMod.runResearch.mockResolvedValue(researchResult);
});

describe("WP-G1-04 带范围的读取（Task→Project→主体）", () => {
  it("getTaskEvents 按 owner 与 ACTIVE 项目范围查询事件，不按裸 task_id 读取", async () => {
    db.queryRows.mockResolvedValueOnce([{ id: "e1", stage: "studio", event: "task_created", payload: {}, created_at: "t" }]);
    const events = await getTaskEvents(TASK, OWNER);
    expect(events).toHaveLength(1);
    const [sql, params] = db.queryRows.mock.calls[0];
    expect(sql).toContain("join public.research_tasks t on t.task_id = e.task_id");
    expect(sql).toContain("t.owner_user_id = :'owner'");
    expect(sql).toContain("p.owner_user_id = t.owner_user_id");
    expect(sql).toContain("p.lifecycle_status = 'ACTIVE'");
    expect(params).toEqual({ id: TASK, owner: OWNER });
  });

  it("getTaskEvents 对非可信主体标识直接返回空，不触发查询", async () => {
    expect(await getTaskEvents(TASK, "not-a-uuid")).toEqual([]);
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("getTaskStatus 带 Owner 范围时查询自带 owner/project 过滤，无匹配返回 null", async () => {
    db.queryRows.mockResolvedValueOnce([]);
    expect(await getTaskStatus(TASK, "server-token", OWNER)).toBeNull();
    const [sql, params] = db.queryRows.mock.calls[0];
    expect(sql).toContain("t.owner_user_id = :'owner'");
    expect(sql).toContain("studio.projects p");
    expect(params).toEqual({ id: TASK, owner: OWNER });
  });

  it("getTaskReceipts 带 Owner 范围时 join 任务 Owner 与 ACTIVE 项目", async () => {
    db.queryRows.mockResolvedValueOnce([{ receipt_id: "r1" }]);
    await getTaskReceipts(TASK, OWNER);
    const [sql, params] = db.queryRows.mock.calls[0];
    expect(sql).toContain("join public.research_tasks t on t.task_id = r.task_id");
    expect(sql).toContain("t.owner_user_id = :'owner'");
    expect(sql).toContain("p.lifecycle_status = 'ACTIVE'");
    expect(params).toEqual({ id: TASK, owner: OWNER });
  });
});

describe("WP-G1-04 恢复（resumeResearchTask）对象绑定与不重复执行", () => {
  it("缺少可信主体时拒绝恢复且不查询/不执行", async () => {
    const result = await resumeResearchTask(TASK);
    expect(result).toMatchObject({ status: "hold", holdReason: "task_not_accessible" });
    expect(db.queryRows).not.toHaveBeenCalled();
    expect(researchMod.runResearch).not.toHaveBeenCalled();
  });

  it("异主/停用项目读不到任务（带范围查询无行）且不执行", async () => {
    db.queryRows.mockResolvedValueOnce([]);
    const result = await resumeResearchTask(TASK, undefined, "server-token", undefined, OWNER);
    expect(result).toMatchObject({ status: "hold", holdReason: "not_hold" });
    const [sql, params] = db.queryRows.mock.calls[0];
    expect(sql).toContain("t.owner_user_id = :'owner'");
    expect(sql).toContain("p.lifecycle_status = 'ACTIVE'");
    expect(params).toEqual({ id: TASK, owner: OWNER });
    expect(researchMod.runResearch).not.toHaveBeenCalled();
  });

  it("恢复校验中的 recoveryOwnerId 与当前主体不一致时拒绝", async () => {
    const result = await resumeResearchTask(TASK, undefined, "server-token", OTHER, OWNER);
    expect(result).toMatchObject({ status: "hold", holdReason: "task_not_accessible" });
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("用户 STOPPED 的任务永久拒绝恢复，不写 checkpoint、不执行", async () => {
    db.queryRows.mockResolvedValueOnce([{
      prompt: "prior", topic: "generic",
      checkpoint: { studio, holdReason: "research_prerequisites", holdAt: { toolId: "llm-understand" }, budgetSpent: 0, reserved: 0, ceiling: 8, userState: "STOPPED", userStateAt: "t", userStateBy: OWNER },
    }]);
    const result = await resumeResearchTask(TASK, undefined, "server-token", undefined, OWNER);
    expect(result).toMatchObject({ status: "hold", holdReason: "task_stopped" });
    expect(researchMod.runResearch).not.toHaveBeenCalled();
    expect(db.queryRows).toHaveBeenCalledTimes(1);
  });

  it("用户 PAUSED 的任务可从原检查点恢复一次，续跑声明清除 userState", async () => {
    db.queryRows
      .mockResolvedValueOnce([{
        prompt: "prior", topic: "generic",
        checkpoint: { studio, holdReason: "research_prerequisites", holdAt: { toolId: "llm-understand" }, budgetSpent: 0, reserved: 0, ceiling: 8, userState: "PAUSED", userStateAt: "t", userStateBy: OWNER },
      }])
      .mockResolvedValueOnce([{ task_id: TASK }]);
    const result = await resumeResearchTask(TASK, undefined, "server-token", undefined, OWNER);
    expect(result.status).toBe("done");
    expect(researchMod.runResearch).toHaveBeenCalledTimes(1);
    const claim = db.queryRows.mock.calls[1];
    expect(claim[0]).toContain("status = 'hold'");
    expect(claim[0]).toContain("checkpoint = :'expected'::jsonb");
    const next = JSON.parse(claim[1].next);
    expect(next.userState).toBeUndefined();
    expect(next.userStateAt).toBeUndefined();
    expect(next.userStateBy).toBeUndefined();
    expect(next.holdReason).toBe("resume_claimed");
  });

  it("执行不确定保留预留时拒绝自动续跑（先对账、不重复扣费）", async () => {
    db.queryRows.mockResolvedValueOnce([{
      prompt: "prior", topic: "generic",
      checkpoint: { studio, holdReason: "execution_uncertain", holdAt: { toolId: "llm-understand" }, budgetSpent: 0, reserved: 1, ceiling: 8, retry_requires_reconciliation: true },
    }]);
    const result = await resumeResearchTask(TASK, undefined, "server-token", undefined, OWNER);
    expect(result).toMatchObject({ status: "hold", holdReason: "reconciliation_required" });
    expect(researchMod.runResearch).not.toHaveBeenCalled();
    expect(db.queryRows).toHaveBeenCalledTimes(1);
  });

  it("同一暂停检查点已被并发续跑领取时返回 task_state_conflict 且不重复执行", async () => {
    db.queryRows
      .mockResolvedValueOnce([{ prompt: "prior", topic: "generic", checkpoint: { studio, holdReason: "budget", holdAt: { toolId: "llm-understand" }, budgetSpent: 0, reserved: 0, ceiling: 8 } }])
      .mockResolvedValueOnce([]);
    const result = await resumeResearchTask(TASK, undefined, "server-token", undefined, OWNER);
    expect(result).toMatchObject({ status: "hold", holdReason: "task_state_conflict" });
    expect(researchMod.runResearch).not.toHaveBeenCalled();
  });
});

describe("WP-G1-04 用户 PAUSE/STOP（与系统 HOLD 分离）", () => {
  const holdRow = (overrides: Record<string, unknown> = {}) => ({
    status: "hold",
    checkpoint: { studio, holdReason: "research_prerequisites", holdAt: { toolId: "llm-understand" }, budgetSpent: 0, reserved: 0, ceiling: 8, ...overrides },
  });
  const updateSql = () => db.queryRows.mock.calls.find(([sql]: [string]) => /update public\.research_tasks/.test(sql));

  it("非 Owner / 越界查询无行时 pause/stop 都拒绝且不写", async () => {
    db.queryRows.mockResolvedValueOnce([]);
    expect(await pauseResearchTask(TASK, OWNER)).toEqual({ ok: false, reason: "task_not_accessible" });
    const [sql, params] = db.queryRows.mock.calls[0];
    expect(sql).toContain("t.owner_user_id = :'owner'");
    expect(sql).toContain("p.lifecycle_status = 'ACTIVE'");
    expect(params).toEqual({ id: TASK, owner: OWNER });
    expect(db.queryRows).toHaveBeenCalledTimes(1);

    db.queryRows.mockResolvedValueOnce([]);
    expect(await stopResearchTask(TASK, OWNER)).toEqual({ ok: false, reason: "task_not_accessible" });
    expect(db.queryRows).toHaveBeenCalledTimes(2);
    expect(db.run).not.toHaveBeenCalled();
  });

  it("done 任务不能暂停或停止（task_not_hold）", async () => {
    db.queryRows.mockResolvedValueOnce([{ status: "done", checkpoint: { studio } }]);
    expect(await pauseResearchTask(TASK, OWNER)).toEqual({ ok: false, reason: "task_not_hold" });
    expect(db.run).not.toHaveBeenCalled();
  });

  it("系统 HOLD 任务可被用户主动暂停：写 userState 并追加 user_paused 事件", async () => {
    db.queryRows
      .mockResolvedValueOnce([holdRow()])
      .mockResolvedValueOnce([{ task_id: TASK }]);
    const result = await pauseResearchTask(TASK, OWNER);
    expect(result).toMatchObject({ ok: true, userState: "PAUSED", replayed: false });
    const update = updateSql();
    expect(update[0]).toContain("status = 'hold'");
    expect(update[0]).toContain("checkpoint = :'expected'::jsonb");
    expect(update[1]).toMatchObject({ id: TASK, owner: OWNER });
    expect(JSON.parse(update[1].next)).toMatchObject({ userState: "PAUSED", userStateBy: OWNER });
    expect(JSON.parse(update[1].expected)).toMatchObject({ holdReason: "research_prerequisites" });
    const event = db.run.mock.calls.find(([sql]: [string]) => sql.includes("research_events"));
    expect(event[1]).toMatchObject({ id: TASK, stage: "studio", event: "user_paused" });
  });

  it("重复暂停幂等回放，不重复写 checkpoint 或事件", async () => {
    db.queryRows.mockResolvedValueOnce([holdRow({ userState: "PAUSED" })]);
    expect(await pauseResearchTask(TASK, OWNER)).toEqual({ ok: true, userState: "PAUSED", replayed: true });
    expect(updateSql()).toBeUndefined();
    expect(db.run).not.toHaveBeenCalled();
  });

  it("暂停之后并发状态变化导致 CAS 未确认时返回 task_state_conflict 且不写事件", async () => {
    db.queryRows
      .mockResolvedValueOnce([holdRow()])
      .mockResolvedValueOnce([]);
    expect(await pauseResearchTask(TASK, OWNER)).toEqual({ ok: false, reason: "task_state_conflict" });
    expect(db.run).not.toHaveBeenCalled();
  });

  it("用户停止写入 STOPPED 终态并追加 user_stopped 事件（terminal）", async () => {
    db.queryRows
      .mockResolvedValueOnce([holdRow()])
      .mockResolvedValueOnce([{ task_id: TASK }]);
    expect(await stopResearchTask(TASK, OWNER)).toMatchObject({ ok: true, userState: "STOPPED", replayed: false });
    const update = updateSql();
    expect(JSON.parse(update[1].next)).toMatchObject({ userState: "STOPPED", userStateBy: OWNER });
    const event = db.run.mock.calls.find(([sql]: [string]) => sql.includes("research_events"));
    expect(event[1]).toMatchObject({ event: "user_stopped" });
    expect(JSON.parse(event[1].payload)).toMatchObject({ user_state: "STOPPED", terminal: true });
  });

  it("重复停止幂等回放；已停止后暂停被拒（task_stopped）", async () => {
    db.queryRows
      .mockResolvedValueOnce([holdRow({ userState: "STOPPED" })])
      .mockResolvedValueOnce([holdRow({ userState: "STOPPED" })]);
    expect(await stopResearchTask(TASK, OWNER)).toEqual({ ok: true, userState: "STOPPED", replayed: true });
    expect(await pauseResearchTask(TASK, OWNER)).toEqual({ ok: false, reason: "task_stopped" });
    expect(db.run).not.toHaveBeenCalled();
  });

  it("已暂停的任务仍可被用户停止（保留历史、转终态）", async () => {
    db.queryRows
      .mockResolvedValueOnce([holdRow({ userState: "PAUSED" })])
      .mockResolvedValueOnce([{ task_id: TASK }]);
    expect(await stopResearchTask(TASK, OWNER)).toMatchObject({ ok: true, userState: "STOPPED", replayed: false });
    const event = db.run.mock.calls.find(([sql]: [string]) => sql.includes("research_events"));
    expect(JSON.parse(event[1].payload)).toMatchObject({ previous_user_state: "PAUSED", user_state: "STOPPED" });
  });
});
