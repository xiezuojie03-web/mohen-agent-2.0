"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { AgentDecision, Material } from "@mohen/agent-runtime";
import { humanEpistemic } from "../experience/jinze-water-net/humanLabels";
import type { Beat, DirectorPlan, WorkPanels } from "../../lib/studio-creation";
import { STAGE_LABELS, deriveActiveStage, deriveUGates } from "../../lib/studio-ugates";
import { notifyWorkfaceContextChange, registerWorkfaceAdapterIfAbsent } from "../lib/mohen/adapter-contract";
import type { TypedRefV1 } from "../lib/mohen/types";
import { useMohenHost } from "../lib/mohen/host-context";
import { isDemoMode } from "../lib/mohen/demo/demo-session";
import { DEMO_WORKBENCH_DISCLAIMER, demoFetch, readStudioDemoSnapshot, setDemoStudioDirectionReturned } from "../lib/mohen/demo/workface-demo-api";

type StudioProject = {project_id:string;project_title:string;research_scope?:unknown};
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

// E-06（B3 §11.5.6 / PDW-00 §9.2.1）：Studio 不实例化局部 Agent、第二消息线程或常驻聊天区。
// 这里只保留「当前研究委托」的单次回执（委托原话、研究判断、缺口、材料、任务编号），
// 不保存对话双方消息，也不构成与全局墨痕并列的第二个协作身份。
type DelegationReceipt = {
  brief: string;
  judgement?: string;
  materials?: Material[];
  gaps?: string[];
  clarify?: string | null;
  degraded?: boolean;
  taskRef?: string;
};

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

function ColumnHead({ no, title, desc }: { no: string; title: string; desc: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 9,
        padding: "2px 2px 8px",
        borderBottom: "1px solid #e2ddd1",
      }}
    >
      <span
        style={{
          background: "#1f3a2d",
          color: "#fff",
          width: 22,
          height: 22,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          fontSize: 12,
          flexShrink: 0,
        }}
      >
        {no}
      </span>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <strong style={{ fontSize: 13, color: "#17201d" }}>{title}</strong>
        <span style={{ fontSize: 11, color: "#6b746f" }}>{desc}</span>
      </div>
    </div>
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
          intent: "creation",
          purpose: "studio_work",
          scope: [STAGE_LABELS[stageRef.current] ?? "委托"],
          returnAnchor: { surface: "studio", path: "/studio" },
          updatedAt: new Date().toISOString(),
        };
      },
      getAllowedActions: () => [],
      getReturnAnchor: () => ({ surface: "studio", path: "/studio" }),
      subscribeTaskState: () => () => {},
    });
  }, []);
  // Owner 决定：研究「项目」对用户隐形。页面不再要求选择或命名项目；用户发出第一句话时
  // 由后台自动建立一份研究底稿并绑定本次创作，界面只把它当作「以往研究档案」在抽屉里可见。
  const [projects,setProjects]=useState<StudioProject[]>([]);
  const [projectId,setProjectId]=useState("");
  projectIdRef.current = projectId;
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
      let restored:{taskId:string;status:"done"|"hold";prompt:string;decision:AgentDecision|null;materialsPending:boolean}|null=null;
      let priorProduction:StudioProductionReadback|null=null;
      if (task) {
        const statusResponse=await apiFetch(`/api/studio/research-tasks/${encodeURIComponent(task.task_id)}/status`,{cache:"no-store"});
        const statusBody=await statusResponse.json() as {ok?:boolean;task?:{
          task_id?:string;prompt?:string;status?:string;checkpoint?:unknown
        }};
        if (!statusResponse.ok || !statusBody.ok || !statusBody.task || statusBody.task.task_id!==task.task_id)
          throw new Error("无法确认历史任务的当前资格和项目归属。");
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
          prompt:statusBody.task.prompt??task.prompt,decision:validDecision,materialsPending:!validDecision};
        const prodResponse=await apiFetch(`/api/studio/research-tasks/${encodeURIComponent(task.task_id)}/production`,{cache:"no-store"});
        if (prodResponse.ok) {
          const p=await prodResponse.json() as {ok?:boolean;production?:StudioProductionReadback|null};
          if(p.ok&&p.production)priorProduction=p.production;
        }
      }
      if (!startNewConversation()) return;
      setProjectId(project.project_id);
      if (restored) {
        lastTaskIdRef.current=restored.taskId;
        setCurrentResearch({taskId:restored.taskId,status:restored.status,materialsPending:restored.materialsPending});
        setDelegation({
          brief: restored.prompt,
          judgement: restored.decision?.mohenLine ?? "已恢复这份研究任务的原始问题。历史材料尚未通过当前读取复核，不能直接作为合格知识使用。",
          ...(restored.decision
            ? { materials: restored.decision.materials, gaps: restored.decision.gaps, clarify: restored.decision.clarifyQuestion }
            : { gaps: ["需要重新核对来源、权利和独立知识资格"] }),
          taskRef: restored.taskId,
        });
        setProduction(priorProduction);
        setResumeD01Eligible(false);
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
  const [plans, setPlans] = useState<{ planId: string; planA: DirectorPlan; planB: DirectorPlan; facts: string[]; brief: string } | null>(null);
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
  const submitLock = useRef(false);
  const creationRequests = useRef(new Map<string, string>());
  const [savedWork, setSavedWork] = useState<{ workId: string; revisionId: string; snapshot: string } | null>(null);
  const [submitted, setSubmitted] = useState(false);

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
  }, [demoActive]);

  // 生产进度（委托后异步 D00–D05 生产，轮询 control.production_runs）
  const [production, setProduction] = useState<StudioProductionReadback | null>(null);
  const [resumeD01Eligible, setResumeD01Eligible] = useState(false);
  // 下一阶段只有在其前置门确为 CURRENT 时才由服务端给出；缺省即不可续跑。
  const [resumeFromStage, setResumeFromStage] = useState<string | null>(null);
  const [currentResearch, setCurrentResearch] = useState<{ taskId: string; status: "done" | "hold"; materialsPending?: boolean } | null>(null);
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
  const [privateSources, setPrivateSources] = useState<Array<{
    original_id:string;file_name:string;sha256:string;content_type:string;
    registration_state:"BOUND"|"UNBOUND";source_version_id:string|null;
  }>>([]);
  const [sourceChoice,setSourceChoice]=useState("");
  const [sourcePage,setSourcePage]=useState("");
  const [sourceReadError,setSourceReadError]=useState<string|null>(null);
  const acquiredOriginalId = sourceAcquisition?.taskId === currentResearch?.taskId ? sourceAcquisition?.originalId : undefined;
  useEffect(()=>{
    if(!projectId || !currentResearch){setPrivateSources([]);setSourceChoice("");setSourceReadError(null);return;}
    const controller=new AbortController();
    setPrivateSources([]);setSourceChoice("");setSourceReadError(null);
    void(async()=>{
      try{
        const response=await apiFetch(`/api/studio/attachments?project_id=${encodeURIComponent(projectId)}`,{
          cache:"no-store",signal:controller.signal
        });
        const body=await response.json() as {ok?:boolean;originals?:Array<{
          original_id:string;file_name:string;sha256:string;content_type:string;
          registration_state:"BOUND"|"UNBOUND";source_version_id:string|null;
        }>};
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
  },[projectId,currentResearch?.taskId,acquiredOriginalId]);
  const productionPollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => {
    if (productionPollRef.current !== null) clearInterval(productionPollRef.current);
  }, []);
  function stopProductionPoll() {
    if (productionPollRef.current !== null) clearInterval(productionPollRef.current);
    productionPollRef.current = null;
  }

  // 画面候选素材（从资产台账取的 verified 素材，预览阶段展示）
  const [mediaCandidates, setMediaCandidates] = useState<Array<{ title: string; license: string; author: string; intendedUse: string }> | null>(null);

  const [mediaError, setMediaError] = useState<string | null>(null);

  useEffect(() => {
    if (!savedWork) { setMediaCandidates(null); setMediaError(null); return; }
    const controller = new AbortController();
    setMediaCandidates(null); setMediaError(null);
    void (async () => {
      try {
        const response = await apiFetch(`/api/studio/works/${savedWork.workId}/media-candidates`, {cache:"no-store",signal:controller.signal});
        const body = await response.json();
        if (!response.ok || body.ok !== true || !Array.isArray(body.assets)) throw new Error();
        if (!controller.signal.aborted) setMediaCandidates(body.assets);
      } catch { if (!controller.signal.aborted) setMediaError("素材目录暂不可读；未选择或替换任何素材。"); }
    })();
    return () => controller.abort();
  }, [savedWork?.workId]);

  // S-04：版本历史 / 正文编辑 / 恢复（Demo 投影；Live 属 H-08 专业 HOLD）。
  const [revisionList, setRevisionList] = useState<StudioRevisionView[] | null>(null);
  const [revisionError, setRevisionError] = useState<string | null>(null);
  const [editBody, setEditBody] = useState("");
  const [editBusy, setEditBusy] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState<string | null>(null);
  const [diffBaseNo, setDiffBaseNo] = useState<number | null>(null);

  useEffect(() => {
    if (!savedWork) { setRevisionList(null); setRevisionError(null); setEditBody(""); setDiffBaseNo(null); return; }
    if (!demo) { setRevisionList(null); setRevisionError("真实修订历史读取/恢复属 H-08 专业 HOLD，本工作面未授权变更。"); return; }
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

  async function reloadRevisions(workId: string) {
    const response = await apiFetch(`/api/studio/works/${encodeURIComponent(workId)}/revisions`, { cache: "no-store" });
    const body = await response.json() as { ok?: boolean; revisions?: StudioRevisionView[] };
    if (response.ok && body.ok === true && Array.isArray(body.revisions)) {
      setRevisionList(body.revisions);
      const current = body.revisions[body.revisions.length - 1];
      if (current) setEditBody(current.bodyText);
    }
  }

  async function saveNewRevision() {
    if (!savedWork || editBusy) return;
    setEditBusy(true);
    setRestoreMsg(null);
    try {
      const res = await apiFetch(`/api/studio/works/${encodeURIComponent(savedWork.workId)}/revisions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body_text: editBody }),
      });
      const body = await res.json() as { ok?: boolean; revisionId?: string; revisionNo?: number };
      if (body.ok !== true || typeof body.revisionId !== "string" || !body.revisionId) throw new Error();
      setSavedWork((prev) => (prev ? { ...prev, revisionId: body.revisionId as string } : prev));
      setRestoreMsg(`已保存第 ${body.revisionNo} 版（旧正文不可覆盖）。`);
      await reloadRevisions(savedWork.workId);
    } catch { setRestoreMsg("保存新版本失败，原修订已保留。"); }
    finally { setEditBusy(false); }
  }

  async function restoreRevision(revisionId: string) {
    if (!savedWork) return;
    setRestoreMsg(null);
    try {
      const res = await apiFetch(`/api/studio/works/${encodeURIComponent(savedWork.workId)}/restore`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ revision_id: revisionId }),
      });
      const body = await res.json() as { ok?: boolean; revisionId?: string; revisionNo?: number };
      if (body.ok !== true || typeof body.revisionId !== "string" || !body.revisionId) throw new Error();
      setSavedWork((prev) => (prev ? { ...prev, revisionId: body.revisionId as string } : prev));
      setRestoreMsg(`已恢复到新修订 ${body.revisionNo}（历史正文未覆盖）。`);
      await reloadRevisions(savedWork.workId);
    } catch { setRestoreMsg("恢复失败，原修订未受影响。"); }
  }

  async function ask(q: string) {
    const text = q.trim();
    if (!text || busy || projectBusy || submitLock.current) return;
    stopProductionPoll();
    setCurrentResearch(null);
    setSourceChoice("");setSourcePage("");
    lastTaskIdRef.current = null;
    setProduction(null);
    setResumeD01Eligible(false);
    setProductionError(null);
    setDelegation({ brief: text });
    setBriefDraft("");
    setBusy(true);
    try {
      // 用户不选项目：第一句话时后台自动建立研究底稿并绑定本次创作。
      const activeProjectId = projectId || await ensureProject(text);
      if (!activeProjectId) return;
      const fingerprint=JSON.stringify({projectId:activeProjectId,prompt:text,topic:"generic"});
      if(requestAttempt.current?.fingerprint!==fingerprint)
        requestAttempt.current={fingerprint,id:crypto.randomUUID()};
      const res = await apiFetch("/api/studio/research-tasks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt: text, topic: "generic", project_id: activeProjectId, idempotency_key: requestAttempt.current.id }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        degraded?: boolean;
        decision?: AgentDecision;
        task_id?: string;
        status?: 'done'|'hold';
        hold_reason?: string;
        missing_requirements?: string[];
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
      if (res.ok && json.ok && json.task_id) {
        lastTaskIdRef.current = json.task_id;
        if (json.status === "done" || json.status === "hold")
          setCurrentResearch({ taskId: json.task_id, status: json.status });
      }
      if (res.ok && json.ok && json.status === 'hold') {
        const missing:Record<string,string>={
          REAL_PROVIDER_UNAVAILABLE:'研究模型尚未接通',
          SOURCE_ACQUISITION_UNAVAILABLE:'合法来源获取服务尚未接通',
          AGENT_QUALIFICATION_CONTEXT_REQUIRED:'当前研究用途的知识读取资格尚未配置',
          PERSISTENT_TOOL_LEDGER_REQUIRED:'需要持久研究委托与预算核准',
          PROVIDER_UNDERSTANDING_NOT_VERIFIED:'研究模型未返回可核实的理解结果',
          SOURCE_OR_QUALIFICATION_UNAVAILABLE:'来源获取或当前知识资格服务暂时不可用，有限结果已保留',
        };
        setDelegation({
          brief: text,
          judgement: "委托已保存，研究暂停，尚未完成。",
          taskRef: json.task_id,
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
        setDelegation({ brief: text, judgement: "这一下没接上，可以再问一次。" });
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
      });
      // ST-01 saves research/brief only. ST-04 is a separate Creator action:
      // never infer that production has started from the research response.
    } catch {
      setDelegation({ brief: text, judgement: "这一下没接上，可以再问一次。" });
    } finally {
      setBusy(false);
    }
  }

  const [canRequestUnderstandingRecovery, setCanRequestUnderstandingRecovery] = useState<string | null>(null);

  async function continueResearch(recoverUnderstanding = false) {
    if (busy || currentResearch?.status !== "hold") return;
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
      const {task} = await status.json() as {task?:{task_id?:string;status?:string;checkpoint?:unknown}};
      const raw = task?.checkpoint;
      const checkpoint = (typeof raw === "string" ? JSON.parse(raw) : raw) as
        {decision?:AgentDecision;materialRead?:{state?:string}} | undefined;
      const decision = checkpoint?.decision;
      if (!status.ok || task?.task_id !== taskId || task.status !== "done") {
        setResumeNotice("续跑已提交，请通过资料台重新打开本项目，核对最新状态。");
        return;
      }
      const materialsPending = checkpoint?.materialRead?.state === "HOLD" || !decision?.mohenLine;
      setCurrentResearch({taskId,status:"done",materialsPending});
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
            resume_d01_eligible?: boolean;
            resume_from_stage?: string | null;
          };
          if (!response.ok || !body.ok || !body.production) {
            stopProductionPoll();
            setProduction({ status: "UNKNOWN", current_stage: null });
            setProductionError("暂时无法复核真实生产状态；不能将其记作成功，请在任务记录中核查回执。");
            return;
          }
          setProduction(body.production);
          setResumeD01Eligible(body.resume_d01_eligible === true);
          setResumeFromStage(typeof body.resume_from_stage === "string" ? body.resume_from_stage : null);
          if (body.production.status !== "RUNNING") stopProductionPoll();
        } catch {
          stopProductionPoll();
          setProduction({ status: "UNKNOWN", current_stage: null });
          setProductionError("生产状态读取失败，结果尚未核实；已保存的研究记录不会因此丢失。");
        }
      })();
    }, 2000);
  }

  async function requestFormalProduction(endStage?: "D00", fromStage?: "D01" | "D02" | "D03" | "D04" | "D05") {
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
          ...(targetStage ? {to_stage:targetStage} : {}),...(fromStage ? {from_stage:fromStage} : {})}),cache: "no-store",
      });
      const result = (await response.json()) as { ok?: boolean; run_id?: string; reason?: string };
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
        };
        if(result.run_id){
          setProduction({ status: "UNKNOWN", current_stage: null });
          pollProduction(taskId);
        }
        const operation = result.run_id ? "已登记运行，正在核对回执" : "正式生产未启动";
        setProductionError(`${operation}：${reasons[result.reason ?? ""] ?? result.reason ?? "受控生产前提不满足"}。研究委托与已有资料仍保留。`);
        return;
      }
      setProduction({ status: "RUNNING", current_stage: null });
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

  const canGeneratePlans = currentResearch?.status === "done" && !currentResearch.materialsPending && Boolean(lastUserBrief);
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
      };
      if (res.ok && json.ok && json.planA && json.planB && json.plan_id) {
        setNeedsAuthorization(false);
        setDirectionReturned(false);
        setPlans({ planId: json.plan_id, planA: json.planA, planB: json.planB, facts: json.facts ?? [], brief });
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
      const json = (await res.json()) as { ok?: boolean; beats?: Beat[] };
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
        setPlansError("采纳失败，原作品已保留，可以重试。");
      }
    } catch {
      setPlansError("采纳失败，原作品已保留，可以重试。");
    } finally {
      setDirecting(false);
    }
  }

  async function submitWork() {
    const title = workTitle.trim();
    if (submitLock.current || generating || directing || busy) return;

    // 前置校验：未填标题 / 未选定方案并生成分镜时，明确提示，不静默。
    if (!title) {
      setSubmitMsg("请先给作品起个标题。");
      setSubmitErr(true);
      return;
    }
    if (!selectedPlan || !adoptedPlanId || !beats || beats.length === 0) {
      setSubmitMsg("请先在上面选定一个方向并生成分镜，再提交。");
      setSubmitErr(true);
      return;
    }

    submitLock.current = true;
    setSubmitBusy(true);
    setSubmitMsg(null);
    setSubmitErr(false);
    const content = {
      brief: adoptedBrief,
      plan: adoptedDefinition,
      beats: beats ?? [],
    };
    const snapshot = JSON.stringify({ title, content });
    let saved = savedWork;
    try {
      if (saved && saved.snapshot !== snapshot) {
        setSubmitMsg("内容已更改，请先保存新版本再提交；原作品已保留。");
        setSubmitErr(true);
        return;
      }
      if (!saved) {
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
        saved = { workId: created.work_id, revisionId: created.revision_id, snapshot };
        setSavedWork(saved);
      }
      // 保存并提交同一导演来源修订；初始草稿不能直接送审。
      const revisionRes = await apiFetch(`/api/studio/works/${saved.workId}/revisions`, {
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
      saved = { ...saved, revisionId: revision.revisionId };
      setSavedWork(saved);

      const res = await apiFetch(`/api/works/${saved.workId}/submit`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ revision_id: saved.revisionId }),
      });
      if (!res.ok) throw new Error("submission_unavailable");
      const result = await res.json() as { ok?: boolean; work_id?: string; revision_id?: string; status?: string };
      if (result.ok !== true || result.work_id !== saved.workId ||
          result.revision_id !== saved.revisionId || result.status !== "submitted") throw new Error("submission_not_acknowledged");
      setSubmitMsg("已提交审核，运营负责人会在后台处理。");
      setSubmitErr(false);
      setSubmitted(true);
    } catch {
      setSubmitMsg(saved ? "投稿暂未成功，已创建的作品已保留，可以重试。" : "创建作品失败，请重试。");
      setSubmitErr(true);
    } finally {
      submitLock.current = false;
      setSubmitBusy(false);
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
    setSubmitted(false);
    setSavedWork(null);
    setProduction(null);
    setResumeD01Eligible(false);
    setMediaCandidates(null);
    creationRequests.current.clear();
    return true;
  }

  // S-01：五阶段与 U0—U4 全部由真实页面状态派生；页面打开不算确认，高亮不代表知识资格通过。
  const userSentDelegation = Boolean(delegation?.brief);
  const researchHold = currentResearch?.status === "hold";
  const gates = deriveUGates({
    userSentDelegation,
    researchHold,
    directionRequested: Boolean(plans) || generating || needsAuthorization,
    directionAdopted: adoptedPlanId !== null,
    directionReturned,
    versionSaved: savedWork !== null,
    submitted,
  });
  const activeStage = deriveActiveStage({
    userSentDelegation,
    researchHold,
    directionRequested: Boolean(plans) || generating || needsAuthorization,
    directionAdopted: adoptedPlanId !== null,
    directionReturned,
    versionSaved: savedWork !== null,
    submitted,
    plansExist: Boolean(plans),
    beatsExist: Boolean(beats?.length),
  });
  const nextGate = gates.find((g) => g.status === "pending" || g.status === "rejected") ?? null;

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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("sources");
  const drawerTitleRef = useRef<HTMLHeadingElement | null>(null);
  stageRef.current = stage;
  revisionRef.current = savedWork ? { workId: savedWork.workId, revisionId: savedWork.revisionId } : null;
  const currentProject = projects.find((p) => p.project_id === projectId) ?? null;
  const openDrawer = (tab: DrawerTab) => {
    setDrawerTab(tab);
    setDrawerOpen(true);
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

      <main
        id="studioStageRoot"
        className="studio__stage-root"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={`studio-stage-tab-${stage}`}
        aria-live="polite"
      >

        {stage === 0 && (
        <section className="studio__stage-panel studio__col--chat" aria-label={STAGE_ARIA[0]} data-stage="0" data-legacy-col="chat">
          <div className="studio__chat-top">
            <ColumnHead no="①" title="创作委托" desc="想做什么，直接说" />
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
              <strong>{userSentDelegation ? "委托已确认，可以进入研究" : "先说明你想创作什么历史作品"}</strong>
              <span>发出第一句委托才算确认；打开页面或切换阶段都不算。</span>
            </div>
            <div className="studio__gate-strip-actions">
              <button type="button" className="studio__ghost-btn" disabled={!userSentDelegation}
                onClick={() => { setStagePinned(true); setStage(1); }}>
                进入研究
              </button>
            </div>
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
          {resumeNotice&&<p role="status" className="studio__drawer-note">{resumeNotice}</p>}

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
        <section className="studio__stage-panel studio__col--research" aria-label={STAGE_ARIA[1]} data-stage="1" data-legacy-col="research">
          <ColumnHead no="②" title="墨痕在研究什么" desc="查到什么、缺什么、能不能往下走" />

          {/* B3 §11.5.2 第5条「阶段决策条」：只显示本阶段最关键的待用户决定与依据边界。 */}
          <div className="studio__gate-strip" role="group" aria-label="研究阶段决策">
            <div className="studio__gate-strip-main">
              <small>U1 · 研究充分性（{gates[1].statusLabel}）</small>
              <strong>
                {researchHold ? "研究仍在暂停：先继续原委托" : "接受当前证据边界，进入认识"}
              </strong>
              <span>接受证据边界不等于来源资格或权利 PASS，也不代表事实已经被证明。</span>
            </div>
            <div className="studio__gate-strip-actions">
              <button
                type="button"
                className="studio__ghost-btn"
                disabled={!canGeneratePlans || busy || submitBusy || generating || directing}
                onClick={() => void generatePlans()}
              >
                {generating ? "构思中…" : "生成方案"}
              </button>
            </div>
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
              {currentResearch.status === "hold"
                ? <>
                    <p role="status" className="studio__drawer-note">研究委托仍处于暂停状态。前提就绪后，可继续原委托。</p>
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
            </div>
          )}

        </section>
        )}

        {stage === 2 && (
        <section className="studio__stage-panel studio__col--research" aria-label={STAGE_ARIA[2]} data-stage="2" data-legacy-col="research">
          <ColumnHead no="③" title="墨痕给的两种方向" desc="比较、采纳、或退回研究补证" />

          <div className="studio__gate-strip" role="group" aria-label="认识阶段决策">
            <div className="studio__gate-strip-main">
              <small>U2 · 认识与方向确认（{gates[2].statusLabel}）</small>
              <strong>{adoptedPlanId ? "方向已采纳，可进入创作" : "比较两种方向，采纳其中一种"}</strong>
              <span>选择方向不等于事实被证明；未采纳的方案保留，不被删除。</span>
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
          <div className="studio__panel">
            <div className="studio__panel-head">
              <h2>墨痕给的两种方向</h2>
              <button
                className="studio__ghost-btn"
                disabled={!canGeneratePlans || busy || submitBusy || generating || directing}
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
                  ? "这份研究仍在暂停。继续原委托并取得研究结果后，才能生成导演方案。"
                  : currentResearch?.materialsPending
                    ? "来源和材料核验后，可以生成导演方案。"
                    : "研究完成后，可以在这里生成并比较两种导演方案。"}
              </div>
            )}

            {generating && <div className="studio__typing">墨痕在构思两种方案…</div>}

            {plans && (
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
                </button>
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
        <section className="studio__stage-panel studio__col--work" aria-label={STAGE_ARIA[3]} data-stage="3" data-legacy-col="work">
          <ColumnHead no="④" title="你的作品" desc="分镜、画面与版本都在这里" />

          <div className="studio__gate-strip" role="group" aria-label="创作阶段决策">
            <div className="studio__gate-strip-main">
              <small>U3 · 作品版本确认（{gates[3].statusLabel}）</small>
              <strong>{beats?.length ? `当前 ${beats.length} 章，可在交付阶段形成不可变修订` : "先采纳方向，墨痕才会写出分镜"}</strong>
              <span>版本确认不等于交付；恢复旧版本必须生成新修订，不覆盖历史正文。</span>
            </div>
            <div className="studio__gate-strip-actions">
              <button type="button" className="studio__ghost-btn" disabled={!beats?.length}
                onClick={() => { setStagePinned(true); setStage(4); }}>
                进入交付
              </button>
            </div>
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
                {mediaCandidates.map((m) => (
                  <div className="studio__media" key={m.title}>
                    <div className="studio__media-title">{m.title}</div>
                    <div className="studio__media-meta">{m.license || "许可待核"} · {m.author || "作者待核"}</div>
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
                {restoreMsg && <p className="studio__gap" role="status">{restoreMsg}</p>}
              </>
            )}
          </div>
          )}

        </section>
        )}

        {stage === 4 && (
        <section className="studio__stage-panel studio__col--work" aria-label={STAGE_ARIA[4]} data-stage="4" data-legacy-col="work">
          <ColumnHead no="⑤" title="交付预检" desc="精确版本、权利与资格都列在这里" />

          {/* B3 §11.5.3 U4：提交只授权受控提交，不等于 Admin 审核、Reviewer/Gate 通过或公开发布。 */}
          <div className="studio__panel">
            <h2>本次交付对象</h2>
            {savedWork ? (
              <ul className="studio__drawer-list">
                <li>作品编号：{savedWork.workId}</li>
                <li>精确修订：{savedWork.revisionId}</li>
                <li>修订快照：{savedWork.snapshot}</li>
              </ul>
            ) : (
              <p className="studio__drawer-note">
                还没有保存过不可变修订。先在「创作」阶段确认结构并保存版本，才具备可提交的精确对象。
              </p>
            )}
            <p className="studio__drawer-note">
              权利与资格：来源逐项使用权、媒资逐动作许可与 G0—G5 独立资格由各自服务核验；本页不代替 Gate 决定，也不能在前置缺失时提交。
            </p>
            <p className="studio__drawer-note">
              提交被受理后，Admin 的独立审核、Owner 责任确认与 Operator 发布仍是各自独立的后续环节。
            </p>
          </div>

          <div className="studio__submit">
            <input
              className="studio__submit-input"
              placeholder="给这部作品起个标题"
              disabled={!hasWorkDraft || submitBusy}
              value={workTitle}
              onChange={(e) => setWorkTitle(e.target.value)}
              aria-label="作品标题"
            />
            <button
              className="studio__action studio__action--primary"
              disabled={!hasWorkDraft || !workTitle.trim() || submitBusy || busy || generating || directing}
              onClick={() => void submitWork()}
            >
              {submitBusy ? "提交中…" : "提交审核"}
            </button>
          </div>
          {submitMsg && (
            <div className="studio__submit-msg" style={{ color: submitErr ? "#b0413e" : "#2f6b4f", fontWeight: 600 }}>
              {submitMsg}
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
                    资产正文与 13 类身份按 studio.asset_heads / asset_revisions 真源读取，本工作面当前未接入该只读投影，
                    因此这里不列出任何资产条目，也不以研究材料冒充实物资产。
                  </p>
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

