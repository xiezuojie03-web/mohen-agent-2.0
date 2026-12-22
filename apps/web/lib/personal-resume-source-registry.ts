import {
  isValidJourneyCheckpoint,
  resolveWatchResumeCheckpoint,
  type PersonalResumeItem,
  type PersonalResumeRegistry,
} from "@mohen/data-access";

// P-03 源模块 Checkpoint 适配器注册表（B3 V1.72 §11.7.11.4）。
// 职责：只登记「已由源码 + 隔离测试证明具备 Checkpoint 读取/恢复服务」的来源；
// 适配器实现 resolveCheckpoint / authorizeRecovery / buildRecoveryContext / recordRecoveryAttempt。
// 已启用来源：
//  - JOURNEY（个人旅程自身聚合：personal.journeys 行可按 Principal 重查主体与精确 Revision）；
//  - WATCH（H-04 / API-081 已验证：只保存 WATCH 正式 Checkpoint 引用，恢复时由 WATCH 来源服务
//    重核本人 + 精确 work/revision + device scope + 当前发布资格；绝不直连 public.watch_sessions）；
// EXP / STUDIO 尚未具备已验证的源服务：一律 SOURCE_NOT_READY，显示「来源暂不可恢复」，不伪造成功；
// HOME 卡片、浏览历史、浏览器 URL、猜测的 M5 task ID 都不是 Checkpoint。
// ContextEnvelope 不是权限凭证：重核 Owner/Principal/Revision 始终由 Repository 在目标端执行。

export type ResumeSourceSurface = "EXP" | "WATCH" | "STUDIO" | "JOURNEY";

export interface ResumeSourceAdapterDescriptor {
  surface: ResumeSourceSurface;
  label: string;
  enabled: boolean;
  reasonCode: string | null;
  note: string;
}

export const RESUME_SOURCE_ADAPTERS: ResumeSourceAdapterDescriptor[] = [
  {
    surface: "JOURNEY",
    label: "个人旅程",
    enabled: true,
    reasonCode: null,
    note: "个人旅程自身聚合：恢复时重查 Principal、journey 是否存在/未删除、精确 Revision（row_version）与 Checkpoint 一致。",
  },
  {
    surface: "EXP",
    label: "探索 EXP",
    enabled: false,
    reasonCode: "SOURCE_NOT_READY",
    note: "正式 Session/Checkpoint 服务尚未通过验收，暂不启用；来源暂不可恢复。",
  },
  {
    surface: "WATCH",
    label: "观看 WATCH",
    enabled: true,
    reasonCode: null,
    note: "WATCH 来源已启用：恢复前经 WATCH 正式 Checkpoint 服务重核本人、精确作品修订、设备作用域与发布资格；不直连 public.watch_sessions。",
  },
  {
    surface: "STUDIO",
    label: "创作 Studio",
    enabled: false,
    reasonCode: "SOURCE_NOT_READY",
    note: "仅在 M5 具备可授权解析的 Checkpoint/TaskReceipt 后启用；来源暂不可恢复。",
  },
];

export interface ResumeSourceAdapter {
  surface: ResumeSourceSurface;
  descriptor: ResumeSourceAdapterDescriptor;
  resolveCheckpoint(
    checkpoint: unknown,
    sourceRef?: { sourceType: string; sourceId: string; sourceRevision: string },
  ): { ok: boolean; reasonCode?: string; checkpoint?: unknown };
  authorizeRecovery(input: {
    item: PersonalResumeItem;
  }): { ok: boolean; reasonCode?: string; markInvalid?: boolean };
  buildRecoveryContext(input: {
    item: PersonalResumeItem;
    checkpoint: unknown;
    base: Record<string, unknown>;
  }): Record<string, unknown>;
  recordRecoveryAttempt(input: {
    resumeItemId: string;
    sourceSurface: string;
    status: string;
  }): Record<string, unknown> | null;
}

export interface PersonalResumeSourceVerifier {
  (input: {
    surface: string;
    checkpoint: unknown;
    sourceRef?: { sourceType: string; sourceId: string; sourceRevision: string };
  }): Promise<{ ok: boolean; reasonCode?: string; markInvalid?: boolean }>;
}

export interface PersonalResumeSourceRegistry extends PersonalResumeRegistry {
  descriptors: ResumeSourceAdapterDescriptor[];
  getAdapter(surface: string): ResumeSourceAdapter | null;
  verifySource(input: {
    surface: string;
    checkpoint: unknown;
    sourceRef?: { sourceType: string; sourceId: string; sourceRevision: string };
  }): Promise<{ ok: boolean; reasonCode?: string; markInvalid?: boolean }>;
}

function disabledAdapter(descriptor: ResumeSourceAdapterDescriptor): ResumeSourceAdapter {
  return {
    surface: descriptor.surface,
    descriptor,
    resolveCheckpoint: () => ({ ok: false, reasonCode: "SOURCE_NOT_READY" }),
    authorizeRecovery: () => ({ ok: false, reasonCode: "SOURCE_NOT_READY" }),
    buildRecoveryContext: ({ base }) => ({ ...base }),
    recordRecoveryAttempt: () => null,
  };
}

const JOURNEY_DESCRIPTOR = RESUME_SOURCE_ADAPTERS.find((item) => item.surface === "JOURNEY")!;

const JOURNEY_ADAPTER: ResumeSourceAdapter = {
  surface: "JOURNEY",
  descriptor: JOURNEY_DESCRIPTOR,
  resolveCheckpoint(checkpoint, sourceRef) {
    const shape = isValidJourneyCheckpoint("JOURNEY", checkpoint, null);
    if (!shape) return { ok: false, reasonCode: "CHECKPOINT_INVALID" };
    if (!sourceRef) return { ok: true, checkpoint: shape };
    if (sourceRef.sourceType !== "journey") return { ok: false, reasonCode: "TYPED_REF_INVALID" };
    if (sourceRef.sourceId !== shape.journeyId) return { ok: false, reasonCode: "SOURCE_REVISION_INVALID" };
    if (String(sourceRef.sourceRevision) !== String(shape.journeyRevision)) {
      return { ok: false, reasonCode: "SOURCE_REVISION_INVALID" };
    }
    return { ok: true, checkpoint: shape };
  },
  authorizeRecovery({ item }) {
    if (item.sourceSurface !== "JOURNEY") return { ok: false, reasonCode: "SOURCE_NOT_READY" };
    if (item.resumeStatus === "COMPLETED" || item.resumeStatus === "SOURCE_INVALID") {
      return { ok: false, reasonCode: "RECOVERY_BLOCKED" };
    }
    return { ok: true };
  },
  buildRecoveryContext({ base }) {
    return { ...base, adapter: "JOURNEY" };
  },
  recordRecoveryAttempt({ resumeItemId }) {
    return { adapter: "JOURNEY", resume_item_id: resumeItemId };
  },
};

const WATCH_ADAPTER: ResumeSourceAdapter = {
  surface: "WATCH",
  descriptor: RESUME_SOURCE_ADAPTERS.find((item) => item.surface === "WATCH")!,
  resolveCheckpoint(checkpoint, sourceRef) {
    return resolveWatchResumeCheckpoint(checkpoint, sourceRef ?? null);
  },
  authorizeRecovery({ item }) {
    if (item.sourceSurface !== "WATCH") return { ok: false, reasonCode: "SOURCE_NOT_READY" };
    if (item.resumeStatus === "COMPLETED" || item.resumeStatus === "SOURCE_INVALID") {
      return { ok: false, reasonCode: "RECOVERY_BLOCKED" };
    }
    return { ok: true };
  },
  buildRecoveryContext({ base }) {
    return { ...base, adapter: "WATCH" };
  },
  recordRecoveryAttempt({ resumeItemId }) {
    return { adapter: "WATCH", resume_item_id: resumeItemId };
  },
};

export function createPersonalResumeSourceRegistry(options?: {
  verifySource?: PersonalResumeSourceVerifier;
}): PersonalResumeSourceRegistry {
  const adapters = new Map<string, ResumeSourceAdapter>();
  for (const descriptor of RESUME_SOURCE_ADAPTERS) {
    adapters.set(
      descriptor.surface,
      descriptor.surface === "JOURNEY"
        ? JOURNEY_ADAPTER
        : descriptor.surface === "WATCH"
          ? WATCH_ADAPTER
          : disabledAdapter(descriptor),
    );
  }
  return {
    descriptors: RESUME_SOURCE_ADAPTERS,
    getAdapter(surface: string) {
      return adapters.get(surface) ?? null;
    },
    resolveCheckpoint(surface, checkpoint, sourceRef) {
      const adapter = adapters.get(surface);
      if (!adapter) return { ok: false, reasonCode: "SOURCE_NOT_READY" };
      if (!adapter.descriptor.enabled) return { ok: false, reasonCode: "SOURCE_NOT_READY" };
      return adapter.resolveCheckpoint(checkpoint, sourceRef);
    },
    authorizeRecovery(input) {
      const adapter = adapters.get(input.item.sourceSurface);
      if (!adapter || !adapter.descriptor.enabled) return { ok: false, reasonCode: "SOURCE_NOT_READY" };
      return adapter.authorizeRecovery({ item: input.item });
    },
    buildRecoveryContext(input) {
      const adapter = adapters.get(input.item.sourceSurface);
      if (!adapter) return { ...input.base };
      return adapter.buildRecoveryContext({
        item: input.item,
        checkpoint: input.checkpoint,
        base: input.base,
      });
    },
    recordRecoveryAttempt(input) {
      const adapter = adapters.get(input.sourceSurface);
      if (!adapter) return null;
      return adapter.recordRecoveryAttempt(input);
    },
    verifySource(input) {
      const adapter = adapters.get(input.surface);
      if (!adapter || !adapter.descriptor.enabled) return Promise.resolve({ ok: false, reasonCode: "SOURCE_NOT_READY" });
      // JOURNEY 由 Repository 在本人事务内直接重查 personal.journeys；外部来源（WATCH）必须提供源端校验器。
      if (input.surface === "JOURNEY") return Promise.resolve({ ok: true });
      if (!options?.verifySource) return Promise.resolve({ ok: false, reasonCode: "SOURCE_NOT_READY" });
      return options.verifySource(input);
    },
  };
}

export function listResumeSourceAdapters(): ResumeSourceAdapterDescriptor[] {
  return RESUME_SOURCE_ADAPTERS.map((descriptor) => ({ ...descriptor }));
}

export function isResumeSourceReady(surface: string): boolean {
  return RESUME_SOURCE_ADAPTERS.some((descriptor) => descriptor.surface === surface && descriptor.enabled);
}
