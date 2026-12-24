import ExploreWorkbench, { type ExploreOrigin } from "./ExploreWorkbench";
import { perspectiveByKey, perspectiveByTopicKey } from "../../lib/home-perspectives";
import { clampTrackPhase, safeExploreReturnAnchor } from "../../lib/explore-entry";

export const metadata = { title: "探索 EXP · 墨痕" };

// C-01：EXP 入口只消费 typed refs（from/return/topic/card/focus/object/objectType/revision/phase/chapter/question），
// 不接收敏感内容、不接收权限或资格本身；目标端重新核验对象与来源。
// URL 参数不声明对象 dataMode：DEMO/LIVE 由客户端运行时 isDemoMode() 判定，
// Demo 分支才构造 DEMO TypedRef 交本地仓库，Live 分支只保留为未核验交入引用（显式区分 DEMO 与 Live）。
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
    intent?: string;
    object?: string;
    objectType?: string;
    revision?: string;
    phase?: string;
    chapter?: string;
    evidence?: string;
    source?: string;
    /** EXP-032（WP-G5-02）：可选会话引用，仅作 Live 只读元数据入口，不是权限凭据。 */
    session_id?: string;
  }>;
}) {
  const params = await searchParams;
  const pick = (value: string | undefined, maxLength = 200): string | null =>
    typeof value === "string" && value.trim().length > 0 ? value.trim().slice(0, maxLength) : null;
  const pickList = (value: string | undefined): string[] | null => {
    const raw = pick(value, 1200);
    if (!raw) return null;
    const list = raw
      .split("|")
      .map((item) => item.trim().slice(0, 160))
      .filter(Boolean)
      .slice(0, 20);
    return list.length > 0 ? list : null;
  };

  const returnKey = pick(params.return, 120);
  const topic = pick(params.topic, 120) ?? undefined;
  const cardRaw = pick(params.card);
  const focusRaw = pick(params.focus);
  const question = pick(params.question, 300) ?? pick(params.intent, 300);
  const objectId = pick(params.object, 160);
  const objectType = pick(params.objectType, 60);
  const revision = pick(params.revision, 160);
  const phaseRaw = pick(params.phase, 32);
  const chapterRaw = pick(params.chapter, 16);
  const chapterValue = chapterRaw != null && /^\d+$/.test(chapterRaw) ? Number.parseInt(chapterRaw, 10) : Number.NaN;
  const chapter = Number.isFinite(chapterValue) && chapterValue >= 0 && chapterValue <= 100_000 ? chapterValue : null;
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

  const trackPhase = clampTrackPhase(phaseRaw != null && Number.isFinite(Number(phaseRaw)) ? Number(phaseRaw) : null);

  // C-03 / EXP-027：只接受严格安全的站内返回路径（复用 WATCH safeReturnAnchor 规则并限定 pathname）。
  // 来自 WATCH 的来源返回锚点限定 /watch，保留精确 work/revision/chapter；拒绝外域、//、反斜杠与控制字符。
  const watchReturn = safeExploreReturnAnchor(params.return, ["/watch"]);

  const origin: ExploreOrigin =
    params.from === "home"
      ? {
          from: "home",
          perspectiveKey: returnKey,
          perspectiveLabel: perspective?.label ?? null,
          cardId: cardRaw ?? focusRaw,
          question,
          objectRef:
            objectId && objectType
              ? {
                  type: objectType,
                  id: objectId,
                  revision: revision ?? undefined,
                }
              : null,
          evidenceRefs: pickList(params.evidence),
          sourceRefs: pickList(params.source),
          trackPhase,
          chapter,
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
            cardId: cardRaw,
            question,
            objectRef: objectId
              ? { type: objectType ?? "entity", id: objectId, revision: revision ?? undefined }
              : null,
            evidenceRefs: pickList(params.evidence),
            sourceRefs: pickList(params.source),
            trackPhase: null,
            chapter,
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
            chapter: null,
            topicKey: topicRef,
            sessionId,
          };

  return <ExploreWorkbench origin={origin} />;
}
