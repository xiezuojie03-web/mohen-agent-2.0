// HOME 发现舞台卡片 ViewModel（B3 V1.7 §11.3 / §13.3）：
// 稳定 cardId + typed objectRef；材料类型多尺度；六视角策展分组。
// Demo 使用 home-demo-fixtures（dataMode=DEMO，id 用 demo: 命名空间）；
// Live 只读 G5 visual_stage 合格读模型，缺逐卡 typed ref@revision 时诚实空态。
// 本模块是纯函数，不访问 fetch/API/Supabase/Storage/Provider。

import type { TypedRefV1 } from "../app/lib/mohen/types";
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
