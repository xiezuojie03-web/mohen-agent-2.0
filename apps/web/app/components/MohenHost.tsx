"use client";

import { useEffect, useRef, useState } from "react";
import { useMohenHost } from "../lib/mohen/host-context";

// 全局唯一墨痕宿主（G-04）：本轮仅交付静态 UI 蓝图。
// 真实 Agent Runtime 事件接线（H-07/H-11）在专业授权门 P1-02 前保持 HOLD：
// 本组件不请求任何 /api/mohen/* 接口、不产生任何事件或 Receipt，
// 面板只呈现诚实的「未接入」状态；静音/收起为纯本地界面偏好，不冒充运行时状态。
export default function MohenHost() {
  const host = useMohenHost();
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape" || !open) return;
      setOpen(false);
      anchorRef.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node) && anchorRef.current && !anchorRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div className="mohen-host">
      <button
        ref={anchorRef}
        type="button"
        className="mohen-host__seal"
        aria-label="唤起全局墨痕"
        aria-expanded={open}
        aria-haspopup="dialog"
        title="墨痕"
        onClick={() => setOpen((v) => !v)}
      >
        墨
      </button>
      {open && (
        <div className="mohen-host__panel" role="dialog" aria-label="墨痕助手面板" ref={panelRef}>
          <div className="mohen-host__head">
            <strong>墨痕 MoHen</strong>
            <span className="mohen-host__status">未接入</span>
          </div>
          <p className="mohen-host__body">
            全局墨痕助手正在建设中：真实 Agent Runtime 事件接线尚未获得专业授权，暂不可用。
          </p>
          <p className="mohen-host__meta">
            连接状态：{host.connection === "DISCONNECTED" ? "未接入" : host.connection}
            {" · "}已注册工作面 {host.adapters.length}/6
          </p>
          <ul className="mohen-host__adapters" aria-label="已注册工作面">
            {host.adapters.length === 0 ? (
              <li className="mohen-host__adapter">暂无工作面注册</li>
            ) : (
              host.adapters.map((adapter) => (
                <li className="mohen-host__adapter" key={adapter.id}>
                  {adapter.label} ·{" "}
                  {adapter.capabilities.context || adapter.capabilities.taskStatus || adapter.capabilities.receipt
                    ? "已声明能力，事件尚未接线"
                    : "尚未接线"}
                </li>
              ))
            )}
          </ul>
          <div className="mohen-host__controls">
            <button
              type="button"
              className="mohen-host__ctrl"
              aria-pressed={muted}
              onClick={() => setMuted((v) => !v)}
            >
              {muted ? "取消静音" : "静音"}
            </button>
            <button
              type="button"
              className="mohen-host__ctrl"
              onClick={() => {
                setOpen(false);
                anchorRef.current?.focus();
              }}
            >
              收起
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
