// HOME 发现舞台卡片 ViewModel（B3 V1.7 §11.3 / §13.3）：
// 稳定 cardId + typed objectRef；材料类型多尺度；六视角策展分组。
// Demo 使用 home-demo-fixtures（dataMode=DEMO，id 用 demo: 命名空间）；
// Live 只读 G5 visual_stage 合格读模型，缺逐卡 typed ref@revision 时诚实空态。
// 本模块是纯函数，不访问 fetch/API/Supabase/Storage/Provider。

import type { TypedRefV1 } from "../app/lib/mohen/types";
import type { HomePresentConnection } from "./home-present-connections";
import { buildWatchHref } from "./watch-entry";
import {
  HOME_DEMO_ALL_ORDER,
  HOME_DEMO_ITEMS,
  type HomeDemoItem,
  type HomeDemoItemState,
} from "./home-demo-fixtures";

/** 卡片材料类型（§11.3.2：至少覆盖主叙事/对象、地点或地图、器物或图像、关系线索、同时代线索）。 */
export type HomeCardKind = "narrative" | "object" | "map" | "scene";

/** 卡片资格状态（Demo 用 S1/S2/S3；Live 用 G5 合格态）。 */
export type HomeCardQualification = HomeDemoItemState | "G5_QUALIFIED";

export interface HomeCardViewModel {
  /** 稳定卡片 ID（不得使用数组下标）。 */
  cardId: string;
  /** 统一对象引用；Demo 为 demo: 命名空间，Live 为真实 typed ref。 */
  objectRef: TypedRefV1;
  kind: HomeCardKind;
  title: string;
  excerpt: string;
  era: string;
  region: string;
  category: string;
  /** 来源/证据引用（Demo 为具名馆藏或研究夹具说明）。 */
  sourceRefs: string[];
  /** 证据引用（Demo 为 demo:evidence 命名空间；C-01 交接后由 EXP 端重新核验）。 */
  evidenceRefs: string[];
  qualification: HomeCardQualification;
  /** 附近线索：同世界关联对象 ID（最多 4 条，由消费端截断）。 */
  connections: string[];
  question: string;
  perspectiveKey: string;
  /** Demo 独有：是否仅为候选（不可进入 Live 公众 Feed）。 */
  demoOnly: boolean;
  /**
   * HOM-009：同主题（同 run）当下联系的有界生活延展（最多 4 条，由 attachPresentConnections 挂载）。
   * 每项恒 PENDING_G4_PL_QUALIFICATION；逐条 G4-PL 闭合前 Stage 不渲染其内容。
   */
  presentConnections?: HomePresentConnection[];
}

/** 按材料身份把 motif/category 映射为卡片类型（多尺度异质编排的依据）。 */
export function deriveCardKind(item: Pick<HomeDemoItem, "motif" | "category">): HomeCardKind {
  if (item.motif === "map") return "map";
  if (item.motif === "book" || item.motif === "letter") return "narrative";
  if (item.motif === "vase" || item.motif === "vessel") return "object";
  return "scene";
}

function toObjectRef(id: string): TypedRefV1 {
  return {
    dataMode: "DEMO",
    type: "entity",
    id: `demo:home-item/${id}`,
    // 可修订对象的精确修订（Demo 为固定夹具修订；EXP 端以同一 subjectRef+revision 核验身份）。
    revision: "demo:revision/1",
    sourceSurface: "home",
  };
}

/** 单一 Demo 项 → 卡片 ViewModel（稳定 cardId、demo: 对象引用、来源与限制随行）。 */
export function buildDemoHomeCard(item: HomeDemoItem): HomeCardViewModel {
  return {
    cardId: `demo:home/${item.id}`,
    objectRef: toObjectRef(item.id),
    kind: deriveCardKind(item),
    title: item.title,
    excerpt: item.summary,
    era: item.era,
    region: item.region,
    category: item.category,
    sourceRefs: item.source ? [item.source] : [],
    evidenceRefs: [`demo:evidence/${item.id}`],
    qualification: item.state,
    connections: item.connections,
    question: item.question,
    perspectiveKey: item.perspectiveKey,
    demoOnly: true,
  };
}

/** 全部 27 项 Demo 卡片（顺序 = V1.8.3 allOrder）。 */
export function buildDemoHomeCards(): HomeCardViewModel[] {
  return HOME_DEMO_ALL_ORDER.map((id) => buildDemoHomeCard(HOME_DEMO_ITEMS[id])).filter(Boolean);
}

/** 按视角键分组 Demo 卡片；视角键未知时安全返回空。 */
export function demoCardsForPerspective(
  cards: HomeCardViewModel[],
  perspectiveKey: string | "roam-all",
): HomeCardViewModel[] {
  if (perspectiveKey === "roam-all") return cards;
  return cards.filter((c) => c.perspectiveKey === perspectiveKey);
}

// ---- STC-06 Batch-13 HOM-010：公开作品独立 PublishedWorkCardViewModel ----
// 策略表准入：仅映射 listWatchEligible() 最小公开元数据（work_id/revision_id/title/
// description/revision_no/published_at/source_schema）为独立模型与精确 WorkRef；
// 绝不混入 HomeCardViewModel，绝不携带 content、studio_beats、媒资或内部审计字段。

export interface PublishedWorkRef {
  work_id: string;
  revision_id: string;
}

export interface PublishedWorkCardViewModel {
  /** 稳定卡片 ID：由精确 work_id + revision_id 派生，不用数组下标。 */
  cardId: string;
  kind: "published_work";
  workRef: PublishedWorkRef;
  title: string;
  description: string;
  revision_no: string;
  published_at: string;
  source_schema: string;
}

export function publishedWorkCardId(workId: string, revisionId: string): string {
  return `published-work:${workId.toLowerCase()}@${revisionId.toLowerCase()}`;
}

/** 单件合格公开作品 → 最小元数据卡；身份或标题缺失时返回 null，不补造。 */
export function projectPublishedWorkCard(input: {
  work_id?: unknown;
  revision_id?: unknown;
  title?: unknown;
  description?: unknown;
  revision_no?: unknown;
  published_at?: unknown;
  source_schema?: unknown;
}): PublishedWorkCardViewModel | null {
  if (!input || typeof input !== "object") return null;
  if (typeof input.work_id !== "string" || input.work_id.trim().length === 0) return null;
  if (typeof input.revision_id !== "string" || input.revision_id.trim().length === 0) return null;
  if (typeof input.title !== "string" || input.title.trim().length === 0) return null;
  const workId = input.work_id.toLowerCase();
  const revisionId = input.revision_id.toLowerCase();
  return {
    cardId: publishedWorkCardId(workId, revisionId),
    kind: "published_work",
    workRef: { work_id: workId, revision_id: revisionId },
    title: input.title,
    description: typeof input.description === "string" ? input.description : "",
    revision_no: input.revision_no == null ? "" : String(input.revision_no),
    published_at: typeof input.published_at === "string" ? input.published_at : "",
    source_schema:
      typeof input.source_schema === "string" && input.source_schema.length > 0
        ? input.source_schema
        : "publication",
  };
}

/**
 * 批量映射：逐件过滤身份不完整项（混合失效只剔除失效件），按 cardId 去重，
 * 严格保留输入顺序（listWatchEligible 源自 published_at DESC SQL，不新增排序）。
 */
export function projectPublishedWorkCards(works: readonly unknown[]): PublishedWorkCardViewModel[] {
  const out: PublishedWorkCardViewModel[] = [];
  const seen = new Set<string>();
  for (const item of works) {
    const card = item && typeof item === "object"
      ? projectPublishedWorkCard(item as Record<string, unknown>)
      : null;
    if (card && !seen.has(card.cardId)) {
      seen.add(card.cardId);
      out.push(card);
    }
  }
  return out;
}

/**
 * HOM-010 源端最小观看入口：仅传精确 work/revision、from=home 与同源 HOME 返回锚点。
 * 目标端每次进入仍经 listWatchEligible 重验；完整 C-02 ContextEnvelope/返回恢复归 Batch-18。
 */
export function publishedWorkWatchHref(
  card: PublishedWorkCardViewModel,
  perspectiveKey: string,
  phase: number,
): string {
  const returnParams = new URLSearchParams();
  returnParams.set("return", perspectiveKey);
  returnParams.set("focus", card.cardId);
  returnParams.set("phase", phase.toFixed(4));
  return buildWatchHref(
    { work_id: card.workRef.work_id, revision_id: card.workRef.revision_id },
    { from: "home", returnAnchor: `/?${returnParams.toString()}` },
  );
}
