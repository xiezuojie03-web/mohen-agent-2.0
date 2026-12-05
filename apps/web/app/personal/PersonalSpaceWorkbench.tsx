"use client";

import { useEffect, useRef, useState } from "react";
import { notifyWorkfaceContextChange, registerWorkfaceAdapterIfAbsent, unregisterWorkfaceAdapter } from "../lib/mohen/adapter-contract";
import {
  PERSONAL_DOMAINS,
  PERSONAL_REGIONS,
  PERSONAL_SERVICES,
  derivePersonalRegionState,
  type PersonalRegionKey,
} from "../../lib/personal-space";
import { PERSONAL_BEHAVIOR_CONTRACTS, derivePersonalBehaviorWiring } from "../../lib/personal-behavior-contract";

interface MeUser {
  user_id: string;
  email: string;
  username: string;
  roles: string[];
}

// STC-04 P-01—P-03：个人空间五区域页面结构（体验合同§7）。
// 本轮不读取私有数据、不伪造兴趣/进度/收藏；auth/me 仅作账户身份展示（认证接口，非个人领域 API）。
// 真实个人服务与 PersonalDataGrant 在 H-09/H-10/H-14/H-15 未关闭前保持未接入（P-02 到门即停）。
export default function PersonalSpaceWorkbench() {
  const [active, setActive] = useState<PersonalRegionKey>("overview");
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
        intent: "personal_overview",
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
  }, []);

  // 区域切换通知宿主重读情境；不产生事件或回执。
  useEffect(() => {
    notifyWorkfaceContextChange();
  }, [active]);

  useEffect(() => {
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
  }, []);

  // 本轮无任何个人领域服务接线：接线派生恒为未接入（诚实呈现，不冒充真实事件/回执）。
  const wiring = derivePersonalBehaviorWiring({
    personalServiceConnected: false,
    grantServiceConnected: false,
    watchEndpointConnected: false,
  });

  return (
    <main className="personal">
      <header className="personal__head">
        <span className="personal__eyebrow">Personal Space</span>
        <h1 className="personal__title">个人空间</h1>
        <p className="personal__intro">
          个人空间是你与墨痕共同积累兴趣脉络与体验连续性的地方。当前各区域服务尚未接入，
          这里只展示诚实的未接入状态，不会展示任何伪造的兴趣、进度或收藏。
        </p>
      </header>

      <div className="personal__regions" role="tablist" aria-label="个人空间区域">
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
      </div>

      <section
        role="tabpanel"
        id={`personal-panel-${active}`}
        aria-labelledby={`personal-tab-${active}`}
        className="personal__panel"
      >
        {active === "overview" && (
          <OverviewPanel />
        )}
        {active !== "overview" && active !== "control" && (
          <EmptyRegionPanel regionKey={active} />
        )}
        {active === "control" && (
          <ControlPanel identity={identity} identityState={identityState} />
        )}
      </section>

      <p className="personal__wiring" role="status">
        个人行为接线：{wiring.connected ? "已接通" : "未接入"}；WATCH 个人关系端点{" "}
        {wiring.watchEndpoint === "CONNECTED" ? "已接通" : "未接入（STC-05）"}。
      </p>
    </main>
  );
}

function OverviewPanel() {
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

function EmptyRegionPanel({ regionKey }: { regionKey: PersonalRegionKey }) {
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

function ControlPanel({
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
