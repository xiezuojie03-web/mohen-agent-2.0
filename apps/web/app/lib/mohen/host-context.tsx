"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { createInitialHostState } from "./host-state";
import { listRegisteredWorkfaces, type WorkfaceAdapter } from "./adapter-contract";

export interface HostContextValue {
  connection: "DISCONNECTED";
  envelope: { taskId: string | null; taskPhase: string | null; summary: string | null };
  receipt: { receiptId: string | null; state: string | null };
  adapters: WorkfaceAdapter[];
}

const HostContext = createContext<HostContextValue | null>(null);

export function MohenHostProvider({ children }: { children: ReactNode }) {
  const value = useMemo<HostContextValue>(() => {
    const state = createInitialHostState();
    return { ...state, adapters: listRegisteredWorkfaces() };
  }, []);
  return <HostContext.Provider value={value}>{children}</HostContext.Provider>;
}

export function useMohenHost(): HostContextValue {
  const value = useContext(HostContext);
  if (!value) throw new Error("MOHEN_HOST_CONTEXT_MISSING");
  return value;
}
