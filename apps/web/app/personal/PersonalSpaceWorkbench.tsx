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
import MyAccessPanel from "./MyAccessPanel";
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

interface LiveSaveRow {
  id: string;
  sourceType: string;
  sourceId: string;
  sourceRevision: string;
  relationType: string;
  status: string;
  labelSnapshot: string | null;
  updatedAt: string;
}
interface LiveCollectionRow {
  id: string;
  title: string;
  description: string | null;
  visibility: string;
  status: string;
  updatedAt: string;
}
interface LiveNoteRow {
  id: string;
  noteTitle: string | null;
  noteStatus: string;
  updatedAt: string;
}
interface LiveTagRow {
  id: string;
  tagName: string;
  colorToken: string | null;
}
interface LiveGrantRow {
  grantId: string;
  granteeType: string;
  granteeRef: string;
  status: string;
  purposeCode: string;
  allowedActions: string[];
}
interface LivePrincipalRow {
  principal_id: string;
  principal_status: string;
  link_status: string;
}

// G1—G3 已真实接入的读取面：Principal / Save / Collection / ActionNote / Tag / Grant。
// 兴趣、继续体验、旅程、导出仍无服务，保持诚实 HOLD，不由本地缓存冒充。
interface LivePersonalData {
  state: "LOADING" | "READY" | "PARTIAL" | "ERROR";
  principal: LivePrincipalRow | null;
  saves: LiveSaveRow[];
  collections: LiveCollectionRow[];
  notes: LiveNoteRow[];
  tags: LiveTagRow[];
  grants: LiveGrantRow[];
  failures: string[];
}

const EMPTY_LIVE_DATA: LivePersonalData = {
  state: "LOADING",
  principal: null,
  saves: [],
  collections: [],
  notes: [],
  tags: [],
  grants: [],
  failures: [],
};

async function fetchLivePersonalData(): Promise<LivePersonalData> {
  const failures: string[] = [];
  const read = async <T,>(path: string, pick: (body: Record<string, unknown>) => T, key: string): Promise<T | null> => {
    try {
      const res = await fetch(path, { cache: "no-store", credentials: "same-origin" });
      const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok || body.ok !== true) {
        failures.push(key);
        return null;
      }
      return pick(body);
    } catch {
      failures.push(key);
      return null;
    }
  };

  const [principal, saves, collections, notes, tags, grants] = await Promise.all([
    read("/api/personal/principal", (b) => b as unknown as LivePrincipalRow, "principal"),
    read("/api/personal/saves", (b) => (b.saves ?? []) as LiveSaveRow[], "saves"),
    read("/api/personal/collections", (b) => (b.collections ?? []) as LiveCollectionRow[], "collections"),
    read("/api/personal/action-notes", (b) => (b.notes ?? []) as LiveNoteRow[], "notes"),
    read("/api/personal/tags", (b) => (b.tags ?? []) as LiveTagRow[], "tags"),
    read("/api/personal/grants", (b) => (b.grants ?? []) as LiveGrantRow[], "grants"),
  ]);

  const state: LivePersonalData["state"] =
    failures.length === 0 ? "READY" : failures.length >= 6 ? "ERROR" : "PARTIAL";

  return {
    state,
    principal,
    saves: saves ?? [],
    collections: collections ?? [],
    notes: notes ?? [],
    tags: tags ?? [],
    grants: grants ?? [],
    failures,
  };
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
  const [live, setLive] = useState<LivePersonalData>(EMPTY_LIVE_DATA);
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

  // Live：读取已真实落地的个人域 G1—G3 数据（Principal/Save/Collection/Note/Tag/Grant）。
  // Demo 模式不发起任何真实个人域读取。
  useEffect(() => {
    if (isDemoMode()) {
      setLive(EMPTY_LIVE_DATA);
      return;
    }
    let cancelled = false;
    setLive(EMPTY_LIVE_DATA);
    fetchLivePersonalData().then((data) => {
      if (!cancelled) setLive(data);
    });
    return () => {
      cancelled = true;
    };
  }, [demo]);

  // 个人行为接线：收藏/札记/专题集服务已接通，兴趣/继续/旅程仍无服务；WATCH 个人关系端点未接入。
  const wiring = derivePersonalBehaviorWiring({
    personalServiceConnected: live.state === "READY" || live.state === "PARTIAL",
    grantServiceConnected: live.principal?.principal_status === "ACTIVE" && !live.failures.includes("grants"),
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
            : "个人空间是你与墨痕共同积累兴趣脉络与体验连续性的地方。收藏、专题集与札记已读取你自己账户的真实数据；兴趣、继续体验与旅程尚未接入，这里只展示诚实的未接入状态。"}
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
            : renderLiveZone(active, identity, identityState, live)}
        </section>
      </div>

      <p className="personal__wiring" role="status">
        {demo
          ? "演示模式：个人行为接线为模拟，不写真实业务；WATCH 个人关系端点 未接入（STC-05）。"
          : `个人行为接线：收藏、专题集、札记与个人数据授权${wiring.connected ? "已全部接通" : "已接通真实服务"}；WATCH 个人关系端点 ${wiring.watchEndpoint === "CONNECTED" ? "已接通" : "未接入（STC-05）"}。`}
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
  live: LivePersonalData,
) {
  if (active === "overview") return <LiveOverview live={live} />;
  if (active === "control") return <LiveControl identity={identity} identityState={identityState} live={live} />;
  return <LiveEmptyRegion regionKey={active} />;
}

const RELATION_LABELS: Record<string, string> = {
  BOOKMARK: "收藏",
  READ_LATER: "稍后继续",
  FOLLOW: "关注",
};

function LiveOverview({ live }: { live: LivePersonalData }) {
  const loading = live.state === "LOADING";
  const activeGrants = live.grants.filter((g) => g.status === "ACTIVE").length;
  return (
    <div className="personal__overview">
      {loading && <p className="personal__overview-note">正在读取你的个人数据…</p>}
      {live.state === "ERROR" && (
        <p className="personal__overview-note">
          个人域读取失败（{live.failures.join("、")}），这里不展示任何推断或缓存内容。
        </p>
      )}
      {live.state === "PARTIAL" && (
        <p className="personal__overview-note">
          部分个人域服务未返回：{live.failures.join("、")}；其余为真实数据。
        </p>
      )}

      <div className="personal__demo-summary" aria-label="个人空间概览">
        <SummaryCard label="收藏" value={live.saves.length} />
        <SummaryCard label="专题集" value={live.collections.length} />
        <SummaryCard label="札记" value={live.notes.length} />
        <SummaryCard label="标签" value={live.tags.length} />
        <SummaryCard label="生效授权" value={activeGrants} hint="默认 DENY" />
      </div>

      <p className="personal__overview-note">
        兴趣脉络、继续体验与我的旅程尚未接入，仍为诚实空态；这里的收藏、专题集与札记只来自你本人的真实动作，不复制源对象正文。
      </p>

      <section className="personal__recent" aria-labelledby="personal-live-saves">
        <h2 className="personal__panel-title" id="personal-live-saves">
          最近收藏
        </h2>
        {live.saves.length === 0 ? (
          <p className="personal__empty-note">还没有收藏。收藏只在浏览作品时由你主动触发。</p>
        ) : (
          <ul className="personal__save-list">
            {live.saves.slice(0, 5).map((save) => (
              <li key={save.id} className="personal__save">
                <span className="personal__save-label">
                  {save.labelSnapshot ?? "未命名对象"} · {RELATION_LABELS[save.relationType] ?? save.relationType}
                </span>
                <span className="personal__save-revision">
                  源对象 {save.sourceType}@{save.sourceRevision.slice(0, 8)} · {save.status}
                </span>
                <span className="personal__recent-meta">{new Date(save.updatedAt).toLocaleString("zh-CN")}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="personal__recent" aria-labelledby="personal-live-collections">
        <h2 className="personal__panel-title" id="personal-live-collections">
          专题集
        </h2>
        {live.collections.length === 0 ? (
          <p className="personal__empty-note">还没有专题集。专题集是你主动整理的个人收藏集合，默认仅自己可见。</p>
        ) : (
          <ul className="personal__note-list">
            {live.collections.map((collection) => (
              <li key={collection.id} className="personal__note">
                <span className="personal__note-body">{collection.title}</span>
                <span className="personal__recent-meta">
                  {collection.visibility === "PRIVATE" ? "仅自己可见" : "已明确分享"} · {collection.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="personal__recent" aria-labelledby="personal-live-notes">
        <h2 className="personal__panel-title" id="personal-live-notes">
          最近札记
        </h2>
        {live.notes.length === 0 ? (
          <p className="personal__empty-note">还没有札记。札记属于你的创作内容，默认私有。</p>
        ) : (
          <ul className="personal__note-list">
            {live.notes.slice(0, 5).map((note) => (
              <li key={note.id} className="personal__note">
                <span className="personal__note-body">{note.noteTitle ?? "未命名札记"}</span>
                <span className="personal__recent-meta">
                  {note.noteStatus} · {new Date(note.updatedAt).toLocaleString("zh-CN")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function SummaryCard({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="personal__summary-card">
      <span className="personal__summary-value">{value}</span>
      <span className="personal__summary-label">{label}</span>
      {hint && <span className="personal__summary-hint">{hint}</span>}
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
  live,
}: {
  identity: MeUser | null;
  identityState: "LOADING" | "READY" | "ERROR";
  live: LivePersonalData;
}) {
  // 真实服务状态：只有 G1—G3 落地的能力标为已接通，其余继续诚实 HOLD。
  const connected = new Set<string>();
  if (live.principal?.principal_status === "ACTIVE") connected.add("favorites");
  if (!live.failures.includes("grants")) connected.add("grant");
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
          <div className="personal__identity-row">
            <dt>个人主体</dt>
            <dd>
              {live.state === "LOADING"
                ? "加载中…"
                : live.principal
                  ? `${live.principal.principal_status} · ${live.principal.link_status}`
                  : "主体未就绪"}
            </dd>
          </div>
        </dl>
      </section>

      <section className="personal__control-section" aria-labelledby="personal-grants-heading">
        <h2 className="personal__panel-title" id="personal-grants-heading">
          个人数据授权
        </h2>
        <p className="personal__panel-desc">
          默认 DENY：没有生效授权时，任何 Agent 或服务都不能读取你的个人数据。用途与受托方注册表尚未签认，
          因此新的授权申请会被直接拒绝（PURPOSE_NOT_ALLOWED），这是当前的保守行为。
        </p>
        {live.grants.length === 0 ? (
          <p className="personal__empty-note">当前没有任何授权记录。</p>
        ) : (
          <ul className="personal__grant-list">
            {live.grants.map((grant) => (
              <li key={grant.grantId} className="personal__grant">
                <span className="personal__grant-body">
                  {grant.granteeType} · {grant.granteeRef} · {grant.purposeCode}
                </span>
                <span className="personal__status">{grant.status}</span>
                <span className="personal__grant-meta">允许动作：{grant.allowedActions.join("、") || "无"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 项目与平台权限：本人提交申请、接受邀请、查看自己的权限（不与管理台共用入口）。 */}
      <MyAccessPanel />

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
        <p className="personal__panel-desc">收藏、专题集、札记与标签已真实接通；兴趣、继续体验、旅程与导出仍标记 HOLD。</p>
        <ul className="personal__services">
          {PERSONAL_SERVICES.map((service) => (
            <li key={service.key} className="personal__service">
              <strong className="personal__service-name">{service.label}</strong>
              <span className="personal__status">
                {connected.has(service.key) ? `已接通 · ${service.label}` : `未接入 HOLD · ${service.holdId}`}
              </span>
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
