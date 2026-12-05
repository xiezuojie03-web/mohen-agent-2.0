"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  listRegisteredWorkfaces,
  subscribeWorkfaceRegistry,
  type WorkfaceAdapter,
} from "./adapter-contract";
import { DemoMohenAdapter, demoCheckpoint, demoExecutionReceipt, demoResultRefsFor, visibleStateForReceipt } from "./demo/DemoMohenAdapter";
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

// §11.2 诚实态：Live 接线（P1-02/E-04）授权前，宿主只显示未接入/HOLD，
// 不产生任何任务、事件或回执，绝不显示 RUNNING 或 COMPLETED。
export const LIVE_HOLD_REASON =
  "真实 Agent Runtime 事件接线尚未获得专业授权（P1-02/E-04）。当前只展示未接入状态，不产生任务、事件或回执。";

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
  openPanel: () => void;
  closePanel: () => void;
  toggleMuted: () => void;
  toggleAutoHint: () => void;
  dismissHint: () => void;
  // 任务与交接（Demo由确定性Mock适配器驱动；Live恒为null）
  messages: AgentMessage[];
  receipt: TaskReceipt | null;
  envelope: ContextEnvelopeV1 | null;
  handoffTrail: DemoHandoffRecord[];
  pendingConfirmation: Proposal | null;
  submitUserInput: (text: string) => void;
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
  const [session, setSession] = useState<DemoSessionV1 | null>(() => readDemoSession());
  const [registryVersion, setRegistryVersion] = useState(0);
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [autoHint, setAutoHint] = useState(true);
  const [hint, setHint] = useState<string | null>(null);
  const dismissedHintSurfaceRef = useRef<WorkfaceId | null>(null);
  const [taskSnapshot, setTaskSnapshot] = useState<ReturnType<DemoMohenAdapter["snapshot"]>>(null);
  const adapterRef = useRef<DemoMohenAdapter | null>(null);

  const mode: "LIVE" | "DEMO" = session ? "DEMO" : "LIVE";
  const activeSurface = surfaceFromPathname(pathname);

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

  // 条件轻提示（DEMO）：切换工作面且无任务时给出该工作面建议；用户忽略后不再提示该面。
  useEffect(() => {
    if (mode !== "DEMO" || !activeSurface || taskSnapshot) {
      return;
    }
    if (dismissedHintSurfaceRef.current === activeSurface) return;
    const suggestion = DEMO_MOHEN_SUGGESTIONS.find((s) => s.surface === activeSurface);
    setHint(suggestion ? `${suggestion.title}：${suggestion.summary}` : null);
  }, [mode, activeSurface, taskSnapshot, registryVersion]);

  // 可见状态（§11.2 十态 + 诚实连接态）。
  const visibleState = useMemo<MohenVisibleState>(() => {
    if (mode === "LIVE") return "QUIET";
    if (open) return "OPEN";
    if (taskSnapshot) return visibleStateForReceipt(taskSnapshot.state);
    if (!muted && autoHint && hint) return "HINT";
    return "QUIET";
  }, [mode, open, taskSnapshot, muted, autoHint, hint]);

  const connection: MohenConnection = mode === "DEMO" ? "DEMO_ADAPTER" : "NOT_CONNECTED";
  const holdReason = mode === "LIVE" ? LIVE_HOLD_REASON : null;

  const messages = useMemo<AgentMessage[]>(() => taskSnapshot?.messages ?? [], [taskSnapshot]);
  const receipt = useMemo<TaskReceipt | null>(() => (taskSnapshot ? receiptFromSnapshot(taskSnapshot) : null), [taskSnapshot]);
  const pendingConfirmation = useMemo<Proposal | null>(
    () => (taskSnapshot?.state === "AWAITING_USER_CONFIRMATION" ? taskSnapshot.proposal : null),
    [taskSnapshot]
  );
  const handoffTrail = useMemo<DemoHandoffRecord[]>(() => session?.handoffTrail ?? [], [session]);
  const envelope = useMemo<ContextEnvelopeV1 | null>(
    () => (handoffTrail.length > 0 ? handoffTrail[handoffTrail.length - 1].envelope : null),
    [handoffTrail]
  );

  const openPanel = useCallback(() => setOpen(true), []);
  const closePanel = useCallback(() => setOpen(false), []);
  const toggleMuted = useCallback(() => setMuted((v) => !v), []);
  const toggleAutoHint = useCallback(() => setAutoHint((v) => !v), []);
  const dismissHint = useCallback(() => {
    setHint(null);
    if (activeSurface) dismissedHintSurfaceRef.current = activeSurface;
  }, [activeSurface]);

  const submitUserInput = useCallback(
    (text: string) => {
      if (mode !== "DEMO" || !adapterRef.current) return;
      const trimmed = text.trim();
      if (!trimmed) return;
      setHint(null);
      adapterRef.current.createTask({
        surface: activeSurface ?? "home",
        userInput: trimmed,
        intent: "user_requested",
        purpose: "demo_experience",
        scope: ["demo:simulated"],
      });
    },
    [mode, activeSurface]
  );

  const confirmPendingAction = useCallback(
    (accept: boolean) => {
      if (mode !== "DEMO" || !adapterRef.current) return;
      adapterRef.current.confirmAction(accept);
    },
    [mode]
  );

  const requestHandoff = useCallback(
    (targetSurface: WorkfaceId) => {
      if (mode !== "DEMO") return;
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
    [mode, activeSurface, activeContext, taskSnapshot]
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
      lastError: null,
      adapters,
      registeredCount: adapters.length,
      activeSurface,
      activeContext,
      open,
      muted,
      autoHint,
      hint,
      openPanel,
      closePanel,
      toggleMuted,
      toggleAutoHint,
      dismissHint,
      messages,
      receipt,
      envelope,
      handoffTrail,
      pendingConfirmation,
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
      mode, connection, visibleState, holdReason, adapters, activeSurface, activeContext,
      open, muted, autoHint, hint, openPanel, closePanel, toggleMuted, toggleAutoHint, dismissHint,
      messages, receipt, envelope, handoffTrail, pendingConfirmation, submitUserInput,
      confirmPendingAction, requestHandoff, returnToOrigin, session, enterDemo, exitDemo, resetDemo,
    ]
  );

  return <HostContext.Provider value={value}>{children}</HostContext.Provider>;
}

export function useMohenHost(): HostContextValue {
  const value = useContext(HostContext);
  if (!value) throw new Error("MOHEN_HOST_CONTEXT_MISSING");
  return value;
}
