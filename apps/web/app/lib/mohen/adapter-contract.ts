// C-06 六工作面适配器契约 V2（B3 V1.5 §13.6 / STC-01）：
// 工作面以适配器向唯一宿主提供最小情境与能力。V2 从声明式布尔值升级为行为合同：
//   getContext / getAllowedActions / getReturnAnchor / subscribeTaskState。
// 注册只声明能力与情境，不产生事件、不回执；真实事件接线由 Runtime 授权门（P1-02/E-04）
// 之后的接线完成，宿主不得据此渲染事件/回执。
import type {
  ExperienceActionType,
  ReturnAnchorV1,
  WorkfaceContext,
  WorkfaceId,
} from "./types";
import { WORKFACE_IDS } from "./types";

export type { WorkfaceId } from "./types";
export { WORKFACE_IDS } from "./types";

export interface WorkfaceAdapter {
  id: WorkfaceId;
  label: string;
  /** 当前工作面最小情境；无焦点/无内容时必须诚实返回最小结构而非编造。 */
  getContext(): WorkfaceContext | null;
  /** 当前允许的体验动作；Live 接线前为诚实空列表。 */
  getAllowedActions(): ExperienceActionType[];
  /** 合法返回锚点（仅站内安全路径）。 */
  getReturnAnchor(): ReturnAnchorV1 | null;
  /** 订阅工作面任务状态变化（Live 接线前无事件，返回可安全调用的退订）。 */
  subscribeTaskState(listener: () => void): () => void;
}

const registry = new Map<WorkfaceId, WorkfaceAdapter>();

// 本地UI同步：工作面注册变化通知宿主面板重读注册表。
// 只同步注册声明本身，不产生任何事件或回执（C-06契约不变）。
type RegistryListener = () => void;
const registryListeners = new Set<RegistryListener>();

export function subscribeWorkfaceRegistry(listener: RegistryListener): () => void {
  registryListeners.add(listener);
  return () => {
    registryListeners.delete(listener);
  };
}

function notifyRegistry(): void {
  for (const listener of [...registryListeners]) listener();
}

/** 工作面情境变化（焦点/对象/任务切换）时通知宿主重读 getContext；不产生事件或回执。 */
export function notifyWorkfaceContextChange(): void {
  notifyRegistry();
}

function clone(adapter: WorkfaceAdapter): WorkfaceAdapter {
  return { ...adapter };
}

export function registerWorkfaceAdapter(adapter: WorkfaceAdapter): void {
  if (!WORKFACE_IDS.includes(adapter.id)) {
    throw new Error(`WORKFACE_UNKNOWN_ID:${String(adapter.id)}`);
  }
  if (registry.has(adapter.id)) {
    throw new Error(`WORKFACE_ALREADY_REGISTERED:${adapter.id}`);
  }
  registry.set(adapter.id, clone(adapter));
  notifyRegistry();
}

// 工作面页面渐进接入的幂等注册：重复声明（如热更新重载模块）不抛错。
export function registerWorkfaceAdapterIfAbsent(adapter: WorkfaceAdapter): void {
  if (registry.has(adapter.id)) return;
  registerWorkfaceAdapter(adapter);
}

export function unregisterWorkfaceAdapter(id: WorkfaceId): void {
  registry.delete(id);
  notifyRegistry();
}

export function getWorkfaceAdapter(id: WorkfaceId): WorkfaceAdapter | undefined {
  const adapter = registry.get(id);
  return adapter ? clone(adapter) : undefined;
}

export function listRegisteredWorkfaces(): WorkfaceAdapter[] {
  return [...registry.values()].map(clone);
}

export function getRegisteredWorkfaceCount(): number {
  return registry.size;
}
