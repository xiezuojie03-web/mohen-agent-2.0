import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  PERSONAL_EXPORT_CATEGORIES,
  PERSONAL_EXPORT_CATEGORY_KEYS,
  buildExportPackage,
} from "../../packages/data-access/src/personal-export-package.mjs";
import { createPersonalExportRepository } from "../../packages/data-access/src/personal-export-repository.mjs";
import { createPersonalDeletionRepository } from "../../packages/data-access/src/personal-deletion-repository.mjs";

// STC-06 Batch-12 PER-022/PER-023：P-03 六表（兴趣/关系/Resume/旅程/领域事件）纳入导出与删除范围。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");
const MIGRATION = "supabase/migrations/20261222170000_stc06_personal_p03_export_delete.sql";
const ACCOUNT = "11111111-1111-4111-8111-111111111111";
const PRINCIPAL = "22222222-2222-4222-8222-222222222222";
const NOW = new Date("2026-12-22T10:00:00.000Z");

interface Route {
  pattern: RegExp;
  respond: (params: unknown[], sql: string) => unknown[];
}

function scriptedPool(routes: Route[]) {
  const calls: Array<{ sql: string; params: unknown[] }> = [];
  const client = {
    async query(sql: string, params: unknown[] = []) {
      if (sql === "select control.current_app_user_id()::text as user_id") return { rows: [{ user_id: ACCOUNT }] };
      if (/from identity\.ensure_current_principal\(\)/i.test(sql)) return { rows: [{ principal_id: PRINCIPAL }] };
      calls.push({ sql, params });
      if (["begin", "commit", "rollback", "set local role mohen_app_runtime"].includes(sql)
        || sql.startsWith("select set_config('mohen.session_token'")) return { rows: [] };
      for (const route of routes) {
        if (route.pattern.test(sql)) return { rows: route.respond(params, sql) };
      }
      throw new Error(`unexpected sql: ${sql}`);
    },
    release() {},
  };
  return { pool: { connect: async () => client }, calls };
}

const EXPERIENCE = {
  interestTopics: [{ id: "t1", title: "金泽水网", topicStatus: "ACTIVE" }],
  interestCandidates: [
    { id: "c1", proposedTitle: "桥网关系", candidateStatus: "PENDING" },
    { id: "c2", proposedTitle: "寺院与水道", candidateStatus: "ACCEPTED" },
  ],
  interestRelations: [{ id: "r1", fromTopicId: "t1", toTopicId: "t2", relationType: "RELATED_TO" }],
  resumeItems: [{ id: "m1", sourceSurface: "JOURNEY", recoverySummary: "继续金泽水网旅程" }],
  journeys: [{ id: "j1", title: "金泽古桥与水网", journeyStatus: "IN_PROGRESS" }],
  domainEvents: [{ id: "e1", aggregateType: "JOURNEY", eventType: "JOURNEY_CREATED" }],
};

describe("PER-022 P-03 六表纳入导出包", () => {
  it("导出类别新增 personal_experience，且不破坏既有类别集合", () => {
    expect(PERSONAL_EXPORT_CATEGORY_KEYS).toContain("personal_experience");
    expect(PERSONAL_EXPORT_CATEGORY_KEYS).toContain("source_references");
    expect(PERSONAL_EXPORT_CATEGORY_KEYS).not.toContain("conversation_sessions");
    const meta = PERSONAL_EXPORT_CATEGORIES.find((item: { key: string }) => item.key === "personal_experience");
    expect(meta).toBeTruthy();
    expect(meta.formats).toEqual(["json"]);
  });

  it("personal_experience 生成六类 JSON 文件并计入 Manifest 项目数与完整性摘要", () => {
    const pkg = buildExportPackage({
      exportId: "33333333-3333-4333-8333-333333333333",
      generatedAt: NOW.toISOString(),
      expiresAt: "2026-12-29T10:00:00.000Z",
      principalId: PRINCIPAL,
      categories: ["personal_experience"],
      data: { personalExperience: EXPERIENCE },
    });
    const paths = pkg.files.map((file: { path: string }) => file.path);
    for (const name of [
      "personal_experience/interest-topics.json",
      "personal_experience/interest-candidates.json",
      "personal_experience/interest-relations.json",
      "personal_experience/resume-items.json",
      "personal_experience/journeys.json",
      "personal_experience/domain-events.json",
    ]) expect(paths).toContain(name);
    const manifest = JSON.parse(pkg.files.find((file: { path: string }) => file.path === "manifest.json").content);
    const category = manifest.scope.categories.find((item: { key: string }) => item.key === "personal_experience");
    expect(category.itemCount).toBe(7);
    const topics = JSON.parse(pkg.files.find((file: { path: string }) => file.path === "personal_experience/interest-topics.json").content);
    expect(topics.topics[0].title).toBe("金泽水网");
    const events = JSON.parse(pkg.files.find((file: { path: string }) => file.path === "personal_experience/domain-events.json").content);
    expect(events.domainEvents[0].eventType).toBe("JOURNEY_CREATED");
  });

  it("导出仓库创建 personal_experience 导出包时读取六表并写入 ZIP", async () => {
    const saved: { bytes?: Buffer } = {};
    const exportId = "44444444-4444-4444-8444-444444444444";
    const row = (overrides: Record<string, unknown> = {}) => ({
      export_id: exportId, status: "READY", categories: ["personal_experience"], scope: {}, manifest: {},
      exclusions: [], policy_version: "personal-data-rights-v1", package_sha256: "a".repeat(64),
      package_size_bytes: "10", download_token_hash: "b".repeat(64),
      expires_at: "2026-12-29 10:00:00+00", revoked_at: null, revocation_reason: null,
      purged_at: null, failure_reason: null, row_version: "1",
      created_at: "2026-12-22 10:00:00+00", updated_at: "2026-12-22 10:00:00+00", ...overrides,
    });
    const routes: Route[] = [
      { pattern: /from personal\.write_receipts where endpoint/, respond: () => [] },
      {
        pattern: /select interest_topic_id::text as id, title, description/,
        respond: () => [{ id: "t1", title: "金泽水网", description: null, topic_status: "ACTIVE", expressions: "[]", evidence_refs: "[]", row_version: "1", created_at: "t", updated_at: "t" }],
      },
      { pattern: /select interest_candidate_id::text as id/, respond: () => [{ id: "c1", proposed_title: "桥网", explanation: "说明", evidence_refs: "[]", candidate_source: "QUALIFIED_EVIDENCE", candidate_status: "PENDING", created_by_actor_ref: "user:test", accepted_topic_id: null, candidate_version: "1", created_at: "t", updated_at: "t", decided_at: null }] },
      { pattern: /select interest_relation_id::text as id/, respond: () => [] },
      { pattern: /select resume_item_id::text as id/, respond: () => [{ id: "m1", source_surface: "JOURNEY", source_type: "journey", source_id: "j1", source_revision: "r1", checkpoint_ref: "{}", focus_ref: null, recovery_summary: "继续", next_step: null, return_anchor: "{}", resume_status: "ACTIVE", last_recovered_at: null, row_version: "1", created_at: "t", updated_at: "t" }] },
      { pattern: /select journey_id::text as id/, respond: () => [{ id: "j1", title: "旅程", goal: null, description: null, journey_status: "DRAFT", journey_state: "{}", row_version: "1", created_at: "t", updated_at: "t" }] },
      { pattern: /select domain_event_id::text as id, aggregate_type/, respond: () => [{ id: "e1", aggregate_type: "JOURNEY", aggregate_id: "j1", aggregate_version: "1", event_type: "JOURNEY_CREATED", actor_type: "USER", actor_ref: "user:test", event_refs: "[]", occurred_at: "t" }] },
      {
        pattern: /insert into personal\.data_export_requests[\s\S]*returning/,
        respond: (p) => {
          saved.bytes = p[9] as Buffer;
          return [row({ export_id: p[0], categories: p[2], package_sha256: p[7], package_size_bytes: String(p[8]) })];
        },
      },
      {
        pattern: /insert into personal\.data_export_receipts[\s\S]*returning/,
        respond: (p) => [{ receipt_id: "r1", export_id: p[0], receipt_type: p[2], detail: p[3], occurred_at: "t" }],
      },
    ];
    const { pool } = scriptedPool(routes);
    const repo = createPersonalExportRepository(pool, { now: () => NOW });
    const result = await repo.createExport("token", { categories: ["personal_experience"] });
    expect(result.export.categories).toEqual(["personal_experience"]);
    expect(saved.bytes).toBeInstanceOf(Buffer);
    const zipText = saved.bytes!.toString("utf8");
    expect(zipText).toContain("personal_experience/interest-topics.json");
    expect(zipText).toContain("personal_experience/journeys.json");
    expect(zipText).toContain("金泽水网");
  });
});

describe("PER-023 P-03 六表纳入删除预览与范围计数", () => {
  it("PERSONAL_SPACE 预览统计 P-03 六表并进入预览摘要", async () => {
    const routes: Route[] = [
      { pattern: /from personal\.personal_data_grants where principal_id = \$1::uuid and status in/, respond: () => [] },
      { pattern: /as grants,[\s\S]*as export_packages/, respond: () => [{ grants: 0, grant_events: 0, write_receipts: 0, export_requests: 0, export_receipts: 0, export_packages: 0 }] },
      { pattern: /from personal\.data_hold_flags where principal_id = \$1::uuid and released_at is null/, respond: () => [] },
      {
        pattern: /as preference_events,[\s\S]*as domain_events/,
        respond: () => [{
          saves: 1, collections: 0, collection_items: 0, action_notes: 0, tags: 0, tag_assignments: 0,
          preference_current: 0, preference_events: 0,
          interest_topics: 2, interest_candidates: 3, interest_relations: 1,
          resume_items: 2, journeys: 1, domain_events: 5,
        }],
      },
    ];
    const { pool } = scriptedPool(routes);
    const repo = createPersonalDeletionRepository(pool);
    const preview = await repo.preview("session", { scope: "PERSONAL_SPACE" });
    expect(preview.estimatedDeletions.interestTopics).toBe(2);
    expect(preview.estimatedDeletions.interestCandidates).toBe(3);
    expect(preview.estimatedDeletions.interestRelations).toBe(1);
    expect(preview.estimatedDeletions.resumeItems).toBe(2);
    expect(preview.estimatedDeletions.journeys).toBe(1);
    expect(preview.estimatedDeletions.domainEvents).toBe(5);
    expect(preview.previewDigest).toMatch(/^[0-9a-f]{64}$/);
  });

  it("EXPERIENCE 保留持有进入 skippedCategories（分类暂留而非静默跳过）", async () => {
    const routes: Route[] = [
      { pattern: /from personal\.personal_data_grants where principal_id = \$1::uuid and status in/, respond: () => [] },
      { pattern: /as grants,[\s\S]*as export_packages/, respond: () => [{ grants: 0, grant_events: 0, write_receipts: 0, export_requests: 0, export_receipts: 0, export_packages: 0 }] },
      {
        pattern: /from personal\.data_hold_flags where principal_id = \$1::uuid and released_at is null/,
        respond: () => [{ hold_id: "h1", hold_type: "RETENTION_HOLD", scope: "EXPERIENCE", reason: "合规保留", authority_ref: "SEC-1", placed_by: "governance", placed_at: "t" }],
      },
      { pattern: /as preference_events,[\s\S]*as domain_events/, respond: () => [{}] },
    ];
    const { pool } = scriptedPool(routes);
    const repo = createPersonalDeletionRepository(pool);
    const preview = await repo.preview("session", { scope: "PERSONAL_SPACE" });
    expect(preview.impact.blockedWhole).toBe(false);
    expect(preview.impact.skippedCategories).toEqual(["EXPERIENCE"]);
  });
});

describe("PER-022/PER-023 P-03 迁移合同（20261222170000）", () => {
  it("受控删除函数按依赖顺序清理 P-03 六表并保留持有分类 EXPERIENCE", () => {
    const sql = src(MIGRATION);
    expect(sql).toContain("create or replace function personal.execute_personal_data_deletion");
    expect(sql).toContain("'EXPERIENCE'");
    expect(sql).toMatch(/data_hold_flags/);
    expect(sql).toContain("coalesce(current_setting('mohen.personal_data_deletion', true), '') = 'on'");
    const delEvents = sql.indexOf("delete from personal.domain_events e where e.principal_id = v_principal");
    const delCandidates = sql.indexOf("delete from personal.interest_candidates c where c.principal_id = v_principal");
    const delRelations = sql.indexOf("delete from personal.interest_relations r where r.principal_id = v_principal");
    const delTopics = sql.indexOf("delete from personal.interest_topics t where t.principal_id = v_principal");
    const delResume = sql.indexOf("delete from personal.resume_items i where i.principal_id = v_principal");
    const delJourneys = sql.indexOf("delete from personal.journeys j where j.principal_id = v_principal");
    for (const index of [delEvents, delCandidates, delRelations, delTopics, delResume, delJourneys]) expect(index).toBeGreaterThan(0);
    expect(delCandidates).toBeLessThan(delTopics);
    expect(delRelations).toBeLessThan(delTopics);
  });

  it("不向 Runtime 授予 P-03 表或 domain_events 的 DELETE，且事件 UPDATE/TRUNCATE 仍拒绝", () => {
    const sql = src(MIGRATION);
    expect(sql).toContain("has_table_privilege('mohen_app_runtime', 'personal.domain_events', 'DELETE')");
    expect(sql).toMatch(/raise exception 'APPEND_ONLY_EVENT'/);
    expect(sql).not.toMatch(/grant[^;]*delete[^;]*to\s+mohen_app_runtime/i);
    // 原 P-03 迁移 20261222140000 的 Runtime 权限断言保持不变
    const p03 = src("supabase/migrations/20261222140000_stc06_personal_experience_p03.sql");
    expect(p03).toContain("grant select, insert on table personal.domain_events to mohen_app_runtime");
  });

  it("Personal 删除预览界面列出 P-03 六表计数", () => {
    const panel = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(panel).toContain("preview.estimatedDeletions.interestTopics");
    expect(panel).toContain("preview.estimatedDeletions.interestCandidates");
    expect(panel).toContain("preview.estimatedDeletions.interestRelations");
    expect(panel).toContain("preview.estimatedDeletions.resumeItems");
    expect(panel).toContain("preview.estimatedDeletions.journeys");
    expect(panel).toContain("preview.estimatedDeletions.domainEvents");
  });
});
