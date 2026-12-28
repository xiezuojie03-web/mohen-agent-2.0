// apps/web/lib/studio-submission.ts — Batch-08 受控投稿与交付状态（02-05 / 02-06）
//
// API §13（交付 preflight / POST submissions / 旧 submit 兼容 / GET 状态投影）：
// 1) `POST /api/studio/works/:id/submissions` 是唯一 Owner-scoped 受控投稿入口：
//    精确 revision_id 必填、须携带服务端预检摘要 preflight_digest、用户显式授权与
//    idempotency_key；提交时服务端按同一预检投影重新核验身份/项目/版本/权利/资格，
//    摘要不一致（过期预检）或存在阻断项时拒绝且零写入；成功返回真实 SubmissionSnapshot
//    与回执（不签发第二状态）。
// 2) 旧 `/api/works/:id/submit` 用于 Studio 作品时走同一受控逻辑（同一 Owner/ACTIVE 项目/精确
//    修订、不允许 operator 标签旁路、不允许空体默认为 latest）；未绑定工作室项目的
//    历史 editorial 作品保持原兼容路径不变。
// 3) `GET /api/studio/works/:id/submissions` 仅向作品 Owner 本人投影最新投稿快照与编辑裁决
//    （含退修理由与精确被退修订），供作者在原 Work 上继续补证/新修订/再预检/再投稿（02-06）。
// 本模块不新增数据表、不改变提交/发布真源、不签发或解除任何 Gate。
import { createHash } from "node:crypto";
import { queryRows } from "@mohen/data-access";
import { readJsonColumn } from "./db-json";
import { verifyStudioWorkActor } from "./studio-object-authorization";
import { studioDeliveryPreflight, type StudioDeliveryPreflightResult } from "./studio-delivery-preflight";
import { submitOwnedWork } from "./publication";

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const HEX64 = /^[a-f0-9]{64}$/i;

export const SUBMISSION_REQUEST_KEYS = ["revision_id", "preflight_digest", "idempotency_key", "confirmed"] as const;

/** 提交幂等键 → 冻结快照身份（确定性 UUID，不落新表）。 */
export function snapshotIdForKey(idempotencyKey: string): string {
  const h = createHash("sha256").update(`mohen.stc06.submission:${idempotencyKey.toLowerCase()}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

export type SubmissionRequestParse =
  | { ok: true; revisionId: string; preflightDigest: string; idempotencyKey: string }
  | { ok: false; reason: string };

/** 严格解析受控投稿请求：精确修订、预检摘要、幂等键与用户显式确认缺一不可。 */
export function parseStudioSubmissionRequest(input: Record<string, unknown>): SubmissionRequestParse {
  if (Object.keys(input).some((key) => !(SUBMISSION_REQUEST_KEYS as readonly string[]).includes(key))) {
    return { ok: false, reason: "bad_request" };
  }
  if (typeof input.revision_id !== "string" || !input.revision_id.trim()) return { ok: false, reason: "revision_id_required" };
  const revisionId = input.revision_id.trim().toLowerCase();
  if (!UUID.test(revisionId)) return { ok: false, reason: "invalid_revision_id" };
  if (typeof input.preflight_digest !== "string" || !input.preflight_digest.trim()) {
    return { ok: false, reason: "preflight_digest_required" };
  }
  const preflightDigest = input.preflight_digest.trim().toLowerCase();
  if (!HEX64.test(preflightDigest)) return { ok: false, reason: "invalid_preflight_digest" };
  if (typeof input.idempotency_key !== "string" || !input.idempotency_key.trim()) {
    return { ok: false, reason: "idempotency_key_required" };
  }
  const idempotencyKey = input.idempotency_key.trim().toLowerCase();
  if (!UUID.test(idempotencyKey)) return { ok: false, reason: "invalid_idempotency_key" };
  if (input.confirmed !== true) return { ok: false, reason: "explicit_confirmation_required" };
  return { ok: true, revisionId, preflightDigest, idempotencyKey };
}

export type SubmissionReceipt = {
  snapshot_id: string;
  work_id: string;
  revision_id: string;
  revision_no: number | null;
  created_at: string;
  artifact_revision: string | null;
  knowledge_gate_audit_id: string | null;
  publication_eligible: boolean;
  gaps: unknown[];
  submitted_by: string | null;
};

export type StudioSubmissionResult =
  | {
      ok: true;
      status: 200;
      work_id: string;
      revision_id: string;
      revision_no: number;
      state: "submitted";
      formal: true;
      replayed: boolean;
      preflight_digest: string;
      idempotency_key: string;
      submission: SubmissionReceipt;
    }
  | {
      ok: false;
      status: number;
      reason: string;
      detail?: string;
      blocking?: string[];
      current_preflight_digest?: string;
      latest_revision_no?: number;
    };

type SnapshotRow = {
  snapshot_id?: unknown; work_id?: unknown; revision_id?: unknown; revision_no?: unknown;
  created_at?: unknown; artifact_revision?: unknown; knowledge_gate_audit_id?: unknown;
  publication_eligible?: unknown; gaps?: unknown; submitted_by?: unknown;
};

function textOf(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function truthy(value: unknown): boolean {
  return value === true || value === "t" || value === "true";
}

function gapsOf(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
  }
  return [];
}

function snapshotRowReceipt(row: SnapshotRow | undefined): SubmissionReceipt | null {
  if (!row) return null;
  const snapshotId = textOf(row.snapshot_id);
  if (!snapshotId) return null;
  return {
    snapshot_id: snapshotId,
    work_id: textOf(row.work_id) ?? "",
    revision_id: textOf(row.revision_id) ?? "",
    revision_no: row.revision_no === undefined || row.revision_no === null ? null : Number(row.revision_no),
    created_at: textOf(row.created_at) ?? "",
    artifact_revision: textOf(row.artifact_revision),
    knowledge_gate_audit_id: textOf(row.knowledge_gate_audit_id),
    publication_eligible: truthy(row.publication_eligible),
    gaps: gapsOf(row.gaps),
    submitted_by: textOf(row.submitted_by),
  };
}

const SNAPSHOT_SELECT = `select snapshot_id::text as snapshot_id, work_id::text as work_id, revision_id::text as revision_id,
       revision_no::int as revision_no, created_at::text as created_at,
       artifact_revision, knowledge_gate_audit_id::text as knowledge_gate_audit_id,
       coalesce((payload->'statements'->>'publication_eligible')::boolean, false) as publication_eligible,
       coalesce(payload->'gaps', '[]'::jsonb) as gaps,
       submitted_by
  from studio.submission_snapshots`;

async function readSnapshotByRevision(workId: string, revisionId: string): Promise<SubmissionReceipt | null> {
  const rows = await queryRows(
    `${SNAPSHOT_SELECT} where work_id = :'wid'::uuid and revision_id = :'rid'::uuid limit 1`,
    { wid: workId, rid: revisionId }
  );
  const receipt = snapshotRowReceipt(rows[0] as SnapshotRow | undefined);
  if (!receipt) return null;
  return receipt.work_id === workId && receipt.revision_id === revisionId ? receipt : null;
}

async function readSnapshotById(snapshotId: string): Promise<SubmissionReceipt | null> {
  const rows = await queryRows(
    `${SNAPSHOT_SELECT} where snapshot_id = :'sid'::uuid limit 1`,
    { sid: snapshotId }
  );
  return snapshotRowReceipt(rows[0] as SnapshotRow | undefined);
}

function mapBindingFailure(reason: "forbidden" | "project_binding_required" | "revision_not_bound"): StudioSubmissionResult {
  if (reason === "forbidden") return { ok: false, status: 403, reason };
  return { ok: false, status: 409, reason };
}

function mapPreflightFailure(reason: string): StudioSubmissionResult {
  const status = reason === "forbidden" ? 403
    : reason === "invalid_revision" ? 400
    : reason === "revision_not_found" ? 404
    : reason === "preflight_unavailable" ? 503
    : 409;
  return { ok: false, status, reason };
}

function mapSubmitFailure(reason: string, detail?: string): StudioSubmissionResult {
  const status = reason === "forbidden" ? 403
    : reason === "revision_required" ? 400
    : reason === "submission_unavailable" ? 503
    : 409;
  return { ok: false, status, reason, ...(detail ? { detail } : {}) };
}

/**
 * 受控投稿：身份/项目/精确修订绑定 → 服务端预检重验 → 摘要与阻断核验 → 幂等键解析 →
 * 既有正式资格链与 SubmissionSnapshot。任何拒绝都不写快照、不落事件、不改发布指针。
 */
export async function submitStudioWork(input: {
  workId: string;
  actorUserId: string;
  revisionId: string;
  preflightDigest: string;
  idempotencyKey: string;
}): Promise<StudioSubmissionResult> {
  const revisionId = input.revisionId.trim().toLowerCase();
  const idempotencyKey = input.idempotencyKey.trim().toLowerCase();
  const workId = input.workId.trim().toLowerCase();
  if (!UUID.test(workId)) return { ok: false, status: 400, reason: "invalid_work_id" };
  if (!UUID.test(revisionId)) return { ok: false, status: 400, reason: "invalid_revision_id" };
  if (!HEX64.test(input.preflightDigest.trim())) return { ok: false, status: 400, reason: "invalid_preflight_digest" };
  if (!UUID.test(idempotencyKey)) return { ok: false, status: 400, reason: "invalid_idempotency_key" };
  const preflightDigest = input.preflightDigest.trim().toLowerCase();

  // 1) 逐请求对象级绑定（作品 Owner + 同 Owner ACTIVE 项目 + 精确修订）。
  const binding = await verifyStudioWorkActor(workId, input.actorUserId, revisionId);
  if (!binding.ok) return mapBindingFailure(binding.reason);

  try {
    // 2) 同键已落快照：同修订幂等回放；同键异修订拒绝（不产生第二份快照）。
    const keyedSnapshot = await readSnapshotById(snapshotIdForKey(idempotencyKey));
    if (keyedSnapshot) {
      if (keyedSnapshot.work_id !== workId || keyedSnapshot.revision_id !== revisionId) {
        return { ok: false, status: 409, reason: "idempotency_key_reused" };
      }
      return {
        ok: true,
        status: 200,
        work_id: workId,
        revision_id: revisionId,
        revision_no: keyedSnapshot.revision_no ?? 0,
        state: "submitted",
        formal: true,
        replayed: true,
        preflight_digest: preflightDigest,
        idempotency_key: idempotencyKey,
        submission: keyedSnapshot,
      };
    }

    // 3) 服务端重新预检（与 GET preflight 同一投影）。
    const preflight = await studioDeliveryPreflight({ workId, actorUserId: input.actorUserId, revisionId });
    if (!preflight.ok) return mapPreflightFailure(preflight.reason);
    if (preflight.preflight_digest !== preflightDigest) {
      return {
        ok: false,
        status: 409,
        reason: "preflight_stale",
        current_preflight_digest: preflight.preflight_digest,
        blocking: preflight.blocking,
      };
    }
    if (!preflight.submit_ready) {
      return { ok: false, status: 409, reason: "preflight_not_ready", blocking: preflight.blocking };
    }
    if (!preflight.is_latest) {
      return {
        ok: false, status: 409, reason: "revision_not_latest",
        latest_revision_no: preflight.latest_revision_no,
      };
    }

    // 4) 同一精确修订已有冻结快照（此前以另一幂等键提交）：返回原快照，不创建第二份。
    const existing = await readSnapshotByRevision(workId, revisionId);
    if (existing) {
      return {
        ok: true,
        status: 200,
        work_id: workId,
        revision_id: revisionId,
        revision_no: existing.revision_no ?? preflight.revision_no,
        state: "submitted",
        formal: true,
        replayed: true,
        preflight_digest: preflightDigest,
        idempotency_key: idempotencyKey,
        submission: existing,
      };
    }

    // 5) 既有正式资格链 + ST-08 快照冻结（快照身份由幂等键派生）。
    const submitted = await submitOwnedWork(workId, revisionId, input.actorUserId, {
      snapshotId: snapshotIdForKey(idempotencyKey),
    });
    if (!submitted.ok) return mapSubmitFailure(submitted.reason, submitted.detail);

    const receipt = await readSnapshotByRevision(workId, revisionId);
    if (!receipt) {
      return { ok: false, status: 503, reason: "snapshot_receipt_unavailable" };
    }
    return {
      ok: true,
      status: 200,
      work_id: workId,
      revision_id: receipt.revision_id,
      revision_no: receipt.revision_no ?? preflight.revision_no,
      state: "submitted",
      formal: true,
      replayed: false,
      preflight_digest: preflightDigest,
      idempotency_key: idempotencyKey,
      submission: receipt,
    };
  } catch {
    return { ok: false, status: 503, reason: "submission_unavailable" };
  }
}

/** 旧 `/api/works/:id/submit` 是否指向 Studio 作品：作品带 project_id 且该项目属 studio.projects。 */
export async function isStudioOwnedWork(workId: string): Promise<boolean> {
  if (!UUID.test(workId)) return false;
  const rows = await queryRows(
    `select 1 as ok from publication.works w
       join studio.projects p on p.project_id = w.project_id
      where w.work_id = :'wid'::uuid and w.project_id is not null
      limit 1`,
    { wid: workId }
  );
  return rows.length > 0;
}

export type EditorialDecisionView = {
  decision_id: string;
  decision: "APPROVED" | "CHANGES_REQUESTED" | "REJECTED" | string;
  revision_id: string;
  revision_no: number | null;
  notes: string;
  decision_at: string;
  is_current_revision: boolean;
  rights_gaps: string[];
};

export type WorksubmissionState =
  | {
      ok: true;
      work_id: string;
      project_id: string;
      latest_revision: { revision_id: string; revision_no: number; title: string; status: string } | null;
      latest_submission: SubmissionReceipt | null;
      editorial_decision: EditorialDecisionView | null;
      editorial_decisions: EditorialDecisionView[];
      returned_revision: { revision_id: string; revision_no: number | null; notes: string } | null;
      published_revision_id: string | null;
      note: string;
    }
  | { ok: false; status: number; reason: string };

function rowsOf(value: unknown): Array<Record<string, unknown>> {
  return Array.isArray(value) ? value as Array<Record<string, unknown>> : [];
}

/** 投稿/编辑裁决只读投影（Owner 本人）。只读真源表，不改写状态、不代判资格。 */
export async function readWorkSubmissionState(input: {
  workId: string;
  actorUserId: string;
}): Promise<WorksubmissionState> {
  const workId = input.workId.trim().toLowerCase();
  if (!UUID.test(workId)) return { ok: false, status: 400, reason: "invalid_work_id" };
  const binding = await verifyStudioWorkActor(workId, input.actorUserId);
  if (!binding.ok) {
    return { ok: false, status: binding.reason === "forbidden" ? 403 : 409, reason: binding.reason };
  }
  try {
    const latestRows = await queryRows(
      `select revision_id::text as revision_id, revision_no::int as revision_no, title, status
         from publication.work_revisions where work_id = :'wid'::uuid
        order by revision_no desc limit 1`,
      { wid: workId }
    );
    const latestRow = latestRows[0] as Record<string, unknown> | undefined;
    const latestRevision = latestRow ? {
      revision_id: String(latestRow.revision_id),
      revision_no: Number(latestRow.revision_no),
      title: String(latestRow.title ?? ""),
      status: String(latestRow.status ?? "draft"),
    } : null;

    const snapshotRows = await queryRows(
      `${SNAPSHOT_SELECT} where work_id = :'wid'::uuid order by created_at desc limit 1`,
      { wid: workId }
    );
    const latestSubmission = snapshotRowReceipt(snapshotRows[0] as SnapshotRow | undefined);

    const decisionRows = await queryRows(
      `select d.decision_id::text as decision_id, d.decision, d.revision_id::text as revision_id,
              d.notes, d.created_at::text as created_at, d.rights_gaps,
              coalesce(r.revision_no, sr.revision_no)::int as revision_no
         from publication.editorial_decisions d
         left join publication.work_revisions r on r.revision_id = d.revision_id
         left join studio.work_revisions sr on sr.revision_id = d.revision_id
        where d.work_id = :'wid'::uuid
        order by d.created_at desc limit 5`,
      { wid: workId }
    );
    const decisions: EditorialDecisionView[] = rowsOf(decisionRows).map((row) => ({
      decision_id: String(row.decision_id),
      decision: String(row.decision ?? ""),
      revision_id: String(row.revision_id),
      revision_no: row.revision_no === undefined || row.revision_no === null ? null : Number(row.revision_no),
      notes: typeof row.notes === "string" ? row.notes : "",
      decision_at: typeof row.created_at === "string" ? row.created_at : "",
      is_current_revision: latestRevision !== null && String(row.revision_id) === latestRevision.revision_id,
      rights_gaps: (() => {
        try {
          const raw = readJsonColumn<unknown>(row.rights_gaps, []);
          return Array.isArray(raw)
            ? raw.map((gap) => gap && typeof gap === "object" && "code" in (gap as Record<string, unknown>)
              ? String((gap as { code?: unknown }).code) : String(gap))
            : [];
        } catch { return []; }
      })(),
    }));
    const latestDecision = decisions[0] ?? null;
    const returned = latestDecision && latestDecision.decision === "CHANGES_REQUESTED"
      ? {
          revision_id: latestDecision.revision_id,
          revision_no: latestDecision.revision_no,
          notes: latestDecision.notes,
        }
      : null;

    const pointerRows = await queryRows(
      `select coalesce(studio_revision_id::text, revision_id::text) as revision_id
         from publication.published_pointers where work_id = :'wid'::uuid`,
      { wid: workId }
    );
    const publishedRevisionId = textOf(pointerRows[0]?.revision_id);

    return {
      ok: true,
      work_id: workId,
      project_id: binding.projectId,
      latest_revision: latestRevision,
      latest_submission: latestSubmission,
      editorial_decision: latestDecision,
      editorial_decisions: decisions,
      returned_revision: returned,
      published_revision_id: publishedRevisionId,
      note: "只读投稿与编辑裁决投影：投稿受理不等于审核通过或公开发布；退修后须在同一 Work 保存新修订、重新确认精确版本、重新预检后再投稿，旧修订与旧决定保持不变。",
    };
  } catch {
    return { ok: false, status: 503, reason: "submission_state_unavailable" };
  }
}

export type StudioPreflightForSubmit = Extract<StudioDeliveryPreflightResult, { ok: true }>;
export type { StudioDeliveryPreflightResult };
