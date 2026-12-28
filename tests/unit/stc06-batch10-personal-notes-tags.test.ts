import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  signDatabaseSessionToken: vi.fn(),
  listTagAssignments: vi.fn(),
  createRepository: vi.fn(),
}));

vi.mock("../../apps/web/lib/session", () => ({ getSession: mocks.getSession }));
vi.mock("../../apps/web/lib/auth", () => ({ signDatabaseSessionToken: mocks.signDatabaseSessionToken }));
vi.mock("@mohen/data-access", () => ({
  createPersonalObjectsRepository: mocks.createRepository,
  getNodePgPool: () => ({}),
  PERSONAL_OBJECT_REASONS: [],
}));

import { createPersonalObjectsRepository } from "../../packages/data-access/src/personal-objects-repository.mjs";
import { GET as tagAssignmentsGet } from "../../apps/web/app/api/personal/tag-assignments/route";

const PRINCIPAL = "22222222-2222-4222-8222-222222222222";
const NOTE = "99999999-9999-4999-8999-999999999999";
const TAG = "33333333-3333-4333-8333-333333333333";
const ASSIGNMENT = "44444444-4444-4444-8444-444444444444";
const TARGET = "55555555-5555-4555-8555-555555555555";

const NOTE_ROW = {
  id: NOTE, target_source_type: "work_revision", target_source_id: TARGET,
  target_source_revision: TARGET, note_title: "标题", note_body: "正文",
  note_status: "SAVED", visibility: "PRIVATE", row_version: "3",
  created_at: "2026-12-08 10:00:00+00", updated_at: "2026-12-08 10:00:00+00", deleted_at: null,
};

function fakePool(handler: (sql: string, params: unknown[]) => { rows: unknown[] }, actorId = "11111111-1111-4111-8111-111111111111") {
  const calls: Array<{ sql: string; params: unknown[] }> = [];
  const client = {
    async query(sql: string, params: unknown[] = []) {
      calls.push({ sql, params });
      if (sql === "select control.current_app_user_id()::text as user_id") {
        return { rows: [{ user_id: actorId }] };
      }
      if (/from identity\.ensure_current_principal\(\)/i.test(sql)) return { rows: [{ principal_id: PRINCIPAL }] };
      return handler(sql, params);
    },
    release() {},
  };
  return { pool: { connect: async () => client }, calls };
}

describe("STC-06 Batch-10 WP-G6-02-S6-SUP-01 札记无变化保存不增版", () => {
  it("UPDATE 仅在有效字段确有差异时执行并递增版本；CAS 与 Owner 作用域保留", async () => {
    const { pool, calls } = fakePool((sql) => {
      if (/update personal\.personal_action_notes/i.test(sql)) return { rows: [{ ...NOTE_ROW, row_version: "4", updated_at: "2026-12-28 10:00:00+00" }] };
      return { rows: [] };
    });
    const note = await createPersonalObjectsRepository(pool).updateNote("signed-session", NOTE, {
      noteTitle: "标题", noteBody: "正文（改）", noteStatus: "SAVED", expectedVersion: 3,
    });
    expect(note.rowVersion).toBe(4);
    const update = calls.find((c) => /update personal\.personal_action_notes/i.test(c.sql));
    expect(update).toBeDefined();
    expect(update!.sql).toContain("note_title is distinct from $2::text");
    expect(update!.sql).toContain("note_body is distinct from $3::text");
    expect(update!.sql).toContain("coalesce($4::text, note_status) is distinct from note_status");
    expect(update!.sql).toContain("row_version = $5::bigint");
    expect(update!.sql).toContain("principal_id = identity.current_app_principal_id()");
    expect(calls.filter((c) => /update personal\.personal_action_notes/i.test(c.sql))).toHaveLength(1);
  });

  it("以当前版本提交相同有效内容：不执行任何 UPDATE，回读当前行，row_version/updated_at 保持不变", async () => {
    const { pool, calls } = fakePool((sql) => {
      if (/^update personal\.personal_action_notes/i.test(sql.trim())) return { rows: [] };
      if (/^select .* from personal\.personal_action_notes/i.test(sql.trim())) return { rows: [NOTE_ROW] };
      return { rows: [] };
    });
    const note = await createPersonalObjectsRepository(pool).updateNote("signed-session", NOTE, {
      noteTitle: "标题", noteBody: "正文", noteStatus: "SAVED", expectedVersion: 3,
    });
    expect(note.rowVersion).toBe(3);
    expect(note.updatedAt).toBe("2026-12-08 10:00:00+00");
    const updates = calls.filter((c) => /update personal\.personal_action_notes/i.test(c.sql));
    // 唯一 UPDATE 被差异条件挡住（0 行），随后只读回读，不再发起第二次写。
    expect(updates).toHaveLength(1);
    expect(updates[0].sql).toContain("is distinct from");
    const select = calls.find((c) => /^select .* from personal\.personal_action_notes/i.test(c.sql.trim()));
    expect(select!.sql).toContain("principal_id = identity.current_app_principal_id()");
    expect(calls.some((c) => /insert|delete from/i.test(c.sql))).toBe(false);
  });

  it("旧版本仍按 CAS 拒绝：版本不符且无同版本行时 VERSION_CONFLICT；对象不存在/异主 RESOURCE_NOT_FOUND", async () => {
    const conflict = fakePool((sql) => {
      if (/^update personal\.personal_action_notes/i.test(sql.trim())) return { rows: [] };
      if (/^select 1 from personal\.personal_action_notes/i.test(sql.trim())) return { rows: [{ "?column?": 1 }] };
      if (/^select .* from personal\.personal_action_notes/i.test(sql.trim())) return { rows: [] };
      return { rows: [] };
    });
    await expect(createPersonalObjectsRepository(conflict.pool).updateNote("signed-session", NOTE, {
      noteTitle: "标题", noteBody: "正文", noteStatus: "SAVED", expectedVersion: 2,
    })).rejects.toThrow("VERSION_CONFLICT");

    const missing = fakePool(() => ({ rows: [] }));
    await expect(createPersonalObjectsRepository(missing.pool).updateNote("signed-session", NOTE, {
      noteTitle: "标题", noteBody: "正文", noteStatus: "SAVED", expectedVersion: 3,
    })).rejects.toThrow("RESOURCE_NOT_FOUND");
  });
});

describe("STC-06 Batch-10 WP-G6-02-S6-SUP-02 标签真实分配关系（只读）", () => {
  it("listTagAssignments 只读 SELECT，按 Owner 作用域并映射 tagId/targetType/targetId", async () => {
    const { pool, calls } = fakePool((sql) => {
      if (/from personal\.personal_tag_assignments/i.test(sql)) {
        return { rows: [{ id: ASSIGNMENT, tag_id: TAG, target_type: "ACTION_NOTE", target_id: TARGET }] };
      }
      return { rows: [] };
    });
    const rows = await createPersonalObjectsRepository(pool).listTagAssignments("signed-session");
    expect(rows).toEqual([{ id: ASSIGNMENT, tagId: TAG, targetType: "ACTION_NOTE", targetId: TARGET }]);
    const select = calls.find((c) => /from personal\.personal_tag_assignments/i.test(c.sql));
    expect(select!.sql).toContain("principal_id = identity.current_app_principal_id()");
    expect(select!.sql).not.toMatch(/insert|update|delete/i);
  });

  it("GET /api/personal/tag-assignments：匿名 401 AUTH_REQUIRED；本人 200 只返回自有分配（no-store）", async () => {
    mocks.listTagAssignments.mockReset();
    mocks.createRepository.mockReset();
    mocks.createRepository.mockReturnValue({ listTagAssignments: mocks.listTagAssignments });

    mocks.getSession.mockResolvedValue(null);
    const anon = await tagAssignmentsGet();
    expect(anon.status).toBe(401);
    expect(await anon.json()).toMatchObject({ ok: false, reason: "AUTH_REQUIRED" });

    mocks.getSession.mockResolvedValue({ uid: "u1", r: ["member"] });
    mocks.signDatabaseSessionToken.mockReturnValue("db-token");
    mocks.listTagAssignments.mockResolvedValue([{ id: ASSIGNMENT, tagId: TAG, targetType: "ACTION_NOTE", targetId: TARGET }]);
    const ok = await tagAssignmentsGet();
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toContain("no-store");
    expect(await ok.json()).toEqual({
      ok: true,
      assignments: [{ id: ASSIGNMENT, tagId: TAG, targetType: "ACTION_NOTE", targetId: TARGET }],
    });
  });
});

describe("STC-06 Batch-10 个人空间界面源码约束（标签分配可见 + 无变化保存提示）", () => {
  const src = readFileSync(resolve(process.cwd(), "apps/web/app/personal/PersonalSpaceWorkbench.tsx"), "utf8");

  it("标签面板不再写“已读取的标签”，展示真实分配关系并区分读取失败/未关联/已关联", () => {
    expect(src).not.toContain("只呈现你已经读取的标签");
    expect(src).toContain('sub="标签目录与真实分配关系；不代表兴趣推断，也不表示已读"');
    expect(src).toContain('/api/personal/tag-assignments');
    expect(src).toContain("未关联任何对象");
    expect(src).toContain("已关联 ${assigned.length} 个对象");
    expect(src).toContain("关联关系读取失败（不当作没有关联）");
    expect(src).toContain("查看目录不等于已读，本区不设已读状态");
  });

  it("札记保存提示区分无变化与真实变更，不再无条件宣称版本递增", () => {
    expect(src).not.toContain("札记已保存（CAS 版本递增）");
    expect(src).toContain("内容未变化：版本与更新时间保持不变（未递增版本、不产生无变化新版本）");
    expect(src).toContain("札记已保存（仅实际变更才增一版；旧版本仍按 CAS 拒绝）");
    expect(src).toContain("expected_version: note.rowVersion");
  });
});
