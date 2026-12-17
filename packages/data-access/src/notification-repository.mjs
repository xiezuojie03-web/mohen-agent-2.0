import { createAppTransaction } from './app-transaction.mjs';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

async function readUnreadCount(client, actorId) {
  const { rows } = await client.query(
    'select count(*)::int as unread_count from public.notifications where user_ref = $1 and read = false',
    [actorId],
  );
  return Number(rows[0]?.unread_count ?? 0);
}

/**
 * Every operation runs inside the signed-session SET LOCAL ROLE mohen_app_runtime boundary.
 * The explicit user_ref predicate is defense in depth; RLS independently enforces the same
 * principal through control.current_app_user_id().
 */
export function createNotificationRepository(pool) {
  const transaction = createAppTransaction(pool, 'NOTIFICATION_IDENTITY_REQUIRED');

  return {
    async list(sessionToken, options = {}) {
      const requestedLimit = Number.isInteger(options.limit) ? options.limit : DEFAULT_LIMIT;
      const limit = Math.max(1, Math.min(MAX_LIMIT, requestedLimit));
      const cursor = options.cursor ?? null;

      return transaction(sessionToken, async (client, actorId) => {
        const params = [actorId];
        let cursorPredicate = '';
        if (cursor) {
          params.push(cursor.createdAt, cursor.id);
          cursorPredicate = 'and (created_at, id) < ($2::timestamptz, $3::uuid)';
        }
        params.push(limit + 1);

        const sql =
          'select id::text as id, type, title, body, read, created_at::text as created_at ' +
          'from public.notifications where user_ref = $1 ' +
          cursorPredicate +
          ' order by created_at desc, id desc limit $' + params.length;
        const { rows } = await client.query(sql, params);

        const hasMore = rows.length > limit;
        const notifications = rows.slice(0, limit);
        const unreadCount = await readUnreadCount(client, actorId);
        const last = notifications[notifications.length - 1] ?? null;

        return {
          notifications,
          unreadCount,
          nextCursor: hasMore && last
            ? { createdAt: last.created_at, id: last.id }
            : null,
        };
      });
    },

    async markRead(sessionToken, notificationId) {
      return transaction(sessionToken, async (client, actorId) => {
        const { rows } = await client.query(
          'update public.notifications set read = true ' +
          'where id = $1::uuid and user_ref = $2 ' +
          'returning id::text as id, type, title, body, read, created_at::text as created_at',
          [notificationId, actorId],
        );
        return {
          notification: rows[0] ?? null,
          unreadCount: await readUnreadCount(client, actorId),
        };
      });
    },

    async markAllRead(sessionToken) {
      return transaction(sessionToken, async (client, actorId) => {
        const { rows } = await client.query(
          'update public.notifications set read = true ' +
          'where user_ref = $1 and read = false returning id',
          [actorId],
        );
        return { updatedCount: rows.length, unreadCount: 0 };
      });
    },
  };
}
