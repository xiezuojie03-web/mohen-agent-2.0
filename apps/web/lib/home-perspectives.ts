// G-02 / H-01：HOME 六发现视角定义与 Feed 状态推导（纯函数）。
// 六个专题视角 + 「漫游全部」总览入口（漫游全部不计入六个专题视角）。
// 27 条设计数据身份是设计夹具，绝不作为生产内容在本模块出现。
// 每个视角绑定一个主题键（topicKey），由 G5(visual_stage) 合法读模型按前缀隔离；
// 无资格内容/键不匹配时返回诚实空态，不降级到全局最新投影（漫游全部除外——总览即全局）。

import type { ProductionRelationSummary } from "./read-model-bridge";

export const ROAM_ALL_KEY = "roam-all";

export interface HomePerspective {
  key: string;
  /** 主题键：进入 EXP 时作为 topic 引用传递（typed ref 的一部分） */
  topicKey: string;
  label: string;
  description: string;
  /** R4 curated-intro 顶行小标（每组不同，取自 R4 groups.label） */
  micro: string;
  /** R4 curatedTitle：当前组主标题（取自 R4 groups.title） */
  title: string;
  /** R4 curatedDesc：主标题下的一句说明（取自 R4 groups.desc） */
  intro: string;
  /** R4 group-identity 说明文字（取自 R4 groups.meta） */
  meta: string;
  /** R4 groupMark：右上角身份字符（取自 R4 groups.mark：∞/城/物/古/文/艺/海） */
  mark: string;
}

export const HOME_PERSPECTIVES: readonly HomePerspective[] = [
  {
    key: "water-city",
    topicKey: "home-water-city",
    label: "江河与城市",
    description: "水网、桥渡与聚落如何塑造城市生活",
    micro: "从一处地方 · 看世界如何改变",
    title: "河流经过，城市生长。",
    intro: "从地图、城市、水岸，找回我们居住之地的旧时模样。",
    meta: "一条河流、一座城市，连接地图与日常。",
    mark: "城",
  },
  {
    key: "objects-life",
    topicKey: "home-objects-life",
    label: "器物与生活",
    description: "日常器物与当时生活的痕迹",
    micro: "从伸手可触之物 · 发现人的生活",
    title: "小小器物，藏着大世界。",
    intro: "一件器物、一桌饭食，常常连接着不同的人与地方。",
    meta: "器物不只是物件，也保存着人的生活与技艺。",
    mark: "物",
  },
  {
    key: "ruins-civilization",
    topicKey: "home-ruins-civilization",
    label: "文明与遗迹",
    description: "遗迹、遗址与文明的留存",
    micro: "从遗存与城市 · 观察文明",
    title: "走进文明留下的痕迹。",
    intro: "从遥远的遗迹与文明出发，寻找人类共同的创造。",
    meta: "从遗址与遗存，观察文明如何形成与变迁。",
    mark: "古",
  },
  {
    key: "writing-thought",
    topicKey: "home-writing-thought",
    label: "文字与思想",
    description: "文字记录与思想流传",
    micro: "从典籍与问题 · 重新认识世界",
    title: "思想与文字，穿过时间。",
    intro: "文字如何留住人的记忆？思想又如何穿过山海？",
    meta: "从典籍、文字与思想，走近不同时代的精神世界。",
    mark: "文",
  },
  {
    key: "art-people",
    topicKey: "home-art-people",
    label: "艺术与人物",
    description: "艺术表达与人物故事",
    micro: "从画面和人物 · 感受曾经的世界",
    title: "在艺术里，与过去相遇。",
    intro: "从一幅画、一个人物，走近一个时代的情感与想象。",
    meta: "从作品与人物，感受时代的审美与情绪。",
    mark: "艺",
  },
  {
    key: "exchange-journey",
    topicKey: "home-exchange-journey",
    label: "交流与远行",
    description: "交通、交流与远行",
    micro: "从远行和往来 · 找到意外联系",
    title: "世界从来不是孤岛。",
    intro: "循着海洋、道路和城市，发现文化如何相遇。",
    meta: "道路、海洋与迁徙，让不同世界彼此相连。",
    mark: "海",
  },
] as const;

export function perspectiveByKey(key: string): HomePerspective | null {
  return HOME_PERSPECTIVES.find((p) => p.key === key) ?? null;
}

/** C-01：EXP 入口按 topicKey（typed ref）反查视角，用于「来自首页」最小情境条。 */
export function perspectiveByTopicKey(topicKey: string): HomePerspective | null {
  return HOME_PERSPECTIVES.find((p) => p.topicKey === topicKey) ?? null;
}

/** 漫游全部是总览入口，不计入六个专题视角；其 Feed 直接读全局最新合格投影。 */
export const ROAM_ALL_PERSPECTIVE: HomePerspective = {
  key: ROAM_ALL_KEY,
  topicKey: "",
  label: "漫游全部",
  description: "总览当前全部已通过资格的内容",
  micro: "一整个世界 · 等你发现",
  title: "让历史文化，流动起来。",
  intro: "在不同年代、地域与生活之间，遇见意想不到的历史。",
  meta: "时间、地点、人物与器物，在这里彼此相遇。",
  mark: "∞",
};

export type PerspectiveFeedCard = {
  cardId: string;
  kind: "story" | "visual" | "entity";
  title: string;
  excerpt: string;
  /** typed ref：进入 EXP 时的主题/对象引用（不含权限与私有原件） */
  topicRef: string;
  sourceRef: string;
};

export type PerspectiveFeedState =
  | { kind: "EMPTY_NO_QUALIFIED_CONTENT"; perspective: HomePerspective }
  | { kind: "CONTENT"; perspective: HomePerspective; cards: PerspectiveFeedCard[] };

/**
 * 把 G5 合法读模型摘要映射为某个视角的 Feed 状态。
 * 摘要缺字段/无资格（available=false）时一律诚实空态，绝不填充设计样例。
 */
export function derivePerspectiveFeed(
  perspective: HomePerspective,
  summary: ProductionRelationSummary,
): PerspectiveFeedState {
  if (!summary.available) {
    return { kind: "EMPTY_NO_QUALIFIED_CONTENT", perspective };
  }
  const cards: PerspectiveFeedCard[] = [
    ...summary.stories.map((s, i) => ({
      cardId: `${perspective.key}-story-${i}`,
      kind: "story" as const,
      title: s.title || "未命名故事种子",
      excerpt: s.statement,
      topicRef: perspective.topicKey,
      sourceRef: "read_model.story_seeds（G5 visual_stage 合格）",
    })),
    ...summary.visuals.map((v, i) => ({
      cardId: `${perspective.key}-visual-${i}`,
      kind: "visual" as const,
      title: v.entities.join(" · ") || "今貌影像",
      excerpt: v.excerpt,
      topicRef: perspective.topicKey,
      sourceRef: v.sourceTitle || "今貌影像来源待核",
    })),
    ...summary.entities.map((e, i) => ({
      cardId: `${perspective.key}-entity-${i}`,
      kind: "entity" as const,
      title: e,
      excerpt: "知识库登记对象（未绑定精确修订，仅作发现入口）",
      topicRef: perspective.topicKey,
      sourceRef: "read_model.world_projections（G5 visual_stage 合格）",
    })),
  ];
  if (cards.length === 0) {
    return { kind: "EMPTY_NO_QUALIFIED_CONTENT", perspective };
  }
  return { kind: "CONTENT", perspective, cards };
}

// ---- STC-06 Batch-13 / WP-G4-01 REV-G4-01-01、REV-G4-01-05：Feed 四态状态合同 ----
// B3 V1.69 §11.3.4/§13.3：READY 要求请求范围内每个预期专题成功读取且至少有一张完整合格卡；
// SPARSE 保留逐专题成功/空/HOLD/ERROR 明细；EMPTY 仅全部成功读取但无合格卡；ERROR 按读取失败；
// 内部 HOLD（资格/权利未证）不得伪装成普通 EMPTY/ERROR 或展示候选。
// 关键纪律：摘要 available/storyCount/数组下标/Demo Fixture 都不能证明"完整合格卡"。

/** HOME 发现 Feed 对外四态 + 内部 HOLD。 */
export type HomeFeedStatus = "READY" | "SPARSE" | "EMPTY" | "HOLD" | "ERROR";

/** EMPTY 原因码（B3 §11.3.4）：区分无可用 G5 摘要、摘要可读但无完整逐卡输入、无当前合格卡。 */
export type HomeTopicEmptyReason =
  | "NO_G5_SUMMARY"
  | "SUMMARY_WITHOUT_QUALIFIED_CARD_INPUT"
  | "NO_QUALIFIED_CARDS";

/** 单专题读取状态明细：保留 topic 身份，不串味。 */
export interface HomeTopicFeedState {
  topicKey: string;
  status: HomeFeedStatus;
  /** G5 摘要是否可读（不等于存在完整合格卡）。 */
  summaryAvailable: boolean;
  /** 当前可证明的完整合格卡数量。 */
  qualifiedCardCount: number;
  /** 仅 EMPTY 状态附带原因码；READY/ERROR/HOLD 不伪装成 EMPTY 原因。 */
  emptyReason?: HomeTopicEmptyReason;
}

/**
 * 完整合格卡计数（B3：稳定 cardId + 精确 TypedRef@Revision + 来源/证据/权利 + 当前 G5）。
 * 当前 read-model-bridge 只输出摘要（entities/relations/storyCount/available…），
 * 不含逐卡 artifact_revision / TypedRef / source / evidence / rights 资格字段，故任何摘要
 * 都不能证明存在完整合格卡，恒为 0——这是 fail-closed 诚实保护，不是待修缺陷。
 * 待 bridge 输出逐卡资格字段后再在此按 B3 核证计数，绝不用 available 等摘要信号替代。
 */
export function countQualifiedCards(_summary: ProductionRelationSummary): number {
  return 0;
}

/** 单专题状态：只有可证明的完整合格卡才可能进入 READY；否则诚实 EMPTY。 */
export function classifyTopicStatus(summary: ProductionRelationSummary): HomeFeedStatus {
  return countQualifiedCards(summary) > 0 ? "READY" : "EMPTY";
}

/** EMPTY 原因码：无可用 G5 摘要 vs 摘要可读但缺逐卡 typed ref@revision/来源/证据/权利字段。 */
export function topicEmptyReason(summary: ProductionRelationSummary): HomeTopicEmptyReason | undefined {
  if (classifyTopicStatus(summary) !== "EMPTY") return undefined;
  return summary.available ? "SUMMARY_WITHOUT_QUALIFIED_CARD_INPUT" : "NO_G5_SUMMARY";
}

/**
 * 由逐专题状态聚合整体状态，保留 topic 身份（roam-all 由六专题结果聚合，不独立升级）。
 * STC-06 Wave-1 REV-G4-01-AGG：修正「单个专题异常清空全部合格卡」——
 * - 全部 READY → READY；
 * - 至少一个 READY，其余为 EMPTY/ERROR/HOLD → SPARSE（部分可用）：合格专题被保留，
 *   缺口以 SPARSE 表达；逐专题的 ERROR/HOLD 明细由 HomeTopicFeedState[] 原样上呈，
 *   不在此处被整体 ERROR/HOLD 吞掉；
 * - 无 READY 时：任一 ERROR → ERROR；否则任一 HOLD → HOLD；其余 → EMPTY。
 * 这样 READY+EMPTY、READY+READY 保持合同语义，READY+ERROR、READY+HOLD 不再误清空合格卡。
 */
export function aggregateHomeFeedStatus(states: readonly HomeTopicFeedState[]): HomeFeedStatus {
  if (states.length === 0) return "EMPTY";
  const ready = states.filter((s) => s.status === "READY").length;
  if (ready === states.length) return "READY";
  if (ready > 0) return "SPARSE";
  if (states.some((s) => s.status === "ERROR")) return "ERROR";
  if (states.some((s) => s.status === "HOLD")) return "HOLD";
  return "EMPTY";
}
