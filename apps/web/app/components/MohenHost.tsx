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
import { visibleStateForReceipt } from "../lib/mohen/demo/DemoMohenAdapter";
import { WORKFACE_LABELS, WORKFACE_IDS, type WorkfaceId } from "../lib/mohen/types";

const SURFACE_PATHS: Record<WorkfaceId, string> = {
  home: "/",
  exp: "/explore",
  studio: "/studio",
  watch: "/watch",
  personal: "/personal",
  admin: "/admin",
};

// 全局唯一墨痕宿主（G-04/C-06，B3 §11.2 + §13.6.1 + PDW-00 §9.2 + R4屏幕基线）。
// 唯一实例挂载于根布局；当前工作面只向它提供活动上下文与适配器。
// Live（STC06-HOST-20261222）：接入既有 M5 研究任务（复用既有 API/事件/回执），
// 经用户明确确认后提交；未经确认不发送，不伪造 RUNNING/COMPLETED。
// Demo：由确定性DemoMohenAdapter驱动建议/确认/模拟任务/Receipt/结果返回与跨面交接，
// 所有产出持续标记「模拟」，不冒充真实Provider执行。

export default function MohenHost() {
  const host = useMohenHost();
  const router = useRouter();
  const [input, setInput] = useState("");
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
  const liveSending = !isDemo && host.livePhase === "sending";

  function submit() {
    const text = input.trim();
    if (!text) return;
    // Live：仅生成待确认委托；真正发送只在用户确认后由 Host 运行态发起。
    // 被拒（如当前工作面没有绑定项目）时保留输入，不静默丢弃、不伪造已发送。
    const accepted = host.submitUserInput(text);
    if (accepted) setInput("");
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

  const liveBadge = !isDemo && host.receipt ? visibleStateForReceipt(host.receipt.state) : null;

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
                {liveBadge && <StatusBadge state={liveBadge} />}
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
                  title="临时静音音频（仅当前工作面会话，不改账号偏好；视觉提示不受影响）"
                  onClick={host.toggleMuted}
                >
                  {host.muted ? "恢复声音" : "静音"}
                </button>
                <button
                  type="button"
                  className="mohen-host__mini-ctrl"
                  aria-pressed={host.autoHint}
                  title="开启/关闭主动轻提示（仅当前工作面会话，不改账号偏好）"
                  onClick={host.toggleAutoHint}
                >
                  自动提示
                </button>
                {host.preferenceScope === "SURFACE_OVERRIDE" && (
                  <span className="mohen-host__meta" role="status" title="临时覆盖仅当前工作面会话有效，离开后恢复账号级偏好">
                    临时覆盖
                  </span>
                )}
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
                <section className="mohen-host__live" aria-label="真实研究协作区">
                  {host.messages.length > 0 && (
                    <div className="mohen-host__messages" aria-live="polite">
                      {host.messages.map((message) => (
                        <div key={message.id} className={`mohen-host__message mohen-host__message--${message.role}`}>
                          <span>{message.text}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {!host.receipt && !host.pendingConfirmation && !host.lastError && (
                    <section className="mohen-host__hold" role="status" aria-live="polite">
                      <strong>已接入真实研究任务</strong>
                      <p className="mohen-host__hold-reason">
                        写下想研究的问题：提交前会先请你确认，未经确认不会发送、执行或计费。
                      </p>
                    </section>
                  )}

                  {host.pendingConfirmation && (
                    <TaskConfirmation
                      proposal={host.pendingConfirmation}
                      simulated={false}
                      onConfirm={() => host.confirmPendingAction(true)}
                      onReject={() => host.confirmPendingAction(false)}
                    />
                  )}

                  {host.lastError && (
                    <p className="mohen-host__meta mohen-host__live-error" role="alert">
                      {host.lastError}
                    </p>
                  )}

                  {host.receipt && <TaskStatus receipt={host.receipt} simulated={false} />}

                  {host.receipt && (
                    <div className="mohen-host__result">
                      <small>结果与回执 · 真实研究任务</small>
                      {host.receipt.resultRefs.length > 0 && (
                        <div className="mohen-host__result-refs">
                          {host.receipt.resultRefs.map((ref) => (
                            <EvidenceLabel
                              key={`${ref.type}:${ref.id}:${ref.revision ?? ""}`}
                              label={`${ref.type} ${ref.id}${ref.revision ? `@${ref.revision}` : ""}`}
                            />
                          ))}
                        </div>
                      )}
                      {(host.receipt.executionReceiptRefs.length > 0 || host.receipt.checkpointRef) && (
                        <p className="mohen-host__receipt-line">
                          {host.receipt.executionReceiptRefs.length > 0
                            ? `执行回执：${host.receipt.executionReceiptRefs.map((r) => r.receiptId).join("、")} · `
                            : ""}
                          检查点：{host.receipt.checkpointRef?.ref ?? "尚无持久检查点回执"}
                        </p>
                      )}
                      <p className="mohen-host__boundary-note">
                        以上任务、事件与回执来自既有 M5 研究任务与真实服务；未确认、失败或未核实的结果不会标记为完成。
                      </p>
                    </div>
                  )}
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
                  Live 提交前先展示确认；被拒或失败时如实显示原因并保留输入，不假装已发送。 */}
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
                  }}
                  placeholder={isDemo ? "对墨痕说点什么（演示对话）…" : "对墨痕说点什么…（提交前会请你确认）"}
                  aria-label={isDemo ? "演示对话输入" : "墨痕输入"}
                />
                <button
                  type="submit"
                  className="mohen-host__ctrl mohen-host__ctrl--primary"
                  disabled={!input.trim() || liveSending}
                >
                  {isDemo ? "发送" : liveSending ? "发送中…" : "发送"}
                </button>
              </form>
            </div>
          </MohenPanel>
        </div>
      )}
    </div>
  );
}
