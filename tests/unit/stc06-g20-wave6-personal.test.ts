import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createPersonalGrantRepository } from "../../packages/data-access/src/personal-grant-repository.mjs";
import { createPersonalObjectsRepository } from "../../packages/data-access/src/personal-objects-repository.mjs";

// STC-06 波次6（Batch-04 Host部分、10—12、17个人恢复部分、19；STC-01/04/05）隔离反例：
// 只补既有 API/字段投影与 Live 札记交互，不新增表/列/迁移/API、不开放 Grant 激活、
// 不接通 P1-02/E-04 Live Runtime（保持诚实 NOT_CONNECTED）。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

const GRANT = "44444444-4444-4444-8444-444444444444";
const NOTE = "55555555-5555-4555-8555-555555555555";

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

describe("STC-06 Wave-6 WP-G6-01 授权摘要补全 data_scope / consent_basis", () => {
  it("Grant list 读取既有字段并投影，不含推断默认值", async () => {
    const dataScope = {
      data_categories: [],
      source_types: ["work_revision"],
      resource_refs: [],
      include_user_authored_content: false,
    };
    const { pool, calls } = fakePool((sql) => {
      if (/from personal\.personal_data_grants order by/i.test(sql)) {
        return {
          rows: [{
            grant_id: GRANT, grantee_type: "AGENT", grantee_ref: "agent:demo",
            scope_mode: "EXACT_RESOURCE", data_scope: dataScope, purpose_code: "research_summary",
            allowed_actions: ["READ"], status: "REQUESTED", consent_basis: "owner-confirmed",
            issued_at: null, expires_at: null, revoked_at: null, revocation_reason: null,
            policy_version: "policy-1", grant_version: "1", supersedes_grant_id: null, audit_ref: GRANT,
          }],
        };
      }
      return { rows: [] };
    });
    const grants = await createPersonalGrantRepository(pool).list("signed-session");

    expect(grants).toHaveLength(1);
    expect(grants[0].scopeMode).toBe("EXACT_RESOURCE");
    expect(grants[0].dataScope).toEqual(dataScope);
    expect(grants[0].consentBasis).toBe("owner-confirmed");
    expect(grants[0].status).toBe("REQUESTED");
    const query = calls.find((call) => /from personal\.personal_data_grants order by/i.test(call.sql));
    expect(query?.sql).toMatch(/data_scope/);
    expect(query?.sql).toMatch(/consent_basis/);
  });

  it("授权页呈现范围明细与同意依据，缺失时仍标「未在摘要中提供」；Approve 继续 503 HOLD", () => {
    const ui = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(ui).toContain("grant.dataScope");
    expect(ui).toContain("grant.consentBasis");
    expect(ui).toContain("未在摘要中提供");
    expect(ui).toContain("这是授权申请，尚未生效；默认 DENY");
    const approve = src("apps/web/app/api/personal/grants/[grantId]/approve/route.ts");
    expect(approve).toContain("GRANT_ACTIVATION_HOLD");
    expect(approve).toContain("503");
  });
});

describe("STC-06 Wave-6 WP-G6-02 札记正文读取与 Live 创建/编辑/删除接线", () => {
  it("listNotes 返回本人札记正文；写操作仍经可信 Principal 与 CAS", async () => {
    const { pool, calls } = fakePool((sql) => {
      if (/from personal\.personal_action_notes where deleted_at is null/i.test(sql)) {
        return {
          rows: [{
            id: NOTE, target_source_type: "work_revision", target_source_id: GRANT,
            target_source_revision: GRANT, note_title: "标题", note_body: "我写下的正文",
            note_status: "SAVED", visibility: "PRIVATE", row_version: "1",
            created_at: "2026-12-21 00:00:00+00", updated_at: "2026-12-21 00:00:00+00", deleted_at: null,
          }],
        };
      }
      return { rows: [] };
    });
    const notes = await createPersonalObjectsRepository(pool).listNotes("signed-session");

    expect(notes).toHaveLength(1);
    expect(notes[0].noteBody).toBe("我写下的正文");
    expect(notes[0].rowVersion).toBe(1);
    const query = calls.find((call) => /from personal\.personal_action_notes where deleted_at is null/i.test(call.sql));
    expect(query?.sql).toMatch(/note_body/);
    expect(query?.sql).not.toMatch(/principal_id\s*=\s*\$|owner_user_id\s*=\s*\$/);
  });

  it("Live 札记界面接既有 POST/PATCH/DELETE，带 expected_version，不提交 Owner、不新建表/API", () => {
    const ui = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(ui).toContain('"/api/personal/action-notes"');
    expect(ui).toContain("`/api/personal/action-notes/${note.id}`");
    expect(ui).toContain('"PATCH"');
    expect(ui).toContain('"DELETE"');
    expect(ui).toContain("expected_version");
    expect(ui).toContain("新建札记");
    expect(ui).toContain("notesExpanded");
    expect(ui).toContain("查看全部");
    expect(ui).not.toMatch(/owner_user_id\s*:/);
    const notesRoute = src("apps/web/app/api/personal/action-notes/route.ts");
    expect(notesRoute).toContain("hasOwnerOverride");
    expect(notesRoute).toContain("PRINCIPAL_MISMATCH");
  });
});

describe("STC-06 Wave-6 Host Live 诚实边界（P1-02/E-04 未授权保持 NOT_CONNECTED）", () => {
  it("唯一 Host Provider 在 Live 下连接恒 NOT_CONNECTED，且不自行构造事件/回执", () => {
    const host = src("apps/web/app/lib/mohen/host-context.tsx");
    expect(host).toContain('mode === "DEMO" ? "DEMO_ADAPTER" : "NOT_CONNECTED"');
    expect(host).toContain("P1-02/E-04");
    expect(host).toContain("LIVE_HOLD_REASON");
    expect(host).toContain('if (mode !== "DEMO" || !adapterRef.current) return;');
  });

  it("Host 面板 Live 提交只提示未发送、不请求 /api/mohen/*，保留输入不回显凭据", () => {
    const ui = src("apps/web/app/components/MohenHost.tsx");
    expect(ui).toContain("未发送：墨痕当前无法接收请求，这段内容只留在本页面。");
    expect(ui).toContain("墨痕输入（当前未接通）");
    expect(ui).toContain("发送（未接通）");
    expect(ui).not.toMatch(/fetch\(\s*["'`]\/api\/mohen/);
  });

  it("研究任务 status/events 保持对象 Owner 私有与 no-store", () => {
    const status = src("apps/web/app/api/studio/research-tasks/[id]/status/route.ts");
    expect(status).toContain('canAccess("public.research_tasks", id, session.uid, false)');
    expect(status).toContain('"cache-control":"no-store"');
    const events = src("apps/web/app/api/studio/research-tasks/[id]/events/route.ts");
    expect(events).toContain('guardRoute(params, "public.research_tasks", true)');
    expect(events).toContain('"cache-control": "no-store"');
  });
});
