"use server";

// HOME 发现舞台 Live 读取（B3 V1.7 §11.3.4 / §13.3）：
// 服务端只读 G5(visual_stage) 合法读模型，不创建 HOME 第二真源。
// 由客户端在 Live 模式下按需调用（Demo 模式不调用，避免服务端 G5/read_model 读取）。
// 当前 G5 visual_stage 无合格记录时返回 available=false，客户端呈现诚实空态。

import { readProductionRelationSummary } from "../../lib/read-model-bridge";
import type { ProductionRelationSummary } from "../../lib/read-model-bridge";

export type HomeDiscoveryFeedResult = {
  status: "READY" | "EMPTY" | "HOLD" | "ERROR";
  available: boolean;
  /** 各视角的 G5 摘要（可用时逐卡 typed ref 待后续补齐，当前为空集合）。 */
  summaries: Record<string, ProductionRelationSummary>;
  generatedAt: string;
};

export async function readHomeDiscoveryFeedAction(): Promise<HomeDiscoveryFeedResult> {
  try {
    const summaries: Record<string, ProductionRelationSummary> = {};
    // 六个专题视角 + 漫游全部（总览不传 topicKey）。
    const keys = [
      "roam-all",
      "home-water-city",
      "home-objects-life",
      "home-ruins-civilization",
      "home-writing-thought",
      "home-art-people",
      "home-exchange-journey",
    ];
    for (const key of keys) {
      summaries[key] =
        key === "roam-all"
          ? await readProductionRelationSummary()
          : await readProductionRelationSummary(key);
    }
    const available = Object.values(summaries).some((s) => s.available);
    return {
      status: available ? "READY" : "EMPTY",
      available,
      summaries,
      generatedAt: new Date().toISOString(),
    };
  } catch {
    return {
      status: "ERROR",
      available: false,
      summaries: {},
      generatedAt: new Date().toISOString(),
    };
  }
}
