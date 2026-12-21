// X-04：EXP 空间证据面板视图模型（纯函数，无 IO）。
// 输入 = API-018 GET /api/explore/spatial 的 spatialEvidence 负载
// （即 historical-space-evidence-repository 的 summarize 输出）。
// 本模块只做诚实呈现映射：几何恒不可渲染、缺字段如实列出、状态令牌人文化；
// 不把文字位置描述转换为坐标，也不生成任何地图几何。

export type SpatialPanelState =
  | { kind: "loading" }
  | { kind: "login_required" }
  | { kind: "service_unavailable" }
  | { kind: "no_spatial_claims"; coverage: Record<string, unknown>; gaps: string[] }
  | {
      kind: "claims_present_unverified";
      coverage: Record<string, unknown>;
      gaps: string[];
      claims: SpatialClaimView[];
      geometryValidationStatus: string;
      mapProjectionStatus: string;
    };

export interface SpatialClaimView {
  id: string;
  subjectEntityLabel: string;
  claimType: string;
  epistemicStatus: string;
  geometryStatus: string;
  geometryRenderable: boolean;
  spatialRelationStatus: string;
  spatialScopeKind: string;
  maturity: string;
  missingPhysicalFields: string[];
  evidence: SpatialEvidenceView[];
}

export interface SpatialEvidenceView {
  evidenceId: string;
  supportType: string;
  sourceTitle: string;
  sourceVersionStatus: string;
  spatialApplicabilityStatus: string;
  rightsStatus: string;
  qualificationStatus: string;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function asClaims(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function toClaimView(raw: unknown): SpatialClaimView {
  const item = asRecord(raw) ?? {};
  const claim = asRecord(item.claim) ?? {};
  const entity = asRecord(item.entity) ?? {};
  const evidence = asClaims(item.evidence).map(toEvidenceView);
  const geometryClaim = claim.geometryClaim ?? null;
  return {
    id: asString(claim.id),
    subjectEntityLabel: asString(entity.label),
    claimType: asString(claim.claimType),
    epistemicStatus: asString(claim.epistemicStatus) || "NOT_RECORDED",
    geometryStatus:
      asString(claim.geometryStatus) ||
      (geometryClaim === null ? "NO_GEOMETRY_CLAIM" : "UNVERIFIED_CLAIM_ONLY"),
    geometryRenderable: claim.geometryRenderable === true,
    spatialRelationStatus:
      asString(claim.spatialRelationStatus) ||
      (claim.spatialRelation == null ? "NOT_RECORDED" : "RELATION_ONLY_NOT_GEOMETRY"),
    spatialScopeKind: asString(entity.spatialScopeKind) || "NOT_RECORDED",
    maturity: asString(claim.maturity) || "NOT_RECORDED",
    missingPhysicalFields: asStringArray(claim.missingPhysicalFields),
    evidence,
  };
}

function toEvidenceView(raw: unknown): SpatialEvidenceView {
  const item = asRecord(raw) ?? {};
  return {
    evidenceId: asString(item.evidenceId),
    supportType: asString(item.supportType),
    sourceTitle: asString(item.sourceTitle),
    sourceVersionStatus: asString(item.sourceVersionStatus) || "VERSION_NOT_PINNED",
    spatialApplicabilityStatus:
      asString(item.spatialApplicabilityStatus) ||
      (item.spatialApplicability == null ? "MISSING" : "RECORDED_NOT_VALIDATED"),
    rightsStatus: asString(item.rightsStatus) || "RAW_RIGHTS_METADATA_NOT_EVALUATED",
    qualificationStatus: asString(item.qualificationStatus) || "NOT_VERIFIED",
  };
}

const DEFAULT_GAP = "NO_HISTORICAL_SPACE_CLAIMS";

/** WP-G5-01 主题隔离：Live 空间读取按入口主题传 topic；无主题才走全局只读投影（不冒充某主题结果）。 */
export function spatialEvidenceUrl(topicKey: string | null | undefined): string {
  const topic = typeof topicKey === "string" ? topicKey.trim().slice(0, 120) : "";
  return topic ? `/api/explore/spatial?topic=${encodeURIComponent(topic)}` : "/api/explore/spatial";
}

export function deriveSpatialPanelState(payload: unknown): SpatialPanelState {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { kind: "service_unavailable" };
  }
  const record = payload as Record<string, unknown>;
  const coverage = asRecord(record.coverage) ?? {};
  const claims = asClaims(record.claims);
  const status = asString(record.status);
  const gaps =
    asStringArray(record.gaps).length > 0 ? asStringArray(record.gaps) : claims.length === 0 ? [DEFAULT_GAP] : [];

  if (claims.length === 0 || status === "NO_SPATIAL_CLAIMS" || record.available === false) {
    return { kind: "no_spatial_claims", coverage, gaps };
  }
  return {
    kind: "claims_present_unverified",
    coverage,
    gaps,
    claims: claims.map(toClaimView),
    geometryValidationStatus: asString(record.geometryValidationStatus) || "NOT_IMPLEMENTED",
    mapProjectionStatus: asString(record.mapProjectionStatus) || "NOT_IMPLEMENTED",
  };
}

const GAP_LABELS: Record<string, string> = {
  NO_HISTORICAL_SPACE_CLAIMS: "当前话题还没有登记的历史空间主张。",
  NO_SPATIALLY_APPLICABLE_EVIDENCE: "没有任何证据带有空间适用性记录。",
  POSTGIS_NOT_INSTALLED: "空间数据库扩展（PostGIS）未安装，无法进行几何验证。",
  GEOMETRY_VALIDATION_AND_RECONSTRUCTION_NOT_IMPLEMENTED:
    "几何验证与重建尚未实现，空间主张不会渲染成地图。",
};

export function describeGap(gap: string): string {
  return GAP_LABELS[gap] ?? gap;
}

const FIELD_LABELS: Record<string, string> = {
  method_ref: "方法引用",
  valid_extent: "有效范围",
  control_basis: "控制依据",
  spatial_reference: "空间参考系",
  epistemic_status: "认识论状态",
  rights_and_qualification_refs: "权利与资质引用",
  claim_provenance: "主张出处",
};

export function describeMissingField(field: string): string {
  return FIELD_LABELS[field] ?? field;
}

const STATUS_LABELS: Record<string, string> = {
  NOT_RECORDED: "未记录",
  NO_GEOMETRY_CLAIM: "无几何主张",
  UNVERIFIED_CLAIM_ONLY: "几何主张未验证",
  RELATION_ONLY_NOT_GEOMETRY: "仅有空间关系，非几何",
  TEXTUAL_POSITION_ONLY: "仅有文字位置",
  VERSION_NOT_PINNED: "版本未固定",
  VERSION_PINNED: "版本已固定",
  MISSING: "缺失",
  RECORDED_NOT_VALIDATED: "已记录未验证",
  RAW_RIGHTS_METADATA_NOT_EVALUATED: "原始权利元数据未评估",
  NOT_VERIFIED: "未验证",
  NOT_IMPLEMENTED: "未实现",
  UNKNOWN: "未知",
};

export function describeStatusToken(token: string): string {
  return STATUS_LABELS[token] ?? token;
}
