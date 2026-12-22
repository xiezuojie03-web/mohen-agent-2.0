// 全局墨痕 Live 任务与工作面页面的同源同步（STC06-HOST-20261222）。
// 唯一真源仍是既有 M5 研究任务 Route：这里只广播「同一个任务已创建/已结算」这一事实，
// 供当前工作面回读同一任务的状态与结果，不携带权限、不产生第二套任务或消息真源。
import type { TaskReceiptState, WorkfaceId } from "./types";

export const HOST_TASK_SYNC_EVENT = "mohen:host-task-sync";

export interface HostTaskSyncEvent {
  surface: WorkfaceId;
  taskId: string;
  projectId: string | null;
  text: string;
  state: "created" | "settled";
  receiptState?: TaskReceiptState;
}

export function publishHostTaskSync(event: HostTaskSyncEvent): void {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") return;
  try {
    window.dispatchEvent(new CustomEvent(HOST_TASK_SYNC_EVENT, { detail: event }));
  } catch {
    // 同步是工作面回读的便利通道；广播失败不影响既有任务真源。
  }
}

export function subscribeHostTaskSync(listener: (event: HostTaskSyncEvent) => void): () => void {
  if (typeof window === "undefined" || typeof window.addEventListener !== "function") return () => {};
  const handler = (raw: Event) => {
    const detail = (raw as CustomEvent<HostTaskSyncEvent>).detail;
    if (!detail || typeof detail !== "object") return;
    listener(detail);
  };
  window.addEventListener(HOST_TASK_SYNC_EVENT, handler);
  return () => window.removeEventListener(HOST_TASK_SYNC_EVENT, handler);
}
