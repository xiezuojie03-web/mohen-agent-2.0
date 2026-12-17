"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMohenHost } from "../lib/mohen/host-context";
import {
  ContextSummary,
  EvidenceLabel,
  MohenHint,
  MohenMark,
  MohenPanel,
  StatusBadge,
  TaskConfirmation,
  TaskStatus,
} from "./mohen/MohenShared";
import { DEMO_DISCLAIMER, DEMO_MOHEN_SUGGESTIONS } from "../lib/mohen/demo/demo-fixtures";
import { notifySuggestionAdopted } from "../lib/mohen/adapter-contract";
import { WORKFACE_LABELS, WORKFACE_IDS, type WorkfaceId } from "../lib/mohen/types";

const SURFACE_PATHS: Record<WorkfaceId, string> = {
  home: "/",
  exp: "/explore",
  studio: "/studio",
  watch: "/watch",
  personal: "/personal",
  admin: "/admin",
};

// 全局唯一墨痕宿主（G-04/C-06，B3 §11.2 + PDW-00 §9.2 + R4屏幕基线）。
// 唯一实例挂载于根布局；当前工作面只向它提供活动上下文与适配器。
// Live（未获Runtime授权）：只呈现诚实的未接入/HOLD，不请求任何 /api/mohen/*，
// 不产生事件或Receipt，绝不显示 RUNNING/COMPLETED。
// Demo：由确定性DemoMohenAdapter驱动建议/确认/模拟任务/Receipt/结果返回与跨面交接，
// 所有产出持续标记「模拟」，不冒充真实Provider执行。

// E-04：普通用户可见的 Live 表达只给白话服务状态。
// 工程原文（LIVE_HOLD_REASON：Runtime 授权门/适配器/事件接线）保留在 host-context 供审计与适配层，
// 不作为普通面板主体呈现。
const LIVE_USER_TITLE = "墨痕暂时无法回应";
const LIVE_USER_DETAIL =
  "连接还没有接通。你可以先把想说的写在这里；当前不会发送，也不会执行任何任务。";
const LIVE_UNSENT_NOTICE = "未发送：墨痕当前无法接收请求，这段内容只留在本页面。";

export default function MohenHost() {
  const host = useMohenHost();
  const router = useRouter();
  const [input, setInput] = useState("");
  const [liveNotice, setLiveNotice] = useState<string | null>(null);
  const [handoffTarget, setHandoffTarget] = useState<WorkfaceId>("home");
  const anchorRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const { open } = host;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape" || !open) return;
      host.closePanel();
      anchorRef.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, host]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
      ) {
        host.closePanel();
      }
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [host]);

  const isDemo = host.mode === "DEMO";
  // 水合安全：宿主在客户端首帧就同步读出 DemoSession（网络隔离守卫需要），服务端读不到。
  // 因此 seal 上按模式分支的文案（title「演示」标记）只在挂载后生效，避免首帧属性不一致。
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const suggestion = isDemo && host.activeSurface
    ? DEMO_MOHEN_SUGGESTIONS.find((s) => s.surface === host.activeSurface) ?? null
    : null;
  const resultReady = host.receipt?.state === "COMPLETED";

  function submit() {
    const text = input.trim();
    if (!text) return;
    if (!isDemo) {
      // Live 未接通：保留用户输入，明确未发送/未执行，不产生任务或回执。
      setLiveNotice(LIVE_UNSENT_NOTICE);
      return;
    }
    host.submitUserInput(text);
    setInput("");
  }

  function adoptSuggestion() {
    if (!suggestion) return;
    // 建议被用户明确采纳：登记一条模拟任务；工作面（如EXP）只据此生成「待用户确认的候选」，
    // 任何舞台/焦点改变仍须用户在面内明确操作（P2-02）。
    host.submitUserInput(`请帮我：${suggestion.title}`);
    if (host.activeSurface) {
      notifySuggestionAdopted(host.activeSurface, suggestion.suggestionId);
    }
  }

  return (
    <div className={`mohen-host${host.docked ? " mohen-host--docked" : ""}`}>
      {host.hint && host.visibleState === "HINT" && (
        <MohenHint text={host.hint} onDismiss={host.dismissHint} onOpen={host.openPanel} />
      )}
      <MohenMark
        ref={anchorRef}
        expanded={open}
        visibleState={host.visibleState}
        simulated={mounted && isDemo}
        onClick={() => (open ? host.closePanel() : host.openPanel())}
      />
      {open && (
        <div ref={panelRef}>
          <MohenPanel>
            <div className="mohen-host__head">
              <div className="mohen-host__title">
                <strong>墨痕</strong>
                <small>全局智能伙伴 · 全局视野优先</small>
              </div>
              <div className="mohen-host__head-tools">
                {isDemo ? <StatusBadge state="SIMULATED" /> : <StatusBadge state={host.connection} />}
                {host.dockedCapable && (
                  <button
                    type="button"
                    className="mohen-host__mini-ctrl mohen-host__dock-toggle"
                    aria-pressed={host.docked}
                    title={host.docked ? "切换为浮动" : "切换为并列"}
                    onClick={() => host.setPresentationMode(host.docked ? "overlay" : "docked")}
                  >
                    {host.docked ? "浮动" : "并列"}
                  </button>
                )}
                <button
                  type="button"
                  className="mohen-host__mini-ctrl"
                  aria-pressed={host.muted}
                  title="静音/恢复提示"
                  onClick={host.toggleMuted}
                >
                  {host.muted ? "恢复提示" : "静音"}
                </button>
                <button
                  type="button"
                  className="mohen-host__mini-ctrl"
                  aria-pressed={host.autoHint}
                  title="开启/关闭自动轻提示"
                  onClick={host.toggleAutoHint}
                >
                  自动提示
                </button>
                <button type="button" className="mohen-host__mini-ctrl" aria-label="收起面板" onClick={host.closePanel}>
                  收起
                </button>
              </div>
            </div>

            {host.docked && (
              <div className="mohen-host__dock-size" aria-label="面板宽度调节">
                <label htmlFor="mohenDockWidth">面板宽度</label>
                <input
                  id="mohenDockWidth"
                  type="range"
                  min={320}
                  max={520}
                  step={8}
                  value={host.dockWidth}
                  onChange={(e) => host.setDockWidth(Number(e.target.value))}
                />
                <output>{host.dockWidth}px</output>
              </div>
            )}

            <div className="mohen-host__body">
              <section className="mohen-host__global-view" aria-label="全局视野">
                <small>全局视野 · 第一优先级</small>
                <p>
                  我关注的是你在墨痕中的整体探索与创作脉络。跨工作面的主题联系、长期目标、
                  已形成的认识与仍待解决的问题，构成持续理解的主线。
                </p>
              </section>

              <ContextSummary
                context={
                  host.activeContext
                    ? {
                        surface: host.activeContext.surface,
                        label: host.activeContext.label,
                        typedObjectRefs: host.activeContext.typedObjectRefs,
                        intent: host.activeContext.intent,
                      }
                    : null
                }
              />

              {!isDemo && (
                <section className="mohen-host__hold" role="status" aria-live="polite">
                  <strong>{LIVE_USER_TITLE}</strong>
                  <p className="mohen-host__hold-reason">{LIVE_USER_DETAIL}</p>
                </section>
              )}

              {isDemo && (
                <section className="mohen-host__demo" aria-label="演示协作区">
                  {host.messages.length > 0 && (
                    <div className="mohen-host__messages" aria-live="polite">
                      {host.messages.map((message) => (
                        <div key={message.id} className={`mohen-host__message mohen-host__message--${message.role}`}>
                          <span>{message.text}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {!host.receipt && suggestion && (
                    <div className="mohen-host__suggestion">
                      <small>墨痕 · 建议（演示）</small>
                      <strong>{suggestion.title}</strong>
                      <p>{suggestion.summary}</p>
                      <button type="button" className="mohen-host__ctrl mohen-host__ctrl--primary" onClick={adoptSuggestion}>
                        采纳建议
                      </button>
                    </div>
                  )}

                  {host.receipt && <TaskStatus receipt={host.receipt} simulated />}

                  {host.pendingConfirmation && (
                    <TaskConfirmation
                      proposal={host.pendingConfirmation}
                      simulated
                      onConfirm={() => host.confirmPendingAction(true)}
                      onReject={() => host.confirmPendingAction(false)}
                    />
                  )}

                  {resultReady && host.receipt && (
                    <div className="mohen-host__result">
                      <small>结果返回 · 模拟</small>
                      {host.receipt.resultRefs.length > 0 && (
                        <div className="mohen-host__result-refs">
                          {host.receipt.resultRefs.map((ref) => (
                            <EvidenceLabel key={`${ref.type}:${ref.id}`} label={`${ref.type} ${ref.id}`} simulated />
                          ))}
                        </div>
                      )}
                      {host.receipt.executionReceiptRefs.length > 0 && (
                        <p className="mohen-host__receipt-line">
                          执行回执（模拟）：{host.receipt.executionReceiptRefs.map((r) => r.receiptId).join("、")} ·
                          断点：{host.receipt.checkpointRef?.ref ?? "无"}
                        </p>
                      )}
                      <p className="mohen-host__boundary-note">
                        演示回执与结果引用均为模拟，不代表真实执行、作品修订或发布。
                      </p>
                    </div>
                  )}

                  <details className="mohen-host__handoff" aria-label="情境与上下文交接（演示）">
                    <summary>情境与上下文交接 · 演示</summary>
                    <div className="mohen-host__handoff-body">
                      {host.envelope ? (
                        <div className="mohen-host__envelope">
                          <small>
                            最近交接：{host.envelope.sourceSurface} → {host.envelope.targetSurface} · v
                            {host.envelope.contextVersion}
                          </small>
                          <p>
                            意图：{host.envelope.intent} · 目的：{host.envelope.purpose} · 对象：
                            {host.envelope.objectRefs.map((r) => r.id).join("、") || "无"}
                          </p>
                        </div>
                      ) : (
                        <p className="mohen-host__meta">尚未创建跨情境交接。</p>
                      )}
                      <div className="mohen-host__handoff-row">
                        <label htmlFor="mohenHandoffTarget">交接目标工作面</label>
                        <select
                          id="mohenHandoffTarget"
                          value={handoffTarget}
                          onChange={(e) => setHandoffTarget(e.target.value as WorkfaceId)}
                        >
                          {WORKFACE_IDS.map((id) => (
                            <option key={id} value={id}>
                              {WORKFACE_LABELS[id]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="mohen-host__handoff-actions">
                        <button type="button" className="mohen-host__ctrl" onClick={() => host.requestHandoff(handoffTarget)}>
                          生成上下文交接
                        </button>
                        {host.envelope && (
                          <button
                            type="button"
                            className="mohen-host__ctrl"
                            onClick={() => router.push(SURFACE_PATHS[host.envelope!.targetSurface])}
                          >
                            前往{WORKFACE_LABELS[host.envelope.targetSurface]}
                          </button>
                        )}
                        {host.envelope && (
                          <button type="button" className="mohen-host__ctrl" onClick={host.returnToOrigin}>
                            返回来源情境
                          </button>
                        )}
                      </div>
                      <div className="mohen-host__origin-trail">
                        <small>历史交接情境</small>
                        {host.handoffTrail.length === 0 ? (
                          <p>尚无历史交接记录。</p>
                        ) : (
                          host.handoffTrail.map((record, index) => (
                            <p key={`${record.at}-${index}`}>
                              {index + 1}. {record.envelope.sourceSurface} → {record.envelope.targetSurface}
                            </p>
                          ))
                        )}
                      </div>
                      <p className="mohen-host__boundary-note">
                        交接为本地演示结构：上下文经目标端重新核验后才有意义；不连接真实 Agent Runtime、数据库或权限服务。
                        {DEMO_DISCLAIMER}。
                      </p>
                    </div>
                  </details>
                </section>
              )}

              {/* 统一面板骨架（E-05）：Demo 与 Live 共用同一输入区。
                  Live 未接通时保留用户输入并明示「未发送/未执行」，不假装接入 Runtime。 */}
              <form
                className="mohen-host__input"
                onSubmit={(e) => {
                  e.preventDefault();
                  submit();
                }}
              >
                <input
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (liveNotice) setLiveNotice(null);
                  }}
                  placeholder={isDemo ? "对墨痕说点什么（演示对话）…" : "写下你想问墨痕的…（当前不会发送）"}
                  aria-label={isDemo ? "演示对话输入" : "墨痕输入（当前未接通）"}
                />
                <button type="submit" className="mohen-host__ctrl mohen-host__ctrl--primary" disabled={!input.trim()}>
                  {isDemo ? "发送" : "发送（未接通）"}
                </button>
              </form>
              {!isDemo && liveNotice && (
                <p className="mohen-host__meta" role="status">
                  {liveNotice}
                </p>
              )}
            </div>
          </MohenPanel>
        </div>
      )}
    </div>
  );
}
