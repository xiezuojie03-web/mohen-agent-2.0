// STC-05 W-01 + C-04（B3 §11.8.5 / §11.9.1）：
// WATCH Demo 目录的唯一组装点——发布资格来自 Demo 发布投影（Admin 演示的已发布列表），
// 章节内容来自 WATCH 演示夹具；两者按精确 work+revision 匹配，不做"最新版本"推断。
//
// 规则（Demo 内可验证的 C-04 闭环）：
// 1. DemoSession 尚未出现 Admin 状态（按键不存在）时，视为夹具默认已发布集合，保持 W-01 世界可体验；
// 2. DemoSession 已有 Admin 状态时，只消费其中「已发布」的精确 work+revision；
//    在 Admin 下架撤回后，作品必须从世界消失，且直接入口失败关闭；
// 3. 已发布但夹具没有章节的作品（例如 Admin 里新发布的作品）用发布内容里的 beats 组装章节，
//    绝不借用其他作品的章节冒充。
// 本模块是纯函数 + 只读 DemoSession，不访问 /api/**、Supabase、Storage、Provider。
import type { Beat } from "../../../lib/studio-creation";
import { readAdminDemoPublishedWorks, type DemoPublishedWork } from "../mohen/demo/workface-demo-api";
import {
  ALL_WATCH_DEMO_WORKS,
  findWatchDemoWork,
  WATCH_DEMO_DISCLAIMER,
  type WatchDemoChapter,
  type WatchDemoWork,
} from "./watch-demo-fixtures";

/** 关闭 Admin 状态时（纯 WATCH 会话）使用的默认已发布集合：全部演示夹具作品。 */
export function defaultDemoPublication(): DemoPublishedWork[] {
  return ALL_WATCH_DEMO_WORKS.map((work) => ({
    workId: work.workId,
    revision: work.revision,
    title: work.title,
    revisionNo: work.revisionLabel.replace(/[^\d]/g, "") || null,
    content: null,
  }));
}

/** Demo 发布投影：Admin 状态存在时以其为准，否则回落到夹具默认集合。 */
export function readDemoPublication(): DemoPublishedWork[] {
  const published = readAdminDemoPublishedWorks();
  return published ?? defaultDemoPublication();
}

function parsePublishedBeats(content: string | null): Beat[] {
  if (!content) return [];
  try {
    const parsed = JSON.parse(content) as { beats?: Beat[] };
    if (!Array.isArray(parsed.beats)) return [];
    return parsed.beats.filter(
      (beat): beat is Beat =>
        Boolean(beat) && typeof beat.title === "string" && typeof beat.narration === "string",
    );
  } catch {
    return [];
  }
}

function chaptersFromPublished(entry: DemoPublishedWork): WatchDemoChapter[] {
  return parsePublishedBeats(entry.content).map((beat, index) => ({
    id: `demo:chapter/${entry.workId.replace(/^demo:work\//, "")}/${index + 1}`,
    title: beat.title,
    narration: beat.narration,
    visual: beat.visual || "（本章暂无画面描述）",
    provenance:
      Array.isArray(beat.provenanceRefs) && beat.provenanceRefs.length > 0
        ? beat.provenanceRefs.filter((ref): ref is string => typeof ref === "string")
        : ["演示发布内容未附出处：本章不提供可读来源，也不补造来源。"],
  }));
}

function fromPublished(entry: DemoPublishedWork): WatchDemoWork {
  return {
    workId: entry.workId,
    revision: entry.revision,
    title: entry.title,
    author: "演示发布 · Admin 发布结果",
    contentType: "curated",
    contentTypeLabel: "已发布作品 · 图文",
    revisionLabel: entry.revisionNo ? `修订 ${entry.revisionNo}` : "修订号未登记",
    summary: "本作品来自 Admin 演示里的发布结果；章节内容取自该精确修订的发布内容。",
    theme: "place",
    chapters: chaptersFromPublished(entry),
  };
}

export interface DemoCatalogueEntry {
  work: WatchDemoWork;
  /** 该作品来自 WATCH 夹具（有策展章节），还是仅来自发布投影（按发布内容组装）。 */
  fromFixture: boolean;
}

/**
 * Demo 世界的可消费作品集合：发布投影 ∩ 精确 work+revision。
 * 夹具作品仅在发布投影里存在同一 work+revision 时才出现在世界；发布被撤回即移除。
 */
export function readDemoCatalogue(): DemoCatalogueEntry[] {
  const published = readDemoPublication();
  return published.map((entry) => {
    const fixture = findWatchDemoWork(entry.workId, entry.revision);
    return fixture
      ? { work: fixture, fromFixture: true }
      : { work: fromPublished(entry), fromFixture: false };
  });
}

export type DemoEntryResolution =
  | { status: "NO_ENTRY"; work: null; chapter: number }
  | { status: "OK"; work: WatchDemoWork; chapter: number }
  | { status: "NOT_PUBLISHED"; reason: string }
  | { status: "REVISION_STALE"; reason: string };

/**
 * C-02/C-03/C-04 目标端重验：交入的 workId/revision 必须是当前发布投影里的精确条目。
 * 引用作品不在投影中一律失败关闭；revision 与投影不一致时明确判定为修订失效（不自动跟随新修订）。
 */
export function resolveDemoEntry(
  workId: string | null,
  revisionId: string | null,
  chapter: number | null,
): DemoEntryResolution {
  if (!workId) return { status: "NO_ENTRY", work: null, chapter: 0 };
  const catalogue = readDemoCatalogue();
  const sameWork = catalogue.filter((entry) => entry.work.workId === workId);
  if (sameWork.length === 0) {
    return {
      status: "NOT_PUBLISHED",
      reason: "该作品当前不在演示发布结果中（未发布、已撤回或资格失效），系统拒绝进入。",
    };
  }
  const exact = sameWork.find((entry) => !revisionId || entry.work.revision === revisionId);
  if (!exact) {
    return {
      status: "REVISION_STALE",
      reason: "交入的修订已不是当前发布结果：作品已更新或被撤回，系统不会自动跳转到新修订。",
    };
  }
  const chapters = exact.work.chapters.length;
  const requested = typeof chapter === "number" && Number.isFinite(chapter) ? chapter : 0;
  const index = chapters === 0 ? 0 : Math.min(Math.max(0, Math.floor(requested)), chapters - 1);
  return { status: "OK", work: exact.work, chapter: index };
}

export const WATCH_DEMO_CATALOGUE_DISCLAIMER = WATCH_DEMO_DISCLAIMER;
