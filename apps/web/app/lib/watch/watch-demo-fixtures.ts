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
  /**
   * C-02 身份链：本演示作品以哪一张 HOME 策展对象为题材。
   * 只有带该字段的演示作品才可从 HOME 卡片发起交接；HOME 卡片侧的同名字段必须一致。
   */
  sourceSubjectRef?: string;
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
  /**
   * 「接续上一次体验」：用户明确打开过的最近作品与章节。
   * 关闭作品回到世界不清除它（R4 §B「再次进入」），只有重置演示才清除。
   */
  lastOpenedWorkId: string | null;
  lastOpenedRevision: string | null;
  lastOpenedChapter: number;
}

/** R4 作品展示视角（B3 §11.8.2 A2）：按主题组织，不暗示作品间已证历史因果。 */
export const WATCH_DEMO_THEMES = [
  { key: "place", label: "地方与空间" },
  { key: "daily", label: "日常与生活" },
  { key: "relation", label: "历史关系" },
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
    theme: "place",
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
    theme: "relation",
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
    theme: "daily",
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

/**
 * C-02 身份链演示作品：以 HOME 的两张已绑定来源的策展卡（LOC 馆藏）为题材，
 * sourceSubjectRef 与 HOME 卡片 objectRef.id 完全一致，因此「HOME 卡片 → 观看」不是主题相似，
 * 而是同一策展对象进入其演示作品。仍是演示样例，不冒充已发布史实或真实 G5 资格。
 */
export const WATCH_DEMO_HOME_WORKS: WatchDemoWork[] = [
  {
    workId: "demo:work/home-shanghai-maps",
    revision: "demo:revision/1",
    title: "黄浦江畔的两张城市地图",
    author: "演示策展 · 图面比较",
    contentType: "curated",
    contentTypeLabel: "策展专题 · 图文",
    revisionLabel: "修订 1",
    summary: "把两份具名馆藏地图并置，只比较图面表达与资料组织，不声称同地配准或实际城市变化。",
    theme: "place",
    sourceSubjectRef: "demo:home-item/shanghai",
    chapters: [
      {
        id: "demo:chapter/home-shanghai/1",
        title: "第一章 · 两张图面",
        narration: "演示内容：1904 与 1923 的两份地图在图幅、方向与河道呈现上不同；差异不等于城市实际变化，仍需其他史料。",
        visual: "两份地图并置的图面比较（演示画面描述）。",
        provenance: ["示例出处：美国国会图书馆馆藏目录 LOC 2011589777 / 2007628710（演示引用）"],
      },
      {
        id: "demo:chapter/home-shanghai/2",
        title: "第二章 · 读图边界",
        narration: "演示内容：图面表达可以观察，同址配准与实地变化验证仍未完成；本章不给出结论性判断。",
        visual: "图例与河道符号的细部（演示画面描述）。",
        provenance: ["示例出处：同址配准与实地验证缺口（演示样例）"],
      },
    ],
  },
  {
    workId: "demo:work/home-waterfront-records",
    revision: "demo:revision/1",
    title: "水岸的两种记录",
    author: "演示策展 · 跨媒介并置",
    contentType: "curated",
    contentTypeLabel: "策展专题 · 图文",
    revisionLabel: "修订 1",
    summary: "把一份城市地图与一张水岸立体照片并置，观察各自记录的内容；拍摄点与视向未核，不作为同地主张。",
    theme: "relation",
    sourceSubjectRef: "demo:home-item/waterfront",
    chapters: [
      {
        id: "demo:chapter/home-waterfront/1",
        title: "第一章 · 地图与照片",
        narration: "演示内容：地图记录图面组织，照片记录某一视点的景象；两种媒介的记录口径不同。",
        visual: "地图与立体照片并置（演示画面描述）。",
        provenance: ["示例出处：美国国会图书馆 LOC 2019634503 / 2007628710（演示引用）"],
      },
      {
        id: "demo:chapter/home-waterfront/2",
        title: "第二章 · 不作同地断言",
        narration: "演示内容：没有地理配准与拍摄点核验时，只能做主题并置，不能断言同址同期。",
        visual: "照片视向与地图方位的差异（演示画面描述）。",
        provenance: ["示例出处：跨媒介并置的证据边界（演示样例）"],
      },
    ],
  },
];

/** 全部演示作品（W-01 策展世界与 C-02 交接共用的唯一夹具集合）。 */
export const ALL_WATCH_DEMO_WORKS: WatchDemoWork[] = [...WATCH_DEMO_WORKS, ...WATCH_DEMO_HOME_WORKS];

export function findWatchDemoWork(workId: string | null, revision: string | null): WatchDemoWork | null {
  if (!workId) return null;
  const work = ALL_WATCH_DEMO_WORKS.find((w) => w.workId === workId) ?? null;
  if (!work) return null;
  if (revision && revision !== work.revision) return null;
  return work;
}

export function createInitialWatchDemoSnapshot(): WatchDemoSnapshot {
  return {
    schemaVersion: 1,
    openWorkId: null,
    openRevision: null,
    chapter: 0,
    filter: null,
    returnAnchor: null,
    lastOpenedWorkId: null,
    lastOpenedRevision: null,
    lastOpenedChapter: 0,
  };
}

export const WATCH_DEMO_DISCLAIMER = DEMO_DISCLAIMER;
