/**
 * G2 PersonalDataGrant —— 授权对象读取、申请、撤回与审计查询。
 *
 * 施工依据：B3 V1.15 §11.7.3（对象/状态机/审计/消费端重验）、§11.7.6（RLS/GRANT）、
 *           §11.7.7.3（Grant API）、§11.7.7.5（错误码）；PLAN V1.72 §12.3。
 *
 * 保守运行边界：产品语义（粒度/期限）未经Owner签认前，用途与受托方注册表保持为空，
 * 创建一律 PURPOSE_NOT_ALLOWED、激活不对外暴露（默认DENY，不推断永久授权）。
 */
import { createAppTransaction } from './app-transaction.mjs';

const GRANT_REASONS = new Set([
  'PURPOSE_NOT_ALLOWED',
  'ACTION_NOT_ALLOWED',
  'GRANT_DENIED',
  'GRANT_EXPIRED',
  'GRANT_REVOKED',
  'VERSION_CONFLICT',
  'RESOURCE_NOT_FOUND',
  'TYPED_REF_INVALID',
  'PRINCIPAL_MISMATCH',
]);

function toReason(error) {
  const message = error instanceof Error ? error.message : '';
  for (const reason of GRANT_REASONS) {
    if (message.includes(reason)) return reason;
  }
  return null;
}

function mapRow(row) {
  return {
    grantId: row.grant_id,
    granteeType: row.grantee_type,
    granteeRef: row.grantee_ref,
    scopeMode: row.scope_mode,
    dataScope: row.data_scope ?? null,
    purposeCode: row.purpose_code,
    allowedActions: row.allowed_actions,
    status: row.status,
    consentBasis: row.consent_basis ?? null,
    issuedByActorRef: row.issued_by_actor_ref ?? null,
    issuedByPrincipalId: row.issued_by_principal_id ?? null,
    issuedAt: row.issued_at,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
    revocationReason: row.revocation_reason,
    policyVersion: row.policy_version,
    grantVersion: Number(row.grant_version),
    supersedesGrantId: row.supersedes_grant_id,
    auditRef: row.audit_ref,
  };
}

export function createPersonalGrantRepository(pool) {
  const transaction = createAppTransaction(pool, 'PERSONAL_IDENTITY_SESSION_REQUIRED');

  return {
    async list(sessionToken) {
      return transaction(sessionToken, async (client) => {
        const { rows } = await client.query(
          'select grant_id::text as grant_id, grantee_type, grantee_ref, scope_mode, data_scope, ' +
          'purpose_code, allowed_actions, status, consent_basis, ' +
          'issued_by_actor_ref, issued_by_principal_id::text as issued_by_principal_id, ' +
          'issued_at::text as issued_at, expires_at::text as expires_at, ' +
          'revoked_at::text as revoked_at, revocation_reason, policy_version, grant_version::text as grant_version, ' +
          'supersedes_grant_id::text as supersedes_grant_id, audit_ref::text as audit_ref ' +
          'from personal.personal_data_grants order by updated_at desc limit 100',
        );
        return rows.map(mapRow);
      });
    },

    /** 创建 REQUESTED 申请；创建不等于授权，REQUESTED 无任何读取能力。 */
    async createRequest(sessionToken, input) {
      return transaction(sessionToken, async (client) => {
        try {
          const { rows } = await client.query(
            'select grant_id::text as grant_id, status, grant_version::text as grant_version, ' +
            'audit_ref::text as audit_ref, expires_at::text as expires_at ' +
            'from personal.create_personal_data_grant($1,$2,$3,$4::jsonb,$5,$6::text[],$7,$8,$9::timestamptz,$10::uuid)',
            [
              input.granteeType,
              input.granteeRef,
              input.scopeMode,
              JSON.stringify(input.dataScope),
              input.purposeCode,
              input.allowedActions,
              input.consentBasis,
              input.policyVersion,
              input.requestedExpiresAt ?? null,
              input.supersedesGrantId ?? null,
            ],
          );
          const row = rows[0];
          return {
            grantId: row.grant_id,
            status: row.status,
            grantVersion: Number(row.grant_version),
            auditRef: row.audit_ref,
            requestedExpiresAt: row.expires_at,
          };
        } catch (error) {
          const reason = toReason(error);
          throw new Error(reason ?? 'PERSONAL_SERVICE_UNAVAILABLE');
        }
      });
    },

    /** 撤回：先失效后续消费再返回回执；终态不可恢复。 */
    async revoke(sessionToken, grantId, { reason, expectedVersion }) {
      return transaction(sessionToken, async (client) => {
        try {
          const { rows } = await client.query(
            'select grant_id::text as grant_id, status, grant_version::text as grant_version, ' +
            'revoked_at::text as revoked_at ' +
            'from personal.revoke_personal_data_grant($1::uuid,$2,$3::bigint)',
            [grantId, reason, expectedVersion],
          );
          const row = rows[0];
          return {
            grantId: row.grant_id,
            status: row.status,
            grantVersion: Number(row.grant_version),
            revokedAt: row.revoked_at,
          };
        } catch (error) {
          const reason2 = toReason(error);
          throw new Error(reason2 ?? 'PERSONAL_SERVICE_UNAVAILABLE');
        }
      });
    },

    /** 本人可见的最小授权/消费审计；不返回任何被读取内容。 */
    async listEvents(sessionToken, grantId) {
      return transaction(sessionToken, async (client) => {
        const { rows } = await client.query(
          'select e.grant_event_id::text as grant_event_id, e.event_type, e.purpose_code, e.action, ' +
          'e.request_ref, e.occurred_at::text as occurred_at, e.policy_version ' +
          'from personal.personal_data_grant_events e ' +
          'join personal.personal_data_grants g on g.grant_id = e.grant_id ' +
          'where e.grant_id = $1::uuid order by e.occurred_at asc, e.grant_event_id asc limit 200',
          [grantId],
        );
        return rows.map((row) => ({
          eventId: row.grant_event_id,
          eventType: row.event_type,
          purposeCode: row.purpose_code,
          action: row.action,
          requestRef: row.request_ref,
          occurredAt: row.occurred_at,
          policyVersion: row.policy_version,
        }));
      });
    },
  };
}

export const PERSONAL_GRANT_REASONS = [...GRANT_REASONS];
