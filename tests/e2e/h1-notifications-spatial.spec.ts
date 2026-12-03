import { expect, test } from '@playwright/test';

test('H1 NotificationCenter list and lifecycle endpoints reject unauthenticated access', async ({ request }) => {
  const list = await request.get('/api/notifications');
  expect(list.status()).toBe(401);

  const markOne = await request.patch('/api/notifications', {
    data: { notification_id: '11111111-1111-4111-8111-111111111111', read: true },
  });
  expect(markOne.status()).toBe(401);

  const markAll = await request.patch('/api/notifications', {
    data: { mark_all_read: true },
  });
  expect(markAll.status()).toBe(401);
});

test('H1 EXP spatial evidence endpoint rejects unauthenticated access', async ({ request }) => {
  const response = await request.get('/api/explore/spatial');
  expect(response.status()).toBe(401);
});
