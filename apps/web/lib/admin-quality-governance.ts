// apps/web/lib/admin-quality-governance.ts — 质控与治理规则（H-13）的读入口与 Owner 签发动作
//
// 依据：G0-G5_MACHINE_GATE_CONTRACT_V3.0:105（`approved_machine_checks` / `escalation_rules` 必须由
//      治理责任方签发，执行方不得自行认定）；体验合同 §6.4（机器 Finding 不是人工 Decision）、§6.7。
// 真源：control.quality_rules / control.approved_machine_checks / control.escalation_rules /
//      control.check_runs / source.read_quality_checks（既有读质量检查真源，只读）。
// 边界：机审运行记录只能由机器执行身份写入（管理界面连函数执行权都没有），因此本模块不提供写接口。
import { queryRows } from "@mohen/data-access";
import { ownerEmailConfigured } from "./admin-access-governance";
import { explainDbError } from "./db-error";

export interface QualityRuleRow {
  rule_id: string;
  rule_code: string;
  rule_name: string;
  scope_kind: string;
  scope_ref: string | null;
  severity: string;
  policy_version: string;
  statement: string | null;
  status: string;
  issued_by: string | null;
  issued_at: string | null;
  retired_at: string | null;
  retire_reason: string | null;
  row_version: number;
}

export interface MachineCheckApprovalRow {
  approval_id: string;
  gate_code: string;
  check_code: string;
  scope: unknown;
  basis: string;
  status: string;
  approved_by: string | null;
  approved_at: string | null;
  valid_until: string | null;
  revoked_at: string | null;
  row_version: number;
}

export interface EscalationRuleRow {
  rule_id: string;
  rule_code: string;
  trigger_kind: string;
  threshold_hours: number | null;
  target_queue: string;
  basis: string;
  status: string;
  approved_by: string | null;
  approved_at: string | null;
  retired_at: string | null;
  row_version: number;
}

export interface CheckRunRow {
  check_run_id: string;
  check_code: string;
  object_type: string;
  object_id: string;
  artifact_revision: string | null;
  rule_version: string;
  result: string;
  finding_summary: string | null;
  machine_identity: string;
  human_decision_ref: string | null;
  occurred_at: string | null;
}

export interface ReadQualityCheckRow {
  check_id: string;
  read_run_id: string | null;
  metric: string;
  profile_id: string | null;
  denominator: string | null;
  population_n: number | null;
  sampled_n: number | null;
  error_n: number | null;
  sampling_scheme: string | null;
  actual: string | null;
  result: string | null;
  evidence_ref: string | null;
  created_at: string | null;
}

export interface QualityGovernanceSnapshot {
  rules: QualityRuleRow[];
  approvals: MachineCheckApprovalRow[];
  escalations: EscalationRuleRow[];
  checkRuns: CheckRunRow[];
  readQualityChecks: ReadQualityCheckRow[];
  counts: {
    activeRules: number;
    approvedChecks: number;
    activeEscalations: number;
    checkRuns: number;
    readQualityRows: number;
  };
  /** 读质量检查读不到时的真实原因；能读到时为 null。 */
  readQualityNote: string | null;
  ownerConfigured: boolean;
  readAt: string;
}

export const SEVERITY_LABELS: Record<string, string> = { BLOCK: "阻断", WARN: "警告", INFO: "提示" };
export const SCOPE_KIND_LABELS: Record<string, string> = { GLOBAL: "全局", GATE: "按门", OBJECT_TYPE: "按对象类型" };
export const TRIGGER_LABELS: Record<string, string> = {
  SLA_OVERDUE: "承诺时限逾期",
  MACHINE_CHECK_FAILED: "机器检查失败",
  UNKNOWN_RESULT: "结果未知",
  DEPENDENCY_INVALIDATED: "依赖失效",
  RIGHTS_REVOKED: "权利撤销",
};
export const QUEUE_LABELS: Record<string, string> = {
  agent: "Agent自动处理队列",
  owner: "Owner待决策队列",
  independent: "独立审核/专业Gate等待队列",
  risk: "异常与风险处理队列",
};

export async function getQualityGovernance(token: string): Promise<QualityGovernanceSnapshot> {
  // 规则、机审范围、升级规则、机器检查记录四张表都开了 RLS（运营/审核可读），
  // 因此每条读都先落会话令牌再 cross join；读不到就是读不到，不用演示数据填空。
  const ctx = `with context as materialized (select set_config('mohen.session_token', :'token', true) as t)`;
  // 读质量检查在 source schema：最小权限角色对该 schema 可能没有使用权。
  // 读不到就如实标注，不把它显示成「0 条检查」，也不让整块质控页因此报错。
  let readQualityNote: string | null = null;
  const readQuality = queryRows(
      `select check_id::text as check_id, read_run_id::text as read_run_id, metric, profile_id,
              denominator::text as denominator, population_n, sampled_n, error_n, sampling_scheme,
              actual::text as actual, result, evidence_ref, created_at::text as created_at
         from source.read_quality_checks order by created_at desc limit 60`
    ).catch((e: unknown) => {
      readQualityNote = `读质量检查不可读：${explainDbError(e)}`;
      return [] as unknown as ReadQualityCheckRow[];
    }) as unknown as Promise<ReadQualityCheckRow[]>;

  const [rules, approvals, escalations, checkRuns, readQualityChecks] = await Promise.all([
    queryRows(
      `${ctx}
       select r.rule_id::text as rule_id, r.rule_code, r.rule_name, r.scope_kind, r.scope_ref,
              r.severity, r.policy_version, r.statement, r.status, u.email as issued_by,
              r.issued_at::text as issued_at, r.retired_at::text as retired_at, r.retire_reason,
              r.row_version::int as row_version
         from control.quality_rules r
         cross join context
         left join public.users u on u.user_id = r.issued_by_user_id
        order by r.issued_at desc limit 100`,
      { token }
    ) as unknown as Promise<QualityRuleRow[]>,
    queryRows(
      `${ctx}
       select a.approval_id::text as approval_id, a.gate_code, a.check_code, a.scope, a.basis, a.status,
              u.email as approved_by, a.approved_at::text as approved_at, a.valid_until::text as valid_until,
              a.revoked_at::text as revoked_at, a.row_version::int as row_version
         from control.approved_machine_checks a
         cross join context
         left join public.users u on u.user_id = a.approved_by_user_id
        order by a.approved_at desc limit 100`,
      { token }
    ) as unknown as Promise<MachineCheckApprovalRow[]>,
    queryRows(
      `${ctx}
       select e.rule_id::text as rule_id, e.rule_code, e.trigger_kind, e.threshold_hours, e.target_queue,
              e.basis, e.status, u.email as approved_by, e.approved_at::text as approved_at,
              e.retired_at::text as retired_at, e.row_version::int as row_version
         from control.escalation_rules e
         cross join context
         left join public.users u on u.user_id = e.approved_by_user_id
        order by e.approved_at desc limit 100`,
      { token }
    ) as unknown as Promise<EscalationRuleRow[]>,
    queryRows(
      `${ctx}
       select c.check_run_id::text as check_run_id, c.check_code, c.object_type, c.object_id::text as object_id,
              c.artifact_revision, c.rule_version, c.result, c.finding_summary, c.machine_identity,
              c.human_decision_ref::text as human_decision_ref, c.occurred_at::text as occurred_at
         from control.check_runs c
         cross join context
        order by c.occurred_at desc limit 60`,
      { token }
    ) as unknown as Promise<CheckRunRow[]>,
    readQuality,
  ]);

  // psql 适配器把 SQL NULL 渲染成空串：可空列（阈值、撤销时间、说明）须归一成 null，
  // 否则「不计时」「未撤销」等判定会错。
  const blankToNull = <T extends object>(row: T): T =>
    Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v === "" ? null : v])) as T;
  return {
    rules: rules.map(blankToNull),
    approvals: approvals.map(blankToNull),
    escalations: escalations.map(blankToNull),
    checkRuns: checkRuns.map(blankToNull),
    readQualityChecks: readQualityChecks.map(blankToNull),
    counts: {
      activeRules: rules.filter((r) => r.status === "ACTIVE").length,
      approvedChecks: approvals.filter((r) => r.status === "APPROVED").length,
      activeEscalations: escalations.filter((r) => r.status === "ACTIVE").length,
      checkRuns: checkRuns.length,
      readQualityRows: readQualityChecks.length,
    },
    readQualityNote,
    ownerConfigured: ownerEmailConfigured() !== "",
    readAt: new Date().toISOString(),
  };
}

export interface QualityActionResult {
  ok: boolean;
  reason: string;
}

function toResult(reason: unknown): QualityActionResult {
  const code = String(reason ?? "").trim() || "unavailable";
  return { ok: code === "ok", reason: code };
}

function contextCte(withOwner: boolean): string {
  return withOwner
    ? `with context as materialized (
         select set_config('mohen.session_token', :'token', true) as t,
                set_config('mohen.owner_email', :'ownerEmail', true) as o)`
    : `with context as materialized (select set_config('mohen.session_token', :'token', true) as t)`;
}

export async function issueQualityRule(input: {
  token: string; actor: string; code: string; name: string; scopeKind: string; scopeRef: string | null;
  severity: string; policyVersion: string; statement: string | null; idempotencyKey: string;
}): Promise<QualityActionResult> {
  const rows = await queryRows(
    `${contextCte(true)}
     select control.issue_quality_rule(:'actor'::uuid, :'code', :'name', :'scopeKind', :'scopeRef',
            :'severity', :'policyVersion', :'statement', :'key') as reason from context`,
    {
      token: input.token, ownerEmail: ownerEmailConfigured(), actor: input.actor, code: input.code,
      name: input.name, scopeKind: input.scopeKind, scopeRef: input.scopeRef, severity: input.severity,
      policyVersion: input.policyVersion, statement: input.statement, key: input.idempotencyKey,
    }
  );
  return toResult((rows[0] as { reason?: string })?.reason);
}

export async function retireQualityRule(input: {
  token: string; actor: string; ruleId: string; reason: string; expectedVersion: number; idempotencyKey: string;
}): Promise<QualityActionResult> {
  const rows = await queryRows(
    `${contextCte(true)}
     select control.retire_quality_rule(:'actor'::uuid, :'rule'::uuid, :'reason', :'version'::bigint,
            :'key') as reason from context`,
    {
      token: input.token, ownerEmail: ownerEmailConfigured(), actor: input.actor, rule: input.ruleId,
      reason: input.reason, version: String(input.expectedVersion), key: input.idempotencyKey,
    }
  );
  return toResult((rows[0] as { reason?: string })?.reason);
}

export async function approveMachineCheck(input: {
  token: string; actor: string; gateCode: string; checkCode: string; scope: Record<string, unknown>;
  basis: string; validUntil: string | null; idempotencyKey: string;
}): Promise<QualityActionResult> {
  const rows = await queryRows(
    `${contextCte(true)}
     select control.approve_machine_check(:'actor'::uuid, :'gate', :'check', :'scope'::jsonb, :'basis',
            :'until'::timestamptz, :'key') as reason from context`,
    {
      token: input.token, ownerEmail: ownerEmailConfigured(), actor: input.actor, gate: input.gateCode,
      check: input.checkCode, scope: JSON.stringify(input.scope ?? {}), basis: input.basis,
      until: input.validUntil, key: input.idempotencyKey,
    }
  );
  return toResult((rows[0] as { reason?: string })?.reason);
}

export async function revokeMachineCheck(input: {
  token: string; actor: string; approvalId: string; reason: string; expectedVersion: number; idempotencyKey: string;
}): Promise<QualityActionResult> {
  const rows = await queryRows(
    `${contextCte(true)}
     select control.revoke_machine_check(:'actor'::uuid, :'approval'::uuid, :'reason', :'version'::bigint,
            :'key') as reason from context`,
    {
      token: input.token, ownerEmail: ownerEmailConfigured(), actor: input.actor, approval: input.approvalId,
      reason: input.reason, version: String(input.expectedVersion), key: input.idempotencyKey,
    }
  );
  return toResult((rows[0] as { reason?: string })?.reason);
}

export async function issueEscalationRule(input: {
  token: string; actor: string; code: string; triggerKind: string; thresholdHours: number | null;
  targetQueue: string; basis: string; idempotencyKey: string;
}): Promise<QualityActionResult> {
  const rows = await queryRows(
    `${contextCte(true)}
     select control.issue_escalation_rule(:'actor'::uuid, :'code', :'trigger', :'hours'::int,
            :'queue', :'basis', :'key') as reason from context`,
    {
      token: input.token, ownerEmail: ownerEmailConfigured(), actor: input.actor, code: input.code,
      trigger: input.triggerKind, hours: input.thresholdHours == null ? null : String(input.thresholdHours),
      queue: input.targetQueue, basis: input.basis, key: input.idempotencyKey,
    }
  );
  return toResult((rows[0] as { reason?: string })?.reason);
}

export async function retireEscalationRule(input: {
  token: string; actor: string; ruleId: string; reason: string; expectedVersion: number; idempotencyKey: string;
}): Promise<QualityActionResult> {
  const rows = await queryRows(
    `${contextCte(true)}
     select control.retire_escalation_rule(:'actor'::uuid, :'rule'::uuid, :'reason', :'version'::bigint,
            :'key') as reason from context`,
    {
      token: input.token, ownerEmail: ownerEmailConfigured(), actor: input.actor, rule: input.ruleId,
      reason: input.reason, version: String(input.expectedVersion), key: input.idempotencyKey,
    }
  );
  return toResult((rows[0] as { reason?: string })?.reason);
}
