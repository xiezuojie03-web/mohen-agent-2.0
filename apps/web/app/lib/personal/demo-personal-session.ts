// STC-04 Personal Demo 状态承载（独立 sessionStorage 键，仅客户端）。
// 协调说明：B3 §11.7.1 要求 personalState 归入唯一 DemoSessionV1（键 mohen:demo-session:v1）。
// 因 STC-03 的 demo-session.ts 存在在途未提交改动（studioState/adminState，见 AUTHORITY_INDEX §30 共享文件冲突点），
// 本轮为不与 STC-03 并发写同一文件，先以独立键 mohen:demo-personal:v1 承载个人子树；
// 待 STC-03 落盘后回迁为 DemoSessionV1.personalState 并复用同一 storage 键。
// 语义与 demo-session.ts 一致：仅 sessionStorage；不可用时仅内存存活；不写 localStorage/API/Storage。
import { isDemoMode, subscribeDemoSession } from "../mohen/demo/demo-session";
import {
  createInitialPersonalDemoSnapshot,
  PERSONAL_DEMO_SCHEMA_VERSION,
  type PersonalDemoSnapshot,
} from "./demo-personal-fixtures";

export const PERSONAL_DEMO_STORAGE_KEY = "mohen:demo-personal:v1";

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem"> | null;

function resolveStorage(): StorageLike {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function normalize(value: unknown): PersonalDemoSnapshot {
  const fallback = createInitialPersonalDemoSnapshot();
  if (typeof value !== "object" || value === null) return fallback;
  const v = value as Record<string, unknown>;
  const arr = <T>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : []);
  // 坏数据只重置 Personal 子树：各字段缺失时回退空数组，不抛出。
  return {
    schemaVersion: PERSONAL_DEMO_SCHEMA_VERSION,
    interests: arr(v.interests),
    resumes: arr(v.resumes),
    journeys: arr(v.journeys),
    saves: arr(v.saves),
    notes: arr(v.notes),
    grants: arr(v.grants),
  };
}

/** 读取个人 Demo 子树；非 Demo 模式（统一 DemoSession 不存在）一律返回 null。 */
export function readPersonalDemoState(): PersonalDemoSnapshot | null {
  if (!isDemoMode()) return null;
  const storage = resolveStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(PERSONAL_DEMO_STORAGE_KEY);
    if (!raw) return createInitialPersonalDemoSnapshot();
    return normalize(JSON.parse(raw));
  } catch {
    return createInitialPersonalDemoSnapshot();
  }
}

export function writePersonalDemoState(next: PersonalDemoSnapshot): void {
  const storage = resolveStorage();
  if (!storage) return;
  try {
    storage.setItem(PERSONAL_DEMO_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 存储不可用（隐私模式等）时仅内存存活。
  }
  for (const listener of [...listeners]) listener();
}

export function resetPersonalDemoState(): void {
  const storage = resolveStorage();
  if (storage) {
    try {
      storage.removeItem(PERSONAL_DEMO_STORAGE_KEY);
    } catch {
      // 移除失败时不伪造成功。
    }
  }
  for (const listener of [...listeners]) listener();
}

type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribePersonalDemoState(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// 退出 Demo（统一 DemoSession 被清除）时同步清掉个人子树，保持「退出Demo清除Session」语义。
subscribeDemoSession(() => {
  if (!isDemoMode()) resetPersonalDemoState();
});
