// apps/web/lib/studio-delivery-preflight.ts — STD-D02 交付预检服务端投影（只读）
//
// 复用既有投稿资格链（ensureStudioWorkQualification）的前置事实，按层列出
// 精确修订、导演来源、项目绑定、正式生产/Gate 依赖、已核验原件、媒资权利与
// 资格签发的当前状态、缺失证据和恢复动作。投影只读、不签发/解除任何 Gate，
// 也不替代发布资格；未知或未接入层如实标注，不补为已通过。
import { createHash } from "node:crypto";
import { queryRows } from "@mohen/data-access";
import { readJsonColumn } from "./db-json";
import { verifyStudioWorkActor } from "./studio-object-authorization";

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const HEX64 = /^[a-f0-9]{64}$/i;

export const PREFLIGHT_SCHEMA = "mohen.studio-delivery-preflight.v1";

/** 预检归纳的当前依赖身份：提交时按同一投影重新计算摘要，任何依赖/资格/版本变化都会让旧摘要失效。 */
export interface PreflightDependencies {
  director_plan_id: string | null;
  content_hash: string | null;
  production_run_id: string | null;
  g4_gate_audit_id: string | null;
  g4_qualification_digest: string | null;
  g5_gate_audit_id: string | null;
  g5_qualification_digest: string | null;
  verified_original_id: string | null;
}

export type PreflightState = "pass" | "hold" | "missing" | "not_connected" | "unavailable";
export type PreflightResponsibility = "owner" | "project_member" | "independent_gate" | "studio_service" | "operator";
export type PreflightLayer = "scope" | "project" | "director" | "revision" | "production" | "gate" | "original" | "media" | "delivery";

export interface PreflightItem {
  code: string;
  label: string;
  layer: PreflightLayer;
  state: PreflightState;
  detail: string;
  recovery: string;
  responsible: PreflightResponsibility;
}

export type StudioDeliveryPreflightResult =
  | {
      ok: true;
      work_id: string;
      revision_id: string;
      revision_no: number;
      latest_revision_no: number;
      is_latest: boolean;
      explicit_revision: boolean;
      items: PreflightItem[];
      dependencies: PreflightDependencies;
      blocking: string[];
      unverified: string[];
      submit_ready: boolean;
      checked_at: string;
      preflight_digest: string;
      note: string;
    }
  | {
      ok: false;
      reason:
        | "forbidden"
        | "invalid_revision"
        | "project_binding_required"
        | "revision_not_bound"
        | "revision_not_found"
        | "preflight_unavailable";
    };

function textOf(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** 规范化 JSON：键排序，保证同一事实在两次读取中生成同一摘要。 */
export function stableDigestJson(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (Array.isArray(value)) return `[${value.map(stableDigestJson).join(",")}]`;
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return `{${Object.keys(obj).sort().map((key) => `${JSON.stringify(key)}:${stableDigestJson(obj[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

/** 预检依赖摘要：绑定精确 Work/Revision/版本、内容指纹、实际资格/原件引用与逐项状态。 */
export function computePreflightDigest(input: {
  work_id: string;
  revision_id: string;
  revision_no: number;
  latest_revision_no: number;
  dependencies: PreflightDependencies;
  items: Array<{ code: string; state: PreflightState }>;
  blocking: string[];
  unverified: string[];
}): string {
  return createHash("sha256").update(stableDigestJson({
    schema: PREFLIGHT_SCHEMA,
    work_id: input.work_id,
    revision_id: input.revision_id,
    revision_no: input.revision_no,
    latest_revision_no: input.latest_revision_no,
    dependencies: input.dependencies,
    items: input.items.map((item) => ({ code: item.code, state: item.state })),
    blocking: input.blocking,
    unverified: input.unverified,
  })).digest("hex");
}

/**
 * 服务端只读预检投影。revisionId 省略时按该 Work 最新修订投影并在结果中标明
 * 精确 revision_id / revision_no / is_latest，不静默替换调用方已经指定的版本。
 */
export async function studioDeliveryPreflight(input: {
  workId: string;
  actorUserId: string;
  revisionId?: string;
}): Promise<StudioDeliveryPreflightResult> {
  if (input.revisionId !== undefined && !UUID.test(input.revisionId)) {
    return { ok: false, reason: "invalid_revision" };
  }
  const binding = await verifyStudioWorkActor(input.workId, input.actorUserId, input.revisionId);
  if (!binding.ok) return { ok: false, reason: binding.reason };

  try {
    const revisionRows = await queryRows(
      `select r.revision_id::text as revision_id, r.revision_no::int as revision_no, r.title,
              r.content::text as content,
              (select max(x.revision_no) from publication.work_revisions x where x.work_id = r.work_id)::int as latest_revision_no
         from publication.work_revisions r
        where r.work_id = :'wid'::uuid
          and r.revision_id = coalesce(
                :'rid'::uuid,
                (select y.revision_id from publication.work_revisions y
                  where y.work_id = :'wid'::uuid order by y.revision_no desc limit 1)
              )`,
      { wid: binding.workId, rid: input.revisionId ?? null }
    );
    const rev = revisionRows[0] as { revision_id?: unknown; revision_no?: unknown; content?: unknown; latest_revision_no?: unknown } | undefined;
    if (!rev) return { ok: false, reason: "revision_not_found" };
    const revisionId = String(rev.revision_id);
    const revisionNo = Number(rev.revision_no);
    const latestRevisionNo = Number(rev.latest_revision_no ?? revisionNo);
    let content: Record<string, unknown> = {};
    try { content = readJsonColumn<Record<string, unknown>>(rev.content, {}); } catch { content = {}; }

    const items: PreflightItem[] = [];
    const projectId = binding.projectId;

    items.push({
      code: "owner_binding",
      label: "身份与对象绑定",
      layer: "scope",
      state: "pass",
      detail: `已按当前会话核验：作品 ${binding.workId} 属创作者本人，精确修订 ${revisionId}（第 ${revisionNo} 版）属该作品。`,
      recovery: "—",
      responsible: "owner",
    });
    items.push({
      code: "project_binding",
      label: "项目绑定",
      layer: "project",
      state: "pass",
      detail: `作品绑定 ACTIVE 项目 ${projectId}（同一 Owner）。`,
      recovery: "—",
      responsible: "owner",
    });

    const directorSourceRaw = content.director_source;
    const directorSource = directorSourceRaw && typeof directorSourceRaw === "object" && !Array.isArray(directorSourceRaw)
      ? directorSourceRaw as Record<string, unknown> : null;
    const planIdRaw = directorSource?.plan_id;
    const planId = typeof planIdRaw === "string" && UUID.test(planIdRaw) ? planIdRaw.toLowerCase() : null;
    const selected = typeof directorSource?.selected === "string" ? directorSource.selected : "";

    if (!planId) {
      items.push({
        code: "director_source",
        label: "导演来源绑定",
        layer: "director",
        state: "missing",
        detail: "本修订缺少可核验的精确导演方案绑定（director_source.plan_id）；不能借旧版路径跳过正式资格链。",
        recovery: "在「创作」阶段恢复一个已绑定导演方案的修订，或重新采纳方案后保存新修订。",
        responsible: "owner",
      });
    } else {
      const planRows = await queryRows(
        `select project_id::text as project_id from public.director_plans where plan_id = :'pid'::uuid`,
        { pid: planId }
      );
      const plan = planRows[0] as { project_id?: unknown } | undefined;
      const planProjectId = typeof plan?.project_id === "string" ? plan.project_id.toLowerCase() : null;
      if (!plan) {
        items.push({
          code: "director_plan",
          label: "导演方案绑定",
          layer: "director",
          state: "missing",
          detail: `director_source.plan_id=${planId} 在唯一导演方案真源中不存在。`,
          recovery: "重新采纳一个有效导演方案并保存新修订。",
          responsible: "owner",
        });
      } else if (planProjectId !== projectId) {
        items.push({
          code: "plan_project_binding",
          label: "导演方案项目绑定",
          layer: "director",
          state: "hold",
          detail: `导演方案 ${planId} 所属项目与作品项目不一致，不能跨项目拼接来源。`,
          recovery: "恢复一个属于当前项目的已绑定方案修订后再提交。",
          responsible: "owner",
        });
      } else {
        items.push({
          code: "director_source",
          label: "导演来源绑定",
          layer: "director",
          state: "pass",
          detail: `已绑定导演方案 ${planId}（同项目）${selected === "A" || selected === "B" ? `，U2 选择 ${selected}` : "；未记录 A/B 选择（不阻断资格链，请在确认版本前核对）"}`,
          recovery: "—",
          responsible: "owner",
        });
      }
    }

    const contentHash = content.content_hash;
    if (typeof contentHash === "string" && HEX64.test(contentHash)) {
      items.push({
        code: "content_hash",
        label: "内容指纹",
        layer: "revision",
        state: "pass",
        detail: "该修订携带 64 位 SHA-256 内容指纹。",
        recovery: "—",
        responsible: "owner",
      });
    } else {
      items.push({
        code: "content_hash",
        label: "内容指纹",
        layer: "revision",
        state: "hold",
        detail: "该修订缺少合法内容指纹（content_hash），无法进入正式资格封套。",
        recovery: "通过 Studio 保存新修订重新生成内容指纹。",
        responsible: "owner",
      });
    }

    const runRows = await queryRows(
      `select run_id::text as run_id from control.production_runs
        where (scope->>'project_id') = :'pid' order by started_at desc limit 1`,
      { pid: projectId }
    );
    const runId = textOf(runRows[0]?.run_id);
    items.push(runRows.length ? {
      code: "production_run",
      label: "正式生产运行（D00—D05）",
      layer: "production",
      state: "pass",
      detail: "项目存在正式生产 run 记录（依赖链前提）。",
      recovery: "—",
      responsible: "studio_service",
    } : {
      code: "production_run",
      label: "正式生产运行（D00—D05）",
      layer: "production",
      state: "missing",
      detail: "项目尚无正式生产 run 记录。",
      recovery: "前往研究阶段启动并完成正式生产（D00—D05）。",
      responsible: "owner",
    });

    const g4Rows = await queryRows(
      `select gate_audit_id::text as gate_audit_id, qualification_digest, artifact_revision
         from control.gate_audits
        where gate_code = 'G4' and result = 'PASS' and current_valid
          and consumer = 'producer' and decision_origin = 'independent_gate'
          and artifact_revision is not null and qualification_digest is not null
          and allowed_scope->>'project_id' = :'pid'
        order by signed_at desc limit 1`,
      { pid: projectId }
    );
    const g4AuditId = textOf(g4Rows[0]?.gate_audit_id);
    const g4QualificationDigest = textOf(g4Rows[0]?.qualification_digest);
    items.push(g4Rows.length ? {
      code: "g4_dependency",
      label: "独立 G4 依赖",
      layer: "gate",
      state: "pass",
      detail: "存在当前有效的独立 G4 审查签发（producer 消费）。",
      recovery: "—",
      responsible: "independent_gate",
    } : {
      code: "g4_dependency",
      label: "独立 G4 依赖",
      layer: "gate",
      state: "missing",
      detail: "项目缺少当前有效的独立 G4 审查签发。",
      recovery: "完成独立 G4 审查并取得当前有效签发；预检不签发 Gate。",
      responsible: "independent_gate",
    });

    const projectionRows = await queryRows(
      `select gate_audit_id::text as gate_audit_id, qualification_digest, artifact_revision
         from control.gate_audits
        where gate_code = 'G5' and object_type = 'world_projection' and result = 'PASS' and current_valid
          and artifact_revision is not null and qualification_digest is not null
          and consumer = 'producer' and decision_origin = 'independent_gate'
          and allowed_scope->>'project_id' = :'pid'
        order by signed_at desc limit 1`,
      { pid: projectId }
    );
    const g5AuditId = textOf(projectionRows[0]?.gate_audit_id);
    const g5QualificationDigest = textOf(projectionRows[0]?.qualification_digest);
    items.push(projectionRows.length ? {
      code: "qualified_projection",
      label: "合格投影（G5）",
      layer: "gate",
      state: "pass",
      detail: "存在当前有效的合格 world_projection G5 签发。",
      recovery: "—",
      responsible: "independent_gate",
    } : {
      code: "qualified_projection",
      label: "合格投影（G5）",
      layer: "gate",
      state: "missing",
      detail: "项目缺少当前有效的合格投影（G5 world_projection）。",
      recovery: "完成正式生产并取得合格投影的独立 G5 签发；预检不签发 Gate。",
      responsible: "independent_gate",
    });

    const originalRows = await queryRows(
      `select original_id::text as original_id from studio.private_originals
        where project_id = :'pid'::uuid and state = 'STORED_VERIFIED' and rights_declared
        order by verified_at desc nulls last, created_at desc limit 1`,
      { pid: projectId }
    );
    const verifiedOriginalId = textOf(originalRows[0]?.original_id);
    items.push(originalRows.length ? {
      code: "verified_original",
      label: "已核验正式原件",
      layer: "original",
      state: "pass",
      detail: "项目存在已核验存储且已声明权利的正式原件。",
      recovery: "—",
      responsible: "owner",
    } : {
      code: "verified_original",
      label: "已核验正式原件",
      layer: "original",
      state: "missing",
      detail: "项目缺少已核验存储（STORED_VERIFIED）且已声明权利的正式原件。",
      recovery: "在研究阶段补全原件并取得存储核验回执。",
      responsible: "owner",
    });

    const mediaRaw = content.media;
    const mediaCount = Array.isArray(mediaRaw) ? mediaRaw.length : 0;
    if (mediaCount > 0) {
      items.push({
        code: "media_rights",
        label: "媒资权利",
        layer: "media",
        state: "hold",
        detail: `本修订声明 ${mediaCount} 项媒体引用；正式媒资选择入口仍返回 HOLD（media_selection_requires_current_rights_and_revision_binding），逐动作权利与精确修订/节拍绑定尚未具备。`,
        recovery: "补齐权利人许可并按精确修订与节拍完成绑定后重新选择；或移除未授权媒体后保存新修订。",
        responsible: "owner",
      });
    } else {
      items.push({
        code: "media_rights",
        label: "媒资权利",
        layer: "media",
        state: "not_connected",
        detail: "本修订未声明媒体引用；正式媒资选择服务当前返回 HOLD，预检不代判、不把登记候选当作已授权媒体。",
        recovery: "后续加入画面素材前需先具备当前权利与精确修订绑定。",
        responsible: "studio_service",
      });
    }

    items.push({
      code: "gate_signing",
      label: "导演方案与作品修订资格（G5）",
      layer: "gate",
      state: "not_connected",
      detail: "plan/work 修订的 G5 由独立机器评审在受控投稿链内按当前内容签发与复核；预检不签发、不显示为已通过，通过预检不替代发布资格。",
      recovery: "在交付阶段显式授权投稿，由服务端重新核验资格与权利；失败返回原修订并保留。",
      responsible: "independent_gate",
    });

    const blocking = items.filter((item) => item.state === "hold" || item.state === "missing" || item.state === "unavailable").map((item) => item.code);
    const unverified = items.filter((item) => item.state === "not_connected").map((item) => item.code);
    const dependencies: PreflightDependencies = {
      director_plan_id: planId,
      content_hash: typeof contentHash === "string" && HEX64.test(contentHash) ? contentHash.toLowerCase() : null,
      production_run_id: runId,
      g4_gate_audit_id: g4AuditId,
      g4_qualification_digest: g4QualificationDigest,
      g5_gate_audit_id: g5AuditId,
      g5_qualification_digest: g5QualificationDigest,
      verified_original_id: verifiedOriginalId,
    };
    const checkedAt = new Date().toISOString();
    const preflightDigest = computePreflightDigest({
      work_id: binding.workId,
      revision_id: revisionId,
      revision_no: revisionNo,
      latest_revision_no: latestRevisionNo,
      dependencies,
      items,
      blocking,
      unverified,
    });

    return {
      ok: true,
      work_id: binding.workId,
      revision_id: revisionId,
      revision_no: revisionNo,
      latest_revision_no: latestRevisionNo,
      is_latest: revisionNo === latestRevisionNo,
      explicit_revision: input.revisionId !== undefined,
      items,
      dependencies,
      blocking,
      unverified,
      submit_ready: blocking.length === 0,
      checked_at: checkedAt,
      preflight_digest: preflightDigest,
      note: "服务端只读预检投影：逐层列出当前状态、缺失证据、恢复动作与责任边界；提交时仍由服务端重新核验，预检通过不替代发布资格，也不签发或解除任何 Gate。",
    };
  } catch {
    return { ok: false, reason: "preflight_unavailable" };
  }
}
