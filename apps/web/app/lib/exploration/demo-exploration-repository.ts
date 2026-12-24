// EXP 领域本地 Demo 仓库（B3 V1.12 §11.4.7）：封装 Demo Fixture 读取、事件应用、
// 版本/幂等、分支/回退/前进/回到起点和刷新恢复。复用 exploration-model 纯函数，
// 不访问 fetch/API/Supabase/Storage/Provider；全部对象使用 demo: 命名空间并持续标记 simulated。
// 状态持久化于统一 DemoSession 的 expState（sessionStorage 键 mohen:demo-session:v1）。
//
// 两张 Fixture 表共用同一 manifest 语义：
//  1) 金泽水乡对象（R4 签收示例内容与交互夹具，demo:entity/*），用于「自由探索」起点；
//  2) HOME 27 项策展对象（demo:home-item/*），其 subjectRef 与 HOME 卡片 objectRef 完全一致，
//     因此 C-01 交接后 EXP 的初始 Focus 与被选中的 HOME 对象保持同一身份。
// 两者都不是生产知识库，也不是已获 G5 资格的历史结论。

import {
  applyExplorationEvent,
  createExplorationModel,
  type ExplorationEvent,
  type ExplorationModelState,
  type FocusState,
} from "../../../lib/exploration-model";
import {
  DEMO_ACTOR_ROLES,
  type TypedRefV1,
} from "../mohen/types";
import { HOME_DEMO_FIXTURE_VERSION, HOME_DEMO_ITEMS } from "../../../lib/home-demo-fixtures";
import {
  readDemoSession,
  updateDemoSession,
} from "../mohen/demo/demo-session";
import { DEMO_FIXTURE_VERSION } from "../mohen/demo/demo-fixtures";

export const DEMO_EXP_ACTOR = "demo:reader" as const;
if (!(DEMO_ACTOR_ROLES as readonly string[]).includes(DEMO_EXP_ACTOR)) {
  throw new Error("DEMO_EXP_ACTOR not in demo roles");
}

/**
 * EXP Demo 存档版本：EXP 结构变化时递增（显式、可测），与存档不一致即丢弃失效 EXP 状态。
 * 与 STC-01 的 DEMO_FIXTURE_VERSION 解耦：EXP 追加对象/路径语义不影响 demo 会话契约。
 */
export const EXP_DEMO_FIXTURE_VERSION = Math.max(
  DEMO_FIXTURE_VERSION,
  HOME_DEMO_FIXTURE_VERSION,
  2,
);

/** 主视觉 Surface（B3 §11.4.2 / §11.4.9）：一次只呈现一个主要表达，不是固定四 Tab。 */
export type DemoSurfaceKind =
  | "object"
  | "relation"
  | "time"
  | "spatial"
  | "compare"
  | "present"
  | "unknown";

export const DEMO_SURFACE_LABELS: Record<DemoSurfaceKind, string> = {
  object: "对象观察",
  relation: "关系线索",
  time: "时间纵深",
  spatial: "空间表达",
  compare: "并置比较",
  present: "当代联系",
  unknown: "未知与待证",
};

export interface DemoTimeAnchor {
  key: string;
  label: string;
  detail: string;
  /** 时间口径/精度：不得用均匀刻度伪装精确年代。 */
  precision: string;
}

export interface DemoExplorationObject {
  /** typed ref（demo: 命名空间）；身份以此为准，不用标题或不作下标。 */
  subjectRef: string;
  label: string;
  kindLabel: string;
  era: string;
  region: string;
  claim: string;
  question: string;
  source: string;
  sourceRevision: string;
  evidenceRefs: string[];
  epistemicStatus: string;
  conflictStatus: string;
  rightsStatus: string;
  qualificationStatus: string;
  /** 相邻策展对象（typed refs）；只表示策展线索，不代表已证历史关系。 */
  connections: string[];
  relationNote: string;
  timeAnchors: DemoTimeAnchor[];
  spatialNote: string;
  presentNote: string;
  unknownNote: string;
  preferredSurface: DemoSurfaceKind;
  availableSurfaces: DemoSurfaceKind[];
}

function jinzeObject(input: {
  id: string;
  label: string;
  kindLabel: string;
  claim: string;
  question: string;
  source: string;
  evidence: string;
  connections: string[];
  timeAnchors: DemoTimeAnchor[];
  preferredSurface: DemoSurfaceKind;
  spatialNote: string;
  presentNote: string;
  unknownNote: string;
}): DemoExplorationObject {
  return {
    subjectRef: `demo:entity/${input.id}`,
    label: input.label,
    kindLabel: input.kindLabel,
    era: "宋—当代（演示）",
    region: "青浦金泽（演示）",
    claim: input.claim,
    question: input.question,
    source: input.source,
    sourceRevision: "demo:revision/1",
    evidenceRefs: [`demo:evidence/${input.id}`],
    epistemicStatus: "unverified",
    conflictStatus: "none",
    rightsStatus: "demo",
    qualificationStatus: "DESIGN_FIXTURE_NOT_G5",
    connections: input.connections.map((id) => `demo:entity/${id}`),
    relationNote: "策展线索：相邻与并置只说明可以继续观察，不证明历史因果、传播或地理邻近。",
    timeAnchors: input.timeAnchors,
    spatialNote: "当前没有经验证的历史几何、坐标与空间适用性证据，因此不绘制历史地图或距离。",
    presentNote: "当代实景只描述今天的现场，不能反推历史形态或历史功能关系。",
    unknownNote: input.unknownNote,
    preferredSurface: input.preferredSurface,
    availableSurfaces: ["object", "relation", "time", "spatial", "present", "unknown"],
  };
}

const JINZE_TIME_ANCHORS: DemoTimeAnchor[] = [
  { key: "early", label: "1260—1264 · 桥寺建置", detail: "寺与桥的建置记录出现在同一时期的地方记录中；不据此推定两者之间的历史空间关系。", precision: "年份区间 · 记录型" },
  { key: "town", label: "1267（异文 1265）· 另一座桥", detail: "两处说明并存，演示中并列呈现，不静默裁决。", precision: "年份 · 存在异文" },
  { key: "modern", label: "1342—1938 · 建置与毁损", detail: "廊亭加建与建筑毁损的年份来自不同记录；缺廊亭废毁年份。", precision: "年份区间 · 缺环" },
  { key: "today", label: "1992—当代 · 原址重建与生活", detail: "当代影像只描述今日实景。", precision: "当代 · 观察口径" },
];

/** 金泽水乡 Demo 对象（demo:entity/*；非 G5 合格、非历史事实结论）。 */
export const DEMO_JINZE_OBJECTS: DemoExplorationObject[] = [
  jinzeObject({
    id: "wanan-bridge",
    label: "万安桥",
    kindLabel: "桥梁对象",
    claim: "万安桥是金泽现存古桥之一，桥名与形制在地方记录中反复出现。",
    source: "金泽镇地方志（演示样例）",
    evidence: "桥名、位置与桥式在地方志条目中出现；建造年代与历代修缮需进一步核对。",
    question: "万安桥与周边寺、渡之间，可以形成哪些有证据的空间与时间联系？",
    connections: ["puji-bridge", "yihao-temple", "jinze-dock"],
    timeAnchors: JINZE_TIME_ANCHORS,
    preferredSurface: "relation",
    spatialNote: "两桥与寺址的相邻关系是当代空间共存，不是已证历史位置。",
    presentNote: "今天仍可跨桥、沿水行走；当代使用不证明历史功能。",
    unknownNote: "廊亭废毁年份、河道历史走向仍缺可归因材料。",
  }),
  jinzeObject({
    id: "puji-bridge",
    label: "普济桥",
    kindLabel: "桥梁对象",
    claim: "普济桥与万安桥并称金泽古桥，常被同时提及。",
    source: "金泽镇地方志（演示样例）",
    evidence: "两桥同处金泽水网，常见于同一份方志或舆图的并列条目；建造年份记录存在异文。",
    question: "两座桥是同一时期建造，还是不同年代先后形成？",
    connections: ["wanan-bridge", "jinze-dock"],
    timeAnchors: JINZE_TIME_ANCHORS,
    preferredSurface: "time",
    spatialNote: "无经验证的历史河道几何，不落点、不绘线。",
    presentNote: "当代实景照片只呈现今天的桥体与街巷。",
    unknownNote: "建造年份的两种记录并列，不静默裁决。",
  }),
  jinzeObject({
    id: "yihao-temple",
    label: "颐浩寺",
    kindLabel: "寺址对象",
    claim: "颐浩寺是金泽重要的宗教与公共空间，与周边桥、渡存在当代空间共存关系。",
    source: "金泽镇宗教与地名记录（演示样例）",
    evidence: "寺名见于地方宗教与地名记录；寺与桥、渡的历史相对位置与始建年代待核。",
    question: "寺、桥与渡口之间，是功能配套，还是彼此独立形成？",
    connections: ["wanan-bridge", "jinze-dock"],
    timeAnchors: JINZE_TIME_ANCHORS,
    preferredSurface: "unknown",
    spatialNote: "寺址历史位置尚未解决，不能与现代位置等同。",
    presentNote: "今天的遗址与街巷体验属于当代观察。",
    unknownNote: "寺与桥的历史功能关系未被现有材料证明。",
  }),
  jinzeObject({
    id: "jinze-dock",
    label: "金泽渡",
    kindLabel: "渡口对象",
    claim: "金泽渡是水乡往来的节点，连接河道两侧的聚落。",
    source: "水乡交通与地名记录（演示样例）",
    evidence: "渡口作为水乡交通节点的说法见于地方记录；具体航线与存废年代待核。",
    question: "渡口的兴废，如何反映水乡交通与聚落格局的变化？",
    connections: ["wanan-bridge", "puji-bridge", "yihao-temple"],
    timeAnchors: JINZE_TIME_ANCHORS,
    preferredSurface: "present",
    spatialNote: "航线与渡口位置未取得经验证几何。",
    presentNote: "今天的河道与街巷格局已经变化，不能直接对应历史航线。",
    unknownNote: "存废年代与航线细节缺失。",
  }),
];

/** HOME 27 项策展 Demo 对象：subjectRef 与 HOME 卡片 objectRef 完全一致（C-01 身份继承）。 */
export const DEMO_HOME_OBJECTS: DemoExplorationObject[] = Object.values(HOME_DEMO_ITEMS).map((item) => {
  const subjectRef = `demo:home-item/${item.id}`;
  const available: DemoSurfaceKind[] = ["object", "time", "spatial", "present", "unknown"];
  if (item.connections.length > 0) available.splice(1, 0, "relation");
  if (item.connections.length > 1) available.push("compare");
  return {
    subjectRef,
    label: item.title,
    kindLabel: `${item.category} · ${item.district}`,
    era: item.era,
    region: item.region,
    claim: item.summary,
    question: item.question,
    source: item.source,
    sourceRevision: "demo:revision/1",
    evidenceRefs: [`demo:evidence/${item.id}`],
    epistemicStatus: item.state === "S1" ? "catalog_checked" : "unverified",
    conflictStatus: "none",
    rightsStatus: "demo",
    qualificationStatus: item.availability,
    connections: item.connections.map((id) => `demo:home-item/${id}`),
    relationNote: item.sourceNote || "策展线索：只表示可以继续观察，不证明历史因果或地理邻近。",
    timeAnchors: [
      {
        key: "primary",
        label: item.era || "年代口径未登记",
        detail: item.summary,
        precision: item.era ? "设计夹具登记口径" : "未知 · 未登记年代",
      },
    ],
    spatialNote: `区域登记：${item.region || "未登记"}。没有经验证几何与坐标，不绘制历史地图。`,
    presentNote: "本卡为策展演示，当代联系需要独立来源才能成立。",
    unknownNote: item.limit || item.sourceNote || "证据边界与来源限制需在真实来源中重新核验。",
    preferredSurface: item.motif === "map" ? "spatial" : item.connections.length > 1 ? "relation" : "object",
    availableSurfaces: available,
  };
});

const ALL_DEMO_OBJECTS: DemoExplorationObject[] = [...DEMO_JINZE_OBJECTS, ...DEMO_HOME_OBJECTS];
const DEMO_OBJECT_INDEX = new Map<string, DemoExplorationObject>(
  ALL_DEMO_OBJECTS.map((object) => [object.subjectRef, object]),
);

export const DEMO_EXPLORATION_START_REF = "demo:entity/wanan-bridge";

export function demoObjectByRef(subjectRef: string | null | undefined): DemoExplorationObject | null {
  if (!subjectRef) return null;
  return DEMO_OBJECT_INDEX.get(subjectRef) ?? null;
}

export function demoObjectsForSurface(): DemoExplorationObject[] {
  return ALL_DEMO_OBJECTS;
}

function toTypedRef(subjectRef: string): TypedRefV1 {
  return { dataMode: "DEMO", type: "entity", id: subjectRef, sourceSurface: "exp" };
}

/** 对象 → 探索 Focus（诚实标注：Demo 夹具非 G5 合格，权利/资格为 demo 演示态）。 */
export function demoFocusFor(object: DemoExplorationObject): FocusState {
  return {
    subjectRef: object.subjectRef,
    claimRef: `demo:claim/${object.subjectRef.replace(/^demo:/, "")}`,
    sourceRef: object.source,
    sourceRevision: object.sourceRevision,
    evidenceRefs: object.evidenceRefs,
    epistemicStatus: object.epistemicStatus,
    conflictStatus: object.conflictStatus,
    rightsStatus: object.rightsStatus,
    qualificationStatus: object.qualificationStatus,
  };
}

/** C-01 入口对象 → typed ref（保持 HOME 卡片的 subjectRef 身份不变）。 */
export function originTypedRef(subjectRef: string): TypedRefV1 {
  return toTypedRef(subjectRef);
}

export interface DemoExpEntry {
  /** 用户明确带入的问题/意图（可为空）。 */
  intent: string | null;
  /** C-01 来源锚点：视角、卡片、轨道位置；自由探索时为空。 */
  returnAnchor?: {
    perspectiveKey: string | null;
    cardId: string | null;
    trackPhase: number | null;
    question: string | null;
  } | null;
  /** C-01 交入的对象 typed ref（精确身份）；解析失败时不静默换相似对象。 */
  originRef: TypedRefV1 | null;
  /** C-01 交入的证据引用：目标端据此重新核验对象身份与证据一致。 */
  evidenceRefs?: string[] | null;
  originLabel?: string | null;
}

export interface DemoExpEntryResolution {
  /** 交入对象是否合法；false 时 entryStatus 说明原因，初始 Focus 停在诚实 HOLD。 */
  ok: boolean;
  status: "NEW" | "ORIGIN_RESOLVED" | "ORIGIN_UNRESOLVED" | "ORIGIN_UNBOUND" | "RESUMED";
  reason: string | null;
  object: DemoExplorationObject | null;
}

/** 解析 C-01 入口对象：只接受 demo: 命名空间且存在于当前 Fixture 的 typed ref；重新核验证据一致。 */
export function resolveDemoEntryRef(
  ref: TypedRefV1 | null,
  evidenceRefs?: string[] | null,
): DemoExpEntryResolution {
  if (!ref) {
    return { ok: true, status: "NEW", reason: null, object: demoObjectByRef(DEMO_EXPLORATION_START_REF) };
  }
  if (ref.dataMode !== "DEMO") {
    return { ok: false, status: "ORIGIN_UNRESOLVED", reason: "跨模式引用不可转换：Live 引用不得进入 Demo 探索。", object: null };
  }
  if (!ref.id.startsWith("demo:")) {
    return { ok: false, status: "ORIGIN_UNRESOLVED", reason: "对象引用缺少 demo: 命名空间。", object: null };
  }
  const object = demoObjectByRef(ref.id);
  if (!object) {
    return {
      ok: false,
      status: "ORIGIN_UNRESOLVED",
      reason: "交入对象在当前演示 Fixture 中不存在或已失效；请回到首页重新选择。",
      object: null,
    };
  }
  if (ref.revision && ref.revision !== object.sourceRevision) {
    return {
      ok: false,
      status: "ORIGIN_UNRESOLVED",
      reason: "交入对象的修订与当前演示 Fixture 不一致（revision 失效）；请回到首页重新选择。",
      object: null,
    };
  }
  if (evidenceRefs && evidenceRefs.length > 0) {
    const matched = evidenceRefs.every((evidenceRef) => object.evidenceRefs.includes(evidenceRef));
    if (!matched) {
      return {
        ok: false,
        status: "ORIGIN_UNRESOLVED",
        reason: "交入的证据引用与当前对象身份不一致；不静默替换证据。",
        object: null,
      };
    }
  }
  // 未绑定来源的策展主题不能形成可核验焦点（Focus 契约要求 sourceRef 非空）；
  // 不为其编造 demo 来源，改为诚实说明并停在 HOLD。
  if (!object.source || object.source.trim().length === 0) {
    return {
      ok: false,
      status: "ORIGIN_UNBOUND",
      reason:
        "交入对象是尚未绑定来源与证据的策展主题，无法形成可核验焦点；请回到首页选择已绑定来源的内容。",
      object: null,
    };
  }
  return { ok: true, status: "ORIGIN_RESOLVED", reason: null, object };
}

/** 为当前焦点生成 0—3 条候选（每条说明理由与证据边界；仅候选，不移动舞台）。 */
export function proposeDemoCandidates(state: ExplorationModelState): {
  candidateId: string;
  targetRef: string;
  label: string;
  summary: string;
  evidenceRefs: string[];
  alreadyProposed: boolean;
}[] {
  const object = demoObjectByRef(state.focus?.subjectRef ?? null);
  if (!object) return [];
  return object.connections
    .map((ref) => demoObjectByRef(ref))
    .filter((target): target is DemoExplorationObject => Boolean(target))
    .slice(0, 3)
    .map((target) => ({
      candidateId: `demo:candidate/${object.subjectRef.replace(/^demo:/, "")}->${target.subjectRef.replace(/^demo:/, "")}`,
      targetRef: target.subjectRef,
      label: target.label,
      summary: `${target.question || "继续观察这个对象需要核对来源与证据边界。"}（${object.relationNote}）`,
      evidenceRefs: target.evidenceRefs,
      alreadyProposed: state.candidates.some(
        (c) => c.targetRef === target.subjectRef && c.status !== "EXPIRED",
      ),
    }));
}

/** 主 Surface 选择：由当前对象、可用证据与用户意图决定；不可用的 Surface 不伪装成可用。 */
export function selectDemoSurface(
  object: DemoExplorationObject | null,
  intent: string | null,
): { kind: DemoSurfaceKind; reason: string; unavailable: DemoSurfaceKind[] } {
  if (!object) {
    return {
      kind: "unknown",
      reason: "没有可核验的当前对象；不生成替代场景。",
      unavailable: [],
    };
  }
  const text = intent ?? "";
  const wants: { kind: DemoSurfaceKind; test: RegExp; reason: string }[] = [
    { kind: "time", test: /时间|年代|何时|哪一年|年份|先后|时期/, reason: "你的问题指向时间与年代口径，因此先看时间纵深。" },
    { kind: "spatial", test: /空间|地点|位置|地图|在哪|距离|方位/, reason: "你的问题指向空间位置，因此先看空间表达与其缺失边界。" },
    { kind: "compare", test: /比较|对比|并置|差异|相同/, reason: "你的问题要求并置比较，因此同时呈现两侧身份与不可比项。" },
    { kind: "present", test: /今天|当代|现在|生活|旅行|当下|如今/, reason: "你的问题指向当代联系，因此先看今天的现场与独立口径。" },
    { kind: "unknown", test: /未证|没证实|能否确认|无法确认|有没有关系|是否|疑问|不确定/, reason: "你的问题涉及尚未证实的关系，因此先呈现证据缺口。" },
    { kind: "relation", test: /关系|联系|之间|为什么|如何影响|脉络/, reason: "你的问题指向关系线索，因此先看策展关系结构。" },
  ];
  for (const want of wants) {
    if (!want.test.test(text)) continue;
    if (object.availableSurfaces.includes(want.kind)) return { kind: want.kind, reason: want.reason, unavailable: [] };
    return {
      kind: "unknown",
      reason: `${want.reason}但当前对象缺少该 Surface 所需的证据，因此停在未知与待证。`,
      unavailable: [want.kind],
    };
  }
  return {
    kind: object.preferredSurface,
    reason: `按当前对象的材料身份与证据状态选择主视觉：${DEMO_SURFACE_LABELS[object.preferredSurface]}。`,
    unavailable: [],
  };
}

export function createDemoExpSession(entry: DemoExpEntry): ExplorationModelState {
  const resolved = resolveDemoEntryRef(entry.originRef, entry.evidenceRefs);
  const model = createExplorationModel({
    sessionId: "demo:exploration-session/waterside-trails",
    intent: entry.intent,
    createdAt: new Date().toISOString(),
  });
  const object = resolved.object;
  if (!object) return model;
  // 初始 Focus 通过一次 FOCUS_SET 提交（幂等、版本条件），形成稳定 session 版本。
  const first = applyExplorationEvent(model, {
    type: "FOCUS_SET",
    eventId: "demo:init-focus",
    idempotencyKey: `demo:init-focus:${object.subjectRef}`,
    expectedSessionVersion: 0,
    actor: DEMO_EXP_ACTOR,
    occurredAt: new Date().toISOString(),
    focus: demoFocusFor(object),
    label: object.label,
  });
  return first.state;
}

interface StoredExpState {
  expFixtureVersion: number;
  entry: {
    perspectiveKey: string | null;
    cardId: string | null;
    trackPhase: number | null;
    question: string | null;
    originRef: TypedRefV1 | null;
  };
  model: ExplorationModelState;
}

function isStoredExpState(value: unknown): value is StoredExpState {
  if (typeof value !== "object" || value === null) return false;
  const state = value as Record<string, unknown>;
  if (typeof state.expFixtureVersion !== "number") return false;
  const model = state.model as Record<string, unknown> | undefined;
  if (typeof model !== "object" || model === null) return false;
  const session = model.session as Record<string, unknown> | undefined;
  return (
    typeof session === "object" &&
    session !== null &&
    typeof session.sessionId === "string" &&
    typeof model.activeBranchId === "string" &&
    Array.isArray(model.candidates) &&
    Array.isArray(model.transitions) &&
    Array.isArray(model.branches) &&
    Array.isArray(model.appliedKeys)
  );
}

/**
 * 读取/恢复 Demo EXP 状态。
 * - 首次进入或存档失效：按入口解析建立新会话；
 * - 存档有效：恢复 Session/Focus/Trail/Branch/Observation（刷新与路由往返都可靠）；
 * - Fixture 版本变化：丢弃失效 EXP 状态（显式、可测试），不静默沿用旧引用。
 */
export function getOrCreateDemoExpState(entry: DemoExpEntry): {
  state: ExplorationModelState;
  status: DemoExpEntryResolution["status"];
  reason: string | null;
} {
  const session = readDemoSession();
  const raw = session?.expState ?? null;
  if (isStoredExpState(raw) && raw.expFixtureVersion === EXP_DEMO_FIXTURE_VERSION) {
    // 入口交入新对象：以交入对象为初始 Focus（不沿用旧会话的无关焦点）。
    const resolved = resolveDemoEntryRef(entry.originRef, entry.evidenceRefs);
    if (entry.originRef) {
      if (!resolved.ok || !resolved.object) {
        // 过期修订/证据不符/未知对象：本次入口显式拒绝并保持 HOLD（无焦点），
        // 不静默回退展示旧会话焦点；同时不覆写原有效存档（不丢原 Session），保留安全返回锚点由调用方提供。
        return { state: createDemoExpSession(entry), status: resolved.status, reason: resolved.reason };
      }
      const currentRef = raw.model.focus?.subjectRef ?? null;
      if (currentRef !== resolved.object.subjectRef) {
        return {
          state: startSessionFromEntry(entry, resolved.object),
          status: "ORIGIN_RESOLVED",
          reason: null,
        };
      }
      // 同一对象但从不同视角/卡片/轨道位置再次进入：刷新本次入口返回锚点，不沿用旧视角锚点。
      if (entry.returnAnchor) {
        persistDemoExpState(raw.model, {
          perspectiveKey: entry.returnAnchor.perspectiveKey,
          cardId: entry.returnAnchor.cardId,
          trackPhase: entry.returnAnchor.trackPhase,
          question: entry.returnAnchor.question,
          originRef: entry.originRef,
        });
      }
    }
    return { state: raw.model, status: "RESUMED", reason: null };
  }
  const resolved = resolveDemoEntryRef(entry.originRef, entry.evidenceRefs);
  if (!resolved.ok) {
    return { state: createDemoExpSession(entry), status: resolved.status, reason: resolved.reason };
  }
  return {
    state: startSessionFromEntry(entry, resolved.object),
    status: entry.originRef ? "ORIGIN_RESOLVED" : "NEW",
    reason: null,
  };
}

function startSessionFromEntry(entry: DemoExpEntry, object: DemoExplorationObject | null): ExplorationModelState {
  const model = createDemoExpSession(entry);
  if (!object) return model;
  persistDemoExpState(model, {
    perspectiveKey: entry.returnAnchor?.perspectiveKey ?? null,
    cardId: entry.returnAnchor?.cardId ?? null,
    trackPhase: entry.returnAnchor?.trackPhase ?? null,
    question: entry.returnAnchor?.question ?? null,
    originRef: entry.originRef,
  });
  return model;
}

/** 应用一个探索事件并持久化到 DemoSession.expState（仅本地 sessionStorage，不写真实业务）。 */
export function applyDemoExpEvent(
  state: ExplorationModelState,
  event: ExplorationEvent,
  entryAnchor?: StoredExpState["entry"],
): { state: ExplorationModelState; outcome: ReturnType<typeof applyExplorationEvent>["outcome"] } {
  const result = applyExplorationEvent(state, event);
  if (result.outcome.status === "APPLIED") {
    persistDemoExpState(result.state, entryAnchor ?? readStoredEntry());
  }
  return result;
}

function readStoredEntry(): StoredExpState["entry"] {
  const raw = readDemoSession()?.expState ?? null;
  if (isStoredExpState(raw)) return raw.entry;
  return { perspectiveKey: null, cardId: null, trackPhase: null, question: null, originRef: null };
}

function persistDemoExpState(state: ExplorationModelState, entry: StoredExpState["entry"]): void {
  const stored: StoredExpState = {
    expFixtureVersion: EXP_DEMO_FIXTURE_VERSION,
    entry,
    model: state,
  };
  updateDemoSession((session) => ({
    ...session,
    fixtureVersion: DEMO_FIXTURE_VERSION,
    expState: stored as unknown as Record<string, unknown>,
  }));
}

/** 读取 C-01 返回锚点（EXP 仍在会话中时用于恢复 HOME 原卡片与轨道位置）。 */
export function readDemoEntryAnchor(): StoredExpState["entry"] | null {
  const raw = readDemoSession()?.expState ?? null;
  return isStoredExpState(raw) ? raw.entry : null;
}

/** 重置演示：清除 EXP 探索状态（保留全局 MoHen 任务与交接线索职责）。 */
export function resetDemoExpState(): void {
  updateDemoSession((session) => ({ ...session, expState: null }));
}
