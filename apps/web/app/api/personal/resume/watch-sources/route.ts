import { createWatchSessionRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import { personalTokenOf } from "../../../../../lib/personal-api";
import { listWatchEligible } from "../../../../../lib/publication";
import { isWatchEligibleRevision } from "../../../../../lib/watch-progress";
import {
  experienceFail,
  experienceFailureOf,
  experienceJson,
} from "../../../../../lib/personal-experience-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// P-03 Resume WATCH 来源发现（Batch-17 / WP-G6-04 · PER-010 / XWK-010）：
// 只经 WATCH 正式服务（createWatchSessionRepository().listOwnProgress + listWatchEligible）读取本人观看进度，
// 返回可作为 Resume 来源的精确作品修订 + 设备作用域 + 观看进度行版本；
// 不在 Personal 保存 playhead/章节正文，已撤回/资格失效的作品不出现在来源列表。
export async function GET() {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  try {
    const eligible = await listWatchEligible();
    const repository = createWatchSessionRepository(getNodePgPool());
    const { items } = await repository.listOwnProgress(token, { limit: 20 });
    const sources = [];
    for (const item of items) {
      // 已显式结束的观看 Session 不再作为可恢复来源（WAT-019：ENDED 不复活旧行，继续需新建 ACTIVE）。
      if (item.sessionState === "ENDED") continue;
      if (!isWatchEligibleRevision(eligible, item.workId, item.revisionId)) continue;
      const work = eligible.find((entry) => entry.work_id === item.workId && entry.revision_id === item.revisionId);
      sources.push({
        work_id: item.workId,
        revision_id: item.revisionId,
        device_scope: item.deviceScope,
        watch_session_version: item.rowVersion,
        chapter_ref: item.chapterRef,
        updated_at: item.updatedAt,
        title: typeof work?.title === "string" ? work.title : "",
      });
    }
    return experienceJson({ ok: true, sources });
  } catch (error) {
    return experienceFailureOf(error);
  }
}
