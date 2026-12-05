import ExploreWorkbench from "./ExploreWorkbench";
import { perspectiveByKey, perspectiveByTopicKey } from "../../lib/home-perspectives";

export const metadata = { title: "探索 EXP · 墨痕" };

// C-01：EXP 入口只消费 typed refs（from/return/topic/card/question），不接收敏感内容。
// Demo/Live 隔离：本 Server Component 不读取生产 G5/read_model；
// 数据模式判定与数据读取由 ExploreWorkbench（客户端）按 DemoSession 分流，
// Demo 走本地仓库、Live 才走既有只读 API（H-13 未关闭前不默认接通 Agent 推理）。
export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{
    topic?: string;
    from?: string;
    return?: string;
    card?: string;
    question?: string;
  }>;
}) {
  const params = await searchParams;
  const returnKey = typeof params.return === "string" && params.return.length > 0 ? params.return : null;
  const topic = typeof params.topic === "string" && params.topic.length > 0 ? params.topic : undefined;
  const card = typeof params.card === "string" && params.card.length > 0 ? params.card : null;
  const question = typeof params.question === "string" && params.question.length > 0 ? params.question : null;
  const perspective = topic
    ? perspectiveByTopicKey(topic)
    : returnKey
      ? perspectiveByKey(returnKey)
      : null;
  const origin =
    params.from === "home"
      ? {
          from: "home",
          returnKey,
          perspectiveLabel: perspective?.label ?? null,
          card,
          question,
        }
      : null;
  return <ExploreWorkbench origin={origin} />;
}
