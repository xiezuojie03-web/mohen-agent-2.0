// STC-04 Personal Demo Fixture（B3 §11.7.1 / §12.2）：
// 全部对象 ID 使用 demo: 命名空间，TypedRef 携带 dataMode=DEMO；复用全局 DEMO_TYPED_REFS，不另造互不关联样例。
// 历史事实/内容均为演示样例，不代表墨痕正式知识结论（DEMO_DISCLAIMER）。
import type { TypedRefV1 } from "../mohen/types";
import { DEMO_TYPED_REFS } from "../mohen/demo/demo-fixtures";

/** 兴趣来源分类（B3 §11.7.1 第4条）：主动表达/主动整理/合格行为证据/Agent候选。 */
export type PersonalInterestSource =
  | "EXPRESSED"
  | "CURATED"
  | "QUALIFIED_BEHAVIOR"
  | "AGENT_CANDIDATE";

export const PERSONAL_INTEREST_SOURCE_LABELS: Record<PersonalInterestSource, string> = {
  EXPRESSED: "主动表达",
  CURATED: "主动整理",
  QUALIFIED_BEHAVIOR: "合格行为证据",
  AGENT_CANDIDATE: "Agent候选",
};

export type PersonalInterestStatus = "CONFIRMED" | "CANDIDATE" | "REJECTED" | "HIDDEN";

export interface PersonalInterestRecord {
  id: string;
  label: string;
  summary: string;
  source: PersonalInterestSource;
  status: PersonalInterestStatus;
  objectRefs: TypedRefV1[];
  evidenceRefs: TypedRefV1[];
  updatedAt: string;
}

export type PersonalResumeTarget = "EXP" | "WATCH" | "STUDIO" | "JOURNEY";

export interface PersonalResumeRecord {
  id: string;
  target: PersonalResumeTarget;
  sourceRef: TypedRefV1;
  revision: string;
  checkpoint: string;
  focus: string;
  nextStep: string;
  returnAnchor: string;
  updatedAt: string;
}

export type PersonalJourneyStatus = "DRAFT" | "IN_PROGRESS" | "PAUSED" | "ARCHIVED";

export interface PersonalJourneyNode {
  id: string;
  label: string;
  note: string;
  objectRefs: TypedRefV1[];
  unresolved: boolean;
}

export interface PersonalJourneyRecord {
  id: string;
  title: string;
  summary: string;
  status: PersonalJourneyStatus;
  nodes: PersonalJourneyNode[];
  updatedAt: string;
}

export interface PersonalSaveRecord {
  id: string;
  label: string;
  objectRef: TypedRefV1;
  revision: string;
  savedAt: string;
}

export interface PersonalNoteRecord {
  id: string;
  body: string;
  objectRef: TypedRefV1 | null;
  revision: string | null;
  createdAt: string;
}

export type PersonalGrantStatus = "ACTIVE" | "REVOKED";

export interface PersonalGrantRecord {
  id: string;
  grantee: string;
  dataScope: string;
  purpose: string;
  allowedActions: string[];
  status: PersonalGrantStatus;
  createdAt: string;
}

export interface PersonalDemoSnapshot {
  schemaVersion: 1;
  interests: PersonalInterestRecord[];
  resumes: PersonalResumeRecord[];
  journeys: PersonalJourneyRecord[];
  saves: PersonalSaveRecord[];
  notes: PersonalNoteRecord[];
  grants: PersonalGrantRecord[];
}

export const PERSONAL_DEMO_SCHEMA_VERSION = 1;

/** 初始 Demo 个人快照（确定性夹具，只写 sessionStorage，不产生真实业务副作用）。 */
export function createInitialPersonalDemoSnapshot(): PersonalDemoSnapshot {
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    interests: [
      {
        id: "demo:interest/water-town-bridges",
        label: "水乡古桥",
        summary: "金泽古镇桥梁的空间与时间关系（桥—寺—渡口脉络）。",
        source: "EXPRESSED",
        status: "CONFIRMED",
        objectRefs: [DEMO_TYPED_REFS.entityWananBridge, DEMO_TYPED_REFS.entityPujiBridge],
        evidenceRefs: [DEMO_TYPED_REFS.explorationFocus],
        updatedAt: now,
      },
      {
        id: "demo:interest/temple-waterway",
        label: "寺院与水道",
        summary: "寺院选址与水道分布的关联（Agent 依据你的探索行为给出的候选，需你确认才正式化）。",
        source: "AGENT_CANDIDATE",
        status: "CANDIDATE",
        objectRefs: [DEMO_TYPED_REFS.explorationFocus],
        evidenceRefs: [],
        updatedAt: now,
      },
    ],
    resumes: [
      {
        id: "demo:resume/jinze-bridges-chronicle",
        target: "WATCH",
        sourceRef: DEMO_TYPED_REFS.workRevision,
        revision: "demo:revision/3",
        checkpoint: "第二章 · 桥的序列",
        focus: "万安桥与普济桥的对望",
        nextStep: "继续观看第三章",
        returnAnchor: "/watch",
        updatedAt: now,
      },
      {
        id: "demo:resume/waterside-trails",
        target: "EXP",
        sourceRef: DEMO_TYPED_REFS.explorationSession,
        revision: "demo:revision/1",
        checkpoint: "路径：桥—寺—渡口",
        focus: "探索焦点：桥与寺",
        nextStep: "返回探索路径",
        returnAnchor: "/explore",
        updatedAt: now,
      },
    ],
    journeys: [
      {
        id: "demo:journey/jinze-water-town",
        title: "金泽水乡脉络",
        summary: "沿「桥—寺—渡口」梳理水乡空间与时间关系。",
        status: "IN_PROGRESS",
        nodes: [
          {
            id: "demo:journey-node/1",
            label: "古桥序列",
            note: "万安桥、普济桥的空间对望与年代。",
            objectRefs: [DEMO_TYPED_REFS.entityWananBridge, DEMO_TYPED_REFS.entityPujiBridge],
            unresolved: false,
          },
          {
            id: "demo:journey-node/2",
            label: "寺院与水道",
            note: "寺院选址与水道的关联（待进一步证据）。",
            objectRefs: [DEMO_TYPED_REFS.explorationFocus],
            unresolved: true,
          },
        ],
        updatedAt: now,
      },
    ],
    saves: [
      {
        id: "demo:save/1",
        label: "金泽桥梁志（修订3）",
        objectRef: DEMO_TYPED_REFS.workRevision,
        revision: "demo:revision/3",
        savedAt: now,
      },
    ],
    notes: [
      {
        id: "demo:note/1",
        body: "万安桥与普济桥的对望关系值得再核对年代证据。",
        objectRef: DEMO_TYPED_REFS.entityWananBridge,
        revision: null,
        createdAt: now,
      },
    ],
    grants: [
      {
        id: "demo:grant/1",
        grantee: "墨痕（演示）",
        dataScope: "兴趣脉络",
        purpose: "生成个人兴趣脉络建议",
        allowedActions: ["READ_INTEREST"],
        status: "ACTIVE",
        createdAt: now,
      },
    ],
  };
}
