// STC-04 Personal Demo 状态承载（回迁到统一 DemoSessionV1.personalState，B3 §11.7.1）。
// 历史：首轮为避免与 STC-03 并发写同一文件，曾以独立键 mohen:demo-personal:v1 承载个人子树；
// STC-03 的 demo-session.ts（studioState/adminState）已落盘，本文件回迁为 DemoSessionV1.personalState，
// 复用唯一 storage 键 mohen:demo-session:v1，不再使用独立键。
// 语义与 demo-session.ts 一致：仅 sessionStorage；不可用时仅内存存活；不写 localStorage/API/Storage。
import { isDemoMode, readDemoSession, updateDemoSession } from "../mohen/demo/demo-session";
import {
  createInitialPersonalDemoSnapshot,
  PERSONAL_DEMO_SCHEMA_VERSION,
  type PersonalDemoSnapshot,
} from "./demo-personal-fixtures";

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
  const session = readDemoSession();
  if (!session) return null;
  return normalize(session.personalState);
}

export function writePersonalDemoState(next: PersonalDemoSnapshot): void {
  if (!isDemoMode()) return;
  updateDemoSession((session) => ({
    ...session,
    personalState: next as unknown as Record<string, unknown>,
  }));
  for (const listener of [...listeners]) listener();
}

export function resetPersonalDemoState(): void {
  if (!isDemoMode()) return;
  updateDemoSession((session) => ({ ...session, personalState: null }));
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
