// DemoSession（B3 §12.2）：Demo默认只在浏览器当前Tab会话内保存。
// sessionStorage 键固定为 mohen:demo-session:v1；退出Demo、清除Demo或会话过期后重置。
// 不得写 localStorage、Supabase、生产API、对象存储或第三方Provider。
// Demo身份为独立DemoActor，不映射public.users，不获得真实Admin/Reviewer/Owner权限。
import {
  DEMO_ACTOR_ROLES,
  TASK_RECEIPT_STATES,
  WORKFACE_IDS,
  type ContextEnvelopeV1,
  type DemoActorRole,
  type DemoHandoffRecord,
  type TaskReceiptState,
  type WorkfaceId,
} from "../types";
import type { DemoMohenTaskSnapshot } from "./DemoMohenAdapter";
import { DEMO_FIXTURE_VERSION } from "./demo-fixtures";

/** DemoActor 白名单校验（E-2）：非法 actor 一律拒绝恢复，防止 DemoModeBanner 等组件运行时异常。 */
function isValidDemoActor(value: unknown): value is DemoActorRole {
  return typeof value === "string" && (DEMO_ACTOR_ROLES as readonly string[]).includes(value);
}

/** MoHen 模拟任务快照结构校验（E-2）：损坏快照安全降级为 null，不传播到 UI。 */
function isValidMohenTask(value: unknown): value is DemoMohenTaskSnapshot {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.taskId === "string" &&
    typeof t.surface === "string" &&
    (WORKFACE_IDS as readonly string[]).includes(t.surface) &&
    typeof t.state === "string" &&
    (TASK_RECEIPT_STATES as readonly string[]).includes(t.state) &&
    typeof t.step === "number" &&
    Array.isArray(t.messages)
  );
}

export const DEMO_SESSION_STORAGE_KEY = "mohen:demo-session:v1";

export interface DemoSessionV1 {
  schemaVersion: 1;
  actor: DemoActorRole;
  fixtureVersion: number;
  startedAt: string;
  /** 全局MoHen模拟任务快照（跨页面导航/刷新恢复的依据）。 */
  mohenTask: DemoMohenTaskSnapshot | null;
  handoffTrail: DemoHandoffRecord[];
  /** 各工作面「重置演示」计数：工作面据此清除自身Demo状态（后续STC扩展）。 */
  surfaceResets: Partial<Record<WorkfaceId, number>>;
  /** EXP 领域探索状态（Session/Trail/候选/分支/证据上下文的序列化快照）；无则 null。 */
  expState: Record<string, unknown> | null;
  /** STC-03 S10：Studio Demo 领域状态（Project/Research/Plan/WorkRevision 模拟投影）。 */
  studioState: Record<string, unknown> | null;
  /** STC-03 A11：Admin Demo 领域状态（四队列/任务/用户/发布的模拟投影）。 */
  adminState: Record<string, unknown> | null;
  /** STC-05 W-01：WATCH Demo 领域状态（当前作品/章节/筛选/返回锚点的模拟投影）。 */
  watchState: Record<string, unknown> | null;
  /** STC-04：Personal Space Demo 领域状态（兴趣/Resume/Journey/Save/Note/Grant 的模拟投影）。 */
  personalState: Record<string, unknown> | null;
}

function createEmptySession(actor: DemoActorRole): DemoSessionV1 {
  return {
    schemaVersion: 1,
    actor,
    fixtureVersion: DEMO_FIXTURE_VERSION,
    startedAt: new Date().toISOString(),
    mohenTask: null,
    handoffTrail: [],
    surfaceResets: {},
    expState: null,
    studioState: null,
    adminState: null,
    watchState: null,
    personalState: null,
  };
}

/** 测试可注入的存储访问器；生产环境使用 window.sessionStorage。 */
type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem"> | null;

function resolveStorage(): StorageLike {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function readDemoSession(): DemoSessionV1 | null {
  const storage = resolveStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(DEMO_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DemoSessionV1>;
    if (parsed.schemaVersion !== 1) return null;
    // 非法 actor 或缺失 startedAt：安全拒绝恢复（白名单 + 结构双重校验，E-2）。
    if (!isValidDemoActor(parsed.actor) || typeof parsed.startedAt !== "string" || !parsed.startedAt) return null;
    return {
      schemaVersion: 1,
      actor: parsed.actor,
      fixtureVersion: typeof parsed.fixtureVersion === "number" ? parsed.fixtureVersion : DEMO_FIXTURE_VERSION,
      startedAt: parsed.startedAt,
      mohenTask: isValidMohenTask(parsed.mohenTask) ? parsed.mohenTask : null,
      handoffTrail: Array.isArray(parsed.handoffTrail) ? parsed.handoffTrail : [],
      surfaceResets: parsed.surfaceResets ?? {},
      expState:
        typeof parsed.expState === "object" && parsed.expState !== null
          ? (parsed.expState as Record<string, unknown>)
          : null,
      studioState:
        typeof parsed.studioState === "object" && parsed.studioState !== null
          ? (parsed.studioState as Record<string, unknown>)
          : null,
      adminState:
        typeof parsed.adminState === "object" && parsed.adminState !== null
          ? (parsed.adminState as Record<string, unknown>)
          : null,
      watchState:
        typeof parsed.watchState === "object" && parsed.watchState !== null
          ? (parsed.watchState as Record<string, unknown>)
          : null,
      personalState:
        typeof parsed.personalState === "object" && parsed.personalState !== null
          ? (parsed.personalState as Record<string, unknown>)
          : null,
    };
  } catch {
    return null;
  }
}

function writeDemoSession(session: DemoSessionV1): void {
  const storage = resolveStorage();
  if (!storage) return;
  try {
    storage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // 存储不可用（隐私模式等）时DemoSession仅存活于内存；不静默写其他介质。
  }
  for (const listener of [...sessionListeners]) listener();
}

export function isDemoMode(): boolean {
  return readDemoSession() !== null;
}

export function enterDemoSession(actor: DemoActorRole): DemoSessionV1 {
  const session = createEmptySession(actor);
  writeDemoSession(session);
  return session;
}

export function exitDemoSession(): void {
  const storage = resolveStorage();
  if (storage) {
    try {
      storage.removeItem(DEMO_SESSION_STORAGE_KEY);
    } catch {
      // 移除失败时不伪造退出成功：内存态由宿主自行清零。
    }
  }
  for (const listener of [...sessionListeners]) listener();
}

export function updateDemoSession(mutate: (session: DemoSessionV1) => DemoSessionV1): DemoSessionV1 | null {
  const current = readDemoSession();
  if (!current) return null;
  const next = mutate(current);
  writeDemoSession(next);
  return next;
}

/** 重置全局MoHen演示状态：清空任务与交接线索（§12.4.4 每工作面「重置演示」的MoHen部分）。 */
export function resetDemoMohen(): void {
  updateDemoSession((session) => ({
    ...session,
    mohenTask: null,
    handoffTrail: [],
  }));
}

/** 追加一条上下文交接记录（保留全部历史线索，与R4「历史交接情境」一致）。 */
export function appendDemoHandoff(record: DemoHandoffRecord): void {
  updateDemoSession((session) => ({
    ...session,
    handoffTrail: [...session.handoffTrail, record],
  }));
}

export function buildDemoHandoffRecord(envelope: ContextEnvelopeV1): DemoHandoffRecord {
  return { at: new Date().toISOString(), envelope };
}

type SessionListener = () => void;
const sessionListeners = new Set<SessionListener>();

export function subscribeDemoSession(listener: SessionListener): () => void {
  sessionListeners.add(listener);
  return () => {
    sessionListeners.delete(listener);
  };
}

/** 测试辅助：仅用于断言与隔离验证，不参与产品运行。 */
export function demoSessionTaskState(): TaskReceiptState | null {
  return readDemoSession()?.mohenTask?.state ?? null;
}
