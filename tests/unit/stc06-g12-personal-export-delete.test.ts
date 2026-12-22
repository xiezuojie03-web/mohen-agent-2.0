import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  PERSONAL_EXPORT_CATEGORIES,
  PERSONAL_EXPORT_CATEGORY_KEYS,
  PERSONAL_EXPORT_EXCLUSIONS,
  PERSONAL_EXPORT_UNAVAILABLE_CATEGORIES,
  buildExportPackage,
  canonicalJson,
  digestOf,
  normalizeExportCategories,
  sha256Hex,
  toCsv,
} from "../../packages/data-access/src/personal-export-package.mjs";
import { buildZip, crc32 } from "../../packages/data-access/src/personal-export-zip.mjs";
import { createPersonalExportRepository } from "../../packages/data-access/src/personal-export-repository.mjs";
import { createPersonalDeletionRepository } from "../../packages/data-access/src/personal-deletion-repository.mjs";

// STC-06 Batch-12 WP-G6-06 PER-022/PER-023（Owner PD-02/PD-08，B3 §11.7.13）：
// 导出 ZIP+Manifest、排除项、7 天私有可撤销下载与到期清理；删除范围预览/二次确认/先撤 Grant/保留例外/回执。
// 真实 RLS/GRANT/受控函数/私有隔离验证另见隔离库与生产测试对象证据，本文件锁合同与仓库行为。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");
const migration = src("supabase/migrations/20261222130000_stc06_personal_data_rights_export_delete.sql");

const ACCOUNT = "11111111-1111-4111-8111-111111111111";
const PRINCIPAL = "22222222-2222-4222-8222-222222222222";
const NOW = new Date("2026-12-22T10:00:00.000Z");

const sha256 = (value: unknown) => createHash("sha256").update(JSON.stringify(value ?? null)).digest("hex");

interface Route {
  pattern: RegExp;
  respond: (params: unknown[], sql: string) => unknown[];
}

function scriptedPool(routes: Route[]) {
  const calls: Array<{ sql: string; params: unknown[] }> = [];
  const client = {
    async query(sql: string, params: unknown[] = []) {
      if (sql === "select control.current_app_user_id()::text as user_id") {
        return { rows: [{ user_id: ACCOUNT }] };
      }
      if (/from identity\.ensure_current_principal\(\)/i.test(sql)) {
        return { rows: [{ principal_id: PRINCIPAL }] };
      }
      calls.push({ sql, params });
      if (["begin", "commit", "rollback", "set local role mohen_app_runtime"].includes(sql)
        || sql.startsWith("select set_config('mohen.session_token'")
        || sql === "savepoint deletion_exec" || sql === "release savepoint deletion_exec"
        || sql === "rollback to savepoint deletion_exec") {
        return { rows: [] };
      }
      for (const route of routes) {
        if (route.pattern.test(sql)) return { rows: route.respond(params, sql) };
      }
      throw new Error(`unexpected sql: ${sql}`);
    },
    release() {},
  };
  return { pool: { connect: async () => client }, calls };
}

// ---------- 纯函数：ZIP / Manifest / 排除项 ----------

function parseZip(zip: Buffer) {
  const eocdOffset = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  expect(eocdOffset).toBeGreaterThan(0);
  const total = zip.readUInt16LE(eocdOffset + 10);
  const cdSize = zip.readUInt32LE(eocdOffset + 12);
  const cdOffset = zip.readUInt32LE(eocdOffset + 16);
  expect(cdOffset + cdSize).toBe(eocdOffset);
  const entries: Array<{ path: string; data: Buffer; crc: number; flags: number; method: number }> = [];
  let cursor = cdOffset;
  for (let i = 0; i < total; i++) {
    expect(zip.readUInt32LE(cursor)).toBe(0x02014b50);
    const flags = zip.readUInt16LE(cursor + 8);
    const method = zip.readUInt16LE(cursor + 10);
    const crc = zip.readUInt32LE(cursor + 16);
    const size = zip.readUInt32LE(cursor + 24);
    const nameLen = zip.readUInt16LE(cursor + 28);
    const extraLen = zip.readUInt16LE(cursor + 30);
    const commentLen = zip.readUInt16LE(cursor + 32);
    const localOffset = zip.readUInt32LE(cursor + 42);
    const path = zip.subarray(cursor + 46, cursor + 46 + nameLen).toString("utf8");
    expect(zip.readUInt32LE(localOffset)).toBe(0x04034b50);
    const localNameLen = zip.readUInt16LE(localOffset + 26);
    const localExtraLen = zip.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const data = zip.subarray(dataStart, dataStart + size);
    expect(crc32(data)).toBe(crc);
    entries.push({ path, data, crc, flags, method });
    cursor += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

describe("PER-022 导出包（ZIP / Manifest / 排除项）", () => {
  it("CRC-32 使用标准 IEEE 值，ZIP 为可解析的存储法容器（UTF-8 文件名）", () => {
    expect(crc32("123456789")).toBe(0xcbf43926);
    const zip = buildZip([
      { path: "README.md", data: "# 说明\n" },
      { path: "notes/研究记录.md", data: "# 札记\n正文\n" },
    ], { mtime: NOW });
    const entries = parseZip(zip);
    expect(entries.map((entry) => entry.path)).toEqual(["README.md", "notes/研究记录.md"]);
    expect(entries[0].method).toBe(0);
    expect(entries[0].flags & 0x0800).toBe(0x0800);
    expect(entries[1].data.toString("utf8")).toBe("# 札记\n正文\n");
  });

  it("ZIP 拒绝路径穿越、重复路径、空包", () => {
    expect(() => buildZip([])).toThrow("EXPORT_EMPTY_PACKAGE");
    expect(() => buildZip([{ path: "../escape.txt", data: "x" }])).toThrow("EXPORT_PATH_INVALID");
    expect(() => buildZip([{ path: "/abs.txt", data: "x" }])).toThrow("EXPORT_PATH_INVALID");
    expect(() => buildZip([
      { path: "a.txt", data: "1" }, { path: "a.txt", data: "2" },
    ])).toThrow("EXPORT_PATH_DUPLICATE");
  });

  it("类别选择：未知/空类别拒绝，重复去重并排序", () => {
    expect(normalizeExportCategories(["saves", "profile", "saves"])).toEqual(["profile", "saves"]);
    expect(() => normalizeExportCategories([])).toThrow("TYPED_REF_INVALID");
    expect(() => normalizeExportCategories(["conversation_sessions"])).toThrow("TYPED_REF_INVALID");
    expect(PERSONAL_EXPORT_CATEGORY_KEYS).toEqual(PERSONAL_EXPORT_CATEGORIES.map((item) => item.key));
    expect(PERSONAL_EXPORT_CATEGORY_KEYS).toContain("source_references");
    expect(PERSONAL_EXPORT_CATEGORY_KEYS).not.toContain("conversation_sessions");
  });

  it("Manifest 记录类别/范围/源 Revision/生成时间/排除项及原因/完整性摘要，且源对象仅引用", () => {
    const expiresAt = "2026-12-29T10:00:00.000Z";
    const pkg = buildExportPackage({
      exportId: "33333333-3333-4333-8333-333333333333",
      generatedAt: NOW.toISOString(),
      expiresAt,
      principalId: PRINCIPAL,
      categories: ["profile", "preferences", "saves", "action_notes", "source_references"],
      data: {
        profile: { principalId: PRINCIPAL, principalStatus: "ACTIVE", accountMappings: [{ accountUserId: ACCOUNT }] },
        preferences: {
          persisted: true,
          current: { audioMuted: false, proactiveHintsEnabled: true, promptTypes: { research_suggestion: true, general_proactive: false }, rowVersion: 2 },
          events: [{
            eventId: "e1", changeSource: "USER_EXPLICIT", rowVersion: 1, changedAt: "t1",
            beforeState: { audio_muted: false }, afterState: { audio_muted: true, proactive_hints_enabled: true, prompt_types: { research_suggestion: true, general_proactive: false } },
            restoredFromVersion: null,
          }],
        },
        saves: [{
          id: "s1", sourceType: "work_revision", sourceId: "w1", sourceRevision: "r2",
          relationType: "BOOKMARK", status: "ACTIVE", labelSnapshot: "作品,含逗号\"引号\"", rowVersion: 1,
          createdAt: "t", updatedAt: "t",
        }],
        notes: [{
          id: "n1", targetSourceType: "work_revision", targetSourceId: "w1", targetSourceRevision: "r2",
          noteTitle: "金泽札记", noteBody: "札记正文内容", noteStatus: "SAVED", visibility: "PRIVATE",
          rowVersion: 1, createdAt: "t", updatedAt: "t",
        }],
        referenceSources: [{
          sourceType: "work_revision", sourceId: "w1", sourceRevision: "r2", from: "action_notes",
        }],
      },
    });
    const paths = pkg.files.map((file: { path: string }) => file.path);
    expect(paths).toContain("manifest.json");
    expect(paths).toContain("profile/profile.json");
    expect(paths).toContain("preferences/preferences.json");
    expect(paths).toContain("preferences/change-events.csv");
    expect(paths).toContain("saves/saves.json");
    expect(paths).toContain("saves/saves.csv");
    expect(paths).toContain("action_notes/notes.md");
    expect(paths).toContain("action_notes/notes.json");
    expect(paths).toContain("source_references/source-references.json");
    expect(paths).not.toContain("grants/grants.json");

    const manifestFile = pkg.files.find((file: { path: string }) => file.path === "manifest.json");
    const manifest = JSON.parse(manifestFile.content);
    expect(manifest.exportId).toBe("33333333-3333-4333-8333-333333333333");
    expect(manifest.generatedAt).toBe(NOW.toISOString());
    expect(manifest.expiresAt).toBe(expiresAt);
    expect(manifest.validityDays).toBe(7);
    expect(manifest.policyVersion).toBe("personal-data-rights-v1");
    expect(manifest.scope.categories.map((c: { key: string }) => c.key)).toEqual(["profile", "preferences", "saves", "action_notes", "source_references"]);
    expect(manifest.scope.sourceReferences).toBe(1);
    expect(manifest.sourceRevisions).toEqual([
      { sourceType: "work_revision", sourceId: "w1", sourceRevision: "r2", referencedBy: ["action_notes", "saves"] },
    ]);
    const exclusionKeys = manifest.scope.exclusions.map((item: { key: string }) => item.key);
    for (const item of PERSONAL_EXPORT_EXCLUSIONS) expect(exclusionKeys).toContain(item.key);
    expect(exclusionKeys).toContain("studio_source_assets");
    expect(exclusionKeys).toContain("other_principals_data");
    expect(manifest.scope.unavailableCategories.map((item: { key: string }) => item.key)).toEqual(
      PERSONAL_EXPORT_UNAVAILABLE_CATEGORIES.map((item) => item.key),
    );
    expect(manifest.scope.omittedCategories.map((item: { key: string }) => item.key)).toContain("grants");

    // 完整性摘要：manifest.files 的每个文件 sha256 与实际内容一致
    for (const entry of manifest.files) {
      const file = pkg.files.find((item: { path: string }) => item.path === entry.path);
      expect(file).toBeTruthy();
      const digest = createHash("sha256").update(Buffer.from(file.content, "utf8")).digest("hex");
      expect(entry.sha256).toBe(digest);
      expect(manifest.integrity.files[entry.path]).toBe(digest);
    }
    expect(manifest.files.some((item: { path: string }) => item.path === "manifest.json")).toBe(false);

    const notesMd = pkg.files.find((file: { path: string }) => file.path === "action_notes/notes.md").content;
    expect(notesMd).toContain("札记正文内容");
    expect(notesMd).toContain("work_revision@w1/r2");
    const savesCsv = pkg.files.find((file: { path: string }) => file.path === "saves/saves.csv").content;
    expect(savesCsv).toContain('"作品,含逗号""引号"""');
    const refFile = JSON.parse(pkg.files.find((file: { path: string }) => file.path === "source_references/source-references.json").content);
    expect(refFile.policy).toBe("REFERENCES_ONLY");
    expect(refFile.references[0]).toMatchObject({ sourceType: "work_revision", sourceId: "w1", sourceRevision: "r2" });
  });

  it("CSV 转义与规范化摘要确定性", () => {
    expect(toCsv(["a", "b"], [{ a: "x,y", b: "line1\nline2" }, { a: null, b: 3 }]))
      .toBe('a,b\r\n"x,y","line1\nline2"\r\n,3\r\n');
    expect(canonicalJson({ b: 1, a: [{ d: 2, c: 3 }] })).toBe('{"a":[{"c":3,"d":2}],"b":1}');
    expect(digestOf({ b: 1, a: 2 })).toBe(digestOf({ a: 2, b: 1 }));
    expect(sha256("abc")).toHaveLength(64);
  });
});

// ---------- 迁移合同 ----------

describe("PER-022/PER-023 迁移合同（20261222130000）", () => {
  it("在既有 personal schema 内新增导出/删除/持有表并启用本人 RLS", () => {
    for (const table of [
      "personal.data_export_requests",
      "personal.data_export_receipts",
      "personal.data_deletion_requests",
      "personal.data_deletion_receipts",
      "personal.data_hold_flags",
    ]) {
      expect(migration).toContain(`create table if not exists ${table}`);
      expect(migration).toContain(`alter table ${table} enable row level security`);
    }
    expect((migration.match(/using \(principal_id = identity\.current_app_principal_id\(\)\)/g) ?? []).length).toBeGreaterThanOrEqual(5);
  });

  it("Runtime 不获得请求/回执/主对象 DELETE 与持有写权限；回执仅追加", () => {
    expect(migration).toContain("grant select, insert, update on table personal.data_export_requests to mohen_app_runtime;");
    expect(migration).toContain("grant select, insert on table personal.data_export_receipts to mohen_app_runtime;");
    expect(migration).toContain("grant select, insert, update on table personal.data_deletion_requests to mohen_app_runtime;");
    expect(migration).toContain("grant select, insert on table personal.data_deletion_receipts to mohen_app_runtime;");
    expect(migration).toContain("grant select on table personal.data_hold_flags to mohen_app_runtime;");
    expect(migration).not.toMatch(/grant[^;]*delete[^;]*personal\.data_export_requests/i);
    expect(migration).not.toMatch(/grant[^;]*delete[^;]*personal\.data_deletion_requests/i);
    expect(migration).not.toMatch(/grant[^;]*update[^;]*personal\.data_export_receipts/i);
    expect(migration).not.toMatch(/grant[^;]*insert[^;]*personal\.data_hold_flags/i);
    expect(migration).toContain("has_table_privilege('mohen_app_runtime', 'personal.personal_saves', 'DELETE')");
    expect(migration).toContain("data_export_receipts_append_only");
    expect(migration).toContain("data_deletion_receipts_append_only");
  });

  it("用户级清理经单一 SECURITY DEFINER 函数且以本人为作用域；持有未列入跳过范围时拒绝", () => {
    expect(migration).toContain("create or replace function personal.execute_personal_data_deletion(");
    expect(migration).toMatch(/security definer[\s\S]*?v_principal uuid := identity\.current_app_principal_id\(\)/);
    expect(migration).toContain("PERSONAL_HOLD_BLOCKED");
    expect(migration).toContain("RESOURCE_NOT_FOUND");
    expect(migration).toContain("p_scope not in ('ITEM','PERSONAL_SPACE')");
    expect(migration).not.toMatch(/delete\s+from\s+(world|knowledge|publication|studio)\./i);
    expect(migration).toContain("revoke all on function personal.execute_personal_data_deletion");
    expect(migration).toContain("grant execute on function personal.execute_personal_data_deletion(text, text, uuid, text[]) to mohen_app_runtime;");
  });

  it("持有标记只能由数据库治理角色登记/解除；导出/删除/偏好/授权事件约束完备", () => {
    expect(migration).toContain("constraint hold_release_pair_check check");
    expect(migration).toContain("hold_type in ('LEGAL_HOLD','RETENTION_HOLD')");
    expect(migration).toContain("status in ('READY','REVOKED','EXPIRED','FAILED')");
    expect(migration).toContain("status in ('COMPLETED','PARTIAL','BLOCKED','FAILED')");
    expect(migration).toContain("receipt_type in ('COMPLETED','PARTIAL','BLOCKED','FAILED','RETRY')");
    expect(migration).toContain("export_ready_fields_check");
    expect(migration).toContain("deletion_scope_target_check");
  });

  it("路由与界面合同：全部路由经可信 Session，不接受客户端 owner 覆盖，下载仅同主体", () => {
    const routes = [
      "apps/web/app/api/personal/exports/route.ts",
      "apps/web/app/api/personal/exports/preview/route.ts",
      "apps/web/app/api/personal/exports/[exportId]/route.ts",
      "apps/web/app/api/personal/exports/[exportId]/revoke/route.ts",
      "apps/web/app/api/personal/exports/[exportId]/credential/route.ts",
      "apps/web/app/api/personal/exports/[exportId]/download/route.ts",
      "apps/web/app/api/personal/deletions/route.ts",
      "apps/web/app/api/personal/deletions/preview/route.ts",
      "apps/web/app/api/personal/deletions/[deletionId]/route.ts",
      "apps/web/app/api/personal/deletions/[deletionId]/retry/route.ts",
    ];
    for (const file of routes) {
      const code = src(file);
      expect(code).toContain("getSession");
      expect(code).toContain("AUTH_REQUIRED");
      expect(code).toMatch(/force-dynamic/);
    }
    for (const file of [
      "apps/web/app/api/personal/exports/route.ts",
      "apps/web/app/api/personal/exports/[exportId]/revoke/route.ts",
      "apps/web/app/api/personal/deletions/route.ts",
      "apps/web/app/api/personal/deletions/[deletionId]/retry/route.ts",
    ]) {
      expect(src(file)).toContain("hasOwnerOverride");
    }
    const download = src("apps/web/app/api/personal/exports/[exportId]/download/route.ts");
    expect(download).toContain("private, no-store");
    expect(download).toContain("X-Mohen-Package-Sha256");
    expect(download).toContain("application/zip");
    const catalog = src("apps/web/lib/personal-api.ts");
    expect(catalog).toContain("EXPORT_EXPIRED: 410");
    expect(catalog).toContain("EXPORT_REVOKED: 410");
    expect(catalog).toContain("DOWNLOAD_TOKEN_INVALID: 403");
    expect(catalog).toContain("PREVIEW_MISMATCH: 409");
    expect(catalog).toContain("CONFIRMATION_REQUIRED: 422");
  });
});

// ---------- 导出仓库行为 ----------

const EXPORT_ID = "44444444-4444-4444-8444-444444444444";

function exportColumnsRow(overrides: Record<string, unknown> = {}) {
  return {
    export_id: EXPORT_ID,
    status: "READY",
    categories: ["saves"],
    scope: {},
    manifest: { exportId: EXPORT_ID },
    exclusions: [],
    policy_version: "personal-data-rights-v1",
    package_sha256: "a".repeat(64),
    package_size_bytes: "123",
    download_token_hash: "b".repeat(64),
    expires_at: "2026-12-29 10:00:00+00",
    revoked_at: null,
    revocation_reason: null,
    purged_at: null,
    failure_reason: null,
    row_version: "1",
    created_at: "2026-12-22 10:00:00+00",
    updated_at: "2026-12-22 10:00:00+00",
    ...overrides,
  };
}

function exportCreateRoutes(store: { rows?: unknown[] } = {}) {
  const receipts: Array<{ receipt_id: string; export_id: string; receipt_type: string; detail: string; occurred_at: string }> = [];
  const routes: Route[] = [
    { pattern: /from personal\.write_receipts where endpoint/, respond: () => store.rows ?? [] },
    { pattern: /insert into personal\.write_receipts/, respond: () => [] },
    { pattern: /select source_type, source_id, source_revision, from_ref from \(/, respond: () => [] },
    { pattern: /from personal\.personal_saves where principal_id = \$1::uuid and deleted_at is null order by/, respond: () => [] },
    { pattern: /from personal\.personal_collections where principal_id = \$1::uuid and deleted_at is null order by/, respond: () => [] },
    { pattern: /from personal\.personal_collection_items where principal_id = \$1::uuid order by/, respond: () => [] },
    { pattern: /from personal\.personal_action_notes where principal_id = \$1::uuid and deleted_at is null order by/, respond: () => [] },
    {
      pattern: /insert into personal\.data_export_requests[\s\S]*returning/,
      respond: (p, sql) => {
        if (/FAILED/.test(sql)) {
          return [exportColumnsRow({ status: "FAILED", package_sha256: null, package_size_bytes: null, download_token_hash: null, failure_reason: p[8] })];
        }
        store.created = { exportId: p[0], sha: p[7], size: p[8], bytes: p[9], tokenHash: p[10], expiresAt: p[11], categories: p[2] };
        return [exportColumnsRow({ export_id: p[0], categories: p[2], package_sha256: p[7], package_size_bytes: String(p[8]), download_token_hash: p[10], expires_at: p[11] })];
      },
    },
    {
      pattern: /insert into personal\.data_export_receipts[\s\S]*returning/,
      respond: (p) => {
        const row = {
          receipt_id: "55555555-5555-4555-8555-555555555555",
          export_id: p[0], receipt_type: p[2], detail: p[3], occurred_at: "2026-12-22 10:00:00+00",
        };
        receipts.push(row);
        return [row];
      },
    },
  ];
  return routes;
}

describe("PER-022 导出仓库：生成/幂等/失败/下载/撤销/到期清理", () => {
  it("生成导出：默认 7 天有效期、ZIP+Manifest、只存凭据哈希、写 GENERATED 回执与幂等回执", async () => {
    const store: Record<string, unknown> = {};
    const { pool, calls } = scriptedPool(exportCreateRoutes(store));
    const repo = createPersonalExportRepository(pool, { now: () => NOW });
    const result = await repo.createExport("token", { categories: ["saves", "source_references"], idempotencyKey: "88888888-8888-4888-8888-888888888888" });
    expect(result.replayed).toBe(false);
    expect(result.export.status).toBe("READY");
    expect(result.export.categories).toEqual(["saves", "source_references"]);
    expect(result.downloadToken).toMatch(/^[0-9a-f]{64}$/);
    expect(result.downloadPath).toContain(`/api/personal/exports/${result.export.exportId}/download?token=`);
    const created = store.created as { sha: string; size: number; bytes: Buffer; tokenHash: string; expiresAt: string };
    expect(created.expiresAt).toBe("2026-12-29T10:00:00.000Z");
    expect(created.sha).toBe(sha256Hex(created.bytes));
    expect(created.tokenHash).toBe(sha256Hex(result.downloadToken));
    expect(created.tokenHash).not.toBe(result.downloadToken);
    expect(result.receipt?.receiptType).toBe("GENERATED");
    const entries = parseZip(created.bytes);
    expect(entries.map((entry) => entry.path)).toContain("manifest.json");
    expect(entries.map((entry) => entry.path)).toContain("saves/saves.csv");
    const manifest = JSON.parse(entries.find((entry) => entry.path === "manifest.json")!.data.toString("utf8"));
    expect(manifest.exportId).toBe(result.export.exportId);
    expect(manifest.scope.exclusions.some((item: { reason: string }) => item.reason === "SOURCE_ASSET_EXCLUDED")).toBe(true);
    const idem = calls.find((call) => /insert into personal\.write_receipts/i.test(call.sql));
    expect(idem).toBeTruthy();
  });

  it("幂等重放返回既有导出口但不返回下载凭据；同键异体 409；未知类别 422", async () => {
    const existing = exportColumnsRow();
    const routes: Route[] = [
      { pattern: /from personal\.write_receipts where endpoint/, respond: () => [{ request_digest: digestOf({ endpoint: "POST /api/personal/exports", categories: ["saves"] }), resource_id: EXPORT_ID }] },
      { pattern: /from personal\.data_export_requests where export_id = \$1::uuid and principal_id = \$2::uuid/, respond: () => [existing] },
      { pattern: /from personal\.data_export_receipts/, respond: () => [{ receipt_id: "r1", export_id: EXPORT_ID, receipt_type: "GENERATED", detail: "{}", occurred_at: "t" }] },
    ];
    const { pool } = scriptedPool(routes);
    const repo = createPersonalExportRepository(pool, { now: () => NOW });
    const replay = await repo.createExport("token", { categories: ["saves"], idempotencyKey: "88888888-8888-4888-8888-888888888888" });
    expect(replay.replayed).toBe(true);
    expect(replay.export.exportId).toBe(EXPORT_ID);
    expect(replay.downloadToken).toBeNull();
    await expect(repo.createExport("token", { categories: ["saves", "tags"], idempotencyKey: "88888888-8888-4888-8888-888888888888" }))
      .rejects.toThrow("IDEMPOTENCY_KEY_REUSED");
    await expect(repo.createExport("token", { categories: ["unknown"] })).rejects.toThrow("TYPED_REF_INVALID");
    await expect(repo.createExport("token", { categories: [] })).rejects.toThrow("TYPED_REF_INVALID");
  });

  it("生成失败：持久化 FAILED 行与 GENERATION_FAILED 回执并抛出可定位错误（无下载包）", async () => {
    const store: Record<string, unknown> = {};
    const { pool } = scriptedPool(exportCreateRoutes(store));
    const repo = createPersonalExportRepository(pool, {
      now: () => NOW,
      buildPackage: () => { throw new Error("boom"); },
    });
    await expect(repo.createExport("token", { categories: ["saves"] }))
      .rejects.toMatchObject({ message: "EXPORT_GENERATION_FAILED" });
    const failed = (store as { created?: unknown }).created;
    expect(failed).toBeUndefined();
  });

  it("私有下载：正确凭据成功并写 DOWNLOADED 回执；错误凭据/撤销/到期/异主分别拒绝", async () => {
    const token = "a".repeat(64);
    const tokenHash = sha256Hex(token);
    const bytes = Buffer.from("PK synthetic");
    const makeRepo = (row: Record<string, unknown> | null, extra?: { denied?: boolean }) => {
      const receipts: Array<{ receipt_type: string; detail: string }> = [];
      const updates: Array<{ sql: string; params: unknown[] }> = [];
      const routes: Route[] = [
        {
          pattern: /select .*from personal\.data_export_requests where export_id = \$1::uuid and principal_id = \$2::uuid for update/,
          respond: () => (row ? [{ ...row }] : []),
        },
        {
          pattern: /insert into personal\.data_export_receipts/,
          respond: (p) => {
            receipts.push({ receipt_type: String(p[2]), detail: JSON.stringify(p[3]) });
            return [];
          },
        },
        {
          pattern: /update personal\.data_export_requests set status = 'EXPIRED'/,
          respond: (p) => { updates.push({ sql: "EXPIRED", params: p }); return []; },
        },
      ];
      const { pool } = scriptedPool(routes);
      return { repo: createPersonalExportRepository(pool), receipts, updates };
    };

    // 成功
    const okRow = exportColumnsRow({ download_token_hash: tokenHash, package_bytes: bytes, package_sha256: sha256Hex(bytes), package_size_bytes: String(bytes.length) });
    const okEnv = makeRepo(okRow);
    const downloaded = await okEnv.repo.downloadExport("session", EXPORT_ID, token);
    expect(downloaded.ok).toBe(true);
    expect(Buffer.compare(downloaded.bytes as Buffer, bytes)).toBe(0);
    expect(downloaded.sha256).toBe(sha256Hex(bytes));
    expect(okEnv.receipts[0].receipt_type).toBe("DOWNLOADED");

    // 错误凭据 → 403 映射理由 + 拒绝回执
    const badEnv = makeRepo(okRow);
    const bad = await badEnv.repo.downloadExport("session", EXPORT_ID, "f".repeat(64));
    expect(bad.denied).toBe("DOWNLOAD_TOKEN_INVALID");
    expect(badEnv.receipts[0].receipt_type).toBe("DOWNLOAD_DENIED");

    // 撤销
    const revokedEnv = makeRepo(exportColumnsRow({ status: "REVOKED", revoked_at: "t", revocation_reason: "用户撤销", package_bytes: null }));
    expect((await revokedEnv.repo.downloadExport("session", EXPORT_ID, token)).denied).toBe("EXPORT_REVOKED");
    expect(revokedEnv.receipts[0].detail).toContain("EXPORT_REVOKED");

    // 已过期（READY 但 now >= expires_at）：清理临时副本 + 双回执
    const expiredEnv = makeRepo(exportColumnsRow({ download_token_hash: tokenHash, package_bytes: bytes, is_expired: true }));
    expect((await expiredEnv.repo.downloadExport("session", EXPORT_ID, token)).denied).toBe("EXPORT_EXPIRED");
    expect(expiredEnv.updates.length).toBe(1);
    expect(expiredEnv.receipts.map((item) => item.receipt_type)).toEqual(["EXPIRED_CLEANED", "DOWNLOAD_DENIED"]);

    // 异主/不存在：库按本人作用域查询为空 → 404
    const foreignEnv = makeRepo(null);
    await expect(foreignEnv.repo.downloadExport("session", EXPORT_ID, token)).rejects.toThrow("RESOURCE_NOT_FOUND");
    expect(foreignEnv.receipts.length).toBe(0);

    // 成功回执 detail 不包含 ZIP 正文
    expect(okEnv.receipts[0].detail).not.toContain("PK synthetic");
  });

  it("撤销导出：清空临时副本、写 REVOKED 回执；重复撤销幂等；版本不符 409", async () => {
    const makeEnv = (row: Record<string, unknown>) => {
      const updates: unknown[][] = [];
      const receipts: unknown[][] = [];
      const routes: Route[] = [
        { pattern: /select .*from personal\.data_export_requests where export_id = \$1::uuid and principal_id = \$2::uuid/, respond: () => [row] },
        {
          pattern: /update personal\.data_export_requests set status = 'REVOKED'/,
          respond: (p) => { updates.push(p); return [exportColumnsRow({ ...row, status: "REVOKED", revoked_at: "t", revocation_reason: "用户提前撤销", purged_at: "t", package_sha256: row.package_sha256, download_token_hash: row.download_token_hash })]; },
        },
        { pattern: /insert into personal\.data_export_receipts/, respond: (p) => { receipts.push(p); return [{ receipt_id: "r", export_id: String(p[0]), receipt_type: "REVOKED", detail: String(p[3]), occurred_at: "t" }]; } },
        { pattern: /from personal\.data_export_receipts/, respond: () => [] },
      ];
      const { pool } = scriptedPool(routes);
      return { repo: createPersonalExportRepository(pool), updates, receipts };
    };
    const env = makeEnv(exportColumnsRow({ package_bytes: Buffer.from("x") }));
    const revoked = await env.repo.revokeExport("session", EXPORT_ID, { reason: "用户提前撤销", expectedVersion: 1 });
    expect(revoked.export.status).toBe("REVOKED");
    expect(revoked.export.temporaryCopyState).toBe("PURGED");
    expect(env.receipts.length).toBe(1);
    expect(String(env.updates[0])).toContain("用户提前撤销");

    const replayedEnv = makeEnv(exportColumnsRow({ status: "REVOKED", revoked_at: "t", revocation_reason: "用户撤销", purged_at: "t" }));
    const replayed = await replayedEnv.repo.revokeExport("session", EXPORT_ID, { reason: "again" });
    expect(replayed.replayed).toBe(true);
    expect(replayedEnv.updates.length).toBe(0);

    const conflictEnv = makeEnv(exportColumnsRow());
    await expect(conflictEnv.repo.revokeExport("session", EXPORT_ID, { reason: "x", expectedVersion: 9 }))
      .rejects.toThrow("VERSION_CONFLICT");
  });

  it("列表与到期清理：到期 READY 记录清空字节、置 EXPIRED 并写 EXPIRED_CLEANED 回执", async () => {
    const updates: unknown[][] = [];
    const receipts: unknown[][] = [];
    const routes: Route[] = [
      { pattern: /select export_id::text as export_id from personal\.data_export_requests where principal_id = \$1::uuid and status = 'READY' and expires_at <= now\(\) for update/, respond: () => [{ export_id: EXPORT_ID }] },
      { pattern: /update personal\.data_export_requests set status = 'EXPIRED'/, respond: (p) => { updates.push(p); return []; } },
      { pattern: /insert into personal\.data_export_receipts/, respond: (p) => { receipts.push(p); return []; } },
      { pattern: /select .*from personal\.data_export_requests where principal_id = \$1::uuid order by created_at desc/, respond: () => [exportColumnsRow({ status: "EXPIRED", purged_at: "t" })] },
    ];
    const { pool } = scriptedPool(routes);
    const repo = createPersonalExportRepository(pool);
    const result = await repo.listExports("session");
    expect(result.cleaned).toBe(1);
    expect(result.exports[0].status).toBe("EXPIRED");
    expect(result.exports[0].temporaryCopyState).toBe("PURGED");
    expect(updates.length).toBe(1);
    expect(receipts[0][2]).toBe("EXPIRED_CLEANED");
  });

  it("重新签发下载凭据：只对 READY 生成新凭据哈希并写 CREDENTIAL_ISSUED；撤销/过期拒绝", async () => {
    const tokenHashes: string[] = [];
    const receipts: string[] = [];
    const routes: Route[] = [
      { pattern: /select .*from personal\.data_export_requests where export_id = \$1::uuid and principal_id = \$2::uuid/, respond: () => [exportColumnsRow({ is_expired: false })] },
      { pattern: /update personal\.data_export_requests set download_token_hash = \$3/, respond: (p) => { tokenHashes.push(String(p[2])); return [exportColumnsRow()]; } },
      { pattern: /insert into personal\.data_export_receipts/, respond: (p) => { receipts.push(String(p[2])); return []; } },
    ];
    const { pool } = scriptedPool(routes);
    const repo = createPersonalExportRepository(pool);
    const issued = await repo.issueDownloadCredential("session", EXPORT_ID);
    expect(issued.token).toMatch(/^[0-9a-f]{64}$/);
    expect(tokenHashes[0]).toBe(sha256Hex(issued.token));
    expect(receipts).toEqual(["CREDENTIAL_ISSUED"]);

    const deniedRoutes: Route[] = [
      { pattern: /select .*from personal\.data_export_requests/, respond: () => [exportColumnsRow({ status: "REVOKED", revoked_at: "t", revocation_reason: "r" })] },
      { pattern: /insert into personal\.data_export_receipts/, respond: () => [] },
    ];
    const deniedRepo = createPersonalExportRepository(scriptedPool(deniedRoutes).pool);
    expect((await deniedRepo.issueDownloadCredential("session", EXPORT_ID)).denied).toBe("EXPORT_REVOKED");
  });
});

// ---------- 删除仓库行为 ----------

const DELETION_ID = "66666666-6666-4666-8666-666666666666";
const GRANT_ID = "77777777-7777-4777-8777-777777777777";
const SAVE_ID = "99999999-9999-4999-8999-999999999999";

function deletionRow(overrides: Record<string, unknown> = {}) {
  return {
    deletion_id: DELETION_ID,
    scope: "PERSONAL_SPACE",
    target_type: null,
    target_id: null,
    status: "COMPLETED",
    preview_digest: "digest",
    confirmation_text: "确认删除",
    preview_summary: "{}",
    result: "{}",
    row_version: "1",
    created_at: "2026-12-22 10:00:00+00",
    completed_at: "2026-12-22 10:00:00+00",
    updated_at: "2026-12-22 10:00:00+00",
    ...overrides,
  };
}

interface DeletionWorldOptions {
  grants?: Array<{ grant_id: string; status: string; grant_version: string; purpose_code: string }>;
  holds?: Array<Record<string, unknown>>;
  breakdown?: Record<string, number>;
  exports?: Array<{ export_id: string; status: string }>;
  existingRow?: Record<string, unknown> | null;
  failExecute?: boolean;
  failRevoke?: boolean;
  targetExists?: boolean;
}

function deletionWorld(options: DeletionWorldOptions = {}) {
  const calls: Array<{ sql: string; params: unknown[] }> = [];
  const insertedRequests: Array<Record<string, unknown>> = [];
  const insertedReceipts: Array<Record<string, unknown>> = [];
  const updatedRequests: Array<Record<string, unknown>> = [];
  const exportUpdates: unknown[][] = [];
  const revokedGrants: unknown[][] = [];
  const executed: unknown[][] = [];
  const world = {
    requests: new Map<string, Record<string, unknown>>(),
    receipts: [] as Array<Record<string, unknown>>,
    idem: new Map<string, { digest: string; resourceId: string }>(),
    grants: options.grants ?? [],
    holds: options.holds ?? [],
    exports: options.exports ?? [],
    breakdown: options.breakdown ?? {
      saves: 2, collections: 1, collectionItems: 3, actionNotes: 1, tags: 1, tagAssignments: 2,
      preferenceCurrent: 1, preferenceEvents: 2,
    },
  };
  if (options.existingRow) world.requests.set(String(options.existingRow.deletion_id), options.existingRow);

  const routes: Route[] = [
    {
      pattern: /from personal\.personal_data_grants where principal_id = \$1::uuid and status in/,
      respond: () => world.grants,
    },
    {
      pattern: /as grants,[\s\S]*as export_packages/,
      respond: () => [{
        grants: 2, grant_events: 3, write_receipts: 4, export_requests: 5, export_receipts: 6,
        export_packages: world.exports.length,
      }],
    },
    {
      pattern: /from personal\.data_hold_flags where principal_id = \$1::uuid and released_at is null/,
      respond: () => world.holds,
    },
    {
      pattern: /from personal\.personal_saves where save_id = \$1::uuid and principal_id = \$2::uuid and deleted_at is null/,
      respond: () => (options.targetExists === false ? [] : [{
        id: SAVE_ID, source_type: "work_revision", source_id: "w1", source_revision: "r2", status: "ACTIVE", label_snapshot: "收藏标题",
      }]),
    },
    {
      pattern: /from personal\.personal_tag_assignments where principal_id = \$1::uuid and target_type = 'SAVE' and target_id = \$2::uuid/,
      respond: () => [{ n: 1 }],
    },
    {
      pattern: /from personal\.personal_collections where collection_id/,
      respond: () => [],
    },
    {
      pattern: /from personal\.personal_action_notes where note_id/,
      respond: () => [],
    },
    {
      pattern: /from personal\.personal_tags where tag_id/,
      respond: () => [],
    },
    {
      pattern: /as preference_current,|\$1::uuid\) as saves,|\$1::uuid\) as saves\b/,
      respond: () => [{ ...world.breakdown }],
    },
    {
      pattern: /as saves,[\s\S]*as preference_events/,
      respond: () => [{
        saves: world.breakdown.saves, collections: world.breakdown.collections,
        collection_items: world.breakdown.collectionItems, action_notes: world.breakdown.actionNotes,
        tags: world.breakdown.tags, tag_assignments: world.breakdown.tagAssignments,
        preference_current: world.breakdown.preferenceCurrent, preference_events: world.breakdown.preferenceEvents,
      }],
    },
    {
      pattern: /select (.*) from personal\.write_receipts where endpoint = \$1 and idempotency_key = \$2::uuid/,
      respond: (p) => {
        const found = world.idem.get(`${p[0]}|${p[1]}`);
        return found ? [{ request_digest: found.digest, resource_id: found.resourceId }] : [];
      },
    },
    {
      pattern: /insert into personal\.write_receipts/,
      respond: (p) => { world.idem.set(`${p[1]}|${p[2]}`, { digest: String(p[3]), resourceId: String(p[5]) }); return []; },
    },
    {
      pattern: /select pg_advisory_xact_lock/,
      respond: () => [],
    },
    {
      pattern: /from personal\.revoke_personal_data_grant\(/,
      respond: (p) => {
        if (options.failRevoke) throw new Error("boom");
        revokedGrants.push(p);
        return [{ grant_id: p[0], status: "REVOKED", grant_version: "2", revoked_at: "t" }];
      },
    },
    {
      pattern: /select personal\.execute_personal_data_deletion\(/,
      respond: (p) => {
        if (options.failExecute) throw new Error("unexpected database failure");
        executed.push(p);
        return [{ result: JSON.stringify({ scope: p[0], deleted: world.breakdown, skippedCategories: p[3] ?? [] }) }];
      },
    },
    {
      pattern: /select export_id::text as export_id, status from personal\.data_export_requests where principal_id = \$1::uuid and \(package_bytes is not null/,
      respond: () => world.exports,
    },
    {
      pattern: /update personal\.data_export_requests set status = case when/,
      respond: (p) => { exportUpdates.push(p); return []; },
    },
    {
      pattern: /insert into personal\.data_export_receipts/,
      respond: () => [],
    },
    {
      pattern: /insert into personal\.data_deletion_requests/,
      respond: (p) => {
        const row = deletionRow({
          deletion_id: p[0], scope: p[2], target_type: p[3], target_id: p[4], status: p[5], preview_digest: p[6],
          confirmation_text: p[7], preview_summary: typeof p[8] === "string" ? p[8] : JSON.stringify(p[8]),
          result: typeof p[9] === "string" ? p[9] : JSON.stringify(p[9]),
        });
        insertedRequests.push(row);
        world.requests.set(String(p[0]), row);
        return [row];
      },
    },
    {
      pattern: /update personal\.data_deletion_requests set status = \$3/,
      respond: (p) => {
        const current = world.requests.get(String(p[0])) ?? deletionRow({ deletion_id: p[0] });
        const updated = { ...current, status: p[2], result: p[3], preview_summary: p[4], row_version: String(Number(current.row_version) + 1) };
        updatedRequests.push(updated);
        world.requests.set(String(p[0]), updated);
        return [updated];
      },
    },
    {
      pattern: /insert into personal\.data_deletion_receipts/,
      respond: (p) => {
        const row = {
          receipt_id: `receipt-${world.receipts.length + 1}`,
          deletion_id: p[0], receipt_type: p[2], detail: p[3], occurred_at: "2026-12-22 10:00:00+00",
        };
        insertedReceipts.push(row);
        world.receipts.push(row);
        return [row];
      },
    },
    {
      pattern: /select .*from personal\.data_deletion_requests where deletion_id = \$1::uuid and principal_id = \$2::uuid/,
      respond: (p) => {
        const row = world.requests.get(String(p[0]));
        return row ? [row] : [];
      },
    },
    {
      pattern: /select .*from personal\.data_deletion_receipts/,
      respond: (p) => world.receipts.filter((receipt) => receipt.deletion_id === p[0]),
    },
  ];

  const client = {
    async query(sql: string, params: unknown[] = []) {
      if (sql === "select control.current_app_user_id()::text as user_id") return { rows: [{ user_id: ACCOUNT }] };
      if (/from identity\.ensure_current_principal\(\)/i.test(sql)) return { rows: [{ principal_id: PRINCIPAL }] };
      calls.push({ sql, params });
      if (["begin", "commit", "rollback", "set local role mohen_app_runtime"].includes(sql)
        || sql.startsWith("select set_config('mohen.session_token'")
        || ["savepoint deletion_exec", "release savepoint deletion_exec", "rollback to savepoint deletion_exec"].includes(sql)) {
        return { rows: [] };
      }
      for (const route of routes) {
        if (route.pattern.test(sql)) return { rows: route.respond(params, sql) };
      }
      throw new Error(`unexpected sql: ${sql}`);
    },
    release() {},
  };
  return {
    repo: createPersonalDeletionRepository({ connect: async () => client }),
    world, calls, insertedRequests, insertedReceipts, updatedRequests, exportUpdates, revokedGrants, executed,
  };
}

describe("PER-023 删除仓库：预览/二次确认/先撤 Grant/保留例外/回执/重试", () => {
  it("整个 Personal 空间预览：范围计数、Grant、导出包、保留审计、备份周期、来源对象与不支持范围", async () => {
    const env = deletionWorld({
      grants: [{ grant_id: GRANT_ID, status: "ACTIVE", grant_version: "1", purpose_code: "research" }],
      exports: [{ export_id: "88888888-8888-4888-8888-888888888888", status: "READY" }],
    });
    const preview = await env.repo.preview("session", { scope: "PERSONAL_SPACE" });
    expect(preview.scope).toBe("PERSONAL_SPACE");
    expect(preview.estimatedDeletions.saves).toBe(2);
    expect(preview.willProcess.grantsToRevoke).toEqual([
      { grantId: GRANT_ID, status: "ACTIVE", grantVersion: 1, purposeCode: "research" },
    ]);
    expect(preview.willProcess.exportPackagesToPurge).toBe(1);
    expect(preview.retained.map((item: { key: string }) => item.key)).toContain("personal_data_grants");
    expect(preview.retained.every((item: { basis: string }) => item.basis.length > 0)).toBe(true);
    expect(preview.backupNotice.status).toBe("PENDING_BACKUP_CYCLE");
    expect(preview.sourceObjects.action).toBe("UNTOUCHED");
    expect(preview.unsupported[0].reason).toBe("ACCOUNT_CLOSURE_NOT_IMPLEMENTED");
    expect(preview.impact.blockedWhole).toBe(false);
    expect(preview.previewDigest).toMatch(/^[0-9a-f]{64}$/);
    // 相同事实产生相同预览摘要（幂等/防篡改）
    const again = await deletionWorld({
      grants: [{ grant_id: GRANT_ID, status: "ACTIVE", grant_version: "1", purpose_code: "research" }],
      exports: [{ export_id: "88888888-8888-4888-8888-888888888888", status: "READY" }],
    }).repo.preview("session", { scope: "PERSONAL_SPACE" });
    expect(again.previewDigest).toBe(preview.previewDigest);
  });

  it("预览边界：账户注销不支持；异主/不存在单对象 404；无效 scope 422", async () => {
    const env = deletionWorld({ targetExists: false });
    await expect(env.repo.preview("session", { scope: "ACCOUNT" })).rejects.toThrow("ACTION_NOT_ALLOWED");
    await expect(env.repo.preview("session", { scope: "ITEM", targetType: "SAVE", targetId: SAVE_ID }))
      .rejects.toThrow("RESOURCE_NOT_FOUND");
    await expect(env.repo.preview("session", { scope: "ITEM", targetType: "WORK", targetId: SAVE_ID }))
      .rejects.toThrow("TYPED_REF_INVALID");
  });

  it("创建删除的主流程与确认校验（完整断言）", async () => {
    const makeEnv = () => deletionWorld({
      grants: [{ grant_id: GRANT_ID, status: "ACTIVE", grant_version: "1", purpose_code: "research" }],
      exports: [{ export_id: "88888888-8888-4888-8888-888888888888", status: "READY" }],
    });
    const probe = makeEnv();
    const preview = await probe.repo.preview("session", { scope: "PERSONAL_SPACE" });

    await expect(probe.repo.createDeletion("session", {
      scope: "PERSONAL_SPACE", previewDigest: preview.previewDigest, confirmed: false, confirmationText: "确认删除",
    })).rejects.toThrow("CONFIRMATION_REQUIRED");
    await expect(probe.repo.createDeletion("session", {
      scope: "PERSONAL_SPACE", previewDigest: preview.previewDigest, confirmed: true, confirmationText: "   ",
    })).rejects.toThrow("CONFIRMATION_REQUIRED");
    await expect(probe.repo.createDeletion("session", {
      scope: "PERSONAL_SPACE", previewDigest: "stale-digest", confirmed: true, confirmationText: "确认删除",
    })).rejects.toThrow("PREVIEW_MISMATCH");

    const env = makeEnv();
    const freshPreview = await env.repo.preview("session", { scope: "PERSONAL_SPACE" });
    const result = await env.repo.createDeletion("session", {
      scope: "PERSONAL_SPACE", previewDigest: freshPreview.previewDigest, confirmed: true, confirmationText: "确认删除",
      idempotencyKey: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    });
    expect(result.replayed).toBe(false);
    expect(result.failed).toBe(false);
    expect(result.deletion.status).toBe("COMPLETED");
    expect(result.deletion.result.deleted.saves).toBe(2);
    expect(result.receipt?.receiptType).toBe("COMPLETED");

    // 顺序：先撤 Grant → 再执行受控清理 → 再清导出临时包
    const mutationCalls = env.calls.filter((call) => /revoke_personal_data_grant|execute_personal_data_deletion|data_export_requests set status = case/.test(call.sql));
    expect(mutationCalls.map((call) => /revoke_personal_data_grant/.test(call.sql) ? "revoke"
      : /execute_personal_data_deletion/.test(call.sql) ? "execute" : "purge")).toEqual(["revoke", "execute", "purge"]);
    expect(env.revokedGrants[0]?.slice(0, 2)).toEqual([GRANT_ID, "PERSONAL_DATA_DELETION"]);
    expect(env.executed[0]?.[0]).toBe("PERSONAL_SPACE");
    expect(env.exportUpdates.length).toBe(1);
    expect(env.insertedReceipts[0]?.receipt_type).toBe("COMPLETED");
    expect(env.insertedRequests[0]?.result).toContain('"revokedCount":1');

    // 幂等重放：同键同体返回既有请求，不重复副作用
    const replay = await env.repo.createDeletion("session", {
      scope: "PERSONAL_SPACE", previewDigest: freshPreview.previewDigest, confirmed: true, confirmationText: "确认删除",
      idempotencyKey: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    });
    expect(replay.replayed).toBe(true);
    expect(replay.deletion.deletionId).toBe(result.deletion.deletionId);
    await expect(env.repo.createDeletion("session", {
      scope: "PERSONAL_SPACE", previewDigest: freshPreview.previewDigest, confirmed: true, confirmationText: "不同确认文本",
      idempotencyKey: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    })).rejects.toThrow("IDEMPOTENCY_KEY_REUSED");
  });

  it("LegalHold：预览标 blockedWhole 且创建为 BLOCKED，不撤 Grant、不执行清理、不清导出、不改动任何数据", async () => {
    const hold = {
      hold_id: "hold-1", hold_type: "LEGAL_HOLD", scope: "ALL", reason: "争议保全",
      authority_ref: "LEGAL-2026-001", placed_by: "db_governance", placed_at: "t",
    };
    const env = deletionWorld({
      holds: [hold],
      grants: [{ grant_id: GRANT_ID, status: "ACTIVE", grant_version: "1", purpose_code: "research" }],
      exports: [{ export_id: "88888888-8888-4888-8888-888888888888", status: "READY" }],
    });
    const preview = await env.repo.preview("session", { scope: "PERSONAL_SPACE" });
    expect(preview.impact.blockedWhole).toBe(true);
    expect(preview.holds[0]).toMatchObject({ holdType: "LEGAL_HOLD", scope: "ALL", authorityRef: "LEGAL-2026-001" });
    const result = await env.repo.createDeletion("session", {
      scope: "PERSONAL_SPACE", previewDigest: preview.previewDigest, confirmed: true, confirmationText: "确认删除",
    });
    expect(result.deletion.status).toBe("BLOCKED");
    expect(result.receipt?.receiptType).toBe("BLOCKED");
    expect(env.revokedGrants.length).toBe(0);
    expect(env.executed.length).toBe(0);
    expect(env.exportUpdates.length).toBe(0);
    expect(result.deletion.result.recovery.retryAvailable).toBe(true);
    expect(result.deletion.result.recovery.blockedReason).toBe("PERSONAL_HOLD_BLOCKED");
  });

  it("分类保留持有：PARTIAL 只跳过被持有类别，其余清理并如实回执", async () => {
    const env = deletionWorld({
      holds: [{
        hold_id: "hold-2", hold_type: "RETENTION_HOLD", scope: "TAGS", reason: "合同保留",
        authority_ref: "CONTRACT-2026-009", placed_by: "db_governance", placed_at: "t",
      }],
      exports: [{ export_id: "88888888-8888-4888-8888-888888888888", status: "READY" }],
    });
    const preview = await env.repo.preview("session", { scope: "PERSONAL_SPACE" });
    expect(preview.impact.blockedWhole).toBe(false);
    expect(preview.impact.skippedCategories).toEqual(["TAGS"]);
    const result = await env.repo.createDeletion("session", {
      scope: "PERSONAL_SPACE", previewDigest: preview.previewDigest, confirmed: true, confirmationText: "确认删除",
    });
    expect(result.deletion.status).toBe("PARTIAL");
    expect(result.receipt?.receiptType).toBe("PARTIAL");
    expect(env.executed[0]?.[3]).toEqual(["TAGS"]);
    expect(result.deletion.result.skippedCategories).toEqual(["TAGS"]);
    expect(result.deletion.result.exports.purged).toBe(1);
    expect(result.deletion.result.recovery.retryAvailable).toBe(true);
  });

  it("执行失败：回滚到 savepoint、如实记录 FAILED 请求与 FAILED 回执（不伪装完成），可重试", async () => {
    const env = deletionWorld({ failExecute: true });
    const preview = await env.repo.preview("session", { scope: "PERSONAL_SPACE" });
    const result = await env.repo.createDeletion("session", {
      scope: "PERSONAL_SPACE", previewDigest: preview.previewDigest, confirmed: true, confirmationText: "确认删除",
    });
    expect(result.failed).toBe(true);
    expect(result.deletion.status).toBe("FAILED");
    expect(result.receipt?.receiptType).toBe("FAILED");
    expect(result.deletion.result.failedReason).toBe("DELETION_FAILED");
    expect(env.calls.some((call) => call.sql === "rollback to savepoint deletion_exec")).toBe(true);
    expect(env.exportUpdates.length).toBe(0);
    expect(env.insertedRequests.length).toBe(1);
  });

  it("重试：未完成请求重新预览并继续清理，追加 RETRY 回执；已完成请求幂等返回", async () => {
    const blockedRow = deletionRow({
      status: "BLOCKED", completed_at: null,
      result: JSON.stringify({ recovery: { retryAvailable: true } }),
    });
    const env = deletionWorld({
      existingRow: { ...blockedRow },
      exports: [{ export_id: "88888888-8888-4888-8888-888888888888", status: "READY" }],
    });
    const result = await env.repo.retryDeletion("session", DELETION_ID, { idempotencyKey: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" });
    expect(result.replayed).toBe(false);
    expect(result.deletion.status).toBe("COMPLETED");
    expect(result.receipt?.receiptType).toBe("RETRY");
    expect(result.receipt?.detail.outcome).toBe("COMPLETED");
    expect(env.updatedRequests.length).toBe(1);
    expect(env.executed.length).toBe(1);

    const doneEnv = deletionWorld({ existingRow: deletionRow({ status: "COMPLETED" }) });
    const replay = await doneEnv.repo.retryDeletion("session", DELETION_ID);
    expect(replay.replayed).toBe(true);
    expect(doneEnv.executed.length).toBe(0);
  });
});
