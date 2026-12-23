// WP-G1-06 / STD-R01：Studio 独立只读合格知识检索（不创建任务、不调用模型/Provider、不写库）。
//
// 复用既有两套资格真源，不复制检索逻辑、不新建知识库/索引/Agent：
//   - G5 L5 发布 read_model：retrieveMaterials（按当前 consumer/purpose/scope 与 G5 资格过滤）
//   - Owner/Project G0—G4 正式知识：retrieveQualifiedFormalProject（同一签名事务内重核 ACTIVE Project/Owner）
// 每次调用都在目标端重新校验 Session→Owner→ACTIVE Project 与资格上下文；
// 共享 L0—L4 覆盖仍为 NOT_VERIFIED，跨 Project 低层复用未证保持受限。
import {
  createPrivateOriginalRepository,
  createPrivateTextReadingRepository,
  getNodePgPool,
} from "@mohen/data-access";
import type { Material } from "@mohen/agent-runtime";
import { consumerContext } from "../kad1-policy.mjs";
import { studioAssetStore } from "../studio-assets";
import { retrieveMaterials } from "./retrieve";
import { retrieveQualifiedFormalProject, type FormalQualifiedRef } from "./retrieve-formal";
import { planStudioKnowledgeRoute, type StudioKnowledgeRouting } from "./knowledge-routing.mjs";
import {
  ROUTE_SATISFIABLE_GAP_KINDS,
  buildGapCandidates,
  gapCloseEvidenceForRoute,
  reconcileResearchGapProjection,
  type ResearchGapProjection,
} from "./research-gaps";

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const ALLOWED_ASSET_KINDS = new Set([
  "source_anchor", "reading_note", "evidence_note", "spacetime_candidate",
  "relation_hypothesis", "humanistic_insight", "research_collection", "citation_snapshot",
]);
const MAX_QUERY_TERMS = 8;
const MAX_TERM_LENGTH = 90;
const MAX_QUERY_LENGTH = 500;

export type KnowledgeQueryNormalization =
  | { ok: true; terms: string[] }
  | { ok: false; reason: "query_required" | "query_too_long" | "query_too_many_terms" };

/** 只做分隔与去重；不生成、不联想额外检索词，用户没给的词不补。 */
export function normalizeKnowledgeQuery(query: unknown): KnowledgeQueryNormalization {
  let raw: unknown[];
  if (typeof query === "string") {
    const trimmed = query.trim();
    if (!trimmed) return { ok: false, reason: "query_required" };
    if (trimmed.length > MAX_QUERY_LENGTH) return { ok: false, reason: "query_too_long" };
    raw = trimmed.split(/[\s,，、;；|]+/);
  } else if (Array.isArray(query)) {
    raw = query;
  } else {
    return { ok: false, reason: "query_required" };
  }
  const terms: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const term = item.trim();
    if (!term) continue;
    if (term.length > MAX_TERM_LENGTH) return { ok: false, reason: "query_too_long" };
    if (!terms.includes(term)) terms.push(term);
  }
  if (!terms.length) return { ok: false, reason: "query_required" };
  if (terms.length > MAX_QUERY_TERMS) return { ok: false, reason: "query_too_many_terms" };
  return { ok: true, terms };
}

type Obj = Record<string, unknown>;
const object = (value: unknown): Obj =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Obj) : {};
const safeRef = (value: unknown): string =>
  typeof value === "string" && /^[a-f0-9-]{36}$/i.test(value) ? value : "";
const text = (value: unknown, max = 200): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

/**
 * 只读项目快照：与 readStudioResearchProject 的资格/覆盖口径一致，但不写 use event、
 * 不落 reading note，仅调用只读列举与读取接口。跨 Owner/非 ACTIVE 项目直接拒绝。
 */
async function readOnlyProjectSnapshot(
  projectId: string,
  sessionToken: string
): Promise<{ snapshot: Obj; degraded: boolean; failureCode?: string }> {
  const store = studioAssetStore();
  const projects = await store.listProjects(sessionToken);
  const project = (projects as unknown as Obj[]).find(
    (item) => item && item.project_id === projectId && item.lifecycle_status === "ACTIVE"
  );
  if (!project) throw new Error("STUDIO_PROJECT_NOT_FOUND");
  try {
    const [assets, originals] = await Promise.all([
      store.listAssets(projectId, sessionToken, { excludeGeneratedReadingNotes: true }),
      createPrivateOriginalRepository(getNodePgPool()).listForProject(projectId, sessionToken),
    ]);
    const originalRefs: Obj[] = [];
    const assetRefs: Obj[] = [];
    const originalAssetIds = new Set<string>();
    for (const original of originals as unknown as Obj[]) {
      const originalId = safeRef(original.original_id);
      if (!originalId || original.state !== "STORED_VERIFIED") continue;
      originalAssetIds.add(text(original.asset_id, 64));
      originalRefs.push({
        original_id: originalId,
        project_id: projectId,
        asset_id: original.asset_id,
        asset_revision_id: original.asset_revision_id,
        rights_status: "DECLARED_UNVERIFIED",
      });
    }
    for (const asset of assets as unknown as Obj[]) {
      const assetId = safeRef(asset.asset_id);
      const revisionId = safeRef(asset.revision_id);
      const kind = text(asset.asset_kind, 80);
      const access = text(asset.access_state, 40);
      const state = text(asset.content_state, 40);
      if (!assetId || !revisionId || !ALLOWED_ASSET_KINDS.has(kind) || access === "REVOKED" || state === "ARCHIVED") continue;
      if (originalAssetIds.has(assetId)) continue;
      assetRefs.push({ asset_id: assetId, revision_id: revisionId, asset_kind: kind });
    }
    const readingRepository = createPrivateTextReadingRepository(getNodePgPool());
    const readingLimit = 50;
    let readUnitCount = 0;
    let evidenceCount = 0;
    let readingsTruncated = false;
    for (const original of originals as unknown as Obj[]) {
      const originalId = safeRef(original.original_id);
      if (!originalId || original.state !== "STORED_VERIFIED") continue;
      const context = await readingRepository.listByOriginal(originalId, sessionToken);
      if (context.project_id !== projectId || context.asset_revision_id !== original.asset_revision_id ||
          context.sha256 !== original.sha256 || context.direct_storage_reference_exposed !== false)
        throw new Error("STUDIO_RESEARCH_READ_BINDING_INVALID");
      const readings = Array.isArray(context.readings) ? context.readings : [];
      if (readUnitCount + readings.length > readingLimit) readingsTruncated = true;
      for (const readingValue of readings) {
        if (readUnitCount >= readingLimit) break;
        readUnitCount++;
        const reading = object(readingValue);
        const evidence = Array.isArray(reading.evidence) ? reading.evidence.map(object) : [];
        evidenceCount += evidence.filter((item) =>
          safeRef(item.evidence_id) && safeRef(item.link_id) &&
          item.qualification === "UNASSESSED" && typeof item.literal_reading === "string").length;
      }
    }
    const candidateL3 = assetRefs.filter((a) => ["spacetime_candidate", "relation_hypothesis"].includes(String(a.asset_kind))).length;
    const candidateL4 = assetRefs.filter((a) => a.asset_kind === "humanistic_insight").length;
    const snapshot: Obj = {
      schema: "mohen.studio-knowledge-read-snapshot.v1",
      project_id: projectId,
      project_scope: object(project.research_scope),
      asset_refs: assetRefs,
      blocked_asset_refs: [],
      original_refs: originalRefs,
      layer_coverage: {
        L0: { private_originals: originalRefs.length, status: "OWNER_PROJECT_SCOPED" },
        L1: { read_units: readUnitCount, status: "UNASSESSED_CANDIDATE" },
        L2: { verified_links: evidenceCount, status: "UNASSESSED_CANDIDATE" },
        L3: { project_candidates: candidateL3, status: "PROJECT_CANDIDATES_ONLY" },
        L4: { project_candidates: candidateL4, status: "PROJECT_CANDIDATES_ONLY" },
        L5: { status: "SEPARATE_CURRENT_G5_QUALIFIED_READ_MODEL" },
      },
      assets_truncated: assets.length >= 100,
      originals_truncated: originals.length >= 20,
      readings_truncated: readingsTruncated,
      materials_truncated: false,
      storage_key_exposed: false,
      source_table_direct_select: false,
    };
    return { snapshot, degraded: false };
  } catch (error) {
    if (error instanceof Error && error.message === "STUDIO_RESEARCH_READ_BINDING_INVALID") throw error;
    const failureCode =
      error instanceof Error && /^[A-Z0-9_]{3,80}$/.test(error.message) ? error.message : "PROJECT_SNAPSHOT_UNAVAILABLE";
    return { snapshot: {}, degraded: true, failureCode };
  }
}

export interface StudioKnowledgeReadResult {
  schema: "mohen.studio-knowledge-read.v1";
  project_id: string;
  query: { terms: string[] };
  context: { consumer: "agent"; purpose: unknown; scope: unknown };
  g5_l5: {
    coverage: string;
    degraded: boolean;
    count: number;
    refs: Array<{ id: string; kind: string; epistemic: string; source_ref: string; snippet: string }>;
  };
  project_formal: {
    coverage: string;
    shared_coverage: "NOT_VERIFIED";
    degraded: boolean;
    truncated: boolean;
    count: number;
    refs: FormalQualifiedRef[];
    failure_code: string | null;
  };
  project_snapshot: { available: boolean; degraded: boolean; failure_code: string | null };
  knowledge_route: StudioKnowledgeRouting | null;
  degraded: boolean;
  read_only: {
    task_created: false;
    provider_called: false;
    persisted: false;
    discovery_triggered: false;
  };
}

export interface StudioKnowledgeReadOptions {
  projectId: string;
  /** 已由路由校验的原始查询（字符串或字符串数组）。 */
  query: unknown;
  /** getSession 签发的短时数据库会话令牌。 */
  sessionToken: string;
  limit?: number;
}

export async function readStudioQualifiedKnowledge(
  options: StudioKnowledgeReadOptions
): Promise<{ ok: true; result: StudioKnowledgeReadResult } | { ok: false; reason: string; status: number }> {
  const { projectId, sessionToken } = options;
  if (typeof projectId !== "string" || !UUID.test(projectId)) return { ok: false, reason: "project_id_required", status: 400 };
  if (typeof sessionToken !== "string" || !sessionToken) return { ok: false, reason: "login_required", status: 401 };
  const normalizedQuery = normalizeKnowledgeQuery(options.query);
  if (!normalizedQuery.ok) return { ok: false, reason: normalizedQuery.reason, status: 400 };
  const context = consumerContext("agent");
  if (!context || object(context.scope).requested_action !== "read")
    return { ok: false, reason: "AGENT_QUALIFICATION_CONTEXT_REQUIRED", status: 503 };
  const qualification = { consumer: "agent" as const, ...context };
  const limitRaw = options.limit === undefined ? 24 : Number(options.limit);
  const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(24, Math.trunc(limitRaw))) : 24;

  let snapshotResult: { snapshot: Obj; degraded: boolean; failureCode?: string };
  try {
    snapshotResult = await readOnlyProjectSnapshot(projectId, sessionToken);
  } catch (error) {
    if (error instanceof Error && error.message === "STUDIO_PROJECT_NOT_FOUND")
      return { ok: false, reason: "project_not_found", status: 404 };
    throw error;
  }

  const [l5, formal] = await Promise.all([
    retrieveMaterials(normalizedQuery.terms, limit, { qualification }),
    retrieveQualifiedFormalProject(projectId, normalizedQuery.terms, qualification, sessionToken),
  ]);
  const projectSnapshot = snapshotResult.degraded ? null : snapshotResult.snapshot;
  const route = planStudioKnowledgeRoute({
    qualifiedL5: l5.materials,
    qualifiedFormalL0L4: formal.refs,
    projectSnapshot,
    lookupDegraded: l5.degraded,
    formalLookupDegraded: formal.degraded === true,
    l5Coverage: l5.coverage,
    projectFormalCoverageComplete: formal.projectQualifiedCoverage === "COMPLETE",
    sharedL0L4CoverageComplete: false,
  });
  const l5Refs = l5.materials.map((m: Material) => ({
    id: String(m.id ?? ""),
    kind: String(m.kind ?? ""),
    epistemic: String(m.epistemic ?? "UNKNOWN"),
    source_ref: String(m.sourceRef ?? "").slice(0, 400),
    snippet: String(m.snippet ?? "").slice(0, 400),
  }));
  return {
    ok: true,
    result: {
      schema: "mohen.studio-knowledge-read.v1",
      project_id: projectId,
      query: { terms: normalizedQuery.terms },
      context: { consumer: "agent", purpose: context.purpose, scope: context.scope },
      g5_l5: { coverage: l5.coverage, degraded: l5.degraded === true, count: l5Refs.length, refs: l5Refs },
      project_formal: {
        coverage: formal.projectQualifiedCoverage,
        shared_coverage: "NOT_VERIFIED",
        degraded: formal.degraded === true,
        truncated: formal.truncated === true,
        count: formal.refs.length,
        refs: formal.refs,
        failure_code: formal.failureCode ?? null,
      },
      project_snapshot: {
        available: projectSnapshot !== null,
        degraded: snapshotResult.degraded,
        failure_code: snapshotResult.failureCode ?? null,
      },
      knowledge_route: route,
      degraded: l5.degraded === true || formal.degraded === true || snapshotResult.degraded,
      read_only: { task_created: false, provider_called: false, persisted: false, discovery_triggered: false },
    },
  };
}

/**
 * 只读检索结果 → 缺口投影（供独立检索响应展示；不落库）。
 * 只用于单次只读视图，不冒充已持久化的任务缺口状态。
 */
export function projectKnowledgeReadGaps(result: StudioKnowledgeReadResult): ResearchGapProjection {
  const candidates = buildGapCandidates({
    knowledgeRoute: result.knowledge_route ?? undefined,
    degraded: result.degraded,
  });
  const evidence = gapCloseEvidenceForRoute({
    qualifiedL5Refs: result.g5_l5.refs.filter((r) => ["FACT_EVIDENCED", "SUPPORTED_CANDIDATE", "CONFLICTED"].includes(r.epistemic)).map((r) => r.id),
    formalRefs: result.project_formal.refs.map((r) => ({ layer: r.layer, gate: r.gate, objectId: r.objectId, revision: r.revision })),
  });
  const at = new Date().toISOString();
  // 单次只读视图没有历史检查点：先记录本次候选，再用当前合格回读证据关闭可满足且
  // 证据充分的缺口；无证据时保持 OPEN。不落库，仅作本次响应展示。
  const opened = reconcileResearchGapProjection(undefined, candidates, { at, actor: "knowledge_read" });
  const satisfied = reconcileResearchGapProjection(opened.projection, [], {
    at,
    actor: "knowledge_read",
    satisfied: { kinds: ROUTE_SATISFIABLE_GAP_KINDS, evidence },
    validRefs: evidence.map((item) => item.ref),
  });
  return satisfied.projection;
}
