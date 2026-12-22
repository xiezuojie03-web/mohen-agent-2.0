"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  listRegisteredWorkfaces,
  notifyWorkfaceContextChange,
  subscribeWorkfaceRegistry,
  type WorkfaceAdapter,
} from "./adapter-contract";
import { DemoMohenAdapter, demoCheckpoint, demoExecutionReceipt, demoResultRefsFor } from "./demo/DemoMohenAdapter";
import { computeMohenVisibleState, isDockedSurface, type HostPresentation } from "./host-state";
import {
  appendDemoHandoff,
  buildDemoHandoffRecord,
  enterDemoSession,
  exitDemoSession,
  readDemoSession,
  resetDemoMohen,
  subscribeDemoSession,
  type DemoSessionV1,
} from "./demo/demo-session";
import { installDemoNetworkGuard, uninstallDemoNetworkGuard } from "./demo/demo-network-guard";
import { DEMO_MOHEN_SUGGESTIONS, DEMO_TYPED_REFS } from "./demo/demo-fixtures";
import { isLiveUuid } from "./live-task";
import {
  defaultAccountPreferences,
  parseAccountPreferencesPayload,
  resolveEffectivePreferences,
  type AccountPreferences,
  type EffectivePreferences,
  type PreferenceOverride,
} from "./preferences";
import {
  getLiveHostTaskStore,
  type LiveTaskPhase,
  type LiveTaskSnapshot,
} from "./live-task-store";
import type {
  AgentMessage,
  ContextEnvelopeV1,
  DemoActorRole,
  DemoHandoffRecord,
  MohenConnection,
  MohenVisibleState,
  Proposal,
  TaskReceipt,
  TypedRefV1,
  WorkfaceContext,
  WorkfaceId,
} from "./types";

// §11.2 + §13.6.1（STC06-HOST-20261222）：Live 分支已接入既有 M5 研究任务
// （POST /api/studio/research-tasks 与其 status/events 既有 Route），不另建任务/回执真源。
// 任何真实委托必须经用户明确确认才发送；未确认/拒绝/失败不产生任务；租户/身份/权限
// 始终由服务端重新派生，宿主不持有或推导 Principal/Owner/角色/资格。

const SURFACE_FROM_PATH: Array<[string, WorkfaceId]> = [
  ["/explore", "exp"],
  ["/studio", "studio"],
  ["/watch", "watch"],
  ["/personal", "personal"],
  ["/admin", "admin"],
];

// 服务端渲染时无 layout effect；客户端用 layout effect 保证守卫先于任何
// 子组件 effect 安装（子组件首挂载的 fetch 也被拦截，不留竞态窗口）。
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function surfaceFromPathname(pathname: string): WorkfaceId | null {
  for (const [prefix, surface] of SURFACE_FROM_PATH) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return surface;
  }
  if (pathname === "/" || pathname === "/demo") return "home";
  return null;
}

/** 从Demo任务快照投影用户可理解的任务回执（真源仍是DemoSession快照）。 */
function receiptFromSnapshot(
  snapshot: NonNullable<ReturnType<DemoMohenAdapter["snapshot"]>>
): TaskReceipt {
  const completed = snapshot.state === "COMPLETED";
  return {
    schemaVersion: 1,
    taskId: snapshot.taskId,
    surface: snapshot.surface,
    state: snapshot.state,
    title: snapshot.title,
    progress: snapshot.proposal
      ? `等待确认：${snapshot.proposal.title}`
      : snapshot.state === "RUNNING"
        ? "模拟执行中"
        : completed
          ? "模拟任务已完成；结果引用与模拟执行回执如下。"
          : snapshot.state === "CANCELLED"
            ? "任务已由用户拒绝并取消（模拟）。"
            : undefined,
    nextAllowedActions:
      snapshot.state === "AWAITING_USER_CONFIRMATION"
        ? ["confirm", "reject"]
        : completed
          ? ["open_result", "return_anchor"]
          : [],
    executionReceiptRefs: completed ? [demoExecutionReceipt(snapshot.taskId)] : [],
    checkpointRef: completed ? demoCheckpoint(snapshot.taskId) : null,
    resultRefs: completed ? demoResultRefsFor(snapshot.surface) : [],
    simulated: true,
    createdAt: snapshot.createdAt,
    updatedAt: snapshot.updatedAt,
  };
}

const IDLE_LIVE_SNAPSHOT: LiveTaskSnapshot = {
  phase: "idle",
  pendingProposal: null,
  receipt: null,
  messages: [],
  taskId: null,
  error: null,
  lastReadAt: null,
};

export interface HostContextValue {
  mode: "LIVE" | "DEMO";
  connection: MohenConnection;
  visibleState: MohenVisibleState;
  holdReason: string | null;
  lastError: string | null;
  adapters: WorkfaceAdapter[];
  registeredCount: number;
  activeSurface: WorkfaceId | null;
  activeContext: WorkfaceContext | null;
  // 面板/提示
  open: boolean;
  muted: boolean;
  autoHint: boolean;
  hint: string | null;
  // MOH-005/PD-03：账号级偏好真源（/api/personal/preferences）；muted/autoHint 是叠加当前工作面临时覆盖后的生效值。
  accountPreferences: AccountPreferences;
  accountPreferenceState: "LOADING" | "READY" | "DEFAULT_ONLY" | "DEMO";
  preferenceOverride: PreferenceOverride | null;
  preferenceScope: EffectivePreferences["scope"];
  reloadAccountPreferences: () => void;
  openPanel: () => void;
  closePanel: () => void;
  toggleMuted: () => void;
  toggleAutoHint: () => void;
  dismissHint: () => void;
  // 并列协作布局（A）
  presentation: HostPresentation;
  docked: boolean;
  dockedCapable: boolean;
  dockWidth: number;
  setPresentationMode: (mode: HostPresentation) => void;
  setDockWidth: (width: number) => void;
  // 任务与交接（Demo由确定性Mock适配器驱动；Live复用既有M5研究任务Route）
  messages: AgentMessage[];
  receipt: TaskReceipt | null;
  envelope: ContextEnvelopeV1 | null;
  handoffTrail: DemoHandoffRecord[];
  pendingConfirmation: Proposal | null;
  livePhase: LiveTaskPhase;
  submitUserInput: (text: string) => boolean;
  confirmPendingAction: (accept: boolean) => void;
  requestHandoff: (targetSurface: WorkfaceId) => void;
  returnToOrigin: () => void;
  // DemoSession
  demoActor: DemoActorRole | null;
  enterDemo: (actor: DemoActorRole) => void;
  exitDemo: () => void;
  resetDemo: () => void;
}

const HostContext = createContext<HostContextValue | null>(null);

export function MohenHostProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // DemoSession 是模式真源：存在即 DEMO（§12.2 全平台统一切换）。
  // 首帧即同步读取：Demo 网络隔离守卫必须在首个 layout effect 就安装，早于任何子组件取数；
  // 由此产生的「服务端 LIVE / 客户端 DEMO」差异只允许体现在按 mode 分支的标记层
  // （见 DemoModeBanner、MohenHost seal 的 mounted 门控），不得新增同步读取模式的首帧标记。
  const [session, setSession] = useState<DemoSessionV1 | null>(() => readDemoSession());
  const [registryVersion, setRegistryVersion] = useState(0);
  const [open, setOpen] = useState(false);
  // MOH-005/PD-03：账号级偏好来自唯一真源（/api/personal/preferences）；局部切换只形成当前工作面临时覆盖。
  const [accountPreferences, setAccountPreferences] = useState<AccountPreferences>(() => defaultAccountPreferences());
  const [accountPreferenceState, setAccountPreferenceState] =
    useState<HostContextValue["accountPreferenceState"]>("LOADING");
  const [preferenceOverride, setPreferenceOverride] = useState<PreferenceOverride | null>(null);
  const [preferenceReloadToken, setPreferenceReloadToken] = useState(0);
  const [hint, setHint] = useState<string | null>(null);
  const dismissedHintSurfaceRef = useRef<WorkfaceId | null>(null);
  const [taskSnapshot, setTaskSnapshot] = useState<ReturnType<DemoMohenAdapter["snapshot"]>>(null);
  const adapterRef = useRef<DemoMohenAdapter | null>(null);
  // 并列协作布局状态（A）。D-03 裁决：默认宽 400px（R4 初始值），可调 320—520px。
  const [presentation, setPresentation] = useState<HostPresentation>("overlay");
  const [dockWidth, setDockWidthState] = useState(400);
  const [isWide, setIsWide] = useState<boolean>(() => typeof window === "undefined" || window.innerWidth >= 1100);
  const userPresentationRef = useRef(false);

  const mode: "LIVE" | "DEMO" = session ? "DEMO" : "LIVE";
  const activeSurface = surfaceFromPathname(pathname);
  const dockedCapable = isDockedSurface(activeSurface);
  // 真正进入并列协作：仅在并列工作面 + 宽视口 + 面板展开时生效。
  const docked = open && presentation === "docked" && dockedCapable && isWide;

  // Live 任务运行态（唯一实例，跨工作面保留同一任务的一份有效订阅）。
  const liveStore = useMemo(() => getLiveHostTaskStore(), []);
  const [liveSnapshot, setLiveSnapshot] = useState<LiveTaskSnapshot>(() => {
    try {
      return liveStore.getSnapshot();
    } catch {
      return IDLE_LIVE_SNAPSHOT;
    }
  });
  useEffect(() => {
    setLiveSnapshot(liveStore.getSnapshot());
    return liveStore.subscribe(() => setLiveSnapshot(liveStore.getSnapshot()));
  }, [liveStore]);

  // 注册表订阅 + 首次重读（子组件注册 effect 先于本 effect 执行）。
  const [adapters, setAdapters] = useState<WorkfaceAdapter[]>(() => listRegisteredWorkfaces());
  useEffect(() => {
    setAdapters(listRegisteredWorkfaces());
    return subscribeWorkfaceRegistry(() => {
      setRegistryVersion((v) => v + 1);
      setAdapters(listRegisteredWorkfaces());
    });
  }, []);

  // Demo会话订阅（跨页面导航/刷新恢复）。
  useEffect(() => {
    setSession(readDemoSession());
    return subscribeDemoSession(() => setSession(readDemoSession()));
  }, []);

  // 模式守卫：进入DEMO安装网络隔离；退出/卸载恢复。
  // 用 layout effect 安装：父级 layout effect 先于子组件任何 passive effect 执行，
  // 因此子组件（导航等）首挂载时的 /api/** fetch 也会被拦截。
  useIsomorphicLayoutEffect(() => {
    if (mode === "DEMO") installDemoNetworkGuard();
    return () => {
      uninstallDemoNetworkGuard();
    };
  }, [mode]);

  // 进入 Demo 时清除 Live 私有投影（不把真实任务回执带入演示态）。
  useEffect(() => {
    if (mode === "DEMO") liveStore.clear();
  }, [mode, liveStore]);

  // Demo适配器生命周期：进入时创建并恢复快照；退出时销毁。
  useEffect(() => {
    if (mode === "DEMO") {
      if (!adapterRef.current) adapterRef.current = new DemoMohenAdapter();
      const adapter = adapterRef.current;
      setTaskSnapshot(adapter.restore());
      return adapter.subscribe(() => setTaskSnapshot(adapter.snapshot()));
    }
    if (adapterRef.current) {
      adapterRef.current.dispose();
      adapterRef.current = null;
    }
    setTaskSnapshot(null);
  }, [mode]);

  // 视口宽度跟踪（并列协作需要 ≥1100px 桌面视口）。
  useEffect(() => {
    function onResize() {
      setIsWide(window.innerWidth >= 1100);
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // 窄视口自动从并列降级为浮层（不挤压工作舞台）。
  useEffect(() => {
    if (!isWide && presentation === "docked") setPresentation("overlay");
  }, [isWide, presentation]);

  // 并列状态同步到 body 与 CSS 变量：工作舞台收缩让位（A）。
  useEffect(() => {
    if (docked) {
      document.body.dataset.mohenDocked = "true";
      document.documentElement.style.setProperty("--mohen-dock-width", `${dockWidth}px`);
    } else {
      delete document.body.dataset.mohenDocked;
    }
  }, [docked, dockWidth]);

  const activeAdapter = activeSurface ? adapters.find((a) => a.id === activeSurface) ?? null : null;
  const activeContext = useMemo<WorkfaceContext | null>(() => {
    if (!activeSurface) return null;
    if (!activeAdapter) return null;
    try {
      return activeAdapter.getContext() ?? null;
    } catch {
      return null;
    }
    // registryVersion 触发情境重读（工作面通知情境变化）。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeAdapter, activeSurface, registryVersion]);

  // 切面时只保留当前工作面的一份任务订阅；卸载/切换即退订（不产生事件或回执）。
  useEffect(() => {
    if (!activeAdapter || typeof activeAdapter.subscribeTaskState !== "function") return;
    const unsubscribe = activeAdapter.subscribeTaskState(() => {
      // 订阅变化统一转为上下文重读；真实任务/事件真源仍在既有 Route。
      notifyWorkfaceContextChange();
    });
    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [activeAdapter]);

  // 工作面提供真实任务引用时（如重开 Studio 的历史任务），在尚无跟踪任务时接管读取。
  const contextTaskRefId = useMemo(() => {
    const ref = activeContext?.taskRef;
    if (!ref) return null;
    if (ref.dataMode !== "LIVE" || ref.type !== "research_task") return null;
    return isLiveUuid(ref.id) ? ref.id : null;
  }, [activeContext]);
  useEffect(() => {
    if (mode !== "LIVE" || !contextTaskRefId) return;
    liveStore.adoptTask(contextTaskRefId, activeSurface ?? undefined);
  }, [mode, contextTaskRefId, activeSurface, liveStore]);

  // 断线重连/回到页面前台：重读既有 Route（受 Owner 保护的 status/events），不新建任务。
  useEffect(() => {
    if (mode !== "LIVE" || typeof window === "undefined") return;
    const refreshActive = () => {
      if (liveStore.getSnapshot().taskId) void liveStore.refresh();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") refreshActive();
    };
    window.addEventListener("online", refreshActive);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("online", refreshActive);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [mode, liveStore]);

  const isDemoMode = mode === "DEMO";

  // MOH-005/PD-03：账号级偏好只能来自本人在 Personal 控制区的显式保存；Host 只读取消费，不写偏好。
  useEffect(() => {
    if (isDemoMode) {
      setPreferenceOverride(null);
      setAccountPreferenceState("DEMO");
      return;
    }
    let cancelled = false;
    setAccountPreferenceState("LOADING");
    (async () => {
      try {
        const res = await fetch("/api/personal/preferences", { cache: "no-store", credentials: "same-origin" });
        if (!res.ok) throw new Error("PREFERENCES_HTTP_ERROR");
        const body = await res.json().catch(() => null);
        const parsed = parseAccountPreferencesPayload(body);
        if (!parsed) throw new Error("PREFERENCES_SHAPE_INVALID");
        if (!cancelled) {
          setAccountPreferences(parsed);
          setAccountPreferenceState("READY");
        }
      } catch {
        // 读取失败不伪装为已保存：回退既有产品默认配置并如实标记 DEFAULT_ONLY。
        if (!cancelled) {
          setAccountPreferences(defaultAccountPreferences());
          setAccountPreferenceState("DEFAULT_ONLY");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isDemoMode, preferenceReloadToken]);

  // 本人在 Personal 控制区显式保存/恢复账号级偏好后，Host 重新读取唯一真源（只消费，不写）。
  useEffect(() => {
    if (isDemoMode || typeof window === "undefined") return;
    const onPreferencesChanged = () => setPreferenceReloadToken((value) => value + 1);
    window.addEventListener("mohen:account-preferences-changed", onPreferencesChanged);
    return () => window.removeEventListener("mohen:account-preferences-changed", onPreferencesChanged);
  }, [isDemoMode]);

  // 离开工作面后临时覆盖失效，恢复账号级设置（不把临时值伪装成新的账号默认）。
  useEffect(() => {
    setPreferenceOverride(null);
  }, [activeSurface]);

  const effectivePreferences = useMemo<EffectivePreferences>(
    () => resolveEffectivePreferences(accountPreferences, preferenceOverride, activeSurface),
    [accountPreferences, preferenceOverride, activeSurface]
  );
  const muted = effectivePreferences.audioMuted;
  const autoHint = effectivePreferences.proactiveHintsEnabled;
  const reloadAccountPreferences = useCallback(() => setPreferenceReloadToken((value) => value + 1), []);

  // 条件轻提示（DEMO）：切换工作面且无任务时给出该工作面建议；用户忽略后不再提示该面。
  useEffect(() => {
    if (!isDemoMode || !activeSurface || taskSnapshot) {
      return;
    }
    if (dismissedHintSurfaceRef.current === activeSurface) return;
    const suggestion = DEMO_MOHEN_SUGGESTIONS.find((s) => s.surface === activeSurface);
    setHint(suggestion ? `${suggestion.title}：${suggestion.summary}` : null);
  }, [isDemoMode, activeSurface, taskSnapshot, registryVersion]);

  const messages = useMemo<AgentMessage[]>(
    () => (isDemoMode ? taskSnapshot?.messages ?? [] : liveSnapshot.messages),
    [isDemoMode, taskSnapshot, liveSnapshot.messages],
  );
  const receipt = useMemo<TaskReceipt | null>(
    () => (isDemoMode ? (taskSnapshot ? receiptFromSnapshot(taskSnapshot) : null) : liveSnapshot.receipt),
    [isDemoMode, taskSnapshot, liveSnapshot.receipt],
  );

  // 可见状态（§11.2 十态 + 诚实连接态）：open 优先；有真实回执时按回执状态派生。
  const visibleState = useMemo<MohenVisibleState>(
    () =>
      computeMohenVisibleState({
        mode,
        open,
        presentation: docked ? "docked" : "overlay",
        taskState: receipt?.state ?? null,
        muted,
        autoHint,
        hint,
      }),
    [mode, open, docked, receipt, muted, autoHint, hint]
  );

  // Live 分支已接入既有 M5 研究任务 Route；Demo 仍使用确定性演示适配器。
  const connection: MohenConnection = isDemoMode ? "DEMO_ADAPTER" : "LIVE_TASK";
  const holdReason: string | null = null;

  const pendingConfirmation = useMemo<Proposal | null>(
    () =>
      isDemoMode
        ? taskSnapshot?.state === "AWAITING_USER_CONFIRMATION"
          ? taskSnapshot.proposal
          : null
        : liveSnapshot.pendingProposal,
    [isDemoMode, taskSnapshot, liveSnapshot.pendingProposal],
  );
  const handoffTrail = useMemo<DemoHandoffRecord[]>(() => session?.handoffTrail ?? [], [session]);
  const envelope = useMemo<ContextEnvelopeV1 | null>(
    () => (handoffTrail.length > 0 ? handoffTrail[handoffTrail.length - 1].envelope : null),
    [handoffTrail]
  );

  const openPanel = useCallback(() => {
    setOpen(true);
    // 首次打开并列工作面且处于宽视口时默认进入并列协作（A）；用户手动切换后尊重其选择。
    if (
      !userPresentationRef.current &&
      dockedCapable &&
      typeof window !== "undefined" &&
      window.innerWidth >= 1100
    ) {
      setPresentation("docked");
    }
  }, [dockedCapable]);
  const closePanel = useCallback(() => setOpen(false), []);
  const setPresentationMode = useCallback((mode: HostPresentation) => {
    userPresentationRef.current = true;
    if (mode === "docked" && typeof window !== "undefined" && window.innerWidth < 1100) {
      // 窄视口不允许并列：保持浮层（诚实降级）。
      setPresentation("overlay");
      return;
    }
    setPresentation(mode);
  }, []);
  const setDockWidth = useCallback((width: number) => {
    setDockWidthState(Math.min(520, Math.max(320, width)));
  }, []);
  // MOH-005：Host 面板上的静音/自动提示只形成当前工作面临时覆盖，不回写账号级偏好；
  // 关闭主动提示不阻断用户主动发起的对话/任务（submitUserInput 不受 autoHint/audioMuted 影响）。
  const toggleMuted = useCallback(() => {
    setPreferenceOverride((previous) => {
      const base = previous && previous.surface === activeSurface ? previous : { surface: activeSurface };
      const current = typeof base.audioMuted === "boolean" ? base.audioMuted : accountPreferences.audioMuted;
      return { ...base, audioMuted: !current };
    });
  }, [activeSurface, accountPreferences.audioMuted]);
  const toggleAutoHint = useCallback(() => {
    setPreferenceOverride((previous) => {
      const base = previous && previous.surface === activeSurface ? previous : { surface: activeSurface };
      const current = typeof base.proactiveHintsEnabled === "boolean"
        ? base.proactiveHintsEnabled
        : accountPreferences.proactiveHintsEnabled;
      return { ...base, proactiveHintsEnabled: !current };
    });
  }, [activeSurface, accountPreferences.proactiveHintsEnabled]);
  const dismissHint = useCallback(() => {
    setHint(null);
    if (activeSurface) dismissedHintSurfaceRef.current = activeSurface;
  }, [activeSurface]);

  const submitUserInput = useCallback(
    (text: string): boolean => {
      const trimmed = text.trim();
      if (!trimmed) return false;
      setHint(null);
      if (isDemoMode) {
        if (!adapterRef.current) return false;
        adapterRef.current.createTask({
          surface: activeSurface ?? "home",
          userInput: trimmed,
          intent: "user_requested",
          purpose: "demo_experience",
          scope: ["demo:simulated"],
        });
        return true;
      }
      // Live：先生成待确认委托，未经用户确认不发送任何请求。
      const result = liveStore.previewSubmission({
        text: trimmed,
        context: activeContext,
        surface: activeSurface,
      });
      return result.ok;
    },
    [isDemoMode, activeSurface, activeContext, liveStore]
  );

  const confirmPendingAction = useCallback(
    (accept: boolean) => {
      if (isDemoMode) {
        if (!adapterRef.current) return;
        adapterRef.current.confirmAction(accept);
        return;
      }
      void liveStore.confirmPending(accept);
    },
    [isDemoMode, liveStore]
  );

  const requestHandoff = useCallback(
    (targetSurface: WorkfaceId) => {
      if (!isDemoMode) return;
      const now = readDemoSession();
      const sourceSurface = activeSurface ?? "home";
      const anchor = activeContext?.returnAnchor ?? { surface: sourceSurface, path: "/" };
      const actorRef: TypedRefV1 = { dataMode: "DEMO", type: "demo_actor", id: now?.actor ?? "demo:reader" };
      const envelopeV1: ContextEnvelopeV1 = {
        schemaVersion: 1,
        envelopeId: `demo:envelope/${Date.now().toString(36)}`,
        correlationId: `demo:correlation/${Date.now().toString(36)}`,
        sourceSurface,
        targetSurface,
        actorRef,
        sessionRef: DEMO_TYPED_REFS.explorationSession,
        intent: taskSnapshot?.intent ?? "continue_experience",
        purpose: "demo_handoff",
        scope: ["demo:simulated"],
        objectRefs: activeContext?.typedObjectRefs ?? [],
        sourceRefs: [],
        evidenceRefs: [],
        returnAnchor: anchor,
        contextVersion: (now?.handoffTrail.length ?? 0) + 1,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        invalidatedAt: null,
      };
      appendDemoHandoff(buildDemoHandoffRecord(envelopeV1));
    },
    [isDemoMode, activeSurface, activeContext, taskSnapshot]
  );

  const returnToOrigin = useCallback(() => {
    const anchor = envelope?.returnAnchor;
    if (!anchor || !anchor.path) return;
    if (typeof anchor.path === "string" && anchor.path.startsWith("/")) {
      router.push(anchor.path);
    }
  }, [envelope, router]);

  const enterDemo = useCallback((actor: DemoActorRole) => {
    enterDemoSession(actor);
    dismissedHintSurfaceRef.current = null;
    setSession(readDemoSession());
  }, []);

  const exitDemo = useCallback(() => {
    adapterRef.current?.dispose();
    adapterRef.current = null;
    exitDemoSession();
    setSession(null);
    setTaskSnapshot(null);
    setOpen(false);
    setHint(null);
    router.refresh();
  }, [router]);

  const resetDemo = useCallback(() => {
    resetDemoMohen();
    adapterRef.current?.reset();
    setTaskSnapshot(null);
    dismissedHintSurfaceRef.current = null;
  }, []);

  const value = useMemo<HostContextValue>(
    () => ({
      mode,
      connection,
      visibleState,
      holdReason,
      lastError: isDemoMode ? null : liveSnapshot.error,
      adapters,
      registeredCount: adapters.length,
      activeSurface,
      activeContext,
      open,
      muted,
      autoHint,
      hint,
      accountPreferences,
      accountPreferenceState,
      preferenceOverride,
      preferenceScope: effectivePreferences.scope,
      reloadAccountPreferences,
      openPanel,
      closePanel,
      toggleMuted,
      toggleAutoHint,
      dismissHint,
      presentation,
      docked,
      dockedCapable,
      dockWidth,
      setPresentationMode,
      setDockWidth,
      messages,
      receipt,
      envelope,
      handoffTrail,
      pendingConfirmation,
      livePhase: isDemoMode ? "idle" : liveSnapshot.phase,
      submitUserInput,
      confirmPendingAction,
      requestHandoff,
      returnToOrigin,
      demoActor: session?.actor ?? null,
      enterDemo,
      exitDemo,
      resetDemo,
    }),
    [
      mode, connection, visibleState, holdReason, isDemoMode, liveSnapshot.error, liveSnapshot.phase,
      adapters, activeSurface, activeContext, open, muted, autoHint, hint,
      accountPreferences, accountPreferenceState, preferenceOverride, effectivePreferences.scope, reloadAccountPreferences,
      openPanel, closePanel,
      toggleMuted, toggleAutoHint, dismissHint, presentation, docked, dockedCapable, dockWidth,
      setPresentationMode, setDockWidth, messages, receipt, envelope, handoffTrail,
      pendingConfirmation, submitUserInput, confirmPendingAction, requestHandoff, returnToOrigin,
      session, enterDemo, exitDemo, resetDemo,
    ]
  );

  return <HostContext.Provider value={value}>{children}</HostContext.Provider>;
}

export function useMohenHost(): HostContextValue {
  const value = useContext(HostContext);
  if (!value) throw new Error("MOHEN_HOST_CONTEXT_MISSING");
  return value;
}
