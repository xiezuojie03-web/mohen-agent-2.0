// STC-05 WATCH Demo Repository（B3 §11.8.3/§11.8.5）：
// 只读/写统一 DemoSessionV1.watchState（sessionStorage 单键 mohen:demo-session:v1）。
// 不调用 /api/**、Supabase、Storage、LLM/Provider；所有操作只产生 Demo 副作用，不写真实业务。
import { isDemoMode, readDemoSession, updateDemoSession } from "../mohen/demo/demo-session";
import {
  createInitialWatchDemoSnapshot,
  WATCH_DEMO_SCHEMA_VERSION,
  type WatchDemoSnapshot,
} from "./watch-demo-fixtures";

function normalize(value: unknown): WatchDemoSnapshot {
  const fallback = createInitialWatchDemoSnapshot();
  if (typeof value !== "object" || value === null) return fallback;
  const v = value as Record<string, unknown>;
  return {
    schemaVersion: WATCH_DEMO_SCHEMA_VERSION,
    openWorkId: typeof v.openWorkId === "string" ? v.openWorkId : null,
    openRevision: typeof v.openRevision === "string" ? v.openRevision : null,
    chapter: typeof v.chapter === "number" && Number.isFinite(v.chapter) && v.chapter >= 0 ? v.chapter : 0,
    filter: typeof v.filter === "string" ? v.filter : null,
    returnAnchor: typeof v.returnAnchor === "string" ? v.returnAnchor : null,
  };
}

/** 读取 WATCH Demo 子树；非 Demo 模式（统一 DemoSession 不存在）一律返回 null。 */
export function readWatchDemoState(): WatchDemoSnapshot | null {
  if (!isDemoMode()) return null;
  const session = readDemoSession();
  if (!session) return null;
  return normalize(session.watchState);
}

function mutateWatch(mutator: (s: WatchDemoSnapshot) => WatchDemoSnapshot): WatchDemoSnapshot | null {
  if (!isDemoMode()) return null;
  const result = updateDemoSession((session) => ({
    ...session,
    watchState: mutator(normalize(session.watchState)) as unknown as Record<string, unknown>,
  }));
  return result ? normalize(result.watchState) : null;
}

export const watchDemoRepository = {
  /** 打开一个 Demo 作品（重置到第一章）。 */
  openWork(workId: string, revision: string) {
    return mutateWatch((s) => ({ ...s, openWorkId: workId, openRevision: revision, chapter: 0 }));
  },
  /** 切换章节。 */
  setChapter(chapter: number) {
    return mutateWatch((s) => ({ ...s, chapter }));
  },
  /** 设置主题筛选；null 表示全部。 */
  setFilter(filter: string | null) {
    return mutateWatch((s) => ({ ...s, filter }));
  },
  /** 返回策展作品世界（关闭当前作品）。 */
  closeWork() {
    return mutateWatch((s) => ({ ...s, openWorkId: null, openRevision: null, chapter: 0 }));
  },
  /** 重置 WATCH Demo 子树（随「退出演示」一并清理）。 */
  reset() {
    return mutateWatch(() => createInitialWatchDemoSnapshot());
  },
};
