import { describe, expect, it } from "vitest";
import {
  createPersonalExperienceRepository,
  PERSONAL_RESUME_READY_SURFACES,
} from "../../packages/data-access/src/personal-experience-repository.mjs";
import { createPersonalResumeSourceRegistry } from "../../apps/web/lib/personal-resume-source-registry";

// STC-06 Batch-17 / WP-G6-04 · PER-008 / PER-009 / PER-010 / PER-011 / XWK-010：
// recoverResumeItem 与 createResumeItem 的 Repository 级运行时行为（隔离 fake pool，不连接数据库）：
// - 逐次按 principal_id = identity.current_app_principal_id() 锁定本人行，跨主体 404 RESOURCE_NOT_FOUND；
// - JOURNEY 版本漂移阻断但不置 SOURCE_INVALID；Journey 删除置 SOURCE_INVALID 且后续不静默复活；
// - WATCH 版本漂移阻断不置 SOURCE_INVALID，撤权/资格失效（markInvalid）置 SOURCE_INVALID 且不复活；
// - EXP / STUDIO 未启用适配器：创建直接拒绝（不触库）、存量恢复一律 BLOCKED SOURCE_NOT_READY；
// - READY 只返回最小引用与适配器标记（不含源正文/playhead），带 row_version CAS 与幂等回执。

const PRINCIPAL_ID = "11111111-1111-4111-8111-111111111111";
const ITEM_ID = "22222222-2222-4222-8222-222222222222";
const JOURNEY_ID = "33333333-3333-4333-8333-333333333333";
const WORK_ID = "44444444-4444-4444-8444-444444444444";
const REV_ID = "55555555-5555-4555-8555-555555555555";
const KEY_1 = "66666666-6666-4666-8666-666666666666";

interface FakeState {
  item: Record<string, unknown>;
  principalMatches?: boolean;
  journeyRow?: { row_version: string; deleted: boolean } | null;
  replayReceipt?: { receipt_id: string; request_digest: string; resource_type: string } | null;
  concurrentWriteOnUpdate?: boolean;
}

function baseItem(surface = "JOURNEY") {
  if (surface === "WATCH") {
    return {
      id: ITEM_ID,
      source_surface: "WATCH",
      source_type: "work_revision",
      source_id: WORK_ID,
      source_revision: REV_ID,
      checkpoint_ref: {
        work_id: WORK_ID,
        revision_id: REV_ID,
        device_scope: "b17_unit",
        watch_session_version: 3,
      },
      focus_ref: null,
      recovery_summary: "继续上次观看",
      next_step: null,
      return_anchor: { surface: "watch", path: `/watch?work=${WORK_ID}&revision=${REV_ID}`, viewKey: "watch" },
      resume_status: "ACTIVE",
      row_version: "1",
    };
  }
  return {
    id: ITEM_ID,
    source_surface: surface,
    source_type: surface === "JOURNEY" ? "journey" : surface.toLowerCase() + "_ref",
    source_id: JOURNEY_ID,
    source_revision: surface === "JOURNEY" ? "1" : "7",
    checkpoint_ref: { journey_id: JOURNEY_ID, journey_revision: 1 },
    focus_ref: null,
    recovery_summary: "继续旅程线索整理",
    next_step: "回到旅程节点",
    return_anchor: { surface: "personal", path: `/personal?region=journey&journey=${JOURNEY_ID}`, viewKey: "journey" },
    resume_status: "ACTIVE",
    row_version: "1",
  };
}

function makeFakePool(state: FakeState) {
  const events: Array<{ eventType: string; refs: unknown }> = [];
  const receipts: Array<{ resourceType: string }> = [];
  const resumeUpdates: Array<string> = [];
  let poolConnects = 0;
  const client = {
    released: false,
    async query(sqlRaw: string, params: unknown[] = []) {
      const sql = sqlRaw.replace(/\s+/g, " ").trim();
      if (sql === "begin" || sql === "commit" || sql === "rollback" || sql.startsWith("set local role") || sql.startsWith("select set_config")) {
        return { rows: [] };
      }
      if (sql.includes("select control.current_app_user_id()::text as user_id")) {
        return { rows: [{ user_id: PRINCIPAL_ID }] };
      }
      if (sql.includes("identity.ensure_current_principal()")) {
        return { rows: [{ principal_id: PRINCIPAL_ID }] };
      }
      if (sql.startsWith("select receipt_id::text as receipt_id") && sql.includes("personal.write_receipts")) {
        return { rows: state.replayReceipt ? [state.replayReceipt] : [] };
      }
      if (sql.startsWith("insert into personal.write_receipts")) {
        receipts.push({ resourceType: String(params[3]) });
        return { rows: [{ receipt_id: "77777777-7777-4777-8777-777777777777" }] };
      }
      if (sql.startsWith("insert into personal.domain_events")) {
        events.push({ eventType: String(params[4]), refs: params[7] });
        return { rows: [] };
      }
      if (sql.includes("from personal.resume_items where resume_item_id = $1::uuid") && sql.endsWith("for update")) {
        if (state.principalMatches === false) return { rows: [] };
        return { rows: [state.item] };
      }
      if (sql.includes("from personal.journeys where journey_id = $1::uuid and principal_id = $2::uuid")) {
        expect(params[1]).toBe(PRINCIPAL_ID);
        return { rows: state.journeyRow ? [state.journeyRow] : [] };
      }
      if (sql.startsWith("update personal.resume_items set resume_status")) {
        resumeUpdates.push(String(params[1]));
        if (state.concurrentWriteOnUpdate) return { rows: [] };
        state.item = { ...state.item, resume_status: params[1], row_version: String(Number(state.item.row_version) + 1) };
        return { rows: [state.item] };
      }
      if (sql.startsWith("update personal.resume_items set last_recovered_at")) {
        resumeUpdates.push("READY_CAS");
        if (state.concurrentWriteOnUpdate || Number(params[1]) !== Number(state.item.row_version)) return { rows: [] };
        state.item = { ...state.item, row_version: String(Number(state.item.row_version) + 1) };
        return { rows: [state.item] };
      }
      throw new Error("UNEXPECTED_SQL: " + sql.slice(0, 120));
    },
    release() {
      this.released = true;
    },
  };
  const pool = {
    async connect() {
      poolConnects += 1;
      return client;
    },
  };
  return { pool, events, receipts, resumeUpdates, connects: () => poolConnects };
}

describe("Batch-17 Personal Resume 运行时恢复重核（Repository 行为）", () => {
  it("JOURNEY 版本一致 → READY，仅返回最小引用上下文与 adapter 标记并递增 row_version", async () => {
    const state: FakeState = {
      item: baseItem("JOURNEY"),
      journeyRow: { row_version: "1", deleted: false },
    };
    const { pool, events, receipts } = makeFakePool(state);
    const repo = createPersonalExperienceRepository(pool as never);
    const registry = createPersonalResumeSourceRegistry();
    const result = await repo.recoverResumeItem("token-a", ITEM_ID, registry, KEY_1) as Record<string, any>;
    expect(result.status).toBe("READY");
    expect(result.row_version).toBe(2);
    expect(result.return_anchor).toEqual(state.item.return_anchor);
    expect(result.recovery_context.adapter).toBe("JOURNEY");
    expect(result.recovery_context.checkpoint_ref).toEqual({ journey_id: JOURNEY_ID, journey_revision: 1 });
    expect(JSON.stringify(result.recovery_context)).not.toContain("journey_state");
    expect(events.map((e) => e.eventType)).toEqual(["RECOVERY_READY"]);
    expect(receipts).toEqual([{ resourceType: "recovery_ready" }]);
  });

  it("JOURNEY 版本漂移 → BLOCKED SOURCE_REVISION_INVALID，不置 SOURCE_INVALID（不误判来源永久失效）", async () => {
    const state: FakeState = {
      item: baseItem("JOURNEY"),
      journeyRow: { row_version: "2", deleted: false },
    };
    const { pool, events } = makeFakePool(state);
    const repo = createPersonalExperienceRepository(pool as never);
    const result = await repo.recoverResumeItem("token-a", ITEM_ID, createPersonalResumeSourceRegistry(), KEY_1) as Record<string, any>;
    expect(result.status).toBe("BLOCKED");
    expect(result.reason_code).toBe("SOURCE_REVISION_INVALID");
    expect(result.recovery_context).toBeUndefined();
    expect(result.return_anchor).toEqual(state.item.return_anchor);
    expect(state.item.resume_status).toBe("ACTIVE");
    expect(events[0].eventType).toBe("RECOVERY_BLOCKED");
  });

  it("JOURNEY 来源删除 → SOURCE_INVALID 持久化；即使后续误插同名行也不静默复活", async () => {
    const state: FakeState = {
      item: baseItem("JOURNEY"),
      journeyRow: { row_version: "1", deleted: true },
    };
    const { pool } = makeFakePool(state);
    const repo = createPersonalExperienceRepository(pool as never);
    const registry = createPersonalResumeSourceRegistry();
    const r1 = await repo.recoverResumeItem("token-a", ITEM_ID, registry, KEY_1) as Record<string, any>;
    expect(r1.status).toBe("BLOCKED");
    expect(r1.reason_code).toBe("CHECKPOINT_INVALID");
    expect(state.item.resume_status).toBe("SOURCE_INVALID");

    // 恢复同名行后再次 recover：SOURCE_INVALID 短路，不调用来源验证，仍阻断
    state.journeyRow = { row_version: "1", deleted: false };
    const r2 = await repo.recoverResumeItem("token-a", ITEM_ID, registry, "88888888-8888-4888-8888-888888888888") as Record<string, any>;
    expect(r2.status).toBe("BLOCKED");
    expect(r2.reason_code).toBe("RECOVERY_BLOCKED");
    expect(state.item.resume_status).toBe("SOURCE_INVALID");
  });

  it("跨主体读取/恢复被 principal_id 谓词拦截 → RESOURCE_NOT_FOUND，不写事件", async () => {
    const state: FakeState = { item: baseItem("JOURNEY"), principalMatches: false };
    const { pool, events, receipts } = makeFakePool(state);
    const repo = createPersonalExperienceRepository(pool as never);
    await expect(repo.recoverResumeItem("token-peer", ITEM_ID, createPersonalResumeSourceRegistry(), KEY_1))
      .rejects.toThrow("RESOURCE_NOT_FOUND");
    expect(events).toHaveLength(0);
    expect(receipts).toHaveLength(0);
    expect(state.item.row_version).toBe("1");
  });

  it("WATCH 来源版本推进（非资格撤权）→ BLOCKED SOURCE_REVISION_INVALID 且保留 ACTIVE；资格撤权 markInvalid → SOURCE_INVALID", async () => {
    const stateVersion: FakeState = { item: baseItem("WATCH") };
    const v = makeFakePool(stateVersion);
    const repoV = createPersonalExperienceRepository(v.pool as never);
    const regV = createPersonalResumeSourceRegistry({
      verifySource: async () => ({ ok: false, reasonCode: "SOURCE_REVISION_INVALID" }),
    });
    const r1 = await repoV.recoverResumeItem("token-a", ITEM_ID, regV, KEY_1) as Record<string, any>;
    expect(r1.status).toBe("BLOCKED");
    expect(r1.reason_code).toBe("SOURCE_REVISION_INVALID");
    expect(stateVersion.item.resume_status).toBe("ACTIVE");

    const stateRevoked: FakeState = { item: baseItem("WATCH") };
    const rv = makeFakePool(stateRevoked);
    const repoR = createPersonalExperienceRepository(rv.pool as never);
    const regR = createPersonalResumeSourceRegistry({
      verifySource: async () => ({ ok: false, reasonCode: "SOURCE_REVISION_INVALID", markInvalid: true }),
    });
    const r2 = await repoR.recoverResumeItem("token-a", ITEM_ID, regR, KEY_1) as Record<string, any>;
    expect(r2.status).toBe("BLOCKED");
    expect(stateRevoked.item.resume_status).toBe("SOURCE_INVALID");
  });

  it("EXP / STUDIO 未启用来源：创建直接 SOURCE_NOT_READY 且不建立数据库连接；存量行恢复返回 BLOCKED SOURCE_NOT_READY", async () => {
    expect(PERSONAL_RESUME_READY_SURFACES).toEqual(["JOURNEY", "WATCH"]);
    for (const surface of ["EXP", "STUDIO"]) {
      const state: FakeState = {
        item: { ...baseItem(surface), checkpoint_ref: { ref: "legacy" } },
      };
      const { pool, connects, events } = makeFakePool(state);
      const repo = createPersonalExperienceRepository(pool as never);
      const registry = createPersonalResumeSourceRegistry();
      await expect(repo.createResumeItem("token-a", {
        sourceSurface: surface,
        sourceRef: { sourceType: "exp_ref", sourceId: "abc", sourceRevision: "1" },
        checkpointRef: { ref: "legacy" },
        recoverySummary: "不应允许创建",
        returnAnchor: { surface: "explore", path: "/explore", viewKey: "exp" },
        idempotencyKey: KEY_1,
      }, registry)).rejects.toThrow("SOURCE_NOT_READY");
      expect(connects()).toBe(0);

      const r = await repo.recoverResumeItem("token-a", ITEM_ID, registry, KEY_1) as Record<string, any>;
      expect(r.status).toBe("BLOCKED");
      expect(r.reason_code).toBe("SOURCE_NOT_READY");
      expect(state.item.resume_status).toBe("ACTIVE");
      expect(events).toHaveLength(1);
    }
  });

  it("恢复 READY 更新受 row_version CAS 保护：并发写入导致 CAS 失败抛 VERSION_CONFLICT", async () => {
    const state: FakeState = {
      item: baseItem("JOURNEY"),
      journeyRow: { row_version: "1", deleted: false },
      concurrentWriteOnUpdate: true,
    };
    const { pool } = makeFakePool(state);
    const repo = createPersonalExperienceRepository(pool as never);
    await expect(repo.recoverResumeItem("token-a", ITEM_ID, createPersonalResumeSourceRegistry(), KEY_1))
      .rejects.toThrow("VERSION_CONFLICT");
  });
});
