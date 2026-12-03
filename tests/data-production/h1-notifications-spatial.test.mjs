import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { createNotificationRepository } from '../../packages/data-access/src/notification-repository.mjs';
import {
  classifyHistoricalSpaceEvidence,
  createHistoricalSpaceEvidenceRepository,
  summarizeHistoricalSpaceEvidence,
} from '../../packages/data-access/src/historical-space-evidence-repository.mjs';

const migration = fs.readFileSync(
  new URL('../../supabase/migrations/20261203172500_h1_notifications_spatial_evidence.sql', import.meta.url),
  'utf8',
);

function fakePool(handler, actorId = '11111111-1111-4111-8111-111111111111') {
  const calls = [];
  const client = {
    async query(sql, params = []) {
      calls.push({ sql, params });
      if (sql === 'select control.current_app_user_id()::text as user_id') {
        return { rows: [{ user_id: actorId }] };
      }
      return handler(sql, params);
    },
    release() {},
  };
  return { pool: { connect: async () => client }, calls };
}

test('NotificationCenter list uses signed app transaction and explicit Principal predicate', async () => {
  const { pool, calls } = fakePool((sql) => {
    if (/count\(\*\).*unread_count/is.test(sql)) return { rows: [{ unread_count: 2 }] };
    if (/from public\.notifications/is.test(sql)) {
      return { rows: [{
        id: '22222222-2222-4222-8222-222222222222',
        type: 'task',
        title: '执行结果已返回',
        body: '执行状态：HOLD',
        read: false,
        created_at: '2026-12-03 09:00:00+00',
      }] };
    }
    return { rows: [] };
  });
  const repository = createNotificationRepository(pool);
  const page = await repository.list('signed-session-attestation', { limit: 20 });

  assert.equal(page.notifications.length, 1);
  assert.equal(page.unreadCount, 2);
  assert.ok(calls.some((call) => call.sql === 'set local role mohen_app_runtime'));
  const readQuery = calls.find((call) => /from public\.notifications/i.test(call.sql));
  assert.match(readQuery.sql, /where user_ref = \$1/i);
  assert.equal(readQuery.params[0], '11111111-1111-4111-8111-111111111111');
});

test('NotificationCenter mark-read is owner-scoped and idempotent', async () => {
  const { pool, calls } = fakePool((sql) => {
    if (/update public\.notifications/i.test(sql)) {
      return { rows: [{
        id: '22222222-2222-4222-8222-222222222222',
        type: 'task',
        title: '执行结果已返回',
        body: '执行状态：HOLD',
        read: true,
        created_at: '2026-12-03 09:00:00+00',
      }] };
    }
    if (/count\(\*\).*unread_count/is.test(sql)) return { rows: [{ unread_count: 0 }] };
    return { rows: [] };
  });
  const repository = createNotificationRepository(pool);
  const result = await repository.markRead(
    'signed-session-attestation',
    '22222222-2222-4222-8222-222222222222',
  );
  const update = calls.find((call) => /update public\.notifications/i.test(call.sql));

  assert.equal(result.notification.read, true);
  assert.match(update.sql, /where id = \$1::uuid\s+and user_ref = \$2/i);
  assert.equal(update.params[1], '11111111-1111-4111-8111-111111111111');
});

test('H-18 classification never treats textual scope or an unverified geometry claim as renderable', () => {
  const item = classifyHistoricalSpaceEvidence({
    claim: { geometryClaim: { coordinates: [121.0, 31.0] }, spatialRelation: { relation: 'near' } },
    entity: { textualSpatialScope: { textual_position: '古城东侧' } },
    evidence: [{
      evidenceId: '33333333-3333-4333-8333-333333333333',
      sourceVersionId: null,
      spatialApplicability: null,
    }],
  });

  assert.equal(item.claim.geometryStatus, 'UNVERIFIED_CLAIM_ONLY');
  assert.equal(item.claim.geometryRenderable, false);
  assert.equal(item.claim.spatialRelationStatus, 'RELATION_ONLY_NOT_GEOMETRY');
  assert.equal(item.entity.spatialScopeKind, 'TEXTUAL_POSITION_ONLY');
  assert.equal(item.evidence[0].sourceVersionStatus, 'VERSION_NOT_PINNED');
  assert.equal(item.evidence[0].qualificationStatus, 'NOT_VERIFIED');
});

test('H-18 service executes through verified app runtime and reports empty real coverage honestly', async () => {
  const payload = {
    coverage: {
      claimCount: 0,
      evidenceLinkCount: 0,
      geometryClaimCount: 0,
      spatiallyApplicableEvidenceCount: 0,
      textualSpatialEntityCount: 98,
      postgisInstalled: false,
    },
    claims: [],
  };
  const { pool, calls } = fakePool((sql) => {
    if (/world\.read_historical_space_evidence/i.test(sql)) return { rows: [{ payload }] };
    return { rows: [] };
  });
  const repository = createHistoricalSpaceEvidenceRepository(pool);
  const result = await repository.list('signed-session-attestation', 'Jinze');

  assert.equal(result.status, 'NO_SPATIAL_CLAIMS');
  assert.equal(result.available, false);
  assert.ok(result.gaps.includes('NO_HISTORICAL_SPACE_CLAIMS'));
  assert.ok(calls.some((call) => call.sql === 'set local role mohen_app_runtime'));
  assert.deepEqual(calls.find((call) => /world\.read_historical_space_evidence/i.test(call.sql)).params, ['Jinze']);
});

test('H-18 summary exposes missing real evidence without synthesizing records', () => {
  const result = summarizeHistoricalSpaceEvidence({
    coverage: { claimCount: 0, spatiallyApplicableEvidenceCount: 0, postgisInstalled: false },
    claims: [],
  });
  assert.deepEqual(result.claims, []);
  assert.equal(result.available, false);
  assert.ok(result.gaps.includes('NO_SPATIALLY_APPLICABLE_EVIDENCE'));
  assert.equal(result.mapProjectionStatus, 'NOT_IMPLEMENTED');
});

test('migration isolates notifications and creates a traceable receipt event without backfill', () => {
  assert.match(migration, /ALTER COLUMN user_ref DROP DEFAULT/i);
  assert.match(migration, /FORCE ROW LEVEL SECURITY/i);
  assert.match(migration, /TO mohen_app_runtime\s+USING \(user_ref = control\.current_app_user_id\(\)::text\)/i);
  assert.match(migration, /REVOKE ALL PRIVILEGES ON TABLE public\.notifications\s+FROM PUBLIC, anon, authenticated, service_role/i);
  assert.match(migration, /AFTER INSERT ON studio\.execution_receipts/i);
  assert.match(migration, /d\.requester/i);
  assert.match(migration, /u\.status = 'active'/i);
  assert.match(migration, /ON CONFLICT \(event_key\)/i);
  assert.doesNotMatch(migration, /UPDATE\s+public\.notifications\s+SET\s+user_ref/i);
});

test('migration links claims to real evidence but does not invent PostGIS or geometry data', () => {
  assert.match(migration, /REFERENCES world\.historical_space_claims/i);
  assert.match(migration, /REFERENCES evidence\.material_evidence/i);
  assert.match(migration, /LEFT JOIN source\.sources/i);
  assert.match(migration, /LEFT JOIN source\.source_versions/i);
  assert.match(migration, /spatialApplicabilityStatus/i);
  assert.match(migration, /'geometryRenderable', false/i);
  assert.doesNotMatch(migration, /CREATE EXTENSION[^;]*postgis/i);
  assert.doesNotMatch(migration, /INSERT INTO world\.historical_space_claims/i);
});


test('NotificationCenter HTTP surface binds a verified session and exposes no client-selected owner', () => {
  const route = fs.readFileSync(
    new URL('../../apps/web/app/api/notifications/route.ts', import.meta.url),
    'utf8',
  );
  assert.match(route, /getSession\(\)/);
  assert.match(route, /signDatabaseSessionToken\(session\)/);
  assert.match(route, /createNotificationRepository/);
  assert.match(route, /export async function PATCH/);
  assert.match(route, /mark_all_read/);
  assert.doesNotMatch(route, /input\.user_ref|input\.owner_user_id|input\.principal_id/);
});

test('EXP spatial route calls the app-runtime evidence repository and keeps the legacy summary separate', () => {
  const route = fs.readFileSync(
    new URL('../../apps/web/app/api/explore/spatial/route.ts', import.meta.url),
    'utf8',
  );
  assert.match(route, /createHistoricalSpaceEvidenceRepository/);
  assert.match(route, /signDatabaseSessionToken\(session\)/);
  assert.match(route, /spatialEvidence/);
});
