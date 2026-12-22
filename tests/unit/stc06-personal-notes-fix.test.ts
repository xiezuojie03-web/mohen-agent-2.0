import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseNotePatch } from "../../apps/web/lib/personal-note-patch";
import { createPersonalObjectsRepository } from "../../packages/data-access/src/personal-objects-repository.mjs";

// STC-04 / STC-06 REMEDIATION §3：Personal 札记免手填 UUID 与清空风险修复。
// - note_body 受表约束（not null 且非空），显式清空必须拒绝，不能静默保留旧值后报「已保存」；
// - note_title 可显式清空（缺省=不修改，present null/空串=清空）；
// - 新建札记从本人作品修订选择，不再手填 UUID。

const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");
const NOTE = "55555555-5555-4555-8555-555555555555";
const STATUS = new Set(["DRAFT", "SAVED", "HIDDEN"]);

function fakePool(handler: (sql: string, params: unknown[]) => { rows: unknown[] }) {
  const calls: Array<{ sql: string; params: unknown[] }> = [];
  const client = {
    async query(sql: string, params: unknown[] = []) {
      calls.push({ sql, params });
      if (sql === "select control.current_app_user_id()::text as user_id") {
        return { rows: [{ user_id: "11111111-1111-4111-8111-111111111111" }] };
      }
      if (sql === "begin" || sql === "commit" || sql === "rollback") return { rows: [] };
      if (/set_config|set local role/.test(sql)) return { rows: [] };
      return handler(sql, params);
    },
    release() {},
  };
  return { pool: { connect: async () => client }, calls };
}

describe("parseNotePatch（PATCH 字段语义）", () => {
  it("缺省字段不修改；显式清空标题允许；显式清空或空白正文明确拒绝", () => {
    expect(parseNotePatch({}, STATUS)).toEqual({ ok: true, fields: {} });
    expect(parseNotePatch({ expected_version: 1 }, STATUS)).toEqual({ ok: true, fields: {} });
    expect(parseNotePatch({ note_title: null }, STATUS)).toEqual({ ok: true, fields: { noteTitle: null } });
    expect(parseNotePatch({ note_title: "  " }, STATUS)).toEqual({ ok: true, fields: { noteTitle: null } });
    expect(parseNotePatch({ note_title: " 新标题 ", note_body: " 新正文 ", note_status: "SAVED" }, STATUS))
      .toEqual({ ok: true, fields: { noteTitle: "新标题", noteBody: "新正文", noteStatus: "SAVED" } });
    for (const bad of [
      { note_body: null },
      { note_body: "" },
      { note_body: "   " },
      { note_body: 123 },
      { note_title: 123 },
      { note_status: "DELETED" },
      { note_status: "OTHER" },
    ]) {
      expect(parseNotePatch(bad, STATUS), JSON.stringify(bad)).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    }
  });

  it("PATCH 路由使用 parseNotePatch，不再把清空正文静默当作未提供", () => {
    const route = src("apps/web/app/api/personal/action-notes/[noteId]/route.ts");
    expect(route).toContain("parseNotePatch");
    expect(route).toContain("noteBody: parsed.fields.noteBody");
    expect(route).not.toContain("typeof input.note_body === \"string\" ? input.note_body.trim() : null");
    expect(route).toBeTruthy();
  });
});

describe("repository.updateNote（显式清空语义）", () => {
  it("用布尔标志区分「不修改」与「显式清空」，body 仅在有值时写入", async () => {
    const handler = (sql: string) => {
      if (/update personal\.personal_action_notes/i.test(sql)) return { rows: [] };
      return { rows: [] };
    };
    const { pool, calls } = fakePool(handler);
    const repository = createPersonalObjectsRepository(pool);
    await expect(
      repository.updateNote("signed-session-attestation", NOTE, { noteTitle: null, noteBody: "新正文", expectedVersion: 3 }),
    ).rejects.toThrow();

    const call = calls.find((item) => /update personal\.personal_action_notes/i.test(item.sql));
    expect(call).toBeTruthy();
    expect(call!.sql).toContain("case when $6::boolean then $2::text else note_title end");
    expect(call!.sql).toContain("case when $7::boolean then $3::text else note_body end");
    expect(call!.params[0]).toBe(NOTE);
    expect(call!.params[1]).toBeNull();
    expect(call!.params[2]).toBe("新正文");
    expect(call!.params[4]).toBe(3);
    expect(call!.params[5]).toBe(true);
    expect(call!.params[6]).toBe(true);
  });

  it("未提供的字段保持不修改（标志为 false）", async () => {
    const { pool, calls } = fakePool(() => ({ rows: [] }));
    const repository = createPersonalObjectsRepository(pool);
    await expect(
      repository.updateNote("signed-session-attestation", NOTE, { noteTitle: null, expectedVersion: 1 }),
    ).rejects.toThrow();
    const call = calls.find((item) => /update personal\.personal_action_notes/i.test(item.sql));
    expect(call!.params[5]).toBe(true);
    expect(call!.params[6]).toBe(false);
  });
});

describe("Live 札记界面（免手填 UUID 与清空提示）", () => {
  const ui = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");

  it("新建札记从本人作品修订选择，不再手填UUID输入框", () => {
    expect(ui).toContain("札记关联作品修订");
    expect(ui).toContain("sourceOptions");
    expect(ui).toContain("live.works");
    expect(ui).toContain("/api/studio/works");
    expect(ui).not.toContain('aria-label="札记源作品 ID"');
    expect(ui).not.toContain('aria-label="札记源修订 ID"');
    expect(ui).not.toContain("work_id（UUID）");
    expect(ui).not.toContain("revision_id（UUID）");
  });

  it("正文清空明确提示并阻止保存，不再发送 note_body:null 后报已保存", () => {
    expect(ui).not.toContain("note_body: editBody.trim() || null");
    expect(ui).toContain("note_body: bodyText");
    expect(ui).toContain("札记正文不能为空");
    expect(ui).toContain("如需移除整条札记请使用删除");
    expect(ui).toContain("disabled={busy || !editBody.trim()}");
  });

  it("标题清空走显式 null，可提交为清空标题（缺省不再混淆）", () => {
    expect(ui).toContain("note_title: editTitle.trim() || null");
  });
});
