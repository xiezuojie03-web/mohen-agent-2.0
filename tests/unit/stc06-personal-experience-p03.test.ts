import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  PERSONAL_EXPERIENCE_REASONS,
  PERSONAL_JOURNEY_COMMANDS,
  PERSONAL_RESUME_READY_SURFACES,
  emptyJourneyState,
  isValidJourneyCheckpoint,
  isValidReturnAnchor,
  isValidTypedRef,
  isPlainJsonEnvelope,
} from "../../packages/data-access/src/personal-experience-repository.mjs";
import {
  experienceFail,
  experienceFailureOf,
  parseCandidateDecision,
  parseDeleteExpectedVersion,
  parseIdempotencyKey,
  parseInterestCreate,
  parseInterestPatch,
  parseJourneyCommand,
  parseJourneyCreate,
  parseJourneyPatch,
  parseResumeCreate,
  parseResumePatch,
  parseRelationCreate,
} from "../../apps/web/lib/personal-experience-api";
import {
  AGENT_CANDIDATE_GENERATION_CLOSED_REASON,
  PERSONAL_CANDIDATE_DECISIONS,
  PERSONAL_CANDIDATE_STATUSES,
  PERSONAL_INTEREST_SOURCE_DESCRIPTORS,
  PERSONAL_JOURNEY_STATUSES,
  PERSONAL_RESUME_SOURCE_SURFACES,
  describeResumeSourceSurface,
  isAgentCandidateGenerationOpen,
} from "../../apps/web/lib/personal-behavior-contract";
import { PERSONAL_SERVICES, derivePersonalRegionState } from "../../apps/web/lib/personal-space";
import {
  RESUME_SOURCE_ADAPTERS,
  createPersonalResumeSourceRegistry,
} from "../../apps/web/lib/personal-resume-source-registry";

// STC-06 P-03 Personal 兴趣脉络/继续体验/我的旅程（B3 V1.72 §11.7.11）：
// 锁定本地施工级 API 边界（字段白名单/幂等键/expected_version/拒绝任意整包状态）、
// 源适配器启用 JOURNEY 与 WATCH（WATCH 经源端校验器注入）、Agent 候选生成关闭、以及真实服务状态投影。
// 真实 RLS/GRANT/触发器/集成验证见隔离库证据 STC06_PERSONAL_EXPERIENCE_P03_ISOLATED_VERIFY_20261222.json。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

const JOURNEY_ID = "11111111-1111-4111-8111-111111111111";
const KEY = "90000000-0000-4000-8000-000000000101";

describe("STC-06 P-03 共享纯函数（return anchor / typed ref / checkpoint / envelope）", () => {
  it("validates return anchor as constrained in-app path only", () => {
    expect(isValidReturnAnchor({ surface: "personal", path: "/personal?region=journey&journey=" + JOURNEY_ID, viewKey: "journey" })).toBe(true);
    expect(isValidReturnAnchor({ path: "/watch", params: { id: "abc", tab: "notes" } })).toBe(true);
    expect(isValidReturnAnchor({ path: "https://evil.example/x" })).toBe(false);
    expect(isValidReturnAnchor({ path: "//evil.example/x" })).toBe(false);
    expect(isValidReturnAnchor({ path: "/personal", html: "<b>x</b>" })).toBe(false);
    expect(isValidReturnAnchor({ path: "/personal", params: { id: "<script>" } })).toBe(false);
    expect(isValidReturnAnchor({ surface: "elsewhere", path: "/personal" })).toBe(false);
    expect(isValidReturnAnchor({})).toBe(false);
    expect(isValidReturnAnchor(null)).toBe(false);
  });

  it("validates typed ref shape without HTML or oversized fields", () => {
    expect(isValidTypedRef({ sourceType: "journey", sourceId: JOURNEY_ID, sourceRevision: "3" })).toBe(true);
    expect(isValidTypedRef({ sourceType: "journey", sourceId: JOURNEY_ID })).toBe(false);
    expect(isValidTypedRef({ sourceType: "journey", sourceId: "<b>x</b>", sourceRevision: "1" })).toBe(false);
    expect(isValidTypedRef({ sourceType: "journey", sourceId: "x".repeat(201), sourceRevision: "1" })).toBe(false);
  });

  it("accepts only JOURNEY checkpoint shape bound to exact source ref", () => {
    expect(isValidJourneyCheckpoint("EXP", { journey_id: JOURNEY_ID, journey_revision: 1 }, null)).toBeNull();
    expect(isValidJourneyCheckpoint("JOURNEY", { journey_id: JOURNEY_ID, journey_revision: 2 }, null)).toEqual({
      journeyId: JOURNEY_ID,
      journeyRevision: 2,
    });
    expect(isValidJourneyCheckpoint("JOURNEY", { journey_id: "not-a-uuid", journey_revision: 1 }, null)).toBeNull();
    expect(isValidJourneyCheckpoint("JOURNEY", { journey_id: JOURNEY_ID, journey_revision: 0 }, null)).toBeNull();
    expect(isValidJourneyCheckpoint("JOURNEY", { journey_id: JOURNEY_ID, journey_revision: 1, extra: true }, null)).toBeNull();
    const matching = { sourceType: "journey", sourceId: JOURNEY_ID, sourceRevision: "2" };
    expect(isValidJourneyCheckpoint("JOURNEY", { journey_id: JOURNEY_ID, journey_revision: 2 }, matching)).toEqual({
      journeyId: JOURNEY_ID,
      journeyRevision: 2,
    });
    expect(isValidJourneyCheckpoint("JOURNEY", { journey_id: JOURNEY_ID, journey_revision: 2 }, { ...matching, sourceRevision: "1" })).toBeNull();
    expect(isValidJourneyCheckpoint("JOURNEY", { journey_id: JOURNEY_ID, journey_revision: 2 }, { ...matching, sourceType: "work_revision" })).toBeNull();
  });

  it("keeps JSON envelope shallow, bounded and HTML-free", () => {
    expect(isPlainJsonEnvelope({ a: "x", n: 1, b: true, nested: { k: ["v"] } }, 4096)).toBe(true);
    expect(isPlainJsonEnvelope({ note: "<b>bold</b>" }, 4096)).toBe(false);
    expect(isPlainJsonEnvelope(["x"], 4096)).toBe(false);
    expect(isPlainJsonEnvelope({ a: { b: { c: { d: { e: 1 } } } } }, 4096)).toBe(false);
    expect(isPlainJsonEnvelope({ big: "x".repeat(501) }, 4096)).toBe(false);
  });

  it("keeps journey state arrays empty by default and a fixed 14-command whitelist", () => {
    expect(emptyJourneyState()).toEqual({
      confirmed_nodes: [],
      candidate_nodes: [],
      edges: [],
      branches: [],
      stages: [],
      unresolved_questions: [],
      current_branch_id: null,
    });
    expect([...PERSONAL_JOURNEY_COMMANDS]).toEqual([
      "ADD_NODE", "MOVE_NODE", "REMOVE_NODE", "ADD_EDGE", "REMOVE_EDGE",
      "CREATE_BRANCH", "SWITCH_BRANCH", "SET_STAGE",
      "PAUSE", "RESUME", "ARCHIVE", "REOPEN",
      "ACCEPT_CANDIDATE", "REJECT_CANDIDATE",
    ]);
    expect([...PERSONAL_RESUME_READY_SURFACES]).toEqual(["JOURNEY", "WATCH"]);
    expect(PERSONAL_EXPERIENCE_REASONS).toContain("IDEMPOTENCY_KEY_REUSED");
    expect(PERSONAL_EXPERIENCE_REASONS).toContain("JOURNEY_INVALID_TRANSITION");
    expect(PERSONAL_EXPERIENCE_REASONS).toContain("RETURN_ANCHOR_INVALID");
    expect(PERSONAL_EXPERIENCE_REASONS.length).toBe(16);
  });
});

describe("STC-06 P-03 API 解析边界（字段白名单 / 幂等键 / expected_version）", () => {
  it("interest create: fixed fields, trimmed title, uppercase expression kind", () => {
    const ok = parseInterestCreate({
      title: "  金泽古桥  ",
      expression: { text: "想弄清建造年代", expression_kind: "USER_STATEMENT" },
    });
    expect(ok).toEqual({
      ok: true,
      value: {
        title: "金泽古桥",
        description: null,
        expression: { text: "想弄清建造年代", expression_kind: "USER_STATEMENT" },
      },
    });
    expect(parseInterestCreate({ title: "x", expression: { text: "t", expression_kind: "bad-kind" } })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseInterestCreate({ title: "x", expression: { text: "t", expression_kind: "USER", extra: 1 } })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseInterestCreate({ title: "   ", expression: { text: "t", expression_kind: "USER" } })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseInterestCreate({ title: "x", expression: { text: "t", expression_kind: "USER" }, principal_id: "p" })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
  });

  it("interest patch: requires expected_version and at least one mutable field", () => {
    expect(parseInterestPatch({ topic_status: "SUPPRESSED", expected_version: 2 })).toEqual({
      ok: true,
      value: { expectedVersion: 2, topicStatus: "SUPPRESSED" },
    });
    expect(parseInterestPatch({ expected_version: 1 })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseInterestPatch({ topic_status: "ACTIVE" })).toEqual({ ok: false, reason: "VERSION_CONFLICT" });
    expect(parseInterestPatch({ topic_status: "DONE", expected_version: 1 })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseInterestPatch({ title: "x", expected_version: 0 })).toEqual({ ok: false, reason: "VERSION_CONFLICT" });
    expect(parseInterestPatch({ title: "x", expected_version: 1, owner_user_id: "u" })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
  });

  it("relation create (PER-005): two distinct UUID topics, RELATED_TO only, optional bounded note", () => {
    const to = "22222222-2222-4222-8222-222222222222";
    expect(parseRelationCreate({ from_topic_id: JOURNEY_ID, to_topic_id: to, relation_note: "  同一条线索  " })).toEqual({
      ok: true,
      value: {
        fromTopicId: JOURNEY_ID,
        toTopicId: to,
        relationType: "RELATED_TO",
        relationNote: "同一条线索",
      },
    });
    expect(parseRelationCreate({ from_topic_id: JOURNEY_ID, to_topic_id: JOURNEY_ID })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseRelationCreate({ from_topic_id: "bad", to_topic_id: to })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseRelationCreate({ from_topic_id: JOURNEY_ID, to_topic_id: to, relation_type: "PART_OF" })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseRelationCreate({ from_topic_id: JOURNEY_ID, to_topic_id: to, relation_note: "x".repeat(501) })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseRelationCreate({ from_topic_id: JOURNEY_ID, to_topic_id: to, owner_user_id: "u" })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
  });

  it("candidate decision: whitelist decisions and version", () => {
    expect(parseCandidateDecision({ decision: "ACCEPT", expected_version: 2 })).toEqual({
      ok: true,
      value: { decision: "ACCEPT", expectedVersion: 2 },
    });
    expect(parseCandidateDecision({ decision: "DELETE", expected_version: 1 })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseCandidateDecision({ decision: "ACCEPT" })).toEqual({ ok: false, reason: "VERSION_CONFLICT" });
  });

  it("resume create: typed ref + checkpoint object + valid return anchor", () => {
    const valid = {
      source_surface: "JOURNEY",
      source_ref: { source_type: "journey", source_id: JOURNEY_ID, source_revision: "1" },
      checkpoint_ref: { journey_id: JOURNEY_ID, journey_revision: 1 },
      recovery_summary: "继续整理古桥线索",
      return_anchor: { surface: "personal", path: "/personal?region=journey", viewKey: "journey" },
    };
    const parsed = parseResumeCreate(valid);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.value.sourceSurface).toBe("JOURNEY");
      expect(parsed.value.sourceRef).toEqual({ sourceType: "journey", sourceId: JOURNEY_ID, sourceRevision: "1" });
      expect(parsed.value.focusRef).toBeNull();
      expect(parsed.value.nextStep).toBeNull();
    }
    expect(parseResumeCreate({ ...valid, checkpoint_ref: ["x"] })).toEqual({ ok: false, reason: "CHECKPOINT_INVALID" });
    expect(parseResumeCreate({ ...valid, return_anchor: { path: "https://evil.example" } })).toEqual({ ok: false, reason: "RETURN_ANCHOR_INVALID" });
    expect(parseResumeCreate({ ...valid, source_ref: { source_type: "journey", source_id: JOURNEY_ID } })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseResumeCreate({ ...valid, source_surface: "HOME" })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseResumeCreate({ ...valid, recovery_summary: "" })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
  });

  it("resume patch: cannot rewrite source/checkpoint, only mutable fields with version", () => {
    expect(parseResumePatch({ resume_status: "PAUSED", expected_version: 2 })).toEqual({
      ok: true,
      value: { expectedVersion: 2, resumeStatus: "PAUSED" },
    });
    expect(parseResumePatch({ checkpoint_ref: { journey_id: JOURNEY_ID }, expected_version: 1 })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseResumePatch({ source_ref: {}, expected_version: 1 })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseResumePatch({ source_surface: "JOURNEY", expected_version: 1 })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseResumePatch({ resume_status: "SOURCE_INVALID", expected_version: 1 })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseResumePatch({ return_anchor: { path: "//evil" }, expected_version: 1 })).toEqual({ ok: false, reason: "RETURN_ANCHOR_INVALID" });
    expect(parseResumePatch({ expected_version: 1 })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseResumePatch({ recovery_summary: "x" })).toEqual({ ok: false, reason: "VERSION_CONFLICT" });
  });

  it("journey meta and commands: never accept whole journey_state / journey_status override", () => {
    expect(parseJourneyCreate({ title: " 金泽古桥之旅 ", goal: "梳理脉络" })).toEqual({
      ok: true,
      value: { title: "金泽古桥之旅", goal: "梳理脉络", description: null },
    });
    expect(parseJourneyCreate({ title: "x", journey_state: {} })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseJourneyCreate({})).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseJourneyPatch({ title: "新标题", expected_version: 3 })).toEqual({
      ok: true,
      value: { title: "新标题", expectedVersion: 3 },
    });
    expect(parseJourneyPatch({ expected_version: 3 })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseJourneyPatch({ title: "x" })).toEqual({ ok: false, reason: "VERSION_CONFLICT" });

    expect(parseJourneyCommand({ command: "ADD_NODE", payload: { title: "桥的起源" }, expected_version: 1 })).toEqual({
      ok: true,
      value: { command: "ADD_NODE", payload: { title: "桥的起源" }, expectedVersion: 1 },
    });
    expect(parseJourneyCommand({ command: "ADD_NODE", payload: { title: "x", journey_state: {} }, expected_version: 1 })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseJourneyCommand({ command: "ADD_NODE", payload: { journey_status: "ARCHIVED" }, expected_version: 1 })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseJourneyCommand({ command: "DROP_ALL", payload: {}, expected_version: 1 })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseJourneyCommand({ command: "PAUSE", payload: [], expected_version: 1 })).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseJourneyCommand({ command: "PAUSE", payload: {} })).toEqual({ ok: false, reason: "VERSION_CONFLICT" });
  });

  it("idempotency key: required on create, optional but must be UUID when present", () => {
    const reqWithout = new Request("http://localhost/api/personal/interests", { method: "POST" });
    expect(parseIdempotencyKey(reqWithout, {}, true)).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseIdempotencyKey(reqWithout, {}, false)).toEqual({ ok: true, value: null });
    const reqWith = new Request("http://localhost/api/personal/interests", { method: "POST", headers: { "idempotency-key": KEY } });
    expect(parseIdempotencyKey(reqWith, {}, true)).toEqual({ ok: true, value: KEY });
    const reqBad = new Request("http://localhost/api/personal/interests", { method: "POST", headers: { "idempotency-key": "not-a-uuid" } });
    expect(parseIdempotencyKey(reqBad, {}, false)).toEqual({ ok: false, reason: "TYPED_REF_INVALID" });
    expect(parseIdempotencyKey(reqWithout, { idempotency_key: KEY }, true)).toEqual({ ok: true, value: KEY });
  });

  it("delete expected_version can come from body or query and rejects owner override", async () => {
    const bodyReq = new Request("http://localhost/api/personal/journeys/" + JOURNEY_ID, {
      method: "DELETE",
      body: JSON.stringify({ expected_version: 3 }),
    });
    expect(await parseDeleteExpectedVersion(bodyReq)).toEqual({ ok: true, value: { expectedVersion: 3, idempotencyKey: null } });

    const queryReq = new Request("http://localhost/api/personal/journeys/" + JOURNEY_ID + "?expected_version=2", { method: "DELETE" });
    expect(await parseDeleteExpectedVersion(queryReq)).toEqual({ ok: true, value: { expectedVersion: 2, idempotencyKey: null } });

    const overrideReq = new Request("http://localhost/api/personal/journeys/" + JOURNEY_ID, {
      method: "DELETE",
      body: JSON.stringify({ expected_version: 1, principal_id: "p" }),
    });
    expect(await parseDeleteExpectedVersion(overrideReq)).toEqual({ ok: false, reason: "PRINCIPAL_MISMATCH" });

    const missingReq = new Request("http://localhost/api/personal/journeys/" + JOURNEY_ID, { method: "DELETE" });
    expect(await parseDeleteExpectedVersion(missingReq)).toEqual({ ok: false, reason: "VERSION_CONFLICT" });
  });

  it("maps failure reasons to contract HTTP status and retryable flag", async () => {
    const conflict = experienceFail("VERSION_CONFLICT");
    expect(conflict.status).toBe(409);
    expect(await conflict.json()).toEqual({ ok: false, reason: "VERSION_CONFLICT", reason_code: "VERSION_CONFLICT", retryable: false });

    const locked = experienceFail("CANDIDATE_NOT_PENDING");
    expect(locked.status).toBe(409);

    const unknown = experienceFail("SOMETHING_NEW");
    expect(unknown.status).toBe(503);
    expect(await unknown.json()).toEqual({
      ok: false,
      reason: "PERSONAL_SERVICE_UNAVAILABLE",
      reason_code: "PERSONAL_SERVICE_UNAVAILABLE",
      retryable: true,
    });

    const fromError = experienceFailureOf(new Error("SOURCE_NOT_READY"));
    expect(fromError.status).toBe(409);
    expect(await fromError.json()).toMatchObject({ reason_code: "SOURCE_NOT_READY", retryable: false });
  });
});

describe("STC-06 P-03 领域契约：候选关闭、来源适配器仅 JOURNEY、Live 服务状态", () => {
  it("closes Agent candidate generation until G2 consumption chain is verified", () => {
    expect(AGENT_CANDIDATE_GENERATION_CLOSED_REASON).toBe("AGENT_CANDIDATE_GENERATION_CLOSED_UNTIL_G2_CONSUMPTION_CHAIN");
    expect(isAgentCandidateGenerationOpen(false)).toBe(false);
    expect(isAgentCandidateGenerationOpen(true)).toBe(true);
    expect([...PERSONAL_CANDIDATE_DECISIONS]).toEqual(["ACCEPT", "REJECT", "HIDE", "WITHDRAW"]);
    expect([...PERSONAL_CANDIDATE_STATUSES]).toEqual(["PENDING", "ACCEPTED", "REJECTED", "HIDDEN", "WITHDRAWN", "EXPIRED"]);
    expect([...PERSONAL_RESUME_SOURCE_SURFACES]).toEqual(["EXP", "WATCH", "STUDIO", "JOURNEY"]);
    expect([...PERSONAL_JOURNEY_STATUSES]).toEqual(["DRAFT", "IN_PROGRESS", "PAUSED", "ARCHIVED"]);
  });

  it("keeps candidate source descriptors honest (never formal without user confirmation)", () => {
    expect(PERSONAL_INTEREST_SOURCE_DESCRIPTORS.map((item) => item.key)).toEqual(["EXPRESSION", "ORGANIZE", "EVIDENCE", "CANDIDATE"]);
    for (const descriptor of PERSONAL_INTEREST_SOURCE_DESCRIPTORS) {
      expect(descriptor.formalWithoutUserConfirmation).toBe(false);
      expect(descriptor.note.length).toBeGreaterThan(0);
    }
    const candidate = PERSONAL_INTEREST_SOURCE_DESCRIPTORS.find((item) => item.key === "CANDIDATE");
    expect(candidate?.note).toContain("推测 · 待确认");
    expect(candidate?.note).toContain("只有经你确认");
  });

  it("describes resume sources: JOURNEY and WATCH ready, EXP/STUDIO not recoverable", () => {
    expect(describeResumeSourceSurface("JOURNEY").ready).toBe(true);
    expect(describeResumeSourceSurface("WATCH").ready).toBe(true);
    expect(describeResumeSourceSurface("WATCH").note).toContain("不直连 watch_sessions");
    expect(describeResumeSourceSurface("WATCH").note).toContain("WATCH 正式 Checkpoint 服务");
    for (const surface of ["EXP", "STUDIO"]) {
      const described = describeResumeSourceSurface(surface);
      expect(described.ready).toBe(false);
      expect(described.note).toContain("来源暂不可恢复");
    }
    expect(describeResumeSourceSurface("OTHER").ready).toBe(false);
  });

  it("resume registry enables JOURNEY and WATCH, requires a source verifier for WATCH, and never touches watch_sessions directly", () => {
    expect(RESUME_SOURCE_ADAPTERS.map((item) => item.surface)).toEqual(["JOURNEY", "EXP", "WATCH", "STUDIO"]);
    expect(RESUME_SOURCE_ADAPTERS.filter((item) => item.enabled).map((item) => item.surface)).toEqual(["JOURNEY", "WATCH"]);
    for (const item of RESUME_SOURCE_ADAPTERS.filter((entry) => !entry.enabled)) {
      expect(item.reasonCode).toBe("SOURCE_NOT_READY");
    }

    const registry = createPersonalResumeSourceRegistry();
    expect(registry.resolveCheckpoint("EXP", { journey_id: JOURNEY_ID, journey_revision: 1 })).toEqual({ ok: false, reasonCode: "SOURCE_NOT_READY" });
    expect(registry.resolveCheckpoint("WATCH", {})).toEqual({ ok: false, reasonCode: "CHECKPOINT_INVALID" });
    expect(registry.resolveCheckpoint("WATCH", {
      work_id: "33333333-3333-4333-8333-333333333333",
      revision_id: "44444444-4444-4444-8444-444444444444",
      device_scope: "default",
      watch_session_version: 3,
    })).toEqual({
      ok: true,
      checkpoint: {
        workId: "33333333-3333-4333-8333-333333333333",
        revisionId: "44444444-4444-4444-8444-444444444444",
        deviceScope: "default",
        watchSessionVersion: 3,
      },
    });
    expect(registry.resolveCheckpoint("JOURNEY", { journey_id: "bad", journey_revision: 1 }, null)).toEqual({ ok: false, reasonCode: "CHECKPOINT_INVALID" });
    expect(registry.resolveCheckpoint("JOURNEY", { journey_id: JOURNEY_ID, journey_revision: 1 }, { sourceType: "journey", sourceId: JOURNEY_ID, sourceRevision: "9" })).toEqual({ ok: false, reasonCode: "SOURCE_REVISION_INVALID" });
    expect(registry.resolveCheckpoint("JOURNEY", { journey_id: JOURNEY_ID, journey_revision: 1 }, { sourceType: "work_revision", sourceId: JOURNEY_ID, sourceRevision: "1" })).toEqual({ ok: false, reasonCode: "TYPED_REF_INVALID" });
    expect(registry.resolveCheckpoint("JOURNEY", { journey_id: JOURNEY_ID, journey_revision: 1 }, { sourceType: "journey", sourceId: JOURNEY_ID, sourceRevision: "1" })).toEqual({ ok: true, checkpoint: { journeyId: JOURNEY_ID, journeyRevision: 1 } });

    const baseItem = {
      id: "22222222-2222-4222-8222-222222222222",
      sourceSurface: "JOURNEY",
      resumeStatus: "ACTIVE",
    };
    expect(registry.authorizeRecovery({ item: baseItem as never })).toEqual({ ok: true });
    expect(registry.authorizeRecovery({ item: { ...baseItem, sourceSurface: "WATCH" } as never })).toEqual({ ok: true });
    expect(registry.authorizeRecovery({ item: { ...baseItem, resumeStatus: "COMPLETED" } as never })).toEqual({ ok: false, reasonCode: "RECOVERY_BLOCKED" });
    expect(registry.authorizeRecovery({ item: { ...baseItem, sourceSurface: "EXP" } as never })).toEqual({ ok: false, reasonCode: "SOURCE_NOT_READY" });
    expect(registry.buildRecoveryContext({ item: baseItem as never, checkpoint: {}, base: { k: 1 } })).toEqual({ k: 1, adapter: "JOURNEY" });
    expect(registry.recordRecoveryAttempt({ resumeItemId: baseItem.id, sourceSurface: "JOURNEY", status: "READY" })).toEqual({
      adapter: "JOURNEY",
      resume_item_id: baseItem.id,
    });
    expect(registry.recordRecoveryAttempt({ resumeItemId: baseItem.id, sourceSurface: "WATCH", status: "READY" })).toEqual({
      adapter: "WATCH",
      resume_item_id: baseItem.id,
    });

    const registrySource = src("apps/web/lib/personal-resume-source-registry.ts");
    expect(registrySource).not.toMatch(/\.query\s*\(/);
    expect(registrySource).not.toMatch(/from\s+public\.watch_sessions/i);
    expect(registrySource).not.toMatch(/@mohen\/data-access\/.*pool|createPool|pg\b/);
  });

  it("personal space projects real service status without inventing data", () => {
    const byKey = (key: string) => PERSONAL_SERVICES.find((service) => service.key === key);
    expect(byKey("interest")?.status).toBe("CONNECTED");
    expect(byKey("resume")?.status).toBe("PARTIAL");
    expect(byKey("journey")?.status).toBe("CONNECTED");
    expect(byKey("favorites")?.status).toBe("CONNECTED");
    expect(byKey("grant")?.status).toBe("PARTIAL");
    expect(byKey("export")?.status).toBe("CONNECTED");
    expect(byKey("resume")?.note).toContain("来源暂不可恢复");
    expect(byKey("resume")?.note).toContain("观看 WATCH");
    expect(byKey("grant")?.note).toContain("默认 DENY");
    expect(byKey("grant")?.note).toContain("XWK-014");
    expect(byKey("export")?.note).toContain("P-03 六个个人体验表已纳入导出与删除");

    expect(derivePersonalRegionState("overview").status).toBe("PARTIAL");
    expect(derivePersonalRegionState("interest").status).toBe("CONNECTED");
    expect(derivePersonalRegionState("continue").status).toBe("PARTIAL");
    expect(derivePersonalRegionState("journey").status).toBe("CONNECTED");
    expect(derivePersonalRegionState("control").status).toBe("PARTIAL");
    expect(derivePersonalRegionState("continue").holdId).toContain("EXP/STUDIO");
  });
});

describe("STC-06 P-03 源码与迁移边界（本地施工级，生产 DDL/RLS/GRANT 仍 HOLD）", () => {
  const migration = src("supabase/migrations/20261222140000_stc06_personal_experience_p03.sql");

  it("declares the six P-03 tables under personal with RLS and append-only events", () => {
    for (const table of ["interest_topics", "interest_candidates", "interest_relations", "resume_items", "journeys", "domain_events"]) {
      expect(migration).toContain(`create table if not exists personal.${table}`);
      expect(migration).toContain(`alter table personal.${table} enable row level security`);
    }
    expect(migration).toContain("domain_events_append_only_row");
    expect(migration).toContain("domain_events_append_only_truncate");
    expect(migration).toContain("APPEND_ONLY_EVENT");
    expect(migration).toContain("interest_topics_active_title_key");
    expect(migration).toContain("interest_relations_active_key");
    expect(migration).toContain("resume_items_source_checkpoint_key");
    expect(migration).toContain("interest_candidates_decided_check");
    expect(migration).toContain("identity.current_app_principal_id()");
  });

  it("never grants DELETE to runtime for business tables and keeps events select/insert only", () => {
    expect(migration).toContain("grant select, insert on table personal.domain_events to mohen_app_runtime;");
    expect(migration).not.toMatch(/grant[^;]*delete[^;]*to\s+mohen_app_runtime/i);
    expect(migration).not.toMatch(/grant[^;]*update[^;]*on table personal\.domain_events/i);
    expect(migration).toContain("revoke all on table personal.domain_events from public;");
    expect(migration).toContain("has_table_privilege('mohen_app_runtime', 'personal.domain_events', 'UPDATE')");
  });

  it("repository only writes personal tables and never deletes source-domain objects", () => {
    const repo = src("packages/data-access/src/personal-experience-repository.mjs");
    expect(repo).toContain("AGENT_CANDIDATE_GENERATION_CLOSED_UNTIL_G2_CONSUMPTION_CHAIN");
    expect(repo).not.toMatch(/delete\s+from\s+(publication|world|knowledge|studio|public)\./i);
    expect(repo).not.toMatch(/delete\s+from\s+personal\.(interest_topics|interest_candidates|interest_relations|resume_items|journeys)\b/i);
    expect(repo).not.toMatch(/update\s+personal\.domain_events\b/i);
    expect(repo).not.toMatch(/delete\s+from\s+personal\.domain_events\b/i);
    expect(repo).toMatch(/insert into personal\.domain_events/);
    expect(repo).toContain("IDEMPOTENCY_KEY_REUSED");
    expect(repo).toContain("JOURNEY_INVALID_TRANSITION");
    expect(repo).toContain("CANDIDATE_NOT_PENDING");
  });

  it("exposes 12 route files guarded by trusted session + owner override rejection", () => {
    const base = "apps/web/app/api/personal";
    const routes = [
      "interests/route.ts",
      "interests/[interestId]/route.ts",
      "interests/relations/route.ts",
      "interests/relations/[relationId]/route.ts",
      "interests/candidates/route.ts",
      "interests/candidates/[candidateId]/decision/route.ts",
      "resume/route.ts",
      "resume/[resumeItemId]/route.ts",
      "resume/[resumeItemId]/recover/route.ts",
      "journeys/route.ts",
      "journeys/[journeyId]/route.ts",
      "journeys/[journeyId]/commands/route.ts",
    ];
    for (const route of routes) {
      const full = resolve(process.cwd(), base, route);
      expect(existsSync(full), route).toBe(true);
      const code = readFileSync(full, "utf8");
      expect(code, route).toContain("getSession");
      expect(code, route).toContain('experienceFail("AUTH_REQUIRED")');
      // 只读路由（候选列表）与仅用 parseDeleteExpectedVersion（内含 Owner 覆盖拒绝）的 DELETE 路由不直接出现该调用。
      if (route !== "interests/candidates/route.ts" && route !== "interests/relations/[relationId]/route.ts") {
        expect(code, route).toContain("rejectOwnerOverride");
      }
    }
  });
});
