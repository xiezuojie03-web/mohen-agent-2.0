// apps/web/lib/studio-recognition.ts — 认识阶段（WP-G1-09 / STD-I01—I10）只读投影。
// 复用既有 studio 项目/资产修订/原件/阅读单元/证据链接/研究任务检查点/导演方案真源；
// 不新建知识真源、不新增 Schema/表/写权限、不调用 Provider、不把候选升格为史实。
import { createHash } from "node:crypto";
import { getNodePgPool, createPrivateTextReadingRepository } from "@mohen/data-access";
import { getTaskStatus } from "./studio-research";
import { readStudioResearchProject } from "./studio-research-read";
import { getDirectorPlan } from "./studio-director";
import { studioAssetStore } from "./studio-assets";
import { readEvidenceAcceptProjection } from "./studio-evidence-accept";
import { readInsightDirectionProjection, readU2PlanProjection } from "./studio-u2-decision";
import { readResearchGapProjection } from "./mohen-agent/research-gaps";

type Obj = Record<string, unknown>;

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const isUuid = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

function obj(value: unknown): Obj {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Obj : {};
}
function arr(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
function text(value: unknown, max = 600): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function jsonColumn<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "object") return value as T;
  if (typeof value === "string") {
    try { return JSON.parse(value) as T; } catch { return fallback; }
  }
  return fallback;
}

function stable(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (Array.isArray(value)) return "[" + value.map(stable).join(",") + "]";
  if (typeof value === "object") {
    const record = value as Obj;
    return "{" + Object.keys(record).sort().map((key) => JSON.stringify(key) + ":" + stable(record[key])).join(",") + "}";
  }
  return JSON.stringify(value);
}

const MOTIF_DEFS: Record<string, { name: string; question: string }> = {
  M1: { name: "消失的关系世界", question: "今天彼此孤立的桥、河、寺、街、市场、遗址、人物或制度，过去是否曾属于同一个生活世界？" },
  M2: { name: "一个地方为什么会长成这样", question: "为什么这里会有这么多桥/庙/巷/码头/城门/会馆/园林？反复出现的事物背后是什么结构？" },
  M3: { name: "过去的人生活在怎样的一张地图里", question: "过去的人如何通过水、路、市场、信仰、生产和往来理解这里？" },
  M4: { name: "一个地方究竟是怎样活起来的", question: "自然条件、交通、生产、贸易、信仰、制度与人的日常如何共同生成聚落、街区、城市或文化空间？" },
  M5: { name: "今天到底还剩多少过去", question: "眼前哪些是原物、重建、延续的名称、空间关系、生活习惯、记忆或后来的文化重塑？" },
};

export interface RecognitionSourceRef {
  type: string;
  id: string;
  revision: string | null;
}

function readSourceRefs(value: unknown): RecognitionSourceRef[] {
  return arr(value).map(obj).map((ref) => ({
    type: text(ref.type, 64),
    id: text(ref.id, 200),
    revision: typeof ref.revision === "string" && ref.revision.trim() ? ref.revision.trim().slice(0, 200) : null,
  })).filter((ref) => ref.type && ref.id);
}

export interface RecognitionInput {
  taskId: string;
  projectId: string;
  checkpoint: Obj;
  snapshot: Obj;
  assets: Obj[];
  originalChains: Array<{
    original: Obj;
    readUnits: Obj[];
    error?: string;
  }>;
  plan: Obj | null;
  planId: string | null;
  generatedAt?: string;
}

function assetRef(asset: Obj): string {
  return `studio:${text(asset.asset_id, 64)}@${text(asset.revision_id, 64)}`;
}

function assetTitle(asset: Obj): string {
  const payload = obj(asset.payload);
  return text(payload.title, 120) || text(payload.file_name, 120)
    || text(payload.subject, 80) || text(asset.asset_kind, 40) || "未命名资产";
}

/** 一条候选资产（studio 私有工作修订）的呈现文本：只做原文搬运/截断，不新增推断。 */
function assetStatement(kind: string, payload: Obj): string {
  const keys: Record<string, string[]> = {
    source_anchor: ["source_title", "title", "description"],
    reading_note: ["literal_reading", "snippet", "summary", "interpretation"],
    evidence_note: ["literal_reading", "quote", "text", "summary", "research_proposition"],
    spacetime_candidate: ["period_original", "place_original", "summary", "description"],
    relation_hypothesis: ["subject", "predicate", "object", "summary"],
    humanistic_insight: ["summary", "present_connection", "comparison_basis", "competing_explanations"],
    research_collection: ["summary", "description", "title"],
    citation_snapshot: ["qualification_snapshot", "title", "summary"],
  };
  const parts = (keys[kind] ?? ["summary", "description", "title"])
    .map((key) => text(payload[key], 400)).filter(Boolean);
  return parts.join("；").slice(0, 1200);
}

interface RecognitionItem {
  ref: string;
  asset_id: string;
  revision_id: string;
  revision_no: number | null;
  asset_kind: string;
  title: string;
  statement: string;
  epistemic_class: string;
  qualification: "UNASSESSED_CANDIDATE";
  content_state: string;
  access_state: string;
  validation: unknown;
  source_refs: RecognitionSourceRef[];
}

/**
 * 认识投影纯函数（I01—I08、I10）：从同一研究任务的当前核验检查点、项目快照、
 * 候选资产与原件阅读链，构造只读认识视图。缺证一律 UNKNOWN，不补齐、不推断。
 */
export function buildRecognitionProjection(input: RecognitionInput): Obj {
  const snapshot = obj(input.snapshot);
  const checkpoint = obj(input.checkpoint);
  const evidence = readEvidenceAcceptProjection(checkpoint, input.taskId);
  const direction = readInsightDirectionProjection(checkpoint, input.taskId);
  const assets = input.assets.filter((asset) => isUuid(asset.asset_id) && isUuid(asset.revision_id));
  const originals = arr(snapshot.original_refs).map(obj);
  const readUnitRefs = arr(snapshot.read_unit_refs).map(obj);
  const evidenceRefs = arr(snapshot.evidence_refs).map(obj);
  const blockedRefs = arr(snapshot.blocked_asset_refs).map(obj);
  const assetRefs = arr(snapshot.asset_refs).map(obj);

  const items: RecognitionItem[] = assets.map((asset) => {
    const kind = text(asset.asset_kind, 40);
    const payload = obj(asset.payload);
    return {
      ref: assetRef(asset),
      asset_id: text(asset.asset_id, 64),
      revision_id: text(asset.revision_id, 64),
      revision_no: Number.isFinite(Number(asset.revision_no)) ? Number(asset.revision_no) : null,
      asset_kind: kind,
      title: assetTitle(asset),
      statement: assetStatement(kind, payload),
      epistemic_class: text(asset.epistemic_class, 60) || "UNKNOWN",
      qualification: "UNASSESSED_CANDIDATE",
      content_state: text(asset.content_state, 40),
      access_state: text(asset.access_state, 40),
      validation: asset.validation ?? "UNASSESSED",
      source_refs: readSourceRefs(asset.source_refs),
    };
  });

  const byKind = (kinds: string[]) => items.filter((item) => kinds.includes(item.asset_kind));
  const countByKind: Record<string, number> = {};
  for (const item of items) countByKind[item.asset_kind] = (countByKind[item.asset_kind] ?? 0) + 1;

  const originalsById = new Map<string, Obj>();
  for (const original of originals) {
    const id = text(original.original_id, 64);
    if (id) originalsById.set(id, original);
  }
  const readUnitsById = new Map<string, Obj>();
  const evidenceById = new Map<string, Obj>();
  for (const chain of input.originalChains) {
    for (const unit of chain.readUnits) {
      const unitId = text(unit.read_unit_id, 64);
      if (unitId) readUnitsById.set(unitId, { ...unit, original_id: text(chain.original.original_id, 64) });
      for (const link of arr(unit.evidence).map(obj)) {
        const evidenceId = text(link.evidence_id, 64);
        if (evidenceId) {
          evidenceById.set(evidenceId, {
            ...link, read_unit_id: unitId, original_id: text(chain.original.original_id, 64),
          });
        }
      }
    }
  }

  // I10：认识成果 → 精确修订 → 阅读单元/证据 → 原件 的回查链。
  const evidenceLookup = items.slice(0, 32).map((item) => {
    const originalsFound: Obj[] = [];
    const readUnitsFound: Obj[] = [];
    const unresolved: Array<{ type: string; id: string; revision: string | null; reason: string }> = [];
    for (const ref of item.source_refs) {
      if (ref.type === "private_original") {
        const original = originalsById.get(ref.id);
        if (!original) {
          unresolved.push({ ...ref, reason: "ORIGINAL_NOT_IN_CURRENT_SNAPSHOT" });
          continue;
        }
        if (ref.revision && text(original.asset_revision_id, 100) && ref.revision !== text(original.asset_revision_id, 100)) {
          unresolved.push({ ...ref, reason: "ORIGINAL_REVISION_MISMATCH" });
          continue;
        }
        originalsFound.push({
          original_id: ref.id,
          file_name: text(original.file_name, 160),
          content_type: text(original.content_type, 100),
          byte_size: Number(original.byte_size) || null,
          sha256: text(original.sha256, 64),
          asset_revision_id: text(original.asset_revision_id, 100),
          rights_status: text(original.rights_status, 60),
        });
        const chain = input.originalChains.find((entry) => text(entry.original.original_id, 64) === ref.id);
        if (chain?.error) {
          unresolved.push({ ...ref, reason: chain.error });
        }
        for (const unit of chain?.readUnits ?? []) {
          readUnitsFound.push({
            read_unit_id: text(unit.read_unit_id, 64),
            read_run_id: text(unit.read_run_id, 64),
            source_version_id: text(unit.source_version_id, 64),
            raw_item_id: text(unit.raw_item_id, 64),
            locator: obj(unit.locator),
            locator_hash: text(unit.locator_hash, 128),
            uncertainty: obj(unit.uncertainty),
            evidence: arr(unit.evidence).map(obj).map((link) => ({
              evidence_id: text(link.evidence_id, 64),
              link_id: text(link.link_id, 64),
              qualification: text(link.qualification, 60) || "UNASSESSED",
              literal_reading: text(link.literal_reading, 320),
            })),
          });
        }
      } else if (ref.type === "source_read_unit") {
        if (readUnitsById.has(ref.id)) {
          readUnitsFound.push({
            read_unit_id: ref.id, original_id: text(readUnitsById.get(ref.id)?.original_id, 64),
          });
        } else {
          unresolved.push({ ...ref, reason: "READ_UNIT_NOT_IN_CURRENT_SNAPSHOT" });
        }
      } else if (ref.type === "evidence_id" || ref.type === "material_evidence") {
        const found = evidenceById.get(ref.id);
        if (found) {
          readUnitsFound.push({
            read_unit_id: text(found.read_unit_id, 64),
            original_id: text(found.original_id, 64),
            evidence_id: ref.id,
            qualification: text(found.qualification, 60) || "UNASSESSED",
          });
        } else {
          unresolved.push({ ...ref, reason: "EVIDENCE_NOT_IN_CURRENT_CHAIN" });
        }
      } else {
        unresolved.push({ ...ref, reason: "REF_TYPE_NOT_RESOLVED_IN_RECOGNITION_PROJECTION" });
      }
    }
    return {
      recognition_ref: item.ref,
      asset_kind: item.asset_kind,
      title: item.title,
      statement: item.statement,
      source_refs: item.source_refs,
      originals: originalsFound,
      read_units: readUnitsFound,
      unresolved,
      lookup_status: originalsFound.length > 0 || readUnitsFound.length > 0
        ? (unresolved.length ? "PARTIAL" : "RESOLVED")
        : "UNRESOLVED_NOT_EVIDENCE",
    };
  });

  // I02：事实与解释分层（按资产 kind 的 epistemic_class，不从模型文本推断）。
  const categoryOf = (item: RecognitionItem): "ORIGINAL_MATERIAL_OBSERVATION" | "HYPOTHESIS" | "EDITORIAL_INTERPRETATION" | "OTHER_CANDIDATE" => {
    if (["source_anchor", "reading_note", "evidence_note"].includes(item.asset_kind)) return "ORIGINAL_MATERIAL_OBSERVATION";
    if (["spacetime_candidate", "relation_hypothesis"].includes(item.asset_kind)) return "HYPOTHESIS";
    if (["humanistic_insight", "research_collection", "citation_snapshot", "research_brief"].includes(item.asset_kind)) return "EDITORIAL_INTERPRETATION";
    return "OTHER_CANDIDATE";
  };
  const factAndInterpretation = {
    note: "项目候选资产只是工作修订（qualification=UNASSESSED_CANDIDATE）：观察/证据候选不等于史实，假设不等于已证关系，编辑解释不等于事实。正式独立 Gate 签发的知识资格由既有合格读取链单独核对，本投影不代签、不提升。",
    categories: (["ORIGINAL_MATERIAL_OBSERVATION", "HYPOTHESIS", "EDITORIAL_INTERPRETATION", "OTHER_CANDIDATE"] as const).map((key) => ({
      key,
      label: key === "ORIGINAL_MATERIAL_OBSERVATION" ? "原件材料与观察（L0/L1/L2 候选）"
        : key === "HYPOTHESIS" ? "假设与候选（不是已证事实）"
        : key === "EDITORIAL_INTERPRETATION" ? "编辑判断与解释（不是史实）" : "其他工作资产",
      items: items.filter((item) => categoryOf(item) === key).map((item) => ({
        ref: item.ref, asset_kind: item.asset_kind, title: item.title, statement: item.statement,
        epistemic_class: item.epistemic_class, qualification: item.qualification,
        content_state: item.content_state, access_state: item.access_state,
      })),
    })),
    unknowns: [
      ...(evidenceRefs.length === 0
        ? ["当前项目没有经字节核验的 L2 证据链接：原件事实回查为 UNKNOWN，不能把定位或摘要当作事实结论。"]
        : []),
      ...(blockedRefs.length > 0
        ? [`有 ${blockedRefs.length} 条资产因回链不可解析或权利/访问受限被阻断消费；已列入缺口，未以空集合放行。`]
        : []),
    ],
  };

  // I03：关系与变化。
  const relations = byKind(["relation_hypothesis"]).map((item) => {
    const asset = assets.find((entry) => assetRef(entry) === item.ref) ?? {};
    const payload = obj(asset.payload);
    const subject = text(payload.subject, 160);
    const predicate = text(payload.predicate, 120);
    const objectText = text(payload.object, 160);
    const missing = [
      ...(subject ? [] : ["subject"]),
      ...(predicate ? [] : ["predicate"]),
      ...(objectText ? [] : ["object"]),
    ];
    return {
      ref: item.ref, title: item.title,
      subject: subject || null, predicate: predicate || null, object: objectText || null,
      direction: subject && predicate && objectText ? "subject→object" : null,
      statement: item.statement,
      evidence_state: missing.length ? "UNKNOWN_MISSING_FIELDS" : (item.source_refs.length ? "CANDIDATE_EVIDENCE_BACKLINK" : "UNKNOWN_NO_EVIDENCE_BACKLINK"),
      missing_fields: missing,
      qualification: item.qualification,
      source_refs: item.source_refs,
      evidence: evidenceLookup.find((entry) => entry.recognition_ref === item.ref)?.originals ?? [],
    };
  });
  const relationTexts = new Set(relations.map((entry) => stable([entry.subject, entry.predicate, entry.object])));
  const relationUnknowns = relations.filter((entry) => entry.missing_fields.length > 0)
    .map((entry) => ({ ref: entry.ref, reason: "关系缺少必要字段（主/谓/宾之一为空），保持 UNKNOWN，不由邻近文本推断。" }));
  void relationTexts;
  const relationsSection = {
    items: relations,
    changes: [],
    changes_note: "变化（Change）对象未在当前项目候选中形成；不以关系假设代替变化，也不生成新关系真源。",
    unknowns: [
      ...relationUnknowns,
      ...(relations.length === 0 ? ["当前项目尚无关系假设候选资产：关系与变化判断为 UNKNOWN（不是“不存在关系”）。"] : []),
    ],
    note: "关系假设只按候选呈现；方向由字段显式给出，不由语句猜测；未验证关系保持 UNKNOWN/DEFER。",
  };

  // I04：时空。
  const spacetime = byKind(["spacetime_candidate"]).map((item) => {
    const asset = assets.find((entry) => assetRef(entry) === item.ref) ?? {};
    const payload = obj(asset.payload);
    const period = text(payload.period_original, 200);
    const place = text(payload.place_original, 200);
    const missing = [
      ...(period ? [] : ["period_original"]),
      ...(place ? [] : ["place_original"]),
    ];
    return {
      ref: item.ref, title: item.title,
      period_original: period || null, place_original: place || null,
      statement: item.statement,
      missing_fields: missing,
      precision: missing.length ? "UNKNOWN" : "ORIGINAL_TERMS_ONLY_PRECISION_UNASSESSED",
      geometry: "NOT_RENDERED_NO_GEOMETRY_CLAIM",
      qualification: item.qualification,
      source_refs: item.source_refs,
    };
  });
  const spacetimeSection = {
    items: spacetime,
    unknowns: [
      ...spacetime.filter((entry) => entry.missing_fields.length > 0)
        .map((entry) => ({ ref: entry.ref, reason: `时空候选缺少 ${entry.missing_fields.join("/")}；保持 UNKNOWN，不猜补纪年或地点。` })),
      ...(spacetime.length === 0 ? ["当前项目尚无时空候选资产：时间/空间判断为 UNKNOWN（不是“没有历史时空”）。"] : []),
    ],
    note: "只呈现原始纪年/地名文本，不经历法换算、不生成精确边界或几何；时间精度与冲突未经独立验证。",
  };

  // I05：多种解释比较（与导演 A/B 分开）。
  const interpretations = byKind(["humanistic_insight"]).map((item) => {
    const asset = assets.find((entry) => assetRef(entry) === item.ref) ?? {};
    const payload = obj(asset.payload);
    const competing = payload.competing_explanations;
    const competingList = Array.isArray(competing)
      ? competing.map((entry) => text(entry, 400)).filter(Boolean)
      : (text(competing, 700) ? [text(competing, 700)] : []);
    return {
      ref: item.ref, title: item.title,
      statement: item.statement,
      comparison_basis: text(payload.comparison_basis, 400) || null,
      competing_explanations: competingList,
      supports: [] as string[],
      contradicts: [] as string[],
      evidence_state: competingList.length ? "COMPETING_LISTED_SUPPORT_UNASSESSED" : "UNKNOWN_SINGLE_OR_ABSENT_COMPARISON",
      qualification: item.qualification,
      source_refs: item.source_refs,
    };
  });
  const interpretationsSection = {
    items: interpretations,
    note: "人文洞察候选与 H1/H2 导演 A/B 方案是不同对象：A/B 是叙事方向，不是历史解释的证伪/竞争裁决；本区只并列候选解释及其自述依据，不造第二套解释真源、不代裁决。",
    unknowns: [
      ...(interpretations.length === 0 ? ["当前项目尚无人文洞察/解释候选：多种解释比较为 UNKNOWN。"] : []),
      ...interpretations.filter((entry) => entry.competing_explanations.length === 0)
        .map((entry) => ({ ref: entry.ref, reason: "该解释候选未列出竞争解释或反证；并列比较为 UNKNOWN，不制造反证样本。" })),
    ],
  };

  // I06：五母题线索（来自同一快照的 H1 finding，不由模型文本新推断）。
  const finding = input.plan ? obj(jsonColumn<Obj>(input.plan.finding, {})) : null;
  const motifCodes = finding ? arr(finding.motifCodes).map((code) => text(code, 8)).filter((code) => code in MOTIF_DEFS) : [];
  const motifsSection = {
    items: motifCodes.map((code) => ({
      code, name: MOTIF_DEFS[code].name, question: MOTIF_DEFS[code].question,
      historical_question: text(finding?.historicalQuestion, 500) || null,
      understanding_delta: text(finding?.understandingDelta, 500) || null,
      support_scope: text(finding?.supportScope, 500) || null,
      limitations: arr(finding?.limitations).map((entry) => text(entry, 300)).filter(Boolean),
      evidence_state: "H1_FINDING_ONLY_CANDIDATE_NOT_FACT",
    })),
    all_motifs: Object.keys(MOTIF_DEFS).map((code) => ({
      code, name: MOTIF_DEFS[code].name,
      applicable: motifCodes.includes(code) ? "CITED_BY_H1" : (finding ? "NOT_CITED_BY_H1" : "UNKNOWN"),
    })),
    note: "母题是追问方向，不是答案或史实。逐项适用判断仅来自同一快照的 H1 finding；未引用的母题不等于不适用。",
    unknowns: finding
      ? [
          ...(motifCodes.length === 0 ? ["H1 finding 未给出有效母题代码：母题线索为 UNKNOWN。"] : []),
          ...(arr(finding.limitations).length === 0 ? ["H1 finding 未给出限制项；按未知保留，不补为已证或可外推。"] : []),
        ]
      : ["当前尚未绑定 H1 finding（导演方案生成前）：母题线索、支持范围与限制均为 UNKNOWN。"],
  };

  // I07：当下生活联系。
  const presentConnections = byKind(["humanistic_insight"]).map((item) => {
    const asset = assets.find((entry) => assetRef(entry) === item.ref) ?? {};
    const payload = obj(asset.payload);
    const connection = text(payload.present_connection, 500);
    return {
      ref: item.ref, title: item.title,
      present_connection: connection || null,
      comparison_basis: text(payload.comparison_basis, 400) || null,
      statement: item.statement,
      evidence_state: connection ? "CANDIDATE_CLUE_NOT_HISTORICAL_FACT" : "UNKNOWN_NO_PRESENT_CONNECTION",
      qualification: item.qualification,
      source_refs: item.source_refs,
    };
  });
  const presentSection = {
    items: presentConnections,
    note: "当下联系只是线索：当代观察/体验不自动升格为历史事实，也不替代历史主张的证据。",
    unknowns: [
      ...presentConnections.filter((entry) => !entry.present_connection)
        .map((entry) => ({ ref: entry.ref, reason: "该人文洞察候选未给出当下联系字段；保持 UNKNOWN。" })),
      ...(presentConnections.length === 0 ? ["当前项目尚无历史—当下联系候选：当下生活联系为 UNKNOWN。"] : []),
    ],
  };

  // I08：未决问题与不确定性（与系统 HOLD、材料待核验严格分开）。
  const gapProjection = readResearchGapProjection(checkpoint.gapProjection);
  const materialRead = obj(checkpoint.materialRead);
  const openQuestionsSection = {
    system_hold: {
      task_status_hold_reason: text(checkpoint.holdReason, 160) || null,
      missing_requirements: arr(checkpoint.missingRequirements).map((entry) => text(entry, 160)).filter(Boolean),
      user_state: text(checkpoint.userState, 40) || null,
      note: "系统 HOLD 是执行/材料前置未满足，不是史料争议的“未决问题”。",
    },
    material_read: {
      state: text(materialRead.state, 40) || null,
      reason: text(materialRead.reason, 200) || null,
      note: "材料待核验表示当前材料尚未通过读取核验，不等于“研究没有缺口”。",
    },
    gaps: (gapProjection?.gaps ?? []).map((gap) => ({
      gap_id: gap.gap_id,
      kind: gap.kind,
      statement: gap.statement,
      missing_condition: gap.missing_condition,
      status: gap.status,
      blocking: gap.blocking,
      responsibility: gap.responsibility,
      next_action: gap.next_action,
      affected_refs: gap.affected_refs,
      source_category: gap.source_category ?? null,
      close_evidence: gap.close_evidence.map((item) => ({ kind: item.kind, ref: item.ref, layer: item.layer ?? null })),
      history: (gap.history ?? []).map((entry) => ({
        event: entry.event, at: entry.at, actor: entry.actor, basis: entry.basis,
        from_status: entry.from_status ?? null, to_status: entry.to_status ?? null,
      })),
    })),
    note: "未决问题来自研究任务结构化缺口投影及其历史；没有报出缺口不等于不存在不确定性；本投影不新增独立 OpenQuestion 表。",
    unknowns: gapProjection ? [] : ["当前研究任务还没有结构化缺口投影（gapProjection 未生成）；未决问题状态为 UNKNOWN。"],
  };

  const u1 = evidence.decision ? {
    decision: evidence.decision.decision,
    receipt_id: evidence.decision.receipt_id,
    current_valid: evidence.decision.current_valid,
    snapshot_digest: evidence.current_digest,
  } : null;
  const u2Direction = direction.decision ? {
    decision: direction.decision.decision,
    u2_outcome: direction.decision.u2_outcome,
    receipt_id: direction.decision.receipt_id,
    current_valid: direction.decision.current_valid,
  } : null;
  const u2Plan = input.plan
    ? readU2PlanProjection(checkpoint, input.taskId, {
        plan_id: input.plan.plan_id, selected: input.plan.selected, beats: input.plan.beats,
      })
    : null;

  const overviewItems = [
    ...(originals.length ? [{ kind: "L0_ORIGINAL", count: originals.length, detail: "已登记私有原件（来源身份与权利另核）" }] : []),
    ...(readUnitRefs.length ? [{ kind: "L1_READ_UNIT", count: readUnitRefs.length, detail: "原件阅读定位单元" }] : []),
    ...(evidenceRefs.length ? [{ kind: "L2_EVIDENCE_LINK", count: evidenceRefs.length, detail: "逐字证据链接（qualification=UNASSESSED）" }] : []),
    ...Object.entries(countByKind).map(([kind, count]) => ({ kind: `STUDIO_ASSET:${kind}`, count, detail: "项目私有工作修订候选" })),
  ];

  return {
    schema: "mohen.studio-recognition.v1",
    scope: {
      project_id: input.projectId,
      task_id: input.taskId,
      plan_id: input.planId,
      research_snapshot_hash: input.plan ? text(input.plan.research_snapshot_hash, 64) || null : null,
      evidence_snapshot_digest: evidence.current_digest,
      recognition_digest: createHash("sha256").update(stable({
        project: input.projectId, task: input.taskId,
        assets: items.map((item) => [item.ref, item.content_state, item.access_state]),
        snapshot: snapshot.snapshot_hash ?? null,
      })).digest("hex"),
      generated_at: input.generatedAt ?? new Date().toISOString(),
    },
    decisions: { u1, u2_direction: u2Direction, u2_plan_adoption: u2Plan },
    boundaries: {
      candidate_is_not_fact: true,
      formal_qualification: "未在本投影内代签或提升；正式 L0—L5 独立 Gate 资格由既有合格读取/检索链单独核对。",
      no_new_knowledge_store: true,
      no_new_schema: true,
      no_provider_call: true,
    },
    overview: {
      counts: {
        originals: originals.length,
        read_units: readUnitRefs.length,
        evidence_links: evidenceRefs.length,
        assets: items.length,
        assets_by_kind: countByKind,
        blocked_assets: blockedRefs.length,
        snapshot_asset_refs: assetRefs.length,
      },
      layer_coverage: obj(snapshot.layer_coverage),
      items: overviewItems,
      gaps: arr(snapshot.gaps).map((entry) => text(entry, 400)).filter(Boolean),
      materials: arr(snapshot.private_material_ids).length,
    },
    fact_and_interpretation: factAndInterpretation,
    relations: relationsSection,
    spacetime: spacetimeSection,
    interpretations: interpretationsSection,
    motifs: motifsSection,
    present_connections: presentSection,
    open_questions: openQuestionsSection,
    evidence_lookup: evidenceLookup,
    not_connected: [
      "world.claim_revisions / 世界关系主张的通用项目读取未由本投影放开（不扩大 Claim 读取权、不新增数据库函数或 GRANT）；正式主张资格由既有合格读取链单独核对。",
      "本投影不写入任何对象、不触发 Provider/D00、不改变 U1/U2 决定或导演方案。",
    ],
  };
}

export type ReadStudioRecognitionResult =
  | { ok: true; recognition: Obj }
  | { ok: false; reason: "task_not_accessible" | "project_binding_required" | "plan_project_mismatch" | "recognition_unavailable" };

/** 服务端只读加载：逐请求绑定 Task→Project→Owner，再组合既有真源构造认识投影。 */
export async function readStudioRecognition(params: {
  taskId: string;
  actorUserId: string;
  sessionToken: string;
  planId?: string | null;
}): Promise<ReadStudioRecognitionResult> {
  const task = await getTaskStatus(params.taskId, params.sessionToken, params.actorUserId);
  if (!task) return { ok: false, reason: "task_not_accessible" };
  const rawCheckpoint = task.checkpoint;
  let checkpoint: Obj;
  try {
    const parsed = typeof rawCheckpoint === "string" ? JSON.parse(rawCheckpoint) : rawCheckpoint;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { ok: false, reason: "recognition_unavailable" };
    checkpoint = parsed as Obj;
  } catch {
    return { ok: false, reason: "recognition_unavailable" };
  }
  const studio = obj(checkpoint.studio);
  const projectId = text(studio.project_id, 64);
  if (!isUuid(projectId)) return { ok: false, reason: "project_binding_required" };

  const planId = params.planId && isUuid(params.planId) ? params.planId.toLowerCase() : null;
  let plan: Obj | null = null;
  if (planId) {
    plan = await getDirectorPlan(planId);
    if (!plan || text(plan.project_id, 64) !== projectId) return { ok: false, reason: "plan_project_mismatch" };
  }

  const snapshotRead = await readStudioResearchProject(projectId, params.sessionToken, { persistReadingNotes: false });
  const assets = await studioAssetStore().listAssets(projectId, params.sessionToken, { excludeGeneratedReadingNotes: true });
  const readingRepository = createPrivateTextReadingRepository(getNodePgPool());
  const originalChains: RecognitionInput["originalChains"] = [];
  for (const original of arr(snapshotRead.snapshot.original_refs).slice(0, 20).map(obj)) {
    const originalId = text(original.original_id, 64);
    if (!isUuid(originalId)) continue;
    try {
      const context = await readingRepository.listByOriginal(originalId, params.sessionToken);
      originalChains.push({
        original,
        readUnits: arr(context.readings).map(obj),
      });
    } catch {
      originalChains.push({ original, readUnits: [], error: "READ_UNITS_UNAVAILABLE" });
    }
  }

  const recognition = buildRecognitionProjection({
    taskId: params.taskId,
    projectId,
    checkpoint,
    snapshot: obj(snapshotRead.snapshot),
    assets: assets as unknown as Obj[],
    originalChains,
    plan,
    planId,
  });
  return { ok: true, recognition };
}
