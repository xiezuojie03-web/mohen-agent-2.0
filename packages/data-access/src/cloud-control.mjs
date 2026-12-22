// Cloud Control 最小写入边界（STC-06 Batch-02 / WP-G7-05 / DLG-007）。
//
// 受控写入从 Web 通用 queryRows/DATABASE_URL 路径移出：
//   - 专用无登录角色 mohen_cloud_control 仅拥有 control.production_runs 的受限列权限与
//     RUNNING 行 RLS 状态转换策略（迁移 20261223120000_stc06_cloud_control_write_boundary）；
//   - claim/hold 在独立事务中以该角色执行固定 SQL；readTerminal 走 READ ONLY 事务；
//   - 不暴露通用 queryRows，调用方不能借本端口执行任意 SQL。
import { getNodePgPool } from "./node-pg-client.mjs";

const CLOUD_CONTROL_ROLE = "mohen_cloud_control";
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const DIGEST = /^[a-f0-9]{64}$/;
const REASON = /^[A-Z0-9_]{1,100}$/;

const CLAIM_SQL = `update control.production_runs
   set metadata=jsonb_set(metadata,'{cloud_dispatch,claimed_at}',to_jsonb(now()::text),true)
 where run_id=$1::uuid and architecture_generation='mohen.six-stage.v1' and status='RUNNING'
   and research_intent=$2 and scope=$3::jsonb
   and metadata->'cloud_dispatch'->>'input_digest'=$4
   and metadata->'cloud_dispatch'->>'claimed_at' is null
 returning run_id::text as run_id`;

const HOLD_SQL = `update control.production_runs set status='HOLD',finished_at=now(),
   current_stage=coalesce(current_stage,'D00'),
   metadata=coalesce(metadata,'{}'::jsonb)||jsonb_build_object('m5_terminal',jsonb_build_object(
     'stage',coalesce(current_stage,'D00'),'disposition','HOLD','reason_code',$2::text))
   ||(case when coalesce($3::text,'')='' then '{}'::jsonb else jsonb_build_object('cloud_dispatch',
     coalesce(metadata->'cloud_dispatch','{}'::jsonb)||jsonb_build_object('executor_diagnostic',$3::text)) end)
 where run_id=$1::uuid and status='RUNNING' returning run_id::text`;

const READ_TERMINAL_SQL = `select run_id::text as run_id, status, current_stage, metadata->'m5_terminal' as terminal
 from control.production_runs where run_id=$1::uuid`;

function invalid() {
  return Error("CLOUD_CONTROL_INPUT_INVALID");
}
function uuidOrThrow(value) {
  if (typeof value !== "string" || !UUID.test(value)) throw invalid();
  return value;
}

export function createCloudControlPort({ pool = null } = {}) {
  const getPool = () => pool ?? getNodePgPool();

  async function scoped(sql, params, { readOnly = false } = {}) {
    const client = await getPool().connect();
    try {
      await client.query(readOnly ? "begin transaction read only" : "begin");
      await client.query(`set local role ${CLOUD_CONTROL_ROLE}`);
      const result = await client.query(sql, params);
      await client.query("commit");
      return result;
    } catch (error) {
      try {
        await client.query("rollback");
      } catch {
        /* ignore rollback failure */
      }
      throw error;
    } finally {
      client.release();
    }
  }

  return {
    /** 单次认领：仅冻结输入完全匹配且尚未认领的 RUNNING 记录可被提交。 */
    async claim(input) {
      if (!input || typeof input !== "object" || Array.isArray(input)) throw invalid();
      if (typeof input.research_intent !== "string" || !input.research_intent.trim() || input.research_intent.length > 2000) throw invalid();
      if (!input.scope || typeof input.scope !== "object" || Array.isArray(input.scope)) throw invalid();
      if (typeof input.digest !== "string" || !DIGEST.test(input.digest)) throw invalid();
      const runId = uuidOrThrow(input.run_id);
      const result = await scoped(CLAIM_SQL, [runId, input.research_intent, JSON.stringify(input.scope), input.digest]);
      return result.rows.length === 1 && result.rows[0].run_id === runId;
    },
    /** 仅允许把仍为 RUNNING 的同一记录落为 HOLD；其它状态不产生写入。 */
    async hold(input) {
      if (!input || typeof input !== "object" || Array.isArray(input)) throw invalid();
      if (typeof input.reason !== "string" || !REASON.test(input.reason)) throw invalid();
      const diagnostic = input.diagnostic ?? "";
      if (typeof diagnostic !== "string" || diagnostic.length > 2000) throw invalid();
      const runId = uuidOrThrow(input.run_id);
      const result = await scoped(HOLD_SQL, [runId, input.reason, diagnostic]);
      return result.rows.length === 1;
    },
    /** 只读事务读取终态；只返回限定字段，不暴露整行 metadata。 */
    async readTerminal(runId) {
      uuidOrThrow(runId);
      const result = await scoped(READ_TERMINAL_SQL, [runId], { readOnly: true });
      if (result.rows.length !== 1) return null;
      const row = result.rows[0];
      let terminal = row.terminal;
      if (typeof terminal === "string") {
        try {
          terminal = JSON.parse(terminal);
        } catch {
          terminal = null;
        }
      }
      return {
        run_id: row.run_id,
        status: row.status,
        stage: row.current_stage ?? "D00",
        reason_code: terminal?.reason_code ?? null,
      };
    },
  };
}

export default createCloudControlPort;
