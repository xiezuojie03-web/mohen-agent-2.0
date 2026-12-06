"use client";

import { useEffect, useRef, useState } from "react";
import { notifyWorkfaceContextChange, registerWorkfaceAdapterIfAbsent, unregisterWorkfaceAdapter } from "../lib/mohen/adapter-contract";
import { isDemoMode, subscribeDemoSession } from "../lib/mohen/demo/demo-session";
import {
  PERSONAL_DOMAINS,
  PERSONAL_REGIONS,
  PERSONAL_SERVICES,
  derivePersonalRegionState,
  type PersonalRegionKey,
} from "../../lib/personal-space";
import { PERSONAL_BEHAVIOR_CONTRACTS, derivePersonalBehaviorWiring } from "../../lib/personal-behavior-contract";
import type { PersonalDemoSnapshot } from "../lib/personal/demo-personal-fixtures";
import { readPersonalDemoState, subscribePersonalDemoState } from "../lib/personal/demo-personal-session";
import DemoOverviewPanel from "./components/OverviewPanel";
import DemoInterestPanel from "./components/InterestPanel";
import DemoResumePanel from "./components/ResumePanel";
import DemoJourneyPanel from "./components/JourneyPanel";
import DemoControlPanel from "./components/ControlPanel";

interface MeUser {
  user_id: string;
  email: string;
  username: string;
  roles: string[];
}

// STC-04 P-01—P-03/W-05：个人空间五区域页面结构（体验合同§7 / B3 §11.7.1）。
// Demo/Live 分流：Demo 读取 DemoActor 与 Personal Demo 子树；Live 仅以认证接口 /api/auth/me 展示账户身份，
// 真实个人服务与 PersonalDataGrant 在 H-09/H-10/H-14/H-15 未关闭前保持未接入（P-02 到门即停）。
export default function PersonalSpaceWorkbench() {
  const [active, setActive] = useState<PersonalRegionKey>("overview");
  const [demo, setDemo] = useState<boolean>(false);
  const [snapshot, setSnapshot] = useState<PersonalDemoSnapshot | null>(null);
  const [identity, setIdentity] = useState<MeUser | null>(null);
  const [identityState, setIdentityState] = useState<"LOADING" | "READY" | "ERROR">("LOADING");
  const activeRef = useRef(active);
  activeRef.current = active;

  // C-06 适配器V2：Personal 只向唯一墨痕宿主提供最小情境与返回锚点；
  // 个人领域服务未接线（P-02 到门即停），getAllowedActions 为诚实空列表，不产生事件/回执。
  useEffect(() => {
    registerWorkfaceAdapterIfAbsent({
      id: "personal",
      label: "个人空间 Personal Space",
      getContext: () => ({
        surface: "personal",
        label: "个人空间 Personal Space",
        typedObjectRefs: [],
        intent: demo ? "personal_demo" : "personal_overview",
        purpose: "personal_space",
        scope: [],
        returnAnchor: { surface: "personal", path: "/personal", viewKey: activeRef.current },
        updatedAt: new Date().toISOString(),
      }),
      getAllowedActions: () => [],
      getReturnAnchor: () => ({ surface: "personal", path: "/personal", viewKey: activeRef.current }),
      subscribeTaskState: () => () => {},
    });
    return () => unregisterWorkfaceAdapter("personal");
  }, [demo]);

  // 区域切换通知宿主重读情境；不产生事件或回执。
  useEffect(() => {
    notifyWorkfaceContextChange();
  }, [active]);

  // 挂载后读取真实模式（避免 SSR/水合不一致）：首帧以 Live 渲染，挂载后切换到 Demo（若在演示中）。
  useEffect(() => {
    setDemo(isDemoMode());
    setSnapshot(readPersonalDemoState());
    const offDemo = subscribeDemoSession(() => {
      setDemo(isDemoMode());
      setSnapshot(readPersonalDemoState());
    });
    const offPersonal = subscribePersonalDemoState(() => setSnapshot(readPersonalDemoState()));
    return () => {
      offDemo();
      offPersonal();
    };
  }, []);

  // Live 身份仅在非 Demo 时读取（B3 §11.7.1：Demo 不请求 /api/auth/me，身份来自 DemoActor）。
  useEffect(() => {
    if (isDemoMode()) {
      setIdentity(null);
      setIdentityState("LOADING");
      return;
    }
    let cancelled = false;
    async function loadIdentity() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok) throw new Error("ME_HTTP_ERROR");
        const data: { authenticated: boolean; user: MeUser | null } = await res.json();
        if (cancelled) return;
        if (data.authenticated && data.user) {
          setIdentity(data.user);
          setIdentityState("READY");
        } else {
          setIdentityState("ERROR");
        }
      } catch {
        if (!cancelled) setIdentityState("ERROR");
      }
    }
    loadIdentity();
    return () => {
      cancelled = true;
    };
  }, [demo]);

  // 本轮无任何真实个人领域服务接线：接线派生恒为未接入（诚实呈现，不冒充真实事件/回执）。
  const wiring = derivePersonalBehaviorWiring({
    personalServiceConnected: false,
    grantServiceConnected: false,
    watchEndpointConnected: false,
  });

  return (
    <main className="personal">
      {demo && (
        <p className="personal__demo-banner" role="status">
          演示模式｜数据均为模拟｜不会写入真实业务
        </p>
      )}

      <header className="personal__head">
        <span className="personal__eyebrow">Personal Space</span>
        <h1 className="personal__title">个人空间</h1>
        <p className="personal__intro">
          {demo
            ? "这是演示模式下的个人空间：五区展示 R4 交互形态，所有数据均为模拟夹具，不写真实业务。"
            : "个人空间是你与墨痕共同积累兴趣脉络与体验连续性的地方。当前各区域服务尚未接入，这里只展示诚实的未接入状态，不会展示任何伪造的兴趣、进度或收藏。"}
        </p>
      </header>

      <div className="personal__shell">
        <nav className="personal__regions" role="tablist" aria-label="个人空间区域">
          {PERSONAL_REGIONS.map((region) => (
            <button
              key={region.key}
              type="button"
              role="tab"
              id={`personal-tab-${region.key}`}
              aria-selected={active === region.key}
              aria-controls={`personal-panel-${region.key}`}
              className={`personal__region-tab${active === region.key ? " is-active" : ""}`}
              onClick={() => setActive(region.key)}
            >
              {region.label}
            </button>
          ))}
        </nav>

        <section
          role="tabpanel"
          id={`personal-panel-${active}`}
          aria-labelledby={`personal-tab-${active}`}
          className="personal__panel"
        >
          {demo && snapshot
            ? renderDemoZone(active, snapshot)
            : renderLiveZone(active, identity, identityState)}
        </section>
      </div>

      <p className="personal__wiring" role="status">
        {demo
          ? "演示模式：个人行为接线为模拟，不写真实业务；WATCH 个人关系端点 未接入（STC-05）。"
          : `个人行为接线：${wiring.connected ? "已接通" : "未接入"}；WATCH 个人关系端点 ${wiring.watchEndpoint === "CONNECTED" ? "已接通" : "未接入（STC-05）"}。`}
      </p>
    </main>
  );
}

function renderDemoZone(active: PersonalRegionKey, snapshot: PersonalDemoSnapshot) {
  switch (active) {
    case "overview":
      return <DemoOverviewPanel snapshot={snapshot} />;
    case "interest":
      return <DemoInterestPanel snapshot={snapshot} />;
    case "continue":
      return <DemoResumePanel snapshot={snapshot} />;
    case "journey":
      return <DemoJourneyPanel snapshot={snapshot} />;
    case "control":
      return <DemoControlPanel snapshot={snapshot} />;
  }
}

function renderLiveZone(
  active: PersonalRegionKey,
  identity: MeUser | null,
  identityState: "LOADING" | "READY" | "ERROR",
) {
  if (active === "overview") return <LiveOverview />;
  if (active === "control") return <LiveControl identity={identity} identityState={identityState} />;
  return <LiveEmptyRegion regionKey={active} />;
}

function LiveOverview() {
  return (
    <div className="personal__overview">
      <p className="personal__overview-note">{derivePersonalRegionState("overview").note}</p>
      <ul className="personal__region-cards" aria-label="五区域状态">
        {PERSONAL_REGIONS.map((region) => {
          const state = derivePersonalRegionState(region.key);
          return (
            <li key={region.key} className="personal__region-card">
              <strong className="personal__region-card-name">{region.label}</strong>
              <span className="personal__region-card-desc">{region.description}</span>
              <span className="personal__status">未接入 · {state.holdId}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function LiveEmptyRegion({ regionKey }: { regionKey: PersonalRegionKey }) {
  const state = derivePersonalRegionState(regionKey);
  const region = PERSONAL_REGIONS.find((r) => r.key === regionKey)!;
  return (
    <div className="personal__empty">
      <h2 className="personal__panel-title">{region.label}</h2>
      <p className="personal__panel-desc">{region.description}</p>
      <p className="personal__empty-note">
        <span className="personal__status">未接入 HOLD · {state.holdId}</span>
        {state.note}
      </p>
    </div>
  );
}

function LiveControl({
  identity,
  identityState,
}: {
  identity: MeUser | null;
  identityState: "LOADING" | "READY" | "ERROR";
}) {
  return (
    <div className="personal__control">
      <section className="personal__control-section" aria-labelledby="personal-identity-heading">
        <h2 className="personal__panel-title" id="personal-identity-heading">
          账户身份
        </h2>
        <p className="personal__panel-desc">
          以下为账户身份展示（来自认证接口，非个人领域数据）。PersonalDataGrant 默认 DENY，
          未授权时不向任何服务提供个人数据。
        </p>
        <dl className="personal__identity">
          <div className="personal__identity-row">
            <dt>用户名</dt>
            <dd>
              {identityState === "LOADING" ? "加载中…" : identityState === "READY" && identity ? identity.username : "身份读取失败"}
            </dd>
          </div>
          <div className="personal__identity-row">
            <dt>邮箱</dt>
            <dd>
              {identityState === "LOADING" ? "加载中…" : identityState === "READY" && identity ? identity.email : "身份读取失败"}
            </dd>
          </div>
          <div className="personal__identity-row">
            <dt>角色</dt>
            <dd>
              {identityState === "LOADING" ? "加载中…" : identityState === "READY" && identity ? identity.roles.join("、") || "无" : "身份读取失败"}
            </dd>
          </div>
        </dl>
      </section>

      <section className="personal__control-section" aria-labelledby="personal-domains-heading">
        <h2 className="personal__panel-title" id="personal-domains-heading">
          A—H 个人对象责任
        </h2>
        <p className="personal__panel-desc">
          A—H 是逻辑责任分组，不等于八张表；个人空间只保存个人记录、源业务 typed refs 与必要恢复摘要。
        </p>
        <ul className="personal__domains">
          {PERSONAL_DOMAINS.map((domain) => (
            <li key={domain.code} className="personal__domain">
              <strong className="personal__domain-code">{domain.code}</strong>
              <span className="personal__domain-name">{domain.name}</span>
              <span className="personal__domain-note">{domain.note}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="personal__control-section" aria-labelledby="personal-services-heading">
        <h2 className="personal__panel-title" id="personal-services-heading">
          个人服务状态
        </h2>
        <p className="personal__panel-desc">全部个人领域服务尚未接入，均诚实标记 HOLD。</p>
        <ul className="personal__services">
          {PERSONAL_SERVICES.map((service) => (
            <li key={service.key} className="personal__service">
              <strong className="personal__service-name">{service.label}</strong>
              <span className="personal__status">未接入 HOLD · {service.holdId}</span>
              <span className="personal__service-note">{service.note}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="personal__control-section" aria-labelledby="personal-behaviors-heading">
        <h2 className="personal__panel-title" id="personal-behaviors-heading">
          个人行为契约（W-05）
        </h2>
        <p className="personal__panel-desc">
          收藏、札记与继续体验只记录用户明确动作，引用精确源对象与修订；兴趣必须由用户确认。
        </p>
        <ul className="personal__behaviors">
          {PERSONAL_BEHAVIOR_CONTRACTS.map((contract) => (
            <li key={contract.kind} className="personal__behavior">
              <strong className="personal__behavior-name">{contract.label}</strong>
              <span className="personal__behavior-rule">仅用户明确动作</span>
              {contract.typedRefAndExactRevision && (
                <span className="personal__behavior-rule">精确源对象@修订</span>
              )}
              <span className="personal__behavior-rule">Grant 默认 DENY</span>
              <span className="personal__behavior-rule">WATCH 端点未接入</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
