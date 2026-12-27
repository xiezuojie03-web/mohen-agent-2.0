// STC-06 Batch-06 A18 / WP-G1-05：正式来源登记元数据与九动作权利只读投影。
// 只投影既有 studio.private_source_registration 真值函数已返回的字段：
// 来源身份（provider/title/source_type/carrier_type）、版本、定位（original_locator）、
// 有效九动作权利（rights_by_action + rights_evidence）与登记回执；绝不暴露 storage_ref/存储键/字节。
// 未绑定（UNBOUND）或字段缺失一律按 UNKNOWN 呈现，不推断许可、不越 G0。
import { RIGHTS_ACTIONS, normalizeRightsSnapshot, type RightsSnapshotInput, type RightsValue } from "../../../packages/data-access/src/rights-actions.mjs";

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const HASH = /^[a-f0-9]{64}$/i;
const SENSITIVE_KEY = /(storage|bucket|secret|token|password|credential|signed|authorization|cookie|key$)/i;
const LOCATOR_MAX_KEYS = 24;
const LOCATOR_MAX_LEN = 300;

export const SOURCE_UNBOUND_NEXT_ACTION = "COMPLETE_SOURCE_REGISTRATION_WITH_IDENTITY_VERSION_LOCATOR_AND_RIGHTS";
export const SOURCE_PREVIEW_RIGHTS_NOTE =
  "只有 rights_by_action 中显式 allowed 的动作才可消费；unknown / restricted / denied 一律不放行，声明不等于许可。";

type Obj = Record<string, unknown>;
const isObject = (value: unknown): value is Obj => value !== null && typeof value === "object" && !Array.isArray(value);
const text = (value: unknown): string => (typeof value === "string" ? value : "");

export type StudioRightsDisposition = "allowed" | "denied" | "unknown" | "restricted";

export interface StudioSourceRightsAction {
  action: string;
  disposition: StudioRightsDisposition;
  allowed: boolean;
  evidence_recorded: boolean;
}

export interface StudioSourceRightsView {
  schema: "mohen.studio-source-rights-view.v1";
  source: "registration.rights_by_action";
  actions: StudioSourceRightsAction[];
  allowed_actions: string[];
  blocked_actions: string[];
  issues: Array<{ code: string; detail: string }>;
  note: string;
}

export interface StudioSourceLocatorField {
  key: string;
  value: string | number | boolean;
}

export interface StudioSourceIdentity {
  source_id: string;
  source_version_id: string;
  provider: string;
  title: string;
  source_type: string;
  carrier_type: string;
  provenance_status: string;
  content_availability: string;
}

export interface StudioRegistrationReceipt {
  schema: string;
  original_id: string;
  project_id: string;
  source_version_id: string;
  asset_revision_id: string;
  sha256: string;
  byte_size: number;
  content_type: string;
  source_version_artifact_revision: string;
  artifact_revision: string;
  bound: true;
  matches_original: true;
}

export interface StudioSourceRegistrationProjection {
  registration_state: "BOUND" | "UNBOUND";
  source_version_id: string | null;
  source: StudioSourceIdentity | null;
  locator: StudioSourceLocatorField[];
  locator_verified: boolean;
  rights: StudioSourceRightsView;
  registration_receipt: StudioRegistrationReceipt | null;
  next_action: string | null;
}

function evidenceForAction(evidence: unknown, action: string): boolean {
  if (!isObject(evidence)) return false;
  const decision = evidence[`${action}_decision`];
  if (!isObject(decision)) return false;
  return decision.decision === "allowed" && text(decision.decided_at).trim().length > 0 && text(decision.decided_by).trim().length > 0;
}

/** 九动作有效权利投影：只认显式 allowed，缺失=unknown。 */
export function projectSourceRights(rightsByAction: unknown, rightsEvidence?: unknown): StudioSourceRightsView {
  const input: RightsSnapshotInput = isObject(rightsByAction)
    ? (rightsByAction as Record<string, unknown>)
    : typeof rightsByAction === "string" ? rightsByAction : undefined;
  const normalized = normalizeRightsSnapshot(input);
  const actions: StudioSourceRightsAction[] = RIGHTS_ACTIONS.map((action) => {
    const raw: RightsValue | undefined = normalized.actions[action];
    const disposition: StudioRightsDisposition =
      raw === "allowed" || raw === "denied" || raw === "restricted" ? raw : "unknown";
    return {
      action,
      disposition,
      allowed: disposition === "allowed",
      evidence_recorded: evidenceForAction(rightsEvidence, action),
    };
  });
  const issues = Array.isArray(normalized.issues) ? normalized.issues : [];
  if (!isObject(rightsByAction)) {
    issues.push({ code: "rights_projection_missing", detail: "registration_has_no_rights_by_action" });
  }
  return {
    schema: "mohen.studio-source-rights-view.v1",
    source: "registration.rights_by_action",
    actions,
    allowed_actions: actions.filter((item) => item.allowed).map((item) => item.action),
    blocked_actions: actions.filter((item) => !item.allowed).map((item) => item.action),
    issues,
    note: SOURCE_PREVIEW_RIGHTS_NOTE,
  };
}

/** 定位投影：仅保留非敏感标量字段的有限投影，不含存储键/签名。 */
export function projectSourceLocator(locator: unknown): { fields: StudioSourceLocatorField[]; verified: boolean } {
  if (!isObject(locator)) return { fields: [], verified: false };
  const fields: StudioSourceLocatorField[] = [];
  for (const key of Object.keys(locator)) {
    if (fields.length >= LOCATOR_MAX_KEYS) break;
    const raw = locator[key];
    if (typeof raw !== "string" && typeof raw !== "number" && typeof raw !== "boolean") continue;
    if (SENSITIVE_KEY.test(key)) continue;
    const value = typeof raw === "string" ? raw.slice(0, LOCATOR_MAX_LEN) : raw;
    fields.push({ key: key.slice(0, 80), value });
  }
  return { fields, verified: fields.length > 0 };
}

export function emptyRightsView(): StudioSourceRightsView {
  return projectSourceRights(undefined, undefined);
}

export function unboundSourceProjection(): StudioSourceRegistrationProjection {
  return {
    registration_state: "UNBOUND",
    source_version_id: null,
    source: null,
    locator: [],
    locator_verified: false,
    rights: emptyRightsView(),
    registration_receipt: null,
    next_action: SOURCE_UNBOUND_NEXT_ACTION,
  };
}

export interface OriginalBindingInput {
  original_id: string;
  project_id?: string;
  asset_revision_id: string | null;
  content_type: string;
  sha256: string;
  byte_size: number;
}

/**
 * 精确绑定校验（与 inventory 既有规则一致）：项目/原件 ID/内容类型/字节数/SHA/资产修订全部相符才视为 BOUND。
 * 任一不符或字段缺失返回 UNBOUND；绝不把 stored 字节当成正式来源登记。
 */
export function projectOriginalRegistration(
  original: OriginalBindingInput,
  registration: unknown,
  projectId: string,
): StudioSourceRegistrationProjection {
  if (!isObject(registration)) return unboundSourceProjection();
  const bound =
    registration.project_id === projectId &&
    registration.original_id === original.original_id &&
    registration.sha256 === original.sha256 &&
    registration.content_type === original.content_type &&
    Number(registration.byte_size) === Number(original.byte_size) &&
    registration.asset_revision_id === original.asset_revision_id &&
    UUID.test(text(registration.source_version_id)) === true &&
    UUID.test(text(registration.asset_revision_id)) === true &&
    HASH.test(text(registration.sha256)) === true;
  if (!bound) return unboundSourceProjection();

  const locator = projectSourceLocator(registration.original_locator);
  const sourceVersionArtifact = text(registration.source_version_artifact_revision);
  const artifact = text(registration.artifact_revision);
  return {
    registration_state: "BOUND",
    source_version_id: text(registration.source_version_id),
    source: {
      source_id: text(registration.source_id),
      source_version_id: text(registration.source_version_id),
      provider: text(registration.provider),
      title: text(registration.title).slice(0, 300),
      source_type: text(registration.source_type),
      carrier_type: text(registration.carrier_type),
      provenance_status: text(registration.provenance_status),
      content_availability: text(registration.content_availability),
    },
    locator: locator.fields,
    locator_verified: locator.verified,
    rights: projectSourceRights(registration.rights_by_action, registration.rights_evidence),
    registration_receipt: {
      schema: text(registration.schema),
      original_id: text(registration.original_id),
      project_id: text(registration.project_id),
      source_version_id: text(registration.source_version_id),
      asset_revision_id: text(registration.asset_revision_id),
      sha256: text(registration.sha256),
      byte_size: Number(registration.byte_size),
      content_type: text(registration.content_type),
      source_version_artifact_revision: sourceVersionArtifact,
      artifact_revision: artifact,
      bound: true,
      matches_original: true,
    },
    next_action: null,
  };
}

/** 仅供只读预览的内联类型白名单（其余类型仍可下载，但不做内联预览）。 */
export const INLINE_PREVIEW_TYPES = Object.freeze(["text/plain", "image/png", "image/jpeg", "image/webp"]);

export function inlinePreviewSupported(contentType: string): boolean {
  return INLINE_PREVIEW_TYPES.includes(contentType);
}

/**
 * 只读原件读取与定位预览判定（STD-R08 B 线范围）：
 * 每次请求独立复核绑定状态与精确修订，按 Access View 动作显式 allowed 才允许字节预览；
 * 不写 ReadUnit（正式 ReadUnit 仅由获准生产运行的授权 Worker 写入）。
 */
export function evaluateOriginalPreview(
  original: OriginalBindingInput,
  registration: unknown,
  projectId: string,
): {
  projection: StudioSourceRegistrationProjection;
  access_view_allowed: boolean;
  inline_preview_supported: boolean;
  bytes_preview_allowed: boolean;
  reason: string | null;
  read_unit_written: false;
} {
  const projection = projectOriginalRegistration(original, registration, projectId);
  const inline = inlinePreviewSupported(original.content_type);
  if (projection.registration_state !== "BOUND") {
    return {
      projection,
      access_view_allowed: false,
      inline_preview_supported: inline,
      bytes_preview_allowed: false,
      reason: "SOURCE_NOT_BOUND",
      read_unit_written: false,
    };
  }
  const accessView = projection.rights.actions.find((item) => item.action === "access_view");
  const allowed = accessView?.allowed === true;
  return {
    projection,
    access_view_allowed: allowed,
    inline_preview_supported: inline,
    bytes_preview_allowed: allowed && inline,
    reason: !allowed ? "SOURCE_ACCESS_VIEW_NOT_ALLOWED" : !inline ? "INLINE_PREVIEW_UNSUPPORTED" : null,
    read_unit_written: false,
  };
}
