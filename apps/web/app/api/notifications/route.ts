import { NextResponse } from "next/server";
import { createNotificationRepository, getNodePgPool } from "@mohen/data-access";
import { signDatabaseSessionToken } from "../../../lib/auth";
import { getSession } from "../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = {
  "Cache-Control": "private, no-store, max-age=0",
  Pragma: "no-cache",
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function encodeCursor(cursor: { createdAt: string; id: string } | null) {
  if (!cursor) return null;
  return Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
}

function decodeCursor(value: string | null) {
  if (!value) return null;
  if (value.length > 1024) return undefined;
  try {
    const parsed = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (
      !parsed ||
      typeof parsed.createdAt !== "string" ||
      !Number.isFinite(Date.parse(parsed.createdAt)) ||
      typeof parsed.id !== "string" ||
      !UUID.test(parsed.id)
    ) return undefined;
    return { createdAt: parsed.createdAt, id: parsed.id };
  } catch {
    return undefined;
  }
}

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

async function authenticatedSession() {
  const session = await getSession();
  if (!session) return null;
  return { session, token: signDatabaseSessionToken(session) };
}

function unavailable() {
  return json({ ok: false, reason: "notification_service_unavailable" }, 503);
}

// API-022 GET — only the verified current principal's notifications.
// RLS and the repository's explicit user_ref predicate independently enforce isolation.
export async function GET(req: Request) {
  try {
    const auth = await authenticatedSession();
    if (!auth) return json({ ok: false, reason: "authentication_required" }, 401);

    const url = new URL(req.url);
    const limitParam = url.searchParams.get("limit");
    const limit = limitParam === null ? 50 : Number(limitParam);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return json({ ok: false, reason: "invalid_limit" }, 400);
    }
    const cursorValue = url.searchParams.get("cursor");
    const cursor = decodeCursor(cursorValue);
    if (cursor === undefined) return json({ ok: false, reason: "invalid_cursor" }, 400);

    const repository = createNotificationRepository(getNodePgPool());
    const page = await repository.list(auth.token, { limit, cursor });
    return json({
      ok: true,
      notifications: page.notifications,
      unread_count: page.unreadCount,
      next_cursor: encodeCursor(page.nextCursor),
    });
  } catch {
    return unavailable();
  }
}

// API-022 PATCH — mark one owned notification read, or mark all owned notifications read.
export async function PATCH(req: Request) {
  try {
    const auth = await authenticatedSession();
    if (!auth) return json({ ok: false, reason: "authentication_required" }, 401);

    let body: unknown;
    try { body = await req.json(); } catch { return json({ ok: false, reason: "invalid_json" }, 400); }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({ ok: false, reason: "invalid_request" }, 400);
    }
    const input = body as Record<string, unknown>;
    const repository = createNotificationRepository(getNodePgPool());

    if (input.mark_all_read === true && input.notification_id === undefined) {
      const result = await repository.markAllRead(auth.token);
      return json({ ok: true, updated_count: result.updatedCount, unread_count: result.unreadCount });
    }

    if (
      typeof input.notification_id !== "string" ||
      !UUID.test(input.notification_id) ||
      input.read !== true ||
      input.mark_all_read !== undefined
    ) {
      return json({ ok: false, reason: "invalid_request" }, 400);
    }

    const result = await repository.markRead(auth.token, input.notification_id);
    if (!result.notification) return json({ ok: false, reason: "notification_not_found" }, 404);
    return json({
      ok: true,
      notification: result.notification,
      unread_count: result.unreadCount,
    });
  } catch {
    return unavailable();
  }
}
