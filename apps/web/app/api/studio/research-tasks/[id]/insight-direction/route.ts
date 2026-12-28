import { NextResponse } from "next/server";
import { guardRoute } from "../../../../../../lib/guard";
import { getSession } from "../../../../../../lib/session";
import { getTaskStatus } from "../../../../../../lib/studio-research";
import { signDatabaseSessionToken } from "../../../../../../lib/auth";
import {
  readInsightDirectionProjection,
  recordInsightDirectionDecision,
} from "../../../../../../lib/studio-u2-decision";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const privateJson = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "cache-control": "private, no-store" } });

const deniedJson = (denied: NextResponse) => {
  denied.headers.set("cache-control", "private, no-store");
  return denied;
};

function currentCheckpointOf(task: Record<string, unknown>): Record<string, unknown> | null {
  const raw = task.checkpoint;
  let checkpoint: Record<string, unknown> = {};
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) checkpoint = parsed as Record<string, unknown>;
    else return null;
  } catch {
    return null;
  }
  return checkpoint;
}

// API §13 insight_direction（I09）：U2 认识方向决定与进度读回。
// 与 director_plans.selected（导演方案采纳）分开持久化；不生成节拍、不调用 Provider。
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "public.research_tasks", true);
  if (denied) return deniedJson(denied);
  const { id } = await params;
  const session = await getSession();
  if (!session) return privateJson({ ok: false, reason: "login_required" }, 401);
  const task = await getTaskStatus(id, signDatabaseSessionToken(session), session.uid);
  if (!task) return privateJson({ ok: false, reason: "task_not_found" }, 404);
  const checkpoint = currentCheckpointOf(task);
  if (!checkpoint) return privateJson({ ok: false, reason: "task_checkpoint_invalid" }, 409);
  const projection = readInsightDirectionProjection(checkpoint, id);
  return privateJson({ ok: true, ...projection });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "public.research_tasks", true);
  if (denied) return deniedJson(denied);
  const { id } = await params;
  const session = await getSession();
  if (!session) return privateJson({ ok: false, reason: "login_required" }, 401);
  let body: Record<string, unknown>;
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("BAD_BODY");
    body = parsed as Record<string, unknown>;
  } catch {
    return privateJson({ ok: false, reason: "bad_request" }, 400);
  }
  const currentTask = await getTaskStatus(id, signDatabaseSessionToken(session), session.uid);
  if (!currentTask) return privateJson({ ok: false, reason: "task_not_accessible" }, 403);
  const currentCheckpoint = currentCheckpointOf(currentTask);
  if (!currentCheckpoint) return privateJson({ ok: false, reason: "task_checkpoint_invalid" }, 409);
  try {
    const result = await recordInsightDirectionDecision(id, session.uid, body, currentCheckpoint);
    if (result.ok) {
      return privateJson({
        ok: true,
        receipt: result.receipt,
        replayed: result.replayed,
        checkpoint_version: result.checkpoint_version,
      });
    }
    const status = result.reason === "task_not_accessible" ? 403
      : result.reason === "invalid_decision" || result.reason === "idempotency_key_required" ||
        result.reason === "expected_checkpoint_version_required" || result.reason === "snapshot_digest_required" ? 400
      : result.reason === "u1_evidence_accept_required" ? 409
      : 409;
    return privateJson({ ok: false, reason: result.reason }, status);
  } catch {
    return privateJson({ ok: false, reason: "insight_direction_unavailable" }, 503);
  }
}
