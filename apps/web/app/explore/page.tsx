import ExploreWorkbench, { type ExploreOrigin } from "./ExploreWorkbench";
import { perspectiveByKey, perspectiveByTopicKey } from "../../lib/home-perspectives";

export const metadata = { title: "探索 EXP · 墨痕" };

// C-01：EXP 入口只消费 typed refs（from/return/topic/card/object/objectType/revision/phase/question），
// 不接收敏感内容、不接收权限或资格本身；目标端重新核验对象与来源。
// Demo/Live 隔离：本 Server Component 不读取生产 G5/read_model；
// 数据模式判定与数据读取由 ExploreWorkbench（客户端）按 DemoSession 分流，
// Demo 走本地仓库、Live 才走既有只读 API（H-12/H-13 未关闭前不默认接通 Agent 推理）。
export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{
    topic?: string;
    from?: string;
    return?: string;
    card?: string;
    focus?: string;
    question?: string;
    object?: string;
    objectType?: string;
    revision?: string;
    phase?: string;
    evidence?: string;
    source?: string;
    /** EXP-032（WP-G5-02）：可选会话引用，仅作 Live 只读元数据入口，不是权限凭据。 */
    session_id?: string;
  }>;
}) {
  const params = await searchParams;
  const pick = (value: string | undefined): string | null =>
    typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
  const pickList = (value: string | undefined): string[] | null => {
    const raw = pick(value);
    if (!raw) return null;
    const list = raw.split("|").map((item) => item.trim()).filter(Boolean);
    return list.length > 0 ? list : null;
  };

  const returnKey = pick(params.return);
  const topic = pick(params.topic) ?? undefined;
  const cardRaw = pick(params.card);
  const focusRaw = pick(params.focus);
  const question = pick(params.question);
  const objectId = pick(params.object);
  const objectType = pick(params.objectType);
  const revision = pick(params.revision);
  const phaseRaw = pick(params.phase);
  // EXP-032：只接收既有 Owner GET 的会话元数据入口；不据此恢复任何未持久化状态。
  const sessionId = pick(params.session_id)?.slice(0, 120) ?? null;

  const perspective = topic
    ? perspectiveByTopicKey(topic)
    : returnKey
      ? perspectiveByKey(returnKey)
      : null;
  // WP-G5-01：入口主题引用 = 显式 topic 参数，或 HOME 视角绑定的 topicKey；
  // 只有两者都缺失时才为空（此时 Live 空间读取不冒充任何具体主题）。
  const topicRef = topic ?? perspective?.topicKey ?? null;

  const trackPhase = phaseRaw != null && Number.isFinite(Number(phaseRaw)) ? Number(phaseRaw) : null;

  // C-03：只接受站内 /watch 路径作为返回来处，拒绝外部地址与协议相对地址。
  const watchReturn =
    typeof params.return === "string" && params.return.startsWith("/watch") && !params.return.startsWith("//")
      ? params.return
      : null;

  const origin: ExploreOrigin =
    params.from === "home"
      ? {
          from: "home",
          perspectiveKey: returnKey,
          perspectiveLabel: perspective?.label ?? null,
          cardId: cardRaw,
          question,
          objectRef:
            objectId && objectType
              ? {
                  dataMode: "DEMO",
                  type: objectType,
                  id: objectId,
                  revision: revision ?? undefined,
                }
              : null,
          evidenceRefs: pickList(params.evidence),
          sourceRefs: pickList(params.source),
          trackPhase,
          topicKey: topicRef,
          sessionId,
        }
      : params.from === "watch"
        ? {
            // C-03：WATCH 交入「当前章节的相关探索对象」，EXP 以它为焦点继续；
            // 未交入对象时不静默替代成其他对象，交由 ExploreWorkbench 呈现不可用状态。
            from: "watch",
            perspectiveKey: null,
            perspectiveLabel: null,
            cardId: null,
            question,
            objectRef: objectId
              ? { dataMode: "DEMO", type: objectType ?? "entity", id: objectId, revision: revision ?? undefined }
              : null,
            evidenceRefs: null,
            sourceRefs: null,
            trackPhase: null,
            topicKey: topicRef,
            sessionId,
            returnPath: watchReturn,
          }
        : {
            from: null,
            perspectiveKey: null,
            perspectiveLabel: null,
            cardId: focusRaw ?? cardRaw,
            question,
            objectRef: null,
            evidenceRefs: null,
            sourceRefs: null,
            trackPhase: null,
            topicKey: topicRef,
            sessionId,
          };

  return <ExploreWorkbench origin={origin} />;
}
