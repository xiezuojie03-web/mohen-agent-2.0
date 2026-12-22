import {
  createWatchSessionRepository,
  getNodePgPool,
  resolveWatchResumeCheckpoint,
} from "@mohen/data-access";
import { listWatchEligible } from "./publication";
import { isWatchEligibleRevision } from "./watch-progress";
import type { PersonalResumeSourceVerifier } from "./personal-resume-source-registry";

// P-03 Resume WATCH 来源端校验器（Batch-17 / WP-G6-04 · PER-010 / XWK-010）：
// Personal Resume 只在保存 Checkpoint 引用；恢复/创建前必须由 WATCH 正式 Checkpoint 服务重核：
//  1) 精确 work_id + revision_id 仍在当前 listWatchEligible() 合格目录内（发布指针/资格/撤权逐请求重核）；
//  2) 本人（可信会话 token → control.current_app_user_id()）在该作品修订 + 设备作用域下确有观看进度行；
//  3) 观看进度行版本与 Checkpoint 引用一致（不静默切换修订/进度版本）。
// 不直连 public.watch_sessions，不返回 playhead/章节正文，不写源表；异常一律失败关闭（由 Repository 转 SOURCE_NOT_READY）。

export interface WatchResumeProgressReader {
  readProgress(
    sessionToken: string,
    input: { workId: string; revisionId: string; deviceScope?: string | null },
  ): Promise<{ item: { rowVersion: number; sessionState?: string } | null }>;
}

export interface WatchResumeVerifierDeps {
  token: string;
  repository?: WatchResumeProgressReader;
  listEligible?: () => Promise<Array<{ work_id: string; revision_id: string }>>;
}

interface NormalizedWatchCheckpoint {
  workId: string;
  revisionId: string;
  deviceScope: string;
  watchSessionVersion: number;
}

function normalizeCheckpoint(
  checkpoint: unknown,
  sourceRef?: { sourceType: string; sourceId: string; sourceRevision: string },
): NormalizedWatchCheckpoint | null {
  if (checkpoint && typeof checkpoint === "object" && !Array.isArray(checkpoint)) {
    const raw = checkpoint as Record<string, unknown>;
    if (
      typeof raw.workId === "string"
      && typeof raw.revisionId === "string"
      && typeof raw.deviceScope === "string"
      && typeof raw.watchSessionVersion === "number"
    ) {
      const shaped = resolveWatchResumeCheckpoint(
        {
          work_id: raw.workId,
          revision_id: raw.revisionId,
          device_scope: raw.deviceScope,
          watch_session_version: raw.watchSessionVersion,
        },
        sourceRef ?? null,
      );
      return shaped.ok && shaped.checkpoint ? shaped.checkpoint : null;
    }
  }
  const resolved = resolveWatchResumeCheckpoint(checkpoint, sourceRef ?? null);
  return resolved.ok && resolved.checkpoint ? resolved.checkpoint : null;
}

export function createWatchResumeVerifier(deps: WatchResumeVerifierDeps): PersonalResumeSourceVerifier {
  const verifySource: PersonalResumeSourceVerifier = async ({ surface, checkpoint, sourceRef }) => {
    if (surface !== "WATCH") return { ok: false, reasonCode: "SOURCE_NOT_READY" };
    const shaped = normalizeCheckpoint(checkpoint, sourceRef);
    if (!shaped) return { ok: false, reasonCode: "CHECKPOINT_INVALID" };
    const eligible = await (deps.listEligible ?? listWatchEligible)();
    if (!isWatchEligibleRevision(eligible, shaped.workId, shaped.revisionId)) {
      // 作品修订已撤回/发布资格失效：来源失效，禁止自动复活（由调用方标记 SOURCE_INVALID）。
      return { ok: false, reasonCode: "SOURCE_REVISION_INVALID", markInvalid: true };
    }
    const repository = deps.repository ?? createWatchSessionRepository(getNodePgPool());
    const { item } = await repository.readProgress(deps.token, {
      workId: shaped.workId,
      revisionId: shaped.revisionId,
      deviceScope: shaped.deviceScope,
    });
    if (!item) {
      // 本人 + 精确修订 + 设备作用域下已无观看进度行：Checkpoint 已不可用。
      return { ok: false, reasonCode: "CHECKPOINT_INVALID", markInvalid: true };
    }
    if (item.sessionState === "ENDED") {
      // 用户已显式结束本次体验：结束的 Session 不作为可恢复 Checkpoint（不自动复活旧行）。
      return { ok: false, reasonCode: "CHECKPOINT_INVALID" };
    }
    if (Number(item.rowVersion) !== shaped.watchSessionVersion) {
      // 观看进度版本已推进：来源 Revision 已变化，禁止静默切换到新版本。
      return { ok: false, reasonCode: "SOURCE_REVISION_INVALID" };
    }
    return { ok: true };
  };
  return verifySource;
}
