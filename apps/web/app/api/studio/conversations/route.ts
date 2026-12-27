import { NextResponse } from "next/server";
import { createConversation, type ConversationMessage } from "../../../../lib/fine-capabilities";
import { getSession } from "../../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-064 合同（K3-C2）：标题 ≤120、消息 ≤200 条、每条 role 白名单且 content ≤10000；
// 保留空标题/空消息的原兼容；非法输入 400，不静默丢弃非法项。
const MAX_TITLE_LENGTH = 120;
const MAX_MESSAGES = 200;
const MAX_MESSAGE_LENGTH = 10000;

const fail = (reason: string, status: number) =>
  NextResponse.json({ ok: false, reason }, { status });

// POST /api/studio/conversations —— 创建新对话（对齐 FA-014-01，真实持久化）
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return fail("login_required", 401);
  let body: { title?: unknown; messages?: unknown };
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return fail("bad_request", 400);
    body = parsed as { title?: unknown; messages?: unknown };
  } catch {
    return fail("bad_request", 400);
  }
  // 标题：缺省/null 保持空串兼容；非字符串或超长直接拒绝，不静默截断。
  const rawTitle = body.title;
  const title = rawTitle === undefined || rawTitle === null ? "" : rawTitle;
  if (typeof title !== "string" || title.length > MAX_TITLE_LENGTH) return fail("invalid_title", 400);
  // 消息：缺省/null 保持空数组兼容；数量、角色与单条长度全部显式校验。
  const rawMessages = body.messages;
  const messagesInput = rawMessages === undefined || rawMessages === null ? [] : rawMessages;
  if (!Array.isArray(messagesInput) || messagesInput.length > MAX_MESSAGES) return fail("invalid_messages", 400);
  const messages: ConversationMessage[] = [];
  for (const item of messagesInput) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return fail("invalid_messages", 400);
    const { role, content } = item as { role?: unknown; content?: unknown };
    if (role !== "user" && role !== "assistant") return fail("invalid_messages", 400);
    if (typeof content !== "string" || content.length > MAX_MESSAGE_LENGTH) return fail("invalid_messages", 400);
    messages.push({ role, content });
  }
  // Owner 只取可信会话主体（session.uid），绝不接受请求体里的 owner 字段。
  try {
    const conversationId = await createConversation(title, messages, session.uid);
    return NextResponse.json({ ok: true, conversation_id: conversationId }, { status: 201 });
  } catch {
    // 数据库写失败不可返回成功。
    return fail("conversation_write_failed", 503);
  }
}
