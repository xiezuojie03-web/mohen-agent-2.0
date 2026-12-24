"use server";

// HOME 发现舞台 Live 读取（B3 V1.7 §11.3.4 / §13.3）：
// 服务端只读 G5(visual_stage) 合法读模型，不创建 HOME 第二真源。
// 由客户端在 Live 模式下按需调用（Demo 模式不调用，避免服务端 G5/read_model 读取）。
//
// STC-06 Batch-13 REV-G4-01-01 / REV-G4-01-05：状态合同按 B3 修正——
// 逐专题判定 + 聚合，摘要可读不推导 READY，EMPTY 附原因码，单专题异常只标记该专题 ERROR。
// STC-06 Batch-13 HOM-010：公开作品作为独立分区复用唯一 listWatchEligible() 逐件资格目录，
// 仅向 HOME 返回最小公开元数据 PublishedWorkCardViewModel；不带 content/studio_beats，
// 不混入知识对象卡集合，也不把公开作品数量计入六专题 G5 状态升级。

import { readProductionRelationSummary } from "../../lib/read-model-bridge";
import type { ProductionRelationSummary } from "../../lib/read-model-bridge";
import { listWatchEligible } from "../../lib/publication";
import { projectPublishedWorkCards } from "../../lib/home-card";
import type { PublishedWorkCardViewModel } from "../../lib/home-card";
import {
  aggregateHomeFeedStatus,
  classifyTopicStatus,
  countQualifiedCards,
  HOME_PERSPECTIVES,
  topicEmptyReason,
  type HomeFeedStatus,
  type HomeTopicFeedState,
} from "../../lib/home-perspectives";

/** 公开作品独立分区状态：与六专题 G5 状态分开表达，不互相冒充。 */
export type HomePublishedWorksStatus = "ready" | "empty" | "error";

export type HomeDiscoveryFeedResult = {
  /** 六知识专题聚合状态（不含公开作品分区）。 */
  status: HomeFeedStatus;
  available: boolean;
  /** 各视角的 G5 摘要（仅摘要元数据；不作为逐卡来源或 READY 依据）。 */
  summaries: Record<string, ProductionRelationSummary>;
  /** 逐专题状态明细：保留 topic 身份，roam-all 由六专题聚合。 */
  topics: HomeTopicFeedState[];
  /** HOM-010 独立公开作品卡集合（最小公开元数据，保持 published_at DESC 原序）。 */
  publishedWorks: PublishedWorkCardViewModel[];
  publishedWorksStatus: HomePublishedWorksStatus;
  generatedAt: string;
};

/** 六个专题 topicKey 直接复用 HOME_PERSPECTIVES 定义，杜绝第二套清单漂移。 */
const TOPIC_KEYS: readonly string[] = HOME_PERSPECTIVES.map((p) => p.topicKey);

export async function readHomeDiscoveryFeedAction(): Promise<HomeDiscoveryFeedResult> {
  const generatedAt = new Date().toISOString();
  const summaries: Record<string, ProductionRelationSummary> = {};
  const topics: HomeTopicFeedState[] = [];

  for (const topicKey of TOPIC_KEYS) {
    try {
      const summary = await readProductionRelationSummary(topicKey);
      summaries[topicKey] = summary;
      topics.push({
        topicKey,
        status: classifyTopicStatus(summary),
        summaryAvailable: summary.available,
        qualifiedCardCount: countQualifiedCards(summary),
        emptyReason: topicEmptyReason(summary),
      });
    } catch {
      // 单专题读取异常只标记该专题 ERROR，保留其他专题与公开作品分区。
      topics.push({
        topicKey,
        status: "ERROR",
        summaryAvailable: false,
        qualifiedCardCount: 0,
      });
    }
  }

  // 兼容字段保留；整体状态与卡片集合只由六专题 topicKey 聚合，不用无 topicKey 全局摘要冒充。
  try {
    summaries["roam-all"] = await readProductionRelationSummary();
  } catch {
    // 兼容摘要读取失败不影响六专题聚合结果。
  }

  const status = aggregateHomeFeedStatus(topics);

  // HOM-010：公开作品分区独立读取，异常只影响本分区为 ERROR，不回退 Demo、不清空专题明细。
  let publishedWorks: PublishedWorkCardViewModel[] = [];
  let publishedWorksStatus: HomePublishedWorksStatus = "empty";
  try {
    const eligible = await listWatchEligible();
    publishedWorks = projectPublishedWorkCards(eligible);
    publishedWorksStatus = publishedWorks.length > 0 ? "ready" : "empty";
  } catch {
    publishedWorks = [];
    publishedWorksStatus = "error";
  }

  return {
    status,
    available: status === "READY" || status === "SPARSE",
    summaries,
    topics,
    publishedWorks,
    publishedWorksStatus,
    generatedAt,
  };
}
