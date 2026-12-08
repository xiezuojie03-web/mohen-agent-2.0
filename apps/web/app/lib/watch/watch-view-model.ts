// STC-05 WATCH ViewModel（B3 §11.8.3）：把 Demo/Live 作品投影为可渲染卡片结构。
// 纯函数：不触 React/网络/DB，不产生资格、不持有数据库权限。
import type { PublishedWork } from "../../../lib/publication";
import { WATCH_DEMO_THEMES, type WatchDemoWork } from "./watch-demo-fixtures";

export interface WatchWorkViewModel {
  workId: string;
  revision: string;
  title: string;
  subtitle: string;
  contentTypeLabel: string;
  revisionLabel: string;
  summary: string;
  theme: string;
  /** 展示用的主题标签（R4 卡片封面上的主题身份）。 */
  themeLabel: string;
  chapterCount: number;
  demo: boolean;
  /**
   * 消费资格展示标签。卡片上的资格只是展示信息，不构成访问授权；
   * 目标端（WATCH 自己或 Live 目录 API）必须重新核验。
   */
  qualificationLabel: string;
  /** C-02 身份链：演示作品对应的 HOME 策展对象 typed ref（Live 为空）。 */
  sourceSubjectRef?: string;
}

const THEME_LABELS = new Map<string, string>(WATCH_DEMO_THEMES.map((t) => [t.key, t.label]));

export function toDemoWorkViewModel(work: WatchDemoWork): WatchWorkViewModel {
  return {
    workId: work.workId,
    revision: work.revision,
    title: work.title,
    subtitle: work.author,
    contentTypeLabel: work.contentTypeLabel,
    revisionLabel: work.revisionLabel,
    summary: work.summary,
    theme: work.theme,
    themeLabel: THEME_LABELS.get(work.theme) ?? "策展作品",
    chapterCount: work.chapters.length,
    demo: true,
    qualificationLabel: "可消费 · 演示发布",
    sourceSubjectRef: work.sourceSubjectRef,
  };
}

export function toLiveWorkViewModel(work: PublishedWork): WatchWorkViewModel {
  const subtitle = work.source_schema === "studio" ? "Studio 作品 · 已发布" : "已发布作品";
  return {
    workId: work.work_id,
    revision: work.revision_id,
    title: work.title,
    subtitle,
    contentTypeLabel: "图文",
    revisionLabel: `版本 ${work.revision_no}`,
    summary: work.description && work.description.trim() ? work.description : "该作品暂未提供简介。",
    theme: "all",
    themeLabel: "已发布作品",
    chapterCount: 0,
    demo: false,
    // Live 目录来自 /api/works/published（listWatchEligible）；仍不是消费授权，
    // 打开作品、切章与媒资请求都会逐次重验发布指针与资格。
    qualificationLabel: "当前合格 · 打开时重验",
  };
}
