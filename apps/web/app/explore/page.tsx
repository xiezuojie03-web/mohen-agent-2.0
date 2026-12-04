import ExploreWorkbench from "./ExploreWorkbench";
import { readProductionRelationSummary } from "../../lib/read-model-bridge";
import { perspectiveByTopicKey } from "../../lib/home-perspectives";

export const metadata = { title: "探索 EXP · 墨痕" };

// C-01：EXP 入口只消费 typed refs（topic/from/return），不接收敏感内容；
// 目标端重新鉴权由既有 401 会话门承担；topic 前缀隔离交给 G5 读模型。
export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; from?: string; return?: string }>;
}) {
  const params = await searchParams;
  const topic = typeof params.topic === "string" && params.topic.length > 0 ? params.topic : undefined;
  const summary = await readProductionRelationSummary(topic);
  const perspective = topic ? perspectiveByTopicKey(topic) : null;
  const origin =
    params.from === "home"
      ? {
          from: "home",
          returnKey: typeof params.return === "string" && params.return.length > 0 ? params.return : null,
          perspectiveLabel: perspective?.label ?? null,
        }
      : null;
  return <ExploreWorkbench summary={summary} origin={origin} />;
}
