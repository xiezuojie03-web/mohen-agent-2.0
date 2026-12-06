"use client";

import { useEffect, useState } from "react";
import { useMohenHost } from "../lib/mohen/host-context";
import { DEMO_ACTORS } from "../lib/mohen/demo/demo-fixtures";

// Demo模式固定标记（B3 §12.4.5）：每个页面始终显示固定可见标记
// 「演示模式｜数据均为模拟｜不会写入真实业务」+ 退出演示 + 重置演示（§12.4.4）。
// 退出Demo清除会话状态并回到Live；重置只清当前演示状态（MoHen任务与交接线索）。
//
// 水合安全：宿主为了在首个 layout effect 安装网络隔离守卫，必须在客户端首帧同步读出
// DemoSession（服务端读不到），所以首帧 mode 可能与服务端 HTML 不一致。
// 横幅这类按 mode 分支的标记只在挂载后渲染，避免触发 React 水合不匹配并重建子树。
export default function DemoModeBanner() {
  const host = useMohenHost();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted || host.mode !== "DEMO") return null;

  const actorLabel = host.demoActor ? (DEMO_ACTORS[host.demoActor]?.label ?? "演示身份") : "演示身份";

  return (
    <div className="mo-demo-banner" role="status" aria-live="polite">
      <span className="mo-demo-banner__mark">演示模式｜数据均为模拟｜不会写入真实业务</span>
      <span className="mo-demo-banner__actor">{actorLabel}</span>
      <span className="mo-demo-banner__actions">
        <button type="button" onClick={host.resetDemo}>
          重置演示
        </button>
        <button type="button" onClick={host.exitDemo}>
          退出演示
        </button>
      </span>
    </div>
  );
}
