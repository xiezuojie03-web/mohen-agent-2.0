// P-03 Resume WATCH 来源（PER-010 / XWK-010）纯函数边界：
// 只构造 WATCH 正式 Checkpoint 引用（作品精确修订 + 设备作用域 + 观看进度行版本）与合法站内返回锚点；
// 不复制 playhead / 章节正文 / 作品内容；来源真源始终是 WATCH（public.watch_sessions + API-081 服务）。
// 纯函数不依赖服务器模块，供 Live 面板与服务端共用。
export const WATCH_RESUME_DEFAULT_DEVICE_SCOPE = "default";

export interface WatchResumeSourceInput {
  workId: string;
  revisionId: string;
  deviceScope: string;
  watchSessionVersion: number;
}

export interface WatchResumeSourceView {
  work_id: string;
  revision_id: string;
  device_scope: string;
  watch_session_version: number;
  chapter_ref: string | null;
  updated_at: string;
  title: string;
}

export function buildWatchResumeReturnAnchor(workId: string, revisionId: string): Record<string, unknown> {
  const params = new URLSearchParams({ work: workId, revision: revisionId });
  return { surface: "watch", path: `/watch?${params.toString()}`, viewKey: "watch" };
}

export function buildWatchResumeCreatePayload(
  source: WatchResumeSourceInput,
  input: { recoverySummary: string; nextStep?: string | null },
): Record<string, unknown> {
  const nextStep = typeof input.nextStep === "string" ? input.nextStep.trim() : "";
  return {
    source_surface: "WATCH",
    source_ref: {
      source_type: "work_revision",
      source_id: source.workId,
      source_revision: source.revisionId,
    },
    checkpoint_ref: {
      work_id: source.workId,
      revision_id: source.revisionId,
      device_scope: source.deviceScope,
      watch_session_version: source.watchSessionVersion,
    },
    recovery_summary: input.recoverySummary,
    ...(nextStep ? { next_step: nextStep } : {}),
    return_anchor: buildWatchResumeReturnAnchor(source.workId, source.revisionId),
  };
}
