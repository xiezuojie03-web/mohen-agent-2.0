/**
 * G1 Personal Identity —— Principal / Account 映射读取与幂等首建。
 *
 * 施工依据：B3 V1.15 §11.7.2（§11.7.2.4 创建时机与Owner解析）、§11.7.6（RLS/GRANT）、
 *           §11.7.7.1（GET /api/personal/principal）；PLAN V1.72 §12.2。
 *
 * Owner 只来自可信 Session → Account → Principal 映射：
 * - 不接受请求体/URL/Header 传入的 principal_id 或 owner_user_id；
 * - 无有效映射不降级为把 Account ID 当 Principal ID，返回 IDENTITY_NOT_READY；
 * - 写入路径只有 identity.ensure_current_principal()（受控 Identity 函数），
 *   mohen_app_runtime 对 identity 表只有 SELECT。
 */
import { createAppTransaction } from './app-transaction.mjs';

const IDENTITY_NOT_READY = 'IDENTITY_NOT_READY';
const PRINCIPAL_MISMATCH = 'PRINCIPAL_MISMATCH';

export function createPersonalIdentityRepository(pool) {
  const transaction = createAppTransaction(pool, 'PERSONAL_IDENTITY_SESSION_REQUIRED');

  return {
    /**
     * 解析当前 Session 的 Principal；缺失时由受控 Identity 函数幂等首建。
     * 返回：{ principalId, principalStatus, linkStatus, accountUserId, verifiedAt, rowVersion, created }
     */
    async ensurePrincipal(sessionToken) {
      return transaction(sessionToken, async (client, accountUserId) => {
        const { rows } = await client.query(
          'select principal_id::text as principal_id, principal_status, link_status, ' +
          'account_user_id::text as account_user_id, verified_at::text as verified_at, ' +
          'row_version::text as row_version, created ' +
          'from identity.ensure_current_principal()',
        );
        const row = rows[0] ?? null;
        if (!row || !row.principal_id) throw new Error(IDENTITY_NOT_READY);
        // 函数由可信 Session 解析 Owner；与事务内已验证账户不一致即视为身份链异常，安全失败。
        if (row.account_user_id !== accountUserId) throw new Error(PRINCIPAL_MISMATCH);

        return {
          principalId: row.principal_id,
          principalStatus: row.principal_status,
          linkStatus: row.link_status,
          accountUserId: row.account_user_id,
          verifiedAt: row.verified_at,
          rowVersion: Number(row.row_version),
          created: row.created === true,
        };
      });
    },
  };
}

export const PERSONAL_IDENTITY_ERRORS = { IDENTITY_NOT_READY, PRINCIPAL_MISMATCH };
