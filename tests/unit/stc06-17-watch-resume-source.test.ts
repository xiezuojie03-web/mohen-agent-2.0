import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  resolveWatchResumeCheckpoint,
  isValidWatchCheckpoint,
  isValidReturnAnchor,
  PERSONAL_RESUME_READY_SURFACES,
} from "../../packages/data-access/src/personal-experience-repository.mjs";
import {
  RESUME_SOURCE_ADAPTERS,
  createPersonalResumeSourceRegistry,
} from "../../apps/web/lib/personal-resume-source-registry";
import { createWatchResumeVerifier } from "../../apps/web/lib/watch-resume-source";
import {
  buildWatchResumeCreatePayload,
  buildWatchResumeReturnAnchor,
} from "../../apps/web/lib/watch-resume";

// STC-06 Batch-17 / WP-G6-04 · PER-010 / XWK-010：
// WATCH 来源 Resume 适配（Checkpoint 引用形状、源端校验器、Route 注入与不直连观看表边界）。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

const WORK_ID = "33333333-3333-4333-8333-333333333333";
const REVISION_ID = "44444444-4444-4444-8444-444444444444";

describe("STC-06 Batch-17 WATCH Resume Checkpoint 引用形状（PER-010）", () => {
  it("accepts only exact work/revision/device/version reference shape", () => {
    const raw = {
      work_id: WORK_ID,
      revision_id: REVISION_ID,
      device_scope: "default",
      watch_session_version: 3,
    };
    expect(resolveWatchResumeCheckpoint(raw, null)).toEqual({
      ok: true,
      checkpoint: {
        workId: WORK_ID,
        revisionId: REVISION_ID,
        deviceScope: "default",
        watchSessionVersion: 3,
      },
    });
    expect(isValidWatchCheckpoint("WATCH", raw, null)).toEqual({
      workId: WORK_ID,
      revisionId: REVISION_ID,
      deviceScope: "default",
      watchSessionVersion: 3,
    });
    expect(isValidWatchCheckpoint("JOURNEY", raw, null)).toBeNull();
    expect(resolveWatchResumeCheckpoint({ ...raw, work_id: "bad" }, null)).toEqual({ ok: false, reasonCode: "CHECKPOINT_INVALID" });
    expect(resolveWatchResumeCheckpoint({ ...raw, device_scope: "bad scope!" }, null)).toEqual({ ok: false, reasonCode: "CHECKPOINT_INVALID" });
    expect(resolveWatchResumeCheckpoint({ ...raw, watch_session_version: 0 }, null)).toEqual({ ok: false, reasonCode: "CHECKPOINT_INVALID" });
    expect(resolveWatchResumeCheckpoint({ ...raw, playhead: 2 }, null)).toEqual({ ok: false, reasonCode: "CHECKPOINT_INVALID" });
    expect(resolveWatchResumeCheckpoint({ ...raw, chapter_ref: "2" }, null)).toEqual({ ok: false, reasonCode: "CHECKPOINT_INVALID" });
    const ref = { sourceType: "work_revision", sourceId: WORK_ID, sourceRevision: REVISION_ID };
    expect(resolveWatchResumeCheckpoint(raw, ref).ok).toBe(true);
    expect(resolveWatchResumeCheckpoint(raw, { ...ref, sourceType: "journey" })).toEqual({ ok: false, reasonCode: "TYPED_REF_INVALID" });
    expect(resolveWatchResumeCheckpoint(raw, { ...ref, sourceId: "55555555-5555-4555-8555-555555555555" })).toEqual({ ok: false, reasonCode: "SOURCE_REVISION_INVALID" });
    expect(resolveWatchResumeCheckpoint(raw, { ...ref, sourceRevision: "55555555-5555-4555-8555-555555555555" })).toEqual({ ok: false, reasonCode: "SOURCE_REVISION_INVALID" });
  });

  it("builds WATCH resume payload with exact typed ref, replay-free checkpoint and safe return anchor", () => {
    const payload = buildWatchResumeCreatePayload(
      { workId: WORK_ID, revisionId: REVISION_ID, deviceScope: "default", watchSessionVersion: 4 },
      { recoverySummary: "继续观看金泽古桥", nextStep: "看完第三章" },
    );
    expect(payload).toEqual({
      source_surface: "WATCH",
      source_ref: { source_type: "work_revision", source_id: WORK_ID, source_revision: REVISION_ID },
      checkpoint_ref: {
        work_id: WORK_ID,
        revision_id: REVISION_ID,
        device_scope: "default",
        watch_session_version: 4,
      },
      recovery_summary: "继续观看金泽古桥",
      next_step: "看完第三章",
      return_anchor: { surface: "watch", path: `/watch?work=${WORK_ID}&revision=${REVISION_ID}`, viewKey: "watch" },
    });
    expect(JSON.stringify(payload)).not.toContain("playhead");
    expect(JSON.stringify(payload)).not.toContain("chapter_ref");
    expect(buildWatchResumeReturnAnchor(WORK_ID, REVISION_ID)).toEqual({
      surface: "watch",
      path: `/watch?work=${WORK_ID}&revision=${REVISION_ID}`,
      viewKey: "watch",
    });
    expect(isValidReturnAnchor(buildWatchResumeReturnAnchor(WORK_ID, REVISION_ID))).toBe(true);
  });
});

describe("STC-06 Batch-17 WATCH 源端校验器（PER-010 / XWK-010）", () => {
  const checkpoint = {
    workId: WORK_ID,
    revisionId: REVISION_ID,
    deviceScope: "default",
    watchSessionVersion: 4,
  };
  const makeVerifier = (options: {
    eligible?: Array<{ work_id: string; revision_id: string }>;
    rowVersion?: number | null;
    readCalls?: Array<Record<string, unknown>>;
  }) =>
    createWatchResumeVerifier({
      token: "session-token",
      repository: {
        async readProgress(_token, input) {
          options.readCalls?.push(input);
          if (options.rowVersion === null) return { item: null };
          return { item: { rowVersion: options.rowVersion ?? 4 } };
        },
      },
      listEligible: async () => options.eligible ?? [{ work_id: WORK_ID, revision_id: REVISION_ID }],
    });

  it("accepts matching principal progress row and current published revision", async () => {
    const readCalls: Array<Record<string, unknown>> = [];
    const verify = makeVerifier({ rowVersion: 4, readCalls });
    expect(await verify({ surface: "WATCH", checkpoint })).toEqual({ ok: true });
    expect(readCalls).toEqual([{ workId: WORK_ID, revisionId: REVISION_ID, deviceScope: "default" }]);
  });

  it("rejects non-WATCH surface and malformed checkpoint without reading source", async () => {
    const readCalls: Array<Record<string, unknown>> = [];
    const verify = makeVerifier({ rowVersion: 4, readCalls });
    expect(await verify({ surface: "EXP", checkpoint })).toEqual({ ok: false, reasonCode: "SOURCE_NOT_READY" });
    expect(await verify({ surface: "WATCH", checkpoint: { ...checkpoint, workId: "bad" } })).toEqual({
      ok: false,
      reasonCode: "CHECKPOINT_INVALID",
    });
    expect(readCalls).toEqual([]);
  });

  it("rejects revoked/unpublished exact revision and marks source invalid", async () => {
    const readCalls: Array<Record<string, unknown>> = [];
    const verify = makeVerifier({ eligible: [], rowVersion: 4, readCalls });
    expect(await verify({ surface: "WATCH", checkpoint })).toEqual({
      ok: false,
      reasonCode: "SOURCE_REVISION_INVALID",
      markInvalid: true,
    });
    expect(readCalls).toEqual([]);
  });

  it("rejects missing progress row as invalid checkpoint and stale version as source revision change", async () => {
    expect(await makeVerifier({ rowVersion: null })({ surface: "WATCH", checkpoint })).toEqual({
      ok: false,
      reasonCode: "CHECKPOINT_INVALID",
      markInvalid: true,
    });
    expect(await makeVerifier({ rowVersion: 5 })({ surface: "WATCH", checkpoint })).toEqual({
      ok: false,
      reasonCode: "SOURCE_REVISION_INVALID",
    });
  });

  it("fails closed through the registry when no WATCH verifier is injected (EXP/STUDIO stay SOURCE_NOT_READY)", async () => {
    expect([...PERSONAL_RESUME_READY_SURFACES]).toEqual(["JOURNEY", "WATCH"]);
    expect(RESUME_SOURCE_ADAPTERS.filter((item) => item.enabled).map((item) => item.surface)).toEqual(["JOURNEY", "WATCH"]);
    const bare = createPersonalResumeSourceRegistry();
    expect(await bare.verifySource({ surface: "WATCH", checkpoint })).toEqual({ ok: false, reasonCode: "SOURCE_NOT_READY" });
    expect(await bare.verifySource({ surface: "EXP", checkpoint })).toEqual({ ok: false, reasonCode: "SOURCE_NOT_READY" });
    expect(await bare.verifySource({ surface: "STUDIO", checkpoint })).toEqual({ ok: false, reasonCode: "SOURCE_NOT_READY" });
    expect(await bare.verifySource({ surface: "JOURNEY", checkpoint: {} })).toEqual({ ok: true });

    const injected = createPersonalResumeSourceRegistry({
      verifySource: async ({ surface }) =>
        surface === "WATCH" ? { ok: true } : { ok: false, reasonCode: "SOURCE_NOT_READY" },
    });
    expect(await injected.verifySource({ surface: "WATCH", checkpoint })).toEqual({ ok: true });
    expect(await injected.verifySource({ surface: "EXP", checkpoint })).toEqual({ ok: false, reasonCode: "SOURCE_NOT_READY" });
  });

  it("routes inject the WATCH verifier and list WATCH sources only through the WATCH service", () => {
    const createRoute = src("apps/web/app/api/personal/resume/route.ts");
    expect(createRoute).toContain("createWatchResumeVerifier({ token })");
    expect(createRoute).toContain("createPersonalResumeSourceRegistry({");
    const recoverRoute = src("apps/web/app/api/personal/resume/[resumeItemId]/recover/route.ts");
    expect(recoverRoute).toContain("createWatchResumeVerifier({ token })");
    expect(recoverRoute).toContain("createPersonalResumeSourceRegistry({");
    const sourcesRoute = src("apps/web/app/api/personal/resume/watch-sources/route.ts");
    expect(sourcesRoute).toContain("createWatchSessionRepository");
    expect(sourcesRoute).toContain("listOwnProgress");
    expect(sourcesRoute).toContain("listWatchEligible");
    expect(sourcesRoute).toContain("isWatchEligibleRevision");
    expect(sourcesRoute).toContain("getSession");
    expect(sourcesRoute).not.toMatch(/public\.watch_sessions/);
    const verifier = src("apps/web/lib/watch-resume-source.ts");
    expect(verifier).not.toMatch(/\.query\s*\(/);
    expect(verifier).not.toMatch(/insert\s+into|update\s+public|delete\s+from/i);
    const panel = src("apps/web/app/personal/components/LiveRegionPanels.tsx");
    expect(panel).toContain("buildWatchResumeCreatePayload");
    expect(panel).not.toContain("/api/watch/sessions");
    const workbench = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(workbench).toContain("/api/personal/resume/watch-sources");
  });
});
