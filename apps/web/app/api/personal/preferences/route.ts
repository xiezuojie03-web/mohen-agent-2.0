import {
  ACCOUNT_PREFERENCE_DEFAULTS,
  ACCOUNT_PREFERENCE_MANDATORY_PROMPT_TYPES,
  ACCOUNT_PREFERENCE_MUTABLE_PROMPT_TYPES,
  createPersonalPreferencesRepository,
  getNodePgPool,
} from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, idempotencyKeyOf, personalFail, personalJson, personalTokenOf, readObject,
} from "../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// MOH-005 / Owner PD-03 账号级偏好读写（B3 V1.72 §11.7.12）：
// - 请求主体只来自可信 Session → Principal，客户端提交 principal_id/owner_user_id 一律 403；
// - audio_muted（只控制音频输出）与 proactive_hints_enabled（只控制非用户请求的主动提示）互不推导；
// - 必须送达的任务/审批/安全治理提示类型不落库、不可通过偏好关闭（提交即 422 PREFERENCE_NOT_ALLOWED）；
// - expected_version CAS：首次落库为 0；缺失/过期 409；无变化返回 changed=false 且不递增版本。
const MUTABLE_PROMPT_TYPES = new Set(ACCOUNT_PREFERENCE_MUTABLE_PROMPT_TYPES as readonly string[]);
const MANDATORY_PROMPT_TYPES = new Set(ACCOUNT_PREFERENCE_MANDATORY_PROMPT_TYPES as readonly string[]);

function parseExpectedVersion(input: Record<string, unknown>): number | null {
  const raw = input.expected_version;
  if (raw === undefined || raw === null) return null;
  const value = Number(raw);
  return Number.isInteger(value) && value >= 0 ? value : null;
}

export async function GET() {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  try {
    const repository = createPersonalPreferencesRepository(getNodePgPool());
    const { preferences, persisted } = await repository.getPreferences(token);
    const events = await repository.listPreferenceEvents(token);
    return personalJson({
      ok: true,
      preferences,
      persisted,
      events,
      defaults: ACCOUNT_PREFERENCE_DEFAULTS,
      mutablePromptTypes: [...ACCOUNT_PREFERENCE_MUTABLE_PROMPT_TYPES],
      mandatoryPromptTypes: [...ACCOUNT_PREFERENCE_MANDATORY_PROMPT_TYPES],
    });
  } catch (error) {
    return failureOf(error);
  }
}

export async function PUT(req: Request) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);

  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");

  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return personalFail("VERSION_CONFLICT");

  const update: {
    expectedVersion: number;
    audioMuted?: boolean;
    proactiveHintsEnabled?: boolean;
    promptTypes?: Record<string, boolean>;
    idempotencyKey?: string | null;
  } = { expectedVersion };

  if (input.audio_muted !== undefined) {
    if (typeof input.audio_muted !== "boolean") return personalFail("TYPED_REF_INVALID");
    update.audioMuted = input.audio_muted;
  }
  if (input.proactive_hints_enabled !== undefined) {
    if (typeof input.proactive_hints_enabled !== "boolean") return personalFail("TYPED_REF_INVALID");
    update.proactiveHintsEnabled = input.proactive_hints_enabled;
  }
  if (input.prompt_types !== undefined) {
    if (!input.prompt_types || typeof input.prompt_types !== "object" || Array.isArray(input.prompt_types)) {
      return personalFail("TYPED_REF_INVALID");
    }
    const promptTypes: Record<string, boolean> = {};
    for (const [key, value] of Object.entries(input.prompt_types as Record<string, unknown>)) {
      if (MANDATORY_PROMPT_TYPES.has(key)) return personalFail("PREFERENCE_NOT_ALLOWED");
      if (!MUTABLE_PROMPT_TYPES.has(key)) return personalFail("TYPED_REF_INVALID");
      if (typeof value !== "boolean") return personalFail("TYPED_REF_INVALID");
      promptTypes[key] = value;
    }
    if (Object.keys(promptTypes).length === 0) return personalFail("TYPED_REF_INVALID");
    update.promptTypes = promptTypes;
  }
  if (
    update.audioMuted === undefined
    && update.proactiveHintsEnabled === undefined
    && update.promptTypes === undefined
  ) {
    return personalFail("TYPED_REF_INVALID");
  }
  const idempotencyKey = idempotencyKeyOf(req, input);
  if (idempotencyKey) {
    if (!UUID_RE.test(idempotencyKey)) return personalFail("TYPED_REF_INVALID");
    update.idempotencyKey = idempotencyKey;
  }

  try {
    const repository = createPersonalPreferencesRepository(getNodePgPool());
    const result = await repository.updatePreferences(token, update);
    return personalJson({
      ok: true,
      preferences: result.preferences,
      changed: result.changed,
      replayed: result.replayed,
      event: result.event,
      receipt: result.changed ? "COMMITTED" : "NO_CHANGE",
    });
  } catch (error) {
    return failureOf(error);
  }
}
