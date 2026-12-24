import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  PERSONAL_EXPORT_CATEGORIES,
  PERSONAL_EXPORT_UNAVAILABLE_CATEGORIES,
  buildExportPackage,
} from "../../packages/data-access/src/personal-export-package.mjs";

// STC-06 Batch-12：WP-G6-07（XWK-007 Studio→Personal Reference 默认 / Copy 显式 / 读时重验 / 删除边界）
// 与 WP-G6-06（PER-022/PER-023 导出/删除纳入个人副本）。真实 RLS/GRANT/触发器/函数以隔离库与生产测试对象证据为准。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");
const migration = src("supabase/migrations/20261224120000_stc06_batch12_studio_personal_connection.sql");
const repo = src("packages/data-access/src/studio-personal-repository.mjs");
const studioUi = src("apps/web/app/studio/StudioWorkbench.tsx");
const personalUi = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");

describe("XWK-007 Studio→Personal 迁移边界（B3 §11.7.14）", () => {
  it("显式登记 Studio 来源类型（research_collection/reading_note），并保留未登记拒绝", () => {
    expect(migration).toContain("values ('studio_research_collection', true, true, true, true, true)");
    expect(migration).toContain("('studio_reading_note', true, true, true, true, true)");
    expect(migration).toMatch(/insert into personal\.typed_ref_registry/);
    expect(migration).toMatch(/on conflict \(source_type\) do update/);
  });

  it("assert_typed_ref 追加 Studio 精确 Revision 与 Project 归属（owner-only）校验", () => {
    expect(migration).toMatch(/create or replace function personal\.assert_typed_ref\(/);
    expect(migration).toContain("elsif p_source_type in ('studio_research_collection','studio_reading_note') then");
    expect(migration).toContain("p.owner_user_id = control.current_app_user_id()");
    expect(migration).toContain("SOURCE_NOT_VISIBLE");
    expect(migration).toContain("SOURCE_REVISION_INVALID");
    expect(migration).toMatch(/from studio\.asset_revisions r[\s\S]{0,160}revision_id = p_source_revision::uuid and r\.asset_id = p_source_id::uuid/);
  });

  it("读时重验函数 typed_ref_state 返回 VALID / SOURCE_REVISION_CHANGED / SOURCE_NOT_VISIBLE", () => {
    expect(migration).toMatch(/create or replace function personal\.typed_ref_state\(/);
    expect(migration).toContain("return 'VALID';");
    expect(migration).toContain("return 'SOURCE_REVISION_CHANGED';");
    expect(migration).toContain("return 'SOURCE_NOT_VISIBLE';");
    expect(migration).toContain("h.current_revision_id = p_source_revision::uuid");
    expect(migration).toContain("grant execute on function personal.typed_ref_state(text, text, text) to mohen_app_runtime;");
  });

  it("personal_copies 为独立 Personal-owned 副本，源权利 retain 必须显式 allowed（CHECK + 触发器）", () => {
    expect(migration).toMatch(/create table if not exists personal\.personal_copies/);
    expect(migration).toContain("constraint personal_copies_rights_check check (rights_snapshot->>'retain' = 'allowed')");
    expect(migration).toContain("constraint personal_copies_source_type_check check (source_type in ('studio_research_collection','studio_reading_note'))");
    expect(migration).toMatch(/create trigger personal_copies_typed_ref[\s\S]{0,160}personal\.enforce_personal_copy_write\(\)/);
    expect(migration).toContain("perform personal.assert_typed_ref(new.source_type, new.source_id, new.source_revision, 'saves');");
    expect(migration).toContain("raise exception 'SOURCE_RIGHTS_NOT_ALLOWED'");
    expect(migration).toContain("using (principal_id = identity.current_app_principal_id())");
  });

  it("Runtime 只获 SELECT/INSERT/UPDATE（无 DELETE）；用户级删除经 SECURITY DEFINER 仅清理本人副本", () => {
    expect(migration).toContain("grant select, insert, update on table personal.personal_copies to mohen_app_runtime;");
    expect(migration).not.toMatch(/grant[^;]*delete[^;]*on table personal\.personal_copies/i);
    expect(migration).not.toMatch(/grant[^;]*all[^;]*on table personal\.personal_copies/i);
    expect(migration).toMatch(/delete from personal\.personal_copies pc where pc\.principal_id = v_principal/);
    expect(migration).toContain("v_deleted := jsonb_set(v_deleted, '{copies}', to_jsonb(v_n));");
    expect(migration).toContain("has_table_privilege('mohen_app_runtime', 'personal.personal_copies', 'DELETE')");
  });

  it("不写 Studio/Knowledge/World/Publication 真源，不新增 Mapping 边或新 Mapping ID", () => {
    expect(migration).not.toMatch(/(insert\s+into|update\s+|delete\s+from|truncate)\s+(studio|world|knowledge|publication)\./i);
    expect(migration).not.toMatch(/insert\s+into\s+[a-z_]*mapping/i);
    expect(migration).not.toMatch(/create\s+table[^;]*mapping/i);
    expect(migration).toContain("不新增 Mapping 边/新 Mapping ID");
  });
});

describe("Studio→Personal 连接服务（Reference 默认 / Copy 显式）", () => {
  it("Owner 只来自可信 Session 事务（createAppTransaction），不接受客户端 owner", () => {
    expect(repo).toContain("createAppTransaction");
    expect(repo).toContain("identity.ensure_current_principal()");
    expect(repo).not.toContain("owner_user_id = $");
  });

  it("Reference 只保存精确 TypedRef@Revision 与最小标题摘要，不复制正文", () => {
    expect(repo).toContain("insert into personal.personal_saves (principal_id, source_type, source_id, source_revision, relation_type, label_snapshot)");
    expect(repo).toMatch(/summary\.title/);
    expect(repo).not.toMatch(/insert into personal\.personal_saves[\s\S]{0,400}copy_text/);
  });

  it("Copy 仅显式动作且源权利 retain 显式 allowed 时创建，不自动触发", () => {
    expect(repo).toContain("if (rights.actions.retain !== 'allowed') throw new Error('SOURCE_RIGHTS_NOT_ALLOWED');");
    expect(repo).toContain("normalizeRightsSnapshot(source.rights_by_action)");
    expect(repo).toContain("action: 'EXPLICIT_USER_COPY'");
    expect(repo).not.toContain("setInterval");
    expect(repo).not.toContain("useEffect");
  });

  it("源修订非当前修订即拒绝（SOURCE_REVISION_CHANGED）；幂等回执写 personal.write_receipts", () => {
    expect(repo).toContain("if (source.sourceState !== 'VALID') throw new Error('SOURCE_REVISION_CHANGED');");
    expect(repo).toContain("personal.write_receipts");
    expect(repo).toContain("IDEMPOTENCY_KEY_REUSED");
    expect(repo).toContain("personal.typed_ref_state(source_type, source_id, source_revision) as source_state");
  });

  it("删除副本只软删除本人副本（status=DELETED/deleted_at），不删除 Studio 源对象", () => {
    expect(repo).toContain("personal.personal_copies set status");
    expect(repo).toContain("deleted_at = now()");
    expect(repo).toContain("row_version = row_version + 1, updated_at = now()");
    expect(repo).toContain("and row_version = $2::bigint");
    expect(repo).toContain("and principal_id = identity.current_app_principal_id()");
    expect(repo).not.toMatch(/(delete\s+from|update\s+|insert\s+into)\s+studio\./i);
  });

  it("路由经可信 Session、拒绝客户端 owner 覆盖、仅允许两种 Studio 来源类型", () => {
    const route = src("apps/web/app/api/personal/studio-refs/route.ts");
    expect(route).toContain("await getSession()");
    expect(route).toContain('if (!session) return personalFail("AUTH_REQUIRED");');
    expect(route).toContain("hasOwnerOverride(input)");
    expect(route).toContain("PRINCIPAL_MISMATCH");
    expect(route).toContain('new Set(["studio_research_collection", "studio_reading_note"])');
    expect(route).toContain("UUID_RE.test(sourceRef.sourceId)");
    expect(route).toContain("idempotencyKeyOf(req, input)");
    const copyRoute = src("apps/web/app/api/personal/copies/[copyId]/route.ts");
    expect(copyRoute).toContain("await getSession()");
    expect(copyRoute).toContain("hasOwnerOverride(input)");
    expect(copyRoute).toContain("parseExpectedVersion(input)");
    expect(copyRoute).toContain('personalFail("VERSION_CONFLICT")');
  });

  it("错误映射：不可见 404 防枚举、权利未允许 403、源修订变更 409", () => {
    const api = src("apps/web/lib/personal-api.ts");
    expect(api).toContain("SOURCE_NOT_VISIBLE: 404");
    expect(api).toContain("SOURCE_RIGHTS_NOT_ALLOWED: 403");
    expect(api).toContain("SOURCE_REVISION_CHANGED: 409");
  });
});

describe("Studio / Personal 界面接入诚实边界", () => {
  it("Studio 资产抽屉为 research_collection/reading_note 提供 Reference 与显式 Copy 按钮", () => {
    expect(studioUi).toContain("引用到个人空间（Reference）");
    expect(studioUi).toContain("显式复制为个人副本（Copy）");
    expect(studioUi).toContain('apiFetch("/api/personal/studio-refs"');
    expect(studioUi).toContain('source_type:sourceType');
    expect(studioUi).toContain("SOURCE_RIGHTS_NOT_ALLOWED");
    expect(studioUi).toContain("删除个人副本不影响本处源对象");
  });

  it("Personal 读取个人副本并显示来源重验状态与删除副本入口", () => {
    expect(personalUi).toContain('read("/api/personal/copies"');
    expect(personalUi).toContain("个人副本（Studio 显式复制）");
    expect(personalUi).toContain("SOURCE_REVISION_CHANGED");
    expect(personalUi).toContain("SOURCE_NOT_VISIBLE");
    expect(personalUi).toContain("删除副本（不影响 Studio 源对象）");
    expect(personalUi).toContain("makeIdempotencyKey");
  });

  it("个人数据导出新增 personal_copies 类别；uploads_and_copies 不再含混标注 Studio 副本", () => {
    const category = PERSONAL_EXPORT_CATEGORIES.find((item: { key: string }) => item.key === "personal_copies");
    expect(category).toBeTruthy();
    const unavailable = PERSONAL_EXPORT_UNAVAILABLE_CATEGORIES.find((item: { key: string }) => item.key === "uploads_and_copies");
    expect(unavailable?.label).toBe("个人上传资料");
    expect(unavailable?.detail).toContain("个人副本（Studio 显式复制）");
    const pkg = buildExportPackage({
      exportId: "33333333-3333-4333-8333-333333333333",
      generatedAt: "2026-12-24T10:00:00.000Z",
      expiresAt: "2026-12-31T10:00:00.000Z",
      principalId: "22222222-2222-4222-8222-222222222222",
      categories: ["personal_copies", "source_references"],
      data: {
        copies: [{
          id: "c1", sourceType: "studio_reading_note", sourceId: "asset-1",
          sourceRevision: "rev-1", sourceRevisionNo: 1, sourceProjectId: "project-1",
          title: "研读笔记副本", copyText: "正文快照",
          copyPayload: { title: "研读笔记副本", body: "正文快照" },
          rightsSnapshot: { schema: "mohen.rights-actions.v1", retain: "allowed" },
          provenance: { action: "EXPLICIT_USER_COPY", policy: "B3-11.7.14" },
          status: "ACTIVE", rowVersion: 1, createdAt: "t", updatedAt: "t",
        }],
      },
    });
    const file = pkg.files.find((item: { path: string }) => item.path === "personal_copies/copies.json");
    expect(file).toBeTruthy();
    const parsed = JSON.parse(file.content);
    expect(parsed.policy).toBe("INDEPENDENT_PERSONAL_COPY");
    expect(parsed.copies).toHaveLength(1);
    expect(parsed.copies[0].sourceRevision).toBe("rev-1");
    expect(pkg.manifest.sourceRevisions.some((ref: { sourceType: string; referencedBy: string[] }) =>
      ref.sourceType === "studio_reading_note" && ref.referencedBy.includes("copies"))).toBe(true);
  });
});
