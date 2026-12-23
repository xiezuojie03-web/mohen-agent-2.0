import { NextResponse } from "next/server";
import {
  PERSONAL_CANDIDATE_DECISIONS,
  PERSONAL_INTEREST_TOPIC_STATUSES,
  PERSONAL_JOURNEY_COMMANDS,
  PERSONAL_RESUME_SOURCE_SURFACES,
  isValidReturnAnchor,
  isValidTypedRef,
} from "@mohen/data-access";
import {
  UUID_RE,
  hasOwnerOverride,
  idempotencyKeyOf,
  parseExpectedVersion,
  parseTypedRef,
  readObject,
} from "./personal-api";

// P-03 个人体验 API 边界（B3 V1.72 §11.7.11.3）。
// 复用 personal-api 的 Session→Principal、no-store、Owner 覆盖拒绝与 TypedRef 解析；
// 请求字段首版固定：未知字段、Owner 覆盖字段、任意整包 journey_state 覆盖一律拒绝。
// 失败响应统一 {ok:false, reason, reason_code, retryable}，不把业务拒绝包装成成功空数据。

const NO_STORE = {
  "Cache-Control": "private, no-store, max-age=0",
  Pragma: "no-cache",
};

const EXPERIENCE_STATUS: Record<string, number> = {
  AUTH_REQUIRED: 401,
  PRINCIPAL_MISMATCH: 403,
  GRANT_DENIED: 403,
  RESOURCE_NOT_FOUND: 404,
  VERSION_CONFLICT: 409,
  IDEMPOTENCY_KEY_REUSED: 409,
  SOURCE_REVISION_INVALID: 409,
  SOURCE_NOT_READY: 409,
  RECOVERY_BLOCKED: 409,
  CANDIDATE_NOT_PENDING: 409,
  JOURNEY_INVALID_TRANSITION: 409,
  TYPED_REF_INVALID: 422,
  CHECKPOINT_INVALID: 422,
  RETURN_ANCHOR_INVALID: 422,
  IDENTITY_NOT_READY: 503,
  PERSONAL_SERVICE_UNAVAILABLE: 503,
};

const RETRYABLE_REASONS = new Set(["IDENTITY_NOT_READY", "PERSONAL_SERVICE_UNAVAILABLE"]);

export function experienceJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

export function experienceFail(reason: string) {
  const known = Object.prototype.hasOwnProperty.call(EXPERIENCE_STATUS, reason)
    ? reason
    : "PERSONAL_SERVICE_UNAVAILABLE";
  return experienceJson(
    { ok: false, reason: known, reason_code: known, retryable: RETRYABLE_REASONS.has(known) },
    EXPERIENCE_STATUS[known] ?? 503,
  );
}

export function experienceFailureOf(error: unknown) {
  const reason = error instanceof Error ? error.message : "PERSONAL_SERVICE_UNAVAILABLE";
  return experienceFail(reason);
}

export function experienceUnauthorized(session: unknown): boolean {
  return !session;
}

export function rejectOwnerOverride(input: Record<string, unknown>): boolean {
  return hasOwnerOverride(input);
}

export type ParseResult<T> = { ok: true; value: T } | { ok: false; reason: string };

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

/** 首版字段固定：拒绝未知顶层字段（防止任意整包状态注入）。 */
function ensureOnlyKeys(input: Record<string, unknown>, allowed: string[]): string | null {
  for (const key of Object.keys(input)) {
    if (!allowed.includes(key)) return "TYPED_REF_INVALID";
  }
  return null;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function cleanString(value: unknown, min: number, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length < min || trimmed.length > max) return null;
  return trimmed;
}

/** 创建/命令必须带 UUID Idempotency-Key；其余写操作可选，但出现时必须合法。 */
export function parseIdempotencyKey(
  req: Request,
  input: Record<string, unknown>,
  required: boolean,
): ParseResult<string | null> {
  const key = idempotencyKeyOf(req, input);
  if (!key) return required ? fail("TYPED_REF_INVALID") : { ok: true, value: null };
  if (!UUID_RE.test(key)) return fail("TYPED_REF_INVALID");
  return { ok: true, value: key };
}

export function parseExpectedVersionStrict(input: Record<string, unknown>): number | null {
  return parseExpectedVersion(input);
}

export async function readExperienceBody(req: Request): Promise<Record<string, unknown> | null> {
  return readObject(req);
}

export interface InterestCreateInput {
  title: string;
  description: string | null;
  expression: { text: string; expression_kind: string };
}

export function parseInterestCreate(input: Record<string, unknown>): ParseResult<InterestCreateInput> {
  const unknown = ensureOnlyKeys(input, ["title", "description", "expression", "idempotency_key"]);
  if (unknown) return fail(unknown);
  const title = cleanString(input.title, 1, 120);
  if (!title) return fail("TYPED_REF_INVALID");
  let description: string | null = null;
  if (input.description !== undefined && input.description !== null) {
    if (typeof input.description !== "string") return fail("TYPED_REF_INVALID");
    const trimmed = input.description.trim();
    if (trimmed.length > 2000) return fail("TYPED_REF_INVALID");
    description = trimmed.length ? trimmed : null;
  }
  if (!isPlainObject(input.expression)) return fail("TYPED_REF_INVALID");
  const exprKeys = Object.keys(input.expression);
  if (exprKeys.some((key) => key !== "text" && key !== "expression_kind")) return fail("TYPED_REF_INVALID");
  const text = cleanString(input.expression.text, 1, 1000);
  const expressionKind = cleanString(input.expression.expression_kind, 1, 64);
  if (!text || !expressionKind || !/^[A-Z0-9_]{1,64}$/.test(expressionKind)) {
    return fail("TYPED_REF_INVALID");
  }
  return { ok: true, value: { title, description, expression: { text, expression_kind: expressionKind } } };
}

export interface InterestPatchInput {
  title?: string;
  description?: string | null;
  topicStatus?: string;
  expectedVersion: number;
}

export function parseInterestPatch(input: Record<string, unknown>): ParseResult<InterestPatchInput> {
  const unknown = ensureOnlyKeys(input, [
    "title", "description", "topic_status", "expected_version", "idempotency_key",
  ]);
  if (unknown) return fail(unknown);
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return fail("VERSION_CONFLICT");
  const value: InterestPatchInput = { expectedVersion };
  if (input.title !== undefined) {
    const title = cleanString(input.title, 1, 120);
    if (!title) return fail("TYPED_REF_INVALID");
    value.title = title;
  }
  if (input.description !== undefined) {
    if (input.description !== null && typeof input.description !== "string") return fail("TYPED_REF_INVALID");
    const trimmed = typeof input.description === "string" ? input.description.trim() : "";
    if (trimmed.length > 2000) return fail("TYPED_REF_INVALID");
    value.description = trimmed.length ? trimmed : null;
  }
  if (input.topic_status !== undefined) {
    if (typeof input.topic_status !== "string"
      || !PERSONAL_INTEREST_TOPIC_STATUSES.includes(input.topic_status)) {
      return fail("TYPED_REF_INVALID");
    }
    value.topicStatus = input.topic_status;
  }
  if (value.title === undefined && value.description === undefined && value.topicStatus === undefined) {
    return fail("TYPED_REF_INVALID");
  }
  return { ok: true, value };
}

/** 兴趣关系（PER-005）：两端均为本人 ACTIVE 主题，首版仅 RELATED_TO；不接受任意状态覆盖。 */
export interface RelationCreateInput {
  fromTopicId: string;
  toTopicId: string;
  relationType: string;
  relationNote: string | null;
}

export function parseRelationCreate(input: Record<string, unknown>): ParseResult<RelationCreateInput> {
  const unknown = ensureOnlyKeys(input, [
    "from_topic_id", "to_topic_id", "relation_type", "relation_note", "idempotency_key",
  ]);
  if (unknown) return fail(unknown);
  if (typeof input.from_topic_id !== "string" || !UUID_RE.test(input.from_topic_id)) return fail("TYPED_REF_INVALID");
  if (typeof input.to_topic_id !== "string" || !UUID_RE.test(input.to_topic_id)) return fail("TYPED_REF_INVALID");
  if (input.from_topic_id === input.to_topic_id) return fail("TYPED_REF_INVALID");
  const relationType = input.relation_type === undefined ? "RELATED_TO" : input.relation_type;
  if (relationType !== "RELATED_TO") return fail("TYPED_REF_INVALID");
  let relationNote: string | null = null;
  if (input.relation_note !== undefined && input.relation_note !== null) {
    if (typeof input.relation_note !== "string") return fail("TYPED_REF_INVALID");
    const trimmed = input.relation_note.trim();
    if (trimmed.length > 500) return fail("TYPED_REF_INVALID");
    relationNote = trimmed.length ? trimmed : null;
  }
  return {
    ok: true,
    value: {
      fromTopicId: input.from_topic_id,
      toTopicId: input.to_topic_id,
      relationType,
      relationNote,
    },
  };
}

/** DELETE：expected_version 可放请求体或查询串；不接受 Owner 覆盖字段。 */
export async function parseDeleteExpectedVersion(
  req: Request,
): Promise<ParseResult<{ expectedVersion: number; idempotencyKey: string | null }>> {
  const url = new URL(req.url);
  const queryVersion = url.searchParams.get("expected_version");
  let body: Record<string, unknown> = {};
  let rawText = "";
  try {
    rawText = await req.text();
  } catch {
    rawText = "";
  }
  if (rawText.trim()) {
    try {
      const parsed: unknown = JSON.parse(rawText);
      if (!isPlainObject(parsed)) return fail("TYPED_REF_INVALID");
      body = parsed;
    } catch {
      return fail("TYPED_REF_INVALID");
    }
  }
  if (rejectOwnerOverride(body)) return fail("PRINCIPAL_MISMATCH");
  const unknown = ensureOnlyKeys(body, ["expected_version", "idempotency_key"]);
  if (unknown) return fail(unknown);
  const rawVersion = body.expected_version ?? queryVersion;
  const value = Number(rawVersion);
  if (!Number.isInteger(value) || value < 1) return fail("VERSION_CONFLICT");
  const idempotency = await parseIdempotencyKey(req, body, false);
  if (!idempotency.ok) return idempotency;
  return { ok: true, value: { expectedVersion: value, idempotencyKey: idempotency.value } };
}

export interface CandidateDecisionInput {
  decision: string;
  expectedVersion: number;
}

export function parseCandidateDecision(input: Record<string, unknown>): ParseResult<CandidateDecisionInput> {
  const unknown = ensureOnlyKeys(input, ["decision", "expected_version", "idempotency_key"]);
  if (unknown) return fail(unknown);
  if (typeof input.decision !== "string" || !PERSONAL_CANDIDATE_DECISIONS.includes(input.decision)) {
    return fail("TYPED_REF_INVALID");
  }
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return fail("VERSION_CONFLICT");
  return { ok: true, value: { decision: input.decision, expectedVersion } };
}

export interface ResumeCreateInput {
  sourceSurface: string;
  sourceRef: { sourceType: string; sourceId: string; sourceRevision: string };
  checkpointRef: Record<string, unknown>;
  focusRef: Record<string, unknown> | null;
  recoverySummary: string;
  nextStep: string | null;
  returnAnchor: Record<string, unknown>;
}

const RESUME_TEXT_LIMIT = 2000;

export function parseResumeCreate(input: Record<string, unknown>): ParseResult<ResumeCreateInput> {
  const unknown = ensureOnlyKeys(input, [
    "source_surface", "source_ref", "checkpoint_ref", "focus_ref", "recovery_summary",
    "next_step", "return_anchor", "idempotency_key",
  ]);
  if (unknown) return fail(unknown);
  if (typeof input.source_surface !== "string"
    || !PERSONAL_RESUME_SOURCE_SURFACES.includes(input.source_surface)) {
    return fail("TYPED_REF_INVALID");
  }
  const sourceRef = parseTypedRef(input.source_ref);
  if (!sourceRef || !isValidTypedRef(sourceRef)) return fail("TYPED_REF_INVALID");
  if (!isPlainObject(input.checkpoint_ref)) return fail("CHECKPOINT_INVALID");
  if (input.focus_ref !== undefined && input.focus_ref !== null && !isPlainObject(input.focus_ref)) {
    return fail("TYPED_REF_INVALID");
  }
  const recoverySummary = cleanString(input.recovery_summary, 1, RESUME_TEXT_LIMIT);
  if (!recoverySummary) return fail("TYPED_REF_INVALID");
  let nextStep: string | null = null;
  if (input.next_step !== undefined && input.next_step !== null) {
    const parsed = cleanString(input.next_step, 1, 1000);
    if (!parsed) return fail("TYPED_REF_INVALID");
    nextStep = parsed;
  }
  if (!isValidReturnAnchor(input.return_anchor)) return fail("RETURN_ANCHOR_INVALID");
  return {
    ok: true,
    value: {
      sourceSurface: input.source_surface,
      sourceRef,
      checkpointRef: input.checkpoint_ref,
      focusRef: (input.focus_ref ?? null) as Record<string, unknown> | null,
      recoverySummary,
      nextStep,
      returnAnchor: input.return_anchor as Record<string, unknown>,
    },
  };
}

export interface ResumePatchInput {
  recoverySummary?: string;
  nextStep?: string | null;
  focusRef?: Record<string, unknown> | null;
  returnAnchor?: Record<string, unknown>;
  resumeStatus?: string;
  expectedVersion: number;
}

export function parseResumePatch(input: Record<string, unknown>): ParseResult<ResumePatchInput> {
  const unknown = ensureOnlyKeys(input, [
    "recovery_summary", "next_step", "focus_ref", "return_anchor", "resume_status",
    "expected_version", "idempotency_key",
  ]);
  if (unknown) return fail(unknown);
  // 不修改源 Checkpoint／源引用：出现即拒绝。
  for (const forbidden of ["checkpoint_ref", "source_ref", "source_surface", "source_id", "source_revision"]) {
    if (forbidden in input) return fail("TYPED_REF_INVALID");
  }
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return fail("VERSION_CONFLICT");
  const value: ResumePatchInput = { expectedVersion };
  if (input.recovery_summary !== undefined) {
    const summary = cleanString(input.recovery_summary, 1, RESUME_TEXT_LIMIT);
    if (!summary) return fail("TYPED_REF_INVALID");
    value.recoverySummary = summary;
  }
  if (input.next_step !== undefined) {
    if (input.next_step !== null) {
      const nextStep = cleanString(input.next_step, 1, 1000);
      if (!nextStep) return fail("TYPED_REF_INVALID");
      value.nextStep = nextStep;
    } else {
      value.nextStep = null;
    }
  }
  if (input.focus_ref !== undefined) {
    if (input.focus_ref !== null && !isPlainObject(input.focus_ref)) return fail("TYPED_REF_INVALID");
    value.focusRef = (input.focus_ref ?? null) as Record<string, unknown> | null;
  }
  if (input.return_anchor !== undefined) {
    if (!isValidReturnAnchor(input.return_anchor)) return fail("RETURN_ANCHOR_INVALID");
    value.returnAnchor = input.return_anchor as Record<string, unknown>;
  }
  if (input.resume_status !== undefined) {
    if (input.resume_status !== "ACTIVE" && input.resume_status !== "PAUSED" && input.resume_status !== "COMPLETED") {
      return fail("TYPED_REF_INVALID");
    }
    value.resumeStatus = input.resume_status;
  }
  if (
    value.recoverySummary === undefined && value.nextStep === undefined && value.focusRef === undefined
    && value.returnAnchor === undefined && value.resumeStatus === undefined
  ) {
    return fail("TYPED_REF_INVALID");
  }
  return { ok: true, value };
}

export interface JourneyMetaInput {
  title?: string;
  goal?: string | null;
  description?: string | null;
}

export function parseJourneyCreate(input: Record<string, unknown>): ParseResult<JourneyMetaInput & { title: string }> {
  const unknown = ensureOnlyKeys(input, ["title", "goal", "description", "idempotency_key"]);
  if (unknown) return fail(unknown);
  const title = cleanString(input.title, 1, 200);
  if (!title) return fail("TYPED_REF_INVALID");
  const goal = parseOptionalText(input.goal, 2000);
  if (goal === false) return fail("TYPED_REF_INVALID");
  const description = parseOptionalText(input.description, 4000);
  if (description === false) return fail("TYPED_REF_INVALID");
  return { ok: true, value: { title, goal, description } };
}

function parseOptionalText(value: unknown, max: number): string | null | false {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (trimmed.length > max) return false;
  return trimmed.length ? trimmed : null;
}

export function parseJourneyPatch(input: Record<string, unknown>): ParseResult<JourneyMetaInput & { expectedVersion: number }> {
  const unknown = ensureOnlyKeys(input, [
    "title", "goal", "description", "expected_version", "idempotency_key",
  ]);
  if (unknown) return fail(unknown);
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return fail("VERSION_CONFLICT");
  const value: JourneyMetaInput & { expectedVersion: number } = { expectedVersion };
  if (input.title !== undefined) {
    const title = cleanString(input.title, 1, 200);
    if (!title) return fail("TYPED_REF_INVALID");
    value.title = title;
  }
  if (input.goal !== undefined) {
    const goal = parseOptionalText(input.goal, 2000);
    if (goal === false) return fail("TYPED_REF_INVALID");
    value.goal = goal;
  }
  if (input.description !== undefined) {
    const description = parseOptionalText(input.description, 4000);
    if (description === false) return fail("TYPED_REF_INVALID");
    value.description = description;
  }
  if (value.title === undefined && value.goal === undefined && value.description === undefined) {
    return fail("TYPED_REF_INVALID");
  }
  return { ok: true, value };
}

export interface JourneyCommandInput {
  command: string;
  payload: Record<string, unknown>;
  expectedVersion: number;
}

export function parseJourneyCommand(input: Record<string, unknown>): ParseResult<JourneyCommandInput> {
  const unknown = ensureOnlyKeys(input, ["command", "payload", "expected_version", "idempotency_key"]);
  if (unknown) return fail(unknown);
  if (typeof input.command !== "string" || !PERSONAL_JOURNEY_COMMANDS.includes(input.command)) {
    return fail("TYPED_REF_INVALID");
  }
  if (!isPlainObject(input.payload)) return fail("TYPED_REF_INVALID");
  // 不接受任意整包 journey_state / journey_status 覆盖。
  if ("journey_state" in input.payload || "journey_status" in input.payload) {
    return fail("TYPED_REF_INVALID");
  }
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return fail("VERSION_CONFLICT");
  return {
    ok: true,
    value: { command: input.command, payload: input.payload, expectedVersion },
  };
}

export { PERSONAL_JOURNEY_COMMANDS };
