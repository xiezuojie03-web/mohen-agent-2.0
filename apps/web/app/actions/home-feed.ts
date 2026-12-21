"use server";

// HOME 发现舞台 Live 读取（B3 V1.7 §11.3.4 / §13.3）：
// 服务端只读 G5(visual_stage) 合法读模型，不创建 HOME 第二真源。
// 由客户端在 Live 模式下按需调用（Demo 模式不调用，避免服务端 G5/read_model 读取）。
// 当前 G5 visual_stage 无合格记录时返回 available=false，客户端呈现诚实空态。
//
// STC-06 Batch-13 REV-G4-01-01 / REV-G4-01-05：状态合同按 B3 修正——
// 不再用「任一 summary.available」推导整体 READY；改为逐专题判定 + 聚合。
// 摘要可读 ≠ 完整合格卡，故当前 Live 状态恒 EMPTY（fail-closed），不伪造 READY/卡片。

import { readProductionRelationSummary } from "../../lib/read-model-bridge";
import type { ProductionRelationSummary } from "../../lib/read-model-bridge";
import {
  aggregateHomeFeedStatus,
  classifyTopicStatus,
  countQualifiedCards,
  HOME_PERSPECTIVES,
  type HomeFeedStatus,
  type HomeTopicFeedState,
} from "../../lib/home-perspectives";

export type HomeDiscoveryFeedResult = {
  status: HomeFeedStatus;
  available: boolean;
  /** 各视角的 G5 摘要（可用时逐卡 typed ref 待后续补齐，当前为空集合）。 */
  summaries: Record<string, ProductionRelationSummary>;
  /** 逐专题状态明细：保留 topic 身份，roam-all 由六专题聚合。 */
  topics: HomeTopicFeedState[];
  generatedAt: string;
};

/** 六个专题 topicKey 直接复用 HOME_PERSPECTIVES 定义，杜绝第二套清单漂移。 */
const TOPIC_KEYS: readonly string[] = HOME_PERSPECTIVES.map((p) => p.topicKey);

export async function readHomeDiscoveryFeedAction(): Promise<HomeDiscoveryFeedResult> {
  try {
    const summaries: Record<string, ProductionRelationSummary> = {};
    const topics: HomeTopicFeedState[] = [];
    for (const topicKey of TOPIC_KEYS) {
      const summary = await readProductionRelationSummary(topicKey);
      summaries[topicKey] = summary;
      topics.push({
        topicKey,
        status: classifyTopicStatus(summary),
        summaryAvailable: summary.available,
        qualifiedCardCount: countQualifiedCards(summary),
      });
    }
    // 漫游全部摘要保留兼容字段（无 topicKey 的全局读取，总览即全局）；
    // roam-all 状态由六专题聚合得出（保留 topic 身份），不再用任一摘要 available 误报 READY。
    summaries["roam-all"] = await readProductionRelationSummary();
    const status = aggregateHomeFeedStatus(topics);
    return {
      status,
      available: status === "READY" || status === "SPARSE",
      summaries,
      topics,
      generatedAt: new Date().toISOString(),
    };
  } catch {
    return {
      status: "ERROR",
      available: false,
      summaries: {},
      topics: [],
      generatedAt: new Date().toISOString(),
    };
  }
}
