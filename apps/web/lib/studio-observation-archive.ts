// STC-06 Batch-06 / WP-G1-07：用户观察编辑与研究成果主动归档的写入契约。
// 只组装既有 /api/studio/assets POST 与 studio-asset-repository.saveRevision 所需的
// 精确引用/快照/CAS 参数；不新建资产库、不在前端重算权利或资格。
export const OBSERVATION_KINDS = ["reading_note", "evidence_note"] as const;
export type ObservationKind = (typeof OBSERVATION_KINDS)[number];

export type StudioBoundOriginal = {
  original_id: string;
  sha256: string;
  content_type: string;
  registration_state: "BOUND" | "UNBOUND";
  source_version_id: string | null;
  file_name: string;
};

export type StudioOriginTask = {
  taskId: string;
  status: "done" | "hold";
};

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const SHA256 = /^[a-f0-9]{64}$/i;

export function buildOriginTaskSnapshot(
  originTask: StudioOriginTask | null | undefined,
  projectId: string,
): Record<string, unknown> {
  if (!originTask) return {};
  return {
    schema: "mohen.studio-task-snapshot.v1",
    task_id: originTask.taskId,
    project_id: projectId,
    status: originTask.status,
  };
}

/** 只把通过 studio.private_source_registration 校验的 BOUND 原件写成引用。
 * source_version 的 revision 用原件 SHA-256 绑定；不匹配时由 DB 解析函数拒绝。 */
export function buildSourceRefs(original: StudioBoundOriginal): Array<{ type: string; id: string; revision?: string }> {
  if (original.registration_state !== "BOUND" || !UUID.test(original.original_id) ||
      !original.source_version_id || !UUID.test(original.source_version_id) || !SHA256.test(original.sha256)) {
    throw new Error("STUDIO_SOURCE_NOT_BOUND");
  }
  const refs: Array<{ type: string; id: string; revision?: string }> = [
    { type: "private_original", id: original.original_id },
    { type: "source_version", id: original.source_version_id, revision: original.sha256 },
  ];
  return refs;
}

export function buildDependencyRefs(revisionIds: string[] | undefined): Array<{ type: string; id: string }> {
  return (revisionIds ?? []).filter(id => UUID.test(id)).map(id => ({ type: "asset_revision", id }));
}

type WriteBase = {
  projectId: string;
  assetId: string;
  expectedRevisionId: string | null;
  idempotencyKey: string;
  originTask?: StudioOriginTask | null;
  dependencyRevisionIds?: string[];
};

export type StudioObservationInput = WriteBase & {
  kind: ObservationKind;
  title: string;
  body: string;
  original: StudioBoundOriginal;
};

export function buildObservationWriteRequest(input: StudioObservationInput) {
  if (!UUID.test(input.projectId) || !UUID.test(input.assetId) ||
      (input.expectedRevisionId !== null && !UUID.test(input.expectedRevisionId)) ||
      !input.idempotencyKey.trim() || input.idempotencyKey.length > 200) {
    throw new Error("STUDIO_OBSERVATION_INVALID");
  }
  const title = input.title.trim(), body = input.body.trim();
  if (!title || !body || title.length > 200 || body.length > 10000) {
    throw new Error("STUDIO_OBSERVATION_CONTENT_REQUIRED");
  }
  return {
    project_id: input.projectId,
    asset_id: input.assetId,
    asset_kind: input.kind,
    expected_revision_id: input.expectedRevisionId,
    idempotency_key: input.idempotencyKey,
    payload: {
      schema: "mohen.studio-observation.v1",
      kind: input.kind,
      title,
      body,
      original_id: input.original.original_id,
      source_version_id: input.original.source_version_id,
      sha256: input.original.sha256,
    },
    source_refs: buildSourceRefs(input.original),
    dependency_refs: buildDependencyRefs(input.dependencyRevisionIds),
    origin_task_id: input.originTask?.taskId ?? null,
    origin_task_snapshot: buildOriginTaskSnapshot(input.originTask, input.projectId),
  };
}

export type StudioResearchCollectionInput = WriteBase & {
  title: string;
  summary: string;
  originals: StudioBoundOriginal[];
};

export function buildResearchCollectionWriteRequest(input: StudioResearchCollectionInput) {
  if (!UUID.test(input.projectId) || !UUID.test(input.assetId) ||
      (input.expectedRevisionId !== null && !UUID.test(input.expectedRevisionId)) ||
      !input.idempotencyKey.trim() || input.idempotencyKey.length > 200) {
    throw new Error("STUDIO_COLLECTION_INVALID");
  }
  const title = input.title.trim(), summary = input.summary.trim();
  if (!title || !summary || title.length > 200 || summary.length > 10000) {
    throw new Error("STUDIO_COLLECTION_CONTENT_REQUIRED");
  }
  if (!input.originals.length) throw new Error("STUDIO_SOURCE_NOT_BOUND");
  const sourceRefs = input.originals.flatMap(original => buildSourceRefs(original));
  return {
    project_id: input.projectId,
    asset_id: input.assetId,
    asset_kind: "research_collection",
    expected_revision_id: input.expectedRevisionId,
    idempotency_key: input.idempotencyKey,
    payload: {
      schema: "mohen.studio-research-collection.v1",
      title,
      summary,
      source_count: sourceRefs.length,
      original_ids: input.originals.map(original => original.original_id),
    },
    source_refs: sourceRefs,
    dependency_refs: buildDependencyRefs(input.dependencyRevisionIds),
    origin_task_id: input.originTask?.taskId ?? null,
    origin_task_snapshot: buildOriginTaskSnapshot(input.originTask, input.projectId),
  };
}

export type StudioRightsDecisionView = {
  action: string;
  disposition: string;
  right?: string;
  blockers: string[];
};

/** 只投影真源 decision 中已有的字段；缺失按 UNKNOWN/BLOCKED 呈现，不推断放行。 */
export function projectRightsDecisions(decision: Record<string, unknown> | null | undefined): StudioRightsDecisionView[] {
  if (!decision || typeof decision !== "object") return [];
  return Object.entries(decision).map(([action, value]) => {
    if (!value || typeof value !== "object") {
      return { action, disposition: "UNKNOWN", blockers: ["DECISION_UNAVAILABLE"] };
    }
    const item = value as Record<string, unknown>;
    return {
      action,
      disposition: typeof item.disposition === "string" ? item.disposition : "UNKNOWN",
      right: typeof item.right === "string" ? item.right : undefined,
      blockers: Array.isArray(item.blockers) ? item.blockers.filter((b): b is string => typeof b === "string") : [],
    };
  });
}
