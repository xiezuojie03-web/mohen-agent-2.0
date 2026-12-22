import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  ACCOUNT_PREFERENCE_DEFAULTS,
  ACCOUNT_PREFERENCE_MANDATORY_PROMPT_TYPES,
  ACCOUNT_PREFERENCE_MUTABLE_PROMPT_TYPES,
  createPersonalPreferencesRepository,
} from "../../packages/data-access/src/personal-preferences-repository.mjs";
import {
  defaultAccountPreferences,
  parseAccountPreferencesPayload,
  resolveEffectivePreferences,
  type AccountPreferences,
} from "../../apps/web/app/lib/mohen/preferences";

// STC-06 Batch-10 WP-G6-02 MOH-005 / Owner PD-03（B3 V1.72 §11.7.12）：
// 账号级偏好真源持久化 + 变更记录/恢复 + Host 只消费偏好（临时覆盖不回写、切面恢复账号设置）。
// 真实 RLS/GRANT/HTTP 在隔离与生产测试对象上另行验证，本文件只锁合同与仓库行为。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");
const migration = src("supabase/migrations/20261222110000_stc06_personal_account_preferences.sql");

const ACCOUNT = "11111111-1111-4111-8111-111111111111";
const PRINCIPAL = "22222222-2222-4222-8222-222222222222";
const KEY = "88888888-8888-4888-8888-888888888888";

function dbRow(version: number, audio: boolean, hints: boolean, promptTypes = { research_suggestion: true, general_proactive: true }) {
  return {
    id: PRINCIPAL,
    audio_muted: audio,
    proactive_hints_enabled: hints,
    prompt_types: promptTypes,
    row_version: String(version),
    created_at: "2026-12-22 10:00:00+00",
    updated_at: "2026-12-22 10:00:00+00",
  };
}

function eventRow(version: number, source: string, afterState: Record<string, unknown>, restoredFrom: string | null = null) {
  return {
    event_id: `00000000-0000-4000-8000-${String(version).padStart(12, "0")}`,
    resource_type: "account_preference",
    scope: "ACCOUNT",
    change_source: source,
    row_version: String(version),
    before_state: null,
    after_state: afterState,
    restored_from_version: restoredFrom,
    changed_at: "2026-12-22 10:00:00+00",
  };
}

function fakePool(handler) {
  const calls: Array<{ sql: string; params: unknown[] }> = [];
  const client = {
    async query(sql: string, params: unknown[] = []) {
      calls.push({ sql, params });
      if (sql === "select control.current_app_user_id()::text as user_id") {
        return { rows: [{ user_id: ACCOUNT }] };
      }
      if (/from identity\.ensure_current_principal\(\)/i.test(sql)) {
        return { rows: [{ principal_id: PRINCIPAL }] };
      }
      if (["begin", "commit", "rollback", "set local role mohen_app_runtime"].includes(sql)
        || sql.startsWith("select set_config('mohen.session_token'")) {
        return { rows: [] };
      }
      return handler(sql, params);
    },
    release() {},
  };
  return { pool: { connect: async () => client }, calls };
}

const sha = (value: unknown) => createHash("sha256").update(JSON.stringify(value ?? null)).digest("hex");

describe("MOH-005 迁移合同（生产已应用 20261222110000）", () => {
  it("建立账号级唯一真源与追加式变更事件，并启用本人 RLS", () => {
    expect(migration).toContain("create table if not exists personal.account_preferences");
    expect(migration).toContain("principal_id uuid primary key");
    expect(migration).toContain("audio_muted boolean not null default false");
    expect(migration).toContain("proactive_hints_enabled boolean not null default true");
    expect(migration).toContain("prompt_types jsonb not null");
    expect(migration).toContain("row_version bigint not null default 1");
    expect(migration).toContain("create table if not exists personal.preference_change_events");
    expect(migration).toContain("check (scope = 'ACCOUNT')");
    expect(migration).toContain("change_source in ('USER_EXPLICIT', 'USER_RESTORE')");
    expect(migration).toContain("alter table personal.account_preferences enable row level security");
    expect(migration).toContain("alter table personal.preference_change_events enable row level security");
    expect(migration).toContain("using (principal_id = identity.current_app_principal_id())");
    expect(migration).toContain("with check (principal_id = identity.current_app_principal_id())");
  });

  it("Runtime 只能读写本人偏好；事件仅追加；不授予 DELETE 或 UPDATE 事件", () => {
    expect(migration).toContain("grant select, insert, update on table personal.account_preferences to mohen_app_runtime;");
    expect(migration).toContain("grant select, insert on table personal.preference_change_events to mohen_app_runtime;");
    expect(migration).not.toMatch(/grant[^;]*delete[^;]*personal\.account_preferences/i);
    expect(migration).not.toMatch(/grant[^;]*update[^;]*personal\.preference_change_events/i);
    expect(migration).toContain("revoke all on table personal.account_preferences from anon, authenticated, service_role;");
    expect(migration).toContain("revoke all on table personal.preference_change_events from anon, authenticated, service_role;");
  });

  it("提示类型仅保存可关闭项；必须送达类型不落库（常量不是可存储列）", () => {
    expect(ACCOUNT_PREFERENCE_MUTABLE_PROMPT_TYPES).toEqual(["research_suggestion", "general_proactive"]);
    expect(ACCOUNT_PREFERENCE_MANDATORY_PROMPT_TYPES).toEqual(["task_notification", "approval_notification", "security_governance"]);
    expect(migration).toContain("account_preferences_prompt_types_shape");
    expect(migration).toContain("prompt_types ? 'research_suggestion'");
    expect(migration).toContain("prompt_types ? 'general_proactive'");
    expect(migration).not.toContain("'task_notification'");
    expect(migration).not.toContain("'security_governance'");
  });
});

describe("MOH-005 仓库行为：CAS、无变化不递增、事件、恢复、幂等", () => {
  it("无行时返回既有产品默认配置，不写库也不声称已持久化", async () => {
    const { pool, calls } = fakePool((sql) => {
      if (/select .* from personal\.account_preferences/i.test(sql)) return { rows: [] };
      throw new Error(`unexpected sql: ${sql}`);
    });
    const result = await createPersonalPreferencesRepository(pool).getPreferences("signed-session");
    expect(result.persisted).toBe(false);
    expect(result.preferences).toEqual({
      audioMuted: false,
      proactiveHintsEnabled: true,
      promptTypes: { research_suggestion: true, general_proactive: true },
      rowVersion: 0,
      source: "ACCOUNT_DEFAULT",
      updatedAt: null,
    });
    expect(calls.some((c) => /insert into personal\.account_preferences/i.test(c.sql))).toBe(false);
  });

  it("首次显式保存（expected_version=0）落库版本 1 并写 USER_EXPLICIT 事件", async () => {
    let current: ReturnType<typeof dbRow> | null = null;
    const events: Array<Record<string, unknown>> = [];
    const { pool, calls } = fakePool((sql, params) => {
      if (/select request_digest from personal\.write_receipts/i.test(sql)) return { rows: [] };
      if (/select .* from personal\.account_preferences/i.test(sql)) return { rows: current ? [current] : [] };
      if (/insert into personal\.account_preferences/i.test(sql)) {
        current = dbRow(1, Boolean(params[1]), Boolean(params[2]), JSON.parse(String(params[3])));
        return { rows: [current] };
      }
      if (/insert into personal\.preference_change_events/i.test(sql)) {
        events.push({
          event_id: "00000000-0000-4000-8000-000000000001",
          resource_type: params[1],
          scope: params[2],
          change_source: params[3],
          row_version: String(params[4]),
          before_state: JSON.parse(String(params[5])),
          after_state: JSON.parse(String(params[6])),
          restored_from_version: params[7] == null ? null : String(params[7]),
          changed_at: "2026-12-22 10:00:00+00",
        });
        return { rows: [events[0]] };
      }
      if (/insert into personal\.write_receipts/i.test(sql)) return { rows: [] };
      throw new Error(`unexpected sql: ${sql}`);
    });
    const result = await createPersonalPreferencesRepository(pool).updatePreferences("signed-session", {
      expectedVersion: 0,
      audioMuted: true,
      idempotencyKey: KEY,
    });
    expect(result.changed).toBe(true);
    expect(result.preferences?.rowVersion).toBe(1);
    expect(result.preferences?.audioMuted).toBe(true);
    expect(result.preferences?.proactiveHintsEnabled).toBe(true);
    expect(result.preferences?.source).toBe("ACCOUNT_PERSISTED");
    expect(events[0].change_source).toBe("USER_EXPLICIT");
    expect(events[0].scope).toBe("ACCOUNT");
    expect(events[0].before_state).toEqual({
      audio_muted: false, proactive_hints_enabled: true,
      prompt_types: { research_suggestion: true, general_proactive: true },
    });
    expect(events[0].after_state).toEqual({
      audio_muted: true, proactive_hints_enabled: true,
      prompt_types: { research_suggestion: true, general_proactive: true },
    });
    expect(calls.some((c) => /insert into personal\.write_receipts/i.test(c.sql))).toBe(true);
  });

  it("无变化保存不递增版本、不写事件，返回 changed=false", async () => {
    const current = dbRow(2, true, true);
    const { pool, calls } = fakePool((sql) => {
      if (/select .* from personal\.account_preferences/i.test(sql)) return { rows: [current] };
      throw new Error(`unexpected sql: ${sql}`);
    });
    const result = await createPersonalPreferencesRepository(pool).updatePreferences("signed-session", {
      expectedVersion: 2,
      audioMuted: true,
    });
    expect(result.changed).toBe(false);
    expect(result.preferences?.rowVersion).toBe(2);
    expect(calls.some((c) => /^update personal\.account_preferences/i.test(c.sql))).toBe(false);
    expect(calls.some((c) => /insert into personal\.preference_change_events/i.test(c.sql))).toBe(false);
  });

  it("陈旧 expected_version 返回 VERSION_CONFLICT，不覆盖较新状态、不写事件", async () => {
    const current = dbRow(3, false, true);
    const { pool, calls } = fakePool((sql) => {
      if (/select .* from personal\.account_preferences/i.test(sql)) return { rows: [current] };
      throw new Error(`unexpected sql: ${sql}`);
    });
    await expect(
      createPersonalPreferencesRepository(pool).updatePreferences("signed-session", { expectedVersion: 2, audioMuted: true }),
    ).rejects.toThrow("VERSION_CONFLICT");
    expect(calls.some((c) => /^update personal\.account_preferences/i.test(c.sql))).toBe(false);
    expect(calls.some((c) => /insert into personal\.preference_change_events/i.test(c.sql))).toBe(false);
  });

  it("无行但 expected_version 非 0 也拒绝（不静默创建）", async () => {
    const { pool } = fakePool((sql) => {
      if (/select .* from personal\.account_preferences/i.test(sql)) return { rows: [] };
      throw new Error(`unexpected sql: ${sql}`);
    });
    await expect(
      createPersonalPreferencesRepository(pool).updatePreferences("signed-session", { expectedVersion: 1, audioMuted: true }),
    ).rejects.toThrow("VERSION_CONFLICT");
  });

  it("部分更新保留未提交字段；audio_muted 与 proactive_hints_enabled 独立", async () => {
    const current = dbRow(4, true, true, { research_suggestion: false, general_proactive: true });
    let updateParams: unknown[] = [];
    const { pool } = fakePool((sql, params) => {
      if (/select .* from personal\.account_preferences/i.test(sql)) return { rows: [current] };
      if (/^update personal\.account_preferences/i.test(sql)) {
        updateParams = params;
        return { rows: [dbRow(5, Boolean(params[1]), Boolean(params[2]), JSON.parse(String(params[3])))] };
      }
      if (/insert into personal\.preference_change_events/i.test(sql)) {
        return {
          rows: [eventRow(5, String(params[3]), JSON.parse(String(params[6])))],
        };
      }
      throw new Error(`unexpected sql: ${sql}`);
    });
    const result = await createPersonalPreferencesRepository(pool).updatePreferences("signed-session", {
      expectedVersion: 4,
      proactiveHintsEnabled: false,
    });
    // 静音保持 true，主动提示改为 false；研究建议的关闭状态保留。
    expect(updateParams[1]).toBe(true);
    expect(updateParams[2]).toBe(false);
    expect(updateParams[3]).toBe(JSON.stringify({ research_suggestion: false, general_proactive: true }));
    expect(result.preferences?.audioMuted).toBe(true);
    expect(result.preferences?.proactiveHintsEnabled).toBe(false);
    expect(result.preferences?.promptTypes.research_suggestion).toBe(false);
  });

  it("恢复历史版本生成新版本与 USER_RESTORE 事件（不删除历史）", async () => {
    const current = dbRow(3, true, false, { research_suggestion: false, general_proactive: false });
    const targetState = {
      audio_muted: false,
      proactive_hints_enabled: true,
      prompt_types: { research_suggestion: true, general_proactive: true },
    };
    let updateParams: unknown[] = [];
    let eventParams: unknown[] = [];
    const { pool } = fakePool((sql, params) => {
      if (/select .* from personal\.account_preferences/i.test(sql)) return { rows: [current] };
      if (/select .* from personal\.preference_change_events where principal_id = \$1::uuid and row_version = \$2::bigint/i.test(sql)) {
        return { rows: [eventRow(1, "USER_EXPLICIT", targetState)] };
      }
      if (/^update personal\.account_preferences/i.test(sql)) {
        updateParams = params;
        return { rows: [dbRow(4, Boolean(params[1]), Boolean(params[2]), JSON.parse(String(params[3])))] };
      }
      if (/insert into personal\.preference_change_events/i.test(sql)) {
        eventParams = params;
        return { rows: [eventRow(4, "USER_RESTORE", targetState, "1")] };
      }
      if (/insert into personal\.write_receipts/i.test(sql)) return { rows: [] };
      throw new Error(`unexpected sql: ${sql}`);
    });
    const result = await createPersonalPreferencesRepository(pool).restorePreferenceVersion("signed-session", {
      targetVersion: 1,
      expectedVersion: 3,
    });
    expect(updateParams[1]).toBe(false);
    expect(updateParams[2]).toBe(true);
    expect(result.preferences?.rowVersion).toBe(4);
    expect(result.changed).toBe(true);
    expect(eventParams[3]).toBe("USER_RESTORE");
    expect(eventParams[7]).toBe(1);
  });

  it("恢复到与当前相同的状态不递增版本", async () => {
    const state = {
      audio_muted: false,
      proactive_hints_enabled: true,
      prompt_types: { research_suggestion: true, general_proactive: true },
    };
    const current = dbRow(2, false, true);
    const { pool, calls } = fakePool((sql) => {
      if (/select .* from personal\.account_preferences/i.test(sql)) return { rows: [current] };
      if (/select .* from personal\.preference_change_events/i.test(sql)) {
        return { rows: [eventRow(1, "USER_EXPLICIT", state)] };
      }
      throw new Error(`unexpected sql: ${sql}`);
    });
    const result = await createPersonalPreferencesRepository(pool).restorePreferenceVersion("signed-session", {
      targetVersion: 1,
      expectedVersion: 2,
    });
    expect(result.changed).toBe(false);
    expect(result.preferences?.rowVersion).toBe(2);
    expect(calls.some((c) => /^update personal\.account_preferences/i.test(c.sql))).toBe(false);
  });

  it("恢复不存在的版本返回 RESOURCE_NOT_FOUND", async () => {
    const current = dbRow(2, false, true);
    const { pool } = fakePool((sql) => {
      if (/select .* from personal\.account_preferences/i.test(sql)) return { rows: [current] };
      if (/select .* from personal\.preference_change_events/i.test(sql)) return { rows: [] };
      throw new Error(`unexpected sql: ${sql}`);
    });
    await expect(
      createPersonalPreferencesRepository(pool).restorePreferenceVersion("signed-session", { targetVersion: 9, expectedVersion: 2 }),
    ).rejects.toThrow("RESOURCE_NOT_FOUND");
  });

  it("幂等键复用但请求摘要不同返回 IDEMPOTENCY_KEY_REUSED，不执行修改", async () => {
    const { pool, calls } = fakePool((sql) => {
      if (/select request_digest from personal\.write_receipts/i.test(sql)) {
        return { rows: [{ request_digest: "different-digest" }] };
      }
      throw new Error(`unexpected sql: ${sql}`);
    });
    await expect(
      createPersonalPreferencesRepository(pool).updatePreferences("signed-session", {
        expectedVersion: 0, audioMuted: true, idempotencyKey: KEY,
      }),
    ).rejects.toThrow("IDEMPOTENCY_KEY_REUSED");
    expect(calls.some((c) => /insert into personal\.account_preferences/i.test(c.sql))).toBe(false);
  });

  it("同幂等键同摘要回放同一结果，不重复副作用", async () => {
    const digest = sha({
      endpoint: "PUT /api/personal/preferences",
      expectedVersion: 0,
      audioMuted: true,
      proactiveHintsEnabled: null,
      promptTypes: null,
    });
    const current = dbRow(1, true, true);
    const { pool, calls } = fakePool((sql) => {
      if (/select request_digest from personal\.write_receipts/i.test(sql)) {
        return { rows: [{ request_digest: digest }] };
      }
      if (/select .* from personal\.account_preferences/i.test(sql)) return { rows: [current] };
      throw new Error(`unexpected sql: ${sql}`);
    });
    const result = await createPersonalPreferencesRepository(pool).updatePreferences("signed-session", {
      expectedVersion: 0, audioMuted: true, idempotencyKey: KEY,
    });
    expect(result.replayed).toBe(true);
    expect(result.changed).toBe(false);
    expect(result.preferences?.rowVersion).toBe(1);
    expect(calls.some((c) => /insert into personal\.preference_change_events/i.test(c.sql))).toBe(false);
  });
});

describe("MOH-005 路由与客户端合同", () => {
  it("GET/PUT 只认可信 Session；拒绝 Owner 覆盖；必须送达类型不可关闭", () => {
    const route = src("apps/web/app/api/personal/preferences/route.ts");
    expect(route).toContain("getSession()");
    expect(route).toContain("AUTH_REQUIRED");
    expect(route).toContain("hasOwnerOverride(input)");
    expect(route).toContain("PRINCIPAL_MISMATCH");
    expect(route).toContain("PREFERENCE_NOT_ALLOWED");
    expect(route).toContain("MANDATORY_PROMPT_TYPES.has(key)");
    expect(route).toContain("MUTABLE_PROMPT_TYPES.has(key)");
    expect(route).toContain("expectedVersion === null) return personalFail(\"VERSION_CONFLICT\")");
    expect(route).toContain("receipt: result.changed ? \"COMMITTED\" : \"NO_CHANGE\"");
    const api = src("apps/web/lib/personal-api.ts");
    expect(api).toContain("PREFERENCE_NOT_ALLOWED: 422");
  });

  it("恢复路由要求 target_version + expected_version，不删除历史", () => {
    const route = src("apps/web/app/api/personal/preferences/restore/route.ts");
    expect(route).toContain("target_version");
    expect(route).toContain("expected_version");
    expect(route).toContain("AUTH_REQUIRED");
    expect(route).toContain("PRINCIPAL_MISMATCH");
    expect(route).toContain("RESOURCE_NOT_FOUND");
    expect(route).toContain("restorePreferenceVersion");
  });

  it("解析响应只接收已知字段；无效结构返回 null（不冒充已保存）", () => {
    expect(parseAccountPreferencesPayload(null)).toBeNull();
    expect(parseAccountPreferencesPayload({ ok: false })).toBeNull();
    expect(parseAccountPreferencesPayload({ ok: true, preferences: { audioMuted: "yes" } })).toBeNull();
    const parsed = parseAccountPreferencesPayload({
      ok: true,
      persisted: true,
      preferences: {
        audioMuted: true,
        proactiveHintsEnabled: false,
        promptTypes: { research_suggestion: true, general_proactive: false },
        rowVersion: 4,
        updatedAt: "2026-12-22T10:00:00Z",
      },
    });
    expect(parsed).toEqual({
      audioMuted: true,
      proactiveHintsEnabled: false,
      promptTypes: { research_suggestion: true, general_proactive: false },
      rowVersion: 4,
      source: "ACCOUNT_PERSISTED",
      updatedAt: "2026-12-22T10:00:00Z",
    });
  });

  it("默认配置存在但不被冒充为 Owner 指定值；偏好独立且临时覆盖不回写账号偏好", () => {
    expect(ACCOUNT_PREFERENCE_DEFAULTS).toEqual({
      audioMuted: false, proactiveHintsEnabled: true,
      promptTypes: { research_suggestion: true, general_proactive: true },
    });
    const account: AccountPreferences = {
      ...defaultAccountPreferences(),
      audioMuted: false,
      proactiveHintsEnabled: true,
      promptTypes: { research_suggestion: true, general_proactive: true },
      rowVersion: 2,
      source: "ACCOUNT_PERSISTED",
    };
    const onStudio = resolveEffectivePreferences(account, { surface: "studio", audioMuted: true }, "studio");
    expect(onStudio.audioMuted).toBe(true);
    expect(onStudio.proactiveHintsEnabled).toBe(true); // 静音不关闭视觉提示/主动提示
    expect(onStudio.audioMutedOverridden).toBe(true);
    expect(onStudio.scope).toBe("SURFACE_OVERRIDE");
    expect(account.audioMuted).toBe(false); // 账号值没有被临时覆盖改写
    // 切换工作面后恢复账号设置
    const onWatch = resolveEffectivePreferences(account, { surface: "studio", audioMuted: true }, "watch");
    expect(onWatch.audioMuted).toBe(false);
    expect(onWatch.scope).toBe("ACCOUNT");
    // 关闭主动提示不改变静音
    const hintsOff = resolveEffectivePreferences(account, { surface: "watch", proactiveHintsEnabled: false }, "watch");
    expect(hintsOff.proactiveHintsEnabled).toBe(false);
    expect(hintsOff.audioMuted).toBe(false);
  });

  it("Host 只消费账号偏好：切换是工作面临时覆盖、切面恢复账号设置、保存后重读真源", () => {
    const ctx = src("apps/web/app/lib/mohen/host-context.tsx");
    expect(ctx).toContain("resolveEffectivePreferences(accountPreferences, preferenceOverride, activeSurface)");
    expect(ctx).toContain("fetch(\"/api/personal/preferences\"");
    expect(ctx).toContain("setPreferenceOverride(null)");
    expect(ctx).toContain("mohen:account-preferences-changed");
    expect(ctx).toContain("DEFAULT_ONLY");
    const toggleStart = ctx.indexOf("const toggleMuted = useCallback");
    const toggleEnd = ctx.indexOf("const dismissHint = useCallback");
    const toggleBlock = ctx.slice(toggleStart, toggleEnd);
    expect(toggleBlock).not.toContain("fetch(");
    expect(toggleBlock).not.toContain("/api/personal/preferences");
    const host = src("apps/web/app/components/MohenHost.tsx");
    expect(host).toContain("仅当前工作面会话，不改账号偏好");
    expect(host).toContain("视觉提示不受影响");
  });

  it("Personal 控制区显式保存、版本冲突不覆盖、记录可查看可恢复", () => {
    const code = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(code).toContain("personal-preferences-heading");
    expect(code).toContain("expected_version: base.rowVersion");
    expect(code).toContain("VERSION_CONFLICT");
    expect(code).toContain("恢复到此版本");
    expect(code).toContain("/api/personal/preferences/restore");
    expect(code).toContain("偏好没有变化，版本保持");
    expect(code).toContain("尚未保存到账号：当前展示既有产品默认配置");
  });
});
