"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { notifyWorkfaceContextChange, registerWorkfaceAdapterIfAbsent, unregisterWorkfaceAdapter } from "../lib/mohen/adapter-contract";
import { subscribeLiveTaskState } from "../lib/mohen/live-task-store";
import { isDemoMode, subscribeDemoSession } from "../lib/mohen/demo/demo-session";
import {
  PERSONAL_DOMAINS,
  PERSONAL_REGIONS,
  PERSONAL_SERVICES,
  derivePersonalRegionState,
  type PersonalInterestCandidateView,
  type PersonalInterestRelationView,
  type PersonalInterestTopicView,
  type PersonalJourneyView,
  type PersonalRegionKey,
  type PersonalResumeItemView,
} from "../../lib/personal-space";
import { PERSONAL_BEHAVIOR_CONTRACTS, derivePersonalBehaviorWiring } from "../../lib/personal-behavior-contract";
import type { WatchResumeSourceView } from "../../lib/watch-resume";
import type { PersonalDemoSnapshot } from "../lib/personal/demo-personal-fixtures";
import { readPersonalDemoState, subscribePersonalDemoState } from "../lib/personal/demo-personal-session";
import DemoOverviewPanel from "./components/OverviewPanel";
import MyAccessPanel from "./MyAccessPanel";
import DemoInterestPanel from "./components/InterestPanel";
import DemoResumePanel from "./components/ResumePanel";
import DemoJourneyPanel from "./components/JourneyPanel";
import DemoControlPanel from "./components/ControlPanel";
import { LiveInterestPanel, LiveJourneyPanel, LiveResumePanel } from "./components/LiveRegionPanels";

interface MeUser {
  user_id: string;
  email: string;
  username: string;
  roles: string[];
  // GL-010：账户状态只来自 public.users.status（AccountStatus），与 Principal/Grant 等分层表达。
  account_status?: string;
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
  // B3 §11.7.14：读时经 typed_ref_state 重验来源，VALID / SOURCE_REVISION_CHANGED / SOURCE_NOT_VISIBLE。
  sourceState?: string | null;
}
interface LiveCopyRow {
  id: string;
  sourceType: string;
  sourceId: string;
  sourceRevision: string;
  sourceRevisionNo: number | null;
  sourceProjectId: string | null;
  title: string | null;
  copyText: string | null;
  status: string;
  rowVersion: number;
  updatedAt: string;
  // B3 §11.7.14：每次读取重验来源可见性与当前修订，不假定永久授权。
  sourceState?: string | null;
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
  noteBody?: string | null;
  noteStatus: string;
  rowVersion?: number;
  updatedAt: string;
  // PER-017/019：列表摘要已返回的源对象引用字段；只用于展示指向哪个修订，不代表读取依据或授权。
  targetSourceType?: string | null;
  targetSourceId?: string | null;
  targetSourceRevision?: string | null;
}
interface LiveTagRow {
  id: string;
  tagName: string;
  colorToken: string | null;
}
// WP-G6-02-S6-SUP-02：标签到对象的实际分配关系（只读）。
interface LiveTagAssignmentRow {
  id: string;
  tagId: string;
  targetType: string;
  targetId: string;
}
interface NoteMutationPayload {
  ok?: boolean;
  reason?: string;
  note?: { rowVersion?: number };
}
interface LiveGrantRow {
  grantId: string;
  granteeType: string;
  granteeRef: string;
  status: string;
  purposeCode: string;
  allowedActions: string[];
  // REV-G6-01-03：只读投影 Grant 摘要已有字段；dataScope/consentBasis 自 Wave-6 起随摘要返回，
  // 缺失时仍如实标注「未在摘要中提供」；不新增 API/表/列、不开放 Approve。
  scopeMode?: string;
  dataScope?: Record<string, unknown> | null;
  consentBasis?: string | null;
  // GL-015 A18：签发 Actor 为 grant 表既有列（issued_by_actor_ref / issued_by_principal_id）的只读投影。
  issuedByActorRef?: string | null;
  issuedByPrincipalId?: string | null;
  issuedAt?: string | null;
  expiresAt?: string | null;
  revokedAt?: string | null;
  revocationReason?: string | null;
  policyVersion?: string;
  grantVersion?: number;
  auditRef?: string | null;
}
interface LivePrincipalRow {
  principal_id: string;
  principal_status: string;
  link_status: string;
}
interface LiveWorkOption {
  work_id: string;
  title: string;
  revision_no?: string;
  revision_id?: string | null;
}
// MOH-005 / PD-03：账号级偏好（唯一真源 /api/personal/preferences）。
interface LivePreferenceRow {
  audioMuted: boolean;
  proactiveHintsEnabled: boolean;
  promptTypes: { research_suggestion: boolean; general_proactive: boolean };
  rowVersion: number;
  source: "ACCOUNT_PERSISTED" | "ACCOUNT_DEFAULT";
  updatedAt: string | null;
}
interface LivePreferenceEventRow {
  eventId: string;
  changeSource: "USER_EXPLICIT" | "USER_RESTORE";
  rowVersion: number;
  beforeState: Record<string, unknown> | null;
  afterState: Record<string, unknown>;
  restoredFromVersion: number | null;
  changedAt: string;
}

// G1—G3 已真实接入的读取面：Principal / Save / Collection / ActionNote / Tag / Grant / 本人作品修订 / 账号偏好；
// P-03 个人体验（兴趣脉络 / 继续体验 Resume / 我的旅程）读取真实 /api/personal/interests|resume|journeys。
// 安全来源适配器未启用与 Agent 候选生成关闭处如实标注，不由本地缓存冒充。
interface LivePersonalData {
  state: "LOADING" | "READY" | "PARTIAL" | "ERROR";
  principal: LivePrincipalRow | null;
  saves: LiveSaveRow[];
  copies: LiveCopyRow[];
  collections: LiveCollectionRow[];
  notes: LiveNoteRow[];
  tags: LiveTagRow[];
  tagAssignments: LiveTagAssignmentRow[];
  grants: LiveGrantRow[];
  works: LiveWorkOption[];
  preferences: LivePreferenceRow | null;
  preferenceEvents: LivePreferenceEventRow[];
  preferencePersisted: boolean;
  interests: PersonalInterestTopicView[];
  interestRelations: PersonalInterestRelationView[];
  interestCandidates: PersonalInterestCandidateView[];
  resumeItems: PersonalResumeItemView[];
  journeys: PersonalJourneyView[];
  watchSources: WatchResumeSourceView[];
  failures: string[];
}

const EMPTY_LIVE_DATA: LivePersonalData = {
  state: "LOADING",
  principal: null,
  saves: [],
  copies: [],
  collections: [],
  notes: [],
  tags: [],
  tagAssignments: [],
  grants: [],
  works: [],
  preferences: null,
  preferenceEvents: [],
  preferencePersisted: false,
  interests: [],
  interestRelations: [],
  interestCandidates: [],
  resumeItems: [],
  journeys: [],
  watchSources: [],
  failures: [],
};

async function fetchLivePersonalData(): Promise<LivePersonalData> {
  const failures: string[] = [];
  const readOnce = async <T,>(path: string, pick: (body: Record<string, unknown>) => T, key: string): Promise<T | null> => {
    try {
      const res = await fetch(path, { cache: "no-store", credentials: "same-origin" });
      const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok || body.ok !== true) return null;
      return pick(body);
    } catch {
      return null;
    }
  };
  // 生产远端每实例连接上限默认为 2（packages/data-access/node-pg-client.mjs）：
  // 单个失败先重试一次，避免瞬时连接竞争被误记为「没有数据」。
  const read = async <T,>(path: string, pick: (body: Record<string, unknown>) => T, key: string): Promise<T | null> => {
    for (let attempt = 0; attempt < 2; attempt++) {
      const value = await readOnce(path, pick, key);
      if (value !== null) return value;
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 400));
    }
    failures.push(key);
    return null;
  };

  // 六个读取受控并发（2 路），不一次性占满连接池。
  const tasks: Array<() => Promise<unknown>> = [
    () => read("/api/personal/principal", (b) => b as unknown as LivePrincipalRow, "principal"),
    () => read("/api/personal/saves", (b) => (b.saves ?? []) as LiveSaveRow[], "saves"),
    // G6 Studio→Personal：本人显式复制的独立个人副本（每次读取经来源状态重验）。
    () => read("/api/personal/copies", (b) => (b.copies ?? []) as LiveCopyRow[], "copies"),
    () => read("/api/personal/collections", (b) => (b.collections ?? []) as LiveCollectionRow[], "collections"),
    () => read("/api/personal/action-notes", (b) => (b.notes ?? []) as LiveNoteRow[], "notes"),
    () => read("/api/personal/tags", (b) => (b.tags ?? []) as LiveTagRow[], "tags"),
    // 标签实际分配关系（只读，本人作用域；不把查看目录写成已读）。
    () => read("/api/personal/tag-assignments", (b) => (b.assignments ?? []) as LiveTagAssignmentRow[], "tagAssignments"),
    () => read("/api/personal/grants", (b) => (b.grants ?? []) as LiveGrantRow[], "grants"),
    // 免手填 UUID：读取本人作品与最新精确修订，供新建札记选择（与 Studio 列表同一真源）。
    () => read("/api/studio/works", (b) => (b.works ?? []) as LiveWorkOption[], "works"),
    // MOH-005 账号级偏好真源（含最近变更事件）。
    () => read(
      "/api/personal/preferences",
      (b) => ({
        preferences: (b.preferences ?? null) as LivePreferenceRow | null,
        events: (b.events ?? []) as LivePreferenceEventRow[],
        persisted: b.persisted === true,
      }),
      "preferences",
    ),
    // P-03 个人体验：兴趣脉络（主题/关系/候选）。
    () => read(
      "/api/personal/interests",
      (b) => ({
        items: (b.items ?? []) as PersonalInterestTopicView[],
        relations: (b.relations ?? []) as PersonalInterestRelationView[],
        candidates: (b.candidates ?? []) as PersonalInterestCandidateView[],
      }),
      "interests",
    ),
    // P-03 继续体验 Resume 索引。
    () => read("/api/personal/resume", (b) => (b.items ?? []) as PersonalResumeItemView[], "resume"),
    // P-03 观看 WATCH 来源发现（经 WATCH 正式服务读取本人进度，仅返回当前合格作品修订）。
    () => read(
      "/api/personal/resume/watch-sources",
      (b) => (b.sources ?? []) as WatchResumeSourceView[],
      "watchSources",
    ),
    // P-03 我的旅程。
    () => read("/api/personal/journeys", (b) => (b.items ?? []) as PersonalJourneyView[], "journeys"),
  ];
  // 每个请求在服务端要过「中间件会话校验＋路由会话校验＋仓储查询」三次数据库往返，
  // 而远端每实例连接上限为 2：页内再并发就会互相抢连接并把依赖失败显示成空数据。
  // 因此顺序取数（失败重试一次），宁可慢一点也不给出错误结论。
  const results: unknown[] = [];
  for (const task of tasks) results.push(await task());

  const [
    principal, saves, copies, collections, notes, tags, tagAssignments, grants, works, preferencesResult,
    interestsResult, resumeItems, watchSources, journeys,
  ] = results as unknown as [
    LivePrincipalRow | null,
    LiveSaveRow[] | null,
    LiveCopyRow[] | null,
    LiveCollectionRow[] | null,
    LiveNoteRow[] | null,
    LiveTagRow[] | null,
    LiveTagAssignmentRow[] | null,
    LiveGrantRow[] | null,
    LiveWorkOption[] | null,
    { preferences: LivePreferenceRow | null; events: LivePreferenceEventRow[]; persisted: boolean } | null,
    {
      items: PersonalInterestTopicView[];
      relations: PersonalInterestRelationView[];
      candidates: PersonalInterestCandidateView[];
    } | null,
    PersonalResumeItemView[] | null,
    WatchResumeSourceView[] | null,
    PersonalJourneyView[] | null,
  ];

  const state: LivePersonalData["state"] =
    failures.length === 0 ? "READY" : failures.length >= tasks.length ? "ERROR" : "PARTIAL";

  return {
    state,
    principal,
    saves: saves ?? [],
    copies: copies ?? [],
    collections: collections ?? [],
    notes: notes ?? [],
    tags: tags ?? [],
    tagAssignments: tagAssignments ?? [],
    grants: grants ?? [],
    works: works ?? [],
    preferences: preferencesResult?.preferences ?? null,
    preferenceEvents: preferencesResult?.events ?? [],
    preferencePersisted: preferencesResult?.persisted === true,
    interests: interestsResult?.items ?? [],
    interestRelations: interestsResult?.relations ?? [],
    interestCandidates: interestsResult?.candidates ?? [],
    resumeItems: resumeItems ?? [],
    watchSources: watchSources ?? [],
    journeys: journeys ?? [],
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
  // 依赖失败时允许用户重试读取，不把一次失败固化成「没有数据」。
  const [reloadToken, setReloadToken] = useState(0);
  const reloadLive = useCallback(() => setReloadToken((value) => value + 1), []);
  // 偏好保存/恢复成功后只把新版本与事件回填到已加载数据，不整页重读（不打断提示与表单）。
  const applyPreferencesResult = useCallback(
    (preferences: LivePreferenceRow, event: LivePreferenceEventRow | null) => {
      setLive((previous) => ({
        ...previous,
        preferences,
        preferencePersisted: true,
        preferenceEvents: event && !previous.preferenceEvents.some((item) => item.eventId === event.eventId)
          ? [event, ...previous.preferenceEvents].slice(0, 20)
          : previous.preferenceEvents,
      }));
    },
    [],
  );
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
      subscribeTaskState: (listener) => subscribeLiveTaskState(listener),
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
  }, [demo, reloadToken]);

  // 个人行为接线：P-03 兴趣/继续/旅程已接入真实服务；Resume 已启用 JOURNEY 与 WATCH 来源适配器
  // （WATCH 来源经 WATCH 正式 Checkpoint 服务校验）；WATCH 个人关系端点（收藏/札记）仍未接入（STC-05 C-05）。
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

      <div className="personal__shell">
        {/* R4 桌面：左侧 Personal Rail（引语＋五区＋墨痕在场），右侧主舞台（B3 §11.7.1）。 */}
        <aside className="personal__rail" aria-label="个人空间导航">
          <header className="personal__head">
            <span className="personal__eyebrow">YOUR EXPLORATION WORLD</span>
            <h1 className="personal__title">个人空间</h1>
            <p className="personal__intro">
              {demo
                ? "让过去的探索留下线索，让新的发现继续生长。演示模式下所有个人数据均为模拟夹具，不写真实业务。"
                : "让过去的探索留下线索，让新的发现继续生长。收藏、专题集、札记与 P-03 兴趣脉络、继续体验、我的旅程读取你自己账户的真实数据；未启用来源与待授权项如实标注。"}
            </p>
          </header>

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

          <div className="personal__rail-foot">
            <strong>墨痕在场</strong>
            <p>你可以随时整理兴趣、接续探索，或只是安静地看看自己走过的路。</p>
          </div>
        </aside>

        <section
          role="tabpanel"
          id={`personal-panel-${active}`}
          aria-labelledby={`personal-tab-${active}`}
          className="personal__panel"
        >
          {demo && snapshot
            ? renderDemoZone(active, snapshot, setActive)
            : renderLiveZone(active, identity, identityState, live, setActive, reloadLive, applyPreferencesResult)}
        </section>
      </div>

      <p className="personal__wiring" role="status">
        {demo
          ? "演示模式：个人行为接线为模拟，不写真实业务；WATCH 个人关系端点 未接入（STC-05）。"
          : `个人行为接线：收藏、专题集、札记、个人数据授权与 P-03 兴趣脉络、继续体验、我的旅程${wiring.connected ? "已全部接通" : "已接通真实服务"}；继续体验已启用个人旅程与观看 WATCH 来源（探索/创作来源暂不可恢复），Agent 候选生成关闭；WATCH 个人关系端点（收藏/札记）${wiring.watchEndpoint === "CONNECTED" ? "已接通" : "未接入（STC-05）"}。`}
      </p>
    </main>
  );
}

function renderDemoZone(
  active: PersonalRegionKey,
  snapshot: PersonalDemoSnapshot,
  onGoZone: (zone: PersonalRegionKey) => void,
) {
  switch (active) {
    case "overview":
      return <DemoOverviewPanel snapshot={snapshot} onGoZone={onGoZone} />;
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
  onGoZone: (zone: PersonalRegionKey) => void,
  onRetry: () => void,
  onPreferencesApplied: (preferences: LivePreferenceRow, event: LivePreferenceEventRow | null) => void,
) {
  if (active === "overview") return <LiveOverview live={live} onGoZone={onGoZone} onRetry={onRetry} />;
  if (active === "control") {
    return (
      <LiveControl
        identity={identity}
        identityState={identityState}
        live={live}
        onRetry={onRetry}
        onPreferencesApplied={onPreferencesApplied}
      />
    );
  }
  // 兴趣/继续/旅程：P-03 本地施工级合同已接入真实 API（§11.7.11）；
  // Agent 候选生成关闭与未启用来源适配器在面板内诚实标注，Demo 分支仍只读 Demo Fixture。
  if (active === "interest" || active === "continue" || active === "journey") {
    const p03 = {
      interests: live.interests,
      interestRelations: live.interestRelations,
      interestCandidates: live.interestCandidates,
      resumeItems: live.resumeItems,
      journeys: live.journeys,
      watchSources: live.watchSources,
      failedKeys: live.failures,
      onChanged: onRetry,
    };
    if (active === "interest") return <LiveInterestPanel data={p03} />;
    if (active === "continue") return <LiveResumePanel data={p03} />;
    return <LiveJourneyPanel data={p03} />;
  }
}

const RELATION_LABELS: Record<string, string> = {
  BOOKMARK: "收藏",
  READ_LATER: "稍后继续",
  FOLLOW: "关注",
};

function LiveOverview({
  live,
  onGoZone,
  onRetry,
}: {
  live: LivePersonalData;
  onGoZone: (zone: PersonalRegionKey) => void;
  onRetry: () => void;
}) {
  const loading = live.state === "LOADING";
  const failed = (key: string) => live.failures.includes(key);
  const overviewState = derivePersonalRegionState("overview");
  const interestState = derivePersonalRegionState("interest");
  const continueState = derivePersonalRegionState("continue");
  const journeyState = derivePersonalRegionState("journey");
  const activeInterests = live.interests.filter((item) => item.topicStatus === "ACTIVE");
  const pendingCandidates = live.interestCandidates.filter((item) => item.candidateStatus === "PENDING");
  const resumableItems = live.resumeItems.filter(
    (item) => item.resumeStatus === "ACTIVE" || item.resumeStatus === "PAUSED",
  );
  const openJourneys = live.journeys.filter((item) => item.journeyStatus !== "ARCHIVED");

  return (
    <div className="personal__overview">
      {loading && <p className="personal__overview-note">正在读取你的个人数据…</p>}
      {live.state === "ERROR" && (
        <div className="personal__overview-note">
          个人域读取失败（{live.failures.join("、")}），这里不展示任何推断或缓存内容，也不把失败当作「没有数据」。
          <button type="button" className="personal__link-btn" onClick={onRetry}>
            重试读取
          </button>
        </div>
      )}
      {live.state === "PARTIAL" && (
        <div className="personal__overview-note">
          部分个人域服务未返回：{live.failures.join("、")}；这些面板标为读取失败而不是 0 条，其余为真实数据。
          <button type="button" className="personal__link-btn" onClick={onRetry}>
            重试读取
          </button>
        </div>
      )}
      <p className="personal__overview-note">{overviewState.note}</p>

      {/* R4 探索概览：左栏为主线／值得继续／兴趣连接，右栏为候选／旅程／札记（B3 §11.7.1 第3条）。 */}
      <div className="personal__overview-grid">
        <div className="personal__overview-col">
          <article className="personal__thread-card">
            <span className="personal__thread-eyebrow">YOUR CURRENT THREAD</span>
            <p className="personal__thread-quote">
              {failed("interests")
                ? "兴趣脉络读取失败，这里不展示缓存或推断内容。"
                : activeInterests.length > 0
                  ? `当前主线：${activeInterests[0].title}（共 ${activeInterests.length} 个生效兴趣）`
                  : "还没有由你确认的正式兴趣主题；你主动写下的关注会出现在这里。"}
            </p>
            <p className="personal__thread-subline">
              <span className="personal__status">
                {interestState.status === "CONNECTED" ? "已接入 · P-03" : `未接入 HOLD · ${interestState.holdId}`}
              </span>
              兴趣必须由你确认；点击、停留与观看不会被当作兴趣。
            </p>
          </article>

          <section className="personal__panel-card" aria-labelledby="personal-live-continue">
            <div className="personal__panel-head">
              <div>
                <h2 className="personal__panel-title" id="personal-live-continue">
                  值得继续
                </h2>
                <p className="personal__panel-sub">从上一次有效的 Checkpoint 接着走</p>
              </div>
              <button type="button" className="personal__link-btn" onClick={() => onGoZone("continue")}>
                查看继续体验 →
              </button>
            </div>
            {failed("resume") ? (
              <div className="personal__hold-block">
                <span className="personal__status">读取失败</span>
                <p className="personal__hold-note">继续体验服务未返回，这里不把失败当作「没有数据」。</p>
              </div>
            ) : resumableItems.length > 0 ? (
              <ul className="personal__save-list">
                {resumableItems.slice(0, 3).map((item) => (
                  <li key={item.id} className="personal__save">
                    <span className="personal__save-label">{item.recoverySummary}</span>
                    <span className="personal__save-revision">
                      {item.sourceSurface} · 精确 Revision {item.sourceRevision}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="personal__hold-block">
                <span className="personal__status">
                  {continueState.status === "PARTIAL" ? "部分接入 · P-03" : `未接入 HOLD · ${continueState.holdId}`}
                </span>
                <p className="personal__hold-note">
                  还没有继续体验条目。已启用个人旅程与观看 WATCH 来源；探索 EXP、创作 Studio 来源暂不可恢复。
                </p>
              </div>
            )}
          </section>

          <section className="personal__panel-card" aria-labelledby="personal-live-interest">
            <div className="personal__panel-head">
              <div>
                <h2 className="personal__panel-title" id="personal-live-interest">
                  兴趣脉络 · 最近的连接
                </h2>
                <p className="personal__panel-sub">从一个主题，看见相邻的问题</p>
              </div>
              <button type="button" className="personal__link-btn" onClick={() => onGoZone("interest")}>
                展开脉络 →
              </button>
            </div>
            {failed("interests") ? (
              <div className="personal__hold-block">
                <span className="personal__status">读取失败</span>
                <p className="personal__hold-note">兴趣脉络服务未返回，这里不把失败当作「没有兴趣」。</p>
              </div>
            ) : activeInterests.length > 0 ? (
              <ul className="personal__save-list">
                {activeInterests.slice(0, 3).map((topic) => (
                  <li key={topic.id} className="personal__save">
                    <span className="personal__save-label">{topic.title}</span>
                    <span className="personal__save-revision">
                      表达 {topic.expressions.length} 条 · 版本 {topic.rowVersion}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="personal__hold-block">
                <span className="personal__status">已接入 · P-03</span>
                <p className="personal__hold-note">还没有正式兴趣主题；候选不混入正式兴趣，也不按行为推断补齐。</p>
              </div>
            )}
          </section>
        </div>

        <div className="personal__overview-col">
          <section className="personal__panel-card" aria-labelledby="personal-live-candidates">
            <div className="personal__panel-head">
              <div>
                <h2 className="personal__panel-title" id="personal-live-candidates">
                  可能的新联系
                </h2>
                <p className="personal__panel-sub">墨痕提出的候选，等你决定</p>
              </div>
              <span className="personal__status">候选生成关闭 · G2 消费链未通过</span>
            </div>
            <div className="personal__hold-block">
              {failed("interests") ? (
                <p className="personal__hold-note">候选列表读取失败，这里不展示缓存或推断内容。</p>
              ) : pendingCandidates.length > 0 ? (
                <ul className="personal__save-list">
                  {pendingCandidates.slice(0, 3).map((candidate) => (
                    <li key={candidate.id} className="personal__save">
                      <span className="personal__save-label">
                        {candidate.proposedTitle} · 推测 · 待确认
                      </span>
                      <span className="personal__save-revision">{candidate.explanation}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="personal__hold-note">
                  当前没有待你确认的候选。Agent 候选生成在 G2 消费链通过前关闭；候选不按行为推断补齐，
                  只有你确认后才成为正式兴趣。
                </p>
              )}
            </div>
          </section>

          <section className="personal__panel-card" aria-labelledby="personal-live-journey">
            <div className="personal__panel-head">
              <div>
                <h2 className="personal__panel-title" id="personal-live-journey">
                  我的旅程
                </h2>
                <p className="personal__panel-sub">正在展开的个人探索</p>
              </div>
              <button type="button" className="personal__link-btn" onClick={() => onGoZone("journey")}>
                全部旅程 →
              </button>
            </div>
            {failed("journeys") ? (
              <div className="personal__hold-block">
                <span className="personal__status">读取失败</span>
                <p className="personal__hold-note">旅程服务未返回，这里不把失败当作「没有旅程」。</p>
              </div>
            ) : openJourneys.length > 0 ? (
              <ul className="personal__save-list">
                {openJourneys.slice(0, 3).map((journey) => (
                  <li key={journey.id} className="personal__save">
                    <span className="personal__save-label">{journey.title}</span>
                    <span className="personal__save-revision">
                      {journey.journeyStatus} · 确认节点 {journey.journeyState.confirmed_nodes.length} · 版本 {journey.rowVersion}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="personal__hold-block">
                <span className="personal__status">
                  {journeyState.status === "CONNECTED" ? "已接入 · P-03" : `未接入 HOLD · ${journeyState.holdId}`}
                </span>
                <p className="personal__hold-note">还没有旅程。你可以在「我的旅程」创建一个由你主导的旅程。</p>
              </div>
            )}
          </section>

          <LiveDataPanel
            id="personal-live-tags"
            title="我标记的标签"
            sub="标签目录与真实分配关系；不代表兴趣推断，也不表示已读"
            failed={failed("tags")}
            count={live.tags.length}
          >
            {live.tags.length === 0 ? (
              <p className="personal__empty-note">还没有标签。标签目录只来自你创建的标签，不会据浏览行为推断。</p>
            ) : (
              <>
                <ul className="personal__tag-list">
                  {live.tags.map((tag) => {
                    const assigned = live.tagAssignments.filter((item) => item.tagId === tag.id);
                    return (
                      <li key={tag.id} className="personal__tag">
                        <span className="personal__tag-name">{tag.tagName}</span>
                        {tag.colorToken && <span className="personal__tag-color">{tag.colorToken}</span>}
                        <span className="personal__recent-meta">
                          {failed("tagAssignments")
                            ? "关联关系读取失败（不当作没有关联）"
                            : assigned.length === 0
                              ? "未关联任何对象"
                              : `已关联 ${assigned.length} 个对象：${assigned.map((item) => `${item.targetType}@${item.targetId.slice(0, 8)}`).join("、")}`}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <p className="personal__empty-note">
                  标签与对象的关联关系来自真实 tag_assignment 记录；查看目录不等于已读，本区不设已读状态。
                </p>
              </>
            )}
          </LiveDataPanel>

          <LiveDataPanel
            id="personal-live-notes"
            title="最近留下的札记"
            sub="你明确写下的个人内容，默认私有"
            failed={failed("notes")}
            count={live.notes.length}
          >
            <LiveNotesManager live={live} onChanged={onRetry} />
          </LiveDataPanel>

          <LiveDataPanel
            id="personal-live-saves"
            title="最近收藏"
            sub="引用精确源对象与修订，不复制正文"
            failed={failed("saves")}
            count={live.saves.length}
          >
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
                      {typeof save.sourceState === "string" && save.sourceState !== "VALID"
                        ? ` · ${copySourceStateLabel(save.sourceState)}`
                        : ""}
                    </span>
                    <span className="personal__recent-meta">{new Date(save.updatedAt).toLocaleString("zh-CN")}</span>
                  </li>
                ))}
              </ul>
            )}
          </LiveDataPanel>

          <LiveDataPanel
            id="personal-live-copies"
            title="个人副本（Studio 显式复制）"
            sub="你明确复制的独立个人副本；删除副本不删除 Studio 源对象"
            failed={failed("copies")}
            count={live.copies.length}
          >
            {live.copies.length === 0 ? (
              <p className="personal__empty-note">
                还没有个人副本。只有在 Studio 的研究专题集或研读笔记里由你明确选择「显式复制为个人副本（Copy）」时才会创建；
                默认只做引用（Reference），不复制正文。
              </p>
            ) : (
              <ul className="personal__save-list">
                {live.copies.map((copy) => (
                  <li key={copy.id} className="personal__save">
                    <span className="personal__save-label">{copy.title ?? "未命名副本"} · 独立个人副本</span>
                    <span className="personal__save-revision">
                      来源 {copy.sourceType}@{copy.sourceRevision.slice(0, 8)} · {copy.status} · {copySourceStateLabel(copy.sourceState)}
                    </span>
                    <span className="personal__recent-meta">{new Date(copy.updatedAt).toLocaleString("zh-CN")}</span>
                    <LiveCopyDeleteButton copy={copy} onChanged={onRetry} />
                  </li>
                ))}
              </ul>
            )}
          </LiveDataPanel>

          <LiveDataPanel
            id="personal-live-collections"
            title="专题集"
            sub="你主动整理的个人集合，默认仅自己可见"
            failed={failed("collections")}
            count={live.collections.length}
          >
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
          </LiveDataPanel>
        </div>
      </div>
    </div>
  );
}

function noteBodyPreview(text: string | null | undefined): string {
  const trimmed = (text ?? "").replace(/\s+/g, " ").trim();
  if (!trimmed) return "（未填写正文）";
  return trimmed.length > 60 ? `${trimmed.slice(0, 60)}…` : trimmed;
}

// B3 §11.7.14：Personal 引用/副本每次读取经 typed_ref_state 重验；失效只提示，不假定永久授权。
function copySourceStateLabel(state: string | null | undefined): string {
  if (state === "VALID") return "来源有效";
  if (state === "SOURCE_REVISION_CHANGED") return "来源已有新修订 · 待重新评估";
  if (state === "SOURCE_NOT_VISIBLE") return "来源不可见 · 已撤权";
  return "来源状态未提供";
}

// G6 Studio→Personal：删除个人副本只解除本人的独立副本（软删除 + CAS），不删除也不修改 Studio 源对象。
function LiveCopyDeleteButton({ copy, onChanged }: { copy: LiveCopyRow; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function removeCopy() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const idempotencyKey = makeIdempotencyKey();
      const res = await fetch(`/api/personal/copies/${encodeURIComponent(copy.id)}`, {
        method: "DELETE",
        cache: "no-store",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          expected_version: copy.rowVersion,
          ...(idempotencyKey ? { idempotency_key: idempotencyKey } : {}),
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as { ok?: boolean; reason?: string };
      if (!res.ok || payload.ok !== true) {
        setError(`删除副本未完成（${payload.reason ?? `HTTP ${res.status}`}）`);
        return;
      }
      onChanged();
    } catch {
      setError("删除副本未完成（网络错误）");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="personal__link-btn" disabled={busy} onClick={() => void removeCopy()}>
        {busy ? "正在删除副本…" : "删除副本（不影响 Studio 源对象）"}
      </button>
      {error && (
        <span role="alert" className="personal__hold-note">
          {error}
        </span>
      )}
    </>
  );
}

// 波次6：PER-017/018 Live 札记交互接既有 POST/PATCH/DELETE API（Owner 来自可信 Session，
// CAS 使用 expected_version，删除为单条软删除；不新建札记表/接口/关联）。
function LiveNotesManager({ live, onChanged }: { live: LivePersonalData; onChanged: () => void }) {
  const notes = live.notes;
  // REV-G6-02-02：札记超过 5 条仍可找回；展开只作用于已加载列表，不新增 API。
  const [notesExpanded, setNotesExpanded] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editStatus, setEditStatus] = useState("SAVED");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newSourceKey, setNewSourceKey] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");

  // 免手填 UUID：可选对象=本人作品的最新精确修订（/api/studio/works）与本人已保存的作品修订引用。
  const sourceOptions: Array<{ key: string; label: string }> = [];
  const seenSourceKeys = new Set<string>();
  const addSourceOption = (workId: string, revisionId: string, label: string) => {
    if (!workId || !revisionId) return;
    const key = `${workId}|${revisionId}`;
    if (seenSourceKeys.has(key)) return;
    seenSourceKeys.add(key);
    sourceOptions.push({ key, label });
  };
  for (const work of live.works ?? []) {
    if (!work.revision_id) continue;
    addSourceOption(
      work.work_id,
      work.revision_id,
      `${work.title || "未命名作品"}（版本 ${work.revision_no || "?"} · 修订 ${work.revision_id.slice(0, 8)}）`,
    );
  }
  for (const save of live.saves ?? []) {
    if (save.sourceType === "work_revision") {
      addSourceOption(save.sourceId, save.sourceRevision, save.labelSnapshot || `已保存修订 ${save.sourceRevision.slice(0, 8)}`);
    }
  }

  async function callNote(path: string, method: "POST" | "PATCH" | "DELETE", body: Record<string, unknown>) {
    setBusy(true);
    setNotice(null);
    setError(null);
    const failedResult = { ok: false as const, payload: {} as NoteMutationPayload };
    try {
      const res = await fetch(path, {
        method,
        cache: "no-store",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await res.json().catch(() => ({}))) as NoteMutationPayload;
      if (!res.ok || payload.ok !== true) {
        setError(`操作未完成（${payload.reason ?? `HTTP ${res.status}`}）`);
        return failedResult;
      }
      return { ok: true as const, payload };
    } catch {
      setError("操作未完成（网络错误）");
      return failedResult;
    } finally {
      setBusy(false);
    }
  }

  function startEdit(note: LiveNoteRow) {
    setEditingId(note.id);
    setEditTitle(note.noteTitle ?? "");
    setEditBody(note.noteBody ?? "");
    setEditStatus(note.noteStatus);
    setNotice(null);
    setError(null);
  }

  async function saveEdit(note: LiveNoteRow) {
    if (typeof note.rowVersion !== "number") {
      setError("缺少版本号，无法校验 CAS，已停止保存");
      return;
    }
    const bodyText = editBody.trim();
    if (!bodyText) {
      // 表约束要求正文非空；清空正文不能静默保留旧值后报「已保存」。
      setError("札记正文不能为空；如需移除整条札记请使用删除。");
      return;
    }
    const result = await callNote(`/api/personal/action-notes/${note.id}`, "PATCH", {
      note_title: editTitle.trim() || null,
      note_body: bodyText,
      note_status: editStatus,
      expected_version: note.rowVersion,
    });
    if (result.ok) {
      setEditingId(null);
      const returnedVersion = result.payload.note?.rowVersion;
      setNotice(
        returnedVersion === note.rowVersion
          ? "内容未变化：版本与更新时间保持不变（未递增版本、不产生无变化新版本）"
          : "札记已保存（仅实际变更才增一版；旧版本仍按 CAS 拒绝）",
      );
      onChanged();
    }
  }

  async function removeNote(note: LiveNoteRow) {
    if (typeof note.rowVersion !== "number") {
      setError("缺少版本号，无法校验 CAS，已停止删除");
      return;
    }
    const result = await callNote(`/api/personal/action-notes/${note.id}`, "DELETE", {
      expected_version: note.rowVersion,
    });
    if (result.ok) {
      if (editingId === note.id) setEditingId(null);
      setNotice("札记已删除（单条软删除，不删除源对象）");
      onChanged();
    }
  }

  async function createNote() {
    const [sourceId, sourceRevision] = newSourceKey.split("|");
    const bodyText = newBody.trim();
    if (!sourceId || !sourceRevision) {
      setError("请选择要关联的本人作品修订后再新建札记");
      return;
    }
    if (!bodyText) {
      setError("新建札记需要填写正文（正文不可为空）");
      return;
    }
    const result = await callNote("/api/personal/action-notes", "POST", {
      target_ref: {
        source_type: "work_revision",
        source_id: sourceId,
        source_revision: sourceRevision,
      },
      note_title: newTitle.trim() || null,
      note_body: bodyText,
      note_status: "SAVED",
      idempotency_key: typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : undefined,
    });
    if (result.ok) {
      setCreating(false);
      setNewSourceKey("");
      setNewTitle("");
      setNewBody("");
      setNotice("札记已写入（Owner 来自可信会话，默认私有）");
      onChanged();
    }
  }

  return (
    <div className="personal__notes-live">
      {notice && <p className="personal__access-ok" role="status">{notice}</p>}
      {error && <p className="personal__access-err" role="alert">{error}</p>}
      {notes.length === 0 ? (
        <p className="personal__empty-note">还没有札记。札记属于你的创作内容，默认私有。</p>
      ) : (
        <>
          <ul className="personal__note-list">
            {(notesExpanded ? notes : live.notes.slice(0, 5)).map((note) => (
              <li key={note.id} className="personal__note">
                {editingId === note.id ? (
                  <div className="personal__access-form">
                    <label className="personal__access-field">
                      <span>标题</span>
                      <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} aria-label="札记标题" />
                    </label>
                    <label className="personal__access-field">
                      <span>正文</span>
                      <textarea value={editBody} onChange={(e) => setEditBody(e.target.value)} rows={3} aria-label="札记正文" />
                    </label>
                    <label className="personal__access-field">
                      <span>状态</span>
                      <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} aria-label="札记状态">
                        <option value="DRAFT">草稿</option>
                        <option value="SAVED">已保存</option>
                        <option value="HIDDEN">隐藏</option>
                      </select>
                    </label>
                    {!editBody.trim() && (
                      <p className="personal__access-err" role="alert">
                        札记正文不能为空；如需移除整条札记请使用删除。
                      </p>
                    )}
                    <button
                      type="button"
                      className="personal__access-send"
                      disabled={busy || !editBody.trim()}
                      onClick={() => saveEdit(note)}
                    >
                      {busy ? "保存中…" : "保存修改"}
                    </button>
                    <button type="button" className="personal__link-btn" disabled={busy} onClick={() => setEditingId(null)}>
                      取消
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="personal__note-body">
                      {note.noteTitle ?? "未命名札记"}
                      {note.noteBody ? ` · ${noteBodyPreview(note.noteBody)}` : ""}
                    </span>
                    <span className="personal__recent-meta">
                      {note.noteStatus} · {new Date(note.updatedAt).toLocaleString("zh-CN")}
                    </span>
                    {/* PER-017/019：关联可见性 = 展示本人札记指向的源对象与精确修订；仅指向，不读取源内容、不构成授权。 */}
                    <span className="personal__recent-meta">
                      关联源对象：{note.targetSourceType ?? "未提供"}@{note.targetSourceId ? note.targetSourceId.slice(0, 8) : "—"}
                      {note.targetSourceRevision ? ` · 修订 ${note.targetSourceRevision.slice(0, 8)}` : ""}
                      （仅指向修订，不代表可读取依据或授权）
                    </span>
                    <button type="button" className="personal__link-btn" disabled={busy} onClick={() => startEdit(note)}>
                      编辑
                    </button>
                    <button type="button" className="personal__link-btn" disabled={busy} onClick={() => removeNote(note)}>
                      删除
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
          {notes.length > 5 && (
            <button type="button" className="personal__link-btn" onClick={() => setNotesExpanded((v) => !v)}>
              {notesExpanded ? "收起" : `查看全部 ${notes.length} 条札记`}
            </button>
          )}
        </>
      )}
      <p className="personal__empty-note">
        札记当前只保存一个源对象修订引用（target_ref）；札记多对象关联（PER-019）与札记依据查看（PER-020）
        在能力级证据补齐前保持 HOLD，不把引用当作读取依据或授权，也不据此回读源内容。
      </p>
      {creating ? (
        <div className="personal__access-form">
          <p className="personal__empty-note">新建札记关联本人作品的精确修订（无需手填 UUID）。</p>
          {sourceOptions.length === 0 ? (
            <p className="personal__empty-note">当前账号没有可选的作品修订；请先在 Studio 创建作品修订。</p>
          ) : (
            <label className="personal__access-field">
              <span>关联作品修订</span>
              <select
                value={newSourceKey}
                onChange={(e) => setNewSourceKey(e.target.value)}
                aria-label="札记关联作品修订"
              >
                <option value="">请选择作品修订</option>
                {sourceOptions.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="personal__access-field">
            <span>标题</span>
            <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} aria-label="新札记标题" />
          </label>
          <label className="personal__access-field">
            <span>正文</span>
            <textarea value={newBody} onChange={(e) => setNewBody(e.target.value)} rows={3} aria-label="新札记正文" />
          </label>
          <button
            type="button"
            className="personal__access-send"
            disabled={busy || !newSourceKey || !newBody.trim()}
            onClick={createNote}
          >
            {busy ? "写入中…" : "写入札记"}
          </button>
          <button type="button" className="personal__link-btn" disabled={busy} onClick={() => setCreating(false)}>
            取消
          </button>
        </div>
      ) : (
        <button type="button" className="personal__link-btn" onClick={() => setCreating(true)}>
          新建札记
        </button>
      )}
    </div>
  );
}

/** 真实数据面板：读取失败时显示「—」与失败说明，绝不把失败当成 0 条。 */
function LiveDataPanel({
  id,
  title,
  sub,
  failed,
  count,
  children,
}: {
  id: string;
  title: string;
  sub: string;
  failed: boolean;
  count: number;
  children: ReactNode;
}) {
  return (
    <section className="personal__panel-card" aria-labelledby={id}>
      <div className="personal__panel-head">
        <div>
          <h2 className="personal__panel-title" id={id}>
            {title}
          </h2>
          <p className="personal__panel-sub">{sub}</p>
        </div>
        <span className="personal__panel-count">{failed ? "—" : count}</span>
      </div>
      {failed ? (
        <div className="personal__hold-block">
          <span className="personal__status">读取失败 · 可重试</span>
          <p className="personal__hold-note">
            服务这次没有返回数据，这里不把它当作「0 条」；可点页面顶部提示里的「重试读取」重新获取。
          </p>
        </div>
      ) : (
        children
      )}
    </section>
  );
}

// MOH-005 / PD-03：账号级偏好编辑器。唯一真源 /api/personal/preferences；
// 只有用户显式保存才写入；无变化不递增版本；版本冲突不覆盖；变更记录可查看与恢复。
function preferenceStateSummary(state: Record<string, unknown> | null | undefined): string {
  if (!state) return "—";
  const audio = state.audio_muted === true ? "静音开" : "静音关";
  const hints = state.proactive_hints_enabled === true ? "主动提示开" : "主动提示关";
  const promptTypes = (state.prompt_types ?? {}) as Record<string, unknown>;
  const types = `研究建议${promptTypes.research_suggestion === false ? "关" : "开"} / 一般主动提示${promptTypes.general_proactive === false ? "关" : "开"}`;
  return `${audio} · ${hints} · ${types}`;
}

function LivePreferencesManager({
  preferences,
  events,
  persisted,
  onChanged,
  onPreferencesApplied,
}: {
  preferences: LivePreferenceRow;
  events: LivePreferenceEventRow[];
  persisted: boolean;
  onChanged: () => void;
  onPreferencesApplied: (preferences: LivePreferenceRow, event: LivePreferenceEventRow | null) => void;
}) {
  const [base, setBase] = useState<LivePreferenceRow>(preferences);
  const [audioMuted, setAudioMuted] = useState(preferences.audioMuted);
  const [hintsEnabled, setHintsEnabled] = useState(preferences.proactiveHintsEnabled);
  const [researchSuggestions, setResearchSuggestions] = useState(preferences.promptTypes.research_suggestion);
  const [generalProactive, setGeneralProactive] = useState(preferences.promptTypes.general_proactive);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 服务端版本推进（本页保存、其他设备修改后重读）时，以服务端值为准重置表单。
  useEffect(() => {
    if (preferences.rowVersion === base.rowVersion) return;
    setBase(preferences);
    setAudioMuted(preferences.audioMuted);
    setHintsEnabled(preferences.proactiveHintsEnabled);
    setResearchSuggestions(preferences.promptTypes.research_suggestion);
    setGeneralProactive(preferences.promptTypes.general_proactive);
  }, [preferences, base.rowVersion]);

  const dirty =
    audioMuted !== base.audioMuted
    || hintsEnabled !== base.proactiveHintsEnabled
    || researchSuggestions !== base.promptTypes.research_suggestion
    || generalProactive !== base.promptTypes.general_proactive;

  function newIdempotencyKey(): string | undefined {
    return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : undefined;
  }

  function notifyHostPreferencesChanged() {
    if (typeof window !== "undefined") window.dispatchEvent(new Event("mohen:account-preferences-changed"));
  }

  async function savePreferences() {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch("/api/personal/preferences", {
        method: "PUT",
        cache: "no-store",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          expected_version: base.rowVersion,
          audio_muted: audioMuted,
          proactive_hints_enabled: hintsEnabled,
          prompt_types: { research_suggestion: researchSuggestions, general_proactive: generalProactive },
          idempotency_key: newIdempotencyKey(),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean; reason?: string; changed?: boolean; preferences?: LivePreferenceRow;
      };
      if (!res.ok || body.ok !== true) {
        if (body.reason === "VERSION_CONFLICT") {
          setError("偏好未保存：账号偏好已在其他位置更新（版本冲突）。已重新读取最新版本，请确认后再保存。");
          onChanged();
        } else if (body.reason === "PREFERENCE_NOT_ALLOWED") {
          setError("偏好未保存：任务、审批、安全与治理通知始终送达，不能通过偏好关闭。");
        } else {
          setError(`偏好未保存（${body.reason ?? `HTTP ${res.status}`}）`);
        }
        return;
      }
      if (body.preferences) {
        const saved = body.preferences;
        setBase(saved);
        setAudioMuted(saved.audioMuted);
        setHintsEnabled(saved.proactiveHintsEnabled);
        setResearchSuggestions(saved.promptTypes.research_suggestion);
        setGeneralProactive(saved.promptTypes.general_proactive);
      }
      if (body.changed === true) {
        setNotice(`偏好已保存到账号（版本 ${body.preferences?.rowVersion ?? "?"}）。临时覆盖不会改变账号设置。`);
      } else {
        setNotice(`偏好没有变化，版本保持 ${body.preferences?.rowVersion ?? base.rowVersion}（未递增）。`);
      }
      notifyHostPreferencesChanged();
      if (body.preferences) {
        onPreferencesApplied(body.preferences, ((body as { event?: LivePreferenceEventRow | null }).event) ?? null);
      }
    } catch {
      setError("偏好未保存（网络错误）；账号级偏好没有被修改。");
    } finally {
      setBusy(false);
    }
  }

  async function restoreVersion(targetVersion: number) {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch("/api/personal/preferences/restore", {
        method: "POST",
        cache: "no-store",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          target_version: targetVersion,
          expected_version: base.rowVersion,
          idempotency_key: newIdempotencyKey(),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean; reason?: string; changed?: boolean; preferences?: LivePreferenceRow;
      };
      if (!res.ok || body.ok !== true) {
        if (body.reason === "VERSION_CONFLICT") {
          setError("未恢复：账号偏好版本已变化，已重新读取最新版本。");
          onChanged();
        } else {
          setError(`未恢复（${body.reason ?? `HTTP ${res.status}`}）`);
        }
        return;
      }
      if (body.preferences) {
        const saved = body.preferences;
        setBase(saved);
        setAudioMuted(saved.audioMuted);
        setHintsEnabled(saved.proactiveHintsEnabled);
        setResearchSuggestions(saved.promptTypes.research_suggestion);
        setGeneralProactive(saved.promptTypes.general_proactive);
      }
      if (body.changed === true) {
        setNotice(`已恢复到版本 ${targetVersion} 的状态（新版本 ${body.preferences?.rowVersion ?? "?"}，恢复事件已记录）。`);
      } else {
        setNotice(`当前状态已与版本 ${targetVersion} 一致，未递增版本。`);
      }
      notifyHostPreferencesChanged();
      if (body.preferences) {
        onPreferencesApplied(body.preferences, ((body as { event?: LivePreferenceEventRow | null }).event) ?? null);
      }
    } catch {
      setError("未恢复（网络错误）；账号级偏好没有被修改。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="personal__access-form">
      {notice && <p className="personal__access-ok" role="status">{notice}</p>}
      {error && <p className="personal__access-err" role="alert">{error}</p>}
      <p className="personal__empty-note" role="status">
        {persisted
          ? `账号级偏好已持久化（版本 ${base.rowVersion}）`
          : "尚未保存到账号：当前展示既有产品默认配置（未持久化，不声称跨设备同步）"}
        {base.updatedAt ? ` · 最近更新 ${new Date(base.updatedAt).toLocaleString("zh-CN")}` : ""}
      </p>
      <label className="personal__access-field">
        <span>静音音频输出（audio_muted）—— 只控制声音，不关闭视觉提示</span>
        <input
          type="checkbox"
          checked={audioMuted}
          onChange={(e) => setAudioMuted(e.target.checked)}
          aria-label="静音音频输出"
        />
      </label>
      <label className="personal__access-field">
        <span>允许主动轻提示（proactive_hints_enabled）—— 只控制墨痕主动发起的提示，不影响你主动发起的对话或任务</span>
        <input
          type="checkbox"
          checked={hintsEnabled}
          onChange={(e) => setHintsEnabled(e.target.checked)}
          aria-label="允许主动轻提示"
        />
      </label>
      <label className="personal__access-field">
        <span>研究建议</span>
        <input
          type="checkbox"
          checked={researchSuggestions}
          onChange={(e) => setResearchSuggestions(e.target.checked)}
          aria-label="研究建议"
        />
      </label>
      <label className="personal__access-field">
        <span>一般主动提示</span>
        <input
          type="checkbox"
          checked={generalProactive}
          onChange={(e) => setGeneralProactive(e.target.checked)}
          aria-label="一般主动提示"
        />
      </label>
      <p className="personal__empty-note">
        始终送达（不可关闭）：任务通知、审批通知、安全 / 权限 / 治理通知。
      </p>
      <button type="button" className="personal__access-send" disabled={busy || !dirty} onClick={savePreferences}>
        {busy ? "保存中…" : "保存账号偏好"}
      </button>
      <h3 className="personal__panel-sub">变更记录与恢复</h3>
      {events.length === 0 ? (
        <p className="personal__empty-note">还没有保存过账号级偏好；首次保存后会记录版本与来源。</p>
      ) : (
        <ul className="personal__note-list">
          {events.map((event) => (
            <li key={event.eventId} className="personal__note">
              <span className="personal__note-body">
                版本 {event.rowVersion} · {event.changeSource === "USER_RESTORE"
                  ? `恢复自版本 ${event.restoredFromVersion ?? "?"}`
                  : "用户修改"} · {preferenceStateSummary(event.afterState)}
              </span>
              <span className="personal__recent-meta">{new Date(event.changedAt).toLocaleString("zh-CN")}</span>
              {event.rowVersion !== base.rowVersion && (
                <button
                  type="button"
                  className="personal__link-btn"
                  disabled={busy}
                  onClick={() => restoreVersion(event.rowVersion)}
                >
                  恢复到此版本
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface ExportCategoryView {
  key: string;
  label: string;
  description: string;
  formats: string[];
  itemCount: number;
}
interface ExportPreviewView {
  policyVersion: string;
  validityDays: number;
  categories: ExportCategoryView[];
  exclusions: Array<{ key: string; reason: string; detail: string }>;
  unavailableCategories: Array<{ key: string; label: string; reason: string; detail: string }>;
  sourceRevisions: Array<{ ref: string }>;
  sourceRevisionsTruncated: boolean;
}
interface ExportRowView {
  exportId: string;
  status: string;
  categories: string[];
  packageSha256: string | null;
  packageSizeBytes: number | null;
  temporaryCopyState: string;
  expiresAt: string;
  revokedAt: string | null;
  revocationReason: string | null;
  purgedAt: string | null;
  failureReason: string | null;
  rowVersion: number;
  createdAt: string;
}
interface DeletionPreviewView {
  previewDigest: string;
  scope: string;
  targetType: string | null;
  targetId: string | null;
  target: { type?: string; label?: string | null } | null;
  estimatedDeletions: Record<string, number>;
  willProcess: {
    grantsToRevoke: Array<{ grantId: string; status: string; purposeCode: string }>;
    exportPackagesToPurge: number;
    cacheDerivedCopies: { count: number; detail: string };
  };
  impact: { blockedWhole: boolean; skippedCategories: string[]; exportsHeld: boolean; heldScopes: string[] };
  holds: Array<{ holdId: string; holdType: string; scope: string; reason: string; authorityRef: string; placedBy: string }>;
  retained: Array<{ key: string; label: string; count: number; basis: string; reviewPath: string }>;
  backupNotice: { status: string; detail: string; reviewPath: string };
  sourceObjects: { action: string; detail: string };
  unsupported: Array<{ label: string; reason: string; detail: string; reviewPath: string }>;
  confirmationInstruction: string;
}
interface DeletionRowView {
  deletionId: string;
  scope: string;
  targetType: string | null;
  targetId: string | null;
  status: string;
  previewSummary: Record<string, unknown>;
  result: Record<string, unknown>;
  rowVersion: number;
  createdAt: string;
  completedAt: string | null;
}

function makeIdempotencyKey(): string | undefined {
  return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : undefined;
}

const DELETION_STATUS_LABEL: Record<string, string> = {
  COMPLETED: "已完成",
  PARTIAL: "部分完成（有暂留/保留例外）",
  BLOCKED: "被 LegalHold / RetentionHold 阻断",
  FAILED: "执行失败（已回滚，可重试）",
};

const EXPORT_STATUS_LABEL: Record<string, string> = {
  READY: "可下载",
  REVOKED: "已撤销",
  EXPIRED: "已到期并清理",
  FAILED: "生成失败",
};

function LiveExportManager() {
  const [preview, setPreview] = useState<ExportPreviewView | null>(null);
  const [exports, setExports] = useState<ExportRowView[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [tokens, setTokens] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const [previewRes, listRes] = await Promise.all([
      fetch("/api/personal/exports/preview", { cache: "no-store", credentials: "same-origin" }),
      fetch("/api/personal/exports", { cache: "no-store", credentials: "same-origin" }),
    ]);
    const previewBody = (await previewRes.json().catch(() => ({}))) as Partial<ExportPreviewView> & { reason?: string };
    if (previewRes.ok && Array.isArray(previewBody.categories)) {
      setPreview(previewBody as ExportPreviewView);
      setSelected((previous) => {
        if (previous.size > 0) return previous;
        return new Set((previewBody.categories ?? []).map((item) => item.key));
      });
    } else {
      setError(`导出预览读取失败（${previewBody.reason ?? `HTTP ${previewRes.status}`}）`);
    }
    const listBody = (await listRes.json().catch(() => ({}))) as { ok?: boolean; exports?: ExportRowView[]; reason?: string };
    if (listRes.ok && listBody.ok === true) {
      setExports(listBody.exports ?? []);
    } else {
      setError(`导出记录读取失败（${listBody.reason ?? `HTTP ${listRes.status}`}）`);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function toggleCategory(key: string) {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  async function createExport() {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch("/api/personal/exports", {
        method: "POST",
        cache: "no-store",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ categories: [...selected], idempotency_key: makeIdempotencyKey() }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean; reason?: string; export?: ExportRowView; downloadToken?: string | null;
        downloadPath?: string | null; validityDays?: number;
      };
      if (!res.ok || body.ok !== true) {
        setError(`导出生成失败（${body.reason ?? `HTTP ${res.status}`}）；未生成可下载包，已记录失败回执。`);
        await refresh();
        return;
      }
      if (body.export && body.downloadToken) {
        setTokens((previous) => ({ ...previous, [body.export!.exportId]: body.downloadToken as string }));
      }
      setNotice(`导出包已生成（ZIP + Manifest），默认有效期 ${body.validityDays ?? 7} 天；到期或撤销后服务端临时副本会清空。`);
      await refresh();
    } catch {
      setError("导出请求失败（网络错误）；未生成可下载包。");
    } finally {
      setBusy(false);
    }
  }

  async function downloadExport(exportId: string) {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      let token = tokens[exportId];
      if (!token) {
        const credentialRes = await fetch(`/api/personal/exports/${exportId}/credential`, {
          method: "POST", cache: "no-store", credentials: "same-origin",
        });
        const credentialBody = (await credentialRes.json().catch(() => ({}))) as { ok?: boolean; token?: string; reason?: string };
        if (!credentialRes.ok || credentialBody.ok !== true || !credentialBody.token) {
          setError(`无法签发下载凭据（${credentialBody.reason ?? `HTTP ${credentialRes.status}`}）`);
          await refresh();
          return;
        }
        token = credentialBody.token;
        setTokens((previous) => ({ ...previous, [exportId]: token as string }));
      }
      const res = await fetch(`/api/personal/exports/${exportId}/download?token=${encodeURIComponent(token)}`, {
        cache: "no-store", credentials: "same-origin",
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { reason?: string };
        setError(`下载被拒绝（${body.reason ?? `HTTP ${res.status}`}）`);
        setTokens((previous) => {
          const next = { ...previous };
          delete next[exportId];
          return next;
        });
        await refresh();
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `mohen-personal-export-${exportId}.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice(`已开始下载导出包（${Math.round(blob.size / 1024)} KB）；下载回执已记录。`);
      await refresh();
    } catch {
      setError("下载失败（网络错误）；未记录成功下载。");
    } finally {
      setBusy(false);
    }
  }

  async function revokeExport(row: ExportRowView) {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch(`/api/personal/exports/${row.exportId}/revoke`, {
        method: "POST",
        cache: "no-store",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reason: "用户提前撤销导出", expected_version: row.rowVersion }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; reason?: string };
      if (!res.ok || body.ok !== true) {
        setError(`撤销失败（${body.reason ?? `HTTP ${res.status}`}）`);
      } else {
        setNotice("导出已撤销：服务端临时 ZIP 副本已清空，此前的下载凭据立即失效。");
        setTokens((previous) => {
          const next = { ...previous };
          delete next[row.exportId];
          return next;
        });
      }
      await refresh();
    } catch {
      setError("撤销请求失败（网络错误）。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="personal__access-form">
      {notice && <p className="personal__access-ok" role="status">{notice}</p>}
      {error && <p className="personal__access-err" role="alert">{error}</p>}
      <p className="personal__empty-note">
        PER-022 / PD-02：只导出你本人有权导出的 Personal 数据类别。导出前可查看范围、源 Revision、排除项及原因；
        导出包为 ZIP 容器 + Manifest（JSON/CSV/Markdown），仅提供同主体私有、可撤销、可审计的下载入口，默认有效期 7 天。
        来源业务对象只输出 TypedRef@Revision 与最小摘要，不复制源原件、他人数据或未授权内容。
      </p>
      {!preview ? (
        <p className="personal__empty-note">正在读取导出范围预览…</p>
      ) : (
        <>
          <fieldset className="personal__access-form">
            <legend>选择导出类别（预览中的数量为当前有效记录）</legend>
            {preview.categories.map((category) => (
              <label key={category.key} className="personal__access-field">
                <span>
                  {category.label}（{category.key}）· {category.itemCount} 项 · 格式 {category.formats.join("/")}
                  <br />
                  <span className="personal__recent-meta">{category.description}</span>
                </span>
                <input
                  type="checkbox"
                  checked={selected.has(category.key)}
                  onChange={() => toggleCategory(category.key)}
                  aria-label={`选择导出类别 ${category.label}`}
                />
              </label>
            ))}
          </fieldset>
          <button
            type="button"
            className="personal__access-send"
            disabled={busy || selected.size === 0}
            onClick={() => void createExport()}
          >
            {busy ? "处理中…" : "生成导出包（ZIP + Manifest）"}
          </button>
          <h3 className="personal__panel-sub">排除项与原因</h3>
          <ul className="personal__note-list">
            {preview.exclusions.map((item) => (
              <li key={item.key} className="personal__note">
                <span className="personal__note-body">[{item.reason}] {item.detail}</span>
              </li>
            ))}
            {preview.unavailableCategories.map((item) => (
              <li key={item.key} className="personal__note">
                <span className="personal__note-body">[{item.reason}] {item.label}：{item.detail}</span>
              </li>
            ))}
          </ul>
          <h3 className="personal__panel-sub">
            源 Revision（{preview.sourceRevisions.length}{preview.sourceRevisionsTruncated ? "+" : ""}）
          </h3>
          {preview.sourceRevisions.length === 0 ? (
            <p className="personal__empty-note">当前没有可列出的来源对象修订引用。</p>
          ) : (
            <ul className="personal__note-list">
              {preview.sourceRevisions.slice(0, 20).map((item) => (
                <li key={item.ref} className="personal__note">
                  <span className="personal__note-body">{item.ref}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <h3 className="personal__panel-sub">我的导出记录</h3>
      {exports.length === 0 ? (
        <p className="personal__empty-note">还没有导出记录。</p>
      ) : (
        <ul className="personal__note-list">
          {exports.map((row) => (
            <li key={row.exportId} className="personal__note">
              <span className="personal__note-body">
                {EXPORT_STATUS_LABEL[row.status] ?? row.status} · 类别 [{row.categories.join(", ")}] · 创建 {new Date(row.createdAt).toLocaleString("zh-CN")}
                {" · "}有效期至 {new Date(row.expiresAt).toLocaleString("zh-CN")}
                {row.packageSizeBytes != null ? ` · ${Math.round(row.packageSizeBytes / 1024)} KB` : ""}
                {row.packageSha256 ? ` · SHA-256 ${row.packageSha256.slice(0, 12)}…` : ""}
                {` · 临时副本：${row.temporaryCopyState === "PRESENT" ? "存在（到期/撤销后清空）" : "已清空"}`}
                {row.revocationReason ? ` · 撤销原因：${row.revocationReason}` : ""}
                {row.failureReason ? ` · 失败原因：${row.failureReason}` : ""}
              </span>
              <span className="personal__recent-meta">
                <button
                  type="button"
                  className="personal__link-btn"
                  disabled={busy || row.status !== "READY"}
                  onClick={() => void downloadExport(row.exportId)}
                >
                  下载导出包
                </button>
                <button
                  type="button"
                  className="personal__link-btn"
                  disabled={busy || row.status !== "READY"}
                  onClick={() => void revokeExport(row)}
                >
                  撤销并清理临时副本
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function LiveDeletionManager({ live }: { live: LivePersonalData }) {
  const [scope, setScope] = useState<"ITEM" | "PERSONAL_SPACE">("ITEM");
  const [itemKey, setItemKey] = useState("");
  const [preview, setPreview] = useState<DeletionPreviewView | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deletions, setDeletions] = useState<DeletionRowView[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const itemOptions = [
    ...live.saves.map((item) => ({ value: `SAVE:${item.id}`, label: `收藏 · ${item.labelSnapshot ?? item.id}` })),
    ...live.collections.map((item) => ({ value: `COLLECTION:${item.id}`, label: `专题集 · ${item.title}` })),
    ...live.notes.map((item) => ({ value: `ACTION_NOTE:${item.id}`, label: `研究记录（札记）· ${item.noteTitle ?? item.id}` })),
    ...live.tags.map((item) => ({ value: `TAG:${item.id}`, label: `标签 · ${item.tagName}` })),
  ];

  const refreshList = useCallback(async () => {
    const res = await fetch("/api/personal/deletions", { cache: "no-store", credentials: "same-origin" });
    const body = (await res.json().catch(() => ({}))) as { ok?: boolean; deletions?: DeletionRowView[]; reason?: string };
    if (res.ok && body.ok === true) setDeletions(body.deletions ?? []);
    else setError(`删除记录读取失败（${body.reason ?? `HTTP ${res.status}`}）`);
  }, []);

  useEffect(() => {
    void refreshList();
  }, [refreshList]);

  function resetPreview() {
    setPreview(null);
    setConfirmed(false);
    setConfirmText("");
  }

  async function loadPreview() {
    setBusy(true);
    setNotice(null);
    setError(null);
    resetPreview();
    try {
      const query = new URLSearchParams({ scope });
      if (scope === "ITEM") {
        const [targetType, targetId] = itemKey.split(":");
        if (!targetType || !targetId) {
          setError("请先选择要删除的单个对象。");
          return;
        }
        query.set("target_type", targetType);
        query.set("target_id", targetId);
      }
      const res = await fetch(`/api/personal/deletions/preview?${query.toString()}`, {
        cache: "no-store", credentials: "same-origin",
      });
      const body = (await res.json().catch(() => ({}))) as Partial<DeletionPreviewView> & { ok?: boolean; reason?: string };
      if (!res.ok || body.ok !== true) {
        setError(`范围预览失败（${body.reason ?? `HTTP ${res.status}`}）`);
        return;
      }
      setPreview(body as DeletionPreviewView);
    } catch {
      setError("范围预览请求失败（网络错误）。");
    } finally {
      setBusy(false);
    }
  }

  async function executeDeletion() {
    if (!preview) return;
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const payload: Record<string, unknown> = {
        scope: preview.scope,
        preview_digest: preview.previewDigest,
        confirm: true,
        confirmation_text: confirmText.trim(),
        idempotency_key: makeIdempotencyKey(),
      };
      if (preview.scope === "ITEM") {
        payload.target_type = preview.targetType;
        payload.target_id = preview.targetId;
      }
      const res = await fetch("/api/personal/deletions", {
        method: "POST",
        cache: "no-store",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean; reason?: string; deletion?: DeletionRowView; receipt?: { receiptType?: string };
      };
      if (body.deletion) {
        const status = body.deletion.status;
        const message = `删除结果：${DELETION_STATUS_LABEL[status] ?? status}（回执 ${body.receipt?.receiptType ?? "—"}）。`;
        if (res.ok && body.ok === true) setNotice(message);
        else setError(`${message} 原因：${body.reason ?? `HTTP ${res.status}`}`);
      } else {
        setError(`删除请求失败（${body.reason ?? `HTTP ${res.status}`}）`);
      }
      resetPreview();
      await refreshList();
    } catch {
      setError("删除请求失败（网络错误）；范围状态未确认，请刷新记录核对。");
    } finally {
      setBusy(false);
    }
  }

  async function retryDeletion(row: DeletionRowView) {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch(`/api/personal/deletions/${row.deletionId}/retry`, {
        method: "POST",
        cache: "no-store",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ idempotency_key: makeIdempotencyKey() }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean; reason?: string; deletion?: DeletionRowView; receipt?: { receiptType?: string; detail?: Record<string, unknown> };
      };
      if (body.deletion) {
        const status = body.deletion.status;
        const outcome = String(body.receipt?.detail?.outcome ?? status);
        setNotice(`重试结果：${DELETION_STATUS_LABEL[outcome] ?? outcome}（回执 ${body.receipt?.receiptType ?? "RETRY"}）。`);
      } else {
        setError(`重试失败（${body.reason ?? `HTTP ${res.status}`}）`);
      }
      await refreshList();
    } catch {
      setError("重试请求失败（网络错误）。");
    } finally {
      setBusy(false);
    }
  }

  const blocked = preview?.impact.blockedWhole === true;

  return (
    <div className="personal__access-form">
      {notice && <p className="personal__access-ok" role="status">{notice}</p>}
      {error && <p className="personal__access-err" role="alert">{error}</p>}
      <p className="personal__empty-note">
        PER-023 / PD-08：删除分为单对象（收藏/专题集/研究记录/标签）与整个 Personal 空间；账户停用/注销属于身份服务，
        不在本服务范围并单独列示。执行前必须查看范围预览并二次确认；执行顺序为：先撤销未终结 Grant（阻断新消费）→
        按依赖顺序不可逆清除 Personal 自有对象/关系/偏好 → 撤销并清理导出临时包；来源业务对象、项目原件、证据链、
        发布指针与其他用户数据不会被删除。LegalHold / RetentionHold、备份周期与最小审计分别列示，不以单一成功掩盖。
      </p>
      <label className="personal__access-field">
        <span>删除范围</span>
        <select
          value={scope}
          onChange={(e) => {
            setScope(e.target.value === "PERSONAL_SPACE" ? "PERSONAL_SPACE" : "ITEM");
            resetPreview();
          }}
          aria-label="删除范围"
        >
          <option value="ITEM">单个对象（收藏 / 专题集 / 研究记录 / 标签）</option>
          <option value="PERSONAL_SPACE">整个 Personal 空间</option>
        </select>
      </label>
      {scope === "ITEM" && (
        <label className="personal__access-field">
          <span>选择要删除的对象</span>
          <select
            value={itemKey}
            onChange={(e) => {
              setItemKey(e.target.value);
              resetPreview();
            }}
            aria-label="选择要删除的对象"
          >
            <option value="">请选择…</option>
            {itemOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
      )}
      <button
        type="button"
        className="personal__access-send"
        disabled={busy || (scope === "ITEM" && !itemKey)}
        onClick={() => void loadPreview()}
      >
        {busy ? "读取中…" : "查看删除范围预览"}
      </button>

      {preview && (
        <div className="personal__hold-block">
          <h3 className="personal__panel-sub">
            范围预览（{preview.scope === "ITEM"
              ? `单对象 ${preview.targetType ?? ""} · ${preview.target?.label ?? preview.targetId ?? ""}`
              : "整个 Personal 空间"}）
          </h3>
          {blocked ? (
            <p className="personal__access-err" role="alert">
              当前存在活动 LegalHold / RetentionHold，整个范围将被阻断（BLOCKED，不执行任何删除）。
              请在下方查看持有依据与复核路径。
            </p>
          ) : preview.impact.skippedCategories.length > 0 || preview.impact.exportsHeld ? (
            <p className="personal__empty-note" role="status">
              部分范围被保留持有暂留：{preview.impact.skippedCategories.join("、") || "无内容类别"}
              {preview.impact.exportsHeld ? " · 导出临时包暂留" : ""}；其余范围可执行，结果为 PARTIAL 并逐项回执。
            </p>
          ) : null}
          <p className="personal__empty-note">
            预计清理 Personal 自有数据：收藏 {preview.estimatedDeletions.saves ?? 0}、专题集 {preview.estimatedDeletions.collections ?? 0}、
            专题集条目 {preview.estimatedDeletions.collectionItems ?? 0}、研究记录 {preview.estimatedDeletions.actionNotes ?? 0}、
            标签 {preview.estimatedDeletions.tags ?? 0}、标签关联 {preview.estimatedDeletions.tagAssignments ?? 0}、
            账号偏好 {preview.estimatedDeletions.preferenceCurrent ?? 0}、偏好变更 {preview.estimatedDeletions.preferenceEvents ?? 0}、
            兴趣主题 {preview.estimatedDeletions.interestTopics ?? 0}、兴趣候选 {preview.estimatedDeletions.interestCandidates ?? 0}、
            兴趣关系 {preview.estimatedDeletions.interestRelations ?? 0}、继续体验索引 {preview.estimatedDeletions.resumeItems ?? 0}、
            个人旅程 {preview.estimatedDeletions.journeys ?? 0}、领域事件 {preview.estimatedDeletions.domainEvents ?? 0}。
          </p>
          <p className="personal__empty-note">
            将撤销未终结授权：{preview.willProcess.grantsToRevoke.length} 条
            {preview.willProcess.grantsToRevoke.length > 0
              ? `（${preview.willProcess.grantsToRevoke.map((grant) => `${grant.purposeCode}/${grant.status}`).join("、")}）`
              : ""}
            ；将撤销并清除导出临时包：{preview.willProcess.exportPackagesToPurge} 个；缓存/派生副本：{preview.willProcess.cacheDerivedCopies.count}（{preview.willProcess.cacheDerivedCopies.detail}）。
          </p>
          {preview.holds.length > 0 && (
            <ul className="personal__note-list">
              {preview.holds.map((hold) => (
                <li key={hold.holdId} className="personal__note">
                  <span className="personal__note-body">
                    [{hold.holdType}] 范围 {hold.scope} · 依据 {hold.authorityRef} · 原因 {hold.reason}（登记 {hold.placedBy}）
                  </span>
                </li>
              ))}
            </ul>
          )}
          <h4 className="personal__panel-sub">可能保留的最小审计（不含正文）</h4>
          <ul className="personal__note-list">
            {preview.retained.map((item) => (
              <li key={item.key} className="personal__note">
                <span className="personal__note-body">
                  {item.label}（{item.count}）：{item.basis} · 复核路径：{item.reviewPath}
                </span>
              </li>
            ))}
          </ul>
          <p className="personal__empty-note">
            备份周期：{preview.backupNotice.status} · {preview.backupNotice.detail}（复核：{preview.backupNotice.reviewPath}）
          </p>
          <p className="personal__empty-note">
            来源对象：{preview.sourceObjects.action} · {preview.sourceObjects.detail}
          </p>
          {preview.unsupported.map((item) => (
            <p key={item.reason} className="personal__empty-note">
              未支持范围 · {item.label}：{item.detail}（复核路径：{item.reviewPath}）
            </p>
          ))}
          <p className="personal__access-err">{preview.confirmationInstruction}</p>
          <label className="personal__access-field">
            <span>我已阅读上述范围与影响，确认执行不可逆删除</span>
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              aria-label="确认执行不可逆删除"
            />
          </label>
          <label className="personal__access-field">
            <span>二次确认：输入“确认删除”</span>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="确认删除"
              aria-label="输入确认文本"
            />
          </label>
          <button
            type="button"
            className="personal__access-send"
            disabled={busy || !confirmed || confirmText.trim().length === 0}
            onClick={() => void executeDeletion()}
          >
            {busy ? "执行中…" : "确认执行删除"}
          </button>
        </div>
      )}

      <h3 className="personal__panel-sub">我的删除记录与回执</h3>
      {deletions.length === 0 ? (
        <p className="personal__empty-note">还没有删除请求记录。</p>
      ) : (
        <ul className="personal__note-list">
          {deletions.map((row) => {
            const deleted = (row.result?.deleted ?? {}) as Record<string, unknown>;
            const grants = (row.result?.grants ?? {}) as Record<string, unknown>;
            const exportsInfo = (row.result?.exports ?? {}) as Record<string, unknown>;
            const skipped = Array.isArray(row.result?.skippedCategories) ? (row.result.skippedCategories as string[]) : [];
            return (
              <li key={row.deletionId} className="personal__note">
                <span className="personal__note-body">
                  {DELETION_STATUS_LABEL[row.status] ?? row.status} · {row.scope}
                  {row.scope === "ITEM" ? ` · ${row.targetType ?? ""}` : ""}
                  {" · "}创建 {new Date(row.createdAt).toLocaleString("zh-CN")}
                  {` · 已删：收藏 ${deleted.saves ?? 0} / 专题集 ${deleted.collections ?? 0} / 条目 ${deleted.collectionItems ?? 0} / 研究记录 ${deleted.actionNotes ?? 0} / 标签 ${deleted.tags ?? 0} / 关联 ${deleted.tagAssignments ?? 0} / 偏好 ${deleted.preferenceCurrent ?? 0} / 偏好事件 ${deleted.preferenceEvents ?? 0}`}
                  {` · 授权撤销 ${grants.revokedCount ?? 0} · 导出临时包清除 ${exportsInfo.purged ?? 0}`}
                  {skipped.length > 0 ? ` · 暂留类别：${skipped.join("、")}` : ""}
                  {row.result?.failedReason ? ` · 失败原因：${String(row.result.failedReason)}` : ""}
                  {row.status === "COMPLETED" ? " · 备份副本等待备份周期清除（未配置自动到期清理）" : ""}
                </span>
                {row.status !== "COMPLETED" && (
                  <span className="personal__recent-meta">
                    <button
                      type="button"
                      className="personal__link-btn"
                      disabled={busy}
                      onClick={() => void retryDeletion(row)}
                    >
                      重试未完成项
                    </button>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/**
 * GL-015 / PER-024：本人撤回自己的 PersonalDataGrant。
 * 复用既有 POST /api/personal/grants/[grantId]/revoke（含 expected_version 并发校验），不新增写服务；
 * 未成功回执一律显示为「未生效」，不把请求发出写成已撤回。
 */
function GrantRevokeControl({ grant, onChanged }: { grant: LiveGrantRow; onChanged: () => void }) {
  const revocable = grant.status === "ACTIVE" || grant.status === "REQUESTED" || grant.status === "SUSPENDED";
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  if (!revocable) return null;

  async function submit() {
    if (busy) return;
    const trimmed = reason.trim();
    if (trimmed.length < 2) {
      setMsg("请填写撤回理由（至少 2 个字）；理由未填不会发出撤回请求。");
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/personal/grants/${grant.grantId}/revoke`, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reason: trimmed, expected_version: grant.grantVersion }),
      });
      const json = (await res.json()) as { ok?: boolean; reason?: string; reason_code?: string };
      if (res.ok && json.ok) {
        setMsg("撤回已生效：后续消费一律拒绝，终态不可恢复。");
        setOpen(false);
        setReason("");
        onChanged();
      } else {
        setMsg(`撤回未生效（${json.reason_code ?? json.reason ?? res.status}）：授权保持原状态，未改写任何字段。`);
      }
    } catch {
      setMsg("撤回请求未达服务端：不视为已撤回，请重试并核对状态。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="personal__grant-revoke">
      {!open ? (
        <button type="button" className="personal__link-btn" onClick={() => { setOpen(true); setMsg(null); }}>
          撤回这项授权
        </button>
      ) : (
        <>
          <p className="personal__grant-note">
            撤回后立即失效、终态不可恢复；提交需带当前授权版本 {grant.grantVersion ?? "—"}，并发变更会被拒绝。
          </p>
          <input
            aria-label="撤回理由"
            placeholder="撤回理由（必填，至少 2 个字）"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <span className="personal__recent-meta" style={{ display: "flex", gap: 8 }}>
            <button type="button" className="personal__link-btn" disabled={busy} onClick={() => void submit()}>
              {busy ? "提交中…" : "确认撤回"}
            </button>
            <button
              type="button"
              className="personal__link-btn"
              disabled={busy}
              onClick={() => { setOpen(false); setReason(""); setMsg(null); }}
            >
              取消
            </button>
          </span>
        </>
      )}
      {msg && <p className="personal__grant-note">{msg}</p>}
    </div>
  );
}

/**
 * GL-015 / PER-024：本人查看该授权的审计事件（复用既有 GET /api/personal/grants/[grantId]/events）。
 * 只读；读取失败与「确实没有事件」分开陈述，事件里没有授权则如实标 NOT_CONNECTED。
 */
function GrantEventsToggle({ grant }: { grant: LiveGrantRow }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"IDLE" | "LOADING" | "READY" | "ERROR">("IDLE");
  const [events, setEvents] = useState<Array<Record<string, unknown>>>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setState("LOADING");
    setError(null);
    try {
      const res = await fetch(`/api/personal/grants/${grant.grantId}/events`, {
        credentials: "same-origin",
        cache: "no-store",
      });
      const json = (await res.json()) as { ok?: boolean; events?: Array<Record<string, unknown>>; reason_code?: string };
      if (res.ok && json.ok && Array.isArray(json.events)) {
        setEvents(json.events);
        setState("READY");
      } else {
        setEvents([]);
        setError(json.reason_code ?? "PERSONAL_SERVICE_UNAVAILABLE");
        setState("ERROR");
      }
    } catch {
      setEvents([]);
      setError("NETWORK_ERROR");
      setState("ERROR");
    }
  }

  return (
    <div className="personal__grant-events">
      {!open ? (
        <button type="button" className="personal__link-btn" onClick={() => { setOpen(true); void load(); }}>
          查看审计事件
        </button>
      ) : (
        <>
          {state === "LOADING" && <p className="personal__grant-note">正在读取该授权的审计事件…</p>}
          {state === "ERROR" && (
            <p className="personal__grant-note">
              审计事件读取失败（{error ?? "PERSONAL_SERVICE_UNAVAILABLE"}）：不当作「没有事件」。
              <button type="button" className="personal__link-btn" onClick={() => void load()}>重试</button>
            </p>
          )}
          {state === "READY" && (events.length === 0
            ? <p className="personal__grant-note">已读取成功：该授权当前没有审计事件记录。</p>
            : (
              <ul className="personal__grant-event-list">
                {events.map((e, i) => (
                  <li key={`${String(e.eventType ?? "event")}-${i}`} className="personal__grant-event">
                    <span className="personal__grant-meta">
                      {String(e.eventType ?? "UNKNOWN")}
                      {e.action ? ` · ${String(e.action)}` : ""}
                      {e.purposeCode ? ` · ${String(e.purposeCode)}` : ""}
                      {e.policyVersion ? ` · 策略 ${String(e.policyVersion)}` : ""}
                      {" · "}{String(e.occurredAt ?? "—")}
                      {e.requestRef ? ` · 引用 ${String(e.requestRef)}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            ))}
          <button type="button" className="personal__link-btn" onClick={() => setOpen(false)}>收起</button>
        </>
      )}
    </div>
  );
}

function LiveControl({
  identity,
  identityState,
  live,
  onRetry,
  onPreferencesApplied,
}: {
  identity: MeUser | null;
  identityState: "LOADING" | "READY" | "ERROR";
  live: LivePersonalData;
  onRetry: () => void;
  onPreferencesApplied: (preferences: LivePreferenceRow, event: LivePreferenceEventRow | null) => void;
}) {
  // 真实服务状态：P-03 兴趣/继续体验/旅程与既有服务按真实读取结果标记；失败或未授权处保持诚实 HOLD。
  const connected = new Set<string>();
  if (live.principal?.principal_status === "ACTIVE") {
    connected.add("favorites");
    connected.add("export");
  }
  if (!live.failures.includes("grants")) connected.add("grant");
  if (!live.failures.includes("interests")) connected.add("interest");
  if (!live.failures.includes("resume")) connected.add("resume");
  if (!live.failures.includes("journeys")) connected.add("journey");
  return (
    <div className="personal__control">
      <section className="personal__control-section" aria-labelledby="personal-identity-heading">
        <h2 className="personal__panel-title" id="personal-identity-heading">
          账户身份
        </h2>
        <p className="personal__panel-desc">
          以下为账户身份展示（来自认证接口，非个人领域数据）。PersonalDataGrant 默认 DENY，
          未授权时不向任何服务提供个人数据。访问门：未登录访问个人空间会转到登录页；只有个人主体状态为 ACTIVE
          的账户可读写个人域，非 ACTIVE 时一律拒绝（PRINCIPAL_MISMATCH）；注册按当前账户与邀请码规则执行。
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
            <dt>账户状态</dt>
            <dd>
              {identityState === "LOADING"
                ? "加载中…"
                : identityState === "READY" && identity
                  ? (identity.account_status ?? "未由身份接口提供")
                  : "身份读取失败"}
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
        {/* PER-021：明确认证身份卡片与 PersonalProfile 的边界，不以 username/email/roles 冒充用户自述档案。 */}
        <p className="personal__hold-note">
          基本资料（PersonalProfile）由独立的 PersonalProfile 契约管理；当前没有接入独立的个人资料服务，
          本区只展示账户身份与个人主体状态，不把 username / email / roles 冒充你自述的个人资料，也不复制账户身份真源。
        </p>
        <p className="personal__hold-note">
          分层表达：Account（账户身份，见上）、Principal（个人主体状态，见上）、AccountStatus（账户状态，见上）、
          ProductLevel（不在本区推断或展示）、Membership（在下方“项目与平台权限”单独呈现）、
          GovernanceGrant（平台治理授权未接入本区）、PersonalDataGrant（见下方“个人数据授权”，默认 DENY）。
          ProductLevel 当前服务/分配状态未接入：不推测等级、不按角色或权限范围映射等级。
        </p>
      </section>

      <section className="personal__control-section" aria-labelledby="personal-preferences-heading">
        <h2 className="personal__panel-title" id="personal-preferences-heading">
          偏好设置（账号级）
        </h2>
        <p className="personal__panel-desc">
          MOH-005 / PD-03：静音只控制音频输出，不关闭视觉提示；主动提示只控制墨痕主动发起的轻提示，
          不影响你主动发起的对话或任务。任务、审批、安全与治理通知始终送达，不能被普通静音或偏好关闭。
          偏好只由你在这里显式保存，不根据点击、停留或浏览自动改变。
        </p>
        {live.failures.includes("preferences") ? (
          <div className="personal__hold-block">
            <span className="personal__status">读取失败 · 可重试</span>
            <p className="personal__hold-note">
              账号级偏好服务这次没有返回数据，不把它当作默认值，也不允许在未知版本上保存。
              <button type="button" className="personal__link-btn" onClick={onRetry}>
                重试读取
              </button>
            </p>
          </div>
        ) : live.state === "LOADING" || !live.preferences ? (
          <p className="personal__empty-note">正在读取账号级偏好…</p>
        ) : (
          <LivePreferencesManager
            preferences={live.preferences}
            events={live.preferenceEvents}
            persisted={live.preferencePersisted}
            onChanged={onRetry}
            onPreferencesApplied={onPreferencesApplied}
          />
        )}
      </section>

      <section className="personal__control-section" aria-labelledby="personal-grants-heading">
        <h2 className="personal__panel-title" id="personal-grants-heading">
          个人数据授权
        </h2>
        <p className="personal__panel-desc">
          默认 DENY：没有生效授权时，任何 Agent 或服务都不能读取你的个人数据。用途与受托方注册表尚未签认，
          因此新的授权申请会被直接拒绝（PURPOSE_NOT_ALLOWED），这是当前的保守行为。
        </p>
        {live.failures.includes("grants") ? (
          <div className="personal__hold-block" aria-label="授权摘要读取失败">
            <span className="personal__status">读取失败 · 可重试</span>
            <p className="personal__hold-note">
              授权摘要这次没有读回来：这既不是「没有授权」，也不能当作空列表；默认仍为 DENY。
              <button type="button" className="personal__link-btn" onClick={onRetry}>
                重试读取
              </button>
            </p>
          </div>
        ) : live.state === "LOADING" ? (
          <p className="personal__empty-note">正在读取授权摘要…</p>
        ) : live.grants.length === 0 ? (
          <p className="personal__empty-note">已读取成功：当前没有任何授权记录（默认 DENY）。</p>
        ) : (
          <ul className="personal__grant-list">
            {live.grants.map((grant) => (
              <li key={grant.grantId} className="personal__grant">
                <span className="personal__grant-body">
                  {grant.granteeType} · {grant.granteeRef} · {grant.purposeCode}
                </span>
                <span className="personal__status">{grant.status}</span>
                <span className="personal__grant-meta">允许动作：{grant.allowedActions.join("、") || "无"}</span>
                {/* REV-G6-01-03：补可见主体/范围/用途/期限/撤权/版本/审计；REQUESTED 不等于 ACTIVE。 */}
                <dl className="personal__grant-detail">
                  <div><dt>数据范围</dt><dd>{grant.scopeMode ?? "未在摘要中提供"}</dd></div>
                  <div><dt>范围明细</dt><dd>{grant.dataScope ? JSON.stringify(grant.dataScope) : "未在摘要中提供"}</dd></div>
                  <div><dt>同意依据</dt><dd>{grant.consentBasis ?? "未在摘要中提供"}</dd></div>
                  <div><dt>签发 Actor</dt><dd>{grant.issuedByActorRef ?? "未在摘要中提供"}{grant.issuedByPrincipalId ? ` · 主体 ${grant.issuedByPrincipalId}` : ""}</dd></div>
                  <div><dt>签发时间</dt><dd>{grant.issuedAt ?? "—"}</dd></div>
                  <div><dt>有效期至</dt><dd>{grant.expiresAt ?? "未设定"}</dd></div>
                  <div><dt>撤权</dt><dd>
                    {grant.revokedAt ? `已撤权 ${grant.revokedAt}${grant.revocationReason ? ` · ${grant.revocationReason}` : ""}` : "未撤权"}
                  </dd></div>
                  <div><dt>策略/授权版本</dt><dd>{grant.policyVersion ?? "—"} / {grant.grantVersion ?? "—"}</dd></div>
                  <div><dt>审计引用</dt><dd>{grant.auditRef ?? "—"}</dd></div>
                </dl>
                {grant.status === "REQUESTED" && (
                  <p className="personal__grant-note">这是授权申请，尚未生效；默认 DENY，不授予任何读取能力。</p>
                )}
                <GrantEventsToggle grant={grant} />
                <GrantRevokeControl grant={grant} onChanged={onRetry} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="personal__control-section" aria-labelledby="personal-privacy-heading">
        <h2 className="personal__panel-title" id="personal-privacy-heading">
          隐私与数据管理（PER-024）
        </h2>
        <p className="personal__panel-desc">
          默认 DENY：个人数据只由你本人的可信会话读取；项目成员关系、平台角色或 Agent 推断都不构成个人数据授权。
          本面板只做透明度说明，不新增接口、不放宽默认 DENY。
        </p>
        <ul className="personal__domains">
          <li className="personal__domain">
            <strong className="personal__domain-code">数据</strong>
            <span className="personal__domain-name">本人私有</span>
            <span className="personal__domain-note">
              收藏、专题集、札记、标签、兴趣、继续体验、旅程、账号级偏好与导出/删除回执均只属于本人，默认仅本人可见；
              札记正文不进入全局墨痕情境或授权令牌。
            </span>
          </li>
          <li className="personal__domain">
            <strong className="personal__domain-code">授权</strong>
            <span className="personal__domain-name">按主体/受托方/用途/范围/动作/期限</span>
            <span className="personal__domain-note">
              PersonalDataGrant 逐请求重验主体、受托方、用途、数据范围、允许动作与期限；未登记用途或受托方、无授权、
              过期、暂停或已撤回一律拒绝，撤回后禁止继续读取、推断、外传或缓存复用；激活端点保持 HOLD（XWK-014
              与用途/受托方注册未签认前维持 DENY/503，503 不算授权成功）。
            </span>
          </li>
          <li className="personal__domain">
            <strong className="personal__domain-code">导出删除</strong>
            <span className="personal__domain-name">仅个人域记录</span>
            <span className="personal__domain-note">
              导出与删除（PER-022/PER-023）只处理个人域记录：删除个人记录不删除源 EXP / Studio / WATCH /
              WorkRevision / 治理审计；LegalHold 阻断、RetentionHold 按类暂留、备份周期与最小审计分别如实呈现。
            </span>
          </li>
          <li className="personal__domain">
            <strong className="personal__domain-code">注销</strong>
            <span className="personal__domain-name">按原合同与准入</span>
            <span className="personal__domain-note">
              账户停用/注销属于身份服务，不在个人空间数据删除范围；当前未实现账户注销流程（ACCOUNT_CLOSURE_NOT_IMPLEMENTED），
              按原合同与准入另行处理，不作虚假完成表示。
            </span>
          </li>
        </ul>
      </section>

      <section className="personal__control-section" aria-labelledby="personal-export-heading">
        <h2 className="personal__panel-title" id="personal-export-heading">
          导出我的个人数据（PER-022 / PD-02）
        </h2>
        <p className="personal__panel-desc">
          用户自选类别 → 查看范围与排除项 → 生成 ZIP+Manifest → 默认 7 天私有可撤销下载；成功、失败、过期、撤销均记录回执。
        </p>
        <LiveExportManager />
      </section>

      <section className="personal__control-section" aria-labelledby="personal-deletion-heading">
        <h2 className="personal__panel-title" id="personal-deletion-heading">
          删除我的个人数据（PER-023 / PD-08）
        </h2>
        <p className="personal__panel-desc">
          单对象或整个 Personal 空间删除：先范围预览与二次确认 → 先撤 Grant 阻断新消费 → 按依赖清理 Personal 自有对象/关系/偏好/导出临时包；
          LegalHold、RetentionHold、备份周期与最小审计分别列示。账户停用/注销不在本服务范围。
        </p>
        <LiveDeletionManager live={live} />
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
        <p className="personal__panel-desc">收藏、专题集、札记与标签已真实接通；账号级偏好（MOH-005 / PD-03）、个人数据导出/删除（PER-022/PER-023 / PD-02/PD-08，含 P-03 六表与 Studio 显式复制的个人副本）与 P-03 兴趣脉络/继续体验/我的旅程已接通真实服务；Studio→Personal 连接（XWK-007）已接通真实服务：默认只做精确修订引用，复制必须由你明确动作且源权利显式允许 retain，删除副本不删除 Studio 源对象；继续体验已启用个人旅程与观看 WATCH 来源（观看经 WATCH 正式 Checkpoint 服务重核，不直连观看表），探索/创作来源显示来源暂不可恢复；Agent 候选生成在 G2 消费链通过前关闭；PersonalDataGrant 激活保持 HOLD（XWK-014 有效授权未证前默认 DENY，503 不算成功）。</p>
        <ul className="personal__services">
          {PERSONAL_SERVICES.map((service) => (
            <li key={service.key} className="personal__service">
              <strong className="personal__service-name">{service.label}</strong>
              <span className="personal__status">
                {connected.has(service.key)
                  ? (service.status === "PARTIAL" ? `部分接通 · ${service.label}` : `已接通 · ${service.label}`)
                  : `未接入 HOLD · ${service.holdId}`}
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
