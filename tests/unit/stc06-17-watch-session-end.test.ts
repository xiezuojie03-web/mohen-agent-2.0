import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  WATCH_SESSION_ACTIONS,
  WATCH_SESSION_STATES,
  WATCH_COMPLETION_STATES,
} from "../../packages/data-access/src/watch-session-repository.mjs";
import {
  buildWatchProgressPayload,
  buildWatchSessionEndPayload,
  newWatchIdempotencyKey,
  parseWatchSessionSaveInput,
  watchSessionErrorResponse,
} from "../../apps/web/lib/watch-progress";
import { createWatchResumeVerifier } from "../../apps/web/lib/watch-resume-source";

// STC-06 Batch-17 WP-G3-02 WAT-017 / WAT-019 / XWK-015：结束本次体验、完成状态与幂等回执。
// 真实 RLS/GRANT/回执/CAS 集成另见隔离库证据 STC06_WATCH_SESSION_END_ISOLATED_VERIFY_20261222.json。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");
const WORK = "11111111-1111-4111-8111-111111111111";
const REVISION = "22222222-2222-4222-8222-222222222222";
const KEY = "90000000-0000-4000-8000-000000000002";
const KEY2 = "90000000-0000-4000-8000-000000000003";

describe("STC-06 WAT-019 请求解析（SAVE_POSITION / END_SESSION，MARK_COMPLETE 未授权）", () => {
  it("defaults to SAVE_POSITION and accepts explicit END_SESSION only with version + idempotency key", () => {
    const legacy = parseWatchSessionSaveInput({ work_id: WORK, revision_id: REVISION, playhead: 1 });
    expect(legacy.ok).toBe(true);
    if (legacy.ok) expect(legacy.value.action).toBe("SAVE_POSITION");

    const missingVersion = parseWatchSessionSaveInput({ action: "END_SESSION", work_id: WORK, revision_id: REVISION, playhead: 1 }, KEY);
    expect(missingVersion).toEqual({ ok: false, status: 400, reason: "VERSION_REQUIRED" });
    const missingKey = parseWatchSessionSaveInput({ action: "END_SESSION", work_id: WORK, revision_id: REVISION, playhead: 1, expected_version: 3 });
    expect(missingKey).toEqual({ ok: false, status: 400, reason: "IDEMPOTENCY_KEY_REQUIRED" });

    const ended = parseWatchSessionSaveInput({
      action: "END_SESSION",
      work_id: WORK,
      revision_id: REVISION,
      chapter_ref: "2",
      playhead: 2,
      expected_version: 3,
    }, KEY);
    expect(ended).toEqual({
      ok: true,
      value: {
        action: "END_SESSION",
        workId: WORK,
        revisionId: REVISION,
        chapterRef: "2",
        playhead: 2,
        playheadUnit: "CHAPTER_INDEX",
        deviceScope: "default",
        expectedVersion: 3,
        idempotencyKey: KEY,
      },
    });
  });

  it("rejects MARK_COMPLETE and unknown actions; keeps Owner override rejection", () => {
    expect(parseWatchSessionSaveInput({ action: "MARK_COMPLETE", work_id: WORK, revision_id: REVISION, playhead: 1, expected_version: 1 }, KEY))
      .toEqual({ ok: false, status: 400, reason: "ACTION_NOT_ALLOWED" });
    expect(parseWatchSessionSaveInput({ action: "DESTROY", work_id: WORK, revision_id: REVISION, playhead: 1 }))
      .toEqual({ ok: false, status: 400, reason: "ACTION_NOT_ALLOWED" });
    expect(parseWatchSessionSaveInput({ action: "END_SESSION", work_id: WORK, revision_id: REVISION, playhead: 1, expected_version: 1, owner_user_id: WORK }, KEY))
      .toEqual({ ok: false, status: 403, reason: "PRINCIPAL_MISMATCH" });
    expect([...WATCH_SESSION_ACTIONS]).toEqual(["SAVE_POSITION", "END_SESSION"]);
    expect([...WATCH_SESSION_STATES]).toEqual(["ACTIVE", "ENDED"]);
    expect([...WATCH_COMPLETION_STATES]).toEqual(["NOT_MARKED", "USER_MARKED_COMPLETE"]);
  });

  it("maps end-state errors to honest HTTP statuses", () => {
    expect(watchSessionErrorResponse(new Error("SESSION_ENDED"))).toEqual({ status: 409, reason: "SESSION_ENDED" });
    expect(watchSessionErrorResponse(new Error("ACTION_NOT_ALLOWED"))).toEqual({ status: 400, reason: "ACTION_NOT_ALLOWED" });
    expect(watchSessionErrorResponse(new Error("VERSION_REQUIRED"))).toEqual({ status: 400, reason: "VERSION_REQUIRED" });
    expect(watchSessionErrorResponse(new Error("IDEMPOTENCY_KEY_REQUIRED"))).toEqual({ status: 400, reason: "IDEMPOTENCY_KEY_REQUIRED" });
  });

  it("builds END_SESSION payload with only precise revision/chapter/device/version/key (no Owner fields)", () => {
    const payload = buildWatchSessionEndPayload(WORK, REVISION, 2, { expectedVersion: 5, idempotencyKey: KEY });
    expect(payload).toEqual({
      action: "END_SESSION",
      work_id: WORK,
      revision_id: REVISION,
      chapter_ref: "2",
      playhead: 2,
      playhead_unit: "CHAPTER_INDEX",
      device_scope: "default",
      expected_version: 5,
      idempotency_key: KEY,
    });
    expect(payload).not.toHaveProperty("owner_user_id");
    expect(payload).not.toHaveProperty("principal_id");
    expect(payload).not.toHaveProperty("completion_state");

    const plain = buildWatchProgressPayload(WORK, REVISION, 1);
    expect(Object.keys(plain)).toEqual(["work_id", "revision_id", "chapter_ref", "playhead", "playhead_unit", "device_scope"]);
    const withMeta = buildWatchProgressPayload(WORK, REVISION, 1, "default", { expectedVersion: 0, idempotencyKey: KEY2 });
    expect(withMeta).toMatchObject({ expected_version: 0, idempotency_key: KEY2 });
    expect(newWatchIdempotencyKey()).toMatch(/^[0-9a-f-]{36}$/i);
  });
});

describe("STC-06 迁移 / Repository / Route / 界面源码边界（END_SESSION）", () => {
  const migration = src("supabase/migrations/20261222180000_stc06_watch_session_end_state.sql");
  const repo = src("packages/data-access/src/watch-session-repository.mjs");
  const route = src("apps/web/app/api/watch/sessions/route.ts");

  it("migration adds end fields, partial ACTIVE uniqueness and append-only receipts with minimal grants", () => {
    expect(migration).toContain("session_state");
    expect(migration).toContain("ended_at");
    expect(migration).toContain("completion_state");
    expect(migration).toContain("exit_reason");
    expect(migration).toContain("'USER_END'");
    expect(migration).toContain("where session_state = 'ACTIVE'");
    expect(migration).toContain("watch_session_mutation_receipts");
    expect(migration).toContain("unique (owner_user_id, idempotency_key)");
    expect(migration).toContain("APPEND_ONLY_RECEIPT");
    expect(migration).toContain("grant select, insert on table public.watch_session_mutation_receipts to mohen_app_runtime");
    expect(migration).not.toMatch(/grant[^;]*update[^;]*on table public\.watch_session_mutation_receipts/i);
    expect(migration).not.toMatch(/grant[^;]*delete[^;]*on table public\.watch_session_mutation_receipts/i);
    expect(migration).toContain("enable row level security");
  });

  it("repository implements receipts replay, END_SESSION atomic state, SESSION_ENDED and explicit continue", () => {
    expect(repo).toContain("watch_session_mutation_receipts");
    expect(repo).toContain("END_SESSION");
    expect(repo).toContain("SESSION_ENDED");
    expect(repo).toContain("identity.current_app_principal_id()");
    expect(repo).toContain("session_state = 'ENDED'");
    expect(repo).toContain("completion_state = 'NOT_MARKED', exit_reason = 'USER_END'");
    expect(repo).toContain("alreadyEnded");
    expect(repo).not.toMatch(/delete\s+from\s+public\.watch_sessions/i);
    expect(repo).not.toMatch(/ownerUserId\s*=|input\.owner/i);
  });

  it("route forwards action and returns end-state fields", () => {
    expect(route).toContain("action: value.action");
    expect(route).toContain("session_state: item.sessionState");
    expect(route).toContain("completion_state: item.completionState");
    expect(route).toContain("exit_reason: item.exitReason");
    expect(route).toContain("ended_at: item.endedAt");
    expect(route).toContain("already_ended");
    expect(route).not.toContain('action: "MARK_COMPLETE"');
  });

  it("WatchGallery exposes explicit end / continue actions and never auto-ends", () => {
    const gallery = src("apps/web/app/watch/WatchGallery.tsx");
    expect(gallery).toContain("结束本次体验");
    expect(gallery).toContain("继续观看");
    expect(gallery).toContain("buildWatchSessionEndPayload");
    expect(gallery).toContain("expectedVersion: 0");
    expect(gallery).not.toContain("MARK_COMPLETE");
    expect(gallery).not.toContain("sendBeacon");
    expect(gallery).not.toContain("beforeunload");
    expect(gallery).toContain("SESSION_ENDED");
  });

  it("WATCH resume verifier refuses an ENDED session as a recoverable checkpoint", async () => {
    const checkpoint = { workId: WORK, revisionId: REVISION, deviceScope: "default", watchSessionVersion: 4 };
    const verify = createWatchResumeVerifier({
      token: "session-token",
      repository: {
        async readProgress() {
          return { item: { rowVersion: 4, sessionState: "ENDED" } };
        },
      },
      listEligible: async () => [{ work_id: WORK, revision_id: REVISION }],
    });
    expect(await verify({ surface: "WATCH", checkpoint })).toEqual({ ok: false, reasonCode: "CHECKPOINT_INVALID" });
    const sourcesRoute = src("apps/web/app/api/personal/resume/watch-sources/route.ts");
    expect(sourcesRoute).toContain('item.sessionState === "ENDED"');
  });
});
