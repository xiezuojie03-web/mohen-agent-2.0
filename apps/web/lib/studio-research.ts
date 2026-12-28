// apps/web/lib/studio-research.ts — Studio 受托研究任务（E1-2）数据访问与编排
//
// 研究意图先绑定项目与不可变 research_brief，再进入工具路由；runResearch 不产生事实。
import { queryRows, queryValue, run } from "@mohen/data-access";
import { runResearch, resolveTopic, type TopicKey, type ResearchStructuredGap } from "./mohen-agent/research";
import { triggerProduction, getProductionBlocker } from "./studio-production";
import type { ProductionOriginal, ProductionEndStage } from "./studio-production";
import { understand, type AgentDecision, type Material, type Understanding } from "@mohen/agent-runtime";
import { readJsonColumn } from "./db-json";
import { createHash, randomUUID } from "node:crypto";
import { studioAssetStore } from "./studio-assets";
import { canonicalActorId, ownedResearchTaskPredicate } from "./studio-object-authorization";
import {ResearchPrerequisiteHold} from './mohen-agent/research-prerequisites';
import {
  normalizeResearchBrief,
  stableStringify,
  STUDIO_RESEARCH_BRIEF_SCHEMA,
  type NormalizedResearchBrief,
} from "./studio-research-brief";
import {
  SATISFIABLE_GAP_KINDS,
  buildGapCandidates,
  gapCloseEvidenceForRoute,
  gapReadBackEvidence,
  knowledgeRouteGapText,
  readResearchGapProjection,
  reconcileResearchGapProjection,
  type DecisionGapInput,
  type GapCandidateInput,
  type ResearchGapEvidenceRef,
  type ResearchGapHistoryEntry,
  type ResearchGapProjection,
} from "./mohen-agent/research-gaps";
import {
  createBudget,
  useTool,
  writeReceipt,
  getTool,
  BudgetHoldError,
  ToolExecutionUncertainError,
  ToolReceiptPersistenceError,
  type BudgetState,
  type Ledger,
} from "./studio/tool-ledger";

async function addEvent(taskId: string, stage: string, event: string, payload: unknown) {
  await run(
    "insert into public.research_events (task_id, stage, event, payload) values (:'id', :'stage', :'event', :'payload'::jsonb)",
    { id: taskId, stage, event, payload: JSON.stringify(payload ?? {}) }
  );
}

const RESEARCH_UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const isResearchUuid = (value: unknown): value is string =>
  typeof value === "string" && RESEARCH_UUID.test(value);

export interface U0Receipt {
  schema: "mohen.studio-u0-confirmation.v1";
  receipt_id: string;
  task_id: string;
  project_id: string;
  owner_user_id: string;
  actor_user_id: string;
  brief_asset_id: string;
  brief_asset_revision_id: string;
  brief_asset_revision_no: number;
  request_id: string;
  idempotency_key: string;
  request_hash: string;
  brief_schema: string;
  confirmed_at: string;
}

export interface CreatedTask {
  taskId: string;
  status: "done" | "hold";
  decision: AgentDecision | null;
  degraded: boolean;
  holdReason?: "budget" | string;
  missingRequirements?: string[];
  researchLeads: Material[];
  replayed?: boolean;
  materialRead?: {state:string;reason?:string};
  briefAssetRef?: {asset_id:string;revision_id:string;revision_no:number};
  knowledgeRoute?: import("./mohen-agent/knowledge-routing.mjs").StudioKnowledgeRouting;
  /** 服务端已持久化的 U0 确认回执；前端 U0 确认只由该回执派生。 */
  u0Receipt?: U0Receipt;
  /** 结构化研究缺口投影（STD-R14）；不含新表，随 Task checkpoint 持久化。 */
  gapProjection?: ResearchGapProjection;
}

type StudioBriefBinding = {
  projectId: string;
  projectScope: Record<string,unknown>;
  sessionToken: string;
  idempotencyKey: string;
};

function studioOf(checkpoint: Record<string, unknown>): Record<string, unknown> {
  const studio = checkpoint.studio;
  return studio && typeof studio === "object" && !Array.isArray(studio)
    ? (studio as Record<string, unknown>)
    : {};
}

function u0ReceiptOf(studio: Record<string, unknown>): U0Receipt | undefined {
  const raw = studio.u0_receipt;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const value = raw as Record<string, unknown>;
  if (
    value.schema !== "mohen.studio-u0-confirmation.v1" ||
    typeof value.task_id !== "string" ||
    typeof value.brief_asset_revision_id !== "string" ||
    typeof value.request_hash !== "string"
  )
    return undefined;
  return value as unknown as U0Receipt;
}

/** U0 回执确认的任务/版本仍在等待启动时，同键重放可继续；其他 HOLD 是终态，不重启研究。 */
const U0_AWAITING_HOLD_REASONS = ["u0_confirmation_pending", "u0_receipt_persistence_failed", "research_start_pending"];
function isAwaitingU0(studio: Record<string, unknown>, saved: Record<string, unknown>): boolean {
  const state = typeof studio.state === "string" ? studio.state : "";
  if (state === "BRIEF_PENDING") return true;
  if (state !== "BRIEF_SAVED" && state !== "U0_CONFIRMED") return false;
  return U0_AWAITING_HOLD_REASONS.includes(String(saved.holdReason ?? ""));
}

function projectGapState(
  previousRaw: unknown,
  input: GapCandidateInput & { evidence?: ResearchGapEvidenceRef[]; qualifiedRead?: boolean },
  meta: { at: string; actor: string }
): { projection: ResearchGapProjection; events: ResearchGapHistoryEntry[] } {
  const previous = readResearchGapProjection(previousRaw);
  const candidates = buildGapCandidates(input);
  const evidence = input.evidence ?? [];
  return reconcileResearchGapProjection(previous, candidates, {
    at: meta.at,
    actor: meta.actor,
    affectedRefs: input.affectedRefs,
    satisfied: input.qualifiedRead
      ? { kinds: SATISFIABLE_GAP_KINDS, evidence }
      : { kinds: [], evidence: [] },
    validRefs: input.qualifiedRead ? evidence.map((item) => item.ref) : undefined,
  });
}

/**
 * 结构化缺口输入（STD-R14）：有 typed 来源时保留类别/缺失条件/精确对象；
 * 旧的可选字段缺失时退回既有文本口径，保持兼容。
 */
function decisionGapInputs(
  structuredGaps: ResearchStructuredGap[] | undefined,
  decisionGaps: string[] | undefined,
  routeGapText: string | null,
  degraded: boolean
): Array<string | DecisionGapInput> {
  if (Array.isArray(structuredGaps)) {
    return structuredGaps
      .filter((item) => item.source !== "knowledge_route" && item.source !== "degraded_read")
      .filter((item) => item.statement !== routeGapText)
      .map((item) => ({
        statement: item.statement,
        source: item.source === "risk_guard" ? "risk_guard" as const
          : item.source === "discovery" ? "discovery" as const : "decision_review" as const,
        missing_condition: item.missing_condition,
        affected_refs: item.affected_refs,
      }));
  }
  return (decisionGaps ?? [])
    .filter((item) => item !== routeGapText)
    .filter((item) => !(degraded && item === "暂时查不到库里的材料"));
}

async function recordGapEvents(taskId: string, events: ResearchGapHistoryEntry[]): Promise<void> {
  for (const entry of events) {
    await addEvent(taskId, "research", `research_gap_${entry.event}`, entry);
  }
}

function buildBriefPayload(
  brief: NormalizedResearchBrief,
  context: { taskId: string; projectId: string; workId: string | null; projectScope: Record<string, unknown>; topic: TopicKey; requestHash: string; ownerUserId: string }
) {
  return {
    schema: STUDIO_RESEARCH_BRIEF_SCHEMA,
    question: brief.question.value,
    topic: context.topic,
    purpose: "research_and_creation",
    audience: brief.fields.audience.value,
    audience_state: brief.fields.audience.state === "user_specified" ? "specified" : "not_specified",
    project_scope: context.projectScope,
    work_id: context.workId,
    task_id: context.taskId,
    request_id: context.taskId,
    request_hash: context.requestHash,
    owner_user_id: context.ownerUserId,
    structured: brief.fields,
    brief_fields: {
      question: brief.question,
      topic: brief.topic,
      ...brief.fields,
    },
    constraints: brief.constraints,
    missing_fields: brief.missing_fields,
    missing_constraints: brief.missing_constraints,
  };
}

function deterministicUuid(seed:string):string {
  const chars=createHash('sha256').update(seed).digest('hex').slice(0,32).split('');
  chars[12]='5';
  chars[16]=((parseInt(chars[16],16)&3)|8).toString(16);
  const hex=chars.join('');
  return hex.slice(0,8)+'-'+hex.slice(8,12)+'-'+hex.slice(12,16)+'-'+hex.slice(16,20)+'-'+hex.slice(20);
}

function briefRef(studio:unknown):CreatedTask['briefAssetRef'] {
  if(!studio||typeof studio!=='object'||Array.isArray(studio))return undefined;
  const ref=(studio as Record<string,unknown>).brief_asset_ref;
  if(!ref||typeof ref!=='object'||Array.isArray(ref))return undefined;
  const v=ref as Record<string,unknown>;
  if(typeof v.asset_id!=='string'||typeof v.revision_id!=='string'||typeof v.revision_no!=='number')return undefined;
  return {asset_id:v.asset_id,revision_id:v.revision_id,revision_no:v.revision_no};
}

/** 证据账本键（U1 决定 / 历史 / 补证）：checkpoint 整份重写时不得静默丢失，
 *  否则旧决定连历史都读不回，也无法区分“快照变化后失效”与“从未有决定”。 */
const EVIDENCE_LEDGER_KEYS = ["u1Decision", "u1DecisionHistory", "supplements",
  "insightDirection", "insightDirectionHistory", "u2PlanDecision", "u2PlanDecisionHistory"] as const;
function evidenceLedgerOf(saved: Record<string, unknown> | undefined | null): Record<string, unknown> {
  const ledger: Record<string, unknown> = {};
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return ledger;
  for (const key of EVIDENCE_LEDGER_KEYS) if (saved[key] !== undefined) ledger[key] = saved[key];
  return ledger;
}
export function withEvidenceLedger<T extends Record<string, unknown>>(
  next: T, saved: Record<string, unknown> | undefined | null
): T {
  return { ...evidenceLedgerOf(saved), ...next } as T;
}

async function taskResult(taskId:string,status:string,saved:Record<string,unknown>,replayed=true,sessionToken?:string):Promise<CreatedTask> {
  const {currentTaskCheckpoint}=await import("./studio-task-material-read");
  const checkpoint=await currentTaskCheckpoint(saved,sessionToken);
  const normalized=status==='done'?'done':'hold';
  const studio=studioOf(saved);
  return {
    taskId,status:normalized,decision:normalized==='done'?(checkpoint.decision as AgentDecision??null):null,
    degraded:checkpoint.degraded===true,
    holdReason:typeof checkpoint.holdReason==='string'?checkpoint.holdReason:
      (status==='running'?'task_in_progress':undefined),
    missingRequirements:Array.isArray(checkpoint.missingRequirements)?checkpoint.missingRequirements.map(String):[],
    researchLeads:Array.isArray(checkpoint.researchLeads)?checkpoint.researchLeads as Material[]:[],
    replayed,knowledgeRoute:checkpoint.knowledgeRoute as CreatedTask['knowledgeRoute'],briefAssetRef:briefRef(saved.studio),
    materialRead:checkpoint.materialRead as CreatedTask["materialRead"],
    u0Receipt:u0ReceiptOf(studio),
    gapProjection:readResearchGapProjection(saved.gapProjection),
  };
}

async function holdResearchPrerequisites(
  taskId:string,prompt:string,topic:TopicKey,budget:BudgetState,error:ResearchPrerequisiteHold,
  studioContext:Record<string,unknown>={}, gapProjection?:ResearchGapProjection, carried?:Record<string,unknown>
):Promise<CreatedTask> {
  const checkpoint={...(carried??{}),prompt,topic,holdReason:'research_prerequisites',missingRequirements:error.missingRequirements,
    partial_result:error.partialResult,budgetSpent:budget.spent,reserved:budget.reserved,ceiling:budget.ceiling,
    holdAt:{toolId:error.settledUnderstanding?'retrieve-local':'llm-understand'},
    settledUnderstanding:error.settledUnderstanding,retry_requires_reconciliation:false,studio:studioContext,
    ...(gapProjection?{gapProjection}:{})};
  await run("update public.research_tasks set status = 'hold', checkpoint = :'cp'::jsonb, updated_at = now() where task_id = :'id'",
    {id:taskId,cp:JSON.stringify(checkpoint)});
  await writeReceipt({taskId,kind:'checkpoint',stage:'hold',status:'hold',payload:checkpoint});
  await addEvent(taskId,'research','prerequisites_hold',{missingRequirements:error.missingRequirements,budgetSpent:budget.spent,reserved:budget.reserved});
  return {taskId,status:'hold',decision:null,degraded:true,holdReason:'research_prerequisites',
    missingRequirements:error.missingRequirements,researchLeads:[],briefAssetRef:briefRef(studioContext),
    u0Receipt:u0ReceiptOf(studioContext), gapProjection};
}

/** External tool output/cost is uncertain; preserve reservation and never blindly replay. */
async function holdUncertainTool(
  taskId:string,prompt:string,topic:TopicKey,budget:BudgetState,
  error:ToolExecutionUncertainError|ToolReceiptPersistenceError,studioContext:Record<string,unknown>={},
  gapProjection?:ResearchGapProjection, carried?:Record<string,unknown>
):Promise<CreatedTask> {
  const holdReason=error instanceof ToolReceiptPersistenceError?'receipt_uncertain':'execution_uncertain';
  const checkpoint={...(carried??{}),prompt,topic,holdReason,budgetSpent:budget.spent,reserved:budget.reserved,ceiling:budget.ceiling,
    toolId:error.toolId,invocationId:error.invocationId,retry_requires_reconciliation:true,studio:studioContext,
    ...(gapProjection?{gapProjection}:{})};
  await run("update public.research_tasks set status='hold',checkpoint=:'cp'::jsonb,updated_at=now() where task_id=:'id'",
    {id:taskId,cp:JSON.stringify(checkpoint)});
  await writeReceipt({taskId,kind:'checkpoint',stage:'hold',status:'hold',payload:checkpoint});
  await addEvent(taskId,'D04',holdReason,{toolId:error.toolId,invocationId:error.invocationId,
    budgetSpent:budget.spent,reserved:budget.reserved});
  return {taskId,status:'hold',decision:null,degraded:false,holdReason,researchLeads:[],
    briefAssetRef:briefRef(studioContext), u0Receipt:u0ReceiptOf(studioContext), gapProjection};
}

/** ST-01: persist one immutable project-scoped structured brief before any research/provider call.
 * The request UUID is also the task ID, so an acknowledgement retry resolves the same task.
 * WP-G1-03 / STD-B06：U0 确认回执先持久化并绑定 Project/Task/Owner/Brief 资产+修订/请求与幂等键/Actor/时间，
 * 之后才写 research_started 并调用 runResearch；Brief 或 U0 回执失败保持 HOLD，绝不启动研究。
 */
export async function createResearchTask(
  prompt:string,topic:TopicKey,ownerUserId:string,workId?:string,budgetCeiling?:number,
  binding?:StudioBriefBinding, briefInput?:unknown
):Promise<CreatedTask> {
  if(!binding||typeof binding.sessionToken!=='string'||!binding.sessionToken||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(binding.projectId)||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(binding.idempotencyKey))
    throw new Error('STUDIO_PROJECT_REQUIRED');
  const taskId=binding.idempotencyKey;
  const normalized= briefInput!==undefined
    ? normalizeResearchBrief(briefInput,{resolvedTopic:topic})
    : normalizeResearchBrief({question:prompt,topic},{resolvedTopic:topic});
  if(!normalized.ok)
    throw new Error('STUDIO_BRIEF_INVALID:'+normalized.issues.map(issue=>`${issue.field}:${issue.code}`).join(','));
  const brief=normalized.brief;
  const question=brief.question.value;
  const requestHash=createHash('sha256').update(stableStringify({
    ownerUserId,projectId:binding.projectId,workId:workId??null,
    projectScope:binding.projectScope,brief,
  })).digest('hex');
  const briefAssetId=deterministicUuid('mohen.studio.research_brief.v1:'+taskId);
  const effectiveCeiling=brief.constraints.budget_ceiling.value??budgetCeiling;
  const budget=createBudget(effectiveCeiling);
  const initialStudio={
    schema:'mohen.studio-workflow-request.v1',request_id:taskId,request_hash:requestHash,
    project_id:binding.projectId,brief_asset_id:briefAssetId,brief_asset_ref:null,state:'BRIEF_PENDING',
  };
  const initialCheckpoint={prompt:question,topic,work_id:workId??null,holdReason:'brief_asset_pending',
    budgetSpent:budget.spent,reserved:budget.reserved,ceiling:budget.ceiling,studio:initialStudio};

  let priorStudio:Record<string,unknown>={};
  let existing=await queryRows(
    "select task_id::text as task_id,owner_user_id::text as owner_user_id,status,checkpoint from public.research_tasks where task_id=:'id'",
    {id:taskId});
  if(existing.length) {
    if(existing[0].owner_user_id!==ownerUserId)throw new Error('STUDIO_RESEARCH_TASK_NOT_FOUND');
    let saved:Record<string,unknown>;
    try{saved=readJsonColumn<Record<string,unknown>>(existing[0].checkpoint,{});}catch{throw new Error('STUDIO_RESEARCH_TASK_IDEMPOTENCY_CONFLICT');}
    const studio=studioOf(saved);
    if(studio.request_hash!==requestHash||studio.project_id!==binding.projectId)
      throw new Error('STUDIO_RESEARCH_TASK_IDEMPOTENCY_CONFLICT');
    const pending=existing[0].status==='hold'&&isAwaitingU0(studio,saved);
    if(!pending)return taskResult(taskId,String(existing[0].status),saved,true,binding.sessionToken);
    priorStudio=studio;
  } else {
    const inserted=await queryRows(
      "insert into public.research_tasks(task_id,work_id,topic,prompt,status,owner_user_id,checkpoint) " +
      "values(:'id',:'work',:'topic',:'prompt','hold',:'owner',:'cp'::jsonb) on conflict(task_id) do nothing returning task_id::text as task_id",
      {id:taskId,work:workId??null,topic,prompt:question,owner:ownerUserId,cp:JSON.stringify(initialCheckpoint)});
    if(inserted.length)await addEvent(taskId,'studio','task_created',{prompt:question,topic,project_id:binding.projectId,request_hash:requestHash,brief_schema:brief.schema});
    else {
      existing=await queryRows(
        "select task_id::text as task_id,owner_user_id::text as owner_user_id,status,checkpoint from public.research_tasks where task_id=:'id'",
        {id:taskId});
      if(!existing.length||existing[0].owner_user_id!==ownerUserId)throw new Error('STUDIO_RESEARCH_TASK_NOT_FOUND');
      const saved=readJsonColumn<Record<string,unknown>>(existing[0].checkpoint,{});
      const studio=studioOf(saved);
      if(studio.request_hash!==requestHash||studio.project_id!==binding.projectId)
        throw new Error('STUDIO_RESEARCH_TASK_IDEMPOTENCY_CONFLICT');
      if(!(existing[0].status==='hold'&&isAwaitingU0(studio,saved)))
        return taskResult(taskId,String(existing[0].status),saved,true,binding.sessionToken);
      priorStudio=studio;
    }
  }

  // Replaying the same request reuses both the task UUID and brief asset UUID/key.
  const briefPayload=buildBriefPayload(brief,{taskId,projectId:binding.projectId,workId:workId??null,
    projectScope:binding.projectScope,topic,requestHash,ownerUserId});
  const taskSnapshot={schema:'mohen.studio-task-snapshot.v1',task_id:taskId,owner_user_id:ownerUserId,
    project_id:binding.projectId,request_hash:requestHash,prompt:question,topic,work_id:workId??null,brief_schema:brief.schema};
  let briefRevision;
  try {
    briefRevision=await studioAssetStore().saveRevision({
      projectId:binding.projectId,assetId:briefAssetId,kind:'research_brief',expectedRevisionId:null,
      idempotencyKey:'st01:brief:'+taskId,payload:briefPayload,sourceRefs:[],dependencyRefs:[],
      originTaskId:taskId,originTaskSnapshot:taskSnapshot,
    },binding.sessionToken);
  } catch(error) {
    const failureCode=error instanceof Error&&/^STUDIO_[A-Z0-9_]+$/.test(error.message)?error.message:'ASSET_PERSISTENCE_UNAVAILABLE';
    const gap=projectGapState(undefined,{missingRequirements:['RESEARCH_BRIEF_ASSET_PERSISTENCE_FAILED'],affectedRefs:[`task:${taskId}`]},
      {at:new Date().toISOString(),actor:'studio_u0'});
    const failureCheckpoint={...initialCheckpoint,holdReason:'brief_asset_persistence_failed',
      failureCode,studio:{...initialStudio,brief_snapshot:brief},gapProjection:gap.projection};
    await run("update public.research_tasks set status='hold',checkpoint=:'cp'::jsonb,updated_at=now() where task_id=:'id' and status='hold'",
      {id:taskId,cp:JSON.stringify(failureCheckpoint)});
    await addEvent(taskId,'studio','brief_asset_persistence_hold',{failureCode});
    await recordGapEvents(taskId,gap.events);
    return {taskId,status:'hold',decision:null,degraded:false,holdReason:'brief_asset_persistence_failed',
      missingRequirements:['RESEARCH_BRIEF_ASSET_PERSISTENCE_FAILED'],researchLeads:[],gapProjection:gap.projection};
  }

  // 读回核对：持久化返回的 Brief 修订必须属于同一确定性资产且修订 ID/号合法；不一致不继续、不启动。
  const briefVerified=!!briefRevision&&typeof briefRevision.asset_id==='string'&&briefRevision.asset_id===briefAssetId&&
    typeof briefRevision.revision_id==='string'&&isResearchUuid(briefRevision.revision_id)&&
    typeof briefRevision.revision_no==='number'&&Number.isInteger(briefRevision.revision_no)&&briefRevision.revision_no>=1;
  if(!briefVerified){
    const gap=projectGapState(undefined,{missingRequirements:['RESEARCH_BRIEF_BINDING_UNVERIFIED'],affectedRefs:[`task:${taskId}`]},
      {at:new Date().toISOString(),actor:'studio_u0'});
    const failureCheckpoint={...initialCheckpoint,holdReason:'brief_binding_unverified',studio:{...initialStudio,brief_snapshot:briefRevision},gapProjection:gap.projection};
    await run("update public.research_tasks set status='hold',checkpoint=:'cp'::jsonb,updated_at=now() where task_id=:'id' and status='hold'",
      {id:taskId,cp:JSON.stringify(failureCheckpoint)});
    await addEvent(taskId,'studio','brief_binding_unverified',{task_id:taskId,project_id:binding.projectId});
    await recordGapEvents(taskId,gap.events);
    return {taskId,status:'hold',decision:null,degraded:false,holdReason:'brief_binding_unverified',
      missingRequirements:['RESEARCH_BRIEF_BINDING_UNVERIFIED'],researchLeads:[],gapProjection:gap.projection};
  }
  const savedBriefRef={asset_id:briefRevision.asset_id,revision_id:briefRevision.revision_id,revision_no:briefRevision.revision_no};
  const studioContext={
    ...initialStudio,state:'BRIEF_SAVED',brief_asset_ref:savedBriefRef,
    brief_schema:brief.schema,brief_snapshot:brief,brief_question:question,
    effective_constraints:{budget_ceiling:budget.ceiling,external_processing:brief.constraints.external_processing.value},
  };
  if(String(priorStudio.state??'BRIEF_PENDING')==='BRIEF_PENDING')
    await addEvent(taskId,'studio','brief_asset_saved',savedBriefRef);

  // STD-B06 U0：回执绑定 Project/Task/Owner/Brief 资产+修订/请求与幂等键/Actor/时间；先回执后启动。
  const priorReceipt=u0ReceiptOf(priorStudio);
  const receipt:U0Receipt=priorReceipt??{
    schema:'mohen.studio-u0-confirmation.v1',
    receipt_id:deterministicUuid('mohen.studio.u0_confirmation.v1:'+taskId),
    task_id:taskId,project_id:binding.projectId,owner_user_id:ownerUserId,actor_user_id:ownerUserId,
    brief_asset_id:briefRevision.asset_id,brief_asset_revision_id:briefRevision.revision_id,brief_asset_revision_no:briefRevision.revision_no,
    request_id:taskId,idempotency_key:taskId,request_hash:requestHash,brief_schema:brief.schema,
    confirmed_at:new Date().toISOString(),
  };
  const confirmedStudio={...studioContext,state:'U0_CONFIRMED',u0_receipt:receipt};
  const runningCheckpoint={...initialCheckpoint,holdReason:'research_running',studio:confirmedStudio};
  const u0FailureHold=async (error:unknown):Promise<CreatedTask>=>{
    const failureCode=error instanceof Error&&/^STUDIO_[A-Z0-9_]+$/.test(error.message)?error.message:'U0_RECEIPT_PERSISTENCE_UNAVAILABLE';
    const failedStudio={...studioContext,...(priorReceipt?{state:'U0_CONFIRMED',u0_receipt:priorReceipt}:{})};
    const gap=projectGapState(undefined,{missingRequirements:['U0_CONFIRMATION_RECEIPT_FAILED'],
      affectedRefs:[`task:${taskId}`,`brief:${briefRevision.asset_id}@${briefRevision.revision_id}`]},
      {at:new Date().toISOString(),actor:'studio_u0'});
    const failedCheckpoint={...initialCheckpoint,holdReason:'u0_receipt_persistence_failed',studio:failedStudio,gapProjection:gap.projection};
    try{
      await run("update public.research_tasks set status='hold',checkpoint=:'cp'::jsonb,updated_at=now() where task_id=:'id' and status='hold'",
        {id:taskId,cp:JSON.stringify(failedCheckpoint)});
      await addEvent(taskId,'U0','u0_confirmation_persistence_failed',{failureCode,task_id:taskId,request_hash:requestHash});
      await recordGapEvents(taskId,gap.events);
    }catch{ /* 保持 HOLD 结果；不写 research_started、不启动研究 */ }
    return {taskId,status:'hold',decision:null,degraded:false,holdReason:'u0_receipt_persistence_failed',
      missingRequirements:['U0_CONFIRMATION_RECEIPT_FAILED'],researchLeads:[],
      briefAssetRef:savedBriefRef,u0Receipt:priorReceipt,gapProjection:gap.projection};
  };
  if(!priorReceipt){
    try{
      await writeReceipt({taskId,kind:'checkpoint',stage:'U0',status:'settled',payload:receipt});
      await addEvent(taskId,'U0','u0_confirmed',receipt);
    }catch(error){ return u0FailureHold(error); }
  }
  let claimed;
  try{
    claimed=await queryRows(
      "update public.research_tasks set status='running',checkpoint=:'cp'::jsonb,updated_at=now() " +
      "where task_id=:'id' and owner_user_id=:'owner' and status='hold' " +
      "and checkpoint->'studio'->>'request_hash'=:'hash' " +
      "and checkpoint->'studio'->>'state' in ('BRIEF_PENDING','BRIEF_SAVED','U0_CONFIRMED') " +
      "returning task_id::text as task_id",
      {id:taskId,owner:ownerUserId,hash:requestHash,cp:JSON.stringify(runningCheckpoint)});
  }catch(error){ return u0FailureHold(error); }
  if(!claimed.length) {
    const current=await queryRows(
      "select status,checkpoint from public.research_tasks where task_id=:'id' and owner_user_id=:'owner'",
      {id:taskId,owner:ownerUserId});
    if(!current.length)throw new Error('STUDIO_RESEARCH_TASK_NOT_FOUND');
    const cp=readJsonColumn<Record<string,unknown>>(current[0].checkpoint,{});
    return taskResult(taskId,String(current[0].status),cp,true,binding.sessionToken);
  }
  await addEvent(taskId,'D04','research_started',{project_id:binding.projectId,brief_asset_ref:savedBriefRef,u0_receipt_id:receipt.receipt_id});

  const ledger:Ledger={taskId,budget};
  try {
    const {decision,degraded,researchLeads,knowledgeRoute,qualifiedL5Refs,formalRefs,structuredGaps}=await runResearch(question,topic,ledger,
      {projectId:binding.projectId,sessionToken:binding.sessionToken,externalProcessing:brief.constraints.external_processing.value});
    if(degraded)throw new ResearchPrerequisiteHold(['SOURCE_OR_QUALIFICATION_UNAVAILABLE'],{decision,degraded,researchLeads});
    await addEvent(taskId,'D04','retrieved',{materials:decision.materials.length,externalLeads:researchLeads.length,degraded,
      route:knowledgeRoute?.disposition??'NOT_AVAILABLE'});
    const readBackAt=new Date().toISOString();
    const readBack=gapReadBackEvidence({taskId,revisionRef:`${savedBriefRef.asset_id}@${savedBriefRef.revision_id}`,
      actor:'research_d04',at:readBackAt});
    const evidence=[...gapCloseEvidenceForRoute({qualifiedL5Refs,formalRefs}),readBack];
    const routeGapText=knowledgeRouteGapText(knowledgeRoute);
    const gap=projectGapState(undefined,{
      decisionGaps:decisionGapInputs(structuredGaps,decision.gaps,routeGapText,degraded),knowledgeRoute,degraded,
      evidence,qualifiedRead:true,affectedRefs:evidence.map((item)=>item.ref),
    },{at:readBackAt,actor:'research_d04'});
    const checkpoint={prompt:question,topic,degraded,decision,researchLeads,knowledgeRoute,budgetSpent:budget.spent,
      reserved:budget.reserved,ceiling:budget.ceiling,studio:confirmedStudio,gapProjection:gap.projection};
    await run("update public.research_tasks set status='done',checkpoint=:'cp'::jsonb,updated_at=now() where task_id=:'id'",
      {id:taskId,cp:JSON.stringify(checkpoint)});
    await writeReceipt({taskId,kind:'checkpoint',stage:'D04',status:'settled',
      payload:{budgetSpent:budget.spent,externalLeads:researchLeads.length}});
    await addEvent(taskId,'D04','research_done',{verdict:decision.verdict});
    await recordGapEvents(taskId,gap.events);
    return {taskId,status:'done',decision,degraded,researchLeads,knowledgeRoute,briefAssetRef:savedBriefRef,
      u0Receipt:receipt,gapProjection:gap.projection};
  } catch(error) {
    const meta={at:new Date().toISOString(),actor:'research_d04'};
    if(error instanceof ResearchPrerequisiteHold) {
      const partialGaps=Array.isArray((error.partialResult?.decision as {gaps?:unknown}|undefined)?.gaps)
        ? ((error.partialResult!.decision as {gaps:string[]}).gaps) : [];
      const gap=projectGapState(undefined,{missingRequirements:error.missingRequirements,
        decisionGaps:partialGaps,degraded:error.partialResult?.degraded===true,affectedRefs:[`task:${taskId}`]},meta);
      const result=await holdResearchPrerequisites(taskId,question,topic,budget,error,confirmedStudio,gap.projection);
      await recordGapEvents(taskId,gap.events);
      return result;
    }
    if(error instanceof ToolExecutionUncertainError||error instanceof ToolReceiptPersistenceError) {
      const holdReason=error instanceof ToolReceiptPersistenceError?'receipt_uncertain':'execution_uncertain';
      const gap=projectGapState(undefined,{executionHoldReason:holdReason,affectedRefs:[`task:${taskId}`]},meta);
      const result=await holdUncertainTool(taskId,question,topic,budget,error,confirmedStudio,gap.projection);
      await recordGapEvents(taskId,gap.events);
      return result;
    }
    if(error instanceof BudgetHoldError) {
      const gap=projectGapState(undefined,{executionHoldReason:'budget',affectedRefs:[`task:${taskId}`]},meta);
      const checkpoint={prompt:question,topic,budgetSpent:budget.spent,reserved:budget.reserved,ceiling:budget.ceiling,
        holdReason:'budget',holdAt:error.checkpoint,studio:confirmedStudio,gapProjection:gap.projection};
      await run("update public.research_tasks set status='hold',checkpoint=:'cp'::jsonb,updated_at=now() where task_id=:'id'",
        {id:taskId,cp:JSON.stringify(checkpoint)});
      await writeReceipt({taskId,kind:'checkpoint',stage:'hold',status:'hold',payload:checkpoint});
      await addEvent(taskId,'D04','budget_hold',checkpoint);
      await recordGapEvents(taskId,gap.events);
      return {taskId,status:'hold',decision:null,degraded:false,holdReason:'budget',researchLeads:[],
        briefAssetRef:savedBriefRef,u0Receipt:receipt,gapProjection:gap.projection};
    }
    throw error;
  }
}
async function readSourceSelectionCheckpoint(taskId: string, ownerUserId: string) {
  const [row] = await queryRows(
    `select t.checkpoint
       from public.research_tasks t
       join studio.projects p on p.project_id::text = t.checkpoint->'studio'->>'project_id'
      where t.task_id=:'id'::uuid and t.owner_user_id=:'owner'::uuid and t.status='done'
        and p.owner_user_id=t.owner_user_id and p.lifecycle_status='ACTIVE'`,
    { id: taskId, owner: ownerUserId }
  );
  return row ? readJsonColumn<Record<string, unknown>>(row.checkpoint, {}) : null;
}

export async function readResearchSourceSelection(taskId: string, ownerUserId: string) {
  const checkpoint = await readSourceSelectionCheckpoint(taskId, ownerUserId);
  if (!checkpoint) return null;
  const route = checkpoint.knowledgeRoute as CreatedTask["knowledgeRoute"];
  const leads = route?.should_discover_sources && Array.isArray(checkpoint.researchLeads)
    ? checkpoint.researchLeads : [];
  const candidates = leads.flatMap(lead => {
    const candidate = lead?.acquisition_candidate;
    if (lead?.epistemic !== "RESEARCH_LEAD" || typeof lead.id !== "string" ||
        typeof candidate?.locator !== "string" || typeof candidate.title !== "string" ||
        typeof candidate.provider !== "string" || !candidate.provider) return [];
    return [{ id: lead.id, title: candidate.title, provider: candidate.provider }];
  });
  const saved = checkpoint.sourceAcquisitionSelection as {state?:string; candidate_id?:string; project_id?:string; root_task_id?:string} | undefined;
  const studio = checkpoint.studio as {project_id: string};
  const selected = saved?.state === "SELECTED" && saved.root_task_id === taskId &&
    saved.project_id === studio.project_id && candidates.some(item => item.id === saved.candidate_id);
  return { candidates, selected_candidate_id: selected ? saved?.candidate_id ?? null : null };
}

export async function selectResearchAcquisitionCandidate(taskId: string, ownerUserId: string, candidateId: string) {
  const params = { id: taskId, owner: ownerUserId };
  const checkpoint = await readSourceSelectionCheckpoint(taskId, ownerUserId);
  if (!checkpoint) return { ok: false, reason: "task_not_ready_or_unavailable" } as const;

  const studio = checkpoint.studio as { project_id: string };
  const knowledgeRoute = checkpoint.knowledgeRoute as CreatedTask["knowledgeRoute"];
  if (!knowledgeRoute?.should_discover_sources)
    return { ok: false, reason: "candidate_discovery_not_authorized_for_task" } as const;

  const leads = Array.isArray(checkpoint.researchLeads) ? checkpoint.researchLeads : [];
  const lead = leads.find((item) => item?.id === candidateId && item.epistemic === "RESEARCH_LEAD");
  if (!lead) return { ok: false, reason: "candidate_not_found" } as const;
  const candidate = lead.acquisition_candidate;
  if (typeof candidate?.locator !== "string" || typeof candidate.provider !== "string" || !candidate.provider)
    return { ok: false, reason: "candidate_locator_required" } as const;

  const selection = {
    state: "SELECTED", candidate_id: candidateId, project_id: studio.project_id, root_task_id: taskId,
  } as const;
  const matches = (saved: unknown) => {
    const receipt = saved as Partial<typeof selection> | null;
    return receipt?.state === selection.state && receipt.candidate_id === candidateId &&
      receipt.project_id === selection.project_id && receipt.root_task_id === taskId;
  };
  if (matches(checkpoint.sourceAcquisitionSelection)) return { ok: true, selection, replayed: true } as const;
  if (checkpoint.sourceAcquisitionSelection != null) {
    // 尚未取得原件回执前允许改选：用户可能选中了拿不到原件的候选（如未配置凭据的来源），
    // 不能把委托锁死在一条无法获取的来源上。一旦已有获取回执，选择即冻结，审计轨迹稳定。
    const acquired = checkpoint.commonsOriginal ?? checkpoint.shlTextOriginal;
    if (acquired) return { ok: false, reason: "candidate_selection_frozen_after_acquisition" } as const;
  }

  const written = await queryRows(
    `update public.research_tasks t
        set checkpoint=:'next'::jsonb, updated_at=now()
      where t.task_id=:'id'::uuid and t.owner_user_id=:'owner'::uuid and t.status='done'
        and t.checkpoint=:'previous'::jsonb
        and exists (select 1 from studio.projects p where p.project_id=:'project'::uuid
          and p.owner_user_id=t.owner_user_id and p.lifecycle_status='ACTIVE')
      returning t.task_id`,
    { ...params, project: selection.project_id, previous: JSON.stringify(checkpoint),
      next: JSON.stringify({ ...checkpoint, sourceAcquisitionSelection: selection }) }
  );
  if (written.length) return { ok: true, selection, replayed: false } as const;
  if (matches((await readSourceSelectionCheckpoint(taskId, ownerUserId))?.sourceAcquisitionSelection))
    return { ok: true, selection, replayed: true } as const;
  return { ok: false, reason: "candidate_selection_conflict" } as const;
}

/**
 * D 阶段触发（governed interface，CR-16）：从 Studio 经受控接口发起生产，不逐主题改代码。
 * 真实触发：child_process spawn `run.mjs`（唯一生产入口），异步跑 D00–D05；run_id 关联 research_task。
 */
export type ReconciliationResult =
  | { ok: true; checkpoint: Record<string, unknown> }
  | { ok: false; reason: string };

/**
 * 明确“登记任何运行之前被拒”的闭合判据。首次派发释放与后续对账共用同一判据：
 * 只有服务端在创建/登记 control.production_runs 之前同步返回的原因才属于此类。
 * 超时、结果未知、登记失败/不确定、派发不确定、已登记运行均不在集合内，
 * 必须保留预留并查证，不得仅凭空 run_id 与 hold 回执释放。
 */
export const DEFINITIVE_PRERUN_REFUSALS = Object.freeze([
  "production_private_owner_session_required",
  "production_private_read_method_unavailable",
  "production_d00_approval_binding_required",
  "production_d00_execution_authorization_pending",
  "production_d00_execution_authorization_rejected",
  "production_d00_execution_authorization_revoked",
  "production_d00_execution_authorization_expired",
  "production_d00_execution_authorization_consumed",
  "production_d00_execution_authorization_stale",
  "production_project_binding_required",
  "production_project_forbidden",
  "production_d00_cloud_executor_required",
  "production_cloud_executor_not_configured",
  "production_entry_missing",
  "production_registry_not_active",
  "production_registry_invalid",
  "production_job_disabled",
  "production_private_adapter_not_bound",
  "production_acquisition_receipt_required",
  "production_input_binding_required",
  "production_original_binding_invalid",
  "production_original_selection_required",
] as const);

export function isDefinitivePreRunRefusal(reason: unknown): boolean {
  return typeof reason === "string" &&
    (DEFINITIVE_PRERUN_REFUSALS as readonly string[]).includes(reason);
}

/** 可产生预算预留的已登记生产工具（对账时核验与预留同一工具）。 */
const PRODUCTION_RESERVATION_TOOLS = ["production-d00-intake", "production-run"] as const;

/** 释放一笔未被执行的生产预留：CAS 清除 checkpoint 残留并留下对账回执。 */
async function releaseProductionReservation(
  taskId: string,
  saved: Record<string, unknown>,
  reservation: Record<string, unknown>,
  invocationId: string,
  runId: string | null,
  cost: number,
  reconciliation: string,
): Promise<ReconciliationResult> {
  const reservedNow = Number(saved.reserved ?? 0);
  const next: Record<string, unknown> = {
    ...saved,
    reserved: Math.max(0, (Number.isFinite(reservedNow) ? reservedNow : 0) - cost),
  };
  delete next.productionReservation;
  const claimed = await queryRows(
    `update public.research_tasks
        set checkpoint = :'next'::jsonb, updated_at = now()
      where task_id = :'id' and status = 'done' and checkpoint = :'previous'::jsonb
      returning task_id`,
    { id: taskId, previous: JSON.stringify(saved), next: JSON.stringify(next) },
  );
  if (!claimed.length) return { ok: false, reason: "production_reservation_conflict" };
  try {
    await writeReceipt({
      taskId, kind: "tool", stage: "D00",
      toolId: String(reservation.tool_id ?? "production-d00-intake"), cost, status: "hold",
      payload: {
        invocation_id: invocationId, run_id: runId,
        reconciliation, released: cost,
      },
    });
  } catch {
    // 回执照写失败不回滚已生效的对账；保留 checkpoint 事实。
  }
  return { ok: true, checkpoint: next };
}

export async function reconcileUnclaimedProduction(
  taskId: string,
  saved: Record<string, unknown>,
): Promise<ReconciliationResult> {
  const reservation = saved.productionReservation;
  if (!reservation || typeof reservation !== "object" || Array.isArray(reservation))
    return { ok: false, reason: "production_reservation_reconciliation_required" };
  const r = reservation as Record<string, unknown>;
  if (r.requires_receipt_reconciliation !== true)
    return { ok: false, reason: "production_reservation_reconciliation_required" };
  const cost = Number(r.cost);
  const invocationId = typeof r.invocation_id === "string" ? r.invocation_id : "";
  const toolId = typeof r.tool_id === "string" ? r.tool_id : "";
  if (!Number.isFinite(cost) || cost < 0 || !isResearchUuid(invocationId) ||
      !(PRODUCTION_RESERVATION_TOOLS as readonly string[]).includes(toolId))
    return { ok: false, reason: "production_reservation_reconciliation_required" };
  // 畸形运行标识同样保持预留查证：不把无法核验的标识当作“未登记运行”。
  const rawRunId = saved.production_run_id;
  if (rawRunId !== undefined && rawRunId !== null && rawRunId !== "" && !isResearchUuid(rawRunId))
    return { ok: false, reason: "production_reservation_reconciliation_required" };
  const runId = typeof rawRunId === "string" ? rawRunId : "";
  // 派发在登记任何运行之前就被明确拒绝（例如 D00 服务端预批准绑定未配置）：没有 run 可执行。
  // 只有同一任务、同一调用、同一工具、D00 阶段、终态为 hold 且 reason 命中统一
  // “明确登记前拒绝”闭合判据、run_id 为空且从未 settled 的回执才可释放；空 run_id
  // 本身不足以证明未执行（production_start_uncertain 等同样可能没有 run_id）。
  if (!runId) {
    const refused = await queryRows(
      `select 1 from public.study_asset_receipts
        where task_id = :'id'::uuid and kind = 'tool' and stage = 'D00' and tool_id = :'tool'
          and payload->>'invocation_id' = :'inv'
          and status = 'hold' and coalesce(payload->>'run_id','') = ''
          and payload->>'reason' = any(string_to_array(:'reasons', ','))
        limit 1`,
      { id: taskId, inv: invocationId, tool: toolId, reasons: DEFINITIVE_PRERUN_REFUSALS.join(",") },
    );
    const everSettled = await queryRows(
      `select 1 from public.study_asset_receipts
        where task_id = :'id'::uuid and payload->>'invocation_id' = :'inv' and status = 'settled'
        limit 1`,
      { id: taskId, inv: invocationId },
    );
    if (!refused.length || everSettled.length)
      return { ok: false, reason: "production_reservation_reconciliation_required" };
    return releaseProductionReservation(taskId, saved, r, invocationId, null, cost, "rejected_before_run_registration");
  }
  const runs = await queryRows(
    `select status, coalesce(metadata->'m5_terminal'->>'reason_code','') as reason_code
       from control.production_runs where run_id = :'id'::uuid`,
    { id: runId },
  );
  const NEVER_EXECUTED = [
    "CLOUD_DISPATCH_UNCLAIMED",
    "CLOUD_EXECUTOR_SETUP_FAILED",
    "CLOUD_EXECUTOR_PROCESS_UNAVAILABLE",
    "CLOUD_EXECUTOR_RUNNER_FILE_UNAVAILABLE",
  ];
  const reasonCode = runs.length === 1 ? String(runs[0].reason_code ?? "") : "";
  // 执行器进程失败（非"未派发"）也允许对账，但只在确实什么都没产出时：本次 intake
  // 成本为 0，且该 run 没有任何 Gate 候选。凡跑出候选或产出的一律拒绝，避免在此退真账。
  const nothingProduced = (await queryRows(
    `select 1 from control.gate_candidates where run_id = :'id'::uuid limit 1`, { id: runId },
  )).length === 0;
  const processFailedNothingProduced = reasonCode === "CLOUD_EXECUTOR_PROCESS_FAILED" && cost === 0 &&
    nothingProduced;
  // 零成本的 D00 接收在独立门未签发时收尾：intake 本身不扣预算，回执从未 settled，
  // 而同一 run 按设计不会再重跑 D00（重试必须换一个新 run 重新接收），旧预留若不放行
  // 会把任务永久锁死在"待对账"上。这里只放宽"零成本 + 门未签发"一种真实情形；
  // 任何正成本仍只能走上面的严格路径。
  const zeroCostIntakeNotSigned = cost === 0 && reasonCode === "INDEPENDENT_GATE_NOT_VERIFIED";
  // 本地 spawn 路径：run.mjs 在启动阶段（阶段令牌/执行授权）失败退出，同样没有
  // 产出任何候选；预留从未被真实回执消费，按同一对账纪律释放。
  const localStartupFailedNothingProduced = reasonCode === "PRODUCTION_PROCESS_EXIT_NONZERO" &&
    nothingProduced;
  if (runs.length !== 1 || !(runs[0].status === "HOLD" || runs[0].status === "FAILED") ||
      !(NEVER_EXECUTED.includes(reasonCode) || processFailedNothingProduced ||
        localStartupFailedNothingProduced || zeroCostIntakeNotSigned))
    return { ok: false, reason: "production_reservation_reconciliation_required" };
  const settled = await queryRows(
    `select 1 from public.study_asset_receipts
      where task_id = :'id'::uuid and payload->>'invocation_id' = :'inv' and status = 'settled'
      limit 1`,
    { id: taskId, inv: invocationId },
  );
  if (settled.length) return { ok: false, reason: "production_reservation_reconciliation_required" };
  return releaseProductionReservation(taskId, saved, r, invocationId, runId, cost, "unclaimed_dispatch_released");
}

export async function requestProduction(
  taskId: string,
  ownerUserId: string,
  terms?: string[],
  extraBudget?: number,
  source?: ProductionOriginal,
  ownerSessionToken?:string,
  endStage?:ProductionEndStage,
  resume?:{ runId: string; fromStage: "D01" | "D02" | "D03" | "D04" | "D05" },
  options?: { renewAuthorization?: boolean }
): Promise<{
  ok: boolean; reason?: string; run_id?: string; pending?: boolean;
  authorization_id?: string; authorization_status?: string; decision_reason?: string | null;
}> {
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(ownerUserId))
    return { ok: false, reason: "forbidden" };
  const rows = await queryRows(
    "select prompt, status, checkpoint from public.research_tasks where task_id = :'id' and owner_user_id = :'owner'",
    { id: taskId, owner: ownerUserId }
  );
  if (!rows.length) return { ok: false, reason: "task_not_found" };
  if (rows[0].status !== "done") return { ok: false, reason: "task_not_ready" };

  // ST-04 carries the ST-01 Creator-owned project, never a sample-project alias.
  // Archived, foreign or unbound projects must stop before any cost/Runner action.
  let saved: Record<string, unknown>;
  try { saved = readJsonColumn<Record<string, unknown>>(rows[0].checkpoint, {}); }
  catch { return { ok: false, reason: "budget_checkpoint_invalid" }; }
  if (!saved || Array.isArray(saved) || typeof saved !== "object")
    return { ok: false, reason: "budget_checkpoint_invalid" };
  const studio = saved.studio;
  const projectId = studio && typeof studio === "object" && !Array.isArray(studio)
    ? (studio as Record<string, unknown>).project_id : null;
  if (typeof projectId !== "string" ||
      !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(projectId))
    return { ok: false, reason: "production_project_binding_required" };
  const ownedProjects = await queryRows(
    "select project_id::text as project_id from studio.projects where project_id=:'project'::uuid and owner_user_id=:'owner'::uuid and lifecycle_status='ACTIVE'",
    { project: projectId, owner: ownerUserId }
  );
  if (ownedProjects.length !== 1 || ownedProjects[0].project_id !== projectId)
    return { ok: false, reason: "production_project_forbidden" };

  if (endStage === "D00" && process.env.MOHEN_CLOUD_EXECUTION_ENABLED !== "true")
    return { ok: false, reason: "production_d00_cloud_executor_required" };
  const intakeOnly = endStage === "D00";
  const spec = getTool(intakeOnly ? "production-d00-intake" : "production-run");
  if (!spec || !Number.isFinite(spec.cost) || (intakeOnly ? spec.cost !== 0 : spec.cost <= 0))
    return { ok: false, reason: "production_tool_unpriced" };
  if (extraBudget !== undefined)
    return { ok: false, reason: "additional_budget_requires_authorization" };
  // Registry and signed input contract are zero-cost preconditions.
  const blocker = getProductionBlocker(source);
  if (blocker) return { ok: false, reason: blocker };
  const intent = String(rows[0].prompt ?? "").trim();
  if (!intent) return { ok: false, reason: "intent_missing" };

  // Stage resume reuses the already-registered D00-qualified run and its existing
  // budget reservation. It must NOT create a new reservation or spend again.
  if (resume) {
    if (saved.production_run_id !== resume.runId)
      return { ok: false, reason: "production_resume_run_binding_required" };
    if (!saved.productionReservation || typeof saved.productionReservation !== "object")
      return { ok: false, reason: "production_resume_no_reservation" };
    let trig: { runId: string; started: boolean; reason?: string };
    try { trig = await triggerProduction(taskId, intent, projectId, source, ownerSessionToken, endStage, resume); }
    catch { trig = { runId: resume.runId, started: false, reason: "production_resume_start_uncertain" }; }
    await addEvent(taskId, resume.fromStage, trig.started ? "production_resume_dispatched" : "production_resume_failed",
      { run_id: resume.runId, reason: trig.reason ?? null });
    return { ok: trig.started, reason: trig.reason, run_id: resume.runId };
  }

  const spent = Number(saved.budgetSpent);
  const ceiling = Number(saved.ceiling);
  if (!Number.isFinite(spent) || spent < 0 ||
      !Number.isFinite(ceiling) || ceiling <= 0)
    return { ok: false, reason: "budget_checkpoint_required" };
  if (saved.productionReservation) {
    // 上一次派发没被执行器接手时，预算留下 requires_receipt_reconciliation 标记，
    // 任务就再也不能发起接收。此处按真实回执对账：只有当关联 run 确因"未 claim /
    // 执行器不可用"收尾、且回执从未 settled（真的没花钱）时才释放保留。
    const reconciled = await reconcileUnclaimedProduction(taskId, saved);
    if (!reconciled.ok) return { ok: false, reason: reconciled.reason };
    saved = reconciled.checkpoint;
  }
  const reserved = Number(saved.reserved ?? 0);
  if (!Number.isFinite(reserved) || reserved < 0 || spent + reserved > ceiling)
    return { ok: false, reason: "budget_checkpoint_required" };
  if (ceiling - spent - reserved < spec.cost)
    return { ok: false, reason: "budget_hold" };

  const invocationId = randomUUID();
  const nextCheckpoint = {
    ...saved,
    reserved: reserved + spec.cost,
    productionReservation: {
      invocation_id: invocationId, tool_id: spec.toolId,
      cost: spec.cost, status: "reserved", requires_receipt_reconciliation: true,
    },
  };
  // Exactly one caller can claim a budget from this checkpoint. This CAS
  // occurs BEFORE any paid preparation or spawn in triggerProduction().
  const claimed = await queryRows(
    `update public.research_tasks
        set checkpoint = :'next'::jsonb, updated_at = now()
      where task_id = :'id' and status = 'done'
        and checkpoint = :'previous'::jsonb
      returning task_id`,
    {
      id: taskId, previous: JSON.stringify(saved),
      next: JSON.stringify(nextCheckpoint),
    }
  );
  if (!claimed.length) return { ok: false, reason: "production_reservation_conflict" };

  try {
    await writeReceipt({
      taskId, kind: "tool", stage: "D00",
      toolId: spec.toolId, cost: spec.cost, status: "reserved",
      payload: { invocation_id: invocationId, terms: terms ?? [], ...(intakeOnly ? { to_stage: "D00" } : {}) },
    });
  } catch {
    // The checkpoint already holds the reservation. Never call the Runner
    // or optimistically restore the budget if DB receipt status is unknown.
    return { ok: false, reason: "production_reservation_receipt_uncertain" };
  }

  let trig: {
    runId: string; started: boolean; reason?: string;
    authorizationId?: string; authorizationStatus?: string; decisionReason?: string | null;
  };
  try {
    trig = await triggerProduction(taskId, intent, projectId, source, ownerSessionToken, endStage, undefined, {
      requestedBy: ownerUserId, renewAuthorization: options?.renewAuthorization === true,
    });
  }
  catch {
    trig = { runId: "", started: false, reason: "production_start_uncertain" };
  }
  if (!trig.started) {
    // 派发在登记任何运行之前就被明确拒绝（runId 为空且原因命中统一闭合判据）：没有 run
    // 会执行，预留直接释放回原额度，避免一次被拒就把任务永久锁在“待对账”。
    // 超时、结果未知、运行登记不确定（runId 非空或原因不在判据内）一律保留预留。
    let releasedBeforeRun = false;
    if (!trig.runId && isDefinitivePreRunRefusal(trig.reason)) {
      const released: Record<string, unknown> = {
        ...saved,
        reserved: Number.isFinite(Number(saved.reserved)) ? Number(saved.reserved) : 0,
      };
      delete released.productionReservation;
      try {
        const freed = await queryRows(
          `update public.research_tasks set checkpoint = :'released'::jsonb, updated_at = now()
            where task_id = :'id' and status = 'done' and checkpoint = :'next'::jsonb
            returning task_id`,
          { id: taskId, next: JSON.stringify(nextCheckpoint), released: JSON.stringify(released) }
        );
        releasedBeforeRun = freed.length > 0;
      } catch {
        releasedBeforeRun = false;
      }
    }
    try {
      await writeReceipt({
        taskId, kind: "tool", stage: "D00",
        toolId: spec.toolId, cost: spec.cost, status: "hold",
        payload: {
          invocation_id: invocationId, run_id: trig.runId || null,
          reason: trig.reason || "production_not_started",
          ...(releasedBeforeRun
            ? { reconciliation: "rejected_before_run_registration", released: spec.cost }
            : { retry_requires_reconciliation: true }),
        },
      });
    } catch {
      // Preserve the existing reservation even if HOLD write also fails.
    }
    return {
      ok: false, reason: trig.reason || "production_start_uncertain", run_id: trig.runId,
      ...(trig.reason === "production_d00_execution_authorization_pending" ? { pending: true } : {}),
      ...(trig.authorizationId ? { authorization_id: trig.authorizationId } : {}),
      ...(trig.authorizationStatus ? { authorization_status: trig.authorizationStatus } : {}),
      ...(trig.decisionReason !== undefined ? { decision_reason: trig.decisionReason } : {}),
    };
  }

  // The cost remains reserved until the real Runner result is reconciled.
  // "started" does not mean a charged operation is safely settled.
  return { ok: true, run_id: trig.runId };
}

/** Resume only a verified zero-spend first step within the persisted ceiling. */
export async function resumeResearchTask(
  taskId: string,
  additionalCeiling?: number,
  sessionToken?: string,
  recoveryOwnerId?: string,
  actorUserId?: string
): Promise<CreatedTask> {
  // REV-G1-04-01：服务层显式绑定 Task→Project→可信主体（Owner），查询自带范围。
  const actor = canonicalActorId(actorUserId);
  const recoveryOwner = recoveryOwnerId === undefined ? undefined : canonicalActorId(recoveryOwnerId);
  if (!isResearchUuid(taskId) || !actor || (recoveryOwnerId !== undefined && recoveryOwner !== actor)) {
    return { taskId, status: "hold", decision: null, degraded: false, holdReason: "task_not_accessible", researchLeads: [] };
  }
  const row = await queryRows(
    `select t.prompt, t.topic, t.checkpoint
       from public.research_tasks t
      where t.task_id = :'id' and t.status = 'hold'
        and t.owner_user_id = :'owner'
        and ${ownedResearchTaskPredicate()}`,
    { id: taskId, owner: actor }
  );
  if (!row.length) {
    return { taskId, status: "hold", decision: null, degraded: false, holdReason: "not_hold", researchLeads: [] };
  }

  const prompt = String(row[0].prompt ?? "");
  const topic = resolveTopic(row[0].topic);
  let saved: Record<string, unknown>;
  try { saved = readJsonColumn<Record<string, unknown>>(row[0].checkpoint, {}); }
  catch { return {taskId,status:"hold",decision:null,degraded:false,holdReason:"budget_checkpoint_invalid",researchLeads:[]}; }
  if (!saved || typeof saved !== "object" || Array.isArray(saved))
    return {taskId,status:"hold",decision:null,degraded:false,holdReason:"budget_checkpoint_invalid",researchLeads:[]};
  // 用户 STOP 是非破坏性终态：保留全部历史，但同一任务永不再续跑。
  if (saved.userState === "STOPPED")
    return { taskId, status: "hold", decision: null, degraded: false, holdReason: "task_stopped", researchLeads: [] };
  const studioContext=saved.studio&&typeof saved.studio==='object'&&!Array.isArray(saved.studio)
    ?{...saved.studio as Record<string,unknown>}:{};
  const priorGapRaw=saved.gapProjection;
  const savedBrief=(studioContext.brief_snapshot??null) as {constraints?:{external_processing?:{value?:unknown}}}|null;
  const externalProcessing=savedBrief?.constraints?.external_processing?.value==='local_only'?'local_only':'allowed';
  // A tool may have executed and charged without a committed receipt.
  // Such checkpoints cannot be restarted by adding budget.
  if (saved.retry_requires_reconciliation === true ||
      saved.holdReason === "execution_uncertain" ||
      saved.holdReason === "receipt_uncertain")
    return { taskId, status: "hold", decision: null, degraded: false,
      holdReason: "reconciliation_required", researchLeads: [] };
  const spent = saved.budgetSpent;
  const priorRecovery = studioContext.legacy_understanding_attempt;
  const understandingCost = getTool("llm-understand")?.cost;
  const canRecoverUnderstanding = !!recoveryOwnerId && !!sessionToken &&
    typeof studioContext.project_id === "string" && priorRecovery == null &&
    saved.holdReason === "research_prerequisites" &&
    (saved.holdAt as {toolId?:unknown} | undefined)?.toolId === "llm-understand" &&
    Array.isArray(saved.missingRequirements) &&
    saved.missingRequirements.includes("FORMAL_G0_G4_READ_NOT_AUTHORIZED_OR_UNAVAILABLE") &&
    saved.settledUnderstanding == null && spent === understandingCost;
  if (recoveryOwnerId && !canRecoverUnderstanding)
    return { taskId, status: "hold", decision: null, degraded: false,
      holdReason: "understanding_recovery_unavailable", researchLeads: [] };
  const previousCeiling = saved.ceiling;
  const firstStep = saved.holdAt as {toolId?: unknown} | undefined;
  let understanding = saved.settledUnderstanding as Understanding | undefined;
  const failedReadAfterRecovery = saved.holdReason === "research_prerequisites" &&
    typeof priorRecovery === "string" && typeof studioContext.project_id === "string" &&
    saved.prompt === prompt && saved.topic === topic && Array.isArray(saved.missingRequirements) &&
    saved.missingRequirements.includes("SOURCE_OR_QUALIFICATION_UNAVAILABLE") &&
    spent === 2 * (understandingCost ?? NaN) + (getTool("llm-polish")?.cost ?? NaN);
  if (!understanding && failedReadAfterRecovery && firstStep?.toolId === "llm-understand" && sessionToken && typeof studioContext.project_id === "string") {
    const receipts = await queryRows(
      `select payload->'settledUnderstanding' as understanding
         from public.study_asset_receipts
        where task_id=:'id' and kind='checkpoint' and stage='hold'
          and payload->'studio'->>'legacy_understanding_attempt'=:'attempt'
          and payload->'studio'->>'project_id'=:'project'
          and payload->>'prompt'=:'prompt' and payload->>'topic'=:'topic'
          and payload->'holdAt'->>'toolId'='retrieve-local'
          and payload->'settledUnderstanding'->>'llmResponded'='true'
        limit 2`,
      { id: taskId, attempt: priorRecovery, project: studioContext.project_id, prompt, topic }
    );
    if (receipts.length === 1)
      understanding = readJsonColumn<Understanding | undefined>(receipts[0].understanding, undefined);
  }
  const canResumeFormalRead = saved.holdReason === "research_prerequisites" &&
    (firstStep?.toolId === "retrieve-local" || failedReadAfterRecovery) && saved.prompt === prompt && saved.topic === topic &&
    (spent === understandingCost || (priorRecovery != null && spent === 2 * (understandingCost ?? NaN)) || failedReadAfterRecovery) &&
    understanding?.llmResponded === true &&
    Array.isArray(understanding.terms) && understanding.terms.every(term => typeof term === "string") &&
    Array.isArray(understanding.objects) && understanding.objects.every(object => typeof object === "string");
  if (typeof spent !== "number" || !Number.isFinite(spent) || (spent !== 0 && !canResumeFormalRead && !canRecoverUnderstanding) ||
      typeof previousCeiling !== "number" || !Number.isFinite(previousCeiling) || previousCeiling <= 0 ||
      spent > previousCeiling || (canRecoverUnderstanding && spent + (understandingCost ?? Infinity) > previousCeiling) || saved.reserved !== 0)
    return { taskId, status: "hold", decision: null, degraded: false,
      holdReason: "resume_step_checkpoint_required", researchLeads: [] };
  // A caller-supplied number is not a durable Owner/provider authorization.
  // Extra funding remains HOLD until a real approval service persists it.
  if (additionalCeiling !== undefined)
    return {taskId,status:"hold",decision:null,degraded:false,
      holdReason:"additional_budget_requires_authorization",researchLeads:[]};
  if (!canResumeFormalRead && !canRecoverUnderstanding && (!["budget","research_prerequisites"].includes(String(saved.holdReason)) || firstStep?.toolId !== "llm-understand"))
    return {taskId,status:"hold",decision:null,degraded:false,
      holdReason:"resume_step_checkpoint_required",researchLeads:[]};
  if (canRecoverUnderstanding) {
    const owned = await queryRows(
      `select t.task_id from public.research_tasks t
        join studio.projects p on p.project_id::text=t.checkpoint->'studio'->>'project_id'
       where t.task_id=:'id' and t.owner_user_id=:'owner' and p.owner_user_id=t.owner_user_id
         and p.lifecycle_status='ACTIVE'
         and 1=(select count(*) from public.study_asset_receipts r where r.task_id=t.task_id
           and r.tool_id='llm-understand' and r.status='settled')`,
      { id: taskId, owner: recoveryOwnerId }
    );
    if (owned.length !== 1)
      return { taskId, status: "hold", decision: null, degraded: false,
        holdReason: "understanding_recovery_unavailable", researchLeads: [] };
  }
  const recoveryRef = canRecoverUnderstanding ? randomUUID() : null;
  if (recoveryRef) studioContext.legacy_understanding_attempt = recoveryRef;
  // 续跑声明会清除用户暂停标记；成功或新的系统 HOLD 由各自的新 checkpoint 承接。
  const { userState: _userState, userStateAt: _userStateAt, userStateBy: _userStateBy, ...savedWithoutUserState } = saved;
  // Persist uncertainty before any external invocation. A process crash must
  // not leave a zero-spend checkpoint which can be reset and replayed blindly.
  const next = {...savedWithoutUserState,studio:studioContext,holdReason:"resume_claimed",resume_claim_ref:recoveryRef ?? randomUUID(),
    retry_requires_reconciliation:true};
  const claimed = await queryRows(
    "update public.research_tasks set status = 'running', checkpoint = :'next'::jsonb, updated_at = now() " +
      "where task_id = :'id' and status = 'hold' and checkpoint = :'expected'::jsonb returning task_id",
    {id:taskId,next:JSON.stringify(next),expected:JSON.stringify(saved)}
  );
  if (claimed.length !== 1)
    return {taskId,status:"hold",decision:null,degraded:false,
      holdReason:"task_state_conflict",researchLeads:[]};
  const budget = createBudget(previousCeiling);
  budget.spent = spent;
  const ledger: Ledger = { taskId, budget };
  try {
    await addEvent(taskId, "D04", "resumed", {ceiling:previousCeiling,resumeClaimRef:next.resume_claim_ref});
    if (!sessionToken || typeof studioContext.project_id!=='string')
      throw new ResearchPrerequisiteHold(['STUDIO_PROJECT_READ_CONTEXT_REQUIRED']);
    if (recoveryRef) {
      await writeReceipt({ taskId, kind: "checkpoint", stage: "understanding_recovery", status: "hold",
        payload: { attempt_id: recoveryRef, prior_budget_spent: spent, next_tool: "llm-understand" } });
      const recovered = await useTool(ledger, "llm-understand", () => understand(prompt, {}));
      const valid = recovered.llmResponded === true && Array.isArray(recovered.terms) && Array.isArray(recovered.objects) && recovered.terms.every(term => typeof term === "string") &&
        recovered.objects.every(object => typeof object === "string");
      const result = await holdResearchPrerequisites(taskId, prompt, topic, budget, new ResearchPrerequisiteHold(
        valid ? ["FORMAL_READ_RESUME_READY"] : ["PROVIDER_UNDERSTANDING_NOT_VERIFIED"], undefined,
        valid ? recovered : undefined
      ), studioContext, undefined, evidenceLedgerOf(saved));
      return { ...result, holdReason: valid ? "understanding_recovered" : result.holdReason };
    }
    const { decision, degraded, researchLeads, knowledgeRoute, qualifiedL5Refs, formalRefs, structuredGaps } = await runResearch(prompt, topic, ledger,
      {projectId:studioContext.project_id,sessionToken,externalProcessing,...(canResumeFormalRead?{settledUnderstanding:understanding}:{})});
    if (degraded) throw new ResearchPrerequisiteHold(['SOURCE_OR_QUALIFICATION_UNAVAILABLE'],{decision,degraded,researchLeads});
    const readBackAt=new Date().toISOString();
    const resumedBrief=briefRef(studioContext);
    const readBack=gapReadBackEvidence({taskId,revisionRef:`${resumedBrief?.asset_id ?? studioContext.project_id}@${resumedBrief?.revision_id ?? 'checkpoint'}`,
      actor:'research_resume',at:readBackAt});
    const evidence=[...gapCloseEvidenceForRoute({qualifiedL5Refs,formalRefs}),readBack];
    const routeGapText=knowledgeRouteGapText(knowledgeRoute);
    const gap=projectGapState(priorGapRaw,{decisionGaps:decisionGapInputs(structuredGaps,decision.gaps,routeGapText,degraded),
      knowledgeRoute,degraded,evidence,qualifiedRead:true,affectedRefs:evidence.map((item)=>item.ref)},
      {at:readBackAt,actor:'research_resume'});
    const checkpoint = withEvidenceLedger({ prompt, topic, degraded, decision, researchLeads, knowledgeRoute, budgetSpent: budget.spent, reserved: budget.reserved, ceiling: budget.ceiling, studio:studioContext, gapProjection:gap.projection }, saved);
    await run(
      "update public.research_tasks set status = 'done', checkpoint = :'cp'::jsonb, updated_at = now() where task_id = :'id'",
      { id: taskId, cp: JSON.stringify(checkpoint) }
    );
    await writeReceipt({ taskId, kind: "checkpoint", stage: "D04", status: "settled", payload: { budgetSpent: budget.spent } });
    await addEvent(taskId, "D04", "research_done", { verdict: decision.verdict });
    await recordGapEvents(taskId,gap.events);
    return { taskId, status: "done", decision, degraded, researchLeads, knowledgeRoute,
      briefAssetRef:briefRef(studioContext), u0Receipt:u0ReceiptOf(studioContext), gapProjection:gap.projection };
  } catch (e) {
    if (e instanceof ResearchPrerequisiteHold) {
      const partialGaps=Array.isArray((e.partialResult?.decision as {gaps?:unknown}|undefined)?.gaps)
        ? ((e.partialResult!.decision as {gaps:string[]}).gaps) : [];
      const gap=projectGapState(priorGapRaw,{missingRequirements:e.missingRequirements,decisionGaps:partialGaps,
        degraded:e.partialResult?.degraded===true,affectedRefs:[`task:${taskId}`]},{at:new Date().toISOString(),actor:'research_resume'});
      const result=await holdResearchPrerequisites(taskId,prompt,topic,budget,
        canResumeFormalRead && budget.spent === spent && budget.reserved === 0
          ? new ResearchPrerequisiteHold(e.missingRequirements,e.partialResult,understanding) : e,studioContext,gap.projection,evidenceLedgerOf(saved));
      await recordGapEvents(taskId,gap.events);
      return result;
    }
    if (e instanceof ToolExecutionUncertainError || e instanceof ToolReceiptPersistenceError) {
      const holdReason=e instanceof ToolReceiptPersistenceError?'receipt_uncertain':'execution_uncertain';
      const gap=projectGapState(priorGapRaw,{executionHoldReason:holdReason,affectedRefs:[`task:${taskId}`]},
        {at:new Date().toISOString(),actor:'research_resume'});
      const result=await holdUncertainTool(taskId!, prompt, topic, budget, e,studioContext,gap.projection,evidenceLedgerOf(saved));
      await recordGapEvents(taskId,gap.events);
      return result;
    }
    if (e instanceof BudgetHoldError) {
      const gap=projectGapState(priorGapRaw,{executionHoldReason:'budget',affectedRefs:[`task:${taskId}`]},
        {at:new Date().toISOString(),actor:'research_resume'});
      const checkpoint = withEvidenceLedger({ prompt, topic, budgetSpent: budget.spent, reserved: budget.reserved, ceiling: budget.ceiling, holdReason: "budget", holdAt: e.checkpoint, studio:studioContext, gapProjection:gap.projection }, saved);
      await run(
        "update public.research_tasks set status = 'hold', checkpoint = :'cp'::jsonb, updated_at = now() where task_id = :'id'",
        { id: taskId, cp: JSON.stringify(checkpoint) }
      );
      await writeReceipt({ taskId, kind: "checkpoint", stage: "hold", status: "hold", payload: checkpoint });
      await recordGapEvents(taskId,gap.events);
      return { taskId, status: "hold", decision: null, degraded: false, holdReason: "budget", researchLeads: [],
        briefAssetRef:briefRef(studioContext), u0Receipt:u0ReceiptOf(studioContext), gapProjection:gap.projection };
    }
    const checkpoint = withEvidenceLedger({prompt,topic,budgetSpent:budget.spent,reserved:budget.reserved,
      ceiling:budget.ceiling,holdReason:"research_failed_review_required",resume_claim_ref:next.resume_claim_ref,retry_requires_reconciliation:true,studio:studioContext}, saved);
    await run("update public.research_tasks set status = 'hold', checkpoint = :'cp'::jsonb, updated_at = now() where task_id = :'id'",
      {id:taskId,cp:JSON.stringify(checkpoint)});
    return {taskId,status:"hold",decision:null,degraded:false,
      holdReason:"research_failed_review_required",researchLeads:[]};
  }
}

/** Continue one Studio task with a new question, not a replay of the
 * previous charged steps. A durable budget and an atomic state claim are
 * required, so two simultaneous requests cannot both spend the same credit.
 */
export async function appendResearchMessage(
  taskId: string, message: string, sessionToken?: string
): Promise<{ ok: boolean; reason?: string }> {
  const rows = await queryRows(
    "select topic, status, checkpoint from public.research_tasks where task_id = :'id'",
    { id: taskId }
  );
  if (!rows.length) return { ok: false, reason: "task_not_found" };
  if (rows[0].status !== "done") return { ok: false, reason: "task_not_ready" };
  let saved: Record<string, unknown>;
  try { saved = readJsonColumn<Record<string, unknown>>(rows[0].checkpoint, {}); }
  catch { return { ok: false, reason: "budget_checkpoint_invalid" }; }
  const studioContext=saved.studio&&typeof saved.studio==='object'&&!Array.isArray(saved.studio)
    ?saved.studio as Record<string,unknown>:{};
  const spent = Number(saved.budgetSpent);
  const reserved = Number(saved.reserved ?? 0);
  const ceiling = Number(saved.ceiling);
  if (!Number.isFinite(spent) || spent < 0 ||
      !Number.isFinite(reserved) || reserved !== 0 ||
      !Number.isFinite(ceiling) || ceiling <= 0 || spent > ceiling) {
    return { ok: false, reason: "budget_checkpoint_required" };
  }

  const claimed = await queryRows(
    "update public.research_tasks set status = 'running', updated_at = now() where task_id = :'id' and status = 'done' returning task_id",
    { id: taskId }
  );
  if (!claimed.length) return { ok: false, reason: "task_state_conflict" };

  const topic = resolveTopic(rows[0].topic);
  const budget: BudgetState = { ceiling, reserved, spent };
  try {
    if (!sessionToken || typeof studioContext.project_id!=='string')
      throw new ResearchPrerequisiteHold(['STUDIO_PROJECT_READ_CONTEXT_REQUIRED']);
    const { decision, degraded, researchLeads, knowledgeRoute } = await runResearch(
      message, topic, { taskId, budget }, {projectId:studioContext.project_id,sessionToken}
    );
    if (degraded) throw new ResearchPrerequisiteHold(['SOURCE_OR_QUALIFICATION_UNAVAILABLE'],{decision,degraded,researchLeads});
    const checkpoint = withEvidenceLedger({
      prompt: message, topic, degraded, decision, researchLeads, knowledgeRoute,
      budgetSpent: budget.spent, reserved: budget.reserved, ceiling: budget.ceiling, studio:studioContext,
    }, saved);
    await run(
      "update public.research_tasks set status = 'done', checkpoint = :'cp'::jsonb, updated_at = now() where task_id = :'id' and status = 'running'",
      { id: taskId, cp: JSON.stringify(checkpoint) }
    );
    await addEvent(taskId, "D04", "message_appended", {
      degraded, budgetSpent: budget.spent,
    });
    return { ok: true };
  } catch (error) {
    if (error instanceof ResearchPrerequisiteHold) {
      const result=await holdResearchPrerequisites(taskId,message,topic,budget,error,studioContext,undefined,evidenceLedgerOf(saved));
      return {ok:false,reason:result.holdReason};
    }
    if (error instanceof ToolExecutionUncertainError ||
        error instanceof ToolReceiptPersistenceError) {
      const result = await holdUncertainTool(taskId, message, topic, budget, error,studioContext,undefined,evidenceLedgerOf(saved));
      return { ok: false, reason: result.holdReason };
    }
    if (error instanceof BudgetHoldError) {
      const checkpoint = withEvidenceLedger({
        prompt: message, topic, budgetSpent: budget.spent,
        reserved: budget.reserved, ceiling: budget.ceiling,
        holdReason: "budget", holdAt: error.checkpoint, studio:studioContext,
      }, saved);
      await run(
        "update public.research_tasks set status = 'hold', checkpoint = :'cp'::jsonb, updated_at = now() where task_id = :'id'",
        { id: taskId, cp: JSON.stringify(checkpoint) }
      );
      await writeReceipt({
        taskId, kind: "checkpoint", stage: "hold", status: "hold", payload: checkpoint,
      });
      return { ok: false, reason: "budget_hold" };
    }
    // Unknown research failure may also have reached a remote provider.
    // Do not auto-resume or silently treat spent as zero.
    const checkpoint = withEvidenceLedger({
      prompt: message, topic, budgetSpent: budget.spent,
      reserved: budget.reserved, ceiling: budget.ceiling,
      holdReason: "research_failed_review_required",
      retry_requires_reconciliation: true, studio:studioContext,
    }, saved);
    await run(
      "update public.research_tasks set status = 'hold', checkpoint = :'cp'::jsonb, updated_at = now() where task_id = :'id'",
      { id: taskId, cp: JSON.stringify(checkpoint) }
    );
    return { ok: false, reason: "research_failed_review_required" };
  }
}

/** 列出当前用户最近研究任务（供 Studio 任务列表）。P0-1：按 owner 过滤。 */
export function listResearchTasks(ownerUserId: string) {
  return queryRows(
    "select task_id::text as task_id, work_id::text as work_id, topic, prompt, status, checkpoint->'studio'->>'project_id' as project_id, created_at::text as created_at, updated_at::text as updated_at from public.research_tasks where owner_user_id = :'owner' order by created_at desc limit 50",
    { owner: ownerUserId }
  );
}

export async function getTaskStatus(taskId: string, sessionToken?: string, ownerUserId?: string):Promise<Record<string,unknown>|null> {
  let rows: Array<Record<string, unknown>>;
  if (ownerUserId !== undefined) {
    // REV-G1-04-01：带范围的 Task→Project→主体查询；异主/项目停用/缺失一律读不到。
    const owner = canonicalActorId(ownerUserId);
    if (!owner || !isResearchUuid(taskId)) return null;
    rows = await queryRows(
      `select t.task_id::text as task_id, t.topic, t.prompt, t.status, t.checkpoint,
              t.created_at::text as created_at, t.updated_at::text as updated_at
         from public.research_tasks t
        where t.task_id = :'id' and t.owner_user_id = :'owner'
          and ${ownedResearchTaskPredicate()}`,
      { id: taskId, owner }
    );
  } else {
    rows = await queryRows(
      "select task_id::text as task_id, topic, prompt, status, checkpoint, created_at::text as created_at, updated_at::text as updated_at from public.research_tasks where task_id = :'id'",
      { id: taskId }
    );
  }
  const task=rows[0];
  if(!task)return null;
  const {currentTaskCheckpoint}=await import('./studio-task-material-read');
  const checkpoint=await currentTaskCheckpoint(readJsonColumn<Record<string,unknown>>(task.checkpoint,{}),sessionToken);
  return {...task,checkpoint:typeof task.checkpoint==='string'?JSON.stringify(checkpoint):checkpoint};
}

export async function getTaskEvents(taskId: string, ownerUserId: string) {
  // REV-G1-04-01：事件 payload 为私有数据，只按 Task→Project→Owner 带范围读取。
  const owner = canonicalActorId(ownerUserId);
  if (!owner || !isResearchUuid(taskId)) return [];
  return queryRows(
    `select e.id::text as id, e.stage, e.event, e.payload, e.created_at::text as created_at
       from public.research_events e
       join public.research_tasks t on t.task_id = e.task_id
      where e.task_id = :'id' and t.owner_user_id = :'owner'
        and ${ownedResearchTaskPredicate()}
      order by e.created_at asc`,
    { id: taskId, owner }
  );
}

/** 既有研究任务回执投影（public.study_asset_receipts，只读、按 Owner 路由调用）。 */
export async function getTaskReceipts(taskId: string, ownerUserId?: string) {
  if (ownerUserId === undefined) {
    return queryRows(
      "select receipt_id::text as receipt_id, kind, stage, tool_id, cost, output_locator, status, created_at::text as created_at from public.study_asset_receipts where task_id = :'id' order by created_at asc",
      { id: taskId }
    );
  }
  const owner = canonicalActorId(ownerUserId);
  if (!owner || !isResearchUuid(taskId)) return [];
  return queryRows(
    `select r.receipt_id::text as receipt_id, r.kind, r.stage, r.tool_id, r.cost, r.output_locator, r.status, r.created_at::text as created_at
       from public.study_asset_receipts r
       join public.research_tasks t on t.task_id = r.task_id
      where r.task_id = :'id' and t.owner_user_id = :'owner'
        and ${ownedResearchTaskPredicate()}
      order by r.created_at asc`,
    { id: taskId, owner }
  );
}

export type ResearchUserState = "PAUSED" | "STOPPED";

export type ResearchUserControlResult =
  | { ok: true; userState: ResearchUserState; replayed: boolean }
  | { ok: false; reason: "task_not_accessible" | "task_not_hold" | "task_stopped" | "task_checkpoint_invalid" | "task_state_conflict" };

/**
 * WP-G1-04：用户主动 PAUSE/STOP 与系统 HOLD 分离（B3 §11.5.11.3 B）。
 * 只接受 Owner 本人、ACTIVE 项目内的 HOLD 任务；在安全 Checkpoint 边界写入
 * userState 并追加真实 ResearchEvent（user_paused / user_stopped），不动 status 枚举。
 * STOP 为非破坏性终态：保留历史，resume 永久拒绝；重复请求幂等回放、不重复写事件。
 */
export async function setResearchTaskUserState(
  taskId: string,
  actorUserId: string,
  nextState: ResearchUserState
): Promise<ResearchUserControlResult> {
  const actor = canonicalActorId(actorUserId);
  if (!actor || !isResearchUuid(taskId)) return { ok: false, reason: "task_not_accessible" };
  const rows = await queryRows(
    `select t.status, t.checkpoint
       from public.research_tasks t
      where t.task_id = :'id' and t.owner_user_id = :'owner'
        and ${ownedResearchTaskPredicate()}`,
    { id: taskId, owner: actor }
  );
  if (rows.length !== 1) return { ok: false, reason: "task_not_accessible" };
  let saved: Record<string, unknown>;
  try { saved = readJsonColumn<Record<string, unknown>>(rows[0].checkpoint, {}); }
  catch { return { ok: false, reason: "task_checkpoint_invalid" }; }
  if (!saved || typeof saved !== "object" || Array.isArray(saved))
    return { ok: false, reason: "task_checkpoint_invalid" };
  const current = saved.userState;
  if (current === "STOPPED") {
    return nextState === "STOPPED"
      ? { ok: true, userState: "STOPPED", replayed: true }
      : { ok: false, reason: "task_stopped" };
  }
  if (String(rows[0].status ?? "") !== "hold") return { ok: false, reason: "task_not_hold" };
  if (current === nextState) return { ok: true, userState: nextState, replayed: true };
  const next = { ...saved, userState: nextState, userStateAt: new Date().toISOString(), userStateBy: actor };
  const updated = await queryRows(
    `update public.research_tasks
        set checkpoint = :'next'::jsonb, updated_at = now()
      where task_id = :'id' and owner_user_id = :'owner'
        and status = 'hold' and checkpoint = :'expected'::jsonb
      returning task_id`,
    { id: taskId, owner: actor, next: JSON.stringify(next), expected: JSON.stringify(saved) }
  );
  if (updated.length !== 1) return { ok: false, reason: "task_state_conflict" };
  await addEvent(taskId, "studio", nextState === "PAUSED" ? "user_paused" : "user_stopped", {
    actor_user_id: actor,
    user_state: nextState,
    at: next.userStateAt,
    previous_user_state: current ?? null,
    ...(nextState === "STOPPED" ? { terminal: true } : {}),
  });
  return { ok: true, userState: nextState, replayed: false };
}

export function pauseResearchTask(taskId: string, actorUserId: string) {
  return setResearchTaskUserState(taskId, actorUserId, "PAUSED");
}

export function stopResearchTask(taskId: string, actorUserId: string) {
  return setResearchTaskUserState(taskId, actorUserId, "STOPPED");
}

export async function getTaskStageEvents(taskId: string, stage: string) {
  return queryRows(
    "select id::text as id, stage, event, payload, created_at::text as created_at from public.research_events where task_id = :'id' and stage = :'stage' order by created_at asc",
    { id: taskId, stage }
  );
}
