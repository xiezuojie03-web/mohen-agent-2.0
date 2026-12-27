// HOM-009（Batch-13 A18 增量）：HOME「当下生活切入」只读投影适配（纯函数，无 IO）。
// 输入 = 既有 visual_stage 只读链里 G5 合格 world_projection 的 payload.present_connections
// （同 run / 同 topic，由 readProductionRelationSummary 的 topic 前缀与 run_id 圈定）。
// 纪律（按 308 准入）：
// - 只复用既有 L4/L5 字段（type / observed_state / basis_text / entities / open_questions）；
// - 逐条 L4 FindingRevision 与 G4 purpose=PL 资格、父投影逐用途权利/资格在摘要中不可得，
//   因此每一项的 qualification 恒为 PENDING_G4_PL_QUALIFICATION，不得作为 Live 卡片内容呈现；
// - 不以 agent_context / story_seed / Demo / 静态文案或父投影 G5 资格代替逐条 G4-PL；
// - 不新增 API/Schema/表，不新建卡片真源或工作面。

export type PresentConnectionQualification = "PENDING_G4_PL_QUALIFICATION";

export interface HomePresentConnection {
  /** 稳定项引用：由同 run 投影 ID + 数组序号派生（不是卡片 ID，也不是权限凭据）。 */
  itemRef: string;
  type: string;
  observedState: string;
  basisText: string;
  entities: string[];
  openQuestions: string[];
  qualification: PresentConnectionQualification;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function splitEntities(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((v) => asText(v)).filter((v) => v.length > 0);
  }
  return asText(value).split(/\s+/).map((s) => s.trim()).filter(Boolean);
}

function toStringList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => asText(v)).filter((v) => v.length > 0);
  const single = asText(value);
  return single ? [single] : [];
}

/**
 * payload.present_connections → 逐项只读投影。
 * - 无 observed_state 且无 basis_text 的项无法表达任何「当下联系」，直接跳过，不补造；
 * - 序号沿用 retrieve.ts 的 ord - 1 口径（#pc#0 起），便于与既有检索摘要对齐；
 * - 全部项保持 PENDING_G4_PL_QUALIFICATION（未闭合的逐条资格），不因父投影 G5 合格而升格。
 */
export function parsePresentConnections(
  value: unknown,
  projectionRef: string,
): HomePresentConnection[] {
  if (!Array.isArray(value)) return [];
  const ref = (projectionRef ?? "").trim() || "unknown-projection";
  const out: HomePresentConnection[] = [];
  value.forEach((raw, index) => {
    const item = asRecord(raw);
    if (!item) return;
    const observedState = asText(item.observed_state) || asText(item.observedState);
    const basisText = asText(item.basis_text) || asText(item.basisText);
    if (!observedState && !basisText) return;
    out.push({
      itemRef: `${ref}#pc#${index}`,
      type: asText(item.type) || "today_access",
      observedState,
      basisText,
      entities: splitEntities(item.entities),
      openQuestions: toStringList(item.open_questions ?? item.openQuestions),
      qualification: "PENDING_G4_PL_QUALIFICATION",
    });
  });
  return out;
}

/** 有界生活延展上限：与 HomeCardViewModel.connections 同口径（最多 4 条）。 */
export const MAX_PRESENT_CONNECTIONS_PER_CARD = 4;

/**
 * 把同主题（同 run）的 pending 当下联系挂到既有对象卡片 ViewModel 上（有界延展）。
 * - 只做同主题投影挂载，不做「同名标签即同一对象」的身份绑定；
 * - 不写入 connections 字段（那是 Demo 附近线索），不改 qualification；
 * - 每项保持 PENDING_G4_PL_QUALIFICATION，Stage 在逐条 G4-PL 闭合前不渲染其内容。
 */
export function attachPresentConnections<T extends { presentConnections?: HomePresentConnection[] }>(
  card: T,
  connections: readonly HomePresentConnection[],
): T {
  const pending = connections
    .filter((c) => c.qualification === "PENDING_G4_PL_QUALIFICATION")
    .slice(0, MAX_PRESENT_CONNECTIONS_PER_CARD)
    .map((c) => ({ ...c }));
  if (pending.length === 0) return { ...card, presentConnections: [] };
  return { ...card, presentConnections: pending };
}
