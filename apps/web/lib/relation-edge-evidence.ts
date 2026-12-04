// X-01：关系边逐边证据分类（纯函数）。
// 现行关系摘要只给出 "甲—谓词—乙" 字符串，不携带任何逐边证据字段。
// 按 B3 图册 X-01：每条关系边至少须具备稳定 source_id/evidence_id、两端 typed refs、
// 两端适用 revision、relation_type/方向、provenance ownership、认识/冲突状态、
// 资格/权利快照；缺任一项即 UNKNOWN/DEFER，不得作为已验证关系展示。
// 因此所有字符串边一律归为 UNVERIFIED_STRING_EDGE，如实呈现，不伪造证据。

export const REQUIRED_EDGE_EVIDENCE_FIELDS = [
  "source_id",
  "evidence_id",
  "endpoint_typed_refs",
  "endpoint_revisions",
  "relation_type",
  "provenance_ownership",
  "epistemic_conflict_status",
  "rights_qualification_snapshot",
] as const;

export interface RelationEdgeParse {
  a: string;
  pred: string;
  b: string;
}

export interface RelationEdgeView extends RelationEdgeParse {
  verificationStatus: "UNVERIFIED_STRING_EDGE";
  isVerified: false;
  missingFields: readonly string[];
}

export function parseRelationEdge(text: string): RelationEdgeParse | null {
  if (typeof text !== "string") return null;
  const parts = text.split("—");
  if (parts.length < 3) return null;
  const a = parts[0].trim();
  const pred = parts[1].trim();
  const b = parts.slice(2).join("—").trim();
  if (!a || !pred || !b) return null;
  return { a, pred, b };
}

export function classifyRelationEdge(text: string): RelationEdgeView | null {
  const parsed = parseRelationEdge(text);
  if (!parsed) return null;
  return {
    ...parsed,
    verificationStatus: "UNVERIFIED_STRING_EDGE",
    isVerified: false,
    missingFields: REQUIRED_EDGE_EVIDENCE_FIELDS,
  };
}

export function classifyRelationEdges(relations: string[]): RelationEdgeView[] {
  const views: RelationEdgeView[] = [];
  for (const relation of relations) {
    const view = classifyRelationEdge(relation);
    if (view) views.push(view);
  }
  return views;
}
