// EXP 领域本地 Demo 仓库（B3 V1.7 §11.4.7）：封装 Demo Fixture 读取、事件应用、
// 版本/幂等、分支/回退和刷新恢复。复用 exploration-model 纯函数，不访问
// fetch/API/Supabase/Storage/Provider；全部对象使用 demo: 命名空间并持续标记 simulated。
// 状态持久化于统一 DemoSession 的 expState（sessionStorage 键 mohen:demo-session:v1）。
//
// 金泽水乡主题仅为 R4 签收示例内容与交互夹具，不是生产知识库或已获 G5 资格的历史结论。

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
import {
  readDemoSession,
  updateDemoSession,
} from "../mohen/demo/demo-session";

export const DEMO_EXP_ACTOR = "demo:reader" as const;
if (!(DEMO_ACTOR_ROLES as readonly string[]).includes(DEMO_EXP_ACTOR)) {
  throw new Error("DEMO_EXP_ACTOR not in demo roles");
}

export interface DemoExplorationEntity {
  id: string;
  label: string;
  kind: "bridge" | "temple" | "dock" | "waterway";
  claim: string;
  source: string;
  evidence: string;
  question: string;
  /** 相邻策展对象（候选方向，非已证历史关系）。 */
  connections: string[];
}

/** 金泽水乡 Demo 对象集合（demo: 命名空间；非 G5 合格、非历史事实结论）。 */
export const DEMO_EXPLORATION_ENTITIES: Record<string, DemoExplorationEntity> = {
  "wanan-bridge": {
    id: "wanan-bridge",
    label: "万安桥",
    kind: "bridge",
    claim: "万安桥是金泽现存的一座古桥，桥名与形制在地方记录中反复出现。",
    source: "金泽镇地方志（演示样例）",
    evidence: "桥名、位置与桥式在地方志条目中出现；建造年代与历代修缮需进一步核对。",
    question: "万安桥与周边寺、渡之间，可以形成哪些有证据的空间与时间联系？",
    connections: ["puji-bridge", "yihao-temple", "jinze-dock"],
  },
  "puji-bridge": {
    id: "puji-bridge",
    label: "普济桥",
    kind: "bridge",
    claim: "普济桥与万安桥并称金泽古桥，常被同时提及。",
    source: "金泽镇地方志（演示样例）",
    evidence: "两桥同处金泽水网，常见于同一份方志或舆图的并列条目；是否为同一时期所建待核。",
    question: "两座桥是同一时期建造，还是不同年代先后形成？",
    connections: ["wanan-bridge", "jinze-dock"],
  },
  "yihao-temple": {
    id: "yihao-temple",
    label: "颐浩寺",
    kind: "temple",
    claim: "颐浩寺是金泽重要的宗教与公共空间，与周边桥、渡存在空间关联。",
    source: "金泽镇宗教与地名记录（演示样例）",
    evidence: "寺名见于地方宗教与地名记录；寺与桥、渡的相对位置与始建年代待进一步核对。",
    question: "寺、桥与渡口之间，是功能配套，还是彼此独立形成？",
    connections: ["wanan-bridge", "jinze-dock"],
  },
  "jinze-dock": {
    id: "jinze-dock",
    label: "金泽渡",
    kind: "dock",
    claim: "金泽渡是水乡往来的节点，连接河道两侧的聚落。",
    source: "水乡交通与地名记录（演示样例）",
    evidence: "渡口作为水乡交通节点的说法见于地方记录；具体航线与存废年代待核。",
    question: "渡口的兴废，如何反映水乡交通与聚落格局的变化？",
    connections: ["wanan-bridge", "puji-bridge", "yihao-temple"],
  },
};

export const DEMO_EXPLORATION_START_ID = "wanan-bridge";

function toTypedRef(id: string): TypedRefV1 {
  return { dataMode: "DEMO", type: "entity", id: `demo:entity/${id}`, sourceSurface: "exp" };
}

/** 实体 → 探索 Focus（诚实标注：Demo 夹具非 G5 合格，权利/资格为 demo 演示态）。 */
export function demoFocusFor(entity: DemoExplorationEntity): FocusState {
  return {
    subjectRef: `demo:entity/${entity.id}`,
    claimRef: `demo:claim/${entity.id}`,
    sourceRef: entity.source,
    sourceRevision: "demo:revision/1",
    evidenceRefs: [`demo:evidence/${entity.id}`],
    epistemicStatus: "unverified",
    conflictStatus: "none",
    rightsStatus: "demo",
    qualificationStatus: "DESIGN_FIXTURE_NOT_G5",
  };
}

export function demoEntityForFocus(focus: FocusState | null): DemoExplorationEntity | null {
  if (!focus) return null;
  const id = focus.subjectRef.replace(/^demo:entity\//, "");
  return DEMO_EXPLORATION_ENTITIES[id] ?? null;
}

/** 为当前焦点生成 0—3 条候选（每条说明理由与证据边界；仅候选，不移动舞台）。 */
export function proposeDemoCandidates(state: ExplorationModelState): {
  candidateId: string;
  targetId: string;
  label: string;
  summary: string;
}[] {
  const entity = demoEntityForFocus(state.focus);
  if (!entity) return [];
  return entity.connections
    .map((connId) => DEMO_EXPLORATION_ENTITIES[connId])
    .filter((e): e is DemoExplorationEntity => Boolean(e))
    .slice(0, 3)
    .map((e) => ({
      candidateId: `demo:candidate/${entity.id}->${e.id}`,
      targetId: e.id,
      label: e.label,
      summary: e.question || `转向「${e.label}」继续观察，需核对来源与证据边界。`,
    }));
}

export function createDemoExpSession(intent: string | null): ExplorationModelState {
  const start = DEMO_EXPLORATION_ENTITIES[DEMO_EXPLORATION_START_ID];
  const model = createExplorationModel({
    sessionId: "demo:exploration-session/waterside-trails",
    intent,
    createdAt: new Date().toISOString(),
  });
  const focus = demoFocusFor(start);
  // 初始 Focus 通过一次 FOCUS_SET 提交（幂等、版本条件），形成稳定 session 版本。
  const first = applyExplorationEvent(model, {
    type: "FOCUS_SET",
    eventId: crypto.randomUUID(),
    idempotencyKey: "demo:init-focus",
    expectedSessionVersion: 0,
    actor: DEMO_EXP_ACTOR,
    occurredAt: new Date().toISOString(),
    focus,
  });
  return first.state;
}

function isValidExpState(value: unknown): value is ExplorationModelState {
  if (typeof value !== "object" || value === null) return false;
  const s = value as Record<string, unknown>;
  return (
    typeof s.session === "object" &&
    s.session !== null &&
    typeof (s.session as Record<string, unknown>).sessionId === "string" &&
    Array.isArray(s.candidates) &&
    Array.isArray(s.transitions) &&
    Array.isArray(s.branches)
  );
}

/** 读取/恢复 Demo EXP 状态；无状态或损坏时按 origin 创建新会话。 */
export function getOrCreateDemoExpState(intent: string | null): ExplorationModelState {
  const session = readDemoSession();
  const raw = session?.expState ?? null;
  if (isValidExpState(raw)) return raw;
  return createDemoExpSession(intent);
}

/** 应用一个探索事件并持久化到 DemoSession.expState（仅本地 sessionStorage，不写真实业务）。 */
export function applyDemoExpEvent(
  state: ExplorationModelState,
  event: ExplorationEvent,
): { state: ExplorationModelState; outcome: ReturnType<typeof applyExplorationEvent>["outcome"] } {
  const result = applyExplorationEvent(state, event);
  if (result.outcome.status === "APPLIED") {
    persistDemoExpState(result.state);
  }
  return result;
}

function persistDemoExpState(state: ExplorationModelState): void {
  updateDemoSession((session) => ({
    ...session,
    expState: state as unknown as Record<string, unknown>,
  }));
}

/** 重置演示：清除 EXP 探索状态（保留全局 MoHen 任务与交接线索职责）。 */
export function resetDemoExpState(): void {
  updateDemoSession((session) => ({ ...session, expState: null }));
}

/** 序列化为可存储 JSON（sessionStorage 内部会 JSON.stringify）。 */
export function serializeDemoExpState(state: ExplorationModelState): Record<string, unknown> {
  return state as unknown as Record<string, unknown>;
}
