// apps/web/lib/studio-object-authorization.ts — Studio 对象级授权绑定（STC-06 Batch-01）
//
// WP-G1-01 / WP-G1-04（B3 S-02、S-03、S-04；SEC §12/§14）：
// 每个请求都要逐层绑定「可信主体 → 对象 → 项目 → 修订/任务」。
// 完整 Membership 合同未激活前继续使用已验证的最小 Owner 路径：
// 对象 Owner 本人 + 同 Owner 且 ACTIVE 的 studio.projects；不新建 Membership Schema，
// 不修改全局 guard/session，也不以旧 roles[] 的 operator 标签放行跨 Owner 访问。
// 任何绑定缺失/错项目/停用项目/错修订都失败关闭，不产生写入。
import { queryRows } from "@mohen/data-access";

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

export function canonicalActorId(actor: unknown): string | null {
  if (typeof actor !== "string") return null;
  const trimmed = actor.trim();
  return UUID.test(trimmed) ? trimmed.toLowerCase() : null;
}

export type WorkActorBinding =
  | { ok: true; workId: string; ownerUserId: string; projectId: string }
  | { ok: false; reason: "forbidden" | "project_binding_required" | "revision_not_bound" };

/**
 * 作品写入/投稿的逐请求绑定：
 * - 作品存在且 owner_user_id = 可信 Session 主体；
 * - 作品带 project_id（遗留 NULL 行保持 HOLD，不推断、不回填）；
 * - 该项目属同一 Owner 且 lifecycle_status = ACTIVE（禁用/归档视为撤权，立即拒绝）；
 * - 若给出精确修订，修订必须属于该作品（错作品/不存在修订拒绝）。
 */
export async function verifyStudioWorkActor(
  workId: string,
  actorUserId: string,
  revisionId?: string
): Promise<WorkActorBinding> {
  const actor = canonicalActorId(actorUserId);
  const wid = canonicalActorId(workId);
  if (!actor || !wid) return { ok: false, reason: "forbidden" };
  const rows = await queryRows(
    `select w.owner_user_id::text as owner_user_id,
            w.project_id::text as project_id,
            exists (
              select 1 from studio.projects p
               where p.project_id = w.project_id
                 and p.owner_user_id = w.owner_user_id
                 and p.lifecycle_status = 'ACTIVE'
            ) as project_active
       from publication.works w
      where w.work_id = :'work'::uuid`,
    { work: wid }
  );
  if (rows.length !== 1) return { ok: false, reason: "forbidden" };
  const row = rows[0] as { owner_user_id?: unknown; project_id?: unknown; project_active?: unknown };
  if (canonicalActorId(row.owner_user_id) !== actor) return { ok: false, reason: "forbidden" };
  const projectId = canonicalActorId(row.project_id);
  if (!projectId) return { ok: false, reason: "project_binding_required" };
  const active = row.project_active === true || row.project_active === "true" || row.project_active === "t";
  if (!active) return { ok: false, reason: "forbidden" };
  if (revisionId !== undefined) {
    const rid = canonicalActorId(revisionId);
    if (!rid) return { ok: false, reason: "revision_not_bound" };
    const revisions = await queryRows(
      `select revision_id::text as revision_id
         from publication.work_revisions
        where revision_id = :'rev'::uuid and work_id = :'work'::uuid`,
      { rev: rid, work: wid }
    );
    if (revisions.length !== 1) return { ok: false, reason: "revision_not_bound" };
  }
  return { ok: true, workId: wid, ownerUserId: actor, projectId };
}

/**
 * 研究任务的对象级绑定谓词（Task → Project → 主体）。
 * 供 status/events/resume/pause/stop 的带范围查询共用；项目缺失/停用/异主都拒绝。
 */
export function ownedResearchTaskPredicate(): string {
  return `exists (
    select 1 from studio.projects p
     where p.project_id::text = t.checkpoint->'studio'->>'project_id'
       and p.owner_user_id = t.owner_user_id
       and p.lifecycle_status = 'ACTIVE'
  )`;
}
