// apps/web/lib/admin-knowledge-assets.ts — 知识链资产治理视图（只读）
//
// 目标：只要一条记录进了库，运营者就能在管理界面看到它——不管它有没有签发过资格。
// 之前管理台只能看「某个 Studio 项目内的受限资产」和作品，其余 1600 余行知识资产
// （来源、读取、证据、主张、发现、投影、种子、语料、路径、证据指针等）在界面上不可见。
//
// 本模块只读：不签发 Gate、不改任何行、不隐藏未签发的对象。资格状态如实分三种：
//   · valid     —— 当前有独立签发且内容未变（可被相应消费者使用）
//   · stale     —— 签过，但内容/依赖已变（须重签）
//   · unsigned  —— 从未签发过任何门
import { queryRows } from "@mohen/data-access";

export type KnowledgeLayer = "原始资料" | "读取" | "世界" | "意义" | "证据" | "读模型";

export type KnowledgeQualification = "valid" | "stale" | "unsigned";

export interface KnowledgeKindDef {
  kind: string;
  label: string;
  layer: KnowledgeLayer;
  table: string;
  keyCol: string;
  /** SQL 表达式：一行的人可读标题。 */
  labelExpr: string;
  /** SQL 表达式：次要信息。 */
  metaExpr: string;
  orderCol: string;
}

const left80 = (expr: string) => `left(coalesce(${expr}, ''), 80)`;

export const KNOWLEDGE_KINDS: KnowledgeKindDef[] = [
  {
    kind: "source", label: "来源", layer: "原始资料",
    table: "source.sources", keyCol: "source_id",
    labelExpr: `coalesce(nullif(title, ''), nullif(source_uri_or_catalog_no, ''), source_id::text)`,
    metaExpr: `concat_ws(' · ', nullif(source_type, ''), nullif(provider, ''), nullif(provenance_status, ''), nullif(content_availability, ''))`,
    orderCol: "created_at",
  },
  {
    kind: "source_version", label: "来源版本", layer: "原始资料",
    table: "source.source_versions", keyCol: "source_version_id",
    labelExpr: `coalesce(nullif(version_label, ''), source_version_id::text)`,
    metaExpr: `concat_ws(' · ', '取得 ' || coalesce(retrieved_at::text, '未记录'), 'sha256 ' || left(coalesce(checksum_sha256, ''), 12))`,
    orderCol: "retrieved_at",
  },
  {
    kind: "raw_item", label: "原始条目", layer: "原始资料",
    table: "source.raw_items", keyCol: "raw_item_id",
    labelExpr: `concat_ws(' ', nullif(media_type, ''), coalesce(byte_size::text || ' B', ''))`,
    metaExpr: `coalesce(nullif(storage_ref, ''), '无存储引用')`,
    orderCol: "created_at",
  },
  {
    kind: "read_run", label: "读取批次", layer: "读取",
    table: "source.read_runs", keyCol: "read_run_id",
    labelExpr: `concat_ws(' ', nullif(engine, ''), nullif(version, ''))`,
    metaExpr: `concat_ws(' · ', nullif(status, ''), 'method ' || coalesce(method_set::text, '{}'))`,
    orderCol: "created_at",
  },
  {
    kind: "read_unit", label: "读取单元", layer: "读取",
    table: "source.read_units", keyCol: "read_unit_id",
    labelExpr: `concat_ws(' #', nullif(kind, ''), ordinal::text)`,
    metaExpr: `concat_ws(' · ', nullif(method_code, ''), ${left80("locator::text")})`,
    orderCol: "created_at",
  },
  {
    kind: "material_evidence", label: "材料证据", layer: "证据",
    table: "evidence.material_evidence", keyCol: "evidence_id",
    labelExpr: left80("coalesce(nullif(literal_reading, ''), nullif(normalized_text, ''), nullif(raw_excerpt_or_region::text, ''))"),
    metaExpr: `concat_ws(' · ', nullif(evidence_type, ''), nullif(modality, ''), nullif(maturity::text, ''), nullif(quote_review_status, ''))`,
    orderCol: "created_at",
  },
  {
    kind: "evidence_pointer", label: "证据指针", layer: "证据",
    table: "read_model.evidence_pointers", keyCol: "evidence_pointer_id",
    labelExpr: left80("display_excerpt"),
    metaExpr: `concat_ws(' · ', nullif(display_locator::text, ''), '原证据 ' || left(evidence_id::text, 8))`,
    orderCol: "generated_at",
  },
  {
    kind: "entity", label: "实体", layer: "世界",
    table: "world.entities", keyCol: "entity_id",
    labelExpr: `coalesce(nullif(canonical_label, ''), entity_id::text)`,
    metaExpr: `concat_ws(' · ', nullif(entity_type, ''), nullif(maturity::text, ''))`,
    orderCol: "created_at",
  },
  {
    kind: "event", label: "事件", layer: "世界",
    table: "world.events", keyCol: "event_id",
    labelExpr: `coalesce(nullif(canonical_label, ''), event_id::text)`,
    metaExpr: `concat_ws(' · ', nullif(event_type, ''), nullif(maturity::text, ''))`,
    orderCol: "created_at",
  },
  {
    kind: "relation_claim", label: "关系主张", layer: "世界",
    table: "world.relation_claims", keyCol: "relation_claim_id",
    labelExpr: `concat_ws(' ', nullif(relation_type, ''), '(' || left(subject_entity_id::text, 8), '→', left(coalesce(object_entity_id::text, object_value::text, ''), 8) || ')')`,
    metaExpr: `concat_ws(' · ', nullif(maturity::text, ''), ${left80("expression_rule::text")})`,
    orderCol: "created_at",
  },
  {
    kind: "change", label: "变化", layer: "世界",
    table: "world.changes", keyCol: "change_id",
    labelExpr: `concat_ws(' ', nullif(change_type, ''), left(subject_entity_id::text, 8))`,
    metaExpr: left80("time_scope::text"),
    orderCol: "created_at",
  },
  {
    kind: "claim_revision", label: "主张修订", layer: "世界",
    table: "world.claim_revisions", keyCol: "claim_revision_id",
    labelExpr: `concat_ws(' ', nullif(subject_kind, ''), '修订 ' || coalesce(revision_no::text, '?'), '· 家族 ' || left(coalesce(claim_family_id::text, ''), 8))`,
    metaExpr: `concat_ws(' · ', nullif(producer_method_id, ''), nullif(producer_method_version, ''))`,
    orderCol: "authored_at",
  },
  {
    kind: "finding", label: "发现", layer: "意义",
    table: "meaning.findings", keyCol: "finding_id",
    labelExpr: left80("coalesce(nullif(human_question, ''), nullif(interpretive_statement, ''))"),
    metaExpr: `concat_ws(' · ', nullif(finding_type, ''), nullif(maturity::text, ''), '支持对象 ' || coalesce(jsonb_array_length(supporting_world_objects)::text, '0'))`,
    orderCol: "created_at",
  },
  {
    kind: "present_connection", label: "今昔连接", layer: "意义",
    table: "meaning.present_connections", keyCol: "present_connection_id",
    labelExpr: `coalesce(nullif(connection_type, ''), present_connection_id::text)`,
    metaExpr: left80("observed_state::text"),
    orderCol: "created_at",
  },
  {
    kind: "open_question", label: "开放问题", layer: "意义",
    table: "meaning.open_questions", keyCol: "open_question_id",
    labelExpr: left80("question"),
    metaExpr: `concat_ws(' · ', nullif(status, ''), ${left80("next_research_action")})`,
    orderCol: "created_at",
  },
  {
    kind: "world_projection", label: "世界投影", layer: "读模型",
    table: "read_model.world_projections", keyCol: "projection_id",
    labelExpr: `coalesce(nullif(projection_key, ''), projection_id::text)`,
    metaExpr: `'源自发现 ' || coalesce(cardinality(derived_from_finding_ids)::text, '0') || ' 条 · ' || coalesce(generated_at::text, '')`,
    orderCol: "generated_at",
  },
  {
    kind: "story_seed", label: "故事种子", layer: "读模型",
    table: "read_model.story_seeds", keyCol: "story_seed_id",
    labelExpr: `coalesce(nullif(title, ''), nullif(seed_key, ''), story_seed_id::text)`,
    metaExpr: `concat_ws(' · ', nullif(seed_key, ''), '证据指针 ' || coalesce(cardinality(evidence_pointer_ids)::text, '0') || ' 条')`,
    orderCol: "generated_at",
  },
  {
    kind: "agent_context", label: "智能体语料", layer: "读模型",
    table: "read_model.agent_contexts", keyCol: "agent_context_id",
    labelExpr: `coalesce(nullif(context_key, ''), agent_context_id::text)`,
    metaExpr: `'源自发现 ' || coalesce(cardinality(derived_from_finding_ids)::text, '0') || ' 条 · ' || coalesce(generated_at::text, '')`,
    orderCol: "generated_at",
  },
  {
    kind: "discovery_path", label: "发现路径", layer: "读模型",
    table: "read_model.discovery_paths", keyCol: "discovery_path_id",
    labelExpr: `coalesce(nullif(path_key, ''), discovery_path_id::text)`,
    metaExpr: `'步骤 ' || coalesce(jsonb_array_length(steps)::text, '0') || ' · 源自发现 ' || coalesce(cardinality(derived_from_finding_ids)::text, '0') || ' 条'`,
    orderCol: "generated_at",
  },
  {
    kind: "map_timeline_projection", label: "时空投影", layer: "读模型",
    table: "read_model.map_timeline_projections", keyCol: "map_timeline_projection_id",
    labelExpr: `coalesce(nullif(projection_key, ''), map_timeline_projection_id::text)`,
    metaExpr: `'源自世界对象 ' || coalesce(jsonb_array_length(derived_from_world_objects)::text, '0') || ' 条'`,
    orderCol: "generated_at",
  },
];

export const KNOWLEDGE_LAYERS: KnowledgeLayer[] = ["原始资料", "读取", "世界", "意义", "证据", "读模型"];

export function knowledgeKind(kind: string): KnowledgeKindDef | null {
  return KNOWLEDGE_KINDS.find((k) => k.kind === kind) ?? null;
}

export interface KnowledgeKindCount {
  kind: string; label: string; layer: KnowledgeLayer;
  total: number; audits: number; validObjects: number; staleObjects: number;
}

export interface KnowledgeAssetRow {
  kind: string; id: string; label: string; meta: string;
  qualification: KnowledgeQualification;
  auditCount: number;
  /** 该对象当前有效的门（如 G4、G5）。 */
  validGates: string[];
}

const QUAL_LABEL: Record<KnowledgeQualification, string> = {
  valid: "资格有效",
  stale: "签过但已失效·须重签",
  unsigned: "从未签发",
};

export function qualificationLabel(q: KnowledgeQualification): string {
  return QUAL_LABEL[q] ?? q;
}

/** 全部知识类型的存量与资格覆盖（一条 SQL 取总量，两条取审计聚合）。 */
export async function listKnowledgeKindCounts(): Promise<KnowledgeKindCount[]> {
  // 审计聚合拆成两条：条数按全表数（便宜），当前有效只数带内容指纹的签发行。
  // 没有指纹的历史行不可能当前有效，对它逐行调判定函数既改不了结果，又白跑 711 行。
  const [counts, auditTotals, validAgg] = await Promise.all([
    queryRows(
      KNOWLEDGE_KINDS.map((k) => `select '${k.kind}' as kind, count(*)::int as n from ${k.table}`).join("\nunion all\n")
    ) as unknown as Promise<Array<{ kind: string; n: number }>>,
    queryRows(
      `select object_type as kind, count(*)::int as audits from control.gate_audits group by 1`
    ) as unknown as Promise<Array<{ kind: string; audits: number }>>,
    queryRows(
      `select object_type as kind, count(distinct object_id)::int as valid_objects
         from control.gate_audits
        where artifact_revision is not null
          and control.current_qualification_is_valid(gate_audit_id)
        group by 1`
    ) as unknown as Promise<Array<{ kind: string; valid_objects: number }>>,
  ]);

  const totalBy = new Map(counts.map((c) => [c.kind, Number(c.n)]));
  const auditsBy = new Map(auditTotals.map((a) => [a.kind, Number(a.audits)]));
  const validBy = new Map(validAgg.map((a) => [a.kind, Number(a.valid_objects)]));
  return KNOWLEDGE_KINDS.map((k) => {
    const total = totalBy.get(k.kind) ?? 0;
    const validObjects = validBy.get(k.kind) ?? 0;
    return {
      kind: k.kind, label: k.label, layer: k.layer, total,
      audits: auditsBy.get(k.kind) ?? 0,
      validObjects,
      staleObjects: Math.max(0, total - validObjects),
    };
  });
}

/** 某一类型的资产分页。含未签发对象——入库即可见。 */
export async function listKnowledgeAssets(input: {
  kind: string; q?: string; limit?: number; offset?: number;
}): Promise<{ rows: KnowledgeAssetRow[]; total: number }> {
  const def = knowledgeKind(input.kind);
  if (!def) throw new Error("unknown_kind");
  const limit = Math.min(Math.max(Number(input.limit ?? 20), 1), 100);
  const offset = Math.max(Number(input.offset ?? 0), 0);
  const q = (input.q ?? "").trim();
  const where = q ? `where (${def.labelExpr}) ilike :'q'` : "";
  const params: Record<string, string | number> = { limit, offset };
  if (q) params.q = `%${q}%`;

  const rows = await queryRows(
    `select ${def.keyCol}::text as id, (${def.labelExpr}) as label, (${def.metaExpr}) as meta
       from ${def.table}
       ${where}
      order by ${def.orderCol} desc nulls last, ${def.keyCol}
      limit :'limit' offset :'offset'`,
    params
  ) as unknown as Array<{ id: string; label: string | null; meta: string | null }>;

  const totalRow = await queryRows(
    `select count(*)::int as n from ${def.table} ${where}`, q ? { q: `%${q}%` } : {}
  ) as unknown as Array<{ n: number }>;

  const audits = await queryRows(
    `select object_id::text as id, gate_code, count(*)::int as n,
            count(case when control.current_qualification_is_valid(gate_audit_id) then 1 end)::int as valid_n
       from control.gate_audits
      where object_type = :'kind'
      group by 1, 2`,
    { kind: def.kind }
  ) as unknown as Array<{ id: string; gate_code: string; n: number; valid_n: number }>;

  const byId = new Map<string, { n: number; validGates: string[] }>();
  for (const a of audits) {
    const entry = byId.get(a.id) ?? { n: 0, validGates: [] };
    entry.n += Number(a.n);
    if (Number(a.valid_n) > 0) entry.validGates.push(a.gate_code);
    byId.set(a.id, entry);
  }

  return {
    total: Number(totalRow[0]?.n ?? 0),
    rows: rows.map((r) => {
      const agg = byId.get(r.id);
      const auditCount = agg?.n ?? 0;
      const validGates = agg?.validGates ?? [];
      return {
        kind: def.kind,
        id: r.id,
        label: r.label || r.id.slice(0, 8),
        meta: r.meta || "",
        auditCount,
        validGates,
        qualification: validGates.length ? "valid" : auditCount > 0 ? "stale" : "unsigned",
      };
    }),
  };
}

export interface KnowledgeAssetDetail {
  kind: string; id: string; label: string; payload: unknown;
  qualification: KnowledgeQualification;
  audits: Array<{
    gate_code: string; result: string; decision_origin: string; consumer: string;
    signed_at: string | null; current: boolean; artifact_revision: string | null;
    live_revision: string | null;
  }>;
}

/** 单条资产详情：原始字段 + 全部门审计（含是否随内容变化失效）。 */
export async function getKnowledgeAsset(kind: string, id: string): Promise<KnowledgeAssetDetail | null> {
  const def = knowledgeKind(kind);
  if (!def) return null;
  const rows = await queryRows(
    `select t.*, (${def.labelExpr}) as mohen_label from ${def.table} t where ${def.keyCol} = :'id'::uuid`,
    { id }
  ) as unknown as Array<Record<string, unknown>>;
  if (!rows.length) return null;

  const audits = await queryRows(
    `select g.gate_code, g.result, g.decision_origin, g.consumer, g.signed_at::text as signed_at,
            control.current_qualification_is_valid(g.gate_audit_id) as current,
            g.artifact_revision,
            control.artifact_revision_for(g.object_type, g.object_id) as live_revision
       from control.gate_audits g
      where g.object_type = :'kind' and g.object_id = :'id'::uuid
      order by g.signed_at desc`,
    { kind: def.kind, id }
  ) as unknown as Array<{
    gate_code: string; result: string; decision_origin: string; consumer: string;
    signed_at: string | null; current: boolean; artifact_revision: string | null; live_revision: string | null;
  }>;

  const qualification: KnowledgeQualification = audits.some((a) => a.current)
    ? "valid" : audits.length ? "stale" : "unsigned";

  // mohen_label 只是视图别名，不作为原始字段对外，避免混淆真实列。
  const { mohen_label: labelAlias, ...payload } = rows[0];

  return {
    kind: def.kind,
    id,
    label: String(labelAlias ?? id),
    payload,
    qualification,
    audits: audits.map((a) => ({ ...a, current: a.current === true })),
  };
}
