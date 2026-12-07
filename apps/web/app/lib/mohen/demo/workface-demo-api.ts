// STC-03 S10/A11（B3 §11.5.5、§11.6.7）：Studio/Admin 的 Demo 唯一本地请求分流。
// DEMO 模式返回版本化 Fixture 响应并把领域状态写入 DemoSession；绝不调用 /api/**。
// LIVE 模式原样委托浏览器 fetch，不创建第二 Project/WorkRevision/GovernanceTask 真源。
import type { AgentDecision, Material } from "@mohen/agent-runtime";
import type { Beat, DirectorPlan, WorkPanels } from "../../../../lib/studio-creation";
import { DEMO_DISCLAIMER, DEMO_TYPED_REFS } from "./demo-fixtures";
import { isDemoMode, readDemoSession, updateDemoSession } from "./demo-session";
import type { DemoActorRole } from "../types";

const STUDIO_STATE_VERSION = 1;
const ADMIN_STATE_VERSION = 1;

type JsonRecord = Record<string, unknown>;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function requestPath(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return `${input.pathname}${input.search}`;
  return new URL(input.url, typeof window === "undefined" ? "http://localhost" : window.location.origin).pathname +
    new URL(input.url, typeof window === "undefined" ? "http://localhost" : window.location.origin).search;
}

function requestBody(init?: RequestInit): JsonRecord {
  const body = init?.body;
  if (typeof body !== "string") return {};
  try {
    const parsed = JSON.parse(body) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as JsonRecord : {};
  } catch {
    return {};
  }
}

function asRecord(value: unknown): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? value as JsonRecord : {};
}

/** Studio Demo 领域状态；仅存 sessionStorage 中的 DemoSession，不落数据库。 */
interface DemoStudioState {
  version: number;
  projects: Array<{ project_id: string; project_title: string; research_scope?: unknown }>;
  tasks: Array<{ task_id: string; project_id: string; prompt: string; status: "done" | "hold" }>;
  decisions: Record<string, AgentDecision>;
  sourceSelections: Record<string, { candidates: Array<{ id: string; title: string; provider: string }>; selectedId: string | null; originalId?: string }>;
  plans: Record<string, { planId: string; planA: DirectorPlan; planB: DirectorPlan; facts: string[]; brief: string }>;
  beats: Record<string, Beat[]>;
  panels: Record<string, WorkPanels>;
  works: Record<string, { workId: string; revisionId: string; snapshot: string; content: JsonRecord; submitted: boolean }>;
  activeProjectId: string | null;
  activeTaskId: string | null;
  activePlanId: string | null;
  selectedPlan: "A" | "B" | null;
  activeWorkId: string | null;
  /** S-02：U2 认识方向被用户拒绝返回（取消比较）的持久标记，供刷新恢复 U 门状态。 */
  directionReturned: boolean;
}

const DEMO_STUDIO_MATERIALS = [
  {
    id: "demo:material/wanan-bridge",
    kind: "source",
    epistemic: "FACT_EVIDENCED",
    snippet: "演示线索：万安桥在地方记载中与寺院空间相邻。",
    sourceRef: "demo:source/jinze-gazetteer/bridge",
  },
  {
    id: "demo:material/puji-bridge",
    kind: "source",
    epistemic: "CANDIDATE",
    snippet: "演示线索：普济桥的年代与修缮记录仍需逐条核对。",
    sourceRef: "demo:source/jinze-gazetteer/puji",
  },
  {
    id: "demo:material/temple-relation",
    kind: "relation",
    epistemic: "INTERPRETIVE",
    snippet: "演示解释：桥—寺关系可追问，但未被演示Fixture当作已签发史实。",
    sourceRef: "demo:source/relation-note/bridge-temple",
  },
] as unknown as Material[];

function demoDecision(brief: string): AgentDecision {
  return {
    understanding: {},
    materials: DEMO_STUDIO_MATERIALS,
    engineIntent: "research",
    primaryStage: "D00",
    secondaryStage: null,
    focus: ["bridge", "temple"],
    verdict: "partial",
    mohenLine: `演示研究：已围绕「${brief}」形成可回退线索；桥与寺院的关系仍需真实来源与独立资格核验。`,
    gaps: ["演示Fixture不提供真实原件字节与G0—G5资格"],
    clarifyQuestion: null,
    evidenceRefs: DEMO_STUDIO_MATERIALS.map((m) => m.id),
  } as unknown as AgentDecision;
}

function initialStudioState(): DemoStudioState {
  const projectId = DEMO_TYPED_REFS.project.id;
  const secondProject = "demo:project/lvqiqiu-river-town";
  const taskId = "demo:research-task/jinze-bridges";
  return {
    version: STUDIO_STATE_VERSION,
    projects: [
      { project_id: projectId, project_title: "演示底稿 · 金泽桥寺", research_scope: { demo: true } },
      { project_id: secondProject, project_title: "演示底稿 · 绿之丘水网", research_scope: { demo: true } },
    ],
    tasks: [
      { task_id: taskId, project_id: projectId, prompt: "寺和桥真的有关系吗？", status: "done" },
    ],
    decisions: { [taskId]: demoDecision("寺和桥真的有关系吗？") },
    sourceSelections: {
      [taskId]: {
        candidates: [
          { id: "demo:candidate/commons-bridge", title: "演示候选 · 古桥图版", provider: "demo" },
          { id: "demo:candidate/gazetteer-page", title: "演示候选 · 方志页", provider: "demo" },
        ],
        selectedId: null,
      },
    },
    plans: {},
    beats: {},
    panels: {},
    works: {},
    activeProjectId: null,
    activeTaskId: null,
    activePlanId: null,
    selectedPlan: null,
    activeWorkId: null,
    directionReturned: false,
  };
}

function readStudioState(): DemoStudioState {
  const stored = asRecord(readDemoSession()?.studioState).version === STUDIO_STATE_VERSION
    ? readDemoSession()?.studioState as DemoStudioState | null
    : null;
  return stored ?? initialStudioState();
}

function writeStudioState(state: DemoStudioState): void {
  updateDemoSession((session) => ({ ...session, studioState: state as unknown as JsonRecord }));
}

function demoPlanA(brief: string): DirectorPlan {
  return {
    angle: `A · 从桥看寺：${brief}`,
    points: ["先呈现桥的空间位置", "再追问寺院与桥的年代关系", "结尾保留未决问题"],
    cover: "演示封面 · 桥",
    motif: "M1",
    directorDecisions: ["不把演示线索写成史实", "保留回退入口"],
  };
}

function demoPlanB(brief: string): DirectorPlan {
  return {
    angle: `B · 从寺看桥：${brief}`,
    points: ["先呈现寺院关系", "再回到桥的证据边界", "结尾说明缺口"],
    cover: "演示封面 · 寺",
    motif: "M2",
    directorDecisions: ["不自动采纳方案", "未选方案继续保留"],
  };
}

function demoBeats(brief: string): Beat[] {
  return [
    { title: "一 · 提出问题", narration: `演示分镜：${brief}`, visual: "桥与寺的空间关系示意（演示）", directorTimecodeMs: 0, provenanceRefs: ["demo:material/wanan-bridge"] },
    { title: "二 · 证据边界", narration: "演示分镜：哪些能证实、哪些仍未知", visual: "证据卡排列（演示）", directorTimecodeMs: 12000, provenanceRefs: ["demo:material/puji-bridge"] },
    { title: "三 · 回到当下", narration: "演示分镜：为何今天仍值得追问", visual: "水道与街区今貌示意（演示）", directorTimecodeMs: 24000, provenanceRefs: ["demo:material/temple-relation"] },
  ];
}

function demoPanels(): WorkPanels {
  return {
    storyStructure: [
      { title: "提出问题", timecode: "00:00", visual: "演示示意" },
      { title: "证据边界", timecode: "00:12", visual: "演示示意" },
      { title: "回到当下", timecode: "00:24", visual: "演示示意" },
    ],
    visualStyle: { style: "演示 · 纸本地图", palette: "teal / paper", shot: "中景" },
    voiceover: { full: "这是一段演示旁白，不代表正式作品。", note: "仅DemoSession" },
    soundtrack: { plan: "低声环境音", note: "仅DemoSession" },
  } as unknown as WorkPanels;
}

/** Admin Demo 领域状态；四队列均为演示投影，Live 空队列不读取它。 */
interface DemoAdminState {
  version: number;
  submitted: Array<{ work_id: string; revision_id: string; title: string; revision_no: string; content: string; created_at: string }>;
  decided: Array<{ work_id: string; revision_id: string; title: string; revision_no: string; content: string; created_at: string; decision_at: string; decision: "CHANGES_REQUESTED" | "APPROVED" | "REJECTED"; published: boolean }>;
  pending: Array<{ work_id: string; revision_id: string; title: string; revision_no: string; content: string; created_at: string }>;
  users: Array<{ user_id: string; email: string; username: string; roles: string[]; status: string; created_at: string }>;
  published: Array<{ work_id: string; revision_id: string; title: string; revision_no?: string | number; published_at?: string }>;
  /** A-02：统一治理任务投影（四队列只读投影，引用原始表主键/版本，不复制决定真源）。 */
  governanceTasks: Array<{
    task_id: string;
    primary_queue: "agent" | "owner" | "independent" | "risk";
    task_type: string;
    source_ref: string;
    source_revision_ref: string | null;
    current_state: string;
    state_version: number;
    allowed_actions: string[];
    created_at: string;
    updated_at: string;
  }>;
  /** A-02：队列迁移事件（每条任务最多一个 primary_queue，迁移必须有事件记录）。 */
  migrationEvents: Array<{ task_id: string; from_queue: string; to_queue: string; at: string; reason: string }>;
}

function initialAdminState(): DemoAdminState {
  const content = JSON.stringify({ beats: demoBeats("演示治理作品") });
  return {
    version: ADMIN_STATE_VERSION,
    submitted: [
      { work_id: "demo:work/governance-bridge", revision_id: "demo:revision/2", title: "演示作品 · 桥与水道", revision_no: "2", content, created_at: "演示时间" },
    ],
    decided: [
      { work_id: "demo:work/approved-town", revision_id: "demo:revision/3", title: "演示作品 · 水乡日常", revision_no: "3", content, created_at: "演示时间", decision_at: "演示时间", decision: "APPROVED", published: false },
    ],
    pending: [
      { work_id: "demo:work/jinze-bridges", revision_id: "demo:revision/2", title: "演示作品 · 金泽桥寺", revision_no: "2", content, created_at: "演示时间" },
      { work_id: "demo:work/water-temple", revision_id: "demo:revision/4", title: "演示作品 · 寺与水道", revision_no: "4", content, created_at: "演示时间" },
    ],
    users: [
      { user_id: "demo:user/owner", email: "demo-owner@mohen.local", username: "演示所有者", roles: ["owner"], status: "active", created_at: "演示时间" },
      { user_id: "demo:user/reviewer", email: "demo-reviewer@mohen.local", username: "演示审核", roles: ["reviewer"], status: "active", created_at: "演示时间" },
      { user_id: "demo:user/operator", email: "demo-operator@mohen.local", username: "演示运营", roles: ["operator"], status: "active", created_at: "演示时间" },
    ],
    published: [
      { work_id: "demo:work/published-jinze", revision_id: "demo:revision/1", title: "演示作品 · 已发布金泽", revision_no: "1", published_at: "演示时间" },
    ],
    governanceTasks: [
      {
        task_id: "demo:task/gov-bridge-review",
        primary_queue: "independent",
        task_type: "work_review",
        source_ref: "demo:work/jinze-bridges",
        source_revision_ref: "demo:revision/2",
        current_state: "pending_reviewer_decision",
        state_version: 2,
        allowed_actions: ["approve", "reject", "request_changes"],
        created_at: "演示时间",
        updated_at: "演示时间",
      },
      {
        task_id: "demo:task/gov-bridge-owner",
        primary_queue: "owner",
        task_type: "owner_release_confirmation",
        source_ref: "demo:work/approved-town",
        source_revision_ref: "demo:revision/3",
        current_state: "awaiting_owner_decision",
        state_version: 3,
        allowed_actions: ["confirm_release", "return"],
        created_at: "演示时间",
        updated_at: "演示时间",
      },
      {
        task_id: "demo:task/gov-asset-risk",
        primary_queue: "risk",
        task_type: "rights_invalidation",
        source_ref: "demo:work/water-temple",
        source_revision_ref: "demo:revision/4",
        current_state: "blocked_review_required",
        state_version: 4,
        allowed_actions: ["block", "recheck"],
        created_at: "演示时间",
        updated_at: "演示时间",
      },
    ],
    migrationEvents: [
      { task_id: "demo:task/gov-bridge-review", from_queue: "agent", to_queue: "independent", at: "演示时间", reason: "机器预检完成，转独立签核" },
      { task_id: "demo:task/gov-bridge-review", from_queue: "independent", to_queue: "independent", at: "演示时间", reason: "当前仍待 Reviewer 决定" },
    ],
  };
}

function readAdminState(): DemoAdminState {
  const stored = asRecord(readDemoSession()?.adminState).version === ADMIN_STATE_VERSION
    ? readDemoSession()?.adminState as DemoAdminState | null
    : null;
  return stored ?? initialAdminState();
}

function writeAdminState(state: DemoAdminState): void {
  updateDemoSession((session) => ({ ...session, adminState: state as unknown as JsonRecord }));
}

function demoRoles(actor: DemoActorRole): string[] {
  switch (actor) {
    case "demo:owner": return ["member", "owner"];
    case "demo:creator": return ["member", "creator"];
    case "demo:reviewer": return ["member", "reviewer"];
    case "demo:operator": return ["member", "operator"];
    default: return ["member"];
  }
}

async function studioDemoResponse(path: string, init?: RequestInit): Promise<Response | null> {
  const method = (init?.method ?? "GET").toUpperCase();
  const body = requestBody(init);
  const state = readStudioState();

  if (path === "/api/studio/projects" && method === "GET")
    return jsonResponse({ ok: true, projects: state.projects });
  if (path === "/api/studio/projects" && method === "POST") {
    const project = {
      project_id: typeof body.project_id === "string" ? body.project_id : `demo:project/${crypto.randomUUID()}`,
      project_title: typeof body.title === "string" ? body.title : "演示底稿",
      research_scope: body.scope,
    };
    state.projects = [project, ...state.projects.filter((p) => p.project_id !== project.project_id)];
    state.activeProjectId = project.project_id;
    writeStudioState(state);
    return jsonResponse({ ok: true, project });
  }
  if (path === "/api/studio/projects" && method === "PATCH") {
    const project = state.projects.find((p) => p.project_id === body.project_id);
    if (!project) return jsonResponse({ ok: false, reason: "demo_project_not_found" }, 404);
    if (typeof body.title === "string") project.project_title = body.title;
    writeStudioState(state);
    return jsonResponse({ ok: true, project });
  }
  if (path === "/api/studio/tasks" && method === "GET")
    return jsonResponse({ ok: true, tasks: state.tasks });

  const taskMatch = path.match(/^\/api\/studio\/research-tasks\/([^/]+)\/(status|production|resume|source-selection|source-acquisition)$/);
  if (taskMatch) {
    const taskId = decodeURIComponent(taskMatch[1]);
    const action = taskMatch[2];
    const task = state.tasks.find((t) => t.task_id === taskId);
    if (action === "status" && method === "GET") {
      if (!task) return jsonResponse({ ok: false, reason: "demo_task_not_found" }, 404);
      return jsonResponse({ ok: true, task: {
        task_id: task.task_id,
        prompt: task.prompt,
        status: task.status,
        checkpoint: JSON.stringify({
          studio: { project_id: task.project_id },
          decision: state.decisions[taskId] ?? demoDecision(task.prompt),
          materialRead: { state: "PASS" },
        }),
      } });
    }
    if (action === "production" && method === "GET")
      return jsonResponse({ ok: true, production: {
        status: "SIMULATED_PASS",
        current_stage: "D05",
        terminal: { stage: "D05", gate_code: "G5", disposition: "SIMULATED", independent_gate_audit_id: null, reason_code: null, verification_error: null },
      }, resume_d01_eligible: false });
    if (action === "production" && method === "POST")
      return jsonResponse({ ok: true, run_id: `demo:run/${taskId}` });
    if (action === "resume" && method === "POST")
      return jsonResponse({ ok: true, task_id: taskId, status: "done" });
    if (action === "source-selection" && method === "GET") {
      const selection = state.sourceSelections[taskId] ?? { candidates: [], selectedId: null };
      return jsonResponse({ ok: true, candidates: selection.candidates, selected_candidate_id: selection.selectedId });
    }
    if (action === "source-selection" && method === "POST") {
      const candidateId = typeof body.candidate_id === "string" ? body.candidate_id : "";
      const selection = state.sourceSelections[taskId] ?? { candidates: [], selectedId: null };
      selection.selectedId = candidateId;
      state.sourceSelections[taskId] = selection;
      writeStudioState(state);
      return jsonResponse({ ok: true, selection: { candidate_id: candidateId } });
    }
    if (action === "source-acquisition" && method === "POST") {
      const selection = state.sourceSelections[taskId] ?? { candidates: [], selectedId: null };
      const originalId = `demo:original/${taskId}`;
      selection.originalId = originalId;
      state.sourceSelections[taskId] = selection;
      writeStudioState(state);
      return jsonResponse({ ok: true, receipt: { original_id: originalId, simulated: true } });
    }
  }

  if (path === "/api/studio/research-tasks" && method === "POST") {
    const taskId = `demo:research-task/${crypto.randomUUID()}`;
    const prompt = typeof body.prompt === "string" ? body.prompt : "演示委托";
    const projectId = typeof body.project_id === "string" ? body.project_id : state.projects[0]?.project_id ?? DEMO_TYPED_REFS.project.id;
    state.tasks.unshift({ task_id: taskId, project_id: projectId, prompt, status: "done" });
    state.decisions[taskId] = demoDecision(prompt);
    state.sourceSelections[taskId] = {
      candidates: [{ id: "demo:candidate/gazetteer-page", title: "演示候选 · 方志页", provider: "demo" }],
      selectedId: null,
    };
    state.activeProjectId = projectId;
    state.activeTaskId = taskId;
    writeStudioState(state);
    return jsonResponse({ ok: true, task_id: taskId, status: "done", decision: state.decisions[taskId], degraded: false });
  }

  if (path.startsWith("/api/studio/attachments") && method === "GET")
    return jsonResponse({ ok: true, originals: [{
      original_id: "demo:original/jinze-bridges",
      file_name: "演示原件 · 金泽桥寺.txt",
      sha256: "demo:sha256/not-a-real-hash",
      content_type: "text/plain",
      registration_state: "BOUND",
      source_version_id: "demo:source-version/jinze",
    }] });

  const mediaMatch = path.match(/^\/api\/studio\/works\/([^/]+)\/media-candidates$/);
  if (mediaMatch && method === "GET")
    return jsonResponse({ ok: true, assets: [
      { title: "演示图片 · 石桥", license: "DEMO", author: "演示Fixture", intendedUse: "仅演示舞台" },
      { title: "演示图片 · 水道", license: "DEMO", author: "演示Fixture", intendedUse: "仅演示舞台" },
    ] });

  if (path === "/api/studio/dispatch-authorizations" && method === "POST")
    return jsonResponse({ ok: true, delegation_id: `demo:delegation/${crypto.randomUUID()}`, simulated: true });

  if (path === "/api/studio/director-plans" && method === "POST") {
    const planId = `demo:plan/${crypto.randomUUID()}`;
    const brief = typeof body.brief === "string" ? body.brief : "演示委托";
    state.plans[planId] = { planId, planA: demoPlanA(brief), planB: demoPlanB(brief), facts: ["演示事实边界：无真实G资格"], brief };
    state.activePlanId = planId;
    state.activeProjectId = typeof body.project_id === "string" ? body.project_id : state.activeProjectId;
    writeStudioState(state);
    return jsonResponse({ ok: true, plan_id: planId, planA: state.plans[planId].planA, planB: state.plans[planId].planB, facts: state.plans[planId].facts });
  }

  const planMatch = path.match(/^\/api\/studio\/director-plans\/([^/]+)\/(select|panels)$/);
  if (planMatch && method === "POST") {
    const planId = decodeURIComponent(planMatch[1]);
    const action = planMatch[2];
    const plan = state.plans[planId];
    if (!plan) return jsonResponse({ ok: false, reason: "demo_plan_not_found" }, 404);
    if (action === "select") {
      const beats = demoBeats(plan.brief);
      state.beats[planId] = beats;
      state.activePlanId = planId;
      state.selectedPlan = body.which === "B" ? "B" : "A";
      writeStudioState(state);
      return jsonResponse({ ok: true, beats });
    }
    state.panels[planId] = demoPanels();
    writeStudioState(state);
    return jsonResponse({ ok: true, panels: state.panels[planId] });
  }

  if (path === "/api/works" && method === "POST") {
    const workId = typeof body.creation_id === "string" ? body.creation_id : `demo:work/${crypto.randomUUID()}`;
    const revisionId = "demo:revision/1";
    const content = asRecord(body.content);
    const work = { workId, revisionId, snapshot: JSON.stringify({ title: body.title, content }), content, submitted: false };
    state.works[workId] = work;
    state.activeWorkId = workId;
    writeStudioState(state);
    return jsonResponse({ ok: true, work_id: workId, revision_id: revisionId });
  }

  const revisionMatch = path.match(/^\/api\/studio\/works\/([^/]+)\/revisions$/);
  if (revisionMatch && method === "POST") {
    const workId = decodeURIComponent(revisionMatch[1]);
    if (!state.works[workId]) return jsonResponse({ ok: false, reason: "demo_work_not_found" }, 404);
    return jsonResponse({ ok: true, revisionId: "demo:revision/2", revisionNo: 2 });
  }

  const submitMatch = path.match(/^\/api\/works\/([^/]+)\/submit$/);
  if (submitMatch && method === "POST") {
    const workId = decodeURIComponent(submitMatch[1]);
    const work = state.works[workId];
    if (!work) return jsonResponse({ ok: false, reason: "demo_work_not_found" }, 404);
    work.submitted = true;
    writeStudioState(state);
    return jsonResponse({ ok: true, work_id: workId, revision_id: "demo:revision/2", status: "submitted" });
  }

  return null;
}

async function adminDemoResponse(path: string, init?: RequestInit): Promise<Response | null> {
  const method = (init?.method ?? "GET").toUpperCase();
  const body = requestBody(init);
  const state = readAdminState();
  const actor = readDemoSession()?.actor ?? "demo:reader";

  if (path === "/api/auth/me" && method === "GET")
    return jsonResponse({ authenticated: true, user: {
      user_id: `demo:actor/${actor}`,
      email: `${actor}@mohen.local`,
      username: actor,
      roles: demoRoles(actor),
    } });
  if (path === "/api/auth/login" && method === "POST") {
    updateDemoSession((session) => ({ ...session, actor: "demo:operator" }));
    return jsonResponse({ ok: true, simulated: true });
  }
  if (path === "/api/auth/logout" && method === "POST") {
    updateDemoSession((session) => ({ ...session, actor: "demo:reader" }));
    return jsonResponse({ ok: true, simulated: true });
  }
  if (path === "/api/works/submitted" && method === "GET")
    return jsonResponse({ ok: true, works: state.submitted });
  if (path === "/api/works/decided" && method === "GET")
    return jsonResponse({ ok: true, works: state.decided });
  if (path === "/api/governance/gates/pending" && method === "GET")
    return jsonResponse({ ok: true, works: state.pending });
  if (path === "/api/admin/users" && method === "GET")
    return jsonResponse({ ok: true, users: state.users });
  if (path === "/api/admin/publications" && method === "GET")
    return jsonResponse({ ok: true, publications: state.published });
  if (path === "/api/admin/governance/tasks" && method === "GET")
    return jsonResponse({ ok: true, tasks: state.governanceTasks, migration_events: state.migrationEvents });

  const decisionMatch = path === "/api/governance/gates/decisions" && method === "POST";
  if (decisionMatch) {
    const workId = typeof body.work_id === "string" ? body.work_id : "";
    const work = state.pending.find((w) => w.work_id === workId);
    if (!work) return jsonResponse({ ok: false, reason: "demo_task_not_found" }, 404);
    const decision = body.decision === "approved" ? "APPROVED" : "REJECTED";
    state.pending = state.pending.filter((w) => w.work_id !== workId);
    state.decided.unshift({ ...work, decision_at: "演示时间", decision, published: false });
    writeAdminState(state);
    return jsonResponse({ ok: true, decision_ref: `demo:decision/${crypto.randomUUID()}`, simulated: true });
  }

  const publishMatch = path.match(/^\/api\/works\/([^/]+)\/publish$/);
  if (publishMatch && method === "POST") {
    const workId = decodeURIComponent(publishMatch[1]);
    const work = state.decided.find((w) => w.work_id === workId && w.decision === "APPROVED" && !w.published);
    if (!work) return jsonResponse({ ok: false, reason: "demo_not_approved" }, 409);
    work.published = true;
    state.published.unshift({ work_id: work.work_id, revision_id: work.revision_id, title: work.title, revision_no: work.revision_no, published_at: "演示时间" });
    writeAdminState(state);
    return jsonResponse({ ok: true, published_pointer_id: `demo:pointer/${workId}`, simulated: true });
  }

  const unpublishMatch = path.match(/^\/api\/admin\/publications\/([^/]+)\/unpublish$/);
  if (unpublishMatch && method === "POST") {
    const workId = decodeURIComponent(unpublishMatch[1]);
    state.published = state.published.filter((w) => w.work_id !== workId);
    writeAdminState(state);
    return jsonResponse({ ok: true, simulated: true });
  }

  const userStatusMatch = path.match(/^\/api\/admin\/users\/([^/]+)\/status$/);
  if (userStatusMatch && method === "POST") {
    const user = state.users.find((u) => u.user_id === decodeURIComponent(userStatusMatch[1]));
    if (!user) return jsonResponse({ ok: false, reason: "demo_user_not_found" }, 404);
    user.status = body.status === "disabled" ? "disabled" : "active";
    writeAdminState(state);
    return jsonResponse({ ok: true, simulated: true });
  }

  return null;
}

/**
 * Studio/Admin 同签名 fetch 替代品。
 * `forceDemo=true` 时即使 DemoSession 丢失也绝不回落到真实网络，返回可解释的 503。
 */
export async function demoFetch(input: RequestInfo | URL, init?: RequestInit, forceDemo = false): Promise<Response> {
  const demo = isDemoMode();
  if (!demo) {
    if (forceDemo) return jsonResponse({ ok: false, reason: "demo_session_required" }, 503);
    return fetch(input, init);
  }
  const url = new URL(requestPath(input), typeof window === "undefined" ? "http://localhost" : window.location.origin);
  const response = url.pathname.startsWith("/api/studio/") || url.pathname === "/api/studio/projects" || url.pathname === "/api/studio/tasks" || url.pathname === "/api/works" || /^\/api\/works\/[^/]+\/submit$/.test(url.pathname)
    ? await studioDemoResponse(url.pathname, init)
    : url.pathname.startsWith("/api/") ? await adminDemoResponse(url.pathname, init) : null;
  return response ?? jsonResponse({ ok: false, reason: "demo_route_not_projected", path: url.pathname }, 404);
}

/** 供工作面在刷新后从 DemoSession 回读领域快照；无持久化快照时返回 null。 */
export function readStudioDemoSnapshot(): DemoStudioState | null {
  const raw = readDemoSession()?.studioState;
  return raw && asRecord(raw).version === STUDIO_STATE_VERSION ? raw as unknown as DemoStudioState : null;
}

/** S-02：持久化 U2「取消比较/拒绝返回」标记到 Studio Demo 子树，供刷新恢复 U 门状态。 */
export function setDemoStudioDirectionReturned(value: boolean): void {
  if (!isDemoMode()) return;
  updateDemoSession((session) => {
    const current = asRecord(session.studioState).version === STUDIO_STATE_VERSION
      ? (session.studioState as unknown as DemoStudioState)
      : initialStudioState();
    return {
      ...session,
      studioState: { ...current, directionReturned: value } as unknown as JsonRecord,
    };
  });
}

export function readAdminDemoSnapshot(): DemoAdminState | null {
  const raw = readDemoSession()?.adminState;
  return raw && asRecord(raw).version === ADMIN_STATE_VERSION ? raw as unknown as DemoAdminState : null;
}

export const DEMO_WORKBENCH_DISCLAIMER = `${DEMO_DISCLAIMER} · 模拟操作只写 DemoSession，不产生真实业务副作用。`;

export const DEMO_ADMIN_KNOWLEDGE_ASSETS = [
  { id: "demo:asset/revision-bridge", label: "演示资产 · 桥的读取单元", revision: "demo:revision/2", source: "demo:source/jinze-gazetteer/bridge" },
  { id: "demo:asset/revision-water", label: "演示资产 · 水道关系", revision: "demo:revision/1", source: "demo:source/water-net/note" },
];

export const DEMO_ADMIN_READINESS = [
  { service: "Studio 提交源", state: "DEMO_AVAILABLE" },
  { service: "独立审核队列", state: "DEMO_AVAILABLE" },
  { service: "生产发布链", state: "DEMO_SIMULATED" },
  { service: "真实 Agent Runtime", state: "NOT_CONNECTED / HOLD" },
];
