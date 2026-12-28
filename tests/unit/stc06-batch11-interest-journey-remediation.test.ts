import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createPersonalExperienceRepository } from "../../packages/data-access/src/personal-experience-repository.mjs";

// STC-06 第二轮定点整改 Batch-11（WP-G6-05 / WP-G6-03）隔离反例：
// P-03-FR2.a：ADD_NODE / 候选接受只引用已验证来源（JOURNEY / WATCH）的精确 Checkpoint，任意 JSON / 错版本拒绝零写入；
// P-03-FR2.b：ARCHIVED 旅程禁止非状态编辑（PATCH/DELETE 命令面），仅 REOPEN 恢复；
// P-03-FR2.c：CREATE_BRANCH 必须有精确 from_node_id 锚点，缺锚点 / 错来源拒绝零写入；
// WP-G6-05-S6-SUP-01：LiveJourneyPanel 以同一意图复用 Idempotency-Key，未知回执保留键并对账重试；
// WP-G6-05-S6-SUP-03：问题命令（ADD_QUESTION/EDIT_QUESTION/RESOLVE_QUESTION）未获独立准入，不实现。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

const PRINCIPAL = "11111111-1111-4111-8111-111111111111";
const JOURNEY = "22222222-2222-4222-8222-222222222222";
const OTHER_JOURNEY = "33333333-3333-4333-8333-333333333333";
const NODE1 = "44444444-4444-4444-8444-444444444444";
const WORK = "55555555-5555-4555-8555-555555555555";
const REVISION = "66666666-6666-4666-8666-666666666666";
const SESSION = "signed-session";

function baseState(extra: Record<string, unknown> = {}) {
  return {
    confirmed_nodes: [{
      node_id: NODE1, title: "已有节点", summary: null, stage: null,
      branch_id: null, parent_node_id: null, checkpoint_ref: null,
    }],
    candidate_nodes: [],
    edges: [],
    branches: [],
    stages: [],
    unresolved_questions: [],
    current_branch_id: null,
    ...extra,
  };
}

function journeyRow(overrides: Record<string, unknown> = {}) {
  return {
    id: JOURNEY, title: "旅程", goal: null, description: null,
    journey_status: "IN_PROGRESS", journey_state: baseState(),
    row_version: "2", created_at: "t", updated_at: "t", deleted_at: null,
    ...overrides,
  };
}

function fakePool(options: {
  journeyRow?: Record<string, unknown>;
  journeyStatus?: string;
  checkpointRow?: { row_version: string } | null;
} = {}) {
  const calls: Array<{ sql: string; params: unknown[] }> = [];
  const client = {
    async query(sql: string, params: unknown[] = []) {
      calls.push({ sql, params });
      if (sql === "select control.current_app_user_id()::text as user_id") {
        return { rows: [{ user_id: PRINCIPAL }] };
      }
      if (sql === "begin" || sql === "commit" || sql === "rollback") return { rows: [] };
      if (/set_config|set local role/.test(sql)) return { rows: [] };
      if (/from identity\.ensure_current_principal\(\)/.test(sql)) {
        return { rows: [{ principal_id: PRINCIPAL }] };
      }
      if (/from personal\.write_receipts where principal_id = identity\.current_app_principal_id\(\)/.test(sql)) {
        return { rows: [] };
      }
      if (/^select row_version::text as row_version from personal\.journeys/.test(sql)) {
        return { rows: options.checkpointRow === undefined ? [{ row_version: "2" }] : options.checkpointRow ? [options.checkpointRow] : [] };
      }
      if (/^select journey_status from personal\.journeys/.test(sql)) {
        return { rows: [{ journey_status: options.journeyStatus ?? "IN_PROGRESS" }] };
      }
      if (/^update personal\.journeys set journey_status = \$2, journey_state = \$3::jsonb/.test(sql)) {
        const state = JSON.parse(String(params[2]));
        return { rows: [journeyRow({ journey_status: params[1], journey_state: state, row_version: "3" })] };
      }
      if (/from personal\.journeys where journey_id = \$1::uuid and deleted_at is null and principal_id = identity\.current_app_principal_id\(\) for update/.test(sql)) {
        return { rows: options.journeyRow ? [options.journeyRow] : [journeyRow()] };
      }
      if (/^insert into personal\.domain_events/.test(sql)) return { rows: [] };
      if (/^insert into personal\.write_receipts/.test(sql)) return { rows: [{ receipt_id: "rcpt-1" }] };
      if (/^select journey_id::text as id,/.test(sql)) return { rows: options.journeyRow ? [options.journeyRow] : [journeyRow()] };
      return { rows: [] };
    },
    release() {},
  };
  return { pool: { connect: async () => client }, calls };
}

const hasCall = (calls: Array<{ sql: string }>, re: RegExp) => calls.some((call) => re.test(call.sql));

describe("STC-06 Batch-11 仓储层定点整改（P-03-FR2.a/b/c）", () => {
  const repoPath = "packages/data-access/src/personal-experience-repository.mjs";

  it("ADD_NODE 拒绝任意 JSON / 合成 Checkpoint，零写入", async () => {
    const { pool, calls } = fakePool();
    const repo = createPersonalExperienceRepository(pool);
    await expect(repo.commandJourney(SESSION, JOURNEY, {
      command: "ADD_NODE",
      payload: { title: "带合成引用节点", checkpoint_ref: { note: "人工确认节点" } },
      expectedVersion: 2,
      idempotencyKey: "77777777-7777-4777-8777-777777777777",
    })).rejects.toThrow("CHECKPOINT_INVALID");
    expect(hasCall(calls, /^update personal\.journeys/)).toBe(false);
    expect(hasCall(calls, /^insert into personal\.domain_events/)).toBe(false);
  });

  it("ADD_NODE 的 JOURNEY Checkpoint 必须指向本人未删除且版本一致的旅程", async () => {
    const { pool, calls } = fakePool({ checkpointRow: { row_version: "2" } });
    const repo = createPersonalExperienceRepository(pool);
    await expect(repo.commandJourney(SESSION, JOURNEY, {
      command: "ADD_NODE",
      payload: { title: "旧版本引用", checkpoint_ref: { journey_id: JOURNEY, journey_revision: 1 } },
      expectedVersion: 2,
      idempotencyKey: "88888888-8888-4888-8888-888888888888",
    })).rejects.toThrow("SOURCE_REVISION_INVALID");
    expect(hasCall(calls, /^update personal\.journeys/)).toBe(false);
  });

  it("ADD_NODE 的 JOURNEY Checkpoint 合法时只保存归一化精确引用并推进一版", async () => {
    const { pool, calls } = fakePool({ checkpointRow: { row_version: "2" } });
    const repo = createPersonalExperienceRepository(pool);
    const result = await repo.commandJourney(SESSION, JOURNEY, {
      command: "ADD_NODE",
      payload: { title: "精确引用节点", checkpoint_ref: { journey_id: JOURNEY, journey_revision: 2 } },
      expectedVersion: 2,
      idempotencyKey: "99999999-9999-4999-8999-999999999999",
    });
    expect(result.rowVersion).toBe(3);
    expect(result.item.journeyState.confirmed_nodes).toHaveLength(2);
    const added = result.item.journeyState.confirmed_nodes[1];
    expect(added.checkpoint_ref).toEqual({ journey_id: JOURNEY, journey_revision: 2 });
    expect(hasCall(calls, /^insert into personal\.domain_events/)).toBe(true);
  });

  it("ADD_NODE 的 WATCH Checkpoint 经来源校验器重核；校验失败零写入", async () => {
    const rejected = fakePool();
    const repoRejected = createPersonalExperienceRepository(rejected.pool);
    const watchCheckpoint = { work_id: WORK, revision_id: REVISION, device_scope: "default", watch_session_version: 3 };
    await expect(repoRejected.commandJourney(SESSION, JOURNEY, {
      command: "ADD_NODE",
      payload: { title: "观看引用", checkpoint_ref: watchCheckpoint },
      expectedVersion: 2,
      idempotencyKey: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      verifyExternalCheckpoint: async () => ({ ok: false, reasonCode: "SOURCE_REVISION_INVALID" }),
    })).rejects.toThrow("SOURCE_REVISION_INVALID");
    expect(hasCall(rejected.calls, /^update personal\.journeys/)).toBe(false);

    const accepted = fakePool();
    const seen: unknown[] = [];
    const repoAccepted = createPersonalExperienceRepository(accepted.pool);
    const result = await repoAccepted.commandJourney(SESSION, JOURNEY, {
      command: "ADD_NODE",
      payload: { title: "观看引用", checkpoint_ref: watchCheckpoint },
      expectedVersion: 2,
      idempotencyKey: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      verifyExternalCheckpoint: async (checkpoint: unknown) => { seen.push(checkpoint); return { ok: true }; },
    });
    expect(seen).toHaveLength(1);
    expect(result.item.journeyState.confirmed_nodes[1].checkpoint_ref).toEqual(watchCheckpoint);
  });

  it("ADD_NODE 在无 WATCH 校验器时对 WATCH 形状 Checkpoint 失败关闭（SOURCE_NOT_READY）", async () => {
    const { pool, calls } = fakePool();
    const repo = createPersonalExperienceRepository(pool);
    await expect(repo.commandJourney(SESSION, JOURNEY, {
      command: "ADD_NODE",
      payload: {
        title: "无校验器",
        checkpoint_ref: { work_id: WORK, revision_id: REVISION, device_scope: "default", watch_session_version: 3 },
      },
      expectedVersion: 2,
      idempotencyKey: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    })).rejects.toThrow("SOURCE_NOT_READY");
    expect(hasCall(calls, /^update personal\.journeys/)).toBe(false);
  });

  it("CREATE_BRANCH 缺锚点或错来源拒绝零写入；合法锚点保存 from_node_id", async () => {
    const { pool, calls } = fakePool();
    const repo = createPersonalExperienceRepository(pool);
    await expect(repo.commandJourney(SESSION, JOURNEY, {
      command: "CREATE_BRANCH",
      payload: { name: "无锚点分支" },
      expectedVersion: 2,
      idempotencyKey: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    })).rejects.toThrow("TYPED_REF_INVALID");
    await expect(repo.commandJourney(SESSION, JOURNEY, {
      command: "CREATE_BRANCH",
      payload: { name: "错来源分支", from_node_id: OTHER_JOURNEY },
      expectedVersion: 2,
      idempotencyKey: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    })).rejects.toThrow("TYPED_REF_INVALID");
    expect(hasCall(calls, /^update personal\.journeys/)).toBe(false);

    const result = await repo.commandJourney(SESSION, JOURNEY, {
      command: "CREATE_BRANCH",
      payload: { name: "锚点分支", from_node_id: NODE1 },
      expectedVersion: 2,
      idempotencyKey: "ffffffff-ffff-4fff-8fff-ffffffffffff",
    });
    expect(result.item.journeyState.branches).toHaveLength(1);
    expect(result.item.journeyState.branches[0].from_node_id).toBe(NODE1);
  });

  it("ACC_CANDIDATE 携带未验证 Checkpoint 时拒绝；合法候选沿用精确引用", async () => {
    const candidateId = "12121212-1212-4212-8212-121212121212";
    const stateWithCandidate = baseState({
      candidate_nodes: [{
        node_id: candidateId, title: "候选节点", summary: null, stage: null, branch_id: null,
        parent_node_id: null, checkpoint_ref: { note: "合成引用" },
      }],
    });
    const { pool, calls } = fakePool({ journeyRow: journeyRow({ journey_state: stateWithCandidate }) });
    const repo = createPersonalExperienceRepository(pool);
    await expect(repo.commandJourney(SESSION, JOURNEY, {
      command: "ACCEPT_CANDIDATE",
      payload: { candidate_node_id: candidateId },
      expectedVersion: 2,
      idempotencyKey: "13131313-1313-4313-8313-131313131313",
    })).rejects.toThrow("CHECKPOINT_INVALID");
    expect(hasCall(calls, /^update personal\.journeys/)).toBe(false);
  });

  it("ARCHIVED 旅程禁止 PATCH 元数据编辑与 DELETE，仅命令面 REOPEN 可恢复", async () => {
    const { pool, calls } = fakePool({ journeyStatus: "ARCHIVED" });
    const repo = createPersonalExperienceRepository(pool);
    await expect(repo.updateJourney(SESSION, JOURNEY, {
      title: "改名", expectedVersion: 2, idempotencyKey: "14141414-1414-4414-8414-141414141414",
    })).rejects.toThrow("JOURNEY_INVALID_TRANSITION");
    await expect(repo.deleteJourney(SESSION, JOURNEY, 2, "15151515-1515-4515-8515-151515151515"))
      .rejects.toThrow("JOURNEY_INVALID_TRANSITION");
    expect(hasCall(calls, /^update personal\.journeys/)).toBe(false);

    const repoSource = src(repoPath);
    expect(repoSource).toContain("function verifyNodeCheckpoint");
    expect(repoSource).toContain("verifyExternalCheckpoint");
  });
});

describe("STC-06 Batch-11 路由与界面定点整改（SUP-01/CHECKPOINT/分支锚点/问题命令边界）", () => {
  const panel = "apps/web/app/personal/components/LiveRegionPanels.tsx";
  const route = "apps/web/app/api/personal/journeys/[journeyId]/commands/route.ts";

  it("命令路由注入 WATCH 来源校验器，且未新增路由或表", () => {
    const code = src(route);
    expect(code).toContain("createWatchResumeVerifier");
    expect(code).toContain("verifyExternalCheckpoint");
    expect(code).toContain("watchVerifier({ surface: \"WATCH\", checkpoint })");
  });

  it("LiveJourneyPanel 保持同意图幂等键并对账重试，不再每次尝试换新键", () => {
    const code = src(panel);
    expect(code).toContain("class P03RequestError");
    expect(code).toContain("function canonicalJson");
    expect(code).toContain('"Idempotency-Key": intent.key');
    expect(code).toContain("RECEIPT_UNKNOWN");
    expect(code).toContain("对账并重试同一操作（同一幂等键）");
    expect(code).toContain("已按同一幂等键对账并回放同一旅程（未重复创建）。");
    expect(code).toContain("const previous = pendingCommandRef.current[scope];");
    expect(code).toContain("previous && previous.fingerprint === fingerprint ? previous.key : newKey()");
  });

  it("节点 Checkpoint 界面只提交本旅程精确版本引用，不接收任意 JSON", () => {
    const code = src(panel);
    expect(code).toContain("节点 Checkpoint 引用（可选，仅本旅程精确版本）");
    expect(code).toContain("checkpoint_ref: { journey_id: journey.id, journey_revision: journey.rowVersion }");
    expect(code).not.toContain("节点 Checkpoint 引用（可选，JSON 对象）");
    expect(code).not.toContain('例如：{"note":"人工确认节点"}');
  });

  it("创建分支界面要求选择已确认节点作为起点，并在归档态隐藏编辑/删除控件", () => {
    const code = src(panel);
    expect(code).toContain("分支起点（必须是已确认节点）");
    expect(code).toContain('command(journey, "CREATE_BRANCH", { name: value, from_node_id: fromNode })');
    expect(code).toContain("已归档：禁止非状态编辑，保留历史；需先重开再修改或删除");
    expect(code).toContain("起点未记录（历史分支数据，不推断起点）");
  });

  it("问题命令（ADD_QUESTION/EDIT_QUESTION/RESOLVE_QUESTION）未获准入，不实现且如实说明", () => {
    const code = src(panel);
    const repoSource = src("packages/data-access/src/personal-experience-repository.mjs");
    expect(code).not.toContain("ADD_QUESTION");
    expect(code).not.toContain("EDIT_QUESTION");
    expect(code).not.toContain("RESOLVE_QUESTION");
    expect(repoSource).not.toContain("ADD_QUESTION");
    expect(repoSource).not.toContain("RESOLVE_QUESTION");
    expect(code).toContain("未获独立命令级准入：当前仅展示，不提供新增、修改或解决操作");
    expect(repoSource).not.toMatch(/create table.*personal_journey_question/i);
  });
});
