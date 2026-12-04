"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createInitialHostState } from "./host-state";
import { listRegisteredWorkfaces, subscribeWorkfaceRegistry, type WorkfaceAdapter } from "./adapter-contract";

export interface HostContextValue {
  connection: "DISCONNECTED";
  envelope: { taskId: string | null; taskPhase: string | null; summary: string | null };
  receipt: { receiptId: string | null; state: string | null };
  adapters: WorkfaceAdapter[];
}

const HostContext = createContext<HostContextValue | null>(null);

export function MohenHostProvider({ children }: { children: ReactNode }) {
  const state = useMemo(() => createInitialHostState(), []);
  // 工作面注册在页面客户端生命周期内渐进发生；注册变化时重读注册表。
  const [adapters, setAdapters] = useState<WorkfaceAdapter[]>(() => listRegisteredWorkfaces());
  useEffect(() => {
    // 子组件注册 effect 先于本 effect 执行：订阅前先重读一次，避免错过首个注册。
    setAdapters(listRegisteredWorkfaces());
    return subscribeWorkfaceRegistry(() => setAdapters(listRegisteredWorkfaces()));
  }, []);
  const value = useMemo<HostContextValue>(() => ({ ...state, adapters }), [state, adapters]);
  return <HostContext.Provider value={value}>{children}</HostContext.Provider>;
}

export function useMohenHost(): HostContextValue {
  const value = useContext(HostContext);
  if (!value) throw new Error("MOHEN_HOST_CONTEXT_MISSING");
  return value;
}
