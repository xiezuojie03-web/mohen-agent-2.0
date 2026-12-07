// STC-05 WATCH ViewModel（B3 §11.8.3）：把 Demo/Live 作品投影为可渲染卡片结构。
// 纯函数：不触 React/网络/DB，不产生资格、不持有数据库权限。
import type { PublishedWork } from "../../../lib/publication";
import type { WatchDemoWork } from "./watch-demo-fixtures";

export interface WatchWorkViewModel {
  workId: string;
  revision: string;
  title: string;
  subtitle: string;
  contentTypeLabel: string;
  revisionLabel: string;
  summary: string;
  theme: string;
  chapterCount: number;
  demo: boolean;
}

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
    chapterCount: work.chapters.length,
    demo: true,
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
    chapterCount: 0,
    demo: false,
  };
}
