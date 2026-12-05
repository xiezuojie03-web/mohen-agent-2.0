// DemoMohenAdapter（B3 §12.2/§13.6.8）：确定性Mock适配器。
// 允许展示建议、确认、任务阶段、Receipt和跨面继承；
// 绝不调用Live Runtime / API / DB / Provider，绝不显示真实LLM/Provider已运行。
// 状态机（§9.3 十二态子集，固定时序、无随机）：
//   DRAFT → QUEUED → RUNNING → WAITING_CONFIRMATION →（用户确认）→ RUNNING → COMPLETED
//                          └（用户拒绝）→ CANCELLED
// 每次转换持久化到DemoSession（sessionStorage），页面导航/刷新后恢复同一任务（跨面继承）。
import type {
  AgentMessage,
  CheckpointRef,
  ExecutionReceiptRef,
  Proposal,
  TaskReceiptState,
  TypedRefV1,
  WorkfaceId,
} from "../types";
import {
  DEMO_MOHEN_RESULT_REFS,
  DEMO_MOHEN_SUGGESTIONS,
  DEMO_TYPED_REFS,
} from "./demo-fixtures";
import { readDemoSession, updateDemoSession } from "./demo-session";

export interface DemoMohenTaskSnapshot {
  taskId: string;
  surface: WorkfaceId;
  title: string;
  intent: string;
  state: TaskReceiptState;
  step: number;
  messages: AgentMessage[];
  proposal: Proposal | null;
  createdAt: string;
  updatedAt: string;
}

const STEP_DELAYS_MS: Record<number, number> = {
  // step: 固定延时（确定性；仅用于模拟任务推进观感）
  1: 250, // DRAFT → QUEUED
  2: 600, // QUEUED → RUNNING
  3: 900, // RUNNING → WAITING_CONFIRMATION
  4: 500, // 确认后 → RUNNING（继续执行）
  5: 700, // → COMPLETED
};

// 任务 ID 唯一性（C-6）：秒级时间戳 + 单调序号，保证同一时刻多次创建不碰撞。
let taskSeq = 0;
function nextTaskSeq(): number {
  taskSeq += 1;
  return taskSeq;
}

function makeMessage(id: string, role: "user" | "mohen", kind: AgentMessage["kind"], text: string, now: string): AgentMessage {
  return { id, role, kind, text, simulated: true, createdAt: now };
}

function makeProposal(surface: WorkfaceId): Proposal {
  const suggestion = DEMO_MOHEN_SUGGESTIONS.find((s) => s.surface === surface) ?? DEMO_MOHEN_SUGGESTIONS[0];
  return {
    proposalId: suggestion.suggestionId,
    title: suggestion.title,
    summary: suggestion.summary,
    impactScope: suggestion.impactScope,
    requiresConfirmation: suggestion.requiresConfirmation,
  };
}

/** 模拟执行回执引用（供宿主投影 TaskReceipt；真源仍为 DemoSession 快照）。 */
export function demoExecutionReceipt(taskId: string): ExecutionReceiptRef {
  return {
    receiptId: `demo:receipt/${taskId}`,
    kind: "demo_execution",
    ref: "demo:execution-control/demo-run-1",
    state: "COMPLETED",
    simulated: true,
  };
}

/** 模拟断点引用（AGENT_PRO Checkpoint 语义的Demo投影）。 */
export function demoCheckpoint(taskId: string): CheckpointRef {
  return {
    checkpointId: `demo:checkpoint/${taskId}`,
    kind: "demo_checkpoint",
    ref: "demo:checkpoint/after-confirmation",
    simulated: true,
  };
}

/** 模拟结果引用（与单一Fixture Manifest一致）。 */
export function demoResultRefsFor(surface: WorkfaceId): TypedRefV1[] {
  return DEMO_MOHEN_RESULT_REFS[surface] ?? [DEMO_TYPED_REFS.explorationSession];
}

export class DemoMohenAdapter {
  readonly simulated = true as const;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private listeners = new Set<() => void>();
  private disposed = false;

  private current(): DemoMohenTaskSnapshot | null {
    return readDemoSession()?.mohenTask ?? null;
  }

  private persist(next: DemoMohenTaskSnapshot): void {
    updateDemoSession((session) => ({ ...session, mohenTask: next }));
  }

  private emit(): void {
    for (const listener of [...this.listeners]) listener();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  snapshot(): DemoMohenTaskSnapshot | null {
    return this.current();
  }

  restore(): DemoMohenTaskSnapshot | null {
    const task = this.current();
    if (task) {
      // 刷新恢复（B）：先清理可能残留的计时器，再按当前状态/步进重排待推进转换；
      // 终态（COMPLETED/CANCELLED）与等待确认不重排，避免重复执行或重复结果。
      this.clearTimers();
      this.resumeTimers(task);
    }
    return task;
  }

  /** 创建模拟任务：写入会话并启动确定性推进时序。运行中任务被替换（C-1）。 */
  createTask(input: { surface: WorkfaceId; userInput: string; intent: string; purpose: string; scope: string[] }): void {
    if (this.disposed) return;
    // 重复提交策略：新提交替换运行中任务，先清理旧任务待触发计时器，避免旧回调污染新任务。
    this.clearTimers();
    const now = new Date().toISOString();
    const taskId = `demo:task/${now.replace(/\D/g, "").slice(0, 14)}-${input.surface}-${nextTaskSeq()}`;
    const title = input.userInput.trim().slice(0, 40) || "模拟任务";
    const snapshot: DemoMohenTaskSnapshot = {
      taskId,
      surface: input.surface,
      title,
      intent: input.intent || "demo_task",
      state: "DRAFT",
      step: 0,
      messages: [
        makeMessage(`demo:msg/${taskId}/user`, "user", "text", input.userInput, now),
        makeMessage(
          `demo:msg/${taskId}/ack`,
          "mohen",
          "text",
          "收到。这是一次模拟任务演示：下面的任务阶段、确认与回执均为本地确定性模拟，不产生真实业务副作用。",
          now
        ),
      ],
      proposal: null,
      createdAt: now,
      updatedAt: now,
    };
    this.persist(snapshot);
    this.schedule(() => this.advanceTo(1, "QUEUED", taskId), STEP_DELAYS_MS[1]);
    this.emit();
  }

  /** 确认/拒绝待确认动作（§13.6.6：拒绝后不得继续执行）。 */
  confirmAction(accept: boolean): void {
    const task = this.current();
    if (!task) return;
    if (task.state !== "AWAITING_USER_CONFIRMATION") return;
    const taskId = task.taskId;
    if (accept) {
      this.persist(this.withMessage(task, "mohen", "text", "已确认。继续模拟执行…"));
      this.schedule(() => this.advanceTo(4, "RUNNING", taskId), STEP_DELAYS_MS[4]);
    } else {
      const next = this.withMessage(task, "mohen", "text", "已拒绝。该动作不会继续执行，任务已取消。");
      this.persist({ ...next, state: "CANCELLED", proposal: null, updatedAt: new Date().toISOString() });
      this.emit();
    }
  }

  /** 结果返回后继续 / 重置后的再启动。 */
  reset(): void {
    this.clearTimers();
    updateDemoSession((session) => ({ ...session, mohenTask: null, handoffTrail: [] }));
    this.emit();
  }

  dispose(): void {
    this.disposed = true;
    this.clearTimers();
  }

  private advanceTo(step: number, state: TaskReceiptState, taskId: string): void {
    if (this.disposed) return;
    const task = this.current();
    // 旧任务回调不得推进新任务（C-3）：校验 TaskId 一致，不一致则直接丢弃。
    if (!task || task.taskId !== taskId) return;
    const now = new Date().toISOString();
    let next: DemoMohenTaskSnapshot = { ...task, state, step, updatedAt: now };
    if (step === 3) {
      const proposal = makeProposal(task.surface);
      next = {
        ...next,
        proposal,
        messages: [
          ...next.messages,
          makeMessage(
            `demo:msg/${task.taskId}/confirm`,
            "mohen",
            "confirmation_request",
            `需要你确认：${proposal.title}。影响范围：${proposal.impactScope.join("、")}。`,
            now
          ),
        ],
      };
    } else if (step === 5) {
      next = {
        ...next,
        messages: [
          ...next.messages,
          makeMessage(
            `demo:msg/${task.taskId}/receipt`,
            "mohen",
            "receipt",
            "任务回执（模拟）：已完成。执行回执 demo_execution、断点 demo_checkpoint 与结果引用均为演示数据。",
            now
          ),
        ],
      };
    } else if (step === 4) {
      next = this.withMessage(next, "mohen", "text", "正在模拟执行……");
    }
    this.persist(next);
    this.emit();
    // 继续推进（始终绑定当前 TaskId）
    if (step === 1) this.schedule(() => this.advanceTo(2, "RUNNING", taskId), STEP_DELAYS_MS[2]);
    else if (step === 2) this.schedule(() => this.advanceTo(3, "AWAITING_USER_CONFIRMATION", taskId), STEP_DELAYS_MS[3]);
    else if (step === 4) this.schedule(() => this.advanceTo(5, "COMPLETED", taskId), STEP_DELAYS_MS[5]);
  }

  /** 按当前状态/步进重排待推进转换（B：刷新恢复）；终态与等待确认不重排。 */
  private resumeTimers(task: DemoMohenTaskSnapshot): void {
    switch (task.state) {
      case "DRAFT":
        this.schedule(() => this.advanceTo(1, "QUEUED", task.taskId), STEP_DELAYS_MS[1]);
        break;
      case "QUEUED":
        this.schedule(() => this.advanceTo(2, "RUNNING", task.taskId), STEP_DELAYS_MS[2]);
        break;
      case "RUNNING":
        // step 2 = 首次 RUNNING（→ 等待确认）；step 4 = 确认后 RUNNING（→ 完成）。
        if (task.step === 4) {
          this.schedule(() => this.advanceTo(5, "COMPLETED", task.taskId), STEP_DELAYS_MS[5]);
        } else {
          this.schedule(() => this.advanceTo(3, "AWAITING_USER_CONFIRMATION", task.taskId), STEP_DELAYS_MS[3]);
        }
        break;
      default:
        // AWAITING_USER_CONFIRMATION / COMPLETED / CANCELLED 等：无待推进计时器。
        break;
    }
  }

  private withMessage(
    task: DemoMohenTaskSnapshot,
    role: "user" | "mohen",
    kind: AgentMessage["kind"],
    text: string
  ): DemoMohenTaskSnapshot {
    const now = new Date().toISOString();
    return {
      ...task,
      updatedAt: now,
      messages: [...task.messages, makeMessage(`demo:msg/${task.taskId}/${task.messages.length}`, role, kind, text, now)],
    };
  }

  private schedule(fn: () => void, delay: number): void {
    // 浏览器与测试环境统一走全局计时器：vitest fake timers 可确定性推进。
    const timer = globalThis.setTimeout(fn, delay);
    this.timers.add(timer);
  }

  private clearTimers(): void {
    for (const timer of this.timers) {
      globalThis.clearTimeout(timer);
    }
    this.timers.clear();
  }
}

/** 从TaskReceipt状态推导MoHen可见状态（§11.2 进入/离开条件）。 */
export function visibleStateForReceipt(state: TaskReceiptState): "RUNNING" | "WAITING_CONFIRMATION" | "WAITING_INPUT" | "BLOCKED" | "RESULT" | "ERROR" {
  switch (state) {
    case "DRAFT":
    case "QUEUED":
    case "RUNNING":
      return "RUNNING";
    case "AWAITING_USER_CONFIRMATION":
      return "WAITING_CONFIRMATION";
    case "WAITING_INPUT":
      return "WAITING_INPUT";
    case "BLOCKED":
      return "BLOCKED";
    case "COMPLETED":
    case "PARTIAL":
      return "RESULT";
    case "STOPPED":
    case "CANCELLED":
    case "FAILED":
    case "AUTHORIZATION_REVOKED":
    default:
      return "ERROR";
  }
}
