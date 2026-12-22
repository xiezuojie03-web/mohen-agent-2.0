/**
 * MOH-005 / Owner PD-03 账号级偏好服务（B3 V1.72 §11.7.12、API_TOOL_CONTRACT §10.1、PERSISTENCE §6.1）。
 *
 * 约束：
 * - 唯一偏好真源：personal.account_preferences（每个 Principal 至多 1 行）；
 *   不存布局 uiPreferences，不根据点击/停留/浏览/Agent 判断自动写入；
 * - audio_muted 只控制音频输出；proactive_hints_enabled 只控制非用户请求的主动提示；二者互不推导；
 * - prompt_types 只保存用户可关闭的非必要提示类型；任务/审批/安全治理等必须送达类型不落库、不可关闭；
 * - 所有变更走 expected_version CAS（首次落库为 0），无变化不递增版本、不写事件；
 * - 每次真实变更写一条追加式 preference_change_events（作用范围 ACCOUNT；来源 USER_EXPLICIT / USER_RESTORE）。
 */
import { createHash } from 'node:crypto';
import { createAppTransaction } from './app-transaction.mjs';

const ENDPOINT_UPDATE = 'PUT /api/personal/preferences';
const ENDPOINT_RESTORE = 'POST /api/personal/preferences/restore';
const MAX_EVENTS = 20;

const COLUMNS =
  'principal_id::text as id, audio_muted, proactive_hints_enabled, prompt_types, ' +
  'row_version::text as row_version, created_at::text as created_at, updated_at::text as updated_at';
const EVENT_COLUMNS =
  'event_id::text as event_id, resource_type, scope, change_source, row_version::text as row_version, ' +
  'before_state, after_state, restored_from_version::text as restored_from_version, changed_at::text as changed_at';

export const ACCOUNT_PREFERENCE_MUTABLE_PROMPT_TYPES = Object.freeze(['research_suggestion', 'general_proactive']);
export const ACCOUNT_PREFERENCE_MANDATORY_PROMPT_TYPES = Object.freeze([
  'task_notification',
  'approval_notification',
  'security_governance',
]);
// 技术初始默认值取自既有产品默认配置（host-context 初始 muted=false / autoHint=true），
// 不是 Owner PD-03 指定的固定布尔；未落库前 source=ACCOUNT_DEFAULT，不得宣称已持久化或跨设备同步。
export const ACCOUNT_PREFERENCE_DEFAULTS = Object.freeze({
  audioMuted: false,
  proactiveHintsEnabled: true,
  promptTypes: Object.freeze({ research_suggestion: true, general_proactive: true }),
});

const DB_REASONS = [
  'VERSION_CONFLICT', 'IDEMPOTENCY_KEY_REUSED', 'RESOURCE_NOT_FOUND', 'IDENTITY_NOT_READY', 'TYPED_REF_INVALID',
];

function digestOf(value) {
  return createHash('sha256').update(JSON.stringify(value ?? null)).digest('hex');
}

function parseJson(value) {
  if (typeof value === 'string') {
    try { return JSON.parse(value); } catch { return null; }
  }
  return value;
}

function defaultPreferences() {
  return {
    audioMuted: ACCOUNT_PREFERENCE_DEFAULTS.audioMuted,
    proactiveHintsEnabled: ACCOUNT_PREFERENCE_DEFAULTS.proactiveHintsEnabled,
    promptTypes: { ...ACCOUNT_PREFERENCE_DEFAULTS.promptTypes },
    rowVersion: 0,
    source: 'ACCOUNT_DEFAULT',
    updatedAt: null,
  };
}

function shape(row) {
  if (!row) return null;
  const promptTypes = parseJson(row.prompt_types) ?? {};
  return {
    audioMuted: row.audio_muted === true,
    proactiveHintsEnabled: row.proactive_hints_enabled === true,
    promptTypes: {
      research_suggestion: promptTypes.research_suggestion !== false,
      general_proactive: promptTypes.general_proactive !== false,
    },
    rowVersion: Number(row.row_version),
    source: 'ACCOUNT_PERSISTED',
    updatedAt: row.updated_at ?? null,
  };
}

function shapeEvent(row) {
  if (!row) return null;
  return {
    eventId: row.event_id,
    resourceType: row.resource_type,
    scope: row.scope,
    changeSource: row.change_source,
    rowVersion: Number(row.row_version),
    beforeState: parseJson(row.before_state),
    afterState: parseJson(row.after_state),
    restoredFromVersion: row.restored_from_version == null ? null : Number(row.restored_from_version),
    changedAt: row.changed_at,
  };
}

function eventState(preferences) {
  return {
    audio_muted: preferences.audioMuted === true,
    proactive_hints_enabled: preferences.proactiveHintsEnabled === true,
    prompt_types: {
      research_suggestion: preferences.promptTypes.research_suggestion !== false,
      general_proactive: preferences.promptTypes.general_proactive !== false,
    },
  };
}

function preferencesFromState(state) {
  const value = parseJson(state);
  if (!value || typeof value !== 'object') throw new Error('PERSONAL_SERVICE_UNAVAILABLE');
  const promptTypes = value.prompt_types && typeof value.prompt_types === 'object' ? value.prompt_types : {};
  return {
    audioMuted: value.audio_muted === true,
    proactiveHintsEnabled: value.proactive_hints_enabled === true,
    promptTypes: {
      research_suggestion: promptTypes.research_suggestion !== false,
      general_proactive: promptTypes.general_proactive !== false,
    },
  };
}

function promptTypesEqual(a, b) {
  return a.research_suggestion === b.research_suggestion && a.general_proactive === b.general_proactive;
}

function samePreference(a, b) {
  return a.audioMuted === b.audioMuted
    && a.proactiveHintsEnabled === b.proactiveHintsEnabled
    && promptTypesEqual(a.promptTypes, b.promptTypes);
}

async function principalOf(client) {
  const { rows } = await client.query(
    'select principal_id::text as principal_id from identity.ensure_current_principal()',
  );
  if (!rows[0]?.principal_id) throw new Error('IDENTITY_NOT_READY');
  return rows[0].principal_id;
}

async function loadCurrent(client, principalId, lock) {
  const { rows } = await client.query(
    `select ${COLUMNS} from personal.account_preferences where principal_id = $1::uuid${lock ? ' for update' : ''}`,
    [principalId],
  );
  return shape(rows[0]);
}

async function receiptExists(client, endpoint, idempotencyKey, digest) {
  const { rows } = await client.query(
    'select request_digest from personal.write_receipts where endpoint = $1 and idempotency_key = $2::uuid',
    [endpoint, idempotencyKey],
  );
  if (!rows.length) return false;
  if (rows[0].request_digest !== digest) throw new Error('IDEMPOTENCY_KEY_REUSED');
  return true;
}

async function insertReceipt(client, endpoint, idempotencyKey, digest, principalId) {
  await client.query(
    'insert into personal.write_receipts (principal_id, endpoint, idempotency_key, request_digest, resource_type, resource_id) ' +
    'values ($1::uuid, $2, $3::uuid, $4, $5, $1::uuid) on conflict do nothing',
    [principalId, endpoint, idempotencyKey, digest, 'account_preference'],
  );
}

async function insertEvent(client, principalId, changeSource, rowVersion, beforeState, afterState, restoredFromVersion) {
  const { rows } = await client.query(
    'insert into personal.preference_change_events ' +
    '(principal_id, resource_type, scope, change_source, row_version, before_state, after_state, restored_from_version) ' +
    'values ($1::uuid, $2, $3, $4, $5::bigint, $6::jsonb, $7::jsonb, $8::bigint) returning ' + EVENT_COLUMNS,
    [
      principalId,
      'account_preference',
      'ACCOUNT',
      changeSource,
      rowVersion,
      JSON.stringify(beforeState ?? null),
      JSON.stringify(afterState),
      restoredFromVersion ?? null,
    ],
  );
  return shapeEvent(rows[0]);
}

function translate(error) {
  const message = error instanceof Error ? error.message : '';
  if (message.includes('invalid input syntax for type uuid')) return new Error('TYPED_REF_INVALID');
  if (message.includes('duplicate key value') || message.includes('preference_change_events_version_key')) {
    return new Error('VERSION_CONFLICT');
  }
  for (const reason of DB_REASONS) {
    if (message.includes(reason)) return new Error(reason);
  }
  return new Error('PERSONAL_SERVICE_UNAVAILABLE');
}

export function createPersonalPreferencesRepository(pool) {
  const transaction = createAppTransaction(pool, 'PERSONAL_IDENTITY_SESSION_REQUIRED');
  const guarded = async (sessionToken, operation) => {
    try {
      return await transaction(sessionToken, operation);
    } catch (error) {
      throw translate(error);
    }
  };

  return {
    async getPreferences(sessionToken) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const current = await loadCurrent(client, principalId, false);
        if (!current) return { preferences: defaultPreferences(), persisted: false };
        return { preferences: current, persisted: true };
      });
    },

    async listPreferenceEvents(sessionToken) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          `select ${EVENT_COLUMNS} from personal.preference_change_events ` +
          'where principal_id = identity.current_app_principal_id() ' +
          'order by row_version desc limit ' + MAX_EVENTS,
        );
        return rows.map(shapeEvent);
      });
    },

    async updatePreferences(sessionToken, input) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const digest = digestOf({
          endpoint: ENDPOINT_UPDATE,
          expectedVersion: input.expectedVersion,
          audioMuted: input.audioMuted ?? null,
          proactiveHintsEnabled: input.proactiveHintsEnabled ?? null,
          promptTypes: input.promptTypes ?? null,
        });
        if (input.idempotencyKey) {
          const replay = await receiptExists(client, ENDPOINT_UPDATE, input.idempotencyKey, digest);
          if (replay) {
            const current = await loadCurrent(client, principalId, false);
            return { preferences: current ?? defaultPreferences(), changed: false, replayed: true, event: null };
          }
        }
        const current = await loadCurrent(client, principalId, true);
        const expected = Number(input.expectedVersion);
        if (current) {
          if (!Number.isInteger(expected) || expected !== current.rowVersion) throw new Error('VERSION_CONFLICT');
        } else if (expected !== 0) {
          throw new Error('VERSION_CONFLICT');
        }
        const base = current ?? defaultPreferences();
        const next = {
          audioMuted: input.audioMuted === undefined ? base.audioMuted : input.audioMuted === true,
          proactiveHintsEnabled: input.proactiveHintsEnabled === undefined
            ? base.proactiveHintsEnabled
            : input.proactiveHintsEnabled === true,
          promptTypes: {
            research_suggestion: input.promptTypes?.research_suggestion === undefined
              ? base.promptTypes.research_suggestion
              : input.promptTypes.research_suggestion === true,
            general_proactive: input.promptTypes?.general_proactive === undefined
              ? base.promptTypes.general_proactive
              : input.promptTypes.general_proactive === true,
          },
        };
        // 无变化：不递增版本、不写事件、不报「已保存」。
        if (current && samePreference(next, current)) {
          return { preferences: current, changed: false, replayed: false, event: null };
        }
        let updated;
        if (!current) {
          const { rows } = await client.query(
            'insert into personal.account_preferences (principal_id, audio_muted, proactive_hints_enabled, prompt_types) ' +
            'values ($1::uuid, $2::boolean, $3::boolean, $4::jsonb) returning ' + COLUMNS,
            [principalId, next.audioMuted, next.proactiveHintsEnabled, JSON.stringify(next.promptTypes)],
          );
          updated = shape(rows[0]);
        } else {
          const { rows } = await client.query(
            'update personal.account_preferences set audio_muted = $2::boolean, proactive_hints_enabled = $3::boolean, ' +
            'prompt_types = $4::jsonb, row_version = row_version + 1, updated_at = now() ' +
            'where principal_id = $1::uuid and row_version = $5::bigint returning ' + COLUMNS,
            [principalId, next.audioMuted, next.proactiveHintsEnabled, JSON.stringify(next.promptTypes), expected],
          );
          if (!rows.length) throw new Error('VERSION_CONFLICT');
          updated = shape(rows[0]);
        }
        const event = await insertEvent(
          client, principalId, 'USER_EXPLICIT', updated.rowVersion,
          eventState(current ?? base), eventState(updated), null,
        );
        if (input.idempotencyKey) {
          await insertReceipt(client, ENDPOINT_UPDATE, input.idempotencyKey, digest, principalId);
        }
        return { preferences: updated, changed: true, replayed: false, event };
      });
    },

    async restorePreferenceVersion(sessionToken, input) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const targetVersion = Number(input.targetVersion);
        const digest = digestOf({ endpoint: ENDPOINT_RESTORE, targetVersion, expectedVersion: input.expectedVersion });
        if (input.idempotencyKey) {
          const replay = await receiptExists(client, ENDPOINT_RESTORE, input.idempotencyKey, digest);
          if (replay) {
            const current = await loadCurrent(client, principalId, false);
            return { preferences: current ?? defaultPreferences(), changed: false, replayed: true, event: null };
          }
        }
        const current = await loadCurrent(client, principalId, true);
        if (!current) throw new Error('RESOURCE_NOT_FOUND');
        if (!Number.isInteger(Number(input.expectedVersion)) || Number(input.expectedVersion) !== current.rowVersion) {
          throw new Error('VERSION_CONFLICT');
        }
        if (!Number.isInteger(targetVersion) || targetVersion < 1) throw new Error('RESOURCE_NOT_FOUND');
        const { rows: eventRows } = await client.query(
          `select ${EVENT_COLUMNS} from personal.preference_change_events ` +
          'where principal_id = $1::uuid and row_version = $2::bigint',
          [principalId, targetVersion],
        );
        if (!eventRows.length) throw new Error('RESOURCE_NOT_FOUND');
        const target = preferencesFromState(eventRows[0].after_state);
        if (samePreference(target, current)) {
          return { preferences: current, changed: false, replayed: false, event: null };
        }
        const { rows } = await client.query(
          'update personal.account_preferences set audio_muted = $2::boolean, proactive_hints_enabled = $3::boolean, ' +
          'prompt_types = $4::jsonb, row_version = row_version + 1, updated_at = now() ' +
          'where principal_id = $1::uuid and row_version = $5::bigint returning ' + COLUMNS,
          [principalId, target.audioMuted, target.proactiveHintsEnabled, JSON.stringify(target.promptTypes), current.rowVersion],
        );
        if (!rows.length) throw new Error('VERSION_CONFLICT');
        const updated = shape(rows[0]);
        const event = await insertEvent(
          client, principalId, 'USER_RESTORE', updated.rowVersion,
          eventState(current), eventState(updated), targetVersion,
        );
        if (input.idempotencyKey) {
          await insertReceipt(client, ENDPOINT_RESTORE, input.idempotencyKey, digest, principalId);
        }
        return { preferences: updated, changed: true, replayed: false, event };
      });
    },
  };
}

export const PERSONAL_PREFERENCE_REASONS = DB_REASONS;
