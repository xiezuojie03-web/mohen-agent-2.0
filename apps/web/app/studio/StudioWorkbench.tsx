"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { AgentDecision, Material } from "@mohen/agent-runtime";
import { humanEpistemic } from "../experience/jinze-water-net/humanLabels";
import type { Beat, DirectorPlan, WorkPanels, H1Finding } from "../../lib/studio-creation";
import {
  compareDirectorDecisions,
  normalizeDirectorDecisions,
  type DirectorDecision,
} from "../../lib/director-decisions";
import { STAGE_LABELS, deriveActiveStage, deriveUGates } from "../../lib/studio-ugates";
import {
  normalizeResearchBrief,
  researchBriefFingerprint,
  rawBriefFromForm,
  briefMetaFromNormalized,
  EMPTY_BRIEF_META,
  STRUCTURED_BRIEF_FIELD_LABELS,
  RESEARCH_CONSTRAINT_LABELS,
  MAX_USER_BUDGET_CEILING,
  type NormalizedResearchBrief,
  type StructuredBriefFieldKey,
  type ResearchConstraints,
  type BriefMetaState,
} from "../../lib/studio-research-brief";
import {
  OBSERVATION_KINDS,
  buildObservationWriteRequest,
  buildResearchCollectionWriteRequest,
  projectRightsDecisions,
  type ObservationKind,
  type StudioBoundOriginal,
} from "../../lib/studio-observation-archive";
import { notifyWorkfaceContextChange, registerWorkfaceAdapterIfAbsent } from "../lib/mohen/adapter-contract";
import {
  DLG008_STAGE_RESPONSIBILITY,
  type Dlg008FailureNavigation,
  type Dlg008Stage,
} from "../../lib/studio-dlg008-recovery";
import { subscribeLiveTaskState } from "../lib/mohen/live-task-store";
import { subscribeHostTaskSync } from "../lib/mohen/host-task-sync";
import type { TypedRefV1 } from "../lib/mohen/types";
import { useMohenHost } from "../lib/mohen/host-context";
import { isDemoMode } from "../lib/mohen/demo/demo-session";
import { DEMO_WORKBENCH_DISCLAIMER, demoFetch, readStudioDemoSnapshot, setDemoStudioDirectionReturned, setDemoStudioGateMarks } from "../lib/mohen/demo/workface-demo-api";

// WP-G1-07：13类资产只读投影行。只投影真源返回的身份/版本/认识类别/状态字段，
// 不据 payload 在前端推断权利或资格；九动作 decision 由 references 接口按真源返回。
type StudioAssetRow = {
  asset_id:string;revision_id:string;asset_kind:string;
  epistemic_class?:string;content_state?:string;access_state?:string;
  validation?:{status?:string};revision_no?:number;
  payload?:Record<string,unknown>;
};
// WP-G1-05：受控上传回执。rights_status 恒为 declared_unverified（用户声明≠许可核验/G0）。
type StudioUploadReceipt = {
  original_id:string;asset_id:string;revision_id:string;sha256:string;byte_size:number;
  state:string;rights_status:"declared_unverified";
};
// WP-G1-05：attachments POST 响应包（含失败原因）。显式声明避免内联交叉类型在 TSX 中的解析歧义。
type StudioUploadApiBody = {
  ok?:boolean;reason?:string;original_id?:string;asset_id?:string;revision_id?:string;
  sha256?:string;byte_size?:number;state?:string;rights_status?:string;
};
// STC-06 Batch-06 A18 / WP-G1-05：私有原件清单投影（来源身份、定位、九动作有效权利与登记回执只读）。
type StudioSourceRightsActionView = {action:string;disposition:string;allowed:boolean;evidence_recorded:boolean};
type StudioSourceRightsView = {
  actions:StudioSourceRightsActionView[];allowed_actions:string[];blocked_actions:string[];
  issues:Array<{code:string;detail:string}>;note?:string;
};
type StudioSourceIdentityView = {
  source_id:string;source_version_id:string;provider:string;title:string;source_type:string;
  carrier_type:string;provenance_status:string;content_availability:string;
};
type StudioRegistrationReceiptView = {
  schema:string;original_id:string;project_id:string;source_version_id:string;asset_revision_id:string;
  sha256:string;byte_size:number;content_type:string;source_version_artifact_revision:string;
  artifact_revision:string;bound:boolean;matches_original:boolean;
};
type StudioPrivateSourceView = {
  original_id:string;file_name:string;sha256:string;content_type:string;
  registration_state:"BOUND"|"UNBOUND";source_version_id:string|null;
  source?:StudioSourceIdentityView|null;
  locator?:Array<{key:string;value:string|number|boolean}>;
  locator_verified?:boolean;
  rights?:StudioSourceRightsView;
  registration_receipt?:StudioRegistrationReceiptView|null;
  next_action?:string|null;
};
// WP-G1-05 / STD-R08：原件读取与定位预览回执（只读草稿，不写 ReadUnit）。
type StudioOriginalPreviewView = {
  original_id:string;project_id:string;file_name:string;content_type:string;byte_size:number;
  sha256:string;state:string;registration_state:"BOUND"|"UNBOUND";source_version_id:string|null;
  source:StudioSourceIdentityView|null;locator:Array<{key:string;value:string|number|boolean}>;
  locator_verified:boolean;rights:StudioSourceRightsView;registration_receipt:StudioRegistrationReceiptView|null;
  next_action:string|null;access_view_allowed:boolean;inline_preview_supported:boolean;
  bytes_preview_allowed:boolean;bytes_preview_reason:string|null;read_unit_written:boolean;read_unit_note?:string;
};
// WP-G1-07 / STD-R12：资产版本历史与使用记录（只读回查，不重算权利）。
type StudioAssetRevisionView = {
  revision_id:string;revision_no:number;asset_kind?:string;epistemic_class?:string|null;
  content_state?:string|null;access_state?:string|null;validation?:{status?:string}|null;
  payload?:Record<string,unknown>;created_at?:string;
};
type StudioAssetUseEventView = {
  use_event_id:string;asset_revision_id:string;consumer:string;purpose:string;
  requested_action:string;rights_decision_ref:string|null;created_at:string;
};
type StudioProject = {project_id:string;project_title:string;research_scope?:unknown};
// STC-06 Batch-08 / STD-C05、C06：登记媒资候选卡（只读，逐项 HOLD，不当作已选）。
type StudioMediaCandidateView = {
  assetId?:string;title:string;license:string;author:string;intendedUse:string;
  kind?:string;status?:string;state?:string;selectionState?:string;rightsStatus?:string;
  holdReason?:string;declaredTextOnly?:boolean;revisionId?:null;bindingState?:string;
};
// STC-06 Batch-08 / STD-C12：服务端精确双修订多维比较（只读唯一正文真源）。
type StudioRevisionCompareView = {
  ok:true;work_id:string;
  base:{revision_id:string;revision_no:string;title:string|null;source_table:string;beat_count:number;content_hash:string|null;qualification:string|null;provenance_refs:string[]};
  target:{revision_id:string;revision_no:string;title:string|null;source_table:string;beat_count:number;content_hash:string|null;qualification:string|null;provenance_refs:string[]};
  diff:{
    title_changed:boolean;content_hash_changed:boolean;qualification_changed:boolean;director_plan_changed:boolean;
    beats:{added:number[];removed:number[];changed:number[];unchanged_count:number};
    provenance_refs:{base_only:string[];target_only:string[];identical:boolean};
    media:{base_only:string[];target_only:string[];identical:boolean};
    rights_acknowledged:{base:boolean|null;target:boolean|null;changed:boolean};
  };
};
// STC-06 Batch-08 / STD-D02：服务端交付预检投影（只读，不代判也不签发 Gate）。
type StudioPreflightItemView = {
  code:string;label:string;layer:string;state:"pass"|"hold"|"missing"|"not_connected"|"unavailable";
  detail:string;recovery:string;responsible:string;
};
type StudioPreflightView = {
  ok:true;work_id:string;revision_id:string;revision_no:number;latest_revision_no:number;
  is_latest:boolean;explicit_revision:boolean;items:StudioPreflightItemView[];
  dependencies?:Record<string,string|null>;
  blocking:string[];unverified:string[];submit_ready:boolean;
  checked_at?:string;preflight_digest?:string;note:string;
};
// STC-06 Batch-08 / 02-05·02-06：受控投稿回执与编辑裁决只读投影（不代判资格、不代表发布）。
type StudioSubmissionReceiptView = {
  snapshot_id:string;work_id:string;revision_id:string;revision_no:number|null;created_at:string;
  artifact_revision:string|null;knowledge_gate_audit_id:string|null;publication_eligible:boolean;
  gaps:unknown[];submitted_by:string|null;
};
type StudioEditorialDecisionView = {
  decision_id:string;decision:string;revision_id:string;revision_no:number|null;notes:string;
  decision_at:string;is_current_revision:boolean;rights_gaps:string[];
};
type StudioSubmissionStateView = {
  ok:true;work_id:string;project_id:string;
  latest_revision:{revision_id:string;revision_no:number;title:string;status:string}|null;
  latest_submission:StudioSubmissionReceiptView|null;
  editorial_decision:StudioEditorialDecisionView|null;
  editorial_decisions:StudioEditorialDecisionView[];
  returned_revision:{revision_id:string;revision_no:number|null;notes:string}|null;
  published_revision_id:string|null;note:string;
};
// The existing Runner writes only bounded terminal diagnostics. A D00
// candidate or an empty status is never equivalent to an independent G0 PASS.
type StudioProductionReadback = {
  status:string;
  current_stage:string|null;
  terminal?:{
    stage:string|null;gate_code:string|null;disposition:string;
    independent_gate_audit_id:string|null;
    reason_code:string|null;verification_error:string|null;
  }|null;
};
// D00 执行授权回读：产品内申请—运营批准—消费的真实状态，不是页面自行推断的放行。
type StudioD00AuthorizationReadback = {
  authorization_id:string;
  status:"pending"|"approved"|"rejected"|"revoked"|"expired"|"consumed";
  requested_at:string|null;
  decided_at:string|null;
  decision_reason:string|null;
  revocation_reason:string|null;
  expires_at:string|null;
  consumed_at:string|null;
  run_id:string|null;
  can_renew:boolean;
};

// E-06（B3 §11.5.6 / PDW-00 §9.2.1）：Studio 不实例化局部 Agent、第二消息线程或常驻聊天区。
// 这里只保留「当前研究委托」的单次回执（委托原话、研究判断、缺口、材料、任务编号），
// 不保存对话双方消息，也不构成与全局墨痕并列的第二个协作身份。
type U0ReceiptView = {
  schema?: string;
  receipt_id: string;
  task_id: string;
  project_id?: string;
  brief_asset_id?: string;
  brief_asset_revision_id?: string;
  request_hash?: string;
  confirmed_at?: string;
};

type StructuredGapHistoryView = {
  event: string;
  at: string;
  actor: string;
  basis: string;
  from_status?: string;
  to_status?: string;
  evidence?: Array<{ kind?: string; ref?: string; layer?: string; detail?: string }>;
};

type StructuredGapView = {
  gap_id: string;
  kind: string;
  statement: string;
  missing_condition?: string;
  blocking?: boolean;
  responsibility?: string;
  next_action?: string;
  affected_refs?: string[];
  source_category?: string;
  status: "OPEN" | "RESOLVED";
  close_evidence?: Array<{ kind?: string; ref?: string; layer?: string }>;
  opened_at?: string;
  closed_at?: string;
  reopened_at?: string;
  history?: StructuredGapHistoryView[];
};

/** STD-R14：逐项缺口可展开回查缺失条件、影响对象、时间、关闭依据与自身状态历史。 */
function StructuredGapList({ gaps, ariaLabel }: { gaps: StructuredGapView[]; ariaLabel: string }) {
  return (
    <ul className="studio__receipt-meta" aria-label={ariaLabel}>
      {gaps.map((gap) => (
        <li key={gap.gap_id}>
          <details>
            <summary>
              [{gap.status === "RESOLVED" ? "已关闭" : "未关闭"}] {gap.statement}
              （{gap.kind} · {gap.blocking ? "阻断" : "非阻断"} · 责任：{gap.responsibility ?? "未记录"}
              {gap.next_action ? ` · 下一步：${gap.next_action}` : ""}）
            </summary>
            {gap.source_category && <p className="studio__receipt-meta">来源类别：{gap.source_category}</p>}
            {gap.missing_condition && <p className="studio__receipt-meta">缺失条件：{gap.missing_condition}</p>}
            {gap.affected_refs && gap.affected_refs.length > 0 && (
              <p className="studio__receipt-meta">影响对象：{gap.affected_refs.join("、")}</p>
            )}
            {gap.opened_at && <p className="studio__receipt-meta">打开于：{gap.opened_at}</p>}
            {gap.closed_at && <p className="studio__receipt-meta">关闭于：{gap.closed_at}</p>}
            {gap.reopened_at && <p className="studio__receipt-meta">重开于：{gap.reopened_at}</p>}
            {gap.close_evidence && gap.close_evidence.length > 0 && (
              <p className="studio__receipt-meta">
                关闭证据：{gap.close_evidence.map((e) => `${e.kind ?? "引用"}:${e.ref ?? ""}`).join("、")}
              </p>
            )}
            {gap.history && gap.history.length > 0 && (
              <ol className="studio__receipt-meta">
                {gap.history.map((entry, index) => (
                  <li key={`${gap.gap_id}-h${index}`}>
                    {entry.event} · {entry.at} · 操作者 {entry.actor} · 依据 {entry.basis}
                    {entry.from_status || entry.to_status ? ` · ${entry.from_status ?? ""}→${entry.to_status ?? ""}` : ""}
                    {entry.evidence && entry.evidence.length
                      ? ` · 证据：${entry.evidence.map((e) => `${e.kind ?? "引用"}:${e.ref ?? ""}`).join("、")}`
                      : ""}
                  </li>
                ))}
              </ol>
            )}
          </details>
        </li>
      ))}
    </ul>
  );
}

type DelegationReceipt = {
  brief: string;
  judgement?: string;
  materials?: Material[];
  gaps?: string[];
  clarify?: string | null;
  degraded?: boolean;
  taskRef?: string;
  /** 服务端持久化的 U0 回执（先于 research_started）；前端 U0 确认只由它派生。 */
  u0Receipt?: U0ReceiptView | null;
  /** 提交时表单草稿键；字段/约束改动后与当前草稿键不一致，旧确认立即失效。 */
  confirmedDraftKey?: string;
  gapProjection?: StructuredGapView[] | null;
  briefMissingFields?: string[];
};

function draftBriefKey(question: string, meta: BriefMetaState): { key: string; brief: NormalizedResearchBrief | null } {
  const normalized = normalizeResearchBrief(rawBriefFromForm(question, meta));
  if (normalized.ok) return { key: researchBriefFingerprint(normalized.brief), brief: normalized.brief };
  return { key: "invalid:" + JSON.stringify({ question, ...meta }), brief: null };
}

const TABS = ["分镜与脚本", "故事结构", "画面风格", "配音旁白", "背景音乐"];
// B3 §11.5.2 第3条：五阶段是可操作阶段入口，每项带阶段语义与当前状态。
const STAGE_HINTS = ["目标与范围", "过程与证据", "解释与方向", "结构与修订", "预检与交接"];
const STAGE_ARIA = ["委托：目标与范围", "研究：过程与证据", "认识：解释与方向", "创作：结构与修订", "交付：预检与交接"];
const DRAWER_TABS = [
  { key: "sources", label: "来源资料" },
  { key: "evidence", label: "证据追溯" },
  { key: "assets", label: "13类知识资产" },
  { key: "plans", label: "导演方案" },
] as const;
type DrawerTab = (typeof DRAWER_TABS)[number]["key"];
const EXAMPLES = [
  "寺和桥真的有关系吗？",
  "万安桥和普济桥是什么关系？",
  "我想做一部关于金泽古桥与寺院的作品",
];

// WP-G1-04：用户主动 PAUSE/STOP 与系统 HOLD 分离的显示映射（只读服务端 user_state，不由按钮推断）。
type ResearchUserControlState = "PAUSED" | "STOPPED";
function asUserControlState(value: unknown): ResearchUserControlState | undefined {
  return value === "PAUSED" || value === "STOPPED" ? value : undefined;
}
const RESEARCH_EVENT_LABELS: Record<string, string> = {
  task_created: "已建立研究任务",
  brief_asset_saved: "研究委托已保存为不可变底稿",
  brief_asset_persistence_hold: "底稿保存暂停（未落库）",
  research_started: "开始研究",
  retrieved: "完成资料检索",
  research_done: "研究结束",
  prerequisites_hold: "前提未满足，系统暂停（HOLD）",
  budget_hold: "预算不足，系统暂停（HOLD）",
  execution_uncertain: "工具执行结果未知，等待对账",
  receipt_uncertain: "回执写入不确定，等待对账",
  resumed: "继续原研究委托",
  message_appended: "追加追问并继续",
  user_paused: "用户主动暂停",
  user_stopped: "用户主动停止（不可续跑）",
  production_started: "D00 生产已启动",
  production_cloud_dispatch_requested: "已请求云端 D00 执行",
  production_cloud_result: "云端执行返回结果",
  production_finished: "生产阶段完成",
  production_failed: "生产阶段失败",
  production_process_error: "生产进程异常",
  production_resume_dispatched: "已派发续跑",
  production_resume_failed: "续跑派发失败",
  production_d00_authorization_unavailable: "D00 执行授权不可用",
  production_authority_start_failed: "D00 执行权威启动失败",
};
function researchEventDetail(payload: unknown): string {
  let value = payload;
  if (typeof value === "string") {
    try { value = JSON.parse(value); } catch { return ""; }
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  const p = value as Record<string, unknown>;
  const bits: string[] = [];
  if (typeof p.run_id === "string") bits.push(`run ${p.run_id.slice(0, 8)}`);
  if (typeof p.reason === "string") bits.push(`原因 ${p.reason}`);
  if (typeof p.reason_code === "string") bits.push(`原因码 ${p.reason_code}`);
  if (typeof p.holdReason === "string") bits.push(`暂停原因 ${p.holdReason}`);
  if (Array.isArray(p.missingRequirements) && p.missingRequirements.length)
    bits.push(`缺 ${p.missingRequirements.map(String).join("、")}`);
  if (typeof p.materials === "number") bits.push(`材料 ${p.materials} 条`);
  if (typeof p.user_state === "string") bits.push(`用户状态 ${p.user_state}`);
  if (typeof p.stage === "string") bits.push(`阶段 ${p.stage}`);
  return bits.length ? ` · ${bits.join(" · ")}` : "";
}
/** DLG-008：把真实生产失败投影到责任阶段、门与补正边界，不伪造 PASS。 */
function productionFailureNote(
  production: StudioProductionReadback | null,
  navigation: Dlg008FailureNavigation | null = null,
): string | null {
  if (!production || production.status === "RUNNING" || production.status === "PASS") return null;
  if (navigation) {
    const reason = navigation.reason_code ?? "原因未持久核实";
    const verification = navigation.verification_error ? `（${navigation.verification_error}）` : "";
    const remediation = navigation.remediation.resumable
      ? navigation.remediation.action
      : `${navigation.remediation.action}${navigation.remediation.blocked_reason ? `（${navigation.remediation.blocked_reason}）` : ""}`;
    return `失败责任节点：${navigation.responsibility}（${navigation.gate} / ${navigation.disposition}）。` +
      `原因：${reason}${verification}。缺失依赖：${navigation.missing_dependency} ` +
      `补正动作：${remediation} 重新核验条件：${navigation.recheck_conditions}`;
  }
  const stage = production.terminal?.stage ?? production.current_stage ?? null;
  if (!stage) return null;
  const owner = DLG008_STAGE_RESPONSIBILITY[stage as Dlg008Stage] ?? `阶段 ${stage}`;
  const gate = production.terminal?.gate_code ?? "独立资格未确认";
  const reason = production.terminal?.reason_code ?? "原因未持久核实";
  const verification = production.terminal?.verification_error ? `（${production.terminal.verification_error}）` : "";
  return `失败责任节点：${owner}（${gate}）。原因：${reason}${verification}。补正后须重新核验该门并只从该阶段继续，不得越级。`;
}

// B3 V1.21 §11.5.11.2 第2条：旧 `studio__col--*` 与「左/中/右栏」语义不再具有布局权威。
// 阶段头只表达「当前阶段的主任务与说明」，不表达任何列位。
function StageHead({ no, title, desc }: { no: string; title: string; desc: string }) {
  return (
    <div className="studio__stage-head" data-stage-head={no}>
      <span className="studio__stage-head-no" aria-hidden="true">{no}</span>
      <div className="studio__stage-head-text">
        <strong>{title}</strong>
        <span>{desc}</span>
      </div>
    </div>
  );
}

// §11.5.11.3：每个阶段都必须覆盖九维，缺失或未接通的信息不得留白，也不得显示 0。
const STATE_TAGS = {
  CONFIRMED: "已确认",
  LOADING: "读取中",
  EMPTY: "真实为空",
  RUNNING: "运行中",
  WAITING_USER: "等待你决定",
  PAUSED: "已暂停",
  HOLD: "HOLD",
  BLOCKED: "阻断",
  ERROR: "读取失败",
  FORBIDDEN: "无权访问",
  UNKNOWN: "结果未知",
  NOT_CONNECTED: "未接入",
  STALE: "已过期",
} as const;
type StageState = keyof typeof STATE_TAGS;

function StateTag({ state, reason }: { state: StageState; reason?: string }) {
  return (
    <span className={`studio__state studio__state--${state.toLowerCase()}`}>
      {STATE_TAGS[state]}
      {reason ? ` · ${reason}` : ""}
    </span>
  );
}

// 九维卡片的统一容器：标题 + 状态 + 内容。空内容必须由调用方给出如实原因。
function StageBlock({
  title,
  state,
  note,
  children,
}: {
  title: string;
  state?: StageState;
  note?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="studio__block">
      <div className="studio__block-head">
        <h3>{title}</h3>
        {state ? <StateTag state={state} /> : null}
      </div>
      {note ? <p className="studio__drawer-note">{note}</p> : null}
      {children}
    </section>
  );
}

// S-04：版本正文的极简行级 Diff（公共前后缀，不做完整 LCS）。仅用于演示差异高亮。
function diffLines(a: string, b: string): { removed: string[]; added: string[] } {
  const al = a.split("\n");
  const bl = b.split("\n");
  let i = 0;
  while (i < al.length && i < bl.length && al[i] === bl[i]) i += 1;
  let j = 0;
  while (j < al.length - i && j < bl.length - i && al[al.length - 1 - j] === bl[bl.length - 1 - j]) j += 1;
  const removed = al.slice(i, al.length - j);
  const added = bl.slice(i, bl.length - j);
  return { removed, added };
}

interface StudioRevisionView {
  revisionId: string;
  revisionNo: number;
  title: string;
  bodyText: string;
  savedAt: string;
  status?: string;
  beats?: Beat[];
  directorSource?: {
    planId?: string | null;
    selected?: "A" | "B" | null;
    projectId?: string | null;
    rootTaskRef?: string | null;
    researchSnapshotHash?: string | null;
    delegationId?: string | null;
  } | null;
  plan?: DirectorPlan | null;
  brief?: string;
}

// 修订内容快照与持久化 content.plan 的规范字段保持一致；恢复/改稿/确认共用同一口径，
// 避免重开后因可选字段差异被误判成“内容已变化”。
// directorDecisions 可能是 D1—D7 结构化对象数组或旧版自由文本数组，原样保留比较口径。
function snapshotPlan(plan: unknown): { angle: string; points: string[]; cover: string; directorDecisions: unknown[] } | null {
  if (!plan || typeof plan !== "object" || Array.isArray(plan)) return null;
  const p = plan as Record<string, unknown>;
  return {
    angle: typeof p.angle === "string" ? p.angle : "",
    points: Array.isArray(p.points) ? p.points as string[] : [],
    cover: typeof p.cover === "string" ? p.cover : "",
    directorDecisions: Array.isArray(p.directorDecisions) ? p.directorDecisions : [],
  };
}

// WP-G1-02 / STD-C03：D1—D7 同维比较。结构化方案逐项并列取舍/依据/代价/风险/范围；
// 旧版自由文本或缺失不冒充结构，显式按 UNKNOWN/未按 D1—D7 核验处理。
function DirectorDecisionComparison({ planA, planB }: { planA: DirectorPlan; planB: DirectorPlan }) {
  const rows = compareDirectorDecisions(
    planA.directorDecisions as DirectorDecision[] | undefined,
    planB.directorDecisions as DirectorDecision[] | undefined,
  );
  const legacyLines = (value: DirectorPlan["directorDecisions"]): string[] | null => {
    if (!Array.isArray(value) || !value.length || normalizeDirectorDecisions(value)) return null;
    return value.every((item) => typeof item === "string") ? value as string[] : null;
  };
  const legacyA = legacyLines(planA.directorDecisions);
  const legacyB = legacyLines(planB.directorDecisions);
  const cell = (decision: DirectorDecision | null, unknownFields: string[]) => {
    if (!decision) return <span className="is-unknown">UNKNOWN（未提供结构化取舍）</span>;
    const field = (label: string, key: "basis" | "cost" | "risk" | "scope") => (
      <span key={key}>{label}：{unknownFields.includes(key)
        ? <span className="is-unknown">UNKNOWN</span>
        : String(decision[key])}；</span>
    );
    return (
      <>
        <strong>{decision.applicable ? decision.choice : "不适用"}</strong>
        <br />
        {field("依据", "basis")}{field("代价", "cost")}{field("风险", "risk")}{field("范围", "scope")}
      </>
    );
  };
  return (
    <section className="studio__comparison" aria-label="A/B 导演七项取舍同维比较（D1—D7）">
      <p className="studio__drawer-note">
        同一研究快照下按 D1—D7 同字段比较两方案；缺依据/代价/风险/范围显示 UNKNOWN，未提供结构化取舍按 UNKNOWN 处理，不以自由文本冒充结构。取舍不签知识资格，也不开启媒体权利。
      </p>
      <table className="studio__decision-table">
        <thead>
          <tr>
            <th scope="col">项</th>
            <th scope="col">方案 A</th>
            <th scope="col">方案 B</th>
            <th scope="col">差异</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.code}>
              <th scope="row">{row.code} {row.name}<br /><small>{row.field}</small></th>
              <td>{cell(row.a, row.unknown_a)}</td>
              <td>{cell(row.b, row.unknown_b)}</td>
              <td>{row.differs ? "有差异" : "相同"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {legacyA && (
        <p className="studio__drawer-note">方案 A 为旧版自由文本取舍（未按 D1—D7 结构化，无法同维比较）：{legacyA.join("；")}</p>
      )}
      {legacyB && (
        <p className="studio__drawer-note">方案 B 为旧版自由文本取舍（未按 D1—D7 结构化，无法同维比较）：{legacyB.join("；")}</p>
      )}
    </section>
  );
}

function revisionSnapshotValue(title: string, brief: string, plan: unknown, beats: Beat[]): string {
  return JSON.stringify({ title, content: { brief, plan: snapshotPlan(plan), beats } });
}

function parseJsonField<T>(value: unknown, fallback: T): T {
  if (typeof value === "string") {
    try { return JSON.parse(value) as T; } catch { return fallback; }
  }
  return (value ?? fallback) as T;
}

// WP-G1-07 / STD-R15：补证保存后服务端回写原任务并重评证据快照；前端只如实显示回执。
type SupplementWriteBackView = {
  recorded?: boolean; reason?: string; supplement_id?: string;
  evidence_snapshot?: {
    current_digest?: string; checkpoint_version?: number;
    decision?: { receipt_id: string; decision: string; checkpoint_version: number; current_valid: boolean } | null;
  } | null;
} | null;
function supplementNoteOf(
  supplement: SupplementWriteBackView | undefined,
  applyDecision: (receipt: { receipt_id: string; decision: string; checkpoint_version: number; current_valid: boolean } | null) => void,
): string {
  if (!supplement) return "未绑定补证任务：仅保存资产修订，未回写原研究任务。";
  if (supplement.recorded !== true) return `补证回写未完成：${supplement.reason ?? "unknown"}（资产修订已保存，任务未更新）。`;
  const snapshot = supplement.evidence_snapshot;
  applyDecision(snapshot?.decision ?? null);
  const id = supplement.supplement_id ? supplement.supplement_id.slice(0, 8) : "—";
  if (!snapshot?.decision) return `补证已回写原任务 ${id}…；证据快照已更新（摘要 ${snapshot?.current_digest?.slice(0, 8) ?? "—"}…）。`;
  return snapshot.decision.current_valid
    ? `补证已回写原任务 ${id}…；当前 U1 决定仍与证据快照一致（版本 ${snapshot.checkpoint_version ?? "?"}）。`
    : `补证已回写原任务 ${id}…；证据快照已变化，旧 U1 决定仅保留历史，需按新快照重新确认（版本 ${snapshot.checkpoint_version ?? "?"}）。`;
}

export default function StudioWorkbench({ d00TaskId, demo = false }: { d00TaskId?: string; demo?: boolean } = {}) {
  // S10（B3 §11.5.5）：DEMO 只走本地 Fixture；forceDemo 保证无会话时绝不回落到真实网络。
  const apiFetch = useCallback(
    (input: RequestInfo | URL, init?: RequestInit) => demoFetch(input, init, demo),
    [demo],
  );
  const [demoActive, setDemoActive] = useState(false);
  useEffect(() => { setDemoActive(demo && isDemoMode()); }, [demo]);
  // C-06 适配器V2：Studio 只向唯一墨痕宿主提供最小情境（当前项目）与返回锚点；
  // E-06（B3 §11.5.6）：本地常驻聊天区与第二消息线程已移除；「询问墨痕」调用全局 Host，
  // 由本工作面 adapter.getContext() 传入当前 Project 的 typed 对象引用（不是权限凭证）。
  // 真实事件接线授权前 getAllowedActions 为诚实空列表。
  const host = useMohenHost();
  const projectIdRef = useRef("");
  const stageRef = useRef(0);
  const revisionRef = useRef<{ workId: string; revisionId: string } | null>(null);
  // 当前研究任务引用（仅用于宿主读取同一既有任务的状态/事件，不产生新任务）。
  const researchTaskIdRef = useRef("");
  useEffect(() => {
    registerWorkfaceAdapterIfAbsent({
      id: "studio",
      label: "创作 Studio",
      // STC03-S09（B3 §11.5.6）：最小 Project / 当前阶段 / 精确 WorkRevision 上下文，
      // 不是权限凭证；Live 动作仍由 P1-02 授权门决定，当前诚实为空。
      getContext: () => {
        const typedObjectRefs: TypedRefV1[] = [];
        if (projectIdRef.current) {
          typedObjectRefs.push({
            dataMode: demo ? "DEMO" : "LIVE",
            type: "project",
            id: projectIdRef.current,
            sourceSurface: "studio",
          });
        }
        if (revisionRef.current) {
          typedObjectRefs.push({
            dataMode: demo ? "DEMO" : "LIVE",
            type: "work_revision",
            id: revisionRef.current.revisionId,
            revision: revisionRef.current.revisionId,
            sourceSurface: "studio",
          });
        }
        return {
          surface: "studio",
          label: "创作 Studio",
          typedObjectRefs,
          projectRef: projectIdRef.current
            ? { dataMode: demo ? "DEMO" : "LIVE", type: "project", id: projectIdRef.current, sourceSurface: "studio" }
            : undefined,
          taskRef: researchTaskIdRef.current
            ? { dataMode: demo ? "DEMO" : "LIVE", type: "research_task", id: researchTaskIdRef.current, sourceSurface: "studio" }
            : undefined,
          intent: "creation",
          purpose: "studio_work",
          scope: [STAGE_LABELS[stageRef.current] ?? "委托"],
          returnAnchor: { surface: "studio", path: "/studio" },
          updatedAt: new Date().toISOString(),
        };
      },
      getAllowedActions: () => [],
      getReturnAnchor: () => ({ surface: "studio", path: "/studio" }),
      subscribeTaskState: (listener) => subscribeLiveTaskState(listener),
    });
  }, []);
  // Owner 决定：研究「项目」对用户隐形。页面不再要求选择或命名项目；用户发出第一句话时
  // 由后台自动建立一份研究底稿并绑定本次创作，界面只把它当作「以往研究档案」在抽屉里可见。
  const [projects,setProjects]=useState<StudioProject[]>([]);
  const [projectId,setProjectId]=useState("");
  projectIdRef.current = projectId;
  // C-06 / STC06-HOST-20261222：全局墨痕受理的研究委托与 Studio 同源同步。
  // 只回读同一个既有研究任务与项目，不另建任务或消息；授权仍由服务端逐请求重验。
  const syncedHostTaskRef = useRef("");
  useEffect(() => {
    if (demo) return;
    return subscribeHostTaskSync((event) => {
      if (event.surface !== "studio" || !event.projectId) return;
      const createdProjectId = event.projectId;
      setProjects((current) => current.some((item) => item.project_id === createdProjectId)
        ? current
        : [{ project_id: createdProjectId, project_title: "研究底稿" }, ...current]);
      setProjectId((current) => current || createdProjectId);
      void (async () => {
        try {
          const response = await apiFetch("/api/studio/projects", { cache: "no-store" });
          const body = await response.json() as { ok?: boolean; projects?: StudioProject[] };
          if (response.ok && body.ok === true && Array.isArray(body.projects)) {
            setProjects(body.projects);
          }
        } catch {
          /* 项目清单稍后仍可由用户刷新/重读；此处不伪造已保存标题。 */
        }
      })();
    });
  }, [demo, apiFetch]);
  const hostReceipt = host.receipt;
  useEffect(() => {
    if (demo || !hostReceipt || hostReceipt.surface !== "studio") return;
    if (hostReceipt.state === "RUNNING") return;
    const taskId = hostReceipt.taskId;
    const receiptState = hostReceipt.state;
    if (syncedHostTaskRef.current === `${taskId}:${receiptState}`) return;
    syncedHostTaskRef.current = `${taskId}:${receiptState}`;
    let cancelled = false;
    void (async () => {
      try {
        const response = await apiFetch(`/api/studio/research-tasks/${encodeURIComponent(taskId)}/status`, { cache: "no-store" });
        const body = await response.json() as {
          ok?: boolean;
          user_state?: string | null;
          task?: { task_id?: string; prompt?: string; status?: string; checkpoint?: unknown };
          u1_evidence_accept?: { decision?: { receipt_id: string; decision: string; checkpoint_version: number; current_valid: boolean } | null } | null;
          u2_insight_direction?: { decision?: { receipt_id: string; decision: string; u2_outcome: string; checkpoint_version: number; current_valid: boolean } | null } | null;
        };
        if (cancelled || !response.ok || body.ok !== true || body.task?.task_id !== taskId) return;
        const raw = body.task.checkpoint;
        let checkpoint: Record<string, unknown> = {};
        try {
          const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) checkpoint = parsed as Record<string, unknown>;
        } catch {
          checkpoint = {};
        }
        const studio = checkpoint.studio && typeof checkpoint.studio === "object"
          ? checkpoint.studio as Record<string, unknown>
          : {};
        const boundProjectId = typeof studio.project_id === "string" ? studio.project_id : "";
        if (boundProjectId && /^[0-9a-f-]{36}$/i.test(boundProjectId)) {
          setProjectId(boundProjectId);
          setProjects((current) => current.some((item) => item.project_id === boundProjectId)
            ? current
            : [{ project_id: boundProjectId, project_title: "研究底稿" }, ...current]);
        }
        const read = checkpoint.materialRead && typeof checkpoint.materialRead === "object"
          ? checkpoint.materialRead as Record<string, unknown>
          : {};
        const decision = checkpoint.decision && typeof checkpoint.decision === "object" && !Array.isArray(checkpoint.decision)
          ? checkpoint.decision as AgentDecision
          : null;
        const materialHold = read.state === "HOLD";
        const taskStatus = body.task.status === "done" ? "done" : "hold";
        const prompt = body.task.prompt ?? hostReceipt.title.replace(/^研究委托：/, "");
        // WP-G1-03：刷新/重开只从服务端 checkpoint 回读结构化 Brief 与 U0 回执，不凭本地文本确认。
        const restoredBrief = studio.brief_snapshot && typeof studio.brief_snapshot === "object" && !Array.isArray(studio.brief_snapshot)
          ? studio.brief_snapshot as NormalizedResearchBrief : null;
        const restoredReceipt = studio.u0_receipt && typeof studio.u0_receipt === "object" && !Array.isArray(studio.u0_receipt)
          ? studio.u0_receipt as U0ReceiptView : null;
        const restoredGapProjection = (checkpoint.gapProjection && typeof checkpoint.gapProjection === "object"
          && Array.isArray((checkpoint.gapProjection as { gaps?: unknown }).gaps))
          ? (checkpoint.gapProjection as { gaps: StructuredGapView[] }).gaps : null;
        if (restoredBrief) {
          setBriefDraft(restoredBrief.question?.value ?? prompt);
          setBriefMeta(briefMetaFromNormalized(restoredBrief));
        }
        lastTaskIdRef.current = taskId;
        setCurrentResearch({ taskId, status: taskStatus, materialsPending: materialHold || !decision, userState: asUserControlState(body.user_state) });
        setDelegation({
          brief: restoredBrief?.question?.value ?? prompt,
          judgement: decision?.mohenLine ?? "全局墨痕已回读该研究任务；材料仍待当前资格核验。",
          ...(decision ? { materials: decision.materials, gaps: decision.gaps, clarify: decision.clarifyQuestion } : {
            gaps: ["材料仍待当前资格核验：外部线索不是已签发事实；请选择并保存真实原件，再接受证据边界并生成方案。"],
          }),
          taskRef: taskId,
          u0Receipt: restoredReceipt && restoredReceipt.task_id === taskId ? restoredReceipt : null,
          ...(restoredBrief && restoredReceipt && restoredReceipt.task_id === taskId
            ? { confirmedDraftKey: researchBriefFingerprint(restoredBrief) } : {}),
          gapProjection: restoredGapProjection,
        });
        const u1 = body.u1_evidence_accept?.decision ?? null;
        const validAccept = Boolean(u1 && u1.current_valid && u1.decision === "Accept");
        setU1DecisionReceipt(u1 ?? null);
        setEvidenceAccepted(validAccept);
        setU2DirectionReceipt(body.u2_insight_direction?.decision ?? null);
        setResumeNotice("已从全局墨痕回读同一研究任务与回执；未重复创建任务或发起新请求。");
        if (!decision && boundProjectId) {
          const projectMaterials = await loadProjectMaterials(boundProjectId);
          if (!cancelled && projectMaterials.length > 0) {
            setDelegation((previous) => previous && previous.taskRef === taskId
              ? { ...previous, materials: projectMaterials }
              : previous);
          }
        }
      } catch {
        /* 回读失败不修改现有页面状态；任务真源仍在服务端。 */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [demo, hostReceipt, apiFetch]);
  // 项目切换通知宿主重读情境；不产生事件或回执。
  useEffect(() => {
    notifyWorkfaceContextChange();
  }, [projectId]);
  const [projectLoading,setProjectLoading]=useState(true);
  const [projectBusy,setProjectBusy]=useState(false);
  const [projectError,setProjectError]=useState<string|null>(null);
  const [draftsOpen,setDraftsOpen]=useState(false);
  const [reopeningProjectId,setReopeningProjectId]=useState<string|null>(null);
  const reopening=reopeningProjectId!==null;
  const [resumeNotice,setResumeNotice]=useState<string|null>(null);
  // 底稿改名：只改显示名称，不合并档案、不改 project_id。
  const [renaming,setRenaming]=useState<{id:string;title:string}|null>(null);
  const [renameBusy,setRenameBusy]=useState(false);
  const [renameError,setRenameError]=useState<string|null>(null);
  const projectAttempt=useRef<{title:string;id:string}|null>(null);
  const requestAttempt=useRef<{fingerprint:string;id:string}|null>(null);
  // QR-06: remember the latest Agent research task so external-AI authorization can bind
  // to the same root; the server verifies ownership before accepting the binding.
  const lastTaskIdRef=useRef<string|null>(null);
  // 当前研究委托的单次回执（替代原本地消息线程）；briefDraft 是委托表单字段，不是聊天输入。
  const [delegation, setDelegation] = useState<DelegationReceipt|null>(null);
  const [briefDraft, setBriefDraft] = useState("");
  // WP-G1-03：结构化 Brief 的其余字段与用户约束（STD-B01/STD-B04）；缺省由服务端记 not_specified。
  const [briefMeta, setBriefMeta] = useState<BriefMetaState>(EMPTY_BRIEF_META);
  const [briefError, setBriefError] = useState<string|null>(null);
  // WP-G1-06：独立只读合格知识检索（不建任务、不调模型、不写库）。
  const [knowledgeQuery, setKnowledgeQuery] = useState("");
  const [knowledgeBusy, setKnowledgeBusy] = useState(false);
  const [knowledgeError, setKnowledgeError] = useState<string|null>(null);
  const [knowledgeResult, setKnowledgeResult] = useState<{
    queryTerms: string[];
    g5: { coverage: string; count: number; degraded: boolean; refs: Array<{ id: string; epistemic: string; source_ref: string }> };
    formal: { coverage: string; sharedCoverage: string; count: number; degraded: boolean; truncated: boolean; refs: Array<{ layer: string; gate: string; objectId: string; revision: string }> };
    disposition: string;
    nextAction: string;
    mayReuseL5: boolean;
    mayReuseFormal: boolean;
    externalProcessingAllowed: boolean;
    gaps: StructuredGapView[];
  } | null>(null);
  const [busy, setBusy] = useState(false);
  // 外部线索的许可/权利提示（research_leads.acquisition_candidate），FA-019-02。
  const [leadRights, setLeadRights] = useState<Record<string, { license: string; rights: string; availability: string }>>({});
  const [openNode, setOpenNode] = useState<string | null>(null);

  useEffect(()=>{
    const controller=new AbortController();
    void (async()=>{
      try{
        const response=await apiFetch("/api/studio/projects",{cache:"no-store",signal:controller.signal});
        const body=await response.json();
        if(!response.ok||body.ok!==true||!Array.isArray(body.projects))throw new Error("研究底稿读取失败");
        const items=(body.projects as StudioProject[]).filter(p=>p&&typeof p.project_id==="string"&&typeof p.project_title==="string");
        if(controller.signal.aborted)return;
        setProjects(items);
      }catch(error){if(!controller.signal.aborted)setProjectError(error instanceof Error?error.message:"研究底稿读取失败");}
      finally{if(!controller.signal.aborted)setProjectLoading(false);}
    })();
    return ()=>controller.abort();
  },[]);

  // 后台建立本次创作的研究底稿。用户看不到这一步，也不需要命名；标题直接取第一句话，
  // 重试时沿用同一个 project_id，避免同一句话生成重复底稿。
  async function ensureProject(brief:string):Promise<string|null>{
    const title=brief.replace(/\s+/g," ").trim().slice(0,40)||"未命名创作";
    if(projectAttempt.current?.title!==title)projectAttempt.current={title,id:`${demo ? "demo:project/" : ""}${crypto.randomUUID()}`};
    setProjectBusy(true);setProjectError(null);
    try{
      const response=await apiFetch("/api/studio/projects",{method:"POST",headers:{"content-type":"application/json"},
        body:JSON.stringify({project_id:projectAttempt.current.id,title,scope:{auto_created:true}})});
      const body=await response.json();
      if(!response.ok||body.ok!==true||!body.project?.project_id)throw new Error();
      const created=body.project as StudioProject;
      setProjects(current=>[created,...current.filter(p=>p.project_id!==created.project_id)]);
      setProjectId(created.project_id);
      projectAttempt.current=null;
      return created.project_id;
    }catch{
      setProjectError("墨痕没能保存这次创作的底稿，请再发一次；刚才那句话没有丢。");
      return null;
    }finally{setProjectBusy(false);}
  }

  async function renameProject(id:string,title:string){
    const clean=title.trim();
    if(!clean||renameBusy)return;
    setRenameBusy(true);setRenameError(null);
    try{
      const response=await apiFetch("/api/studio/projects",{method:"PATCH",headers:{"content-type":"application/json"},
        body:JSON.stringify({project_id:id,title:clean})});
      const body=await response.json();
      if(!response.ok||body.ok!==true||!body.project?.project_id)throw new Error();
      const updated=body.project as StudioProject;
      setProjects(current=>current.map(p=>p.project_id===updated.project_id?{...p,project_title:updated.project_title}:p));
      setRenaming(null);
    }catch{setRenameError("改名没保存成功，原名称还留着。");}
    finally{setRenameBusy(false);}
  }

  type SavedResearchTask = { task_id:string;project_id:string|null;prompt:string;status:string };
  async function reopenProject(project:StudioProject) {
    if (reopening || busy || projectBusy || productionBusy || production?.status === "RUNNING") return;
    setReopeningProjectId(project.project_id);setProjectError(null);
    try {
      const tasksResponse=await apiFetch("/api/studio/tasks",{cache:"no-store"});
      const tasksBody=await tasksResponse.json() as {ok?:boolean;tasks?:SavedResearchTask[]};
      if (!tasksResponse.ok || !tasksBody.ok || !Array.isArray(tasksBody.tasks)) throw new Error("已保存研究任务暂时无法读取。");
      const task=tasksBody.tasks.find(t=>t.project_id===project.project_id);
      let restored:{taskId:string;status:"done"|"hold";prompt:string;decision:AgentDecision|null;materialsPending:boolean;userState?:ResearchUserControlState;briefSnapshot?:NormalizedResearchBrief|null;u0Receipt?:U0ReceiptView|null;gapProjection?:StructuredGapView[]|null}|null=null;
      let priorProduction:StudioProductionReadback|null=null;
      let priorD00Authorization:StudioD00AuthorizationReadback|null=null;
      let priorFailureNavigation:Dlg008FailureNavigation|null=null;
      let restoredU1Decision:{receipt_id:string;decision:string;checkpoint_version:number;current_valid:boolean}|null=null;
      let restoredU2Direction:{receipt_id:string;decision:string;u2_outcome:string;checkpoint_version:number;current_valid:boolean}|null=null;
      if (task) {
        const statusResponse=await apiFetch(`/api/studio/research-tasks/${encodeURIComponent(task.task_id)}/status`,{cache:"no-store"});
        const statusBody=await statusResponse.json() as {ok?:boolean;user_state?:string|null;task?:{
          task_id?:string;prompt?:string;status?:string;checkpoint?:unknown
        };u1_evidence_accept?:{decision?:{receipt_id:string;decision:string;checkpoint_version:number;current_valid:boolean}|null}|null;
        u2_insight_direction?:{decision?:{receipt_id:string;decision:string;u2_outcome:string;checkpoint_version:number;current_valid:boolean}|null}|null};
        if (!statusResponse.ok || !statusBody.ok || !statusBody.task || statusBody.task.task_id!==task.task_id)
          throw new Error("无法确认历史任务的当前资格和项目归属。");
        restoredU1Decision=statusBody.u1_evidence_accept?.decision ?? null;
        restoredU2Direction=statusBody.u2_insight_direction?.decision ?? null;
        const raw=statusBody.task.checkpoint;
        let checkpoint:Record<string,unknown>={};
        try {
          const parsed=typeof raw==="string"?JSON.parse(raw):raw;
          if(parsed&&typeof parsed==="object"&&!Array.isArray(parsed))checkpoint=parsed as Record<string,unknown>;
        }catch{throw new Error("历史研究回执无效，不能自动恢复。");}
        const studio=checkpoint.studio;
        if (!studio || typeof studio!=="object" ||
            (studio as Record<string,unknown>).project_id!==project.project_id)
          throw new Error("历史任务与所选项目不匹配，已拒绝恢复。");
        const read=checkpoint.materialRead;
        const unavailable=read&&typeof read==="object"&&(read as Record<string,unknown>).state==="HOLD";
        const decision=checkpoint.decision;
        const validDecision=!unavailable&&decision&&typeof decision==="object"&&!Array.isArray(decision)
          ?decision as AgentDecision:null;
        restored={taskId:task.task_id,status:statusBody.task.status==="done"?"done":"hold",
          prompt:statusBody.task.prompt??task.prompt,decision:validDecision,materialsPending:!validDecision,
          userState:asUserControlState(statusBody.user_state),
          briefSnapshot:(studio as Record<string,unknown>).brief_snapshot && typeof (studio as Record<string,unknown>).brief_snapshot==="object"
            ? (studio as Record<string,unknown>).brief_snapshot as NormalizedResearchBrief : null,
          u0Receipt:(studio as Record<string,unknown>).u0_receipt && typeof (studio as Record<string,unknown>).u0_receipt==="object"
            ? (studio as Record<string,unknown>).u0_receipt as U0ReceiptView : null,
          gapProjection:(checkpoint.gapProjection && typeof checkpoint.gapProjection==="object" && Array.isArray((checkpoint.gapProjection as {gaps?:unknown}).gaps))
            ? (checkpoint.gapProjection as {gaps:StructuredGapView[]}).gaps : null};
        const prodResponse=await apiFetch(`/api/studio/research-tasks/${encodeURIComponent(task.task_id)}/production`,{cache:"no-store"});
        if (prodResponse.ok) {
          const p=await prodResponse.json() as {ok?:boolean;production?:StudioProductionReadback|null;d00_authorization?:StudioD00AuthorizationReadback|null;failure_navigation?:Dlg008FailureNavigation|null};
          if(p.ok&&p.production)priorProduction=p.production;
          if(p.ok&&p.d00_authorization)priorD00Authorization=p.d00_authorization;
          if(p.ok&&p.failure_navigation)priorFailureNavigation=p.failure_navigation;
        }
      }
      if (!startNewConversation()) return;
      setProjectId(project.project_id);
      const restoredMaterials = restored && !restored.decision
        ? await loadProjectMaterials(project.project_id)
        : [];
      // 重新打开项目：回读本人绑定作品的最新不可变修订（只读既有 WorkRevision 真源）。
      type RestoredWork = {
        workId:string; revisionId:string; revisionNo:number; title:string; status:string; beats:Beat[];
        revisions:StudioRevisionView[]; planId:string|null; selected:"A"|"B"|null;
        plan:DirectorPlan|null; brief:string;
      };
      let restoredWork: RestoredWork | null = null;
      let restoredPlanContext: { planId:string; planA:DirectorPlan; planB:DirectorPlan; facts:string[]; brief:string; finding?:H1Finding } | null = null;
      try {
        const worksResponse = await apiFetch(`/api/studio/works?project_id=${encodeURIComponent(project.project_id)}`, { cache: "no-store" });
        const worksBody = await worksResponse.json() as { ok?: boolean; works?: Array<{ work_id?: string; title?: string; status?: string }> };
        const projectWork = worksResponse.ok && worksBody.ok === true && Array.isArray(worksBody.works) ? worksBody.works[0] : null;
        if (projectWork?.work_id) {
          const revResponse = await apiFetch(`/api/studio/works/${encodeURIComponent(projectWork.work_id)}/revisions`, { cache: "no-store" });
          const revBody = await revResponse.json() as { ok?: boolean; revisions?: StudioRevisionView[] };
          if (revResponse.ok && revBody.ok === true && Array.isArray(revBody.revisions) && revBody.revisions.length) {
            const latest = revBody.revisions[revBody.revisions.length - 1];
            const source = latest.directorSource ?? null;
            const sourcePlan = latest.plan && typeof latest.plan === "object" && !Array.isArray(latest.plan)
              ? latest.plan as DirectorPlan : null;
            // 只接受属于当前项目、且选中侧与修订绑定一致的导演方案；不伪造选案或空计划占位。
            const boundPlanId = source?.planId && source.projectId === project.project_id &&
              (source.selected === "A" || source.selected === "B") ? source.planId : null;
            const boundSelected = boundPlanId ? source?.selected as "A"|"B" : null;
            let planForAdoption: DirectorPlan | null = null;
            let briefForAdoption = typeof latest.brief === "string" ? latest.brief : "";
            if (boundPlanId && boundSelected) {
              try {
                const planRes = await apiFetch(`/api/studio/director-plans/${encodeURIComponent(boundPlanId)}`, { cache: "no-store" });
                const planBody = await planRes.json() as { ok?: boolean; plan?: Record<string, unknown> };
                const row = planBody.ok === true && planBody.plan && typeof planBody.plan === "object" ? planBody.plan : null;
                if (row && (row.project_id === undefined || row.project_id === null || row.project_id === project.project_id)) {
                  const planA = parseJsonField<DirectorPlan | null>(row.plan_a, null);
                  const planB = parseJsonField<DirectorPlan | null>(row.plan_b, null);
                  const chosen = boundSelected === "B" ? planB : planA;
                  if (chosen && typeof chosen.angle === "string" && typeof chosen.cover === "string" && Array.isArray(chosen.points)) {
                    planForAdoption = chosen;
                    if (typeof row.brief === "string") briefForAdoption = row.brief;
                    if (planA && planB) restoredPlanContext = {
                      planId: boundPlanId, planA, planB,
                      facts: parseJsonField<string[]>(row.facts, []),
                      brief: briefForAdoption,
                      ...(row.finding ? { finding: parseJsonField<H1Finding | undefined>(row.finding, undefined) } : {}),
                    };
                  }
                }
              } catch { /* 方案读回失败时退回修订自身保存的 scheme，不阻断其他恢复 */ }
              if (!planForAdoption && sourcePlan) planForAdoption = sourcePlan;
            }
            restoredWork = {
              workId: projectWork.work_id,
              revisionId: latest.revisionId,
              revisionNo: latest.revisionNo,
              title: latest.title || projectWork.title || "",
              status: latest.status || projectWork.status || "draft",
              beats: Array.isArray(latest.beats) ? latest.beats as Beat[] : [],
              revisions: revBody.revisions,
              planId: boundPlanId,
              selected: boundSelected,
              plan: planForAdoption,
              brief: briefForAdoption,
            };
          }
        }
      } catch { /* 作品回读失败不阻断研究任务恢复；不伪造任何修订。 */ }
      if (restoredWork) {
        setWorkTitle(restoredWork.title);
        setBeats(restoredWork.beats.length ? restoredWork.beats : null);
        setRevisionList(restoredWork.revisions);
        setRevisionError(null);
        setVersionConfirmed(false);
        if (restoredPlanContext) {
          setPlans(restoredPlanContext);
          setPreviewPlan(null);
        } else {
          setPlans(null);
          setPreviewPlan(null);
        }
        if (restoredWork.planId && restoredWork.selected && restoredWork.plan) {
          setSelectedPlan(restoredWork.selected);
          setAdoptedPlanId(restoredWork.planId);
          setAdoptedDefinition(restoredWork.plan);
          setAdoptedBrief(restoredWork.brief);
          setSavedWork({
            workId: restoredWork.workId,
            revisionId: restoredWork.revisionId,
            revisionNo: restoredWork.revisionNo,
            snapshot: revisionSnapshotValue(restoredWork.title, restoredWork.brief, restoredWork.plan, restoredWork.beats),
          });
        } else {
          // 历史修订没有可验证的导演方案绑定：如实保留修订可读，但不伪造选案来解锁确认/提交。
          setSelectedPlan(null);
          setAdoptedPlanId(null);
          setAdoptedDefinition(null);
          setAdoptedBrief("");
          setSavedWork({
            workId: restoredWork.workId,
            revisionId: restoredWork.revisionId,
            revisionNo: restoredWork.revisionNo,
            snapshot: revisionSnapshotValue(restoredWork.title, "", null, restoredWork.beats),
          });
        }
        if (restoredWork.status === "submitted") setSubmitted(true);
        setStagePinned(true);
        setStage(3);
      }
      if (restored) {
        setU1DecisionReceipt(restoredU1Decision);
        setEvidenceAccepted(Boolean(restoredU1Decision && restoredU1Decision.current_valid && restoredU1Decision.decision === "Accept"));
        setU2DirectionReceipt(restoredU2Direction);
        setU2PlanReceipt(null);
        lastTaskIdRef.current=restored.taskId;
        setCurrentResearch({taskId:restored.taskId,status:restored.status,materialsPending:restored.materialsPending,userState:restored.userState});
        const restoredReceipt = restored.u0Receipt && restored.u0Receipt.task_id === restored.taskId ? restored.u0Receipt : null;
        if (restored.briefSnapshot) {
          setBriefDraft(restored.briefSnapshot.question?.value ?? restored.prompt);
          setBriefMeta(briefMetaFromNormalized(restored.briefSnapshot));
        }
        setDelegation({
          brief: restored.briefSnapshot?.question?.value ?? restored.prompt,
          judgement: restored.decision?.mohenLine ?? "已恢复这份研究任务的原始问题。历史材料尚未通过当前读取复核，不能直接作为合格知识使用。",
          ...(restored.decision
            ? { materials: restored.decision.materials, gaps: restored.decision.gaps, clarify: restored.decision.clarifyQuestion }
            : {
                ...(restoredMaterials.length ? { materials: restoredMaterials } : {}),
                gaps: ["需要重新核对来源、权利和独立知识资格"],
              }),
          taskRef: restored.taskId,
          u0Receipt: restoredReceipt,
          ...(restored.briefSnapshot && restoredReceipt
            ? { confirmedDraftKey: researchBriefFingerprint(restored.briefSnapshot) } : {}),
          gapProjection: restored.gapProjection ?? null,
        });
        setProduction(priorProduction);
        setD00Authorization(priorD00Authorization);
        setResumeD01Eligible(false);
        setFailureNavigation(priorFailureNavigation);
        pollProduction(restored.taskId);
        setResumeNotice("已从受授权的持久任务恢复；材料按当前资格重新核验，未自动启动或重发任何模型请求。");
      } else {
        setResumeNotice("已打开保存的项目，但尚无可恢复的研究任务。你可以从这里继续提问。");
      }
      setDraftsOpen(false);
    }catch(error){setProjectError(error instanceof Error?error.message:"暂时无法恢复研究项目。");}
    finally{setReopeningProjectId(null);}
  }

  // 创作流程状态
  // WP-G1-02：finding 是服务端 H1 研究结论（历史问题/认识增量/支持范围/限制），
  // 随 DirectorPlan 一同持久化并回传；前端如实展示其证据边界，不把候选提升为史实。
  const [plans, setPlans] = useState<{ planId: string; planA: DirectorPlan; planB: DirectorPlan; facts: string[]; brief: string; finding?: H1Finding } | null>(null);
  const [previewPlan, setPreviewPlan] = useState<"A" | "B" | null>(null);
  const [adoptedDefinition, setAdoptedDefinition] = useState<DirectorPlan | null>(null);
  const [adoptedBrief, setAdoptedBrief] = useState("");
  const [adoptedPlanId, setAdoptedPlanId] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<"A" | "B" | null>(null);
  const [beats, setBeats] = useState<Beat[] | null>(null);
  const [generating, setGenerating] = useState(false);
  const [directing, setDirecting] = useState(false);
  const [plansError, setPlansError] = useState<string | null>(null);
  // S-01：用户在方案比较中「取消比较」= 拒绝该方向并返回（U2 拒绝返回）。
  const [directionReturned, setDirectionReturned] = useState(false);
  // ST-04 Creator 显式外发授权：委托 id 仅存在于本页面会话，刷新即失效
  const [delegationId, setDelegationId] = useState<string | null>(null);
  const [authorizing, setAuthorizing] = useState(false);
  const [needsAuthorization, setNeedsAuthorization] = useState(false);

  // 四面板
  const [activeTab, setActiveTab] = useState(0);
  const [panels, setPanels] = useState<WorkPanels | null>(null);
  const [panelsLoading, setPanelsLoading] = useState(false);

  // 提交状态
  const [workTitle, setWorkTitle] = useState("");
  const [submitBusy, setSubmitBusy] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);
  const [submitErr, setSubmitErr] = useState(false);
  const [submitRecovery, setSubmitRecovery] = useState<string | null>(null);
  const submitLock = useRef(false);
  const creationRequests = useRef(new Map<string, string>());
  const [savedWork, setSavedWork] = useState<{ workId: string; revisionId: string; revisionNo?: number; snapshot: string } | null>(null);
  const [submitted, setSubmitted] = useState(false);
  // §11.5.11.3 B.7：U1 只由用户显式「接受当前证据边界并进入认识」确认；生成方案不再是 U1。
  const [evidenceAccepted, setEvidenceAccepted] = useState(false);
  // 02-01 U1：真实服务端证据接受决定回执（刷新/重开由 status.u1_evidence_accept 回读）
  const [u1DecisionReceipt, setU1DecisionReceipt] = useState<{ receipt_id: string; decision: string; checkpoint_version: number; current_valid: boolean } | null>(null);
  const [u1DecisionBusy, setU1DecisionBusy] = useState(false);
  const [u1DecisionMsg, setU1DecisionMsg] = useState<string | null>(null);
  // 02-02 U2：认识方向（I09）独立决定回执，与导演方案采纳（AST-009）分开记录；刷新经 status/recognition 回读。
  type U2DirectionReceiptView = {
    receipt_id: string; decision: string; u2_outcome: string; checkpoint_version: number; current_valid: boolean;
  };
  type U2PlanReceiptView = {
    receipt_id: string; plan_id: string; option: string; action: string; plan_digest?: string; decided_at?: string;
  };
  type RecognitionProjectionView = {
    schema?: string;
    scope?: Record<string, unknown>;
    decisions?: {
      u1?: Record<string, unknown> | null;
      u2_direction?: Record<string, unknown> | null;
      u2_plan_adoption?: {
        decision?: (Record<string, unknown> & { current_valid?: boolean }) | null;
        history?: unknown[];
        beats_state?: string;
      } | null;
    };
    boundaries?: Record<string, unknown>;
    overview?: { counts?: Record<string, unknown>; items?: Array<Record<string, unknown>>; gaps?: string[]; materials?: number };
    fact_and_interpretation?: {
      note?: string;
      categories?: Array<{ key: string; label: string; items: Array<Record<string, unknown>> }>;
      unknowns?: string[];
    };
    relations?: {
      items?: Array<Record<string, unknown>>; changes?: unknown[]; changes_note?: string;
      unknowns?: string[]; note?: string;
    };
    spacetime?: { items?: Array<Record<string, unknown>>; unknowns?: string[]; note?: string };
    interpretations?: { items?: Array<Record<string, unknown>>; unknowns?: string[]; note?: string };
    motifs?: {
      items?: Array<Record<string, unknown>>; all_motifs?: Array<Record<string, unknown>>;
      unknowns?: string[]; note?: string;
    };
    present_connections?: { items?: Array<Record<string, unknown>>; unknowns?: string[]; note?: string };
    open_questions?: {
      system_hold?: Record<string, unknown>; material_read?: Record<string, unknown>;
      gaps?: Array<Record<string, unknown>>; unknowns?: string[]; note?: string;
    };
    evidence_lookup?: Array<Record<string, unknown>>;
    not_connected?: string[];
  };
  const [u2DirectionReceipt, setU2DirectionReceipt] = useState<U2DirectionReceiptView | null>(null);
  const [u2PlanReceipt, setU2PlanReceipt] = useState<U2PlanReceiptView | null>(null);
  const [u2DirectionBusy, setU2DirectionBusy] = useState(false);
  const [u2DirectionMsg, setU2DirectionMsg] = useState<string | null>(null);
  const [recognition, setRecognition] = useState<RecognitionProjectionView | null>(null);
  const [recognitionLoading, setRecognitionLoading] = useState(false);
  const [recognitionError, setRecognitionError] = useState<string | null>(null);
  // §11.5.11.3 D.7：U3 只在创作阶段对精确修订确认并保存成功后成立，不等同于 U4 提交。
  const [versionConfirmed, setVersionConfirmed] = useState(false);
  const [versionConfirmBusy, setVersionConfirmBusy] = useState(false);
  const [versionMsg, setVersionMsg] = useState<string | null>(null);
  const [versionErr, setVersionErr] = useState(false);
  // §11.5.11.3 E.7：U4 只对已确认的精确修订另行授权提交。
  const [submitAuthorized, setSubmitAuthorized] = useState(false);

  // S10 刷新恢复：从 DemoSession 回读活动 Project/Task/Plan/Work，不重放任何 /api/**。
  useEffect(() => {
    if (!demoActive) return;
    const snapshot = readStudioDemoSnapshot();
    if (!snapshot) return;
    setProjects(snapshot.projects);
    setProjectLoading(false);
    const projectId = snapshot.activeProjectId ?? snapshot.projects[0]?.project_id ?? "";
    setProjectId(projectId);
    const task = snapshot.tasks.find((t) => t.task_id === snapshot.activeTaskId);
    if (task) {
      const decision = snapshot.decisions[task.task_id];
      setCurrentResearch({ taskId: task.task_id, status: task.status });
      setDelegation({
        brief: task.prompt,
        ...(decision ? {
          judgement: decision.mohenLine,
          materials: decision.materials,
          gaps: decision.gaps,
          clarify: decision.clarifyQuestion,
          taskRef: task.task_id,
        } : {}),
      });
    }
    const plan = snapshot.activePlanId ? snapshot.plans[snapshot.activePlanId] : null;
    if (plan) {
      setPlans({ planId: plan.planId, planA: plan.planA, planB: plan.planB, facts: plan.facts, brief: plan.brief });
      const restoredBeats = snapshot.beats[plan.planId];
      if (restoredBeats?.length) {
        setSelectedPlan(snapshot.selectedPlan ?? "A");
        setAdoptedPlanId(plan.planId);
        setAdoptedDefinition(snapshot.selectedPlan === "B" ? plan.planB : plan.planA);
        setAdoptedBrief(plan.brief);
        setBeats(restoredBeats);
      }
    }
    const work = snapshot.activeWorkId ? snapshot.works[snapshot.activeWorkId] : null;
    if (work) {
      setSavedWork({ workId: work.workId, revisionId: work.revisionId, snapshot: work.snapshot });
      setSubmitted(work.submitted);
    }
    setDirectionReturned(Boolean(snapshot.directionReturned));
    setEvidenceAccepted(Boolean(snapshot.evidenceAccepted));
    setVersionConfirmed(Boolean(snapshot.versionConfirmed));
  }, [demoActive]);

  // 生产进度（委托后异步 D00–D05 生产，轮询 control.production_runs）
  const [production, setProduction] = useState<StudioProductionReadback | null>(null);
  const [d00Authorization, setD00Authorization] = useState<StudioD00AuthorizationReadback | null>(null);
  const [resumeD01Eligible, setResumeD01Eligible] = useState(false);
  // 下一阶段只有在其前置门确为 CURRENT 时才由服务端给出；缺省即不可续跑。
  const [resumeFromStage, setResumeFromStage] = useState<string | null>(null);
  // DLG-008：服务端按真实终态与当前独立资格投影的责任阶段/缺失依赖/补正动作；不由前端猜测。
  const [failureNavigation, setFailureNavigation] = useState<Dlg008FailureNavigation | null>(null);
  const [currentResearch, setCurrentResearch] = useState<{ taskId: string; status: "done" | "hold"; materialsPending?: boolean; userState?: ResearchUserControlState } | null>(null);
  // WP-G1-04：真实 ResearchEvent 时间线（只读取服务端事件，不用五节点摘要冒充历史）。
  const [researchEvents, setResearchEvents] = useState<Array<{ id: string; stage: string; event: string; payload?: unknown; created_at: string }>>([]);
  const [researchEventsError, setResearchEventsError] = useState(false);
  const [userControlBusy, setUserControlBusy] = useState<"pause" | "stop" | null>(null);
  const [userControlMsg, setUserControlMsg] = useState<string | null>(null);
  // 任务引用同步给唯一宿主（只用于读取同一既有任务，不产生事件）；任务变化时通知上下文重读。
  useEffect(() => {
    researchTaskIdRef.current = currentResearch?.taskId ?? lastTaskIdRef.current ?? "";
    notifyWorkfaceContextChange();
  }, [currentResearch?.taskId, currentResearch?.status]);
  // 读取该研究任务的真实 ResearchEvent 时间线（Owner 私有，no-store）；失败如实标 ERROR，不冒充空。
  useEffect(() => {
    const taskId = currentResearch?.taskId;
    if (demo || !taskId) {
      setResearchEvents([]);
      setResearchEventsError(false);
      return;
    }
    let cancelled = false;
    setResearchEventsError(false);
    void (async () => {
      try {
        const response = await apiFetch(`/api/studio/research-tasks/${encodeURIComponent(taskId)}/events`, { cache: "no-store" });
        const body = await response.json() as {
          ok?: boolean;
          events?: Array<{ id: string; stage: string; event: string; payload?: unknown; created_at: string }>;
        };
        if (cancelled) return;
        if (!response.ok || body.ok !== true || !Array.isArray(body.events)) {
          setResearchEvents([]);
          setResearchEventsError(true);
          return;
        }
        setResearchEvents(body.events);
      } catch {
        if (!cancelled) {
          setResearchEvents([]);
          setResearchEventsError(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [demo, apiFetch, currentResearch?.taskId, currentResearch?.status, currentResearch?.userState]);
  const [sourceChoices, setSourceChoices] = useState<{
    taskId: string; candidates: {id: string; title: string; provider: string}[];
    selectedId: string | null; saving: boolean; error: string | null;
  } | null>(null);
  const sourceTaskId = currentResearch?.taskId;
  useEffect(() => {
    if (!sourceTaskId) return;
    const controller = new AbortController();
    const taskId = sourceTaskId;
    void (async () => {
      try {
        const response = await apiFetch(`/api/studio/research-tasks/${encodeURIComponent(taskId)}/source-selection`,
          { cache: "no-store", signal: controller.signal });
        if (response.status === 404) return;
        const body = await response.json();
        if (!response.ok || body.ok !== true || !Array.isArray(body.candidates)) throw new Error();
        if (!controller.signal.aborted) setSourceChoices({taskId, candidates: body.candidates,
          selectedId: body.selected_candidate_id ?? null, saving: false, error: null});
      } catch {
        if (!controller.signal.aborted) setSourceChoices({taskId, candidates: [], selectedId: null,
          saving: false, error: "暂时无法读取可选来源。"});
      }
    })();
    return () => controller.abort();
  }, [sourceTaskId, currentResearch?.status]);

  const [sourceAcquisition, setSourceAcquisition] = useState<{taskId:string; busy:boolean; message:string; originalId?:string} | null>(null);
  async function loadProjectMaterials(taskProjectId: string): Promise<AgentDecision["materials"]> {
    if (!taskProjectId) return [];
    try {
      const response = await apiFetch("/api/studio/research-read", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ project_id: taskProjectId }),
      });
      const body = await response.json() as { ok?: boolean; materials?: AgentDecision["materials"] };
      return response.ok && body.ok === true && Array.isArray(body.materials) ? body.materials : [];
    } catch {
      return [];
    }
  }
  async function acquireSource(taskId: string) {
    setSourceAcquisition({taskId, busy:true, message:"正在核验许可并保存原件…"});
    try {
      const response = await apiFetch(`/api/studio/research-tasks/${encodeURIComponent(taskId)}/source-acquisition`, {
        method:"POST", headers:{"content-type":"application/json"}, body:"{}",
      });
      const body = await response.json();
      const reasons: Record<string,string> = {
        COMMONS_LOCATOR_UNSUPPORTED:"此候选的原件入口不受支持。",
        COMMONS_LICENSE_NOT_VERIFIED:"该文件的署名或许可未通过核验。",
        COMMONS_ORIGINAL_NOT_VERIFIED:"原件字节未通过文件版本校验。",
        COMMONS_ORIGINAL_TOO_LARGE:"该原件体积超过 10MB 保存上限，请改选其它候选。",
        COMMONS_SOURCE_TOO_LARGE:"下载体积超过上限，未保存；请改选其它候选。",
        ORIGINAL_IDEMPOTENCY_CONFLICT:"原件版本已变化，请核对已保存的记录。",
        SHL_LOCATOR_UNSUPPORTED:"此线索不含可复取的正文字节入口。",
        SHL_KEY_MISSING:"来源获取服务未配置访问凭据，暂不能保存原件。",
        SHL_RECORD_NOT_RESOLVED:"未能按原线索对位到同一条记录，请改选其他候选。",
        SHL_BODY_CORRUPTED:"来源返回的正文含损坏字节，未保存；可稍后重试。",
        SHL_BODY_TRUNCATED:"来源响应不完整，未保存；可稍后重试。",
        SHL_RESULT_NOT_OK:"来源接口未返回正文数据，未保存；可改选其他候选。",
      };
      const originalId = response.ok && body.ok === true && typeof body.receipt?.original_id === "string"
        ? body.receipt.original_id as string : undefined;
      setSourceAcquisition({taskId, busy:false, originalId, message:originalId
        ? "原件已私有保存，来源登记已回读。"
        : reasons[body.reason] ?? "暂时无法确认保存，可重试同一来源。"});
      if (originalId && projectId) {
        const projectMaterials = await loadProjectMaterials(projectId);
        if (projectMaterials.length > 0) {
          setDelegation((previous) => previous ? { ...previous, materials: projectMaterials } : previous);
        }
      }
    } catch {
      setSourceAcquisition({taskId, busy:false, message:"暂时无法确认保存，可重试同一来源。"});
    }
  }

  async function selectSource(taskId: string, candidateId: string) {
    setSourceChoices(previous => previous?.taskId === taskId ? {...previous, saving: true, error: null} : previous);
    let errorMessage = "未能确认候选选择。可以重试同一候选。";
    try {
      const response = await apiFetch(`/api/studio/research-tasks/${encodeURIComponent(taskId)}/source-selection`, {
        method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({candidate_id: candidateId}),
      });
      const body = await response.json() as { ok?: boolean; reason?: string; selection?: { candidate_id?: string } };
      if (!response.ok || body.ok !== true || body.selection?.candidate_id !== candidateId) {
        const known: Record<string, string> = {
          candidate_selection_frozen_after_acquisition: "该委托已保存原件回执，来源选择已冻结，不能改选。",
        };
        if (body.reason && known[body.reason]) errorMessage = known[body.reason];
        throw new Error();
      }
      setSourceChoices(previous => previous?.taskId === taskId
        ? {...previous, selectedId: candidateId, saving: false} : previous);
    } catch {
      setSourceChoices(previous => previous?.taskId === taskId
        ? {...previous, saving: false, error: errorMessage} : previous);
    }
  }

  const [productionBusy, setProductionBusy] = useState(false);
  const [productionError, setProductionError] = useState<string | null>(null);
  const [privateSources, setPrivateSources] = useState<StudioPrivateSourceView[]>([]);
  // WP-G1-05 / STD-R08：原件读取与定位预览（每次请求重新核权利与精确修订；只读草稿）。
  const [originalPreview,setOriginalPreview]=useState<{
    originalId:string;busy:boolean;busyBytes:boolean;data:StudioOriginalPreviewView|null;
    error:string|null;inlineUrl:string|null;inlineText:string|null;
  }|null>(null);
  // WP-G1-05：上传成功后递增此键，触发上方私有原件 effect 重读清单。
  const [sourceRefreshKey,setSourceRefreshKey]=useState(0);
  const [sourceChoice,setSourceChoice]=useState("");
  const [sourcePage,setSourcePage]=useState("");
  const [sourceReadError,setSourceReadError]=useState<string|null>(null);
  const acquiredOriginalId = sourceAcquisition?.taskId === currentResearch?.taskId ? sourceAcquisition?.originalId : undefined;
  useEffect(()=>{
    if(!projectId || !currentResearch){setPrivateSources([]);setSourceChoice("");setSourceReadError(null);setOriginalPreview(null);return;}
    const controller=new AbortController();
    setPrivateSources([]);setSourceChoice("");setSourceReadError(null);setOriginalPreview(null);
    void(async()=>{
      try{
        const response=await apiFetch(`/api/studio/attachments?project_id=${encodeURIComponent(projectId)}`,{
          cache:"no-store",signal:controller.signal
        });
        const body=await response.json() as {ok?:boolean;originals?:StudioPrivateSourceView[]};
        if(!response.ok||body.ok!==true||!Array.isArray(body.originals))throw Error("source_unavailable");
        if(!controller.signal.aborted) {
          setPrivateSources(body.originals);
          if (body.originals.some(original => original.original_id === acquiredOriginalId && original.registration_state === "BOUND")) {
            setSourceChoice(acquiredOriginalId ?? "");
            setSourcePage("1");
          }
        }
      }catch{if(!controller.signal.aborted)setSourceReadError("项目私有原件或正式来源登记暂时无法核验；不得自动启动D00。");}
    })();
    return()=>controller.abort();
  },[projectId,currentResearch?.taskId,acquiredOriginalId,sourceRefreshKey]);

  // WP-G1-07：资料抽屉「13类知识资产」只读投影。复用 GET /api/studio/assets（browse/详情/history/
  // references/use_events），真源按当前 Owner RLS 返回；不新建第二资产库、不在前端重算权利。
  // 未登录 / DEMO 未投影 / 读取失败都如实呈现，绝不把空结果说成「项目没有资产」。
  const [assetBrowse,setAssetBrowse]=useState<{
    projectId:string;assets:StudioAssetRow[];nextCursor:string|null;loading:boolean;error:string|null;
  }>({projectId:"",assets:[],nextCursor:null,loading:false,error:null});
  const [assetQuery,setAssetQuery]=useState("");
  const [assetKind,setAssetKind]=useState("");
  const [assetDetail,setAssetDetail]=useState<{asset:StudioAssetRow;references:Record<string,unknown>|null;error:string|null}|null>(null);
  const assetKinds=[
    "research_brief","source_anchor","reading_note","evidence_note","spacetime_candidate",
    "relation_hypothesis","humanistic_insight","research_collection","director_plan","media_selection",
    "work_revision","citation_snapshot","consented_feedback",
  ];
  const loadAssetBrowse=useCallback(async(targetProjectId:string,opts:{q?:string;kind?:string;cursor?:string;append?:boolean}={})=>{
    if(!targetProjectId)return;
    setAssetBrowse(prev=>({...prev,projectId:targetProjectId,loading:true,error:null}));
    const params=new URLSearchParams({project_id:targetProjectId,browse:"1",limit:"20"});
    if(opts.q)params.set("q",opts.q);
    if(opts.kind)params.set("kind",opts.kind);
    if(opts.cursor)params.set("cursor",opts.cursor);
    try{
      const response=await apiFetch(`/api/studio/assets?${params.toString()}`,{cache:"no-store"});
      const body=await response.json() as {
        ok?:boolean;assets?:StudioAssetRow[];next_cursor?:string|null;reason?:string;
      };
      if(!response.ok||body.ok!==true||!Array.isArray(body.assets))throw Error("asset_unavailable");
      setAssetBrowse(prev=>({
        projectId:targetProjectId,
        assets:opts.append?[...prev.assets,...body.assets!]:body.assets!,
        nextCursor:typeof body.next_cursor==="string"?body.next_cursor:null,
        loading:false,error:null,
      }));
    }catch{
      // 404(demo_route_not_projected)/503/401 统一为「投影不可用」，不伪造空列表。
      setAssetBrowse({projectId:targetProjectId,assets:[],nextCursor:null,loading:false,error:"资产只读投影当前不可用。"});
    }
  },[apiFetch]);
  const openAssetDetail=useCallback(async(asset:StudioAssetRow)=>{
    if(!projectId)return;
    setAssetDetail({asset,references:null,error:null});
    // references 接口按 revision 返回九动作 decision 与引用报告；失败单独呈现，不影响列表。
    const params=new URLSearchParams({project_id:projectId,asset_id:asset.asset_id,revision_id:asset.revision_id,references:"1"});
    try{
      const response=await apiFetch(`/api/studio/assets?${params.toString()}`,{cache:"no-store"});
      const body=await response.json() as {ok?:boolean;references?:Record<string,unknown>};
      if(!response.ok||body.ok!==true||!body.references)throw Error("references_unavailable");
      setAssetDetail({asset,references:body.references,error:null});
    }catch{
      setAssetDetail({asset,references:null,error:"引用与九动作决策当前不可用。"});
    }
  },[apiFetch,projectId]);
  // WP-G1-07 / STD-R12：资产版本历史与使用记录界面接线（复用既有 history=1 / use_events=1 只读接口）。
  // 空记录与加载失败分开呈现；选择旧修订只展示该修订的来源引用与实际使用事件，不在前端重算权利。
  const [assetHistory,setAssetHistory]=useState<{
    assetId:string;revisionId:string;loading:boolean;revisions:StudioAssetRevisionView[]|null;
    events:StudioAssetUseEventView[]|null;historyError:string|null;eventsError:string|null;
    selectedRevisionId:string|null;selectedEvents:StudioAssetUseEventView[]|null;
    selectedLoading:boolean;selectedError:string|null;
  }|null>(null);
  const reloadAssetHistory=useCallback(async(targetProjectId:string,assetId:string,revisionId:string)=>{
    setAssetHistory(prev=>({assetId,revisionId,loading:true,revisions:prev?.assetId===assetId?prev.revisions:null,
      events:prev?.assetId===assetId?prev.events:null,historyError:null,eventsError:null,
      selectedRevisionId:prev?.assetId===assetId?prev.selectedRevisionId:null,
      selectedEvents:prev?.assetId===assetId?prev.selectedEvents:null,selectedLoading:false,
      selectedError:prev?.assetId===assetId?prev.selectedError:null}));
    const revisionParams=new URLSearchParams({project_id:targetProjectId,asset_id:assetId,revision_id:revisionId});
    const historyParams=new URLSearchParams(revisionParams);historyParams.set("history","1");
    const eventParams=new URLSearchParams(revisionParams);eventParams.set("use_events","1");
    try{
      const response=await apiFetch(`/api/studio/assets?${historyParams.toString()}`,{cache:"no-store"});
      const body=await response.json() as {ok?:boolean;revisions?:StudioAssetRevisionView[]};
      if(!response.ok||body.ok!==true||!Array.isArray(body.revisions))throw Error("history_unavailable");
      setAssetHistory(prev=>prev&&prev.assetId===assetId?{...prev,loading:false,revisions:body.revisions!,historyError:null}:prev);
    }catch{
      setAssetHistory(prev=>prev&&prev.assetId===assetId?{...prev,loading:false,revisions:null,historyError:"版本历史读取失败（可能已撤权或当前不可见），未展示任何历史详情。"}:prev);
    }
    try{
      const response=await apiFetch(`/api/studio/assets?${eventParams.toString()}`,{cache:"no-store"});
      const body=await response.json() as {ok?:boolean;events?:StudioAssetUseEventView[]};
      if(!response.ok||body.ok!==true||!Array.isArray(body.events))throw Error("events_unavailable");
      setAssetHistory(prev=>prev&&prev.assetId===assetId?{...prev,events:body.events!,eventsError:null}:prev);
    }catch{
      setAssetHistory(prev=>prev&&prev.assetId===assetId?{...prev,events:null,eventsError:"使用记录读取失败（可能已撤权或当前不可见），未展示任何使用详情。"}:prev);
    }
  },[apiFetch]);
  const selectAssetHistoryRevision=useCallback(async(targetProjectId:string,assetId:string,selectedRevisionId:string)=>{
    setAssetHistory(prev=>prev&&prev.assetId===assetId?{...prev,selectedRevisionId,selectedEvents:null,selectedLoading:true,selectedError:null}:prev);
    const params=new URLSearchParams({project_id:targetProjectId,revision_id:selectedRevisionId,use_events:"1"});
    try{
      const response=await apiFetch(`/api/studio/assets?${params.toString()}`,{cache:"no-store"});
      const body=await response.json() as {ok?:boolean;events?:StudioAssetUseEventView[]};
      if(!response.ok||body.ok!==true||!Array.isArray(body.events))throw Error("events_unavailable");
      setAssetHistory(prev=>prev&&prev.selectedRevisionId===selectedRevisionId
        ?{...prev,selectedLoading:false,selectedEvents:body.events!,selectedError:null}:prev);
    }catch{
      setAssetHistory(prev=>prev&&prev.selectedRevisionId===selectedRevisionId
        ?{...prev,selectedLoading:false,selectedEvents:null,selectedError:"该修订的实际使用记录读取失败（可能已撤权），不返回私有详情。"}:prev);
    }
  },[apiFetch]);
  // G6 Studio→Personal（B3 §11.7.14 / XWK-007）：Reference 默认只登记精确 TypedRef@Revision；Copy 仅用户显式动作
  // 且源权利 retain 显式允许时才形成独立个人副本；失败按真实 reason 呈现，不推断放行、不自动触发。
  const [personalHandoff,setPersonalHandoff]=useState<{
    revisionId:string;busy:"REFERENCE"|"COPY"|null;notice:string|null;error:string|null;
  }|null>(null);
  const connectPersonal=useCallback(async(asset:StudioAssetRow,action:"REFERENCE"|"COPY")=>{
    const sourceType=asset.asset_kind==="research_collection"?"studio_research_collection"
      :asset.asset_kind==="reading_note"?"studio_reading_note":null;
    if(!sourceType){setPersonalHandoff({revisionId:asset.revision_id,busy:null,notice:null,error:"仅研究专题集与研读笔记支持引用/复制到个人空间。"});return;}
    setPersonalHandoff({revisionId:asset.revision_id,busy:action,notice:null,error:null});
    try{
      const idempotencyKey=typeof crypto!=="undefined"&&typeof crypto.randomUUID==="function"?crypto.randomUUID():undefined;
      const response=await apiFetch("/api/personal/studio-refs",{
        method:"POST",headers:{"content-type":"application/json"},
        body:JSON.stringify({
          action,
          source_ref:{source_type:sourceType,source_id:asset.asset_id,source_revision:asset.revision_id},
          ...(idempotencyKey?{idempotency_key:idempotencyKey}:{}),
        }),
      });
      const body=await response.json().catch(()=>({})) as {ok?:boolean;reason?:string;replayed?:boolean;sourceState?:string};
      if(!response.ok||body.ok!==true){
        const reason=body.reason??`HTTP ${response.status}`;
        const message=reason==="SOURCE_RIGHTS_NOT_ALLOWED"?"源权利未显式允许保留/复制，未创建副本（不推断放行）。"
          :reason==="SOURCE_REVISION_CHANGED"?"来源修订已变更，请刷新资产后重新操作。"
          :reason==="SOURCE_NOT_VISIBLE"?"来源当前不可见（可能已撤权或不属于当前账户）。"
          :reason==="TYPED_REF_INVALID"?"来源引用不合法（未登记或与资产类别不符）。"
          :reason==="PRINCIPAL_MISMATCH"?"仅来源项目所有者本人可操作。"
          :reason==="AUTH_REQUIRED"?"请先登录后再操作个人空间。"
          :`操作未完成（${reason}）`;
        setPersonalHandoff({revisionId:asset.revision_id,busy:null,notice:null,error:message});
        return;
      }
      const notice=action==="REFERENCE"
        ?`已引用到个人空间（Reference）：只登记精确引用 ${asset.asset_id.slice(0,8)}@${asset.revision_id.slice(0,8)}，不复制正文${body.replayed?"（重复提交已幂等返回）":""}。`
        :`已显式复制为独立个人副本（Copy）：仅属于你；删除副本不删除 Studio 源对象${body.replayed?"（重复提交已幂等返回）":""}。`;
      setPersonalHandoff({revisionId:asset.revision_id,busy:null,notice,error:null});
    }catch{
      setPersonalHandoff({revisionId:asset.revision_id,busy:null,notice:null,error:"操作未完成（网络错误）"});
    }
  },[apiFetch]);
  const reloadSources=useCallback(()=>{
    // 上传成功后重取私有原件清单：复用既有 effect 依赖（fingerprint 递增触发重读）。
    setSourceRefreshKey(k=>k+1);
  },[]);
  // WP-G1-05 / STD-R08：原件读取与定位预览。每次点击都重新向服务端请求（逐请求权利与精确修订），
  // 未绑定或 access_view 未显式允许时不展示任何字节；ReadUnit 不落库（只读草稿）。
  const loadOriginalPreview=useCallback(async(originalId:string)=>{
    setOriginalPreview(prev=>({originalId,busy:true,busyBytes:false,
      data:prev?.originalId===originalId?prev.data:null,error:null,
      inlineUrl:prev?.originalId===originalId?prev.inlineUrl:null,inlineText:prev?.originalId===originalId?prev.inlineText:null}));
    try{
      const response=await apiFetch(`/api/studio/attachments?original_id=${encodeURIComponent(originalId)}&preview=1`,{cache:"no-store"});
      const body=await response.json() as {ok?:boolean;preview?:StudioOriginalPreviewView};
      if(!response.ok||body.ok!==true||!body.preview){
        setOriginalPreview({originalId,busy:false,busyBytes:false,data:null,error:"原件读取与定位预览当前不可用，未返回任何字节。",inlineUrl:null,inlineText:null});return;
      }
      setOriginalPreview(prev=>prev&&prev.originalId===originalId
        ?{...prev,busy:false,data:body.preview!,error:null}
        :{originalId,busy:false,busyBytes:false,data:body.preview!,error:null,inlineUrl:null,inlineText:null});
    }catch{
      setOriginalPreview({originalId,busy:false,busyBytes:false,data:null,error:"原件读取与定位预览当前不可用，未返回任何字节。",inlineUrl:null,inlineText:null});
    }
  },[apiFetch]);
  const loadOriginalPreviewBytes=useCallback(async(originalId:string,contentType:string)=>{
    setOriginalPreview(prev=>prev&&prev.originalId===originalId?{...prev,busyBytes:true,error:null}:prev);
    try{
      const response=await apiFetch(`/api/studio/attachments?original_id=${encodeURIComponent(originalId)}&preview=1&bytes=1`,{cache:"no-store"});
      if(!response.ok){
        const body=await response.json().catch(()=>({})) as {reason?:string};
        setOriginalPreview(prev=>prev&&prev.originalId===originalId
          ?{...prev,busyBytes:false,error:`原件字节预览未放行（${body.reason??"SOURCE_PREVIEW_NOT_ALLOWED"}）：access_view 未显式允许或该类型不支持内联预览；元数据与定位仍可读，未写 ReadUnit。`}:prev);
        return;
      }
      if(contentType==="text/plain"){
        const text=await response.text();
        setOriginalPreview(prev=>prev&&prev.originalId===originalId
          ?{...prev,busyBytes:false,inlineText:text.slice(0,4000),inlineUrl:null,error:null}:prev);
        return;
      }
      const blob=await response.blob();
      const inlineUrl=URL.createObjectURL(blob);
      setOriginalPreview(prev=>{
        if(!prev||prev.originalId!==originalId){URL.revokeObjectURL(inlineUrl);return prev;}
        if(prev.inlineUrl)URL.revokeObjectURL(prev.inlineUrl);
        return {...prev,busyBytes:false,inlineUrl,inlineText:null,error:null};
      });
    }catch{
      setOriginalPreview(prev=>prev&&prev.originalId===originalId?{...prev,busyBytes:false,error:"原件内联预览请求失败，未展示任何字节。"}:prev);
    }
  },[apiFetch]);

  // WP-G1-05：受控手动上传。复用 POST /api/studio/attachments（开关/大小/类型/Origin/SHA 全在服务端
  // fail-closed）；前端仅勾选 rights_declared 并透传，成功展示真实回执、rights 恒 declared_unverified。
  const [uploadBusy,setUploadBusy]=useState(false);
  const [uploadReceipt,setUploadReceipt]=useState<StudioUploadReceipt|null>(null);
  const [uploadError,setUploadError]=useState<string|null>(null);
  const [rightsDeclared,setRightsDeclared]=useState(false);
  const uploadFileRef=useRef<HTMLInputElement|null>(null);
  const submitManualUpload=useCallback(async(file:File,projectIdForUpload:string)=>{
    if(!projectIdForUpload||!rightsDeclared||uploadBusy){
      setUploadError("请先勾选权利声明并选择研究底稿。");return;
    }
    setUploadBusy(true);setUploadError(null);setUploadReceipt(null);
    const idempotencyKey=`studio-upload:${projectIdForUpload}:${crypto.randomUUID()}`;
    const form=new FormData();
    form.set("file",file);
    form.set("project_id",projectIdForUpload);
    form.set("idempotency_key",idempotencyKey);
    form.set("rights_declared","true");
    try{
      // 同源 POST 由浏览器自动携带 Origin；attachments 服务端按 Host/Origin 校验，前端不伪造该头。
      const response=await apiFetch("/api/studio/attachments",{method:"POST",body:form});
      const body=await response.json() as StudioUploadApiBody;
      if(!response.ok||body.ok!==true||typeof body.original_id!=="string"||typeof body.revision_id!=="string"){
        const known:Record<string,string>={
          private_original_storage_unavailable:"私有原件存储当前不可用，未登记。",
          file_too_large:"文件超过体积上限，未登记。",
          invalid_original:"文件类型或参数不符合要求，未登记。",
          origin_not_allowed:"上传来源校验未通过，未登记。",
        };
        setUploadError(known[body.reason??""]??"未能登记原件，可重试同一文件。");return;
      }
      setUploadReceipt({
        original_id:body.original_id!,asset_id:body.asset_id??"",revision_id:body.revision_id!,
        sha256:body.sha256??"",byte_size:body.byte_size??0,
        state:body.state??"STORED",rights_status:"declared_unverified",
      });
      reloadSources();
    }catch{
      setUploadError("未能登记原件，可重试同一文件。");
    }finally{
      setUploadBusy(false);
      if(uploadFileRef.current)uploadFileRef.current.value="";
    }
  },[apiFetch,rightsDeclared,uploadBusy,reloadSources]);

  // WP-G1-07：用户观察编辑与研究成果主动归档写入既有 13 类 AssetRevision。
  // 必须绑定 BOUND 私有原件/来源版本引用；编辑已有资产时携带当前 revision 作 CAS，
  // 补证/归档透传真实 Task 快照；保存后重读资产列表，旧版本不可变。
  const [observationKind,setObservationKind]=useState<ObservationKind>("reading_note");
  const [observationTitle,setObservationTitle]=useState("");
  const [observationBody,setObservationBody]=useState("");
  const [observationAssetId,setObservationAssetId]=useState("");
  const [observationExpectedRevisionId,setObservationExpectedRevisionId]=useState<string|null>(null);
  const [observationOriginalId,setObservationOriginalId]=useState("");
  const [observationBusy,setObservationBusy]=useState(false);
  const [observationError,setObservationError]=useState<string|null>(null);
  const [observationReceipt,setObservationReceipt]=useState<{
    asset_id:string;revision_id:string;revision_no?:number;content_hash?:string;supplement?:string;
  }|null>(null);
  const [collectionTitle,setCollectionTitle]=useState("");
  const [collectionSummary,setCollectionSummary]=useState("");
  const [collectionAssetId,setCollectionAssetId]=useState("");
  const [collectionExpectedRevisionId,setCollectionExpectedRevisionId]=useState<string|null>(null);
  const [collectionBusy,setCollectionBusy]=useState(false);
  const [collectionError,setCollectionError]=useState<string|null>(null);
  const [collectionReceipt,setCollectionReceipt]=useState<{
    asset_id:string;revision_id:string;revision_no?:number;content_hash?:string;supplement?:string;
  }|null>(null);
  const boundOriginals=privateSources.filter(
    (item): item is StudioBoundOriginal => item.registration_state==="BOUND" && Boolean(item.source_version_id)
  );
  const submitObservationEdit=useCallback(async(targetProjectId:string)=>{
    const original=boundOriginals.find(item=>item.original_id===observationOriginalId)??boundOriginals[0];
    if(!original){setObservationError("请先完成合法原件登记并绑定来源版本，再保存观察。");return;}
    if(observationBusy)return;
    setObservationBusy(true);setObservationError(null);setObservationReceipt(null);
    try{
      const assetId=observationAssetId||crypto.randomUUID();
      const request=buildObservationWriteRequest({
        projectId:targetProjectId,assetId,kind:observationKind,
        expectedRevisionId:observationExpectedRevisionId,idempotencyKey:`studio-observation:${assetId}:${crypto.randomUUID()}`,
        title:observationTitle,body:observationBody,original,
        originTask:currentResearch,
      });
      const response=await apiFetch("/api/studio/assets",{
        method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(request),
      });
      const body=await response.json() as {
        ok?:boolean;reason?:string;asset?:{asset_id?:string;revision_id?:string;revision_no?:number;content_hash?:string};
        supplement?:SupplementWriteBackView;
      };
      if(!response.ok||body.ok!==true||!body.asset?.asset_id||!body.asset?.revision_id){
        setObservationError(`观察保存未完成：${body.reason??"asset_unavailable"}`);return;
      }
      const asset={asset_id:body.asset.asset_id,revision_id:body.asset.revision_id,
        revision_no:body.asset.revision_no,content_hash:body.asset.content_hash};
      setObservationAssetId(asset.asset_id);
      setObservationExpectedRevisionId(asset.revision_id);
      setObservationOriginalId(original.original_id);
      setObservationReceipt({asset_id:asset.asset_id,revision_id:asset.revision_id,
        revision_no:asset.revision_no,content_hash:asset.content_hash,
        supplement:supplementNoteOf(body.supplement,setU1DecisionReceipt)});
      await loadAssetBrowse(targetProjectId,{q:assetQuery,kind:assetKind});
    }catch{
      setObservationError("观察保存未完成，未覆盖既有修订。");
    }finally{setObservationBusy(false);}
  },[apiFetch,boundOriginals,currentResearch,loadAssetBrowse,observationAssetId,
    observationBody,observationBusy,observationExpectedRevisionId,observationKind,observationOriginalId,
    observationTitle,assetQuery,assetKind]);
  const submitResearchCollection=useCallback(async(targetProjectId:string)=>{
    if(!boundOriginals.length){setCollectionError("请先完成合法原件登记并绑定来源版本，再归档研究成果。");return;}
    if(collectionBusy)return;
    setCollectionBusy(true);setCollectionError(null);setCollectionReceipt(null);
    try{
      const assetId=collectionAssetId||crypto.randomUUID();
      const request=buildResearchCollectionWriteRequest({
        projectId:targetProjectId,assetId,expectedRevisionId:collectionExpectedRevisionId,
        idempotencyKey:`studio-collection:${assetId}:${crypto.randomUUID()}`,
        title:collectionTitle,summary:collectionSummary,
        originals:observationOriginalId
          ? boundOriginals.filter(item=>item.original_id===observationOriginalId)
          : boundOriginals.slice(0,10),
        dependencyRevisionIds:observationExpectedRevisionId?[observationExpectedRevisionId]:undefined,
        originTask:currentResearch,
      });
      const response=await apiFetch("/api/studio/assets",{
        method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(request),
      });
      const body=await response.json() as {
        ok?:boolean;reason?:string;asset?:{asset_id?:string;revision_id?:string;revision_no?:number;content_hash?:string};
        supplement?:SupplementWriteBackView;
      };
      if(!response.ok||body.ok!==true||!body.asset?.asset_id||!body.asset?.revision_id){
        setCollectionError(`成果归档未完成：${body.reason??"asset_unavailable"}`);return;
      }
      const asset={asset_id:body.asset.asset_id,revision_id:body.asset.revision_id,
        revision_no:body.asset.revision_no,content_hash:body.asset.content_hash};
      setCollectionAssetId(asset.asset_id);
      setCollectionExpectedRevisionId(asset.revision_id);
      setCollectionReceipt({asset_id:asset.asset_id,revision_id:asset.revision_id,
        revision_no:asset.revision_no,content_hash:asset.content_hash,
        supplement:supplementNoteOf(body.supplement,setU1DecisionReceipt)});
      await loadAssetBrowse(targetProjectId,{q:assetQuery,kind:assetKind});
    }catch{
      setCollectionError("成果归档未完成，未覆盖既有修订。");
    }finally{setCollectionBusy(false);}
  },[apiFetch,boundOriginals,collectionAssetId,collectionBusy,collectionExpectedRevisionId,
    collectionSummary,collectionTitle,currentResearch,loadAssetBrowse,observationExpectedRevisionId,
    observationOriginalId,assetQuery,assetKind]);

  const productionPollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => {
    if (productionPollRef.current !== null) clearInterval(productionPollRef.current);
  }, []);
  function stopProductionPoll() {
    if (productionPollRef.current !== null) clearInterval(productionPollRef.current);
    productionPollRef.current = null;
  }

  // 画面候选素材（从资产台账取的 verified 素材，预览阶段展示）
  const [mediaCandidates, setMediaCandidates] = useState<StudioMediaCandidateView[] | null>(null);

  const [mediaError, setMediaError] = useState<string | null>(null);

  useEffect(() => {
    if (!savedWork) { setMediaCandidates(null); setMediaError(null); return; }
    const controller = new AbortController();
    setMediaCandidates(null); setMediaError(null);
    void (async () => {
      try {
        const response = await apiFetch(`/api/studio/works/${encodeURIComponent(savedWork.workId)}/media-candidates`, {cache:"no-store",signal:controller.signal});
        const body = await response.json();
        if (!response.ok || body.ok !== true || !Array.isArray(body.assets)) throw new Error();
        if (!controller.signal.aborted) setMediaCandidates(body.assets);
      } catch { if (!controller.signal.aborted) setMediaError("素材目录暂不可读；未选择或替换任何素材。"); }
    })();
    return () => controller.abort();
  }, [savedWork?.workId]);

  // S-04 / H-08：版本历史 / 局部改稿 / 恢复——真实页面统一走既有 WorkRevision 真源与 CAS 合同。
  const [revisionList, setRevisionList] = useState<StudioRevisionView[] | null>(null);
  const [revisionError, setRevisionError] = useState<string | null>(null);
  const [editBody, setEditBody] = useState("");
  const [editBusy, setEditBusy] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState<string | null>(null);
  const [diffBaseNo, setDiffBaseNo] = useState<number | null>(null);
  const [compareView, setCompareView] = useState<StudioRevisionCompareView | null>(null);
  const [compareError, setCompareError] = useState<string | null>(null);
  const [compareBusy, setCompareBusy] = useState(false);
  // Live 局部改稿：对当前精确修订逐段编辑（title / narration / visual），改动即新不可变修订（CAS）。
  const [editBeatIndex, setEditBeatIndex] = useState(0);
  const [editBeatTitle, setEditBeatTitle] = useState("");
  const [editBeatNarration, setEditBeatNarration] = useState("");
  const [editBeatVisual, setEditBeatVisual] = useState("");
  // 02-03：局部改稿的独立用户决定（采纳保留 / 放弃并回退到上一精确版为新草稿）；每请求绑定精确修订/CAS/幂等键。
  const [decisionBusy, setDecisionBusy] = useState(false);
  const [decisionMsg, setDecisionMsg] = useState<string | null>(null);
  const [decisionReceipt, setDecisionReceipt] = useState<{
    decision: string; kept: boolean; revision_id: string; revision_no?: number;
    source_revision_id?: string; rejected_revision_id?: string;
  } | null>(null);
  const currentRevisionIndex = revisionList && savedWork ? revisionList.findIndex((r) => r.revisionId === savedWork.revisionId) : -1;
  const previousRevisionOption = revisionList && currentRevisionIndex > 0 ? revisionList[currentRevisionIndex - 1] : null;

  useEffect(() => {
    if (!savedWork) { setRevisionList(null); setRevisionError(null); setEditBody(""); setDiffBaseNo(null); setCompareView(null); setCompareError(null); return; }
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await apiFetch(`/api/studio/works/${encodeURIComponent(savedWork.workId)}/revisions`, { cache: "no-store", signal: controller.signal });
        const body = await response.json() as { ok?: boolean; revisions?: StudioRevisionView[] };
        if (!response.ok || body.ok !== true || !Array.isArray(body.revisions)) throw new Error();
        if (!controller.signal.aborted) {
          setRevisionList(body.revisions);
          setRevisionError(null);
          const current = body.revisions[body.revisions.length - 1];
          if (current) setEditBody(current.bodyText);
        }
      } catch { if (!controller.signal.aborted) { setRevisionList(null); setRevisionError("暂时无法读取版本历史。"); } }
    })();
    return () => controller.abort();
  }, [savedWork?.workId, savedWork?.revisionId, demo, apiFetch]);

  useEffect(() => {
    if (!savedWork || demo) return;
    const list = beats ?? [];
    if (!list.length) return;
    const idx = Math.min(editBeatIndex, list.length - 1);
    const beat = list[idx];
    if (!beat) return;
    setEditBeatIndex(idx);
    setEditBeatTitle(typeof beat.title === "string" ? beat.title : "");
    setEditBeatNarration(typeof beat.narration === "string" ? beat.narration : "");
    setEditBeatVisual(typeof beat.visual === "string" ? beat.visual : "");
  }, [savedWork?.revisionId, beats, editBeatIndex, savedWork, demo]);

  async function reloadRevisions(workId: string): Promise<StudioRevisionView[] | null> {
    setCompareView(null);
    setCompareError(null);
    const response = await apiFetch(`/api/studio/works/${encodeURIComponent(workId)}/revisions`, { cache: "no-store" });
    const body = await response.json() as { ok?: boolean; revisions?: StudioRevisionView[] };
    if (response.ok && body.ok === true && Array.isArray(body.revisions)) {
      setRevisionList(body.revisions);
      const current = body.revisions[body.revisions.length - 1];
      if (current) setEditBody(current.bodyText);
      return body.revisions;
    }
    return null;
  }

  function liveSnapshotFor(nextBeats: Beat[], title: string): string {
    return revisionSnapshotValue(title, adoptedBrief, adoptedDefinition, nextBeats);
  }

  async function saveNewRevision() {
    if (!savedWork || editBusy) return;
    setEditBusy(true);
    setRestoreMsg(null);
    try {
      if (demo) {
        const res = await apiFetch(`/api/studio/works/${encodeURIComponent(savedWork.workId)}/revisions`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ body_text: editBody }),
        });
        const body = await res.json() as { ok?: boolean; revisionId?: string; revisionNo?: number };
        if (body.ok !== true || typeof body.revisionId !== "string" || !body.revisionId) throw new Error();
        setSavedWork((prev) => (prev ? { ...prev, revisionId: body.revisionId as string, revisionNo: body.revisionNo } : prev));
        setRestoreMsg(`已保存第 ${body.revisionNo} 版（旧正文不可覆盖）。`);
        await reloadRevisions(savedWork.workId);
        return;
      }
      const list = beats ?? [];
      const old = list[editBeatIndex];
      if (!old) throw new Error("beat_required");
      const patch: Record<string, string> = {};
      const nextTitle = editBeatTitle.trim();
      const nextNarration = editBeatNarration.trim();
      const nextVisual = editBeatVisual.trim();
      if (nextTitle && nextTitle !== (old.title ?? "")) patch.title = nextTitle;
      if (nextNarration && nextNarration !== (old.narration ?? "")) patch.narration = nextNarration;
      if (nextVisual && nextVisual !== (old.visual ?? "")) patch.visual = nextVisual;
      if (Object.keys(patch).length === 0) {
        setRestoreMsg("没有检测到改动；原修订保持不变。");
        return;
      }
      const expected = savedWork.revisionNo ?? revisionList?.[revisionList.length - 1]?.revisionNo ?? 1;
      const res = await apiFetch(`/api/studio/works/${encodeURIComponent(savedWork.workId)}/rewrite-beat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ expected_revision_no: expected, beat_diff: [{ index: editBeatIndex, patch }] }),
      });
      const body = await res.json() as { ok?: boolean; revision_id?: string; revision_no?: number; reason?: string };
      if (res.status === 409 || body.reason === "version_conflict") {
        setRestoreMsg(`版本冲突：服务上已是第 ${body.revision_no ?? "更新"} 版，未覆盖任何内容；请核对最新修订后再修改。`);
        await reloadRevisions(savedWork.workId);
        return;
      }
      if (!res.ok || body.ok !== true || typeof body.revision_id !== "string" || !body.revision_id) {
        setRestoreMsg(body.reason === "invalid_beat_diff" ? "改动不合法（标题/旁白不能为空），未创建新修订。" : "保存新修订失败，原修订已保留。");
        return;
      }
      const nextBeats = list.map((beat, index) => (index === editBeatIndex ? { ...beat, ...patch } : beat));
      const title = workTitle.trim() || revisionList?.[revisionList.length - 1]?.title || "";
      setBeats(nextBeats);
      setSavedWork((prev) => (prev ? {
        ...prev,
        revisionId: body.revision_id as string,
        revisionNo: body.revision_no,
        snapshot: liveSnapshotFor(nextBeats, title),
      } : prev));
      setVersionConfirmed(false);
      await reloadRevisions(savedWork.workId);
      setRestoreMsg(`已保存为第 ${body.revision_no} 版不可变修订（历史修订未覆盖）；请在创作阶段重新确认此版本后再提交。`);
    } catch { setRestoreMsg(demo ? "保存新版本失败，原修订已保留。" : "保存新修订失败，原修订已保留。"); }
    finally { setEditBusy(false); }
  }

  async function restoreRevision(revisionId: string) {
    if (!savedWork) return;
    setRestoreMsg(null);
    try {
      const res = await apiFetch(`/api/studio/works/${encodeURIComponent(savedWork.workId)}/restore`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(demo
          ? { revision_id: revisionId }
          : {
              source_revision_id: revisionId,
              expected_revision_no: revisionList?.[revisionList.length - 1]?.revisionNo,
              operation_id: crypto.randomUUID(),
            }),
      });
      const body = await res.json() as { ok?: boolean; revisionId?: string; revisionNo?: number; revision_id?: string; revision_no?: number; reason?: string };
      if (res.status === 409 || body.reason === "version_conflict") {
        setRestoreMsg(`版本冲突：服务上已是第 ${body.revision_no ?? "更新"} 版，未恢复；已刷新最新修订列表。`);
        await reloadRevisions(savedWork.workId);
        return;
      }
      if (body.ok !== true) throw new Error(body.reason ?? "restore_failed");
      if (demo) {
        if (typeof body.revisionId !== "string" || !body.revisionId) throw new Error();
        setSavedWork((prev) => (prev ? { ...prev, revisionId: body.revisionId as string, revisionNo: body.revisionNo } : prev));
        setRestoreMsg(`已恢复到新修订 ${body.revisionNo}（历史正文未覆盖）。`);
        await reloadRevisions(savedWork.workId);
        return;
      }
      const newRevisionId = body.revision_id;
      const newRevisionNo = body.revision_no;
      if (typeof newRevisionId !== "string" || !newRevisionId) throw new Error();
      const sourceRevision = revisionList?.find((item) => item.revisionId === revisionId);
      // 精确恢复该历史修订绑定的导演来源与正文；旧版没有绑定则保持当前选案，不伪造绑定。
      const sourcePlan = sourceRevision?.plan && typeof sourceRevision.plan === "object" ? sourceRevision.plan as DirectorPlan : null;
      const sourcePlanId = sourceRevision?.directorSource?.planId ?? null;
      const sourceSelected = sourceRevision?.directorSource?.selected === "A" || sourceRevision?.directorSource?.selected === "B"
        ? sourceRevision.directorSource?.selected as "A" | "B" : null;
      const bound = sourceRevision?.directorSource?.projectId === projectId && Boolean(sourcePlanId) && Boolean(sourceSelected) && Boolean(sourcePlan);
      const sourceBrief = typeof sourceRevision?.brief === "string" ? sourceRevision.brief : adoptedBrief;
      const effectivePlot = bound && sourcePlan ? sourcePlan : adoptedDefinition;
      if (bound && sourcePlanId && sourceSelected) {
        setSelectedPlan(sourceSelected);
        setAdoptedPlanId(sourcePlanId);
      }
      if (Array.isArray(sourceRevision?.beats)) {
        const restoredBeats = sourceRevision.beats as Beat[];
        // 新版修订由服务端复制源修订的标题/正文/方案；页内状态须同步为同一口径，
        // 否则随后的「确认并保存此版本」会把标题差异误判成内容已更改。
        const restoredTitle = (sourceRevision.title || workTitle).trim() || workTitle.trim();
        setWorkTitle(restoredTitle);
        setAdoptedDefinition(effectivePlot);
        setAdoptedBrief(sourceBrief);
        setBeats(restoredBeats);
        setSavedWork((prev) => (prev ? {
          ...prev,
          revisionId: newRevisionId,
          revisionNo: newRevisionNo,
          snapshot: revisionSnapshotValue(restoredTitle, sourceBrief, effectivePlot, restoredBeats),
        } : prev));
      } else {
        setSavedWork((prev) => (prev ? { ...prev, revisionId: newRevisionId, revisionNo: newRevisionNo } : prev));
      }
      setVersionConfirmed(false);
      setRestoreMsg(`已基于指定历史版本创建新修订 ${newRevisionNo}（不覆盖历史）；请在创作阶段重新确认此版本后再提交。`);
      await reloadRevisions(savedWork.workId);
    } catch { setRestoreMsg("恢复失败，原修订未受影响。"); }
  }

  // 02-03 / API-079：局部改稿的独立用户决定。采纳 = 保留精确当前修订；放弃 = 显式指定上一精确修订
  // 为来源，按 CAS 与 operation_id 开新草稿（不可变历史不覆盖）。暂缓不执行保存（草稿仅在本页，不落提案表）。
  async function decideRewrite(action: "accept" | "reject", sourceRevisionId?: string) {
    if (!savedWork || decisionBusy) return;
    setDecisionBusy(true);
    setDecisionMsg(null);
    setDecisionReceipt(null);
    try {
      const currentNo = savedWork.revisionNo ?? revisionList?.[revisionList.length - 1]?.revisionNo;
      const body: Record<string, unknown> = {
        action,
        revision_id: savedWork.revisionId,
        ...(typeof currentNo === "number" ? { expected_revision_no: currentNo } : {}),
      };
      if (action === "reject") {
        if (!sourceRevisionId) { setDecisionMsg("放弃改动须指明回到哪个精确历史修订（上一版）；原修订保持不变。"); return; }
        body.source_revision_id = sourceRevisionId;
        body.operation_id = crypto.randomUUID();
      }
      const res = await apiFetch(`/api/studio/works/${encodeURIComponent(savedWork.workId)}/rewrite-decisions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await res.json().catch(() => null) as {
        ok?: boolean; reason?: string; revision_id?: string; revision_no?: number; kept?: boolean;
        decision?: string; source_revision_id?: string; rejected_revision_id?: string;
      } | null;
      if (!res.ok || result?.ok !== true) {
        const reason = result?.reason ?? "rewrite_decision_unavailable";
        const text: Record<string, string> = {
          version_conflict: `版本冲突：服务上已是第 ${result?.revision_no ?? "更新"} 版，未创建或覆盖任何修订；已刷新版本列表。`,
          revision_not_current: "目标修订已不是当前最新修订；请在最新修订上重新决定，未创建或覆盖任何修订。",
          source_revision_not_found: "指定的回退来源修订不属于该作品，未创建任何新修订。",
          source_revision_id_required: "放弃改动须指明精确来源修订，未创建任何新修订。",
          forbidden: "无权对该作品做改稿决定。",
          revision_not_bound: "该修订不属于当前作品，未创建或覆盖任何修订。",
          explicit_confirmation_required: "缺少显式决定参数，未创建或覆盖任何修订。",
        };
        setDecisionMsg(text[reason] ?? "改稿决定未受理；原修订保持不变，可刷新后重试。");
        if (reason === "version_conflict" || reason === "revision_not_current") await reloadRevisions(savedWork.workId);
        return;
      }
      setDecisionReceipt({
        decision: String(result.decision ?? action),
        kept: result.kept === true,
        revision_id: String(result.revision_id ?? ""),
        revision_no: typeof result.revision_no === "number" ? result.revision_no : undefined,
        source_revision_id: result.source_revision_id,
        rejected_revision_id: result.rejected_revision_id,
      });
      if (action === "accept") {
        setDecisionMsg("已采纳并保留当前精确修订（kept，不新增版本）；历史修订保持不变。");
        return;
      }
      const nextId = typeof result.revision_id === "string" ? result.revision_id : "";
      const nextNo = typeof result.revision_no === "number" ? result.revision_no : undefined;
      if (!nextId) { setDecisionMsg("放弃决定已受理但未返回新草稿修订，请刷新核对。"); return; }
      const sourceRevision = revisionList?.find((item) => item.revisionId === sourceRevisionId);
      const sourcePlan = sourceRevision?.plan && typeof sourceRevision.plan === "object" ? sourceRevision.plan as DirectorPlan : null;
      const sourcePlanId = sourceRevision?.directorSource?.planId ?? null;
      const sourceSelected = sourceRevision?.directorSource?.selected === "A" || sourceRevision?.directorSource?.selected === "B"
        ? sourceRevision.directorSource?.selected as "A" | "B" : null;
      const bound = sourceRevision?.directorSource?.projectId === projectId && Boolean(sourcePlanId) && Boolean(sourceSelected) && Boolean(sourcePlan);
      const sourceBrief = typeof sourceRevision?.brief === "string" ? sourceRevision.brief : adoptedBrief;
      const effectivePlot = bound && sourcePlan ? sourcePlan : adoptedDefinition;
      if (bound && sourcePlanId && sourceSelected) {
        setSelectedPlan(sourceSelected);
        setAdoptedPlanId(sourcePlanId);
      }
      if (Array.isArray(sourceRevision?.beats)) {
        const restoredBeats = sourceRevision.beats as Beat[];
        const restoredTitle = (sourceRevision.title || workTitle).trim() || workTitle.trim();
        setWorkTitle(restoredTitle);
        setAdoptedDefinition(effectivePlot);
        setAdoptedBrief(sourceBrief);
        setBeats(restoredBeats);
        setSavedWork((prev) => (prev ? {
          ...prev,
          revisionId: nextId,
          revisionNo: nextNo,
          snapshot: revisionSnapshotValue(restoredTitle, sourceBrief, effectivePlot, restoredBeats),
        } : prev));
      } else {
        setSavedWork((prev) => (prev ? { ...prev, revisionId: nextId, revisionNo: nextNo } : prev));
      }
      setDecisionMsg(`已放弃被替换的修订并基于指定历史修订创建新草稿修订${typeof nextNo === "number" ? `（第 ${nextNo} 版）` : ""}；旧修订与旧历史均保留，请重新确认精确版本后再预检提交。`);
      setRestoreMsg(null);
      setVersionConfirmed(false);
      await reloadRevisions(savedWork.workId);
    } catch { setDecisionMsg("改稿决定请求失败，原修订保持不变。"); }
    finally { setDecisionBusy(false); }
  }

  // STC-06 Batch-08 / STD-C12：服务端精确双修订多维比较（只读唯一真源，不新建版本历史）。
  async function compareRevisions(baseRevisionId: string) {
    if (!savedWork || compareBusy) return;
    const targetRevisionId = savedWork.revisionId;
    if (!targetRevisionId || baseRevisionId === targetRevisionId) {
      setCompareView(null);
      setCompareError("基线与目标为同一精确修订，无需比较；未改动任何修订。");
      return;
    }
    setCompareBusy(true);
    setCompareError(null);
    try {
      const res = await apiFetch(
        `/api/studio/works/${encodeURIComponent(savedWork.workId)}/revisions/compare?base=${encodeURIComponent(baseRevisionId)}&target=${encodeURIComponent(targetRevisionId)}`,
        { cache: "no-store" }
      );
      const body = await res.json().catch(() => null) as (Partial<StudioRevisionCompareView> & { ok?: boolean; reason?: string }) | null;
      if (!res.ok || body?.ok !== true || !body.diff || !body.base || !body.target) throw new Error(body?.reason ?? "compare_failed");
      setCompareView(body as StudioRevisionCompareView);
    } catch {
      setCompareView(null);
      setCompareError("版本比较暂不可用；未改写任何修订，历史版本保持不变。");
    } finally {
      setCompareBusy(false);
    }
  }

  async function ask(q: string) {
    const text = q.trim();
    if (!text || busy || projectBusy || submitLock.current) return;
    const draft = draftBriefKey(text, briefMeta);
    if (!draft.brief) {
      const normalized = normalizeResearchBrief(rawBriefFromForm(text, briefMeta));
      const issues = normalized.ok ? [] : normalized.issues;
      setBriefError("委托字段需要修正：" + issues.map((issue) => `${issue.field}（${issue.code}）`).join("、"));
      return;
    }
    setBriefError(null);
    stopProductionPoll();
    setCurrentResearch(null);
    setSourceChoice("");setSourcePage("");
    lastTaskIdRef.current = null;
    setProduction(null);
    setD00Authorization(null);
    setResumeD01Eligible(false);
    setFailureNavigation(null);
    setProductionError(null);
    // WP-G1-03：提交前不再本地写“已确认”；U0 只由服务端持久化回执派生（响应带 u0_receipt 才置 confirmedDraftKey）。
    setBusy(true);
    try {
      const briefInput = rawBriefFromForm(text, briefMeta);
      // 用户不选项目：第一句话时后台自动建立研究底稿并绑定本次创作。
      const activeProjectId = projectId || await ensureProject(text);
      if (!activeProjectId) return;
      const fingerprint=JSON.stringify({projectId:activeProjectId,prompt:text,topic:"generic",briefKey:draft.key});
      if(requestAttempt.current?.fingerprint!==fingerprint)
        requestAttempt.current={fingerprint,id:crypto.randomUUID()};
      const res = await apiFetch("/api/studio/research-tasks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ brief: briefInput, topic: "generic", project_id: activeProjectId, idempotency_key: requestAttempt.current.id }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        reason?: string;
        degraded?: boolean;
        decision?: AgentDecision;
        task_id?: string;
        status?: 'done'|'hold';
        hold_reason?: string;
        missing_requirements?: string[];
        brief_missing_fields?: string[];
        brief_missing_constraints?: string[];
        u0_receipt?: U0ReceiptView | null;
        gap_projection?: { gaps?: StructuredGapView[] } | null;
        production?: { ok?: boolean; run_id?: string; reason?: string } | null;
        research_leads?: Array<{ id: string; acquisition_candidate?: { provider_license_hint?: string; provider_rights_hint?: string; content_availability?: string } }>;
      };
      if (json.research_leads) {
        const map: Record<string, { license: string; rights: string; availability: string }> = {};
        for (const lead of json.research_leads) {
          if (lead.acquisition_candidate) {
            map[lead.id] = {
              license: lead.acquisition_candidate.provider_license_hint ?? "未知",
              rights: lead.acquisition_candidate.provider_rights_hint ?? "未核验",
              availability: lead.acquisition_candidate.content_availability ?? "未知",
            };
          }
        }
        setLeadRights(map);
      }
      if(res.ok&&json.ok)requestAttempt.current=null;
      // 服务端持久化的 U0 回执必须绑定同一 task_id；没有回执就不确认 U0。
      const u0Receipt = json.u0_receipt && json.task_id && json.u0_receipt.task_id === json.task_id ? json.u0_receipt : null;
      const gapProjection = Array.isArray(json.gap_projection?.gaps) ? json.gap_projection!.gaps! : null;
      const confirmedKey = u0Receipt ? draft.key : undefined;
      if (!res.ok || !json.ok) {
        setBriefError(json.reason === "brief_invalid" || json.reason === "brief_fields_missing"
          ? "委托字段未通过校验：未创建任务，也未启动研究。请修正字段或约束后重试。"
          : "研究委托未被服务端受理：未确认 U0，也未启动研究。");
        setDelegation({ brief: text, judgement: "委托未被服务端受理：尚未确认，也未启动研究。", u0Receipt: null, gapProjection });
        return;
      }
      if (json.task_id) {
        lastTaskIdRef.current = json.task_id;
        if (json.status === "done" || json.status === "hold")
          setCurrentResearch({ taskId: json.task_id, status: json.status });
      }
      if (json.status === 'hold') {
        const missing:Record<string,string>={
          REAL_PROVIDER_UNAVAILABLE:'研究模型尚未接通',
          SOURCE_ACQUISITION_UNAVAILABLE:'合法来源获取服务尚未接通',
          AGENT_QUALIFICATION_CONTEXT_REQUIRED:'当前研究用途的知识读取资格尚未配置',
          PERSISTENT_TOOL_LEDGER_REQUIRED:'需要持久研究委托与预算核准',
          PROVIDER_UNDERSTANDING_NOT_VERIFIED:'研究模型未返回可核实的理解结果',
          SOURCE_OR_QUALIFICATION_UNAVAILABLE:'来源获取或当前知识资格服务暂时不可用，有限结果已保留',
          U0_CONFIRMATION_RECEIPT_FAILED:'U0 确认回执未能持久化，研究未启动',
        };
        setDelegation({
          brief: text,
          judgement: u0Receipt
            ? "委托已保存，U0 已由服务端回执确认；研究暂停，尚未完成。"
            : "委托已保存，但未收到持久化 U0 回执：尚未确认 U0，也未启动研究。",
          taskRef: json.task_id,
          u0Receipt,
          ...(confirmedKey ? { confirmedDraftKey: confirmedKey } : {}),
          gapProjection,
          gaps: json.missing_requirements?.length
            ? json.missing_requirements.map((code) => missing[code] ?? "相关执行前提尚未满足")
            : [
                json.hold_reason === "budget"
                  ? "需要核准足够的研究预算"
                  : "需要核对执行条件或尚未确认的回执，不能直接重试研究",
              ],
        });
        return;
      }
      const decision = res.ok && json.ok ? json.decision : undefined;
      if (!decision) {
        setDelegation({ brief: text, judgement: "这一下没接上，可以再问一次。", u0Receipt, ...(confirmedKey ? { confirmedDraftKey: confirmedKey } : {}), ...(json.task_id ? { taskRef: json.task_id } : {}), gapProjection });
        return;
      }
      setDelegation({
        brief: text,
        judgement: decision.mohenLine,
        materials: decision.materials,
        gaps: decision.gaps,
        clarify: decision.clarifyQuestion,
        degraded: !!json.degraded,
        ...(json.task_id ? { taskRef: json.task_id } : {}),
        u0Receipt,
        ...(confirmedKey ? { confirmedDraftKey: confirmedKey } : {}),
        gapProjection,
      });
      // ST-01 saves research/brief only. ST-04 is a separate Creator action:
      // never infer that production has started from the research response.
    } catch {
      setBriefError("网络或服务异常：未收到 U0 回执，尚未确认，也未启动研究。");
      setDelegation({ brief: text, judgement: "这一下没接上，可以再问一次。", u0Receipt: null });
    } finally {
      setBusy(false);
    }
  }

  const [canRequestUnderstandingRecovery, setCanRequestUnderstandingRecovery] = useState<string | null>(null);

  async function continueResearch(recoverUnderstanding = false) {
    if (busy || currentResearch?.status !== "hold") return;
    if (currentResearch.userState === "STOPPED") {
      setResumeNotice("这份研究已由你停止：历史与回执保留，不能续跑。");
      return;
    }
    const {taskId} = currentResearch;
    const path = `/api/studio/research-tasks/${encodeURIComponent(taskId)}`;
    setBusy(true);
    setResumeNotice(null);
    try {
      const response = await apiFetch(`${path}/resume`, recoverUnderstanding
        ? {method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({recover_understanding:true})}
        : {method:"POST"});
      if (!response.ok) {
        const result = await response.json() as {reason?:string};
        setCanRequestUnderstandingRecovery(result.reason === "resume_step_checkpoint_required" ? taskId : null);
        setResumeNotice(result.reason === "research_prerequisites"
          ? "研究仍在暂停，模型或知识读取前提尚未就绪。"
          : result.reason === "task_stopped"
            ? "这份研究已停止，不能续跑。"
            : result.reason === "resume_step_checkpoint_required"
              ? "原委托已有执行回执，须从已完成步骤之后恢复。当前不能重复运行已完成的步骤。"
              : "研究暂时无法继续，请查看已保存任务的状态。");
        return;
      }
      if (recoverUnderstanding) {
        setCanRequestUnderstandingRecovery(null);
        setResumeNotice("已补跑一次问题理解并保存结果。下一步可从正式检索继续原委托。");
        return;
      }
      const status = await apiFetch(`${path}/status`, {cache:"no-store"});
      const statusBody = await status.json() as {user_state?:string|null;task?:{task_id?:string;status?:string;checkpoint?:unknown}};
      const task = statusBody.task;
      const raw = task?.checkpoint;
      const checkpoint = (typeof raw === "string" ? JSON.parse(raw) : raw) as
        {decision?:AgentDecision;materialRead?:{state?:string}} | undefined;
      const decision = checkpoint?.decision;
      if (!status.ok || task?.task_id !== taskId || task.status !== "done") {
        setCurrentResearch((current) => current && current.taskId === taskId
          ? { ...current, userState: asUserControlState(statusBody.user_state) ?? current.userState }
          : current);
        setResumeNotice("续跑已提交，请通过资料台重新打开本项目，核对最新状态。");
        return;
      }
      const materialsPending = checkpoint?.materialRead?.state === "HOLD" || !decision?.mohenLine;
      setCurrentResearch({taskId,status:"done",materialsPending,userState:asUserControlState(statusBody.user_state)});
      if (materialsPending || !decision) {
        setResumeNotice("原委托已完成查找。可在待验证候选中选择来源，材料仍待核验。");
        return;
      }
      setDelegation((current) => ({
        brief: current?.brief ?? "",
        judgement: decision.mohenLine,
        materials: decision.materials,
        gaps: decision.gaps,
        clarify: decision.clarifyQuestion,
        taskRef: taskId,
      }));
      setResumeNotice("已继续原研究委托。");
    } catch {
      setResumeNotice("未能确认续跑结果，请通过资料台核对原任务状态。");
    } finally {
      setBusy(false);
    }
  }

  /** WP-G1-04：用户主动暂停/停止（服务端在安全检查点边界持久化并追加真实事件）。 */
  async function controlResearch(action: "pause" | "stop") {
    if (!currentResearch || currentResearch.status !== "hold" || userControlBusy || busy) return;
    const taskId = currentResearch.taskId;
    setUserControlBusy(action);
    setUserControlMsg(null);
    try {
      const response = await apiFetch(`/api/studio/research-tasks/${encodeURIComponent(taskId)}/${action}`, { method: "POST" });
      const body = await response.json() as { ok?: boolean; reason?: string; user_state?: string; replayed?: boolean };
      if (!response.ok || body.ok !== true) {
        setUserControlMsg(body.reason === "task_stopped"
          ? "这份研究已停止，不能续跑。"
          : body.reason === "task_not_hold"
            ? "只有处于暂停（hold）检查点的任务才能由你暂停或停止。"
            : "操作未生效，请刷新后核对任务状态。");
        return;
      }
      const nextState = action === "pause" ? "PAUSED" : "STOPPED";
      setCurrentResearch((current) => current && current.taskId === taskId ? { ...current, userState: nextState } : current);
      setUserControlMsg(action === "pause"
        ? "已由你暂停：当前检查点与回执保留，可稍后继续原委托一次。"
        : "已停止这份研究：历史与回执保留，不能再续跑。");
    } catch {
      setUserControlMsg("操作结果未确认，请刷新后核对任务状态。");
    } finally {
      setUserControlBusy(null);
    }
  }

  /** 02-01 U1：真实决定经服务端当前快照摘要与版本校验后持久化到既有研究任务检查点与事件。 */
  async function submitU1Decision(decision: "Accept" | "Reject" | "Defer" | "Continue") {
    if (demo) {
      if (decision === "Accept") {
        setEvidenceAccepted(true);
        setDemoStudioGateMarks({ evidenceAccepted: true });
      }
      return;
    }
    if (!currentResearch || u1DecisionBusy || busy || submitBusy || generating || directing) return;
    const taskId = currentResearch.taskId;
    setU1DecisionBusy(true);
    setU1DecisionMsg(null);
    try {
      const path = `/api/studio/research-tasks/${encodeURIComponent(taskId)}/evidence-accept`;
      const current = await apiFetch(path, { cache: "no-store" });
      const currentBody = await current.json() as {
        ok?: boolean; current_digest?: string; checkpoint_version?: number; reason?: string;
      };
      if (!current.ok || currentBody.ok !== true || !currentBody.current_digest ||
          typeof currentBody.checkpoint_version !== "number") {
        setU1DecisionMsg("当前证据快照无法核对，U1 决定未保存。");
        return;
      }
      const response = await apiFetch(path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          decision,
          ...(projectId ? { project_id: projectId } : {}),
          expected_checkpoint_version: currentBody.checkpoint_version,
          snapshot_digest: currentBody.current_digest,
          idempotency_key: crypto.randomUUID(),
        }),
      });
      const result = await response.json() as {
        ok?: boolean; reason?: string;
        receipt?: { receipt_id: string; decision: string; checkpoint_version: number };
        replayed?: boolean;
      };
      if (!response.ok || result.ok !== true || !result.receipt) {
        setU1DecisionMsg(result.reason === "material_basis_required"
          ? "当前材料尚未通过读取核验，U1 决定未保存。"
          : result.reason === "snapshot_digest_mismatch" || result.reason === "checkpoint_version_conflict"
            ? "证据快照或版本已变化，请刷新后重新核对再决定。"
            : "U1 决定未保存，请刷新后核对任务状态。");
        return;
      }
      setU1DecisionReceipt({ ...result.receipt, current_valid: true });
      setEvidenceAccepted(result.receipt.decision === "Accept");
      setU1DecisionMsg(`U1 决定已保存（${decision}${result.replayed ? "，幂等回放" : ""}，回执 ${result.receipt.receipt_id.slice(0, 8)}…）。`);
    } catch {
      setU1DecisionMsg("U1 决定结果未确认，请刷新后核对任务状态。");
    } finally {
      setU1DecisionBusy(false);
    }
  }

  /** 02-02 认识投影（I01—I10）只读加载：逐请求服务端校验 Task→Project→Owner，不写库、不调用 Provider。 */
  async function loadRecognition(taskId: string, planId?: string | null) {
    if (demo) return;
    setRecognitionLoading(true);
    setRecognitionError(null);
    try {
      const query = planId ? `?plan_id=${encodeURIComponent(planId)}` : "";
      const response = await apiFetch(
        `/api/studio/research-tasks/${encodeURIComponent(taskId)}/recognition${query}`,
        { cache: "no-store" }
      );
      const body = await response.json() as { ok?: boolean; recognition?: RecognitionProjectionView; reason?: string };
      if (!response.ok || body.ok !== true || !body.recognition) {
        setRecognition(null);
        setRecognitionError("认识投影暂时无法读取；不显示为“没有主张/没有缺口”。");
        return;
      }
      setRecognition(body.recognition);
      const planDecision = body.recognition.decisions?.u2_plan_adoption?.decision ?? null;
      if (planDecision && typeof planDecision.receipt_id === "string") {
        setU2PlanReceipt({
          receipt_id: planDecision.receipt_id,
          plan_id: typeof planDecision.plan_id === "string" ? planDecision.plan_id : "",
          option: typeof planDecision.option === "string" ? planDecision.option : "",
          action: typeof planDecision.action === "string" ? planDecision.action : "",
          plan_digest: typeof planDecision.plan_digest === "string" ? planDecision.plan_digest : undefined,
        });
      }
    } catch {
      setRecognition(null);
      setRecognitionError("认识投影暂时无法读取；不显示为“没有主张/没有缺口”。");
    } finally {
      setRecognitionLoading(false);
    }
  }

  /** 02-02 U2：认识方向决定（Accept/Reject/Defer/Continue）独立持久化；不生成节拍、不改导演方案。 */
  async function submitU2Direction(decision: "Accept" | "Reject" | "Defer" | "Continue") {
    if (demo) {
      const outcome = decision === "Accept" ? "U2_DIRECTION_ADOPTED"
        : decision === "Reject" ? "U2_RETURNED" : decision === "Defer" ? "U2_DEFERRED" : "U2_CONTINUED";
      setU2DirectionReceipt({
        receipt_id: "demo-u2-direction", decision, u2_outcome: outcome, checkpoint_version: 1, current_valid: true,
      });
      if (decision === "Reject") setDirectionReturned(true);
      setU2DirectionMsg(`U2 认识方向已记录（${decision}，演示会话）。`);
      return;
    }
    if (!currentResearch || u2DirectionBusy || busy || submitBusy || generating || directing) return;
    const taskId = currentResearch.taskId;
    setU2DirectionBusy(true);
    setU2DirectionMsg(null);
    try {
      const path = `/api/studio/research-tasks/${encodeURIComponent(taskId)}/insight-direction`;
      const current = await apiFetch(path, { cache: "no-store" });
      const currentBody = await current.json() as {
        ok?: boolean; current_digest?: string; checkpoint_version?: number;
      };
      if (!current.ok || currentBody.ok !== true || !currentBody.current_digest ||
          typeof currentBody.checkpoint_version !== "number") {
        setU2DirectionMsg("当前证据快照无法核对，U2 认识方向未保存。");
        return;
      }
      const response = await apiFetch(path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          decision,
          ...(projectId ? { project_id: projectId } : {}),
          expected_checkpoint_version: currentBody.checkpoint_version,
          snapshot_digest: currentBody.current_digest,
          idempotency_key: crypto.randomUUID(),
        }),
      });
      const result = await response.json() as {
        ok?: boolean; reason?: string;
        receipt?: { receipt_id: string; decision: string; u2_outcome: string; checkpoint_version: number };
        replayed?: boolean;
      };
      if (!response.ok || result.ok !== true || !result.receipt) {
        setU2DirectionMsg(result.reason === "u1_evidence_accept_required"
          ? "需要先接受当前证据边界（U1），再确认认识方向。"
          : result.reason === "material_basis_required"
            ? "当前材料尚未通过读取核验，U2 认识方向未保存。"
            : result.reason === "snapshot_digest_mismatch" || result.reason === "checkpoint_version_conflict"
              ? "证据快照或版本已变化，请刷新后重新核对再决定。"
              : "U2 认识方向未保存，请刷新后核对任务状态。");
        return;
      }
      setU2DirectionReceipt({ ...result.receipt, current_valid: true });
      if (result.receipt.decision === "Reject") setDirectionReturned(true);
      if (result.receipt.decision === "Accept") setDirectionReturned(false);
      setU2DirectionMsg(`U2 认识方向已保存（${result.receipt.decision}${result.replayed ? "，幂等回放" : ""}，回执 ${result.receipt.receipt_id.slice(0, 8)}…）。`);
      void loadRecognition(taskId, plans?.planId ?? null);
    } catch {
      setU2DirectionMsg("U2 认识方向结果未确认，请刷新后核对任务状态。");
    } finally {
      setU2DirectionBusy(false);
    }
  }

  // Poll only a run confirmed by the ST-04 POST. No synthetic progress or PASS.
  function pollProduction(taskId: string) {
    stopProductionPoll();
    productionPollRef.current = setInterval(() => {
      void (async () => {
        try {
          const response = await apiFetch(`/api/studio/research-tasks/${encodeURIComponent(taskId)}/production`, { cache: "no-store" });
          const body = (await response.json()) as {
            ok?: boolean;
            production?: StudioProductionReadback | null;
            d00_authorization?: StudioD00AuthorizationReadback | null;
            resume_d01_eligible?: boolean;
            resume_from_stage?: string | null;
            failure_navigation?: Dlg008FailureNavigation | null;
          };
          if (body.d00_authorization !== undefined) setD00Authorization(body.d00_authorization);
          if (!response.ok || !body.ok || !body.production) {
            stopProductionPoll();
            setProduction({ status: "UNKNOWN", current_stage: null });
            setFailureNavigation(null);
            setProductionError("暂时无法复核真实生产状态；不能将其记作成功，请在任务记录中核查回执。");
            return;
          }
          setProduction(body.production);
          setResumeD01Eligible(body.resume_d01_eligible === true);
          setResumeFromStage(typeof body.resume_from_stage === "string" ? body.resume_from_stage : null);
          setFailureNavigation(body.failure_navigation ?? null);
          if (body.production.status !== "RUNNING") stopProductionPoll();
        } catch {
          stopProductionPoll();
          setProduction({ status: "UNKNOWN", current_stage: null });
          setFailureNavigation(null);
          setProductionError("生产状态读取失败，结果尚未核实；已保存的研究记录不会因此丢失。");
        }
      })();
    }, 2000);
  }

  async function requestFormalProduction(endStage?: "D00", fromStage?: "D01" | "D02" | "D03" | "D04" | "D05", renewAuthorization?: boolean) {
    if (!currentResearch || currentResearch.status !== "done" || productionBusy || busy ||
        projectBusy || production?.status === "RUNNING") return;
    const taskId = currentResearch.taskId;
    const source=privateSources.find(x=>x.original_id===sourceChoice&&x.registration_state==="BOUND");
    const pageNumber=Number(sourcePage);
    if(!source||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>10000){
      setProductionError("请选择本项目已与正式来源绑定的原件，并填写原件真实页码；未具备该条件不能申请生产。");
      return;
    }
    setProductionBusy(true);
    setProductionError(null);
    // 每次只推进一个阶段：D00 接收，之后每个 D0n 都由该阶段自己的独立授权签署。
    const targetStage = endStage ?? fromStage;
    try {
      const response = await apiFetch(`/api/studio/research-tasks/${encodeURIComponent(taskId)}/production`, {
        method: "POST", headers: { "content-type": "application/json" },
        body:JSON.stringify({original_id:source.original_id,page_number:pageNumber,
          ...(targetStage ? {to_stage:targetStage} : {}),...(fromStage ? {from_stage:fromStage} : {}),
          ...(renewAuthorization ? {renew_authorization:true} : {})}),cache: "no-store",
      });
      const result = (await response.json()) as {
        ok?: boolean; run_id?: string; reason?: string;
        pending?: boolean; authorization_id?: string; authorization_status?: string;
        decision_reason?: string | null;
      };
      if (result.authorization_id) {
        const authStatus = (["pending","approved","rejected","revoked","expired","consumed"] as const).find(
          (value) => value === result.authorization_status);
        setD00Authorization((previous) => {
          const prior = previous?.authorization_id === result.authorization_id ? previous : null;
          const status = authStatus ?? (prior ? prior.status : "pending");
          return {
            authorization_id: result.authorization_id as string,
            status,
            requested_at: prior ? prior.requested_at : null,
            decided_at: prior ? prior.decided_at : null,
            decision_reason: result.decision_reason ?? (prior ? prior.decision_reason : null),
            revocation_reason: prior ? prior.revocation_reason : null,
            expires_at: prior ? prior.expires_at : null,
            consumed_at: prior ? prior.consumed_at : null,
            run_id: prior ? prior.run_id : null,
            can_renew: ["rejected","revoked","expired","consumed"].includes(status),
          };
        });
      }
      if (!response.ok || !result.ok || !result.run_id) {
        const reasons: Record<string, string> = {
          task_not_ready: "研究委托仍在暂停或审查中，不能申请正式生产",
          production_project_binding_required: "这份研究尚未绑定合法的项目身份",
          production_project_forbidden: "当前账户无权在该项目发起生产",
          forbidden: "当前账户无权发起这份生产",
          production_registry_not_active: "专业生产 Registry 尚未授权激活",
          production_job_disabled: "D00—D05 中存在尚未授权的生产工序",
          production_original_selection_required: "请选择当前项目已与正式来源登记绑定的原件和页码",
          production_original_forbidden: "原件不是本账户、本项目的已验证原件",
          production_original_not_bound: "原件尚未绑定准确来源版本，不能作为D00正式输入",
          production_original_check_unavailable: "原件或来源登记暂不可核验，已安全停止",
          production_private_adapter_not_bound: "唯一Registry尚未将可信私有Worker接入六阶段，不能用旧平行Adapter冒充真实原件生产",
          production_acquisition_receipt_required: "可信来源的取得方式与回执尚未完成正式交接，不能开始计费生产",
          production_input_binding_required: "本机独立执行授权与原件输入尚未具备",
          production_authority_start_failed: "本次独立执行授权服务启动失败，已保留失败回执，未运行生产工序",
          production_reservation_reconciliation_required: "上一次预算预留尚未核销，不能重复执行",
          production_reservation_receipt_uncertain: "预算回执未能确认，需先对账",
          production_reservation_conflict: "另一次请求已占用生产预算，请核对原任务",
          budget_hold: "当前研究任务预算不足",
          production_from_stage_invalid: "续跑阶段不受支持；每次只推进一个已合格的前置阶段",
          production_d00_approval_binding_required: "本次运行的 D00 执行尚未获得服务端预批准绑定，不能开始生产",
          production_stage_conflict: "续跑与仅接收原件不能同时指定",
          production_resume_run_binding_required: "续跑必须指向该任务已登记的同一运行",
          production_resume_run_scope_mismatch: "已有运行的原件/页码与当前选择不一致",
          production_resume_no_reservation: "未找到可复用的原预算预留，不能续跑",
          production_resume_run_dispatched: "续跑 D01 已派发",
          production_d00_execution_authorization_pending: "D00 执行授权申请正在等待运营批准；批准后回到这里再点一次即可继续",
          production_d00_execution_authorization_rejected: "D00 执行授权申请未获批准；查看审批说明后可重新申请",
          production_d00_execution_authorization_revoked: "D00 执行授权已被撤回；可重新申请",
          production_d00_execution_authorization_expired: "D00 执行授权已过期；可重新申请",
          production_d00_execution_authorization_consumed: "D00 执行授权已被使用；如需新运行须重新申请",
          production_d00_execution_authorization_stale: "D00 执行授权与当前输入或版本不一致；可重新申请",
        };
        if(result.run_id){
          setProduction({ status: "UNKNOWN", current_stage: null });
          pollProduction(taskId);
        }
        const knownReason = result.reason ? reasons[result.reason] : undefined;
        const detail = knownReason ?? result.reason ?? "受控生产前提不满足";
        const withDecision = result.decision_reason ? `${detail}（审批说明：${result.decision_reason}）` : detail;
        const operation = result.run_id ? "已登记运行，正在核对回执" : result.pending ? "D00 执行授权申请已记录" : "正式生产未启动";
        setProductionError(`${operation}：${withDecision}。研究委托与已有资料仍保留。`);
        return;
      }
      setProduction({ status: "RUNNING", current_stage: null });
      setFailureNavigation(null);
      pollProduction(taskId);
    } catch {
      // A lost POST response is ambiguous: do not automatically retry a possibly
      // already reserved invocation or claim that a Runner was launched.
      setProductionError("启动回执尚未确认，请核查任务记录和预算预留后再决定是否重试。");
    } finally {
      setProductionBusy(false);
    }
  }

  // 委托原话来自当前研究委托回执（E-06：不存在第二消息线程）。
  const lastUserBrief = delegation?.brief || undefined;

  // 任务完成即可进入认识阶段：材料待核验只作为如实提示，不冒充已签发事实。
  // 外部处理仍由服务端逐请求核验已绑定来源、权利与委托（未保存原件会明确拒绝）。
  const canGeneratePlans = currentResearch?.status === "done" && Boolean(lastUserBrief);
  const hasWorkDraft = Boolean(selectedPlan && adoptedPlanId && beats?.length);

  async function authorizeExternal(): Promise<string | null> {
    if (!canGeneratePlans || authorizing) return null;
    setAuthorizing(true);
    try {
      const res = await apiFetch("/api/studio/dispatch-authorizations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          project_id: projectId,
          idempotency_key: crypto.randomUUID(),
          task_id: lastTaskIdRef.current ?? undefined,
          actions: ["llm_director_h1", "llm_director_h2", "llm_director_h3", "llm_work_panels", "llm_narration_suggest"],
          budget_usd: 1,
          ttl_minutes: 30,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; delegation_id?: string; reason?: string; blocked_sources?: Array<{ title?: string }> };
      if (res.ok && json.ok && json.delegation_id) {
        setDelegationId(json.delegation_id);
        setNeedsAuthorization(false);
        setPlansError(null);
        return json.delegation_id;
      }
      const reasons: Record<string,string> = {
        project_source_unbound: "当前项目还没有绑定已核验的史料来源，不能外发。请先在研究里选择来源并保存原件。",
        transfer_rights_not_available: `有来源的许可不支持外发处理（权利不明不放行）${json.blocked_sources?.length ? `：${json.blocked_sources.map(s => s.title ?? "").join("、")}` : ""}，未登记委托。`,
        rights_recording_unavailable: "外发权利记录暂时不可用，未登记任何委托；可稍后重试。",
        task_binding_invalid: "这次外发无法绑定当前研究任务，未登记委托。",
      };
      setPlansError(`${reasons[json.reason ?? ""] ?? "授权登记失败，未发起任何外部调用。请重试。"}`);
      return null;
    } catch {
      setPlansError("授权登记失败，未发起任何外部调用。请重试。");
      return null;
    } finally {
      setAuthorizing(false);
    }
  }

  async function generatePlans(delegationOverride?: string) {
    const brief = lastUserBrief;
    if (!canGeneratePlans || !brief || generating || directing || submitLock.current) return;
    const effectiveDelegation = delegationOverride ?? delegationId;
    setGenerating(true);
    setPlansError(null);
    setPreviewPlan(null);
    try {
      const res = await apiFetch("/api/studio/director-plans", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ brief, topic: "generic", project_id: projectId, ...(effectiveDelegation ? { delegation_id: effectiveDelegation } : {}) }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        reason?: string;
        detail?: string;
        plan_id?: string;
        planA?: DirectorPlan;
        planB?: DirectorPlan;
        facts?: string[];
        finding?: H1Finding;
      };
      if (res.ok && json.ok && json.planA && json.planB && json.plan_id) {
        setNeedsAuthorization(false);
        setDirectionReturned(false);
        setPlans({ planId: json.plan_id, planA: json.planA, planB: json.planB, facts: json.facts ?? [], finding: json.finding, brief });
      } else if (json.reason === "external_processing_not_authorized") {
        setNeedsAuthorization(true);
        setPlansError("导演生成需要把项目材料发给外部 AI 处理。这是唯一的外发环节：仅限本项目已绑定来源，30 分钟内有效，预算上限 1 美元，逐次调用留回执。");
      } else {
        setNeedsAuthorization(false);
        setPlansError(
          json.reason === "no_material_or_llm"
            ? "没有可用的真实材料或模型，暂时生成不了方案。"
            : json.reason === "TRANSFER_DENIED"
              ? `有来源的外发处理权尚未核准（权利不明不放行），未发起任何外部调用。${json.detail ? `详情：${json.detail}` : ""}`
              : "生成方案失败，请重试。"
        );
      }
    } catch {
      setPlansError("生成方案失败，请重试。");
    } finally {
      setGenerating(false);
    }
  }

  async function choosePlan(which: "A" | "B") {
    const plan = which === "A" ? plans?.planA : plans?.planB;
    if (!plan || !plans || directing || generating || submitLock.current) return;
    setDirecting(true);
    setPlansError(null);
    try {
      const res = await apiFetch(`/api/studio/director-plans/${encodeURIComponent(plans.planId)}/select`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ which, ...(delegationId ? { delegation_id: delegationId } : {}) }),
      });
      const json = (await res.json()) as {
        ok?: boolean; beats?: Beat[]; reason?: string;
        u2?: { direction_receipt_id?: string; adoption_receipt?: U2PlanReceiptView } | null;
        adoption_receipt?: U2PlanReceiptView | null;
      };
      // 02-02：方案采纳决定先于节拍持久化；即使 H3 失败也如实读回采纳回执。
      if (json.u2?.adoption_receipt) setU2PlanReceipt(json.u2.adoption_receipt);
      else if (json.adoption_receipt) setU2PlanReceipt(json.adoption_receipt);
      if (res.ok && json.ok && Array.isArray(json.beats) && json.beats.length) {
        setSelectedPlan(which);
        setSubmitted(false);
        setDirectionReturned(false);
        setDemoStudioDirectionReturned(false);
        setAdoptedPlanId(plans.planId);
        setAdoptedDefinition(plan);
        setAdoptedBrief(plans.brief);
        setBeats(json.beats);
        setPanels(null);
        setMediaCandidates(null);
        setActiveTab(0);
        setPanelsLoading(true);
        if (currentResearch?.taskId) void loadRecognition(currentResearch.taskId, plans.planId);
        try {
          const pres = await apiFetch(`/api/studio/director-plans/${encodeURIComponent(plans.planId)}/panels`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(delegationId ? { delegation_id: delegationId } : {}),
          });
          const pjson = (await pres.json()) as { ok?: boolean; panels?: WorkPanels };
          if (pjson.ok && pjson.panels) setPanels(pjson.panels);
        } catch {
          /* 四面板生成失败不影响分镜 */
        } finally {
          setPanelsLoading(false);
        }
      } else {
        const reasons: Record<string, string> = {
          u2_direction_required: "请先在「U2 · 认识方向确认」中采纳当前认识方向，再采纳导演方案；未确认、拒绝或退回研究时不会生成节拍。",
          beats_generation_failed: "方案采纳决定已保存，但分镜生成失败（模型或授权不足）；两项决定保留，可稍后重试。",
          u2_adoption_superseded: "采纳期间方案已被重新选择替换：本次节拍未写入当前指针，请刷新后按当前选择重试。",
          u2_task_binding_missing: "这份方案未绑定当前账户与项目的有效研究任务，未生成节拍。",
          u2_adoption_rejected: "方案采纳决定未保存（版本冲突或参数无效），请刷新后重试。",
          selection_readback_mismatch: "选择后读回不一致，已按失败关闭，未修改当前指针。",
        };
        setPlansError(reasons[json.reason ?? ""] ?? "采纳失败，原作品已保留，可以重试。");
      }
    } catch {
      setPlansError("采纳失败，原作品已保留，可以重试。");
    } finally {
      setDirecting(false);
    }
  }

  // 当前作品的精确内容快照：标题 + 导演来源 + 分镜。任何变化都要求重新确认版本（§11.5.11.3 D.7）。
  function currentWorkSnapshot(title: string): { content: { brief: string; plan: DirectorPlan | null; beats: Beat[] }; snapshot: string } {
    const content = { brief: adoptedBrief, plan: adoptedDefinition, beats: beats ?? [] };
    return { content, snapshot: revisionSnapshotValue(title, adoptedBrief, adoptedDefinition, beats ?? []) };
  }

  // §11.5.11.3 D.7（U3）：创作阶段对当前精确修订「确认并保存此版本」。
  // 只创建 Work 与不可变修订，不提交审核；提交属于交付阶段的 U4，由另一个动作完成。
  async function confirmWorkVersion() {
    const title = workTitle.trim();
    if (versionConfirmBusy || submitLock.current || generating || directing || busy) return;
    if (!title) {
      setVersionMsg("请先给作品起个标题，再确认版本。");
      setVersionErr(true);
      return;
    }
    if (!selectedPlan || !adoptedPlanId || !beats || beats.length === 0) {
      setVersionMsg("请先采纳一个导演方向并生成分镜，才有可确认的精确修订。");
      setVersionErr(true);
      return;
    }

    const { content, snapshot } = currentWorkSnapshot(title);
    // 同一精确内容再次确认：只重申当前修订，不重复创建作品或修订。
    if (savedWork && savedWork.snapshot === snapshot) {
      setVersionConfirmed(true);
      if (demo) setDemoStudioGateMarks({ versionConfirmed: true });
      // U3 确认后停在创作阶段：进入交付必须由用户显式选择，不自动跳到交付页。
      setStagePinned(true);
      setStage(3);
      setVersionMsg(`已确认精确修订 ${savedWork.revisionId}；提交审核在「交付」阶段另行授权。`);
      setVersionErr(false);
      return;
    }

    submitLock.current = true;
    setVersionConfirmBusy(true);
    setVersionMsg(null);
    setVersionErr(false);
    try {
      if (savedWork) {
        // 当前草稿与已保存修订的内容快照不一致：不伪造新修订，也不绕过既有修订合同。
        setVersionMsg("当前内容与已保存的修订不一致：请先在下方保存为新修订（或恢复历史版本生成新修订），再确认该精确修订；原修订已保留，未覆盖。");
        setVersionErr(true);
        return;
      }
      let creationId = creationRequests.current.get(snapshot);
      if (!creationId) {
        creationId = `${demo ? "demo:work/" : ""}${crypto.randomUUID()}`;
        creationRequests.current.set(snapshot, creationId);
      }
      const createRes = await apiFetch("/api/works", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title, content, creation_id: creationId, project_id: projectId }),
      });
      if (!createRes.ok) throw new Error("creation_unavailable");
      const created = (await createRes.json()) as { ok?: boolean; work_id?: string; revision_id?: string };
      if (created.ok !== true || typeof created.work_id !== "string" || !created.work_id ||
          typeof created.revision_id !== "string" || !created.revision_id) throw new Error("creation_not_acknowledged");
      let saved: { workId: string; revisionId: string; revisionNo?: number; snapshot: string } = { workId: created.work_id, revisionId: created.revision_id, snapshot };
      setSavedWork(saved);

      const revisionRes = await apiFetch(`/api/studio/works/${encodeURIComponent(saved.workId)}/revisions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          plan_id: adoptedPlanId,
          expected_revision_no: 1,
          rights_acknowledged: true,
        }),
      });
      if (!revisionRes.ok) throw new Error("revision_unavailable");
      const revision = await revisionRes.json() as { ok?: boolean; revisionId?: string; revisionNo?: number };
      if (revision.ok !== true || typeof revision.revisionId !== "string" || !revision.revisionId ||
          revision.revisionNo !== 2) throw new Error("revision_not_acknowledged");
      saved = { ...saved, revisionId: revision.revisionId, revisionNo: revision.revisionNo };
      setSavedWork(saved);
      setVersionConfirmed(true);
      if (demo) setDemoStudioGateMarks({ versionConfirmed: true });
      // U3 确认后停在创作阶段：进入交付是用户的下一步显式选择，确认版本不等于交付或提交。
      setStagePinned(true);
      setStage(3);
      setVersionMsg(`已确认并保存精确修订 ${saved.revisionId}（第 ${revision.revisionNo} 版）；未提交审核。`);
      setVersionErr(false);
      void reloadRevisions(saved.workId);
    } catch {
      // 保存失败不确认 U3，也不覆盖既有修订。
      setVersionMsg(savedWork ? "版本保存暂未成功，原修订已保留，可以重试。" : "创建作品失败，请重试。");
      setVersionErr(true);
    } finally {
      submitLock.current = false;
      setVersionConfirmBusy(false);
    }
  }

  // §11.5.11.3 E.7（U4）：交付阶段对已确认的精确修订另行授权提交。
  // 只授权受控投稿；不代表 Admin 审核通过、G0—G5 签发或公开发布。
  async function submitWork() {
    if (submitLock.current || generating || directing || busy) return;
    if (!versionConfirmed || !savedWork) {
      setSubmitMsg("请先在「创作」阶段确认并保存精确修订，再授权提交。");
      setSubmitErr(true);
      return;
    }
    const blocking = deliveryPreflight.filter((item) => item.verdict === "hold");
    if (blocking.length > 0) {
      setSubmitMsg(`以下必要项未满足，暂不可授权提交：${blocking.map((i) => i.label).join("、")}。`);
      setSubmitErr(true);
      return;
    }
    // 02-05 / STD-D04：受控投稿只针对服务端预检投影就绪的精确当前修订；
    // 摘要缺失、非最新、存在阻断或投影与已确认修订不一致时提交前即拒绝（零写入）。
    if (!serverPreflight || !serverPreflight.preflight_digest) {
      setSubmitMsg("尚未取得服务端交付预检摘要，暂不可授权提交；已确认的作品修订已保留，请待预检投影可用后重试。");
      setSubmitErr(true);
      setSubmitRecovery("preflight_unavailable");
      return;
    }
    if (serverPreflight.work_id !== savedWork.workId || serverPreflight.revision_id !== savedWork.revisionId) {
      setSubmitMsg("服务端预检投影与当前已确认修订不一致，暂不可授权提交；请重新读取预检后再确认。");
      setSubmitErr(true);
      setSubmitRecovery("preflight_stale");
      return;
    }
    if (serverPreflight.blocking.length > 0 || !serverPreflight.submit_ready) {
      setSubmitMsg(`服务端预检仍有阻断项（${serverPreflight.blocking.join("、") || "未就绪"}），未创建任何投稿快照；请按逐项恢复动作补齐后重新预检。`);
      setSubmitErr(true);
      setSubmitRecovery(serverPreflight.blocking[0] ?? "preflight_not_ready");
      return;
    }
    if (!serverPreflight.is_latest || (typeof savedWork.revisionNo === "number" && serverPreflight.revision_no !== savedWork.revisionNo)) {
      setSubmitMsg(`当前修订已不是最新版（最新第 ${serverPreflight.latest_revision_no} 版），未创建任何投稿快照；请回「创作」重新确认最新修订后再预检提交。`);
      setSubmitErr(true);
      setSubmitRecovery("revision_not_latest");
      return;
    }

    submitLock.current = true;
    setSubmitBusy(true);
    setSubmitMsg(null);
    setSubmitErr(false);
    setSubmitRecovery(null);
    try {
      const signature = `${savedWork.workId}:${savedWork.revisionId}:${serverPreflight.preflight_digest}`;
      const idempotencyKey = submitIdempotencyKey(signature);
      const res = await apiFetch(`/api/studio/works/${encodeURIComponent(savedWork.workId)}/submissions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          revision_id: savedWork.revisionId,
          preflight_digest: serverPreflight.preflight_digest,
          idempotency_key: idempotencyKey,
          confirmed: true,
        }),
      });
      const result = await res.json().catch(() => null) as {
        ok?: boolean; reason?: string; detail?: string; work_id?: string; revision_id?: string;
        status?: string; replayed?: boolean; blocking?: string[]; latest_revision_no?: number;
        current_preflight_digest?: string; submission?: StudioSubmissionReceiptView;
      } | null;
      if (!res.ok || !result || result.ok !== true) {
        const reason = typeof result?.reason === "string" ? result.reason : "submission_unavailable";
        if (reason === "preflight_stale") {
          submitIdemRef.current = null;
          setSubmitRecovery("preflight_stale");
          setSubmitMsg("服务端预检已变化（版本/依赖/资格状态更新），旧预检摘要失效，未创建任何投稿快照；请重新读取预检投影后再授权提交。");
        } else if (reason === "preflight_not_ready") {
          setSubmitRecovery("preflight_not_ready");
          setSubmitMsg(`服务端预检仍有阻断项（${(result?.blocking ?? []).join("、") || "未就绪"}），未创建任何投稿快照。`);
        } else if (reason === "revision_not_latest") {
          setSubmitRecovery("revision_not_latest");
          setSubmitMsg(`该修订已不是最新版（最新第 ${result?.latest_revision_no ?? "?"} 版），未创建任何投稿快照；请回「创作」重新确认新修订。`);
        } else if (reason === "idempotency_key_reused") {
          setSubmitRecovery("idempotency_key_reused");
          setSubmitMsg("该幂等键已用于其他修订的投稿；请重新读取预检后再授权提交。");
        } else if (reason === "not_latest_revision") {
          setSubmitRecovery("revision_not_latest");
          setSubmitMsg("服务端复核该修订已不是最新版（可能并发保存了新修订），未创建任何投稿快照；请重新确认最新修订后再授权提交。");
        } else if (reason === "knowledge_not_qualified") {
          setSubmitRecovery("knowledge_not_qualified");
          setSubmitMsg("服务端复核知识资格（G5）未通过，未创建任何投稿快照；请前往研究阶段完成正式生产与独立门签发后再预检提交。");
        } else if (reason === "rights_not_allowed") {
          setSubmitRecovery("rights_not_allowed");
          setSubmitMsg("服务端复核原件/媒资权利未通过，未创建任何投稿快照；请补齐合法权利后再预检提交。");
        } else if (reason === "explicit_confirmation_required" || reason === "preflight_digest_required" || reason === "invalid_preflight_digest" || reason === "idempotency_key_required" || reason === "invalid_idempotency_key" || reason === "revision_id_required") {
          setSubmitRecovery(reason);
          setSubmitMsg("提交请求不完整或未显式确认授权，未创建任何投稿快照。");
        } else {
          const detail = typeof result?.detail === "string" && /^[a-z0-9_]{1,64}$/.test(result.detail) ? result.detail : "";
          throw new Error(detail ? `qualification:${detail}` : reason);
        }
        setSubmitErr(true);
        return;
      }
      if (result.work_id !== savedWork.workId || result.revision_id !== savedWork.revisionId || result.status !== "submitted") {
        throw new Error("submission_not_acknowledged");
      }
      setSubmissionReceipt(result.submission ?? null);
      setSubmissionReplayed(result.replayed === true);
      setSubmitAuthorized(true);
      setSubmitMsg(result.replayed === true
        ? "该精确修订的投稿快照已存在（幂等回放，未重复创建）；投稿受理不等于审核通过或公开发布。"
        : "已受理并冻结本次精确修订的投稿快照；审核与发布是后续独立环节，投稿受理不等于审核通过或公开发布。");
      setSubmitErr(false);
      setSubmitted(true);
      if (demo) setDemoStudioGateMarks({});
      await refreshSubmissionState(savedWork.workId);
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      const detailKey = code.startsWith("qualification:") ? code.slice("qualification:".length) : "";
      const detailText: Record<string, string> = {
        production_run_required: "这个项目尚未完成正式生产（D00—D05）与独立门签发，暂不能投稿",
        director_source_required: "这份修订缺少可核验的导演方案绑定（例如恢复自未绑定方案的旧版草稿），请恢复一个已绑定导演方案的修订后再投稿",
        g4_dependency_required: "项目缺少当前有效的独立 G4 审查签发，暂不能投稿",
        qualified_projection_required: "项目缺少当前有效的合格投影（G5），暂不能投稿",
        verified_original_required: "项目缺少已核验的正式原件，暂不能投稿",
        work_project_binding_required: "作品未绑定项目，暂不能投稿",
        plan_project_binding_required: "导演方案与项目不一致，暂不能投稿",
        plan_artifact_revision_unavailable: "无法确认导演方案的正式指纹，暂不能投稿",
        work_artifact_revision_unavailable: "无法确认此修订的正式指纹，暂不能投稿",
        machine_signing_isolation_required: "当前环境未启用独立机器签发，暂不能投稿",
        content_hash_invalid: "修订内容指纹缺失，暂不能投稿",
        revision_content_unreadable: "修订内容无法读取，暂不能投稿",
        revision_not_found: "找不到该修订，暂不能投稿",
        revision_id_invalid: "修订标识无效，暂不能投稿",
      };
      const gateRelated = detailKey.startsWith("gate_review") || detailKey === "gate_audit_not_found_after_signing";
      const hint = detailText[detailKey] ?? (gateRelated ? "独立门复核尚未通过，暂不能投稿" : "投稿资格核验未通过，暂不能投稿");
      setSubmitRecovery(detailKey || "submission_unavailable");
      setSubmitMsg(detailKey ? `投稿暂未成功：${hint}。已确认的作品修订已保留。` : "投稿暂未成功，已确认的作品修订已保留，可以重试。");
      setSubmitErr(true);
    } finally {
      submitLock.current = false;
      setSubmitBusy(false);
    }
  }

  // WP-G1-06 / STD-R01：独立只读合格知识检索（不建任务、不调模型、不写库、不触发 D00）。
  async function runKnowledgeRead() {
    const query = knowledgeQuery.trim();
    if (!query) { setKnowledgeError("请输入要检索的词（不联想、不补词）。"); return; }
    if (!projectId) { setKnowledgeError("请先有当前研究项目（底稿）再进行项目范围只读检索。"); return; }
    setKnowledgeBusy(true);
    setKnowledgeError(null);
    try {
      const res = await apiFetch("/api/studio/knowledge-read", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ project_id: projectId, query }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        reason?: string;
        query?: { terms?: string[] };
        g5_l5?: { coverage?: string; count?: number; degraded?: boolean; refs?: Array<{ id: string; epistemic: string; source_ref: string }> };
        project_formal?: { coverage?: string; shared_coverage?: string; count?: number; degraded?: boolean; truncated?: boolean; refs?: Array<{ layer: string; gate: string; objectId: string; revision: string }> };
        knowledge_route?: { disposition?: string; next_action?: string; may_reuse_l5?: boolean; may_reuse_formal?: boolean };
        gaps?: { gaps?: StructuredGapView[] };
      };
      if (!res.ok || !json.ok) {
        setKnowledgeResult(null);
        setKnowledgeError(json.reason === "project_not_found" ? "当前项目不可读取：只允许本人的 ACTIVE 项目。"
          : json.reason === "query_required" ? "请输入检索词。"
          : json.reason === "AGENT_QUALIFICATION_CONTEXT_REQUIRED" ? "当前研究用途的知识读取资格尚未配置，未返回任何结果。"
          : "只读检索暂不可用，未返回任何结果。");
        return;
      }
      setKnowledgeResult({
        queryTerms: json.query?.terms ?? [],
        g5: { coverage: json.g5_l5?.coverage ?? "UNAVAILABLE", count: json.g5_l5?.count ?? 0, degraded: !!json.g5_l5?.degraded, refs: json.g5_l5?.refs ?? [] },
        formal: { coverage: json.project_formal?.coverage ?? "UNAVAILABLE", sharedCoverage: json.project_formal?.shared_coverage ?? "NOT_VERIFIED", count: json.project_formal?.count ?? 0, degraded: !!json.project_formal?.degraded, truncated: json.project_formal?.truncated === true, refs: json.project_formal?.refs ?? [] },
        disposition: json.knowledge_route?.disposition ?? "UNKNOWN",
        nextAction: json.knowledge_route?.next_action ?? "",
        mayReuseL5: !!json.knowledge_route?.may_reuse_l5,
        mayReuseFormal: !!json.knowledge_route?.may_reuse_formal,
        externalProcessingAllowed: false,
        gaps: json.gaps?.gaps ?? [],
      });
    } catch {
      setKnowledgeResult(null);
      setKnowledgeError("只读检索请求失败，未返回任何结果。");
    } finally {
      setKnowledgeBusy(false);
    }
  }

  function startNewConversation(): boolean {
    if (busy || generating || directing || submitBusy || submitLock.current || productionBusy || production?.status === "RUNNING") return false;
    const hasLocalContent = Boolean(delegation) || Boolean(plans) || Boolean(beats?.length) || Boolean(workTitle.trim());
    if (hasLocalContent && !window.confirm("开始新的委托将清空当前页面的临时委托回执、方案和未保存分镜。服务器上已保存的研究任务、记录及作品不会被删除。确定继续？")) return false;
    stopProductionPoll();
    lastTaskIdRef.current = null;
    setCurrentResearch(null);
    setResumeNotice(null);
    setProductionError(null);
    setProductionBusy(false);
    setDelegation(null);
    requestAttempt.current=null;
    // 下一句话会重新建立一份底稿，不复用上一部作品的研究档案。
    setProjectId("");
    projectAttempt.current=null;
    setBriefDraft("");
    setBriefMeta(EMPTY_BRIEF_META);
    setBriefError(null);
    setKnowledgeQuery("");
    setKnowledgeError(null);
    setKnowledgeResult(null);
    setPlans(null);
    setPreviewPlan(null);
    setDirectionReturned(false);
    setAdoptedDefinition(null);
    setAdoptedBrief("");
    setAdoptedPlanId(null);
    setSelectedPlan(null);
    setBeats(null);
    setGenerating(false);
    setDirecting(false);
    setPlansError(null);
    setActiveTab(0);
    setPanels(null);
    setPanelsLoading(false);
    setWorkTitle("");
    setSubmitMsg(null);
    setSubmitErr(false);
    setSubmitRecovery(null);
    setSubmitted(false);
    setSavedWork(null);
    setEvidenceAccepted(false);
    setU1DecisionReceipt(null);
    setU1DecisionMsg(null);
    setVersionConfirmed(false);
    setSubmitAuthorized(false);
    setVersionMsg(null);
    setVersionErr(false);
    setProduction(null);
    setD00Authorization(null);
    setResumeD01Eligible(false);
    setFailureNavigation(null);
    setMediaCandidates(null);
    creationRequests.current.clear();
    return true;
  }

  // S-01：五阶段与 U0—U4 全部由真实页面状态派生；页面打开不算确认，高亮不代表知识资格通过。
  // WP-G1-03：U0 只由服务端持久化回执（u0_receipt 绑定同一 task_id）派生；字段/约束一改，草稿键变化，旧确认立即失效。
  const currentDraft = draftBriefKey(briefDraft, briefMeta);
  const u0ReceiptBound = Boolean(
    delegation?.u0Receipt &&
    delegation.taskRef &&
    delegation.u0Receipt.task_id === delegation.taskRef &&
    delegation.confirmedDraftKey &&
    delegation.confirmedDraftKey === currentDraft.key
  );
  const userSentDelegation = u0ReceiptBound;
  const confirmedBrief = userSentDelegation ? currentDraft.brief : null;
  const briefValueText = (value: string | string[] | null | undefined): string | null =>
    Array.isArray(value) ? (value.length ? value.join("、") : null) : (value && value.trim() ? value : null);
  const showBriefValue = (value: string | string[] | null | undefined) =>
    briefValueText(value) ?? <span className="is-unknown">未记录</span>;
  const constraintText = (key: keyof ResearchConstraints): string => {
    const constraint = confirmedBrief?.constraints[key];
    if (!constraint) return "未记录";
    if (constraint.source !== "user") {
      if (key === "budget_ceiling") return `未填写（按系统默认：${MAX_USER_BUDGET_CEILING}）`;
      if (key === "external_processing") return "未填写（按系统默认：允许受控外部检索；默认值不等于外发授权）";
      return "未填写（按系统默认）";
    }
    if (key === "external_processing") {
      return constraint.value === "local_only" ? "用户确认：仅本地处理（不调用外部检索）" : "用户确认：允许受控外部检索";
    }
    return `用户确认：${String(constraint.value)}`;
  };
  const researchHold = currentResearch?.status === "hold";
  // 02-02 U2 两项独立决定的读回视图：优先本地最新回执，其次认知投影/状态回读；不凭空伪造。
  const u2DirectionView: U2DirectionReceiptView | null = u2DirectionReceipt ?? (() => {
    const raw = recognition?.decisions?.u2_direction;
    if (!raw || typeof raw !== "object") return null;
    return {
      receipt_id: String(raw.receipt_id ?? ""),
      decision: String(raw.decision ?? ""),
      u2_outcome: String(raw.u2_outcome ?? ""),
      checkpoint_version: Number(raw.checkpoint_version ?? 0),
      current_valid: raw.current_valid === true,
    };
  })();
  const u2PlanView: U2PlanReceiptView | null = u2PlanReceipt ?? (() => {
    const raw = recognition?.decisions?.u2_plan_adoption?.decision;
    if (!raw || typeof raw !== "object") return null;
    return {
      receipt_id: String(raw.receipt_id ?? ""),
      plan_id: String(raw.plan_id ?? ""),
      option: String(raw.option ?? ""),
      action: String(raw.action ?? ""),
      plan_digest: typeof raw.plan_digest === "string" ? raw.plan_digest : undefined,
    };
  })();
  // 认识方向已有效采纳（I09）是导演方案采纳（AST-009）的前置；演示会话沿用本地演示状态。
  const u2DirectionAdopted = demo || Boolean(
    u2DirectionView && u2DirectionView.current_valid && u2DirectionView.decision === "Accept"
  );
  // §11.5.11.3 B.7／D.7／E.7：U1、U3、U4 三个关口互不代替。
  // evidenceAccepted 只由「接受当前证据边界」写入；versionConfirmed 只由创作阶段保存精确修订写入；
  // submitted 只由交付阶段授权提交并被服务端受理写入。生成方案、创建作品、切换阶段都不确认任何关口。
  const gateInput = {
    userSentDelegation,
    researchHold,
    evidenceAccepted,
    directionAdopted: u2DirectionAdopted && adoptedPlanId !== null,
    directionReturned,
    versionSaved: versionConfirmed,
    submitted,
  };
  const gates = deriveUGates(gateInput);
  const activeStage = deriveActiveStage({
    ...gateInput,
    plansExist: Boolean(plans),
    beatsExist: Boolean(beats?.length),
  });
  const nextGate = gates.find((g) => g.status === "pending" || g.status === "rejected") ?? null;

  // §11.5.11.3 E：交付预检逐项给出真实判定。三种结论严格区分：
  // pass = 本页可核验且已满足；hold = 本页可核验且未满足（禁用授权提交）；
  // not_connected = 只能由服务端专业服务在提交时判定，前端不代判、也不伪称通过。
  // 交付页可编辑标题：一旦草稿与已确认修订不一致，就必须回创作阶段重新确认（§11.5.11.3 E.9）。
  const draftSnapshot = currentWorkSnapshot(workTitle.trim()).snapshot;
  const draftMatchesConfirmed = savedWork ? savedWork.snapshot === draftSnapshot : false;
  const deliveryPreflight: Array<{
    label: string;
    verdict: "pass" | "hold" | "not_connected";
    detail: string;
  }> = [
    {
      label: "内容完整",
      verdict: beats?.length && adoptedPlanId && workTitle.trim() ? "pass" : "hold",
      detail: beats?.length
        ? `已采纳导演方案 ${adoptedPlanId ?? "未选择"} · ${beats.length} 章 · 标题「${workTitle.trim() || "未填写"}」`
        : "尚无分镜章节或未采纳导演方向，没有可交付内容。",
    },
    {
      label: "精确修订已确认",
      verdict: versionConfirmed && savedWork && draftMatchesConfirmed ? "pass" : "hold",
      detail: savedWork
        ? `Work ${savedWork.workId} · Revision ${savedWork.revisionId}`
          + (versionConfirmed ? "（已确认）" : "（尚未在创作阶段确认）")
          + (draftMatchesConfirmed ? "" : "；当前内容已与已确认修订不一致，须回「创作」重新确认一个新修订")
        : "尚未创建不可变修订；U3 未确认时不得提交。",
    },
    {
      label: "来源与证据引用",
      verdict: delegation?.materials?.length ? "pass" : "hold",
      detail: delegation?.materials?.length
        ? `本次研究回执携带 ${delegation.materials.length} 条可回查引用；逐项使用权仍按服务端核验。`
        : "本次委托尚未形成可回查的来源/证据引用。",
    },
    {
      label: "媒资权利",
      verdict: "not_connected",
      detail: "正式媒资选择与逐动作许可绑定服务仍返回 HOLD（media_selection_requires_current_rights_and_revision_binding）；本页不代判、不伪称已授权。",
    },
    {
      label: "知识资格（G4／G5）",
      verdict: "not_connected",
      detail: "独立 Gate 资格由服务端在受控投稿链逐门核对；本页不签发、也不显示为已通过。",
    },
    {
      label: "项目与权限",
      verdict: projectId ? "pass" : "hold",
      detail: projectId ? `项目 ${projectId}；提交时由服务端重新核验身份、作用域与权限。` : "尚未绑定项目，提交会被服务端拒绝。",
    },
    {
      label: "提交材料",
      verdict: workTitle.trim() ? "pass" : "hold",
      detail: workTitle.trim() ? `作品标题「${workTitle.trim()}」` : "缺少作品标题。",
    },
  ];
  const deliveryBlocked = deliveryPreflight.filter((item) => item.verdict === "hold").length;

  // STC-06 Batch-08 / STD-D02：服务端交付预检投影（只读，不代判 Gate，不签发资格）。
  const [serverPreflight, setServerPreflight] = useState<StudioPreflightView | null>(null);
  const [serverPreflightError, setServerPreflightError] = useState<string | null>(null);
  const [preflightNonce, setPreflightNonce] = useState(0);
  // 02-05·02-06：投稿回执与编辑裁决只读投影（用于退修理由、被退修订与重提导航）。
  const [submissionState, setSubmissionState] = useState<StudioSubmissionStateView | null>(null);
  const [submissionStateError, setSubmissionStateError] = useState<string | null>(null);
  const [submissionReceipt, setSubmissionReceipt] = useState<StudioSubmissionReceiptView | null>(null);
  const [submissionReplayed, setSubmissionReplayed] = useState(false);
  const submitIdemRef = useRef<{ signature: string; key: string } | null>(null);
  const submitIdempotencyKey = (signature: string): string => {
    if (submitIdemRef.current && submitIdemRef.current.signature === signature) return submitIdemRef.current.key;
    const key = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `00000000-0000-4000-8000-${String(Date.now()).slice(-12).padStart(12, "0")}`;
    submitIdemRef.current = { signature, key };
    return key;
  };
  const refreshSubmissionState = async (workId: string): Promise<void> => {
    try {
      const res = await apiFetch(`/api/studio/works/${encodeURIComponent(workId)}/submissions`, { cache: "no-store" });
      const body = await res.json().catch(() => null) as (Partial<StudioSubmissionStateView> & { ok?: boolean; reason?: string }) | null;
      if (!res.ok || body?.ok !== true || !Array.isArray(body.editorial_decisions)) {
        setSubmissionState(null);
        setSubmissionStateError("投稿与裁决状态暂不可读取；未改变任何修订或资格。");
        return;
      }
      setSubmissionState(body as StudioSubmissionStateView);
      setSubmissionStateError(null);
    } catch {
      setSubmissionState(null);
      setSubmissionStateError("投稿与裁决状态暂不可读取；未改变任何修订或资格。");
    }
  };
  useEffect(() => {
    if (demo || !savedWork) { setServerPreflight(null); setServerPreflightError(null); return; }
    const controller = new AbortController();
    const workId = savedWork.workId;
    const revisionId = savedWork.revisionId;
    void (async () => {
      try {
        const res = await apiFetch(
          `/api/studio/works/${encodeURIComponent(workId)}/preflight?revision_id=${encodeURIComponent(revisionId)}`,
          { cache: "no-store", signal: controller.signal }
        );
        const body = await res.json().catch(() => null) as (Partial<StudioPreflightView> & { ok?: boolean; reason?: string }) | null;
        if (!res.ok || body?.ok !== true || !Array.isArray(body.items)) throw new Error(body?.reason ?? "preflight_unavailable");
        if (!controller.signal.aborted) {
          setServerPreflight(body as StudioPreflightView);
          setServerPreflightError(null);
        }
      } catch {
        if (!controller.signal.aborted) {
          setServerPreflight(null);
          setServerPreflightError("服务端预检投影暂不可用；未改变任何修订或资格。");
        }
      }
    })();
    return () => controller.abort();
  }, [savedWork?.workId, savedWork?.revisionId, preflightNonce, demo, apiFetch]);

  // B3 §11.5.2：同一时刻只有一个中心舞台。默认跟随真实状态派生的阶段；
  // 用户点过阶段入口后由用户决定看哪个阶段，阶段切换不清空 Project/Root/WorkRevision，
  // 也不改变 U0—U4 确认状态（打开或切换阶段都不是确认）。
  const [stage, setStage] = useState(0);
  const [stagePinned, setStagePinned] = useState(false);
  // 交互就绪标记：服务端已渲染五阶段入口，但点击只有在客户端水合后才生效。
  // 该标记只用于如实区分「已水合」与「尚未水合」，不改变任何阶段/U 门状态。
  const [stageInteractive, setStageInteractive] = useState(false);
  useEffect(() => {
    setStageInteractive(true);
  }, []);
  useEffect(() => {
    if (!stagePinned) setStage(activeStage);
  }, [activeStage, stagePinned]);
  // 02-06：进入交付阶段时只读回读本人投稿快照与编辑裁决（退修理由/被退修订/重提导航）。
  useEffect(() => {
    if (demo || stage !== 4 || !savedWork) { if (!savedWork) { setSubmissionState(null); setSubmissionStateError(null); } return; }
    void refreshSubmissionState(savedWork.workId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, savedWork?.workId, demo]);
  // 02-02：进入认识阶段时按当前任务与方案只读加载认识投影（I01—I10）；切阶段/换方案会重新读取。
  useEffect(() => {
    if (demo) return;
    const taskId = currentResearch?.taskId;
    if (stage !== 2 || !taskId) return;
    void loadRecognition(taskId, plans?.planId ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, currentResearch?.taskId, plans?.planId, demo]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("sources");
  const drawerTitleRef = useRef<HTMLHeadingElement | null>(null);
  stageRef.current = stage;
  revisionRef.current = savedWork ? { workId: savedWork.workId, revisionId: savedWork.revisionId } : null;
  const currentProject = projects.find((p) => p.project_id === projectId) ?? null;
  const openDrawer = (tab: DrawerTab) => {
    setDrawerTab(tab);
    setDrawerOpen(true);
    // WP-G1-07：首次进入资产 Tab 时按当前底稿读取只读投影；DEMO/未登录会如实显示不可用。
    if (tab === "assets" && projectId) void loadAssetBrowse(projectId, { q: assetQuery, kind: assetKind });
  };
  useEffect(() => {
    if (!drawerOpen) return;
    drawerTitleRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);
  // 阶段变化时通知唯一宿主重读最小情境（不产生事件或回执）。
  useEffect(() => {
    notifyWorkfaceContextChange();
  }, [stage]);

  const materials = [...new Map((delegation?.materials ?? []).map((material) => [material.id, material])).values()];
  // FA-019-01：素材按类别（史料/事件/关系/当下，取自真实 kind）分组浏览；身份以徽标区分（MHKA-02 §41）。
  const materialCategory = (kind: string) =>
    kind === "event" ? "事件" : kind === "relation" ? "关系" : kind === "present" ? "当下" : "史料";
  const activeSourceChoices = sourceChoices?.taskId === sourceTaskId ? sourceChoices : null;
  const categoryGroups = ["史料", "事件", "关系", "当下"]
    .map((label) => ({ label, items: materials.filter((m) => materialCategory(m.kind) === label) }))
    .filter((g) => g.items.length > 0);
  const gaps = [...new Set(delegation?.gaps ?? [])];
  // FA-016：研究五节点进展，全部由真实状态派生（非静态进度条）。
  const evidencedCount = materials.filter((m) => m.epistemic === "FACT_EVIDENCED").length;
  const researchNodes: Array<{ key: string; label: string; done: boolean; running: boolean; summary: string }> = [
    { key: "retrieve", label: "资料检索", done: materials.length > 0, running: false, summary: materials.length > 0 ? `查到 ${materials.length} 条` : "未查到" },
    { key: "filter", label: "筛选", done: materials.length > 0, running: false, summary: materials.length > 0 ? `已核实 ${evidencedCount} · 候选 ${materials.length - evidencedCount}` : "—" },
    { key: "verify", label: "核验", done: production?.status === "PASS", running: !!production && production?.status === "RUNNING", summary: production ? `${production.current_stage ?? "?"} ${production.status}` : "未申请" },
    { key: "direct", label: "编导", done: !!plans, running: directing || authorizing, summary: plans ? "A/B 方案" : "未生成" },
    { key: "storyboard", label: "分镜", done: !!beats?.length, running: generating, summary: beats?.length ? `${beats.length} 章` : "未生成" },
  ];
  const nodeDetail = (key: string): string => {
    switch (key) {
      case "retrieve": return materials.length > 0 ? `${materials.length} 条研究素材，按类别列在下方。` : "委托后这里会出现检索到的真实素材。";
      case "filter": return evidencedCount > 0 || materials.length > 0 ? "素材已按「已核实／候选」区分，未接入资格者如实标为研究线索。" : "尚无素材可筛。";
      case "verify": return production?.terminal
        ? `独立门 ${production.terminal.gate_code ?? "?"} ${production.terminal.disposition ?? ""}${production.terminal.independent_gate_audit_id ? " · 审计 " + production.terminal.independent_gate_audit_id.slice(0, 8) : ""}`
        : production ? `生产 ${production.current_stage ?? "?"} 状态 ${production.status}` : "正式生产（D00—D05，逐门 G0—G5）尚未申请。";
      case "direct": return plans ? `方案A：${plans.planA.angle}；方案B：${plans.planB.angle}` : "选定方案后由 H1/H2 生成 A/B 导演方案。";
      case "storyboard": return beats?.length ? `已生成分镜：${beats.map((b) => b.title).join("、")}` : "方案选定后由 H3 生成分镜章节。";
      default: return "";
    }
  };
  const materialCard = (material: Material) => {
    const label = humanEpistemic(material.epistemic, false);
    // 引擎可能透出未登记的档位（例如测试夹具的 hypothesis）：不冒充已核实，统一按待核验线索显示。
    const shown = label === material.epistemic ? "待核验线索" : label;
    return (
      <details className="studio__material" key={material.id}>
        <summary className="studio__material-summary">
          <span className="studio__material-badge">{shown}</span>
          <span className="studio__material-snippet">{material.snippet}</span>
          <span className="studio__material-source">{material.sourceRef}</span>
        </summary>
        <div className="studio__material-detail">
          <p className="studio__drawer-note">类型：{materialCategory(material.kind)}</p>
          <p className="studio__drawer-note">认识状态：{shown}</p>
          <p className="studio__drawer-note">来源：{material.sourceRef}</p>
          {leadRights[material.id] ? (
            <>
              <p className="studio__drawer-note">许可提示：{leadRights[material.id].license}</p>
              <p className="studio__drawer-note">权利提示：{leadRights[material.id].rights}</p>
              <p className="studio__drawer-note">内容可得性：{leadRights[material.id].availability}</p>
            </>
          ) : (
            <p className="studio__drawer-note">使用权／许可：尚未接通来源权利的逐项核验（RIGHTS_UNKNOWN），仅作研究线索，不作事实依据。</p>
          )}
        </div>
      </details>
    );
  };

  return (
    <div className="studio">
      {demo && (
        <p className="studio__demo-banner" role="status">
          {DEMO_WORKBENCH_DISCLAIMER}
          {!demoActive ? " 演示会话尚未就绪，请从 /demo 进入演示。" : " 当前五阶段仅写 DemoSession。"}
        </p>
      )}
      <header className="studio__head">
        <div className="studio__brand">
          <div className="studio__kicker">MOHEN · RESEARCH &amp; CREATION STUDIO</div>
          <h1>让研究逐渐成为一件有依据的作品。</h1>
        </div>
        <div className="studio__head-actions">
          <div className="studio__project">
            <span className="studio__project-mark" aria-hidden="true">研</span>
            <span className="studio__project-label">
              <small>当前研究底稿</small>
              <strong>{currentProject?.project_title ?? (projectLoading ? "读取中…" : "尚未开始")}</strong>
            </span>
          </div>
          <button type="button" className="studio__head-btn" aria-expanded={draftsOpen}
            onClick={()=>setDraftsOpen(v=>!v)}>{draftsOpen?"收起底稿":"以往研究档案"}</button>
          <button type="button" className="studio__head-btn" aria-expanded={drawerOpen}
            aria-controls="studioMaterialDrawer" onClick={()=>openDrawer("sources")}>
            项目资料与知识资产
          </button>
        </div>
      </header>

      <nav className="studio__journey" role="tablist" aria-label="Studio五阶段工作旅程" data-stage-interactive={stageInteractive ? "true" : "false"}>
        {STAGE_LABELS.map((s, i) => {
          const gate = gates[i];
          return (
            <button
              key={s}
              type="button"
              role="tab"
              id={`studio-stage-tab-${i}`}
              aria-controls="studioStageRoot"
              aria-selected={stage === i}
              className={`studio__step${stage === i ? " is-active" : ""}${i === activeStage ? " is-current" : ""}`}
              onClick={() => { setStagePinned(true); setStage(i); }}
            >
              <span className="studio__step-no">{String(i + 1).padStart(2, "0")}</span>
              <span className="studio__step-text">
                <strong>{s}</strong>
                <small>{STAGE_HINTS[i]}</small>
              </span>
              <span
                className={`studio__stage-gate studio__stage-gate--${gate.status}`}
                title={`${gate.label}：${gate.confirmHint} 回退：${gate.returnHint}`}
              >
                {gate.key} {gate.statusLabel}
              </span>
            </button>
          );
        })}
      </nav>
      <p className="studio__gate-legend">
        U0—U4 是你亲自确认的五道关口，打开页面不等于确认；正式知识生产走 D00—D05、逐门 G0—G5 独立资格，与本条关口互不代替。
      </p>
      {nextGate && (
        <p className="studio__gate-hint" role="status">
          下一步关口 {nextGate.label}（{nextGate.statusLabel}）：
          {nextGate.status === "rejected" ? nextGate.returnHint : nextGate.confirmHint}
        </p>
      )}
      {resumeNotice && <p role="status" className="studio__drawer-note">{resumeNotice}</p>}

      <main
        id="studioStageRoot"
        className="studio__stage-root"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={`studio-stage-tab-${stage}`}
        aria-live="polite"
      >

        {stage === 0 && (
        <section className="studio__stage-panel studio__stage-panel--delegation" aria-label={STAGE_ARIA[0]} data-stage="0">
          <div className="studio__chat-top">
            <StageHead no="①" title="创作委托" desc="想做什么，直接说" />
            <span className="studio__chat-actions">
              <button type="button" className="studio__link-btn studio__link-btn--muted"
                onClick={()=>{notifyWorkfaceContextChange();host.openPanel();}}>
                询问墨痕当前情境
              </button>
            </span>
          </div>

          <div className="studio__gate-strip" role="group" aria-label="委托阶段决策">
            <div className="studio__gate-strip-main">
              <small>U0 · 委托确认（{gates[0].statusLabel}）</small>
              <strong>{userSentDelegation ? "委托已确认，可以进入研究" : delegation?.taskRef ? "已提交，但尚未取得有效的服务端 U0 回执：未确认" : "先说明你想创作什么历史作品"}</strong>
              <span>U0 只由服务端持久化的确认回执派生；提交前的输入、打开页面或切换阶段都不算确认。{delegation?.taskRef && !userSentDelegation ? "字段或约束已修改、或回执缺失，旧确认已失效，请重新提交。" : ""}</span>
            </div>
            <div className="studio__gate-strip-actions">
              <button type="button" className="studio__ghost-btn" disabled={!userSentDelegation}
                onClick={() => { setStagePinned(true); setStage(1); }}>
                进入研究
              </button>
            </div>
          </div>

          {/* §11.5.11.3 A：委托阶段首屏必须给出项目身份、范围、成果形式与验收预期，
              缺字段如实写「未记录」，不以空白聊天窗口或占位卡替代。 */}
          <div className="studio__block-grid">
            <StageBlock
              title="项目概览"
              state={currentProject || projectId ? undefined : "EMPTY"}
              note={currentProject || projectId ? undefined : "尚无已建立的创作底稿。"}
            >
              <dl className="studio__facts">
                <div>
                  <dt>项目编号</dt>
                  <dd>{projectId || <span className="is-unknown">未记录</span>}</dd>
                </div>
                <div>
                  <dt>项目标题</dt>
                  <dd>{currentProject?.project_title || <span className="is-unknown">未记录</span>}</dd>
                </div>
                <div>
                  <dt>当前状态</dt>
                  <dd>
                    {currentResearch
                      ? currentResearch.status === "hold"
                        ? "研究暂停（HOLD）"
                        : currentResearch.materialsPending
                          ? "材料待核验"
                          : "研究已结束"
                      : userSentDelegation ? "委托已提交" : "尚未提交委托"}
                  </dd>
                </div>
                <div>
                  <dt>研究任务</dt>
                  <dd>{currentResearch?.taskId || delegation?.taskRef || <span className="is-unknown">未记录</span>}</dd>
                </div>
              </dl>
              <button type="button" className="studio__link-btn" onClick={() => openDrawer("sources")}>
                打开项目资料抽屉
              </button>
            </StageBlock>

            <StageBlock title="研究范围" note="范围由委托内容界定；未填写的维度按未记录处理，不由系统代填。只有取得服务端 U0 回执后的字段才显示为已确认。">
              <dl className="studio__facts">
                <div>
                  <dt>研究问题</dt>
                  <dd>{confirmedBrief?.question.value || <span className="is-unknown">未记录</span>}</dd>
                </div>
                <div>
                  <dt>对象／主题</dt>
                  <dd>{showBriefValue(confirmedBrief?.fields.objects.value)}</dd>
                </div>
                <div>
                  <dt>时间范围</dt>
                  <dd>{showBriefValue(confirmedBrief?.fields.temporal_scope.value)}</dd>
                </div>
                <div>
                  <dt>空间范围</dt>
                  <dd>{showBriefValue(confirmedBrief?.fields.spatial_scope.value)}</dd>
                </div>
                <div>
                  <dt>比较维度</dt>
                  <dd>{showBriefValue(confirmedBrief?.fields.comparison_dimensions.value)}</dd>
                </div>
                <div>
                  <dt>研究范围约束</dt>
                  <dd>{constraintText("research_scope")}</dd>
                </div>
              </dl>
            </StageBlock>

            <StageBlock title="成果形式与验收预期" note="字段来自服务端保存的结构化 Brief；未填写的保持未记录，用户确认值与系统默认值分开标注。">
              <dl className="studio__facts">
                <div>
                  <dt>成果形式</dt>
                  <dd>{showBriefValue(confirmedBrief?.fields.output_form.value)}</dd>
                </div>
                <div>
                  <dt>目标受众</dt>
                  <dd>{showBriefValue(confirmedBrief?.fields.audience.value)}</dd>
                </div>
                <div>
                  <dt>表达目标</dt>
                  <dd>{showBriefValue(confirmedBrief?.fields.expression_goal.value)}</dd>
                </div>
                <div>
                  <dt>验收预期</dt>
                  <dd>{showBriefValue(confirmedBrief?.fields.acceptance_criteria.value)}</dd>
                </div>
                <div>
                  <dt>预算上限</dt>
                  <dd>{constraintText("budget_ceiling")}</dd>
                </div>
                <div>
                  <dt>时间限制</dt>
                  <dd>{constraintText("time_limit")}</dd>
                </div>
                <div>
                  <dt>外部处理限制</dt>
                  <dd>{constraintText("external_processing")}</dd>
                </div>
                <div>
                  <dt>已绑定资料</dt>
                  <dd>{delegation?.materials?.length ? `${delegation.materials.length} 条可回查引用` : <span className="is-unknown">未记录</span>}</dd>
                </div>
              </dl>
            </StageBlock>
          </div>

          {draftsOpen&&(
            <div className="studio__drawer">
              <h3>以往研究档案</h3>
              <p className="studio__drawer-note">一次创作一份底稿；改名只改显示名称，不会合并已有记录。</p>
              {projectLoading?<p className="studio__drawer-note">读取中…</p>
                :projects.length===0?<p className="studio__drawer-note">还没有保存过。</p>
                :<ul className="studio__drawer-list">{projects.slice(0,8).map(p=>(
                  <li key={p.project_id}>
                    {renaming?.id===p.project_id?(
                      <span className="studio__rename">
                        <input value={renaming.title} maxLength={200} aria-label="研究底稿新名称"
                          onChange={e=>setRenaming({id:p.project_id,title:e.target.value})}/>
                        <button type="button" className="studio__link-btn" disabled={renameBusy}
                          onClick={()=>void renameProject(p.project_id,renaming.title)}>保存</button>
                        <button type="button" className="studio__link-btn studio__link-btn--muted"
                          onClick={()=>setRenaming(null)}>取消</button>
                      </span>
                    ):(
                      <span className="studio__rename">
                        <span>{p.project_title}</span>
                        <button type="button" className="studio__link-btn" disabled={reopening||busy||productionBusy}
                          onClick={()=>void reopenProject(p)}>{reopeningProjectId===p.project_id?"核验中…":"继续"}</button>
                        <button type="button" className="studio__link-btn studio__link-btn--muted"
                          onClick={()=>{setRenameError(null);setRenaming({id:p.project_id,title:p.project_title});}}>改名</button>
                      </span>
                    )}
                  </li>
                ))}</ul>}
              {renameError&&<p role="alert" className="studio__error">{renameError}</p>}
              <a className="studio__link-btn" href="/studio/desk">打开完整研究记录</a>
            </div>
          )}

          {projectError&&<p role="alert" className="studio__error">{projectError}</p>}

          <div className="studio__thread">
            {!delegation && (
              <div className="studio__hint">
                用一句话说明你想创作什么历史作品，或先了解一个历史主题。
                <br />
                <span style={{ color: "#6b746f", fontSize: 12 }}>
                  （知识库目前只有金泽、绿之丘两个专题，其它题材墨痕会如实说“还没有”。）
                </span>
              </div>
            )}

            {delegation && (
              <div className="studio__receipt" role="status" aria-live="polite">
                <div className="studio__receipt-label">当前委托回执</div>
                <p className="studio__receipt-brief">委托：{delegation.brief}</p>
                {delegation.u0Receipt && delegation.taskRef === delegation.u0Receipt.task_id ? (
                  <p className="studio__receipt-meta">
                    U0 确认回执：{delegation.u0Receipt.receipt_id} · 研究任务 {delegation.u0Receipt.task_id}
                    {delegation.u0Receipt.brief_asset_revision_id ? ` · Brief 修订 ${delegation.u0Receipt.brief_asset_revision_id}` : ""}
                    {" "}（服务端已持久化，先于研究启动）
                  </p>
                ) : (
                  <p className="studio__receipt-meta">U0 回执：未取得（尚未确认，也未据此进入研究）</p>
                )}
                {delegation.judgement && <p className="studio__receipt-body">{delegation.judgement}</p>}
                {delegation.taskRef && (
                  <p className="studio__receipt-meta">研究任务编号：{delegation.taskRef}</p>
                )}
                {delegation.clarify && <p className="studio__clarify">{delegation.clarify}</p>}
                {delegation.degraded && (
                  <p className="studio__gap">暂时连不上材料库，以上是墨痕能确定的边界，没有替你补内容。</p>
                )}
                {delegation.gaps && delegation.gaps.length > 0 && (
                  <p className="studio__receipt-meta">仍缺：{delegation.gaps.join("、")}</p>
                )}
                {delegation.gapProjection && delegation.gapProjection.length > 0 && (
                  <StructuredGapList gaps={delegation.gapProjection} ariaLabel="结构化研究缺口" />
                )}
              </div>
            )}

            {projectBusy && <div className="studio__typing">正在准备这次创作的底稿…</div>}
            {busy && <div className="studio__typing">正在查资料…</div>}
          </div>

          {!delegation && (
            <div className="studio__starters">
              {EXAMPLES.map((s) => (
                <button key={s} className="studio__tab" onClick={() => void ask(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* WP-G1-03 / STD-B01：结构化委托字段。未填写的保持缺省（服务端记 not_specified），不猜测补齐。 */}
          <details className="studio__brief-details">
            <summary>结构化委托字段与约束（未填写的保持“未记录”，不会由系统代填）</summary>
            <div className="studio__brief-grid">
              {(Object.keys(STRUCTURED_BRIEF_FIELD_LABELS) as StructuredBriefFieldKey[]).map((key) => (
                <label key={key}>
                  <span>{STRUCTURED_BRIEF_FIELD_LABELS[key]}</span>
                  <input
                    value={briefMeta[key]}
                    disabled={busy}
                    aria-label={`委托字段：${STRUCTURED_BRIEF_FIELD_LABELS[key]}`}
                    onChange={(e) => setBriefMeta((prev) => ({ ...prev, [key]: e.target.value }))}
                  />
                </label>
              ))}
              <label>
                <span>{RESEARCH_CONSTRAINT_LABELS.budget_ceiling}（1—{MAX_USER_BUDGET_CEILING}，留空按系统默认 {MAX_USER_BUDGET_CEILING}）</span>
                <input
                  value={briefMeta.budget_ceiling}
                  inputMode="numeric"
                  disabled={busy}
                  aria-label={`委托约束：${RESEARCH_CONSTRAINT_LABELS.budget_ceiling}`}
                  onChange={(e) => setBriefMeta((prev) => ({ ...prev, budget_ceiling: e.target.value }))}
                />
              </label>
              <label>
                <span>{RESEARCH_CONSTRAINT_LABELS.time_limit}（留空按系统默认）</span>
                <input
                  value={briefMeta.time_limit}
                  disabled={busy}
                  aria-label={`委托约束：${RESEARCH_CONSTRAINT_LABELS.time_limit}`}
                  onChange={(e) => setBriefMeta((prev) => ({ ...prev, time_limit: e.target.value }))}
                />
              </label>
              <label>
                <span>{RESEARCH_CONSTRAINT_LABELS.research_scope}（留空按系统默认）</span>
                <input
                  value={briefMeta.research_scope}
                  disabled={busy}
                  aria-label={`委托约束：${RESEARCH_CONSTRAINT_LABELS.research_scope}`}
                  onChange={(e) => setBriefMeta((prev) => ({ ...prev, research_scope: e.target.value }))}
                />
              </label>
              <label>
                <span>{RESEARCH_CONSTRAINT_LABELS.external_processing}</span>
                <select
                  value={briefMeta.external_processing}
                  disabled={busy}
                  aria-label={`委托约束：${RESEARCH_CONSTRAINT_LABELS.external_processing}`}
                  onChange={(e) => setBriefMeta((prev) => ({
                    ...prev,
                    external_processing: e.target.value === "local_only" ? "local_only" : "allowed",
                  }))}
                >
                  <option value="allowed">允许按缺口受控外部检索（默认）</option>
                  <option value="local_only">仅本地处理（不调用外部检索）</option>
                </select>
              </label>
            </div>
            {currentDraft.brief && (currentDraft.brief.missing_fields.length > 0 || currentDraft.brief.missing_constraints.length > 0) && (
              <p className="studio__drawer-note">
                尚未填写（保持未记录，不代填）：
                {[
                  ...currentDraft.brief.missing_fields.map((key) => STRUCTURED_BRIEF_FIELD_LABELS[key as StructuredBriefFieldKey] ?? key),
                  ...currentDraft.brief.missing_constraints.map((key) => RESEARCH_CONSTRAINT_LABELS[key.replace("constraints.", "") as keyof ResearchConstraints] ?? key),
                ].join("、")}
              </p>
            )}
          </details>

          {briefError && <p role="alert" className="studio__error">{briefError}</p>}

          <div className="studio__composer">
            <input
              value={briefDraft}
              placeholder="我想做一部关于……的作品"
              onChange={(e) => setBriefDraft(e.target.value)}
              disabled={submitBusy}
              onKeyDown={(e) => {
                if (e.key === "Enter") void ask(briefDraft);
              }}
              aria-label="创作委托：想做什么"
            />
            <button
              className="studio__send"
              disabled={submitBusy || busy || projectBusy || briefDraft.trim().length === 0}
              onClick={() => void ask(briefDraft)}
            >
              {busy ? "查…" : "提交委托"}
            </button>
          </div>

          {delegation && (
            <button type="button" className="studio__link-btn studio__link-btn--muted"
              disabled={busy || generating || directing || submitBusy || production?.status === "RUNNING"}
              onClick={startNewConversation}>开始新的委托</button>
          )}
        </section>
        )}

        {stage === 1 && (
        <section className="studio__stage-panel studio__stage-panel--research" aria-label={STAGE_ARIA[1]} data-stage="1">
          <StageHead no="②" title="墨痕在研究什么" desc="查到什么、缺什么、能不能往下走" />

          {/* B3 §11.5.2 第5条「阶段决策条」：只显示本阶段最关键的待用户决定与依据边界。 */}
          {/* §11.5.11.3 B.7：U1 是独立的「研究充分性判断」。
              用户必须显式选择「接受当前证据边界并进入认识」；生成方案属于认识阶段的后续操作，
              不确认本关口。继续补充、暂停、停止也都不确认本关口。 */}
          <div className="studio__gate-strip" role="group" aria-label="研究阶段决策">
            <div className="studio__gate-strip-main">
              <small>U1 · 研究充分性（{gates[1].statusLabel}）</small>
              <strong>
                {researchHold
                  ? currentResearch?.userState === "STOPPED"
                    ? "研究已停止：不可续跑，需重新发起委托"
                    : "研究仍在暂停：先继续原委托"
                  : evidenceAccepted
                    ? "已接受当前证据边界，可进入认识"
                    : canGeneratePlans
                      ? currentResearch?.materialsPending
                        ? "材料仍待核验；接受当前证据边界或补充真实原件"
                        : "当前证据是否足以进入认识，由你判断"
                      : "研究材料尚未就绪，不能接受证据边界"}
              </strong>
              <span>
                接受证据边界只记录你的判断，不等于来源资格或权利 PASS，也不代表事实已被证明；
                「生成方案」不在本关口内。
              </span>
            </div>
            <div className="studio__gate-strip-actions">
              <button
                type="button"
                className="studio__ghost-btn"
                disabled={!canGeneratePlans || u1DecisionBusy || busy || submitBusy || generating || directing}
                onClick={() => void submitU1Decision("Accept")}
              >
                {evidenceAccepted ? "证据边界已接受" : "接受当前证据边界，进入认识"}
              </button>
              <button
                type="button"
                className="studio__link-btn"
                disabled={!canGeneratePlans || u1DecisionBusy || busy || submitBusy || generating || directing}
                onClick={() => void submitU1Decision("Reject")}
              >
                拒绝当前证据边界
              </button>
              <button
                type="button"
                className="studio__link-btn"
                disabled={!canGeneratePlans || u1DecisionBusy || busy || submitBusy || generating || directing}
                onClick={() => void submitU1Decision("Defer")}
              >
                暂缓判断
              </button>
              <button
                type="button"
                className="studio__link-btn"
                disabled={!canGeneratePlans || u1DecisionBusy || busy || submitBusy || generating || directing}
                onClick={() => void submitU1Decision("Continue")}
              >
                继续补充研究
              </button>
              <button
                type="button"
                className="studio__link-btn studio__link-btn--muted"
                onClick={() => { setStagePinned(true); setStage(0); }}
              >
                返回委托补充研究范围
              </button>
            </div>
          </div>

          {u1DecisionMsg && <p className="studio__drawer-note" role="status">{u1DecisionMsg}</p>}
          {u1DecisionReceipt && !demo && (
            <p className="studio__drawer-note">
              U1 决定回执：{u1DecisionReceipt.decision} · 版本 {u1DecisionReceipt.checkpoint_version} ·
              {u1DecisionReceipt.current_valid ? "与当前证据快照一致" : "证据快照已变化，旧决定仅保留历史"} ·
              {u1DecisionReceipt.receipt_id.slice(0, 8)}…
            </p>
          )}
          {evidenceAccepted && (
            <p className="studio__drawer-note" role="status">
              本次接受的证据边界：{delegation?.materials?.length ?? 0} 条可回查引用、
              已报出 {gaps.length} 项缺口；权利与独立 G0—G5 资格仍由各自服务核验。
            </p>
          )}
          <div className="studio__research-block" aria-label="独立只读知识检索">
            <p className="studio__drawer-note">
              独立只读检索：不创建研究任务、不调用模型、不写库、不触发 D00；G5 L5 与当前项目 G0—G4 分开呈现，共享 L0—L4 覆盖保持 NOT_VERIFIED。
            </p>
            <div className="studio__composer">
              <input
                value={knowledgeQuery}
                onChange={(e) => setKnowledgeQuery(e.target.value)}
                disabled={knowledgeBusy}
                aria-label="独立只读检索词"
                placeholder="输入检索词（不联想、不补词）"
              />
              <button
                type="button"
                className="studio__send"
                disabled={knowledgeBusy || !knowledgeQuery.trim()}
                onClick={() => void runKnowledgeRead()}
              >
                {knowledgeBusy ? "检索中…" : "只读检索"}
              </button>
            </div>
            {knowledgeError && <p role="alert" className="studio__error">{knowledgeError}</p>}
            {knowledgeResult && (
              <div className="studio__receipt" role="status" aria-live="polite">
                <p className="studio__receipt-meta">
                  检索词：{knowledgeResult.queryTerms.join("、")} · 知识路由：{knowledgeResult.disposition}
                  {knowledgeResult.nextAction ? ` → ${knowledgeResult.nextAction}` : ""}
                </p>
                <p className="studio__receipt-meta">
                  G5 L5 合格读模型：{knowledgeResult.g5.count} 条 · 覆盖 {knowledgeResult.g5.coverage}
                  {knowledgeResult.g5.degraded ? " · 降级" : ""}
                </p>
                {knowledgeResult.g5.refs.length > 0 && (
                  <ul className="studio__receipt-meta">
                    {knowledgeResult.g5.refs.map((ref) => (
                      <li key={ref.id}>{ref.epistemic} · {ref.source_ref}</li>
                    ))}
                  </ul>
                )}
                <p className="studio__receipt-meta">
                  当前项目 G0—G4 正式知识：{knowledgeResult.formal.count} 条 · 覆盖 {knowledgeResult.formal.coverage}
                  {knowledgeResult.formal.degraded ? " · 降级" : ""} · 共享 L0—L4：{knowledgeResult.formal.sharedCoverage}
                </p>
                {knowledgeResult.formal.truncated && (
                  <p className="studio__receipt-meta" role="note">
                    正式知识结果已截断：只展示真源返回的前若干条，不代表当前项目全部正式知识；未展示的条目仍以真源为准。
                  </p>
                )}
                {knowledgeResult.formal.refs.length > 0 && (
                  <ul className="studio__receipt-meta">
                    {knowledgeResult.formal.refs.map((ref) => (
                      <li key={`${ref.layer}:${ref.objectId}@${ref.revision}`}>{ref.layer} · {ref.gate} · {ref.objectId}@{ref.revision}</li>
                    ))}
                  </ul>
                )}
                {knowledgeResult.gaps.length > 0 && (
                  <StructuredGapList gaps={knowledgeResult.gaps} ariaLabel="只读检索缺口" />
                )}
              </div>
            )}
          </div>

          <div className="studio__research-block" aria-label="研究暂停与停止">
            <p className="studio__drawer-note">
              {currentResearch
                ? currentResearch.userState === "STOPPED"
                  ? "这份研究已由你停止：历史与回执保留，同一任务不可再续跑。"
                  : currentResearch.userState === "PAUSED"
                    ? "这份研究已由你暂停：检查点与回执保留，可继续原委托一次。"
                    : currentResearch.status === "hold"
                      ? "当前是系统暂停（HOLD，前提或预算待就绪）；你可以继续原委托、主动暂停或停止这份研究。"
                      : "研究已结束（服务端 done），无需暂停或停止。"
                : "尚无研究任务。"}
            </p>
            {currentResearch && currentResearch.status === "hold" && currentResearch.userState !== "STOPPED" && (
              <div className="studio__gate-strip-actions">
                {currentResearch.userState !== "PAUSED" && (
                  <button type="button" className="studio__ghost-btn" disabled={busy || userControlBusy !== null}
                    onClick={() => void controlResearch("pause")}>
                    {userControlBusy === "pause" ? "正在暂停…" : "暂停这份研究"}
                  </button>
                )}
                <button type="button" className="studio__link-btn studio__link-btn--muted" disabled={busy || userControlBusy !== null}
                  onClick={() => {
                    if (window.confirm("停止后这份研究保留全部历史，但同一任务不能再次续跑。确认停止？"))
                      void controlResearch("stop");
                  }}>
                  {userControlBusy === "stop" ? "正在停止…" : "停止这份研究"}
                </button>
              </div>
            )}
            {userControlMsg && <p className="studio__drawer-note" role="status">{userControlMsg}</p>}
          </div>

          <div className="studio__nodes" aria-label="研究五节点进展">
            {researchNodes.map((node) => (
              <div className={`studio__node${node.done ? " is-done" : node.running ? " is-running" : ""}`} key={node.key}>
                <button type="button" className="studio__node-head" aria-expanded={openNode === node.key}
                  onClick={() => setOpenNode(openNode === node.key ? null : node.key)}>
                  <span className="studio__node-label">{node.label}</span>
                  <span className="studio__node-summary">{node.summary}</span>
                </button>
                {openNode === node.key && <p className="studio__drawer-note">{nodeDetail(node.key)}</p>}
              </div>
            ))}
          </div>

          {/* §11.5.11.3 B.3：五节点只是进度摘要，不能冒充真实事件历史。
              ResearchEvent 时间线接入既有 events API（Owner 私有、no-store、按 created_at 升序）。 */}
          <StageBlock
            title="研究事件轨迹（真实 ResearchEvent）"
            state={demo ? "NOT_CONNECTED" : researchEventsError ? "ERROR" : researchEvents.length ? undefined : "EMPTY"}
            note={demo
              ? "演示模式不读取真实研究事件。"
              : researchEventsError
                ? "事件时间线读取失败，不能当作没有事件。"
                : "来自服务端的真实 ResearchEvent（按时间升序）；五节点只是进度摘要，不冒充事件历史；用户暂停/停止与系统 HOLD 分开标注。"}
          >
            {researchEvents.length > 0 ? (
              <ol className="studio__drawer-list">
                {researchEvents.map((event) => (
                  <li key={event.id}>
                    <time dateTime={event.created_at}>{event.created_at}</time>
                    {" · ["}{event.stage}{"] "}
                    {RESEARCH_EVENT_LABELS[event.event] ?? event.event}
                    {researchEventDetail(event.payload)}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="studio__drawer-note">该任务尚无事件记录，或尚未读取到真实事件。</p>
            )}
          </StageBlock>

          <StageBlock
            title="本工作面收到的真实回执摘要"
            state="CONFIRMED"
            note="此处只汇总本页实际收到的回执，不能替代上方事件时间线。"
          >
            <ol className="studio__drawer-list">
              <li>委托回执：{delegation?.taskRef ? `研究任务 ${delegation.taskRef} 已受理` : "尚未收到服务端受理回执"}</li>
              <li>研究状态：{currentResearch ? (currentResearch.userState === "STOPPED" ? "已由用户停止（不可续跑）" : currentResearch.userState === "PAUSED" ? "已由用户暂停" : currentResearch.status === "hold" ? "系统暂停（服务端 hold）" : currentResearch.materialsPending ? "材料待核验" : "已结束") : "尚未建立研究任务"}</li>
              <li>来源选择：{activeSourceChoices?.selectedId ? `已选定候选 ${activeSourceChoices.selectedId}` : "尚未选定来源候选"}</li>
              <li>原件获取：{sourceAcquisition?.message ?? "尚未申请原件核验"}</li>
              <li>受控生产：{production ? `${production.status}（${production.terminal?.stage ?? production.current_stage ?? "阶段未确认"}）` : "尚未申请 D00—D05"}</li>
            </ol>
          </StageBlock>

          <StageBlock
            title="证据覆盖与缺口"
            state={delegation?.materials?.length ? undefined : "EMPTY"}
            note="覆盖按本次研究回执的材料与缺口如实呈现；未接入逐项权利与独立资格，不代表已合格。"
          >
            <dl className="studio__facts">
              <div><dt>可回查引用</dt><dd>{delegation?.materials?.length ? `${delegation.materials.length} 条` : <span className="is-unknown">0 条（未形成）</span>}</dd></div>
              <div><dt>已报缺口</dt><dd>{gaps.length ? `${gaps.length} 项` : <span className="is-unknown">未报出（不等于没有）</span>}</dd></div>
              <div><dt>来源候选</dt><dd>{activeSourceChoices?.candidates.length ?? 0} 条 · 已选 {activeSourceChoices?.selectedId ? "是" : "否"}</dd></div>
              <div><dt>逐项权利</dt><dd><span className="is-unknown">未接入（服务端核验）</span></dd></div>
              <div><dt>独立资格 G0—G5</dt><dd><span className="is-unknown">未接入（独立 Gate 签发）</span></dd></div>
              <div><dt>D00—D05 阶段</dt><dd>{production?.current_stage ?? <span className="is-unknown">未运行</span>}</dd></div>
            </dl>
          </StageBlock>

          {categoryGroups.length === 0 ? (
            <div className="studio__research-block">
              <h3>这次查到的</h3>
              <p className="studio__drawer-note">还没有材料。你提问后，查到的来源与可信度会留在这里。</p>
            </div>
          ) : (
            <>
              {categoryGroups.map((group) => (
                <div className="studio__research-block" key={group.label}>
                  <h3>{group.label}</h3>
                  <div className="studio__materials">{group.items.map(materialCard)}</div>
                </div>
              ))}
              <p className="studio__drawer-note">材料按类别列出，身份以徽标区分；尚未接入当前资格，只是研究线索，不是已签发的史实。</p>
            </>
          )}

          <div className="studio__research-block">
            <h3>缺口</h3>
            {gaps.length === 0 ? (
              <p className="studio__drawer-note">墨痕还没有报出缺口；这不等于材料已经够用。</p>
            ) : (
              <ul className="studio__drawer-list">{gaps.map((g) => <li key={g}>还缺：{g}</li>)}</ul>
            )}
          </div>

          <div className="studio__research-block">
            <h3>待验证候选</h3>
            {activeSourceChoices && (
              <>
                {activeSourceChoices.selectedId !== null && (
                  <p className="studio__drawer-note">本次委托已选定一条来源。其余候选保留供查看。</p>
                )}
                {activeSourceChoices.candidates.map(candidate => (
                  <div className="studio__material" key={candidate.id}>
                    <div>{candidate.title} · {candidate.provider}</div>
                    {activeSourceChoices.selectedId === candidate.id ? (
                      <>
                        <p>已选择，待核验获取条件</p>
                        {(candidate.provider === "wikimedia-commons" || candidate.provider === "shanghai-library") && (
                          <button type="button" className="studio__link-btn"
                            disabled={sourceAcquisition?.taskId === activeSourceChoices.taskId && sourceAcquisition.busy}
                            onClick={() => void acquireSource(activeSourceChoices.taskId)}>核验并保存原件</button>
                        )}
                        {sourceAcquisition?.taskId === activeSourceChoices.taskId &&
                          <p role="status">{sourceAcquisition.message}</p>}
                      </>
                    ) : (
                      <button type="button" className="studio__link-btn"
                        disabled={activeSourceChoices.saving}
                        onClick={() => void selectSource(activeSourceChoices.taskId, candidate.id)}>
                        {activeSourceChoices.saving ? "正在保存选择…"
                          : activeSourceChoices.selectedId === null ? "选择来源候选" : "改选这条来源"}
                      </button>
                    )}
                  </div>
                ))}
                {activeSourceChoices.error && <p role="status">{activeSourceChoices.error}</p>}
              </>
            )}
            {!activeSourceChoices?.candidates.length && (
              <p className="studio__drawer-note">还没有待验证的来源候选。</p>
            )}
          </div>

          {currentResearch && (
            <div className="studio__research-block" aria-label="正式知识生产申请">
              <h3>正式知识生产 · D00—D05</h3>
              <p className="studio__drawer-note">研究委托与研究线索不会自动变为合格史实。申请后须按来源、独立 G0—G5 资格及项目授权逐门核验；本步不发布作品。</p>
              {currentResearch.userState === "STOPPED"
                ? <p role="status" className="studio__drawer-note">这份研究已由你停止：历史与回执保留，不能继续或重新执行；如需新研究请重新发起委托。</p>
                : currentResearch.status === "hold"
                ? <>
                    <p role="status" className="studio__drawer-note">研究委托仍处于暂停状态{currentResearch.userState === "PAUSED" ? "（由你主动暂停）" : "（系统 HOLD）"}。前提就绪后，可继续原委托。</p>
                    <button className="studio__ghost-btn" disabled={busy || reopening}
                      onClick={() => void continueResearch()}>{busy ? "正在继续…" : "继续研究"}</button>
                    {canRequestUnderstandingRecovery === currentResearch.taskId && (
                      <button type="button" className="studio__link-btn" disabled={busy}
                        onClick={() => {
                          if (window.confirm("原任务缺少可恢复的理解结果。允许在原预算内补跑一次模型理解并保留原结算记录？"))
                            void continueResearch(true);
                        }}>补跑一次问题理解</button>
                    )}
                  </>
                : <>
                    <label className="studio__drawer-note" htmlFor="studio-production-source">项目内已核验并绑定正式来源的原件</label>
                    <select id="studio-production-source" value={sourceChoice} onChange={e=>setSourceChoice(e.target.value)}
                      disabled={productionBusy} aria-label="选择正式生产原件">
                      <option value="">选择一份已绑定原件</option>
                      {privateSources.filter(x=>x.registration_state==="BOUND").map(x=>
                        <option key={x.original_id} value={x.original_id}>{x.file_name} · {x.content_type}</option>)}
                    </select>
                    <label className="studio__drawer-note" htmlFor="studio-production-page">原件真实页码</label>
                    <input id="studio-production-page" type="number" min={1} max={10000} step={1}
                      value={sourcePage} onChange={e=>setSourcePage(e.target.value)}
                      placeholder="请输入准确页码" aria-label="原件真实页码" disabled={productionBusy}/>
                    {privateSources.length>0 && privateSources.every(x=>x.registration_state!=="BOUND") &&
                      <p className="studio__drawer-note" role="status">当前项目已有原件，但尚无已核实的正式来源版本绑定。保存原件不等于通过D00。</p>}
                    {privateSources.length===0 && !sourceReadError &&
                      <p className="studio__drawer-note">当前项目尚无可选择的已登记私有原件。请先从受控上传与来源登记入口完成原件入账。</p>}
                    {sourceReadError && <p role="alert" className="studio__drawer-note">{sourceReadError}</p>}
                    <button type="button" className="studio__ghost-btn"
                      disabled={productionBusy || busy || projectBusy || production?.status==="RUNNING"||
                        !privateSources.some(x=>x.original_id===sourceChoice&&x.registration_state==="BOUND")||
                        !Number.isSafeInteger(Number(sourcePage))||Number(sourcePage)<1}
                      onClick={() => void requestFormalProduction("D00")}>
                      {productionBusy ? "正在核对生产前提…" : production ? "接收原件（D00）" : "申请进入 D00—D05"}
                    </button>
                    {d00Authorization && (
                      <div className="studio__drawer-note" role="status" aria-label="D00 执行授权状态">
                        {d00Authorization.status === "pending" && (
                          <p>D00 执行授权：已提交申请，等待运营批准。批准后回到这里再次点击申请按钮即可开始。</p>
                        )}
                        {d00Authorization.status === "approved" && (
                          <p>D00 执行授权：已批准{d00Authorization.expires_at ? `，有效至 ${d00Authorization.expires_at}` : ""}；点击申请按钮将消耗本次授权并开始 D00。</p>
                        )}
                        {d00Authorization.status === "rejected" && (
                          <p>D00 执行授权：未获批准{d00Authorization.decision_reason ? `（${d00Authorization.decision_reason}）` : ""}。</p>
                        )}
                        {d00Authorization.status === "revoked" && (
                          <p>D00 执行授权：已被撤回{d00Authorization.revocation_reason ? `（${d00Authorization.revocation_reason}）` : ""}。</p>
                        )}
                        {d00Authorization.status === "expired" && <p>D00 执行授权：已过期。</p>}
                        {d00Authorization.status === "consumed" && <p>D00 执行授权：已被本次运行使用。</p>}
                        {d00Authorization.can_renew && (
                          <button type="button" className="studio__link-btn"
                            disabled={productionBusy || busy || projectBusy || production?.status==="RUNNING"||
                              !privateSources.some(x=>x.original_id===sourceChoice&&x.registration_state==="BOUND")||
                              !Number.isSafeInteger(Number(sourcePage))||Number(sourcePage)<1}
                            onClick={() => void requestFormalProduction("D00", undefined, true)}>
                            {productionBusy ? "正在重新申请…" : "重新申请 D00 执行授权"}
                          </button>
                        )}
                      </div>
                    )}
                    {production && (resumeFromStage || resumeD01Eligible) &&
                      <button type="button" className="studio__ghost-btn"
                        disabled={productionBusy || busy || projectBusy || production?.status==="RUNNING"||
                          !privateSources.some(x=>x.original_id===sourceChoice&&x.registration_state==="BOUND")||
                          !Number.isSafeInteger(Number(sourcePage))||Number(sourcePage)<1}
                        onClick={() => void requestFormalProduction(undefined,
                          (resumeFromStage ?? "D01") as "D01" | "D02" | "D03" | "D04" | "D05")}>
                        {productionBusy ? "正在核对续跑前提…" : `继续 ${resumeFromStage ?? "D01"}（复用本次预算）`}
                      </button>}
                    {production && production.status !== "RUNNING" && !resumeFromStage && !resumeD01Eligible &&
                      <p className="studio__drawer-note" role="status">本运行已无可续跑阶段：或已到 D05，或前置门当前不是 CURRENT。阶段不可跳过。</p>}
                  </>}
              {productionError && <p role="alert" className="studio__submit-msg">{productionError}</p>}
            </div>
          )}
          {production && (
            <div className="studio__production" role="status">
              {production.status === "RUNNING"
                ? `正在生产（${production.current_stage ?? "启动中"}）…`
                : production.status === "PASS"
                  ? `本次已执行工序结束（${production.terminal?.stage ?? production.current_stage ?? "未确认阶段"}）；不代表D00—D05或整部作品准出。`
                  : `本次受控生产${production.status === "HOLD" ? "暂停" : "未通过"}（${production.terminal?.stage ?? production.current_stage ?? "阶段未确认"} / ${production.terminal?.gate_code ?? "独立资格未确认"}）${production.terminal?.reason_code ? "：" + production.terminal.reason_code : "；具体原因未持久核实"}${production.terminal?.verification_error ? "（" + production.terminal.verification_error + "）" : ""}。未取得独立知识资格，不得作为合格材料使用。`}
              {productionFailureNote(production, failureNavigation) && (
                <p className="studio__drawer-note">{productionFailureNote(production, failureNavigation)}</p>
              )}
            </div>
          )}

        </section>
        )}

        {stage === 2 && (
        <section className="studio__stage-panel studio__stage-panel--recognition" aria-label={STAGE_ARIA[2]} data-stage="2">
          <StageHead no="③" title="墨痕给的两种方向" desc="比较、采纳、或退回研究补证" />

          <div className="studio__gate-strip" role="group" aria-label="认识阶段决策">
            <div className="studio__gate-strip-main">
              <small>U2 · 认识与方向确认（{gates[2].statusLabel}）</small>
              <strong>{u2DirectionAdopted && adoptedPlanId ? "方向已采纳，可进入创作" : u2DirectionAdopted ? "认识方向已确认，可比较并采纳一种方案" : "先确认认识方向，再比较并采纳方案"}</strong>
              <span>认识方向（I09）与导演方案采纳是两项独立决定；选择不等于事实被证明，未采纳的方案保留，不被删除。</span>
            </div>
            <div className="studio__gate-strip-actions">
              <button type="button" className="studio__ghost-btn" onClick={() => { setStagePinned(true); setStage(1); }}>
                返回研究补证
              </button>
              {adoptedPlanId && (
                <button type="button" className="studio__ghost-btn" onClick={() => { setStagePinned(true); setStage(3); }}>
                  进入创作
                </button>
              )}
            </div>
          </div>

          {/* §11.5.11.3 C：认识阶段的首屏是「主张—证据—反证／解释边界」，
              不能只用 A/B 方案卡替代对理解本身的审查。这里复用本次研究回执携带的真实材料。 */}
          <StageBlock
            title="主张 · 证据 · 解释边界"
            state={delegation?.materials?.length ? undefined : "EMPTY"}
            note={delegation?.materials?.length
              ? "每条材料保留自己的身份、来源与认识状态；解释与推测不作为事实，反证与缺口单独列出。"
              : "本次委托还没有可回查的材料，因此没有可审查的主张链；不以方案文本替代主张。"}
          >
            {delegation?.materials?.length ? (
              <div className="studio__claim-list">
                {delegation.materials.map((m) => (
                  <div className="studio__claim" key={m.id}>
                    <div className="studio__claim-head">
                      <strong>{m.snippet}</strong>
                      <StateTag state="UNKNOWN" reason={humanEpistemic(m.epistemic, false)} />
                    </div>
                    <div className="studio__claim-relation">
                      <span>关系：{materialCategory(m.kind)}</span>
                      <span>证据来源：{m.sourceRef}</span>
                      <span>适用范围：{m.year === null ? "未标纪年" : `${m.year} 年`}</span>
                      <span>
                        反证／限制：{gaps.length ? "已报出缺口，见下" : "墨痕未报出反证；不等于不存在"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
            {gaps.length > 0 && (
              <div className="studio__block" style={{ marginTop: 8 }}>
                <div className="studio__block-head"><h3>缺口与争议</h3><StateTag state="HOLD" /></div>
                <ul className="studio__drawer-list">{gaps.map((g) => <li key={g}>还缺：{g}</li>)}</ul>
              </div>
            )}
            <p className="studio__drawer-note">
              世界主张（world.claim_revisions）的通用读取未在本工作面放开，不扩大 Claim 读取权；
              本区只呈现研究回执已携带的材料与下方同一 U1 快照的认识投影，不据此宣称存在完整 Claim 图。
            </p>
          </StageBlock>

          <StageBlock
            title="本次采纳所绑定的研究快照"
            state={currentResearch?.taskId ? undefined : "EMPTY"}
            note="采纳方向必须绑定同一 Project、研究任务与会话；切换项目不复用上一份研究快照。"
          >
            <dl className="studio__facts">
              <div><dt>项目</dt><dd>{projectId || <span className="is-unknown">未绑定</span>}</dd></div>
              <div><dt>研究任务</dt><dd>{currentResearch?.taskId || delegation?.taskRef || <span className="is-unknown">未记录</span>}</dd></div>
              <div><dt>证据边界</dt><dd>{evidenceAccepted ? "已由用户接受" : "尚未接受"}</dd></div>
              <div><dt>认识方向回执</dt><dd>{u2DirectionView?.receipt_id ? `${u2DirectionView.receipt_id.slice(0, 8)}…（${u2DirectionView.current_valid ? "当前有效" : "已过期"}）` : <span className="is-unknown">尚未确认</span>}</dd></div>
              <div><dt>已采纳方向</dt><dd>{adoptedPlanId || <span className="is-unknown">尚未采纳</span>}</dd></div>
            </dl>
          </StageBlock>

          {/* 02-02 / I09：U2 认识方向与导演方案采纳分开记录；未确认/拒绝/退研究不生成节拍。 */}
          <StageBlock
            title="U2 · 认识方向确认（I09）"
            state={u2DirectionView ? (u2DirectionView.current_valid ? undefined : "HOLD") : "WAITING_USER"}
            note="认识方向与导演方案采纳是两项独立决定：先确认当前认识方向，再采纳导演方案；未确认、拒绝或退回研究时不生成节拍；证据快照变化后旧决定只保留历史并需重新确认。"
          >
            <dl className="studio__facts">
              <div><dt>当前认识方向</dt><dd>{u2DirectionView
                ? `${u2DirectionView.decision}（${u2DirectionView.u2_outcome}）`
                : <span className="is-unknown">尚未确认</span>}</dd></div>
              <div><dt>快照一致性</dt><dd>{u2DirectionView
                ? (u2DirectionView.current_valid ? "与当前证据快照一致" : "证据快照已变化，旧决定仅供历史参考")
                : "—"}</dd></div>
              <div><dt>方向回执</dt><dd>{u2DirectionView?.receipt_id
                ? `${u2DirectionView.receipt_id.slice(0, 8)}… · 版本 ${u2DirectionView.checkpoint_version}`
                : <span className="is-unknown">无</span>}</dd></div>
              <div><dt>方案采纳回执</dt><dd>{u2PlanView
                ? `${u2PlanView.action} · 方案 ${u2PlanView.option} · ${u2PlanView.receipt_id.slice(0, 8)}…`
                : <span className="is-unknown">尚未采纳导演方案</span>}</dd></div>
            </dl>
            <div className="studio__gate-strip-actions" role="group" aria-label="U2 认识方向决定">
              <button type="button" className="studio__action"
                disabled={!evidenceAccepted || u2DirectionBusy || busy || submitBusy || generating || directing}
                onClick={() => void submitU2Direction("Accept")}>采纳当前认识方向</button>
              <button type="button" className="studio__ghost-btn"
                disabled={!evidenceAccepted || u2DirectionBusy || busy || submitBusy || generating || directing}
                onClick={() => void submitU2Direction("Reject")}>退回研究补证</button>
              <button type="button" className="studio__ghost-btn"
                disabled={!evidenceAccepted || u2DirectionBusy || busy || submitBusy || generating || directing}
                onClick={() => void submitU2Direction("Defer")}>暂缓</button>
              <button type="button" className="studio__ghost-btn"
                disabled={!evidenceAccepted || u2DirectionBusy || busy || submitBusy || generating || directing}
                onClick={() => void submitU2Direction("Continue")}>继续比较</button>
            </div>
            {u2DirectionMsg && <p role="status" className="studio__drawer-note">{u2DirectionMsg}</p>}
          </StageBlock>

          {/* WP-G1-09 / STD-I01—I10：同一 U1 快照的认识只读投影。缺证 UNKNOWN，候选不升格为史实。 */}
          <StageBlock
            title="认识投影（I01—I10）：事实、假设、解释与回证"
            state={demo ? "NOT_CONNECTED" : recognitionError ? "ERROR" : recognition ? undefined : recognitionLoading ? undefined : "EMPTY"}
            note={demo
              ? "演示会话不读取真实认识投影；真实项目进入本阶段时按同一快照只读加载。"
              : recognitionError
                ? recognitionError
                : "只读投影：复用同一研究任务快照与既有资产/原件真源，不新建知识存储、不写库、不调用 Provider；候选资产不升格为史实，缺证保持 UNKNOWN。"}
          >
            {recognitionLoading && !recognition && <p className="studio__drawer-note">正在读取认识投影…</p>}
            {recognition && (
              <>
                <dl className="studio__facts">
                  <div><dt>投影 schema</dt><dd>{recognition.schema ?? <span className="is-unknown">UNKNOWN</span>}</dd></div>
                  <div><dt>原件 / 阅读单元 / 证据链接 / 候选资产</dt><dd>
                    {String(recognition.overview?.counts?.originals ?? "?")} / {String(recognition.overview?.counts?.read_units ?? "?")} / {String(recognition.overview?.counts?.evidence_links ?? "?")} / {String(recognition.overview?.counts?.assets ?? "?")}
                  </dd></div>
                  <div><dt>研究快照哈希</dt><dd>{String(recognition.scope?.research_snapshot_hash ?? "—")}</dd></div>
                  <div><dt>证据快照摘要</dt><dd>{String(recognition.scope?.evidence_snapshot_digest ?? "—")}</dd></div>
                  <div><dt>候选资格</dt><dd>UNASSESSED_CANDIDATE（未代签独立 Gate 资格）</dd></div>
                </dl>

                <div className="studio__block">
                  <div className="studio__block-head"><h3>事实与解释分层（I02）</h3><StateTag state="UNKNOWN" /></div>
                  <p className="studio__drawer-note">{recognition.fact_and_interpretation?.note ?? "候选不等于史实。"}</p>
                  {(recognition.fact_and_interpretation?.categories ?? []).map((category) => (
                    <div key={category.key} className="studio__block" style={{ marginTop: 6 }}>
                      <div className="studio__block-head"><h3>{category.label}</h3>{category.items.length ? null : <StateTag state="EMPTY" />}</div>
                      {category.items.length ? (
                        <ul className="studio__drawer-list">
                          {category.items.map((item) => (
                            <li key={String(item.ref)}>
                              {String(item.title ?? "未命名资产")}：{String(item.statement || "（无陈述文本）")}
                              {" · "}{String(item.epistemic_class ?? "UNKNOWN")}{" · "}{String(item.qualification ?? "UNASSESSED_CANDIDATE")}
                            </li>
                          ))}
                        </ul>
                      ) : <p className="studio__drawer-note">当前无此类候选（UNKNOWN，不是“不存在”）。</p>}
                    </div>
                  ))}
                  {(recognition.fact_and_interpretation?.unknowns ?? []).map((note, i) => (
                    <p key={i} className="studio__drawer-note">UNKNOWN：{note}</p>
                  ))}
                </div>

                <div className="studio__block">
                  <div className="studio__block-head"><h3>关系与变化（I03）</h3>{(recognition.relations?.items ?? []).length ? null : <StateTag state="UNKNOWN" />}</div>
                  <ul className="studio__drawer-list">
                    {(recognition.relations?.items ?? []).map((item) => (
                      <li key={String(item.ref)}>
                        {String(item.subject ?? "UNKNOWN")} — {String(item.predicate ?? "UNKNOWN")} → {String(item.object ?? "UNKNOWN")}
                        {" · "}{String(item.evidence_state ?? "UNKNOWN")}
                        {(item.missing_fields as string[] | undefined)?.length ? `（缺少 ${(item.missing_fields as string[]).join("/")}）` : ""}
                      </li>
                    ))}
                  </ul>
                  <p className="studio__drawer-note">{recognition.relations?.changes_note ?? "变化对象暂未形成。"}</p>
                  {(recognition.relations?.unknowns ?? []).map((note, i) => <p key={i} className="studio__drawer-note">UNKNOWN：{note}</p>)}
                </div>

                <div className="studio__block">
                  <div className="studio__block-head"><h3>时空（I04）</h3>{(recognition.spacetime?.items ?? []).length ? null : <StateTag state="UNKNOWN" />}</div>
                  <ul className="studio__drawer-list">
                    {(recognition.spacetime?.items ?? []).map((item) => (
                      <li key={String(item.ref)}>
                        {String(item.title ?? "未命名")}：时间 {String(item.period_original ?? "UNKNOWN")} · 地点 {String(item.place_original ?? "UNKNOWN")}
                        {" · 精度 "}{String(item.precision ?? "UNKNOWN")}{" · "}{String(item.geometry ?? "NOT_RENDERED_NO_GEOMETRY_CLAIM")}
                      </li>
                    ))}
                  </ul>
                  {(recognition.spacetime?.unknowns ?? []).map((note, i) => <p key={i} className="studio__drawer-note">UNKNOWN：{note}</p>)}
                </div>

                <div className="studio__block">
                  <div className="studio__block-head"><h3>多种解释比较（I05）</h3>{(recognition.interpretations?.items ?? []).length ? null : <StateTag state="UNKNOWN" />}</div>
                  <ul className="studio__drawer-list">
                    {(recognition.interpretations?.items ?? []).map((item) => (
                      <li key={String(item.ref)}>
                        {String(item.title ?? "未命名")}：{String(item.statement || "（无陈述文本）")}
                        {" · 依据 "}{String(item.comparison_basis ?? "UNKNOWN")}
                        {" · 竞争解释 "}{(item.competing_explanations as string[] | undefined)?.length
                          ? (item.competing_explanations as string[]).join("；")
                          : "UNKNOWN"}
                        {" · "}{String(item.evidence_state ?? "UNKNOWN")}
                      </li>
                    ))}
                  </ul>
                  <p className="studio__drawer-note">{recognition.interpretations?.note ?? "解释候选并列呈现，不代裁决。"}</p>
                </div>

                <div className="studio__block">
                  <div className="studio__block-head"><h3>五母题线索（I06）</h3>{(recognition.motifs?.items ?? []).length ? null : <StateTag state="UNKNOWN" />}</div>
                  <ul className="studio__drawer-list">
                    {(recognition.motifs?.items ?? []).map((item) => (
                      <li key={String(item.code)}>
                        {String(item.code)} · {String(item.name ?? "")}：{String(item.question ?? "")}
                        {" · 历史问题 "}{String(item.historical_question ?? "UNKNOWN")}
                        {" · 认识增量 "}{String(item.understanding_delta ?? "UNKNOWN")}
                        {" · 支持范围 "}{String(item.support_scope ?? "UNKNOWN")}
                        {" · 限制 "}{(item.limitations as string[] | undefined)?.length
                          ? (item.limitations as string[]).join("；")
                          : "未提供（UNKNOWN）"}
                      </li>
                    ))}
                  </ul>
                  <p className="studio__drawer-note">
                    {(recognition.motifs?.all_motifs ?? []).map((m) => `${String(m.code)} ${String(m.name ?? "")}：${String(m.applicable ?? "UNKNOWN")}`).join(" ｜ ")}
                  </p>
                  <p className="studio__drawer-note">{recognition.motifs?.note ?? "母题是追问方向，不是答案。"}</p>
                  {(recognition.motifs?.unknowns ?? []).map((note, i) => <p key={i} className="studio__drawer-note">UNKNOWN：{note}</p>)}
                </div>

                <div className="studio__block">
                  <div className="studio__block-head"><h3>当下生活联系（I07）</h3>{(recognition.present_connections?.items ?? []).length ? null : <StateTag state="UNKNOWN" />}</div>
                  <ul className="studio__drawer-list">
                    {(recognition.present_connections?.items ?? []).map((item) => (
                      <li key={String(item.ref)}>
                        {String(item.title ?? "未命名")}：{String(item.present_connection ?? "UNKNOWN")}
                        {" · "}{String(item.evidence_state ?? "UNKNOWN")}
                      </li>
                    ))}
                  </ul>
                  <p className="studio__drawer-note">{recognition.present_connections?.note ?? "当代观察不自动升格为历史事实。"}</p>
                </div>

                <div className="studio__block">
                  <div className="studio__block-head"><h3>未决问题与不确定性（I08）</h3><StateTag state="HOLD" /></div>
                  <dl className="studio__facts">
                    <div><dt>材料核验状态</dt><dd>{String(recognition.open_questions?.material_read?.state ?? "UNKNOWN")}</dd></div>
                    <div><dt>系统 HOLD 原因</dt><dd>{String(recognition.open_questions?.system_hold?.task_status_hold_reason ?? "无")}</dd></div>
                    <div><dt>用户状态</dt><dd>{String(recognition.open_questions?.system_hold?.user_state ?? "未记录")}</dd></div>
                  </dl>
                  <ul className="studio__drawer-list">
                    {(recognition.open_questions?.gaps ?? []).map((gap) => (
                      <li key={String(gap.gap_id)}>
                        {String(gap.statement ?? "")}（{String(gap.status ?? "UNKNOWN")}{gap.blocking ? "，阻断" : ""}）
                        {" · 下一步 "}{String(gap.next_action ?? "UNKNOWN")}
                      </li>
                    ))}
                  </ul>
                  <p className="studio__drawer-note">{recognition.open_questions?.note ?? "未决问题来自结构化缺口投影。"}</p>
                  {(recognition.open_questions?.unknowns ?? []).map((note, i) => <p key={i} className="studio__drawer-note">UNKNOWN：{note}</p>)}
                </div>

                <div className="studio__block">
                  <div className="studio__block-head"><h3>认识→证据回查链（I10）</h3>{(recognition.evidence_lookup ?? []).length ? null : <StateTag state="EMPTY" />}</div>
                  <ul className="studio__drawer-list">
                    {(recognition.evidence_lookup ?? []).map((entry) => (
                      <li key={String(entry.recognition_ref)}>
                        {String(entry.title ?? "未命名")} · 回查 {String(entry.lookup_status ?? "UNKNOWN")}
                        {" · 原件 "}{(entry.originals as Array<Record<string, unknown>> | undefined)?.length
                          ? (entry.originals as Array<Record<string, unknown>>).map((o) => String(o.original_id ?? "")).join("、")
                          : "无"}
                        {" · 阅读单元/证据 "}{(entry.read_units as Array<Record<string, unknown>> | undefined)?.length
                          ? (entry.read_units as Array<Record<string, unknown>>).map((u) => String(u.read_unit_id ?? u.evidence_id ?? "")).join("、")
                          : "无"}
                        {(entry.unresolved as Array<Record<string, unknown>> | undefined)?.length
                          ? ` · 不可回查原因：${(entry.unresolved as Array<Record<string, unknown>>).map((u) => String(u.reason ?? "")).join("；")}`
                          : ""}
                      </li>
                    ))}
                  </ul>
                </div>

                {(recognition.not_connected ?? []).map((note, i) => (
                  <p key={i} className="studio__drawer-note">{note}</p>
                ))}
              </>
            )}
          </StageBlock>

          <div className="studio__panel">
            <div className="studio__panel-head">
              <h2>墨痕给的两种方向</h2>
              <button
                className="studio__ghost-btn"
                disabled={!canGeneratePlans || !evidenceAccepted || busy || submitBusy || generating || directing}
                onClick={() => void generatePlans()}
              >
                {generating ? "构思中…" : "生成方案"}
              </button>
            </div>

            {canGeneratePlans && plansError && <p role="alert" className="studio__submit-msg" style={{ color: "#b0413e" }}>{plansError}</p>}

            {canGeneratePlans && needsAuthorization && (
              <div className="studio__panel" style={{ borderStyle: "dashed" }}>
                <p className="studio__asset-meta">
                  点击下面的按钮即表示你明确同意：把本项目的已绑定史料发给外部模型（DeepSeek）参与构思，逐次调用单独记账并留存回执，30 分钟后授权自动失效。
                </p>
                <button
                  className="studio__ghost-btn"
                  disabled={authorizing || generating || directing}
                  onClick={() => void authorizeExternal().then((id) => { if (id) void generatePlans(id); })}
                >
                  {authorizing ? "登记授权中…" : "我同意本次外发处理"}
                </button>
              </div>
            )}

            {!plans && !generating && (
              <div className="studio__empty">
                {currentResearch?.status === "hold"
                  ? currentResearch.userState === "STOPPED"
                    ? "这份研究已由你停止：历史保留但不可续跑，需重新发起委托后才能生成方案。"
                    : "这份研究仍在暂停。继续原委托并取得研究结果后，才能生成导演方案。"
                  : currentResearch?.materialsPending
                    ? "材料仍待核验：可先回研究阶段选择并保存真实原件；也可先按当前证据边界生成方案（候选不等于史实）。"
                    : "研究完成后，可以在这里生成并比较两种导演方案。"}
              </div>
            )}

            {generating && <div className="studio__typing">墨痕在构思两种方案…</div>}

            {plans && (
              <div className="studio__ab-wrap">
                {/* WP-G1-02：H1 研究结论的证据边界与 A/B 方案同屏展示，缺项显示 UNKNOWN，
                    不把研究候选提升为史实；两方案基于同一 finding 与快照比较。 */}
                <div className="studio__h1-finding" aria-label="方案共同的研究依据与边界">
                  <p className="studio__drawer-note">
                    两套方案基于同一份 H1 研究结论；以下为共用证据边界，不是已签发史实。
                  </p>
                  <dl className="studio__facts">
                    <div><dt>适用母题</dt><dd>{plans.finding?.motifCodes?.length ? plans.finding.motifCodes.join("、") : <span className="is-unknown">未提供</span>}</dd></div>
                    <div><dt>历史问题</dt><dd>{plans.finding?.historicalQuestion || <span className="is-unknown">未提供</span>}</dd></div>
                    <div><dt>认识增量</dt><dd>{plans.finding?.understandingDelta || <span className="is-unknown">未提供</span>}</dd></div>
                    <div><dt>支持范围</dt><dd>{plans.finding?.supportScope || <span className="is-unknown">未提供</span>}</dd></div>
                    <div><dt>证据限制</dt><dd>
                      {plans.finding?.limitations?.length
                        ? plans.finding.limitations.join("；")
                        : <span className="is-unknown">未提供限制说明（不得据此升格为事实）</span>}
                    </dd></div>
                  </dl>
                </div>
                <div className="studio__ab">
                <button
                  className={`studio__plan studio__plan--a studio__plan--select${selectedPlan === "A" && adoptedPlanId === plans.planId ? " is-selected" : ""}`}
                  disabled={submitBusy || generating || directing}
                  aria-pressed={selectedPlan === "A" && adoptedPlanId === plans.planId}
                  onClick={() => setPreviewPlan("A")}
                >
                  <p className="studio__plan-title">方案 A</p>
                  <p className="studio__plan-note">{plans.planA.angle}</p>
                  <ul className="studio__plan-points">
                    {plans.planA.points.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                  {/* §11.5.11.3 C：A/B 必须用相同字段对照，不以两段长文本代替比较。 */}
                  <dl className="studio__facts">
                    <div><dt>叙事主线</dt><dd>{plans.planA.motif || <span className="is-unknown">未提供</span>}</dd></div>
                    <div><dt>画面取向</dt><dd>{plans.planA.cover || <span className="is-unknown">未提供</span>}</dd></div>
                    <div><dt>导演取舍</dt><dd>{normalizeDirectorDecisions(plans.planA.directorDecisions)
                      ? "已按 D1—D7 结构化，见下方同维比较"
                      : plans.planA.directorDecisions?.length
                        ? "旧版自由文本取舍（未按 D1—D7 结构化）"
                        : "未提供"}</dd></div>
                  </dl>
                </button>
                <button
                  className={`studio__plan studio__plan--b studio__plan--select${selectedPlan === "B" && adoptedPlanId === plans.planId ? " is-selected" : ""}`}
                  disabled={submitBusy || generating || directing}
                  aria-pressed={selectedPlan === "B" && adoptedPlanId === plans.planId}
                  onClick={() => setPreviewPlan("B")}
                >
                  <p className="studio__plan-title">方案 B</p>
                  <p className="studio__plan-note">{plans.planB.angle}</p>
                  <ul className="studio__plan-points">
                    {plans.planB.points.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                  <dl className="studio__facts">
                    <div><dt>叙事主线</dt><dd>{plans.planB.motif || <span className="is-unknown">未提供</span>}</dd></div>
                    <div><dt>画面取向</dt><dd>{plans.planB.cover || <span className="is-unknown">未提供</span>}</dd></div>
                    <div><dt>导演取舍</dt><dd>{normalizeDirectorDecisions(plans.planB.directorDecisions)
                      ? "已按 D1—D7 结构化，见下方同维比较"
                      : plans.planB.directorDecisions?.length
                        ? "旧版自由文本取舍（未按 D1—D7 结构化）"
                        : "未提供"}</dd></div>
                  </dl>
                </button>
              </div>
              <DirectorDecisionComparison planA={plans.planA} planB={plans.planB} />
              </div>
            )}
            {previewPlan && plans && <div className="studio__plan-preview" aria-label="方案比较预览">
              <p>正在比较方案 {previewPlan}：{(previewPlan === "A" ? plans.planA : plans.planB).angle}；原作品未改变。</p>
              <button className="studio__action" disabled={submitBusy || directing || generating} onClick={() => void choosePlan(previewPlan)}>采纳方案 {previewPlan}</button>
              <button className="studio__ghost-btn" disabled={directing}
                onClick={() => { setPreviewPlan(null); setDirectionReturned(true); setDemoStudioDirectionReturned(true); }}>取消比较</button>
            </div>}
            {directionReturned && !adoptedPlanId && (
              <p className="studio__drawer-note" role="status">
                已返回：本次比较的方案未采用，研究材料与已生成方案不受影响；可继续比较其它方案，或回研究补证。
              </p>
            )}
            {plans && adoptedPlanId && (
              <button type="button" className="studio__link-btn"
                disabled={directing || generating || submitBusy}
                onClick={() => { setPreviewPlan(selectedPlan === "A" ? "B" : "A"); }}>
                改选方向（比较另一方案）
              </button>
            )}
            {directing && <div className="studio__typing">墨痕在写分镜章节…</div>}
          </div>
        </section>
        )}

        {stage === 3 && (
        <section className="studio__stage-panel studio__stage-panel--creation" aria-label={STAGE_ARIA[3]} data-stage="3">
          <StageHead no="④" title="你的作品" desc="分镜、画面与版本都在这里" />

          {/* §11.5.11.3 D.7：U3 是「对精确 WorkRevision 的确认并保存」，在创作阶段完成。
              本关口不自动提交审核；提交是交付阶段 U4 的独立授权。 */}
          <div className="studio__gate-strip" role="group" aria-label="创作阶段决策">
            <div className="studio__gate-strip-main">
              <small>U3 · 作品版本确认（{gates[3].statusLabel}）</small>
              <strong>
                {versionConfirmed && savedWork
                  ? `已确认精确修订 ${savedWork.revisionId}`
                  : beats?.length
                    ? `当前 ${beats.length} 章，确认后保存为不可变修订`
                    : "先采纳方向，墨痕才会写出分镜"}
              </strong>
              <span>只确认版本、不提交审核；内容再改需重新确认，历史修订不被覆盖。</span>
            </div>
            <div className="studio__gate-strip-actions">
              <button type="button" className="studio__ghost-btn"
                disabled={!hasWorkDraft || !workTitle.trim() || versionConfirmBusy || submitBusy || busy || generating || directing}
                onClick={() => void confirmWorkVersion()}>
                {versionConfirmBusy ? "保存中…" : versionConfirmed ? "已确认当前版本" : "确认并保存此版本"}
              </button>
              <button type="button" className="studio__ghost-btn" disabled={!versionConfirmed}
                onClick={() => { setStagePinned(true); setStage(4); }}>
                进入交付
              </button>
            </div>
          </div>

          <div className="studio__block">
            <div className="studio__block-head">
              <h3>版本身份</h3>
              <StateTag state={versionConfirmed ? "CONFIRMED" : "WAITING_USER"} />
            </div>
            <dl className="studio__facts">
              <div><dt>作品编号</dt><dd>{savedWork?.workId || <span className="is-unknown">尚未创建</span>}</dd></div>
              <div><dt>精确修订</dt><dd>{savedWork?.revisionId || <span className="is-unknown">尚未保存</span>}</dd></div>
              <div><dt>导演来源</dt><dd>{adoptedPlanId || <span className="is-unknown">未采纳</span>}</dd></div>
              <div><dt>CAS 版本</dt><dd>{revisionList?.length ? `第 ${revisionList[revisionList.length - 1].revisionNo} 版` : <span className="is-unknown">未读取</span>}</dd></div>
            </dl>
            <div className="studio__submit">
              <input
                className="studio__submit-input"
                placeholder="给这部作品起个标题"
                disabled={!hasWorkDraft || submitBusy || versionConfirmBusy}
                value={workTitle}
                onChange={(e) => { setWorkTitle(e.target.value); setVersionMsg(null); }}
                aria-label="作品标题"
              />
            </div>
            {versionMsg && (
              <p
                className="studio__submit-msg"
                role={versionErr ? "alert" : "status"}
                style={{ color: versionErr ? "#b0413e" : "#2f6b4f", fontWeight: 600 }}
              >
                {versionMsg}
              </p>
            )}
          </div>

          <div className={`studio__preview${beats && beats.length > 0 ? "" : " studio__preview--idle"}`}>
            {beats && beats.length > 0 ? (
              <div className="studio__preview-frame">
                <div className="studio__preview-title">{workTitle || "未命名作品"}</div>
                <div className="studio__preview-visual">{beats[0].visual || "（画面描述）"}</div>
                <div className="studio__preview-narration">{beats[0].narration}</div>
                <div className="studio__preview-meta">第 1 / {beats.length} 个分镜</div>
              </div>
            ) : (
              <div className="studio__preview-empty">尚未形成作品。研究发现与材料可以独立积累；比较并采纳导演方案后，作品会在这里逐渐形成。</div>
            )}
          </div>

          {/* 作品还没成形时不摊开五个空面板：先把方向定下来。 */}
          {beats && beats.length > 0 && (<>
          <div className="studio__tabs">
            {TABS.map((t, i) => (
              <button
                key={t}
                className={`studio__tab${activeTab === i ? " is-active" : ""}`}
                onClick={() => setActiveTab(i)}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="studio__panel studio__panel--grow">
            {/* 分镜与脚本 */}
            {activeTab === 0 && (
              <>
                <h2>分镜章节与旁白</h2>
                {!beats ? (
                  <div className="studio__empty">
                    {selectedPlan
                      ? "墨痕正在生成分镜…"
                      : "选定一个方向后，墨痕会在这里生成分镜章节与旁白。"}
                  </div>
                ) : (
                  <div className="studio__beats">
                    {beats.map((b, i) => (
                      <div className="studio__beat" key={i}>
                        <div className="studio__beat-head">
                          <span className="studio__beat-no">{String(i + 1).padStart(2, "0")}</span>
                          <span className="studio__beat-title">{b.title}</span>
                        </div>
                        <p className="studio__beat-narration">{b.narration}</p>
                        <div className="studio__beat-visual">画面：{b.visual}</div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* 故事结构 */}
            {activeTab === 1 && (
              <>
                <h2>故事结构</h2>
                {!panels ? (
                  <div className="studio__empty">
                    {panelsLoading ? "墨痕在梳理故事结构…" : "选定方向后，这里展示分镜的章节结构。"}
                  </div>
                ) : (
                  <div className="studio__beats">
                    {panels.storyStructure.map((s, i) => (
                      <div className="studio__beat" key={i}>
                        <div className="studio__beat-head">
                          <span className="studio__beat-no">{s.timecode}</span>
                          <span className="studio__beat-title">{s.title}</span>
                        </div>
                        <div className="studio__beat-visual">画面：{s.visual}</div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* 画面风格 */}
            {activeTab === 2 && (
              <>
                <h2>画面风格</h2>
                {!panels ? (
                  <div className="studio__empty">
                    {panelsLoading ? "墨痕在设计画面风格…" : "选定方向后，这里展示画面风格方案。"}
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div className="studio__beat">
                      <div className="studio__beat-title">整体风格</div>
                      <p className="studio__beat-narration">{panels.visualStyle.style || "（未提供）"}</p>
                    </div>
                    <div className="studio__beat">
                      <div className="studio__beat-title">色调</div>
                      <p className="studio__beat-narration">{panels.visualStyle.palette || "（未提供）"}</p>
                    </div>
                    <div className="studio__beat">
                      <div className="studio__beat-title">镜头语言</div>
                      <p className="studio__beat-narration">{panels.visualStyle.shot || "（未提供）"}</p>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* 配音旁白 */}
            {activeTab === 3 && (
              <>
                <h2>配音旁白</h2>
                {!panels ? (
                  <div className="studio__empty">
                    {panelsLoading ? "墨痕在整理旁白…" : "选定方向后，这里展示完整旁白。"}
                  </div>
                ) : (
                  <div className="studio__beat">
                    <p className="studio__beat-narration" style={{ whiteSpace: "pre-wrap" }}>
                      {panels.voiceover.full || "（无旁白）"}
                    </p>
                    <div className="studio__gap" style={{ marginTop: 8 }}>{panels.voiceover.note}</div>
                  </div>
                )}
              </>
            )}

            {/* 背景音乐 */}
            {activeTab === 4 && (
              <>
                <h2>背景音乐</h2>
                {!panels ? (
                  <div className="studio__empty">
                    {panelsLoading ? "墨痕在设计音乐方案…" : "选定方向后，这里展示音乐方案。"}
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div className="studio__beat">
                      <div className="studio__beat-title">音乐方案</div>
                      <p className="studio__beat-narration">{panels.soundtrack.plan || "（未提供）"}</p>
                    </div>
                    <div className="studio__beat">
                      <div className="studio__beat-title">版权说明</div>
                      <p className="studio__beat-narration">{panels.soundtrack.note || "（未提供）"}</p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          </>)}

          {savedWork && (
          <div className="studio__panel">
            <h2>画面候选素材</h2>
            {mediaError && <p role="alert">{mediaError}</p>}
            {mediaCandidates === null ? (
              <div className="studio__empty">作品已保存，正在读取已登记的画面素材…</div>
            ) : mediaCandidates.length === 0 ? (
              <div className="studio__empty">暂无可用画面素材（资产台账为空）。</div>
            ) : (
              <div className="studio__media-list">
                {mediaCandidates.map((m, index) => (
                  <div className="studio__media" key={m.assetId || `${m.title}-${index}`}>
                    <div className="studio__media-title">{m.title}</div>
                    <div className="studio__media-meta">
                      {m.license || "许可待核"} · {m.author || "作者待核"}
                      {m.intendedUse ? ` · 登记用途：${m.intendedUse}` : ""}
                    </div>
                    <div className="studio__media-meta">
                      登记资产：{m.assetId || "未提供"} · 状态：{m.state ?? "REGISTERED_CANDIDATE"}
                      {m.selectionState ? ` · 选择：${m.selectionState}` : ""}
                      {m.rightsStatus ? ` · 权利：${m.rightsStatus}` : ""}
                      {m.holdReason ? ` · 原因：${m.holdReason}` : ""}
                    </div>
                    <div className="studio__media-meta">
                      仅登记候选，不是已选媒体；登记许可文字不构成逐动作授权。可补证、替代或返回，当前不写入任何选择。
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          )}

          {savedWork && (
          <div className="studio__panel">
            <h2>版本历史 · 正文读取、对比与恢复</h2>
            {revisionError && <p className="studio__gap" role="alert">{revisionError}</p>}
            {revisionList === null && !revisionError && (
              <div className="studio__empty">正在读取版本历史…</div>
            )}
            {revisionList !== null && (
              <>
                <div className="studio__rev-list">
                  {[...revisionList].reverse().map((r) => {
                    const isCurrent = r.revisionId === savedWork.revisionId;
                    return (
                      <div className={`studio__rev${isCurrent ? " is-current" : ""}`} key={r.revisionId}>
                        <div className="studio__rev-head">
                          <span className="studio__rev-no">第 {r.revisionNo} 版{isCurrent ? " · 当前" : ""}</span>
                          <span className="studio__rev-meta">{r.title} · {new Date(r.savedAt).toLocaleTimeString()}</span>
                        </div>
                        <div className="studio__rev-body">{r.bodyText || "（空正文）"}</div>
                        {!isCurrent && (
                          <div className="studio__rev-actions">
                            <button type="button" className="studio__ghost-btn" onClick={() => setDiffBaseNo(r.revisionNo)}>对比当前</button>
                            <button type="button" className="studio__ghost-btn" disabled={compareBusy} onClick={() => void compareRevisions(r.revisionId)}>多维比较当前</button>
                            <button type="button" className="studio__ghost-btn" onClick={() => restoreRevision(r.revisionId)}>恢复到此版</button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {diffBaseNo !== null && revisionList.length >= 2 && (() => {
                  const base = revisionList.find((r) => r.revisionNo === diffBaseNo);
                  const cur = revisionList[revisionList.length - 1];
                  if (!base || !cur) return null;
                  const d = diffLines(base.bodyText, cur.bodyText);
                  return (
                    <div className="studio__panel studio__diff">
                      <h3>版本对比 · 第 {base.revisionNo} 版 → 第 {cur.revisionNo} 版</h3>
                      <div className="studio__diff-grid">
                        <div className="studio__diff-col">
                          <small>第 {base.revisionNo} 版（基线）</small>
                          {d.removed.length === 0 ? <div className="studio__diff-none">（无删除行）</div> :
                            d.removed.map((line, i) => <div className="studio__diff-del" key={i}>− {line}</div>)}
                        </div>
                        <div className="studio__diff-col">
                          <small>第 {cur.revisionNo} 版（当前）</small>
                          {d.added.length === 0 ? <div className="studio__diff-none">（无新增行）</div> :
                            d.added.map((line, i) => <div className="studio__diff-add" key={i}>＋ {line}</div>)}
                        </div>
                      </div>
                      <div className="studio__rev-actions">
                        <button type="button" className="studio__ghost-btn" onClick={() => setDiffBaseNo(null)}>收起对比</button>
                      </div>
                    </div>
                  );
                })()}

                {compareError && <p className="studio__gap" role="alert">{compareError}</p>}
                {compareView && (() => {
                  const d = compareView.diff;
                  const b = compareView.base;
                  const t = compareView.target;
                  const changed = (v: boolean) => v ? "已变更" : "未变";
                  const indexes = (list: number[]) => list.length ? list.map((i) => `第 ${i + 1} 段`).join("、") : "无";
                  return (
                    <div className="studio__panel studio__diff" aria-label="服务端精确版本多维比较（只读）">
                      <h3>多维版本比较 · 第 {b.revision_no} 版 → 第 {t.revision_no} 版</h3>
                      <p className="studio__drawer-note">
                        基线 {b.revision_id}（{b.source_table}） → 目标 {t.revision_id}（{t.source_table}）。
                        只读唯一正文真源与资格封套，不另建版本历史，不改写任何修订。
                      </p>
                      <ul className="studio__drawer-note">
                        <li>标题：{changed(d.title_changed)}（{b.title ?? "（无标题）"} → {t.title ?? "（无标题）"}）</li>
                        <li>内容指纹：{changed(d.content_hash_changed)}</li>
                        <li>资格：{changed(d.qualification_changed)}（{b.qualification ?? "未知"} → {t.qualification ?? "未知"}）</li>
                        <li>导演方案：{changed(d.director_plan_changed)}</li>
                        <li>节拍：新增 {d.beats.added.length} 段（{indexes(d.beats.added)}）· 删除 {d.beats.removed.length} 段（{indexes(d.beats.removed)}）· 修改 {d.beats.changed.length} 段（{indexes(d.beats.changed)}）· 未变 {d.beats.unchanged_count} 段</li>
                        <li>来源/证据引用：{d.provenance_refs.identical ? "完全一致" : `仅基线 ${d.provenance_refs.base_only.length} 项、仅目标 ${d.provenance_refs.target_only.length} 项`}</li>
                        <li>媒体引用：{d.media.identical ? "完全一致" : "有变化"}（仅基线 {d.media.base_only.length} 项、仅目标 {d.media.target_only.length} 项）</li>
                        <li>权利确认：{d.rights_acknowledged.changed ? `已变化（${String(d.rights_acknowledged.base)} → ${String(d.rights_acknowledged.target)}）` : "未变"}</li>
                      </ul>
                      <p className="studio__drawer-note">
                        逐 Beat 字段级明细与发布影响对照尚未接入时不显示为已核对；本比较只读，不签资格、不启媒体权利。
                      </p>
                    </div>
                  );
                })()}

                {demo ? (
                <div className="studio__panel studio__edit">
                  <h3>编辑正文并保存新版本</h3>
                  <textarea
                    className="studio__edit-area"
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                    rows={6}
                    aria-label="作品正文"
                  />
                  <div className="studio__rev-actions">
                    <button type="button" className="studio__ghost-btn" disabled={editBusy} onClick={saveNewRevision}>
                      {editBusy ? "保存中…" : "保存新版本"}
                    </button>
                  </div>
                </div>
                ) : (
                <div className="studio__panel studio__edit">
                  <h3>局部改稿并保存为新修订</h3>
                  {(!beats || beats.length === 0) ? (
                    <p className="studio__drawer-note">当前修订没有可逐段编辑的分镜；未创建任何新修订。</p>
                  ) : (
                    <>
                      <label htmlFor="studioEditBeat">修改哪一段</label>
                      <select
                        id="studioEditBeat"
                        value={Math.min(editBeatIndex, beats.length - 1)}
                        onChange={(e) => setEditBeatIndex(Number(e.target.value))}
                      >
                        {beats.map((beat, index) => (
                          <option key={index} value={index}>第 {index + 1} 段：{beat.title || "未命名"}</option>
                        ))}
                      </select>
                      <label htmlFor="studioEditBeatTitle">段落标题</label>
                      <input
                        id="studioEditBeatTitle"
                        value={editBeatTitle}
                        onChange={(e) => setEditBeatTitle(e.target.value)}
                      />
                      <label htmlFor="studioEditBeatNarration">旁白文字</label>
                      <textarea
                        id="studioEditBeatNarration"
                        className="studio__edit-area"
                        value={editBeatNarration}
                        onChange={(e) => setEditBeatNarration(e.target.value)}
                        rows={5}
                      />
                      <label htmlFor="studioEditBeatVisual">画面描述</label>
                      <textarea
                        id="studioEditBeatVisual"
                        className="studio__edit-area"
                        value={editBeatVisual}
                        onChange={(e) => setEditBeatVisual(e.target.value)}
                        rows={3}
                      />
                      <div className="studio__rev-actions">
                        <button type="button" className="studio__ghost-btn" disabled={editBusy} onClick={saveNewRevision}>
                          {editBusy ? "保存中…" : "保存为新修订"}
                        </button>
                      </div>
                      <p className="studio__drawer-note">
                        改动只生成新的不可变修订（CAS 校验当前版本）；历史修订不被覆盖，需重新确认精确版本后再提交。
                      </p>
                    </>
                  )}
                  <div className="studio__rev-actions">
                    <button
                      type="button"
                      className="studio__ghost-btn"
                      disabled={decisionBusy || !savedWork}
                      onClick={() => void decideRewrite("accept")}
                    >
                      {decisionBusy ? "提交改稿决定中…" : "采纳并保留当前修订（不增版）"}
                    </button>
                    <button
                      type="button"
                      className="studio__ghost-btn"
                      disabled={decisionBusy || !savedWork || !previousRevisionOption}
                      onClick={() => previousRevisionOption && void decideRewrite("reject", previousRevisionOption.revisionId)}
                    >
                      放弃改动并回退到上一版为新草稿
                    </button>
                  </div>
                  <p className="studio__drawer-note">
                    采纳 = 精确当前修订的用户确认（不新增版本）；放弃 = 以指定上一精确修订为来源、按 CAS 与幂等键创建新草稿，旧修订与历史保留。
                    暂缓改稿 = 不执行保存，改动仅保留在本页输入框且不改动已保存修订；现有候选记录没有可承载 reason 与 defer/adjust 的独立提案真源（设计差缺已登记，不新建表）。
                  </p>
                  {previousRevisionOption && (
                    <p className="studio__drawer-note">
                      放弃改动的回退来源：第 {previousRevisionOption.revisionNo} 版（{previousRevisionOption.revisionId}）。
                    </p>
                  )}
                  {decisionMsg && (
                    <p className={decisionReceipt ? "studio__drawer-note" : "studio__gap"} role="status">{decisionMsg}</p>
                  )}
                  {decisionReceipt && (
                    <p className="studio__drawer-note" role="status">
                      改稿决定：decision={decisionReceipt.decision} · kept={String(decisionReceipt.kept)} · 修订 {decisionReceipt.revision_id}
                      {typeof decisionReceipt.revision_no === "number" ? `（第 ${decisionReceipt.revision_no} 版）` : ""}
                      {decisionReceipt.source_revision_id ? ` · 来源修订 ${decisionReceipt.source_revision_id}` : ""}
                      {decisionReceipt.rejected_revision_id ? ` · 被放弃修订 ${decisionReceipt.rejected_revision_id}` : ""}。
                    </p>
                  )}
                </div>
                )}
                {restoreMsg && <p className="studio__gap" role="status">{restoreMsg}</p>}
              </>
            )}
          </div>
          )}

        </section>
        )}

        {stage === 4 && (
        <section className="studio__stage-panel studio__stage-panel--delivery" aria-label={STAGE_ARIA[4]} data-stage="4">
          <StageHead no="⑤" title="交付预检" desc="精确版本、权利与资格都列在这里" />

          {/* §11.5.11.3 E：交付阶段先对精确版本逐项预检，再由用户单独授权提交（U4）。
              提交只授权受控投稿，不等于 Admin 审核通过、G0—G5 签发或公开发布。 */}
          <div className="studio__block">
            <div className="studio__block-head">
              <h3>本次交付对象</h3>
              <StateTag state={versionConfirmed && savedWork ? "CONFIRMED" : "WAITING_USER"} />
            </div>
            <dl className="studio__facts">
              <div><dt>作品编号</dt><dd>{savedWork?.workId || <span className="is-unknown">尚无精确对象</span>}</dd></div>
              <div><dt>精确修订</dt><dd>{savedWork?.revisionId || <span className="is-unknown">尚未在创作阶段确认</span>}</dd></div>
              <div><dt>项目</dt><dd>{projectId || <span className="is-unknown">未绑定</span>}</dd></div>
              <div><dt>导演来源</dt><dd>{adoptedPlanId || <span className="is-unknown">未采纳</span>}</dd></div>
              <div><dt>作品标题</dt><dd>{workTitle.trim() || <span className="is-unknown">未填写</span>}</dd></div>
            </dl>
            {!savedWork && (
              <p className="studio__drawer-note">
                还没有保存过不可变修订。先在「创作」阶段确认结构并保存版本，才具备可提交的精确对象。
              </p>
            )}
            <p className="studio__drawer-note">
              提交被受理后，Admin 的独立审核、Owner 责任确认与 Operator 发布仍是各自独立的后续环节。
            </p>
          </div>

          <div className="studio__preflight" aria-label="交付预检清单">
            {deliveryPreflight.map((item) => (
              <div className="studio__preflight-row" key={item.label}>
                <div>
                  <strong>{item.label}</strong>
                  <small>{item.detail}</small>
                </div>
                <span className="studio__preflight-verdict">
                  <StateTag
                    state={item.verdict === "pass" ? "CONFIRMED" : item.verdict === "hold" ? "HOLD" : "NOT_CONNECTED"}
                    reason={item.verdict === "pass" ? "本页可核验且已满足" : undefined}
                  />
                </span>
              </div>
            ))}
          </div>
          <p className="studio__drawer-note">
            预检只断言本页可核验的事实。「未接入」项由服务端受控投稿链在提交时逐项核验，本页不代判、不显示为通过；
            「HOLD」项必须先补齐，前端不得解除。
          </p>

          {/* STC-06 Batch-08 / STD-D02：服务端预检投影（只读，逐层原因、恢复动作与责任边界；不签发 Gate）。 */}
          <div className="studio__preflight" aria-label="服务端交付预检投影">
            {serverPreflightError && <p className="studio__gap" role="alert">{serverPreflightError}</p>}
            {serverPreflight === null && !serverPreflightError && (
              <p className="studio__drawer-note">正在读取服务端预检投影…</p>
            )}
            {serverPreflight && (
              <>
                <p className="studio__drawer-note">
                  作品 {serverPreflight.work_id} · 精确修订 {serverPreflight.revision_id}（第 {serverPreflight.revision_no} 版 / 最新第 {serverPreflight.latest_revision_no} 版）。
                  {serverPreflight.note}
                </p>
                {serverPreflight.items.map((item) => (
                  <div className="studio__preflight-row" key={item.code}>
                    <div>
                      <strong>{item.label}</strong>
                      <small>{item.detail}</small>
                      <small>恢复动作：{item.recovery} · 责任：{item.responsible} · 层：{item.layer}</small>
                    </div>
                    <span className="studio__preflight-verdict">
                      <StateTag
                        state={item.state === "pass" ? "CONFIRMED" : item.state === "hold" || item.state === "missing" ? "HOLD" : "NOT_CONNECTED"}
                        reason={item.state === "missing" ? "缺少证据" : item.state === "unavailable" ? "服务不可用" : undefined}
                      />
                    </span>
                  </div>
                ))}
                <p className="studio__drawer-note">
                  服务端阻断项：{serverPreflight.blocking.length ? serverPreflight.blocking.join("、") : "无"}；未接入层：{serverPreflight.unverified.join("、") || "无"}。
                  预检通过不替代发布资格。
                </p>
              </>
            )}
          </div>

          <div className="studio__submit">
            <button
              className="studio__action studio__action--primary"
              disabled={
                deliveryBlocked > 0 || submitBusy || busy || generating || directing || !versionConfirmed
                || !serverPreflight || !serverPreflight.preflight_digest || !serverPreflight.submit_ready
                || !serverPreflight.is_latest || !savedWork
                || serverPreflight.work_id !== savedWork.workId || serverPreflight.revision_id !== savedWork.revisionId
              }
              onClick={() => void submitWork()}
            >
              {submitBusy ? "提交中…" : submitAuthorized ? "已授权提交" : "授权提交"}
            </button>
          </div>
          {serverPreflight && serverPreflight.blocking.length > 0 && (
            <p className="studio__drawer-note" role="status">
              服务端预检阻断（{serverPreflight.blocking.join("、")}）未解除前不可授权提交；请按上述逐项恢复动作补齐后重新读取预检。
            </p>
          )}
          {serverPreflight && serverPreflight.is_latest === false && (
            <p className="studio__drawer-note" role="status">
              当前已确认修订不是最新版（最新第 {serverPreflight.latest_revision_no} 版），须先回「创作」重新确认最新修订再提交。
            </p>
          )}
          {submissionReceipt && (
            <p className="studio__drawer-note" role="status">
              投稿快照回执：{submissionReceipt.snapshot_id} · 精确修订 {submissionReceipt.revision_id}（第 {submissionReceipt.revision_no ?? "?"} 版）
              · 冻结于 {submissionReceipt.created_at || "—"}
              {submissionReplayed ? "（幂等回放同一快照，未重复创建）" : ""}
              ；publication_eligible={String(submissionReceipt.publication_eligible)}
              {submissionReceipt.publication_eligible ? "" : "（当前未具备公开发布资格，须另行裁审与独立 Gate）"}。
            </p>
          )}
          {/* 02-05·02-06：投稿与编辑裁决只读投影（退修理由、被退修订与重提导航；不代判、不发布）。 */}
          <div className="studio__preflight" aria-label="投稿与编辑裁决只读投影">
            <p className="studio__drawer-note">
              投稿与编辑裁决（只读）：{submissionState?.note ?? "未加载时以下不视为已核验。"}
            </p>
            {submissionStateError && <p className="studio__gap" role="alert">{submissionStateError}</p>}
            {submissionState && (
              <>
                {submissionState.latest_submission ? (
                  <p className="studio__drawer-note">
                    最近投稿：修订 {submissionState.latest_submission.revision_id}（第 {submissionState.latest_submission.revision_no ?? "?"} 版）
                    · 快照 {submissionState.latest_submission.snapshot_id} · 冻结于 {submissionState.latest_submission.created_at || "—"}
                    · publication_eligible={String(submissionState.latest_submission.publication_eligible)}。
                  </p>
                ) : (
                  <p className="studio__drawer-note">尚无投稿快照。</p>
                )}
                {submissionState.editorial_decision ? (
                  <p className="studio__drawer-note">
                    最近编辑裁决：{submissionState.editorial_decision.decision}
                    · 修订 {submissionState.editorial_decision.revision_id}（第 {submissionState.editorial_decision.revision_no ?? "?"} 版）
                    · {submissionState.editorial_decision.decision_at || "—"}
                    {submissionState.editorial_decision.notes ? `；说明：${submissionState.editorial_decision.notes}` : ""}
                  </p>
                ) : (
                  <p className="studio__drawer-note">尚无编辑裁决记录；投稿受理不等于通过或发布。</p>
                )}
                {submissionState.returned_revision && (
                  <div className="studio__gap" role="alert">
                    退修：修订 {submissionState.returned_revision.revision_id}（第 {submissionState.returned_revision.revision_no ?? "?"} 版）被退回修改
                    {submissionState.returned_revision.notes ? `，理由：${submissionState.returned_revision.notes}` : ""}。
                    请回「创作」阶段在同一作品上补改并保存新修订 → 重新确认精确版本 → 重新读取预检 → 再次授权提交；被退修订与旧裁决保持不变。
                    <button
                      type="button"
                      className="studio__ghost-btn"
                      onClick={() => { setStagePinned(true); setStage(3); }}
                    >
                      前往创作阶段补改新修订
                    </button>
                  </div>
                )}
                {submissionState.published_revision_id && (
                  <p className="studio__drawer-note">
                    已发布指针当前指向修订 {submissionState.published_revision_id}（只读回显；本页不发布）。
                  </p>
                )}
              </>
            )}
          </div>
          {deliveryBlocked > 0 && (
            <p className="studio__drawer-note" role="status">
              还需补齐 {deliveryBlocked} 项预检才能授权提交：
              {deliveryPreflight.filter((i) => i.verdict === "hold").map((i) => i.label).join("、")}。
            </p>
          )}
          {submitMsg && (
            <div className="studio__submit-msg" style={{ color: submitErr ? "#b0413e" : "#2f6b4f", fontWeight: 600 }}>
              {submitMsg}
            </div>
          )}
          {submitErr && submitRecovery && (
            <div className="studio__rev-actions" role="group" aria-label="投稿失败后的恢复入口">
              {["production_run_required", "g4_dependency_required", "qualified_projection_required",
                "verified_original_required", "machine_signing_isolation_required",
                "knowledge_not_qualified", "rights_not_allowed"].includes(submitRecovery ?? "") && (
                <button
                  type="button"
                  className="studio__ghost-btn"
                  onClick={() => { setStagePinned(true); setStage(1); }}
                >
                  前往研究阶段完成正式生产
                </button>
              )}
              {["director_source_required", "plan_project_binding_required"].includes(submitRecovery ?? "") && (
                <button
                  type="button"
                  className="studio__ghost-btn"
                  onClick={() => { setStagePinned(true); setStage(3); }}
                >
                  前往创作阶段恢复已绑定方案的修订
                </button>
              )}
              {["preflight_stale", "preflight_not_ready", "preflight_unavailable", "preflight_digest_required"].includes(submitRecovery ?? "") && (
                <button
                  type="button"
                  className="studio__ghost-btn"
                  onClick={() => setPreflightNonce((n) => n + 1)}
                >
                  重新读取服务端预检
                </button>
              )}
              {["revision_not_latest", "revision_id_required"].includes(submitRecovery ?? "") && (
                <button
                  type="button"
                  className="studio__ghost-btn"
                  onClick={() => { setStagePinned(true); setStage(3); }}
                >
                  前往创作阶段重新确认修订
                </button>
              )}
              <button
                type="button"
                className="studio__ghost-btn"
                disabled={submitBusy || !versionConfirmed || deliveryBlocked > 0}
                onClick={() => void submitWork()}
              >
                {submitBusy ? "重试中…" : "重新核验并重试提交"}
              </button>
            </div>
          )}
          {/* C-04：Studio 只把用户带到「已发布作品」的入口，不直达某件作品、不绕过 Admin 治理与发布指针。 */}
          <div className="studio__submit-msg">
            <Link className="studio__quiet-btn" href="/watch">
              查看已发布作品 ↗
            </Link>
          </div>
        </section>
        )}
      </main>

      <div className="studio__stage-foot">
        <span className="studio__muted">研究底稿独立 · 每个阶段只显示该阶段的主任务</span>
        <div className="studio__foot-actions">
          <button type="button" className="studio__quiet-btn" onClick={()=>openDrawer("evidence")}>回查证据</button>
          <button type="button" className="studio__quiet-btn"
            onClick={()=>{notifyWorkfaceContextChange();host.openPanel();}}>向墨痕询问当前情境</button>
        </div>
      </div>

      {drawerOpen && (
        <>
          <div className="studio__drawer-scrim" onClick={()=>setDrawerOpen(false)} aria-hidden="true" />
          <aside
            id="studioMaterialDrawer"
            className="studio__material-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="studioDrawerTitle"
          >
            <header className="studio__material-drawer-head">
              <div>
                <small>PROJECT MATERIALS</small>
                <h2 id="studioDrawerTitle" ref={drawerTitleRef} tabIndex={-1}>项目资料与知识资产</h2>
              </div>
              <button type="button" className="studio__quiet-btn" aria-label="关闭项目资料抽屉"
                onClick={()=>setDrawerOpen(false)}>×</button>
            </header>
            <div className="studio__material-drawer-tabs" role="tablist" aria-label="项目资料类别">
              {DRAWER_TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={drawerTab === t.key}
                  className={`studio__drawer-tab${drawerTab === t.key ? " is-active" : ""}`}
                  onClick={()=>setDrawerTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="studio__material-drawer-body" role="tabpanel" tabIndex={0}>
              {drawerTab === "sources" && (
                categoryGroups.length === 0 ? (
                  <p className="studio__drawer-note">这次委托还没有可回查的来源资料。</p>
                ) : (
                  <>
                    {categoryGroups.map((group) => (
                      <div className="studio__research-block" key={group.label}>
                        <h3>{group.label}</h3>
                        <div className="studio__materials">{group.items.map(materialCard)}</div>
                      </div>
                    ))}
                    <p className="studio__drawer-note">
                      材料按类别列出，身份以徽标区分；未接入当前资格的条目只是研究线索，不是已签发的史实。
                    </p>
                  </>
                )
              )}

              {drawerTab === "evidence" && (
                <>
                  <h3>矛盾、未知与缺口</h3>
                  {gaps.length === 0 ? (
                    <p className="studio__drawer-note">墨痕还没有报出缺口；这不等于材料已经够用。</p>
                  ) : (
                    <ul className="studio__drawer-list">{gaps.map((g) => <li key={g}>还缺：{g}</li>)}</ul>
                  )}
                  <h3>待验证来源候选</h3>
                  {activeSourceChoices && activeSourceChoices.candidates.length > 0 ? (
                    <>
                      {activeSourceChoices.selectedId !== null && (
                        <p className="studio__drawer-note">本次委托已选定一条来源。其余候选保留供查看。</p>
                      )}
                      {activeSourceChoices.candidates.map((candidate) => (
                        <div className="studio__material" key={candidate.id}>
                          <div>{candidate.title} · {candidate.provider}</div>
                          {activeSourceChoices.selectedId === candidate.id ? (
                            <>
                              <p>已选择，待核验获取条件</p>
                              {(candidate.provider === "wikimedia-commons" || candidate.provider === "shanghai-library") && (
                                <button type="button" className="studio__link-btn"
                                  disabled={sourceAcquisition?.taskId === activeSourceChoices.taskId && sourceAcquisition.busy}
                                  onClick={() => void acquireSource(activeSourceChoices.taskId)}>核验并保存原件</button>
                              )}
                              {sourceAcquisition?.taskId === activeSourceChoices.taskId &&
                                <p role="status">{sourceAcquisition.message}</p>}
                            </>
                          ) : (
                            <button type="button" className="studio__link-btn"
                              disabled={activeSourceChoices.saving}
                              onClick={() => void selectSource(activeSourceChoices.taskId, candidate.id)}>
                              {activeSourceChoices.saving ? "正在保存选择…"
                                : activeSourceChoices.selectedId === null ? "选择来源候选" : "改选这条来源"}
                            </button>
                          )}
                        </div>
                      ))}
                      {activeSourceChoices.error && <p role="status">{activeSourceChoices.error}</p>}
                    </>
                  ) : (
                    <p className="studio__drawer-note">还没有待验证的来源候选。</p>
                  )}
                </>
              )}

              {drawerTab === "assets" && (
                <>
                  <h3>13 类知识资产</h3>
                  <p className="studio__drawer-note">
                    资产身份与版本按 studio.asset_heads / asset_revisions 真源只读投影；权利与资格由真源 decision 给出，
                    本页不重算、不据空结果放行用途，也不以研究材料冒充实物资产。
                  </p>
                  {!projectId && (
                    <p className="studio__drawer-note">请先建立研究底稿，再登记原件与浏览资产。</p>
                  )}
                  {projectId && (
                    <>
                      <div className="studio__asset-toolbar">
                        <input aria-label="检索资产" value={assetQuery}
                          onChange={e=>setAssetQuery(e.target.value)} placeholder="按标题或标识检索" />
                        <select aria-label="按资产类别筛选" value={assetKind} onChange={e=>setAssetKind(e.target.value)}>
                          <option value="">全部 13 类</option>
                          {assetKinds.map(k=><option key={k} value={k}>{k}</option>)}
                        </select>
                        <button type="button" className="studio__quiet-btn"
                          disabled={assetBrowse.loading}
                          onClick={()=>{setAssetDetail(null);void loadAssetBrowse(projectId,{q:assetQuery,kind:assetKind});}}>
                          {assetBrowse.loading ? "读取中…" : "检索资产"}
                        </button>
                      </div>
                      {assetBrowse.error && <p role="alert" className="studio__drawer-note">{assetBrowse.error}</p>}
                      {!assetBrowse.error && !assetBrowse.loading &&
                        assetBrowse.projectId === projectId && assetBrowse.assets.length === 0 && (
                        <p className="studio__drawer-note">当前底稿暂无可投影的资产。这不代表其他底稿或全库没有资产。</p>
                      )}
                      {assetBrowse.projectId === projectId && assetBrowse.assets.map(asset => (
                        <div className="studio__material" key={asset.revision_id}>
                          <details>
                            <summary className="studio__material-summary">
                              <span className="studio__material-badge">{asset.asset_kind}</span>
                              <span className="studio__material-snippet">
                                {typeof asset.payload?.title === "string" ? asset.payload.title
                                  : typeof asset.payload?.file_name === "string" ? asset.payload.file_name : asset.asset_id}
                              </span>
                              <span className="studio__material-source">
                                {asset.epistemic_class ?? "—"} · rev {asset.revision_no ?? "?"}
                              </span>
                            </summary>
                            <button type="button" className="studio__link-btn" disabled={assetDetail?.asset.revision_id === asset.revision_id}
                              onClick={()=>void openAssetDetail(asset)}>查看引用与九动作决策</button>
                            {assetDetail?.asset.revision_id === asset.revision_id && (
                              <div className="studio__asset-detail">
                                {assetDetail.error && <p role="alert" className="studio__drawer-note">{assetDetail.error}</p>}
                                {assetDetail.references && (() => {
                                  const refs = assetDetail.references;
                                  const entries = projectRightsDecisions(refs.decision as Record<string, unknown> | null);
                                  const sourceReport = refs.source as {resolved?:number;blocked?:number;total?:number}|undefined;
                                  const dependencyReport = refs.dependency as {resolved?:number;blocked?:number;total?:number}|undefined;
                                  return (
                                    <>
                                      <p className="studio__drawer-note">
                                        修订 {assetDetail.asset.revision_id} · 内容状态 {assetDetail.asset.content_state ?? "—"} ·
                                        访问状态 {assetDetail.asset.access_state ?? "—"}
                                      </p>
                                      <p className="studio__drawer-note">
                                        来源引用 {sourceReport?.resolved ?? 0}/{sourceReport?.total ?? 0} 可解析
                                        （阻断 {sourceReport?.blocked ?? 0}）· 依赖引用 {dependencyReport?.resolved ?? 0}/
                                        {dependencyReport?.total ?? 0} 可解析（阻断 {dependencyReport?.blocked ?? 0}）
                                      </p>
                                      <h4>九动作消费决策（真源 fail-closed）</h4>
                                      {entries.length === 0 ? (
                                        <p className="studio__drawer-note">真源未返回决策；一律按不可消费处理，不推断放行。</p>
                                      ) : (
                                        <ul className="studio__drawer-list">
                                          {entries.map(entry => (
                                            <li key={entry.action}>{entry.action}：{entry.disposition}
                                              {entry.right ? `（权利 ${entry.right}）` : ""}
                                              {entry.blockers.length ? ` · ${entry.blockers.join(",")}` : ""}
                                            </li>
                                          ))}
                                        </ul>
                                      )}
                                    </>
                                  );
                                })()}
                                <button type="button" className="studio__link-btn"
                                  disabled={assetHistory?.assetId===asset.asset_id&&assetHistory.loading}
                                  onClick={()=>void reloadAssetHistory(projectId,asset.asset_id,asset.revision_id)}>
                                  {assetHistory?.assetId===asset.asset_id&&assetHistory.loading?"正在读取版本历史…":"版本历史与使用记录"}
                                </button>
                                {assetHistory?.assetId===asset.asset_id && (
                                  <div className="studio__asset-detail">
                                    {assetHistory.historyError && <p role="alert" className="studio__drawer-note">{assetHistory.historyError}</p>}
                                    {!assetHistory.historyError && assetHistory.revisions && assetHistory.revisions.length===0 && (
                                      <p className="studio__drawer-note">真源返回空版本历史（这不等于资产不存在）。</p>
                                    )}
                                    {assetHistory.revisions && assetHistory.revisions.length>0 && (
                                      <>
                                        <h4>版本历史（旧修订不可变）</h4>
                                        <ul className="studio__drawer-list">
                                          {assetHistory.revisions.map(rev=>(
                                            <li key={rev.revision_id}>
                                              rev {rev.revision_no ?? "?"} · {rev.revision_id} · {rev.content_state ?? "—"} · {rev.access_state ?? "—"}
                                              {rev.created_at ? ` · ${rev.created_at}` : ""}
                                              <button type="button" className="studio__link-btn"
                                                disabled={assetHistory.selectedLoading&&assetHistory.selectedRevisionId===rev.revision_id}
                                                onClick={()=>void selectAssetHistoryRevision(projectId,asset.asset_id,rev.revision_id)}>
                                                查看该修订使用记录
                                              </button>
                                            </li>
                                          ))}
                                        </ul>
                                        {assetHistory.selectedRevisionId && (
                                          <div>
                                            <p className="studio__drawer-note">
                                              已选旧修订 {assetHistory.selectedRevisionId}：只展示该修订的实际使用事件，不返回新版来源或私有详情；版本来源引用以「查看引用与九动作决策」的精确 revision 为准。
                                            </p>
                                            {assetHistory.selectedError && <p role="alert" className="studio__drawer-note">{assetHistory.selectedError}</p>}
                                            {assetHistory.selectedLoading && <p role="status" className="studio__drawer-note">正在读取该修订使用记录…</p>}
                                            {!assetHistory.selectedLoading && !assetHistory.selectedError && assetHistory.selectedEvents && assetHistory.selectedEvents.length===0 && (
                                              <p className="studio__drawer-note">该修订暂无实际使用事件（空记录不等于可使用许可）。</p>
                                            )}
                                            {assetHistory.selectedEvents && assetHistory.selectedEvents.length>0 && (
                                              <ul className="studio__drawer-list">
                                                {assetHistory.selectedEvents.map(evt=>(
                                                  <li key={evt.use_event_id}>
                                                    {evt.created_at} · {evt.consumer} · {evt.requested_action} · 用途 {evt.purpose}
                                                    {evt.rights_decision_ref ? ` · 决策 ${evt.rights_decision_ref}` : " · 无决策引用"}
                                                  </li>
                                                ))}
                                              </ul>
                                            )}
                                          </div>
                                        )}
                                      </>
                                    )}
                                    {assetHistory.eventsError && <p role="alert" className="studio__drawer-note">{assetHistory.eventsError}</p>}
                                    {!assetHistory.eventsError && assetHistory.events && assetHistory.events.length===0 && (
                                      <p className="studio__drawer-note">当前修订暂无实际使用记录（空记录不等于可使用许可）。</p>
                                    )}
                                    {assetHistory.events && assetHistory.events.length>0 && (
                                      <>
                                        <h4>当前修订实际使用记录</h4>
                                        <ul className="studio__drawer-list">
                                          {assetHistory.events.map(evt=>(
                                            <li key={evt.use_event_id}>
                                              {evt.created_at} · {evt.consumer} · {evt.requested_action} · 用途 {evt.purpose}
                                              {evt.rights_decision_ref ? ` · 决策 ${evt.rights_decision_ref}` : " · 无决策引用"}
                                            </li>
                                          ))}
                                        </ul>
                                      </>
                                    )}
                                  </div>
                                )}
                                {(asset.asset_kind==="reading_note"||asset.asset_kind==="evidence_note"||
                                  asset.asset_kind==="research_collection") && (
                                  <button type="button" className="studio__link-btn"
                                    onClick={()=>{
                                      if(asset.asset_kind==="research_collection"){
                                        setCollectionAssetId(asset.asset_id);
                                        setCollectionExpectedRevisionId(asset.revision_id);
                                        setCollectionTitle(typeof asset.payload?.title==="string"?asset.payload.title:"");
                                        setCollectionSummary(typeof asset.payload?.summary==="string"?asset.payload.summary:"");
                                      }else{
                                        setObservationKind(asset.asset_kind as ObservationKind);
                                        setObservationAssetId(asset.asset_id);
                                        setObservationExpectedRevisionId(asset.revision_id);
                                        setObservationTitle(typeof asset.payload?.title==="string"?asset.payload.title:"");
                                        setObservationBody(typeof asset.payload?.body==="string"?asset.payload.body:"");
                                      }
                                    }}>以此修订继续编辑（CAS 新版本）</button>
                                )}
                                {(asset.asset_kind==="reading_note"||asset.asset_kind==="research_collection") && (
                                  <div className="studio__personal-handoff">
                                    <button type="button" className="studio__link-btn"
                                      disabled={personalHandoff?.revisionId===asset.revision_id&&personalHandoff.busy!==null}
                                      onClick={()=>void connectPersonal(asset,"REFERENCE")}>
                                      {personalHandoff?.revisionId===asset.revision_id&&personalHandoff.busy==="REFERENCE"
                                        ?"正在引用…":"引用到个人空间（Reference）"}
                                    </button>
                                    <button type="button" className="studio__link-btn"
                                      disabled={personalHandoff?.revisionId===asset.revision_id&&personalHandoff.busy!==null}
                                      onClick={()=>void connectPersonal(asset,"COPY")}>
                                      {personalHandoff?.revisionId===asset.revision_id&&personalHandoff.busy==="COPY"
                                        ?"正在复制…":"显式复制为个人副本（Copy）"}
                                    </button>
                                    <p className="studio__drawer-note">
                                      默认只引用该精确修订，不复制正文；复制是独立个人副本且需源权利显式允许 retain，
                                      不转移项目资产；删除个人副本不影响本处源对象。
                                    </p>
                                    {personalHandoff?.revisionId===asset.revision_id&&personalHandoff.notice&&
                                      <p role="status" className="studio__drawer-note">{personalHandoff.notice}</p>}
                                    {personalHandoff?.revisionId===asset.revision_id&&personalHandoff.error&&
                                      <p role="alert" className="studio__drawer-note">{personalHandoff.error}</p>}
                                  </div>
                                )}
                              </div>
                            )}
                          </details>
                        </div>
                      ))}
                      {assetBrowse.projectId === projectId && assetBrowse.nextCursor && (
                        <button type="button" className="studio__quiet-btn" disabled={assetBrowse.loading}
                          onClick={()=>void loadAssetBrowse(projectId,
                            {q:assetQuery,kind:assetKind,cursor:assetBrowse.nextCursor!,append:true})}>
                          加载更多资产
                        </button>
                      )}
                    </>
                  )}

                  <h3>受控上传私有原件（WP-G1-05）</h3>
                  <p className="studio__drawer-note">
                    字节经服务端校验后私有保存；上传成功仅表示原件已入账，权利声明（rights_declared）不是许可核验，也不等于 G0 通过。
                    来源不明、哈希不符或体积超限会在服务端失败关闭。
                  </p>
                  {!projectId && <p className="studio__drawer-note">请先建立研究底稿，再登记原件。</p>}
                  {projectId && (
                    <div className="studio__asset-toolbar">
                      <label className="studio__drawer-note">
                        <input type="checkbox" checked={rightsDeclared} onChange={e=>setRightsDeclared(e.target.checked)} />
                        我声明对该材料持有本项目内的处理权利（仅用户声明，非许可核验）
                      </label>
                      <input ref={uploadFileRef} type="file" aria-label="选择私有原件文件"
                        accept="application/pdf,text/plain,image/png,image/jpeg,image/webp,application/octet-stream"
                        disabled={!rightsDeclared || uploadBusy}
                        onChange={e=>{const file=e.target.files?.[0];if(file)void submitManualUpload(file,projectId);}} />
                      {uploadBusy && <p role="status" className="studio__drawer-note">正在校验并私有保存原件…</p>}
                      {uploadError && <p role="alert" className="studio__drawer-note">{uploadError}</p>}
                      {uploadReceipt && (
                        <ul className="studio__drawer-list">
                          <li>原件 ID：{uploadReceipt.original_id}</li>
                          <li>修订 ID：{uploadReceipt.revision_id}</li>
                          <li>SHA-256：{uploadReceipt.sha256}</li>
                          <li>字节数：{uploadReceipt.byte_size}</li>
                          <li>权利状态：{uploadReceipt.rights_status}（声明未核验，不构成 G0）</li>
                        </ul>
                      )}
                    </div>
                  )}
                  {projectId && (
                    <>
                      <h3>来源登记、定位与权利回执（WP-G1-05）</h3>
                      <p className="studio__drawer-note">
                        只读投影既有来源登记真源：来源身份/版本/定位、九动作有效权利（只有显式 allowed 才可消费）与登记回执。
                        未绑定（UNBOUND）不得当作可用证据；上传字节成功不等于正式来源登记，也不构成 G0。
                      </p>
                      {sourceReadError && <p role="alert" className="studio__drawer-note">{sourceReadError}</p>}
                      {!sourceReadError && privateSources.length===0 && (
                        <p className="studio__drawer-note">当前项目暂无可回查的私有原件登记。这不代表其他项目没有原件。</p>
                      )}
                      {privateSources.map(item=>(
                        <div className="studio__material" key={item.original_id}>
                          <details>
                            <summary className="studio__material-summary">
                              <span className="studio__material-badge">{item.registration_state}</span>
                              <span className="studio__material-snippet">{item.file_name}</span>
                              <span className="studio__material-source">{item.content_type} · {item.sha256.slice(0,12)}…</span>
                            </summary>
                            <div className="studio__material-detail">
                              {item.registration_state==="BOUND" ? (
                                <>
                                  <p className="studio__drawer-note">
                                    来源身份：{item.source?.title||"（真源未返回标题）"} · {item.source?.provider||"—"} ·
                                    {item.source?.source_type||"—"}/{item.source?.carrier_type||"—"}
                                  </p>
                                  <p className="studio__drawer-note">
                                    来源版本：{item.source_version_id} · 来源状态 {item.source?.provenance_status||"—"} ·
                                    内容可得性 {item.source?.content_availability||"—"}
                                  </p>
                                  <p className="studio__drawer-note">
                                    定位：{item.locator&&item.locator.length>0
                                      ?item.locator.map(f=>`${f.key}=${String(f.value)}`).join(" · ")
                                      :"真源未记录可读定位（不推断）"}
                                  </p>
                                  {item.registration_receipt && (
                                    <p className="studio__drawer-note">
                                      登记回执：{item.registration_receipt.schema} · 资产修订 {item.registration_receipt.asset_revision_id} ·
                                      {item.registration_receipt.byte_size} 字节 · 绑定一致 {String(item.registration_receipt.matches_original)}
                                    </p>
                                  )}
                                  {item.rights && (
                                    <ul className="studio__drawer-list" aria-label={`来源九动作权利 ${item.original_id}`}>
                                      {item.rights.actions.map(act=>(
                                        <li key={act.action}>
                                          {act.action}：{act.disposition}{act.allowed?"":"（不可消费）"}
                                          {act.evidence_recorded?" · 有单次决定记录":""}
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                  {item.rights && <p className="studio__drawer-note">{item.rights.note}</p>}
                                </>
                              ) : (
                                <p className="studio__drawer-note" role="status">
                                  尚未完成正式来源登记（UNBOUND）。下一步：{item.next_action ?? "COMPLETE_SOURCE_REGISTRATION_WITH_IDENTITY_VERSION_LOCATOR_AND_RIGHTS"}；
                                  未绑定不得签发可用证据，不越 G0。
                                </p>
                              )}
                              {item.registration_state==="BOUND" && (
                                <>
                                  <button type="button" className="studio__link-btn"
                                    disabled={originalPreview?.originalId===item.original_id&&originalPreview.busy}
                                    onClick={()=>void loadOriginalPreview(item.original_id)}>
                                    {originalPreview?.originalId===item.original_id&&originalPreview.busy
                                      ?"正在读取定位预览…":"原件读取与定位预览（只读）"}
                                  </button>
                                  {originalPreview?.originalId===item.original_id && (
                                    <div className="studio__asset-detail">
                                      {originalPreview.error && <p role="alert" className="studio__drawer-note">{originalPreview.error}</p>}
                                      {originalPreview.data && (
                                        <>
                                          <p className="studio__drawer-note">
                                            读取定位：{originalPreview.data.locator.length>0
                                              ?originalPreview.data.locator.map(f=>`${f.key}=${String(f.value)}`).join(" · ")
                                              :"真源未记录可读定位"}
                                          </p>
                                          <p className="studio__drawer-note">
                                            精确修订：{originalPreview.data.registration_receipt?.asset_revision_id ?? "—"} ·
                                            {originalPreview.data.access_view_allowed?" access_view 显式允许":" access_view 未显式允许（不返回字节）"} ·
                                            {originalPreview.data.inline_preview_supported?" 支持内联预览":" 该类型不支持内联预览"} ·
                                            {originalPreview.data.read_unit_written?" ReadUnit 已写":" ReadUnit 未写（只读草稿）"}
                                          </p>
                                          {originalPreview.data.bytes_preview_allowed ? (
                                            <button type="button" className="studio__link-btn"
                                              disabled={originalPreview.busyBytes}
                                              onClick={()=>void loadOriginalPreviewBytes(item.original_id,item.content_type)}>
                                              {originalPreview.busyBytes?"正在读取预览字节…":"查看原件内联预览"}
                                            </button>
                                          ) : (
                                            <p className="studio__drawer-note">
                                              未提供原件字节预览（{originalPreview.data.bytes_preview_reason ?? "SOURCE_PREVIEW_NOT_ALLOWED"}）；
                                              元数据与定位仍可读，不落库 ReadUnit。
                                            </p>
                                          )}
                                          {originalPreview.inlineText !== null && (
                                            <pre className="studio__drawer-note" aria-label="原件文本预览">{originalPreview.inlineText}</pre>
                                          )}
                                          {originalPreview.inlineUrl && (
                                            /* eslint-disable-next-line @next/next/no-img-element */
                                            <img alt="原件内联预览" src={originalPreview.inlineUrl} style={{maxWidth:"100%"}} />
                                          )}
                                        </>
                                      )}
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </details>
                        </div>
                      ))}
                    </>
                  )}
                  {projectId && (
                    <>
                      <h3>观察与笔记编辑（WP-G1-07）</h3>
                      <p className="studio__drawer-note">
                        观察/证据笔记属 observation 类资产，必须绑定已核验登记的 BOUND 原件与来源版本；
                        保存形成新不可变修订，不覆盖旧版，不据笔记直接生成事实或资格。
                      </p>
                      <div className="studio__asset-toolbar">
                        <select aria-label="观察资产类别" value={observationKind}
                          onChange={e=>{setObservationKind(e.target.value as ObservationKind);setObservationAssetId("");setObservationExpectedRevisionId(null);}}>
                          {OBSERVATION_KINDS.map(k=><option key={k} value={k}>{k}</option>)}
                        </select>
                        <select aria-label="绑定来源原件" value={observationOriginalId}
                          onChange={e=>setObservationOriginalId(e.target.value)}>
                          <option value="">自动使用首个 BOUND 原件</option>
                          {boundOriginals.map(item=><option key={item.original_id} value={item.original_id}>
                            {item.file_name||item.original_id}
                          </option>)}
                        </select>
                        <input aria-label="观察标题" value={observationTitle}
                          onChange={e=>setObservationTitle(e.target.value)} placeholder="观察标题" />
                        <textarea aria-label="观察正文" value={observationBody}
                          onChange={e=>setObservationBody(e.target.value)} placeholder="记录所见原文与定位，不写事实裁决" rows={3} />
                        <button type="button" className="studio__quiet-btn" disabled={observationBusy}
                          onClick={()=>void submitObservationEdit(projectId)}>
                          {observationBusy?"保存中…":observationExpectedRevisionId?"保存观察新修订":"保存观察"}
                        </button>
                        {observationAssetId && (
                          <button type="button" className="studio__link-btn"
                            onClick={()=>{setObservationAssetId("");setObservationExpectedRevisionId(null);setObservationTitle("");setObservationBody("");}}>
                            改为新建观察
                          </button>
                        )}
                      </div>
                      {observationError && <p role="alert" className="studio__drawer-note">{observationError}</p>}
                      {observationReceipt && (
                        <ul className="studio__drawer-list">
                          <li>观察资产：{observationReceipt.asset_id}</li>
                          <li>修订：{observationReceipt.revision_id}（rev {observationReceipt.revision_no ?? "?"}）</li>
                          <li>内容哈希：{observationReceipt.content_hash ?? "—"}</li>
                          {observationReceipt.supplement && <li>{observationReceipt.supplement}</li>}
                        </ul>
                      )}
                      <h3>主动归档研究成果（WP-G1-07）</h3>
                      <p className="studio__drawer-note">
                        明确触发后保存为既有 research_collection 资产修订，绑定当前 Task 快照与已核验来源/依赖引用；
                        旧成果不覆盖，归档不等于 G5 或可发布资格。
                      </p>
                      <div className="studio__asset-toolbar">
                        <input aria-label="成果归档标题" value={collectionTitle}
                          onChange={e=>setCollectionTitle(e.target.value)} placeholder="成果标题" />
                        <textarea aria-label="成果归档摘要" value={collectionSummary}
                          onChange={e=>setCollectionSummary(e.target.value)} placeholder="研究对象与可核验来源范围摘要" rows={3} />
                        <button type="button" className="studio__quiet-btn" disabled={collectionBusy}
                          onClick={()=>void submitResearchCollection(projectId)}>
                          {collectionBusy?"归档中…":collectionExpectedRevisionId?"保存成果新修订":"归档本次研究成果"}
                        </button>
                        {collectionAssetId && (
                          <button type="button" className="studio__link-btn"
                            onClick={()=>{setCollectionAssetId("");setCollectionExpectedRevisionId(null);setCollectionTitle("");setCollectionSummary("");}}>
                            改为新建成果
                          </button>
                        )}
                      </div>
                      {collectionError && <p role="alert" className="studio__drawer-note">{collectionError}</p>}
                      {collectionReceipt && (
                        <ul className="studio__drawer-list">
                          <li>成果资产：{collectionReceipt.asset_id}</li>
                          <li>修订：{collectionReceipt.revision_id}（rev {collectionReceipt.revision_no ?? "?"}）</li>
                          <li>内容哈希：{collectionReceipt.content_hash ?? "—"}</li>
                          {collectionReceipt.supplement && <li>{collectionReceipt.supplement}</li>}
                        </ul>
                      )}
                    </>
                  )}
                  <p className="studio__drawer-note">
                    本轮研究实际产生的材料见「来源资料」；导演方案见「导演方案」；作品修订见「创作」与「交付」阶段。
                  </p>
                </>
              )}

              {drawerTab === "plans" && (
                <>
                  <h3>导演方案</h3>
                  {plans ? (
                    <ul className="studio__drawer-list">
                      <li>方案编号：{plans.planId}</li>
                      <li>方案 A：{plans.planA.angle}</li>
                      <li>方案 B：{plans.planB.angle}</li>
                      <li>当前采纳：{adoptedPlanId ? `${selectedPlan ?? "?"} · ${adoptedPlanId}` : "尚未采纳"}</li>
                    </ul>
                  ) : (
                    <p className="studio__drawer-note">还没有生成导演方案。研究材料足够后在「认识」阶段生成 A/B 方案。</p>
                  )}
                  <p className="studio__drawer-note">
                    方案必须绑定同一 Project、Delegation、Root 任务与研究快照；未选方案保留，不因采纳而删除。
                  </p>
                </>
              )}
            </div>
          </aside>
        </>
      )}
    </div>
  );
}

