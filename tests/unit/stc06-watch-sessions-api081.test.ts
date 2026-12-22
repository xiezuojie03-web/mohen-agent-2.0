import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  WATCH_DEFAULT_DEVICE_SCOPE,
  WATCH_DEVICE_SCOPE_RE,
  WATCH_PLAYHEAD_UNITS,
  validWatchPlayhead,
} from "../../packages/data-access/src/watch-session-repository.mjs";
import {
  WATCH_PROGRESS_DEFAULT_SCOPE,
  buildWatchProgressPayload,
  hasWatchOwnerOverride,
  isWatchEligibleRevision,
  parseWatchSessionQuery,
  parseWatchSessionSaveInput,
  resolveRestoredChapter,
  watchSessionErrorResponse,
} from "../../apps/web/lib/watch-progress";

// STC-06 H-04 / API-081 观看进度：Route 解析、客户端恢复投影、Repository/迁移边界。
// 真实 RLS/GRANT/事务集成另见隔离库证据 STC06_WATCH_SESSIONS_ISOLATED_VERIFY_20261222.json。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");
const WORK = "11111111-1111-4111-8111-111111111111";
const REVISION = "22222222-2222-4222-8222-222222222222";
const KEY = "90000000-0000-4000-8000-000000000001";

describe("STC-06 API-081 请求解析（兼容旧字段 + 显式可选扩展 + 拒绝 Owner 覆盖）", () => {
  it("parse save input: keeps legacy work_id/revision_id/playhead and defaults", () => {
    const parsed = parseWatchSessionSaveInput({ work_id: WORK, revision_id: REVISION, playhead: 2 });
    expect(parsed).toEqual({
      ok: true,
      value: {
        action: "SAVE_POSITION",
        workId: WORK,
        revisionId: REVISION,
        chapterRef: null,
        playhead: 2,
        playheadUnit: "CHAPTER_INDEX",
        deviceScope: "default",
        expectedVersion: null,
        idempotencyKey: null,
      },
    });
  });

  it("parse save input: accepts chapter_ref/playhead_unit/device_scope/expected_version/idempotency_key", () => {
    const parsed = parseWatchSessionSaveInput({
      work_id: WORK,
      revision_id: REVISION,
      playhead: 3,
      chapter_ref: " 3 ",
      playhead_unit: "CHAPTER_INDEX",
      device_scope: "tablet_1",
      expected_version: 2,
    }, KEY);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.value.chapterRef).toBe("3");
      expect(parsed.value.deviceScope).toBe("tablet_1");
      expect(parsed.value.expectedVersion).toBe(2);
      expect(parsed.value.idempotencyKey).toBe(KEY);
    }
  });

  it("rejects client Owner override and malformed fields", () => {
    expect(parseWatchSessionSaveInput({ work_id: WORK, revision_id: REVISION, playhead: 0, owner_user_id: WORK })).toEqual({ ok: false, status: 403, reason: "PRINCIPAL_MISMATCH" });
    expect(parseWatchSessionSaveInput({ work_id: WORK, revision_id: REVISION, playhead: 0, principal_id: WORK })).toEqual({ ok: false, status: 403, reason: "PRINCIPAL_MISMATCH" });
    expect(hasWatchOwnerOverride({ userId: "x" })).toBe(true);
    expect(hasWatchOwnerOverride({ work_id: WORK })).toBe(false);
    expect(parseWatchSessionSaveInput({ work_id: WORK, revision_id: REVISION, playhead: -1 })).toEqual({ ok: false, status: 400, reason: "work_revision_playhead_required" });
    expect(parseWatchSessionSaveInput({ revision_id: REVISION, playhead: 0 })).toEqual({ ok: false, status: 400, reason: "work_revision_playhead_required" });
    expect(parseWatchSessionSaveInput({ work_id: WORK, revision_id: REVISION, playhead: 0, chapter_ref: "x".repeat(129) })).toEqual({ ok: false, status: 400, reason: "TYPED_REF_INVALID" });
    expect(parseWatchSessionSaveInput({ work_id: WORK, revision_id: REVISION, playhead: 0, playhead_unit: "HISTORICAL_TIME" })).toEqual({ ok: false, status: 400, reason: "TYPED_REF_INVALID" });
    expect(parseWatchSessionSaveInput({ work_id: WORK, revision_id: REVISION, playhead: 0, device_scope: "bad scope!" })).toEqual({ ok: false, status: 400, reason: "TYPED_REF_INVALID" });
    expect(parseWatchSessionSaveInput({ work_id: WORK, revision_id: REVISION, playhead: 0, expected_version: -1 })).toEqual({ ok: false, status: 409, reason: "VERSION_CONFLICT" });
    expect(parseWatchSessionSaveInput({ work_id: WORK, revision_id: REVISION, playhead: 0 }, "not-a-uuid")).toEqual({ ok: false, status: 400, reason: "TYPED_REF_INVALID" });
  });

  it("parse GET query with exact work/revision and optional device scope", () => {
    const params = new URLSearchParams(`work_id=${WORK}&revision_id=${REVISION}`);
    expect(parseWatchSessionQuery(params)).toEqual({ ok: true, value: { workId: WORK, revisionId: REVISION, deviceScope: "default" } });
    const scoped = new URLSearchParams(`work_id=${WORK}&revision_id=${REVISION}&device_scope=tablet`);
    expect(parseWatchSessionQuery(scoped)).toEqual({ ok: true, value: { workId: WORK, revisionId: REVISION, deviceScope: "tablet" } });
    expect(parseWatchSessionQuery(new URLSearchParams("revision_id=r"))).toEqual({ ok: false, status: 400, reason: "work_revision_required" });
    expect(parseWatchSessionQuery(new URLSearchParams(`work_id=${WORK}&revision_id=${REVISION}&device_scope=a b`))).toEqual({ ok: false, status: 400, reason: "TYPED_REF_INVALID" });
  });

  it("eligibility predicate requires exact work + exact revision in current eligible list", () => {
    const works = [{ work_id: WORK, revision_id: REVISION }, { work_id: "w2", revision_id: "r2" }];
    expect(isWatchEligibleRevision(works, WORK, REVISION)).toBe(true);
    expect(isWatchEligibleRevision(works, WORK, "other-revision")).toBe(false);
    expect(isWatchEligibleRevision(works, "other-work", REVISION)).toBe(false);
    expect(isWatchEligibleRevision([], WORK, REVISION)).toBe(false);
  });

  it("maps repository errors to API reasons (VERSION_CONFLICT/IDEMPOTENCY_KEY_REUSED/TYPED_REF_INVALID/session/unknown)", () => {
    expect(watchSessionErrorResponse(new Error("VERSION_CONFLICT"))).toEqual({ status: 409, reason: "VERSION_CONFLICT" });
    expect(watchSessionErrorResponse(new Error("IDEMPOTENCY_KEY_REUSED"))).toEqual({ status: 409, reason: "IDEMPOTENCY_KEY_REUSED" });
    expect(watchSessionErrorResponse(new Error("TYPED_REF_INVALID"))).toEqual({ status: 400, reason: "TYPED_REF_INVALID" });
    expect(watchSessionErrorResponse(new Error("WATCH_IDENTITY_SESSION_REQUIRED"))).toEqual({ status: 401, reason: "login_required" });
    expect(watchSessionErrorResponse(new Error("boom"))).toEqual({ status: 503, reason: "watch_service_unavailable" });
  });
});

describe("STC-06 API-081 客户端恢复与保存投影（不发送 Owner 字段）", () => {
  it("resolves restored chapter only for in-range chapter index", () => {
    expect(resolveRestoredChapter({ ok: true, playhead: 2, playhead_unit: "CHAPTER_INDEX" }, 4)).toBe(2);
    expect(resolveRestoredChapter({ ok: true, playhead: 2 }, 4)).toBe(2);
    expect(resolveRestoredChapter({ ok: true, playhead: 9, playhead_unit: "CHAPTER_INDEX" }, 4)).toBeNull();
    expect(resolveRestoredChapter({ ok: true, playhead: 2, playhead_unit: "MEDIA_SECONDS" }, 4)).toBeNull();
    expect(resolveRestoredChapter({ ok: true, playhead: null }, 4)).toBeNull();
    expect(resolveRestoredChapter({ ok: false }, 4)).toBeNull();
    expect(resolveRestoredChapter({ ok: true, playhead: 1 }, 0)).toBeNull();
    expect(resolveRestoredChapter({ ok: true, playhead: 1.5, playhead_unit: "CHAPTER_INDEX" }, 4)).toBeNull();
  });

  it("builds save payload with exact revision and chapter ref, no owner fields", () => {
    const payload = buildWatchProgressPayload(WORK, REVISION, 3);
    expect(payload).toEqual({
      work_id: WORK,
      revision_id: REVISION,
      chapter_ref: "3",
      playhead: 3,
      playhead_unit: "CHAPTER_INDEX",
      device_scope: WATCH_PROGRESS_DEFAULT_SCOPE,
    });
    expect(hasWatchOwnerOverride(payload)).toBe(false);
  });

  it("repository helpers validate playhead and scopes", () => {
    expect(validWatchPlayhead(0)).toBe(true);
    expect(validWatchPlayhead(2.5)).toBe(true);
    expect(validWatchPlayhead(-0.1)).toBe(false);
    expect(validWatchPlayhead(Number.NaN)).toBe(false);
    expect(validWatchPlayhead("2")).toBe(false);
    expect([...WATCH_PLAYHEAD_UNITS]).toEqual(["CHAPTER_INDEX", "MEDIA_SECONDS"]);
    expect(WATCH_DEFAULT_DEVICE_SCOPE).toBe("default");
    expect(WATCH_DEVICE_SCOPE_RE.test("tablet_1")).toBe(true);
    expect(WATCH_DEVICE_SCOPE_RE.test("bad scope")).toBe(false);
  });
});

describe("STC-06 H-04 迁移 / Repository / Route 源码边界", () => {
  const migration = src("supabase/migrations/20261222150000_stc06_watch_sessions_owner_revision.sql");

  it("quarantines legacy rows without guessing owner/revision and rebuilds owner+revision+device table", () => {
    expect(migration).toContain("watch_sessions_legacy_unattributed");
    expect(migration).toContain("LEGACY_UNATTRIBUTED");
    expect(migration).toContain("insert into public.watch_sessions_legacy_unattributed");
    expect(migration).toContain("drop table public.watch_sessions;");
    expect(migration).toContain("owner_user_id uuid not null references public.users(user_id)");
    expect(migration).toContain("revision_id uuid not null");
    expect(migration).toContain("unique (owner_user_id, work_id, revision_id, device_scope)");
    expect(migration).toContain("chapter_ref");
    expect(migration).toContain("playhead_unit");
    expect(migration).toContain("row_version bigint not null default 1");
    expect(migration).toContain("last_write_key uuid");
    expect(migration).toContain("last_write_digest text");
  });

  it("enforces RLS owner policy and runtime select/insert/update only (no delete)", () => {
    expect(migration).toContain("alter table public.watch_sessions enable row level security");
    expect(migration).toContain("create policy watch_sessions_owner");
    expect(migration).toContain("owner_user_id = control.current_app_user_id()");
    expect(migration).toContain("revoke delete on table public.watch_sessions from mohen_app_runtime");
    expect(migration).toContain("grant select, insert, update on table public.watch_sessions to mohen_app_runtime");
    expect(migration).not.toMatch(/grant[^;]*delete[^;]*to\s+mohen_app_runtime/i);
    expect(migration).toContain("revoke all on table public.watch_sessions_legacy_unattributed from public");
    expect(migration).toContain("has_table_privilege('mohen_app_runtime','public.watch_sessions_legacy_unattributed','SELECT')");
  });

  it("repository uses trusted app transaction, owner from DB session, never deletes", () => {
    const repo = src("packages/data-access/src/watch-session-repository.mjs");
    expect(repo).toContain("createAppTransaction");
    expect(repo).toContain("control.current_app_user_id()");
    expect(repo).toContain("IDEMPOTENCY_KEY_REUSED");
    expect(repo).toContain("VERSION_CONFLICT");
    expect(repo).not.toMatch(/delete\s+from\s+public\.watch_sessions/i);
    expect(repo).not.toMatch(/ownerUserId\s*=|input\.owner/i);
  });

  it("route rechecks eligibility per request, drops direct SQL and returns no-store", () => {
    const route = src("apps/web/app/api/watch/sessions/route.ts");
    expect(route).toContain("listWatchEligible");
    expect(route).toContain("isWatchEligibleRevision");
    expect(route).toContain("createWatchSessionRepository");
    expect(route).toContain("personalTokenOf(session)");
    expect(route).toContain("private, no-store, max-age=0");
    expect(route).not.toContain("queryRows");
    expect(route).not.toMatch(/listPublished\(\)/);
    expect(route).toContain("not_published");
    expect(route).toContain("login_required");
  });

  it("WatchGallery persists/restores progress only after hydration and stays honest for guests", () => {
    const gallery = src("apps/web/app/watch/WatchGallery.tsx");
    expect(gallery).toContain("/api/watch/sessions?");
    expect(gallery).toContain("progressHydratedRef.current !== key");
    expect(gallery).toContain("当前章节仅在页面内有效");
    expect(gallery).toContain("本人 + 精确作品修订 + 设备作用域");
    expect(gallery).not.toContain("/api/personal");
  });
});
