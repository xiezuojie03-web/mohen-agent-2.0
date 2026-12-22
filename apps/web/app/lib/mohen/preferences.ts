// MOH-005 / Owner PD-03 账号级偏好投影（B3 V1.72 §11.7.12）：Host 只消费偏好，不另建偏好真源。
// - 账号级偏好来自 /api/personal/preferences（唯一真源 personal.account_preferences）；
// - 工作面/会话级切换只是当前工作面临时覆盖，不静默回写账号偏好；切换工作面后恢复账号设置；
// - 静音（audio_muted）只控制音频输出，不关闭视觉提示；主动提示（proactive_hints_enabled）不阻断用户主动发起的响应。

export type MutablePromptTypeKey = "research_suggestion" | "general_proactive";
export type MandatoryPromptTypeKey = "task_notification" | "approval_notification" | "security_governance";

export interface AccountPreferences {
  audioMuted: boolean;
  proactiveHintsEnabled: boolean;
  promptTypes: Record<MutablePromptTypeKey, boolean>;
  rowVersion: number;
  source: "ACCOUNT_PERSISTED" | "ACCOUNT_DEFAULT";
  updatedAt: string | null;
}

export interface PreferenceOverride {
  /** 覆盖只对设置时所在的工作面有效；离开该面即恢复账号设置。 */
  surface: string | null;
  audioMuted?: boolean;
  proactiveHintsEnabled?: boolean;
}

export const MUTABLE_PROMPT_TYPES: readonly MutablePromptTypeKey[] = ["research_suggestion", "general_proactive"];

// 必须送达的提示类型：不落库、不可关闭，普通静音或主动提示关闭都不能屏蔽。
export const MANDATORY_PROMPT_TYPES: readonly MandatoryPromptTypeKey[] = [
  "task_notification",
  "approval_notification",
  "security_governance",
];

export const ACCOUNT_PREFERENCE_DEFAULTS = {
  audioMuted: false,
  proactiveHintsEnabled: true,
  promptTypes: { research_suggestion: true, general_proactive: true },
} as const;

export const ACCOUNT_PREFERENCE_DEFAULT_LABEL =
  "尚未持久化时使用既有产品默认配置（未知偏好来源不等于已保存）";

export function defaultAccountPreferences(): AccountPreferences {
  return {
    audioMuted: ACCOUNT_PREFERENCE_DEFAULTS.audioMuted,
    proactiveHintsEnabled: ACCOUNT_PREFERENCE_DEFAULTS.proactiveHintsEnabled,
    promptTypes: { ...ACCOUNT_PREFERENCE_DEFAULTS.promptTypes },
    rowVersion: 0,
    source: "ACCOUNT_DEFAULT",
    updatedAt: null,
  };
}

/** 把 /api/personal/preferences 响应解析为只含已知字段的账号偏好；结构不符返回 null。 */
export function parseAccountPreferencesPayload(body: unknown): AccountPreferences | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const root = body as Record<string, unknown>;
  if (root.ok !== true) return null;
  const raw = root.preferences;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const p = raw as Record<string, unknown>;
  if (typeof p.audioMuted !== "boolean" || typeof p.proactiveHintsEnabled !== "boolean") return null;
  if (typeof p.rowVersion !== "number" || !Number.isInteger(p.rowVersion) || p.rowVersion < 0) return null;
  const promptRaw = p.promptTypes && typeof p.promptTypes === "object" && !Array.isArray(p.promptTypes)
    ? (p.promptTypes as Record<string, unknown>)
    : {};
  const source = p.source === "ACCOUNT_PERSISTED" || root.persisted === true
    ? "ACCOUNT_PERSISTED"
    : "ACCOUNT_DEFAULT";
  return {
    audioMuted: p.audioMuted,
    proactiveHintsEnabled: p.proactiveHintsEnabled,
    promptTypes: {
      research_suggestion: promptRaw.research_suggestion !== false,
      general_proactive: promptRaw.general_proactive !== false,
    },
    rowVersion: p.rowVersion,
    source,
    updatedAt: typeof p.updatedAt === "string" ? p.updatedAt : null,
  };
}

export interface EffectivePreferences {
  audioMuted: boolean;
  proactiveHintsEnabled: boolean;
  audioMutedOverridden: boolean;
  proactiveHintsOverridden: boolean;
  scope: "ACCOUNT" | "SURFACE_OVERRIDE";
}

/** 账号级偏好 + 当前工作面临时覆盖 → 生效值。临时覆盖不回写账号级偏好。 */
export function resolveEffectivePreferences(
  account: AccountPreferences,
  override: PreferenceOverride | null,
  activeSurface: string | null,
): EffectivePreferences {
  const active = override !== null && override.surface === activeSurface ? override : null;
  const audioMutedOverridden = typeof active?.audioMuted === "boolean";
  const proactiveHintsOverridden = typeof active?.proactiveHintsEnabled === "boolean";
  return {
    audioMuted: audioMutedOverridden ? (active!.audioMuted as boolean) : account.audioMuted,
    proactiveHintsEnabled: proactiveHintsOverridden ? (active!.proactiveHintsEnabled as boolean) : account.proactiveHintsEnabled,
    audioMutedOverridden,
    proactiveHintsOverridden,
    scope: active && (audioMutedOverridden || proactiveHintsOverridden) ? "SURFACE_OVERRIDE" : "ACCOUNT",
  };
}
