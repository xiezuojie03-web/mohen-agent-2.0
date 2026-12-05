"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMohenHost } from "../lib/mohen/host-context";
import { DEMO_ACTORS, DEMO_DISCLAIMER } from "../lib/mohen/demo/demo-fixtures";
import { DEMO_ACTOR_ROLES, type DemoActorRole } from "../lib/mohen/types";

// 「演示体验」显式入口（B3 §12.2）：用户明确选择进入演示，绝不自动把Demo数据混入Live。
// Demo身份是独立DemoActor，不映射public.users，不获得任何真实权限。
export default function DemoEntry() {
  const host = useMohenHost();
  const router = useRouter();
  const [actor, setActor] = useState<DemoActorRole>("demo:reader");

  function enter() {
    host.enterDemo(actor);
    router.push("/");
  }

  return (
    <main className="mo-demo-entry">
      <h1 className="mo-demo-entry__title">演示体验</h1>
      <p className="mo-demo-entry__lead">
        在完全隔离的演示环境中体验墨痕全平台：全局墨痕建议、确认、模拟任务与回执、跨工作面上下文继承。
        进入后所有工作面统一切换为演示数据，不发任何正式业务请求。
      </p>

      {host.mode === "DEMO" ? (
        <section className="mo-demo-entry__current">
          <p>
            当前已在演示模式（{host.demoActor ? (DEMO_ACTORS[host.demoActor]?.label ?? "") : ""}）。
          </p>
          <div className="mo-demo-entry__actions">
            <button type="button" className="mo-btn mo-btn--primary" onClick={() => router.push("/")}>
              继续演示
            </button>
            <button type="button" className="mo-btn mo-btn--ghost" onClick={host.exitDemo}>
              退出演示
            </button>
          </div>
        </section>
      ) : (
        <section className="mo-demo-entry__pick" aria-label="选择演示身份">
          <div className="mo-demo-entry__roles">
            {DEMO_ACTOR_ROLES.map((role) => (
              <label key={role} className={`mo-demo-entry__role${actor === role ? " is-active" : ""}`}>
                <input
                  type="radio"
                  name="demoActor"
                  value={role}
                  checked={actor === role}
                  onChange={() => setActor(role)}
                />
                <strong>{DEMO_ACTORS[role].label}</strong>
                <span>{DEMO_ACTORS[role].description}</span>
              </label>
            ))}
          </div>
          <div className="mo-demo-entry__actions">
            <button type="button" className="mo-btn mo-btn--primary" onClick={enter}>
              进入演示体验
            </button>
          </div>
        </section>
      )}

      <section className="mo-demo-entry__notes">
        <h2>演示边界</h2>
        <ul>
          <li>演示数据来自单一版本化本地Fixture，只写入当前Tab的DemoSession，不写数据库、Storage或第三方服务。</li>
          <li>进入演示后禁止任何 /api/** 正式业务请求与外部网络调用（自动守卫）。</li>
          <li>演示身份不映射真实用户，不获得真实Admin、Reviewer或Owner权限。</li>
          <li>所有演示操作结果显示「模拟操作/不产生真实业务副作用」；{DEMO_DISCLAIMER}。</li>
          <li>退出演示清除会话状态并回到Live；Live重新加载真实身份与数据，不继承演示身份或授权。</li>
        </ul>
      </section>
    </main>
  );
}
