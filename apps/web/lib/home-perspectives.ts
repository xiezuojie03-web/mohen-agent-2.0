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
}

export const HOME_PERSPECTIVES: readonly HomePerspective[] = [
  { key: "water-city", topicKey: "home-water-city", label: "江河与城市", description: "水网、桥渡与聚落如何塑造城市生活" },
  { key: "objects-life", topicKey: "home-objects-life", label: "器物与生活", description: "日常器物与当时生活的痕迹" },
  { key: "ruins-civilization", topicKey: "home-ruins-civilization", label: "文明与遗迹", description: "遗迹、遗址与文明的留存" },
  { key: "writing-thought", topicKey: "home-writing-thought", label: "文字与思想", description: "文字记录与思想流传" },
  { key: "art-people", topicKey: "home-art-people", label: "艺术与人物", description: "艺术表达与人物故事" },
  { key: "exchange-journey", topicKey: "home-exchange-journey", label: "交流与远行", description: "交通、交流与远行" },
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
