// C-06 六工作面适配器契约：各工作面以适配器向唯一宿主注册能力声明。
// 注册只声明能力（全部为 false 时表示尚未接线），不产生事件、不回执。
// 真实事件接线由专业授权门 P1-02 之后的 Runtime 段完成；宿主不得据此渲染事件/回执。
export const WORKFACE_IDS = ["home", "exp", "studio", "watch", "personal", "admin"] as const;
export type WorkfaceId = (typeof WORKFACE_IDS)[number];

export interface WorkfaceAdapter {
  id: WorkfaceId;
  label: string;
  capabilities: {
    context: boolean;
    taskStatus: boolean;
    receipt: boolean;
  };
}

const registry = new Map<WorkfaceId, WorkfaceAdapter>();

function clone(adapter: WorkfaceAdapter): WorkfaceAdapter {
  return { ...adapter, capabilities: { ...adapter.capabilities } };
}

export function registerWorkfaceAdapter(adapter: WorkfaceAdapter): void {
  if (!WORKFACE_IDS.includes(adapter.id)) {
    throw new Error(`WORKFACE_UNKNOWN_ID:${String(adapter.id)}`);
  }
  if (registry.has(adapter.id)) {
    throw new Error(`WORKFACE_ALREADY_REGISTERED:${adapter.id}`);
  }
  registry.set(adapter.id, clone(adapter));
}

export function unregisterWorkfaceAdapter(id: WorkfaceId): void {
  registry.delete(id);
}

export function getWorkfaceAdapter(id: WorkfaceId): WorkfaceAdapter | undefined {
  const adapter = registry.get(id);
  return adapter ? clone(adapter) : undefined;
}

export function listRegisteredWorkfaces(): WorkfaceAdapter[] {
  return [...registry.values()].map(clone);
}
