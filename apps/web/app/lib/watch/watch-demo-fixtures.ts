// STC-05 WATCH Demo Fixture（B3 §11.8.5 / §12.2）：
// WATCH Demo Fixture 至少包含 3 个可识别策展作品、每件至少 2 个章节；
// 全部对象 ID 使用 demo: 命名空间；示例历史内容必须标记为 Demo/示例，不伪装成真实已发布史实。
// 不调用 Live 作品/媒资/进度 API，不写 Supabase/Storage。
import { DEMO_DISCLAIMER } from "../mohen/demo/demo-fixtures";

export type WatchContentType = "chronicle" | "fieldwork" | "curated";

export interface WatchDemoChapter {
  id: string;
  title: string;
  narration: string;
  visual: string;
  provenance: string[];
}

export interface WatchDemoWork {
  workId: string;
  revision: string;
  title: string;
  author: string;
  contentType: WatchContentType;
  contentTypeLabel: string;
  revisionLabel: string;
  summary: string;
  theme: string;
  chapters: WatchDemoChapter[];
}

export const WATCH_DEMO_SCHEMA_VERSION = 1;

/** WATCH Demo 领域状态（存于 DemoSessionV1.watchState，sessionStorage 单键）。 */
export interface WatchDemoSnapshot {
  schemaVersion: 1;
  openWorkId: string | null;
  openRevision: string | null;
  chapter: number;
  filter: string | null;
  returnAnchor: string | null;
}

export const WATCH_DEMO_THEMES = [
  { key: "water-town", label: "水乡古镇" },
  { key: "bridge", label: "古桥序列" },
  { key: "temple", label: "寺院与水道" },
] as const;

export type WatchDemoThemeKey = (typeof WATCH_DEMO_THEMES)[number]["key"];

export const WATCH_DEMO_WORKS: WatchDemoWork[] = [
  {
    workId: "demo:work/jinze-bridges-chronicle",
    revision: "demo:revision/3",
    title: "金泽桥梁志",
    author: "演示创作者 · 沿桥而记",
    contentType: "chronicle",
    contentTypeLabel: "地方志 · 图文",
    revisionLabel: "修订 3",
    summary: "沿「桥—寺—渡口」脉络，记录金泽古镇桥梁的空间对望与年代线索。",
    theme: "water-town",
    chapters: [
      {
        id: "demo:chapter/jinze/1",
        title: "第一章 · 万安桥",
        narration: "万安桥是金泽水乡的一处古桥。演示内容：桥的空间位置与对望关系尚待真实证据核验，本处仅作示例。",
        visual: "古桥横跨水道，两岸民居错落（演示画面描述）。",
        provenance: ["示例出处：金泽地方志（演示样例）"],
      },
      {
        id: "demo:chapter/jinze/2",
        title: "第二章 · 桥的序列",
        narration: "从万安桥到普济桥，桥的序列如何连接起水乡的生活脉络。演示内容：序列关系为待证观察。",
        visual: "桥与寺在水道尽头的对望（演示画面描述）。",
        provenance: ["示例出处：桥—寺空间关系（演示样例）"],
      },
    ],
  },
  {
    workId: "demo:work/waterside-temples",
    revision: "demo:revision/1",
    title: "水岸寺院",
    author: "演示创作者 · 寺与水道",
    contentType: "fieldwork",
    contentTypeLabel: "田野笔记 · 图文",
    revisionLabel: "修订 1",
    summary: "寺院选址与水道分布的关联观察，标记尚待证据的部分。",
    theme: "temple",
    chapters: [
      {
        id: "demo:chapter/temples/1",
        title: "第一章 · 寺临水",
        narration: "寺院多临水而建。演示内容：选址与水道的关系为待证观察，不构成正式知识结论。",
        visual: "寺院山门临水（演示画面描述）。",
        provenance: ["示例出处：寺院选址观察（演示样例）"],
      },
      {
        id: "demo:chapter/temples/2",
        title: "第二章 · 渡口与香道",
        narration: "渡口与进香路线如何塑造寺院周边的生活。演示内容：香道路线为示例。",
        visual: "渡口通向寺院的小路（演示画面描述）。",
        provenance: ["示例出处：香道与渡口（演示样例）"],
      },
    ],
  },
  {
    workId: "demo:work/waterside-daily-life",
    revision: "demo:revision/2",
    title: "水边日常",
    author: "演示创作者 · 日常生活",
    contentType: "curated",
    contentTypeLabel: "策展专题 · 图文",
    revisionLabel: "修订 2",
    summary: "水乡日常生活中的器物、渡口与桥，连接过去与当下。",
    theme: "water-town",
    chapters: [
      {
        id: "demo:chapter/daily/1",
        title: "第一章 · 渡口即市集",
        narration: "渡口曾是日常交易与往来的节点。演示内容：市集细节为待证观察。",
        visual: "渡口船只与岸上摊位（演示画面描述）。",
        provenance: ["示例出处：渡口市集（演示样例）"],
      },
      {
        id: "demo:chapter/daily/2",
        title: "第二章 · 桥边的清晨",
        narration: "桥边清晨的往来，连接着水乡的时间节奏。演示内容：日常场景为示例。",
        visual: "清晨桥边的行人（演示画面描述）。",
        provenance: ["示例出处：桥边日常（演示样例）"],
      },
    ],
  },
];

export function createInitialWatchDemoSnapshot(): WatchDemoSnapshot {
  return {
    schemaVersion: 1,
    openWorkId: null,
    openRevision: null,
    chapter: 0,
    filter: null,
    returnAnchor: null,
  };
}

export const WATCH_DEMO_DISCLAIMER = DEMO_DISCLAIMER;
