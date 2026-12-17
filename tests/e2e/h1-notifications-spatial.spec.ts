import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { browserRequests } from './mab-browser-request';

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


// H2 isolated integration helpers. These tests use registered application accounts
// and the actual Next.js/API/PG role chain in the disposable PG17 runner only.
function h2IsolatedSql(statement: string): string {
  const socket = process.env.MOHEN_TEST_SOCKET;
  const database = process.env.MOHEN_TEST_DATABASE;
  const psql = process.env.MOHEN_TEST_PSQL;
  if (!socket?.startsWith('/workspace/') ||
      !/^mohen_k3_http_[a-f0-9]+_test$/.test(database ?? '') ||
      psql !== '/usr/bin/psql') throw new Error('H2_ISOLATED_DATABASE_REQUIRED');
  const args = ['-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-h', socket,
    '-p', process.env.MOHEN_TEST_PORT ?? '55432', '-U', 'k3_admin', '-d', database!];
  const marker = execFileSync(psql, args, {
    input: "select current_setting('mohen.test_instance',true)",
    encoding: 'utf8',
  }).trim();
  if (marker !== 'codex-k3-isolated') throw new Error('H2_UNMARKED_DATABASE_REFUSED');
  return execFileSync(psql, args, { input: statement, encoding: 'utf8' }).trim();
}

function seedH2Receipt(userId: string, suffix: string, acceptanceState: 'HOLD' | 'REJECT') {
  const projectId = randomUUID();
  const delegationId = randomUUID();
  const receiptId = randomUUID();
  const seriesId = randomUUID();
  const requestHash = suffix === 'A' ? 'a'.repeat(64) : 'b'.repeat(64);
  const sql =
    "INSERT INTO studio.projects(project_id,owner_user_id,project_title,research_scope) VALUES ('" +
      projectId + "','" + userId + "','H2 notification fixture " + suffix + "','{}'::jsonb);" +
    "INSERT INTO studio.delegations(delegation_id,project_id,root_task_ref,subtask_ref," +
      "delegation_series_id,delegation_revision_no,requester,executor,provider,engine_version," +
      "input_manifest,allowed_actions,transfer_rights_decision,policy_version,expires_at," +
      "budget_limit,currency,request_hash,idempotency_key,output_schema) VALUES ('" +
      delegationId + "','" + projectId + "','h2-root-" + suffix + "','h2-subtask-" + suffix +
      "','" + seriesId + "',1,'" + userId + "','h2-fixture','h2-fixture','h2-fixture-v1'," +
      "'{}'::jsonb,ARRAY['prepare_candidate'],'{\"status\":\"UNVERIFIED\"}'::jsonb," +
      "'h2-fixture-v1',now()+interval '1 hour',0,'USD','" + requestHash +
      "','h2-idempotency-" + suffix + "','h2-fixture-v1');" +
    "INSERT INTO studio.execution_receipts(receipt_id,delegation_id,attempt_no,request_hash," +
      "result_manifest,acceptance_state,actual_provider,actual_engine_version,cost_confidence) " +
      "VALUES ('" + receiptId + "','" + delegationId + "',1,'" + requestHash +
      "','{}'::jsonb,'" + acceptanceState + "','h2-fixture','h2-fixture-v1','UNKNOWN');";
  h2IsolatedSql(sql);
  return { projectId, delegationId, receiptId };
}

test('H2 H-17 real registered users are isolated across receipt events, APIs, lifecycle and GlobalNav switching', async ({ page, browser }) => {
  test.skip(process.env.MOHEN_E2E_ISOLATED !== '1', 'Only the disposable isolated PG17 HTTP runner may execute H2 fixtures.');

  const requestA = await browserRequests(page);
  const emailA = 'h2-user-a-' + randomUUID() + '@example.invalid';
  const passwordA = 'Synthetic-H2-' + randomUUID();
  const registrationA = await requestA.post('/api/auth/register', {
    data: { email: emailA, username: 'H2通知用户A', password: passwordA },
  });
  expect(registrationA.status()).toBe(200);
  const userA = (await registrationA.json()).user;
  expect(userA.user_id).toMatch(/^[a-f0-9-]{36}$/);
  const cookieA = (await page.context().cookies()).find(cookie => cookie.name === 'mohen_role');
  if (!cookieA) throw new Error('H2_USER_A_SESSION_COOKIE_MISSING');

  const contextB = await browser.newContext({
    baseURL: process.env.MOHEN_E2E_BASE_URL ?? 'http://127.0.0.1:3008',
  });
  try {
    const pageB = await contextB.newPage();
    const requestB = await browserRequests(pageB);
    const emailB = 'h2-user-b-' + randomUUID() + '@example.invalid';
    const passwordB = 'Synthetic-H2-' + randomUUID();
    const registrationB = await requestB.post('/api/auth/register', {
      data: { email: emailB, username: 'H2通知用户B', password: passwordB },
    });
    expect(registrationB.status()).toBe(200);
    const userB = (await registrationB.json()).user;
    expect(userB.user_id).toMatch(/^[a-f0-9-]{36}$/);
    const cookieB = (await pageB.context().cookies()).find(cookie => cookie.name === 'mohen_role');
    if (!cookieB) throw new Error('H2_USER_B_SESSION_COOKIE_MISSING');

    // The trigger is exercised by inserting actual execution_receipts rows in the
    // disposable database; recipients come from the active delegation.requester.
    const receiptA = seedH2Receipt(userA.user_id, 'A', 'HOLD');
    const receiptB = seedH2Receipt(userB.user_id, 'B', 'REJECT');
    const notificationA = h2IsolatedSql(
      "SELECT id::text FROM public.notifications WHERE source_ref='" + receiptA.receiptId + "'"
    );
    const notificationB = h2IsolatedSql(
      "SELECT id::text FROM public.notifications WHERE source_ref='" + receiptB.receiptId + "'"
    );
    expect(notificationA).toMatch(/^[a-f0-9-]{36}$/);
    expect(notificationB).toMatch(/^[a-f0-9-]{36}$/);

    // Re-deliver the same immutable receipt event through the actual trigger function.
    // The temporary source table exists only in this isolated psql session.
    const replayCount = h2IsolatedSql(
      "CREATE TEMP TABLE h2_receipt_replay(receipt_id uuid,delegation_id uuid,acceptance_state text);" +
      "CREATE TRIGGER h2_receipt_replay_notify AFTER INSERT ON h2_receipt_replay " +
      "FOR EACH ROW EXECUTE FUNCTION control.notify_execution_receipt_requester();" +
      "INSERT INTO h2_receipt_replay VALUES ('" + receiptA.receiptId + "','" + receiptA.delegationId + "','HOLD');" +
      "INSERT INTO h2_receipt_replay VALUES ('" + receiptA.receiptId + "','" + receiptA.delegationId + "','HOLD');" +
      "SELECT count(*)::text FROM public.notifications WHERE event_key=" +
      "'studio.execution_receipt:" + receiptA.receiptId + "';"
    );
    expect(replayCount).toBe('1');

    const listA = await requestA.get('/api/notifications');
    const listB = await requestB.get('/api/notifications');
    expect(listA.status()).toBe(200);
    expect(listB.status()).toBe(200);
    expect(listA.headers()['cache-control']).toContain('no-store');
    expect(listB.headers()['cache-control']).toContain('no-store');
    const bodyA = await listA.json();
    const bodyB = await listB.json();
    expect(bodyA.notifications).toHaveLength(1);
    expect(bodyB.notifications).toHaveLength(1);
    expect(bodyA.notifications[0]).toMatchObject({
      id: notificationA, body: '执行状态：HOLD', read: false,
    });
    expect(bodyB.notifications[0]).toMatchObject({
      id: notificationB, body: '执行状态：REJECT', read: false,
    });
    expect(bodyA.unread_count).toBe(1);
    expect(bodyB.unread_count).toBe(1);

    const crossA = await page.evaluate(async (id) => {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notification_id: id, read: true }),
      });
      return { status: response.status, body: await response.json() };
    }, notificationB);
    const crossB = await pageB.evaluate(async (id) => {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notification_id: id, read: true }),
      });
      return { status: response.status, body: await response.json() };
    }, notificationA);
    expect(crossA.status).toBe(404);
    expect(crossB.status).toBe(404);
    expect((await requestA.get('/api/notifications')).json()).resolves.toMatchObject({ unread_count: 1 });
    expect((await requestB.get('/api/notifications')).json()).resolves.toMatchObject({ unread_count: 1 });

    // Actual GlobalNav reads and updates the API, then discards A's private cache on
    // a real cookie identity switch to B.
    await page.goto('/studio/desk');
    await page.getByRole('button', { name: /通知/ }).click();
    await expect(page.getByText('执行状态：HOLD', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: '标记已读', exact: true }).click();
    await expect(page.getByText('已读', { exact: true })).toBeVisible();

    await page.context().addCookies([cookieB]);
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect(page.getByRole('button', { name: '用户', exact: true }))
      .toHaveAttribute('title', userB.username);
    await page.getByRole('button', { name: /通知/ }).click();
    await expect(page.getByText('执行状态：REJECT', { exact: true })).toBeVisible();
    await expect(page.getByText('执行状态：HOLD', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: '全部已读', exact: true }).click();
    await expect(page.getByText('已读', { exact: true })).toBeVisible();

    const afterBRead = await requestB.get('/api/notifications');
    expect(afterBRead.status()).toBe(200);
    expect(await afterBRead.json()).toMatchObject({ unread_count: 0 });
    h2IsolatedSql(
      "UPDATE public.users SET status='disabled' WHERE user_id='" + userB.user_id + "'"
    );
    expect((await requestB.get('/api/notifications')).status()).toBe(401);

    // Switching back must restore A's own list, never B's cached result.
    await page.context().addCookies([cookieA]);
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect(page.getByRole('button', { name: '用户', exact: true }))
      .toHaveAttribute('title', userA.username);
    const afterASwitchBack = await requestA.get('/api/notifications');
    expect(afterASwitchBack.status()).toBe(200);
    expect(await afterASwitchBack.json()).toMatchObject({ unread_count: 0 });
  } finally {
    await contextB.close();
  }
});

test('H2 H-18 authenticated EXP service reports empty data and isolated evidence fixtures without inventing geometry', async ({ page }) => {
  test.skip(process.env.MOHEN_E2E_ISOLATED !== '1', 'Only the disposable isolated PG17 HTTP runner may execute H2 fixtures.');
  const request = await browserRequests(page);
  const registration = await request.post('/api/auth/register', {
    data: {
      email: 'h2-spatial-' + randomUUID() + '@example.invalid',
      username: 'H2空间证据验收',
      password: 'Synthetic-H2-' + randomUUID(),
    },
  });
  expect(registration.status()).toBe(200);

  const emptyResponse = await request.get('/api/explore/spatial');
  expect(emptyResponse.status()).toBe(200);
  const emptyBody = await emptyResponse.json();
  expect(emptyBody.spatialEvidence).toMatchObject({
    status: 'NO_SPATIAL_CLAIMS',
    available: false,
    claims: [],
    geometryValidationStatus: 'NOT_IMPLEMENTED',
    mapProjectionStatus: 'NOT_IMPLEMENTED',
  });

  // All rows below are explicitly synthetic and remain inside the disposable PG17 DB.
  const topic = 'H2SpaceFixture' + randomUUID().replaceAll('-', '');
  const entityId = randomUUID();
  const claimId = randomUUID();
  const emptyClaimId = randomUUID();
  const sourceId = randomUUID();
  const sourceVersionId = randomUUID();
  const evidenceA = randomUUID();
  const evidenceB = randomUUID();
  const evidenceC = randomUUID();
  const fixtureSql =
    "INSERT INTO world.entities(entity_id,entity_type,canonical_label,aliases,temporal_scope,spatial_scope,attributes) VALUES ('" +
      entityId + "','place','" + topic + "',ARRAY['H2 fixture alias'],'{\"period\":\"fixture-only\"}'::jsonb," +
      "'{\"textual_position\":\"古城东侧（仅文本定位）\"}'::jsonb,'{}'::jsonb);" +
    "INSERT INTO world.historical_space_claims(historical_space_claim_id,subject_entity_id,claim_type," +
      "geometry_claim,spatial_relation,time_scope,precision,uncertainty,expression_rule) VALUES ('" +
      claimId + "','" + entityId + "','H2_FIXTURE_LOCATION'," +
      "'{\"type\":\"Point\",\"coordinates\":[121,31]}'::jsonb," +
      "'{\"relation\":\"near\",\"target\":\"fixture-only\"}'::jsonb," +
      "'{\"period\":\"fixture-only\"}'::jsonb,'{\"level\":\"unverified\"}'::jsonb," +
      "'{\"note\":\"fixture uncertainty only\"}'::jsonb,'{}'::jsonb),('" +
      emptyClaimId + "','" + entityId + "','H2_FIXTURE_WITHOUT_EVIDENCE',NULL," +
      "'{\"relation\":\"within\",\"target\":\"fixture-only\"}'::jsonb,'{}'::jsonb," +
      "'{\"level\":\"textual\"}'::jsonb,'{\"note\":\"not independently verified\"}'::jsonb,'{}'::jsonb);" +
    "INSERT INTO source.sources(source_id,provider,title,source_type,carrier_type,source_uri_or_catalog_no," +
      "rights,provenance_status,content_availability,original_locator,scope,rights_by_action,rights_evidence) VALUES ('" +
      sourceId + "','h2-isolated-fixture','H2隔离Fixture来源','book','printed_book',NULL,'{}'::jsonb," +
      "'declared','catalog_only','{\"page\":\"1\"}'::jsonb,'{}'::jsonb,'{}'::jsonb,'{}'::jsonb);" +
    "INSERT INTO source.source_versions(source_version_id,source_id,version_label,checksum_sha256,metadata,rights_snapshot) " +
      "VALUES ('" + sourceVersionId + "','" + sourceId + "','fixture-v1','" + 'c'.repeat(64) +
      "','{}'::jsonb,'{}'::jsonb);" +
    "INSERT INTO evidence.material_evidence(evidence_id,source_id,source_version_id,locator,modality,source_voice," +
      "spatial_applicability,uncertainty) VALUES " +
      "('" + evidenceA + "','" + sourceId + "','" + sourceVersionId + "','{\"page\":1}'::jsonb,'text','source_text'," +
      "'{\"scope\":\"fixture textual only\"}'::jsonb,'{\"confidence\":\"unverified\"}'::jsonb)," +
      "('" + evidenceB + "','" + sourceId + "',NULL,'{\"page\":2}'::jsonb,'text','source_text',NULL,'{\"confidence\":\"unknown\"}'::jsonb)," +
      "('" + evidenceC + "','" + sourceId + "','" + sourceVersionId + "','{\"page\":3}'::jsonb,'text','source_text',NULL,'{}'::jsonb);" +
    "INSERT INTO world.historical_space_claim_evidence(claim_id,evidence_id,support_type,note) VALUES " +
      "('" + claimId + "','" + evidenceA + "','supports','isolated fixture only')," +
      "('" + claimId + "','" + evidenceB + "','contradicts','isolated fixture only')," +
      "('" + claimId + "','" + evidenceC + "','contextualizes','isolated fixture only');";
  h2IsolatedSql(fixtureSql);

  const response = await request.get('/api/explore/spatial', { params: { topic } });
  expect(response.status()).toBe(200);
  const payload = (await response.json()).spatialEvidence;
  expect(payload.status).toBe('CLAIMS_PRESENT_UNVERIFIED');
  expect(payload.coverage).toMatchObject({
    claimCount: 2,
    evidenceLinkCount: 3,
    geometryClaimCount: 1,
    spatiallyApplicableEvidenceCount: 1,
    textualSpatialEntityCount: 1,
    postgisInstalled: false,
  });

  const claim = payload.claims.find((item: any) => item.claim.id === claimId);
  const claimWithoutEvidence = payload.claims.find((item: any) => item.claim.id === emptyClaimId);
  expect(claim).toBeTruthy();
  expect(claimWithoutEvidence.evidence).toEqual([]);
  expect(claim.claim.geometryStatus).toBe('UNVERIFIED_CLAIM_ONLY');
  expect(claim.claim.geometryRenderable).toBe(false);
  expect(claim.claim.spatialRelationStatus).toBe('RELATION_ONLY_NOT_GEOMETRY');
  expect(claim.claim.missingPhysicalFields).toContain('spatial_reference');
  expect(claim.claim.precision).toMatchObject({ level: 'unverified' });
  expect(claim.claim.timeScope).toMatchObject({ period: 'fixture-only' });
  expect(claim.entity.spatialScopeKind).toBe('TEXTUAL_POSITION_ONLY');
  expect(claim.entity.textualSpatialScope.textual_position).toBe('古城东侧（仅文本定位）');
  expect(Array.isArray(claim.entity.textualSpatialScope.textual_position)).toBe(false);
  expect(claim.evidence.map((item: any) => item.supportType).sort())
    .toEqual(['contextualizes', 'contradicts', 'supports']);

  const pinned = claim.evidence.find((item: any) => item.evidenceId === evidenceA);
  const unpinned = claim.evidence.find((item: any) => item.evidenceId === evidenceB);
  expect(pinned).toMatchObject({
    sourceVersionStatus: 'VERSION_PINNED',
    sourceVersionLabel: 'fixture-v1',
    sourceUriOrCatalogNo: null,
    spatialApplicabilityStatus: 'RECORDED_NOT_VALIDATED',
    rightsStatus: 'RAW_RIGHTS_METADATA_NOT_EVALUATED',
    qualificationStatus: 'NOT_VERIFIED',
  });
  expect(unpinned).toMatchObject({
    sourceVersionStatus: 'VERSION_NOT_PINNED',
    spatialApplicabilityStatus: 'MISSING',
    rightsStatus: 'RAW_RIGHTS_METADATA_NOT_EVALUATED',
    qualificationStatus: 'NOT_VERIFIED',
  });
  expect(payload.geometryValidationStatus).toBe('NOT_IMPLEMENTED');
  expect(payload.mapProjectionStatus).toBe('NOT_IMPLEMENTED');
  expect(payload.gaps).toContain('GEOMETRY_VALIDATION_AND_RECONSTRUCTION_NOT_IMPLEMENTED');

  // Topic-scoped coverage must not leak unrelated claims/evidence from another topic.
  const noMatch = await request.get('/api/explore/spatial', {
    params: { topic: 'H2NoMatch' + randomUUID().replaceAll('-', '') },
  });
  expect(noMatch.status()).toBe(200);
  expect((await noMatch.json()).spatialEvidence.coverage).toMatchObject({
    claimCount: 0,
    evidenceLinkCount: 0,
    geometryClaimCount: 0,
    spatiallyApplicableEvidenceCount: 0,
    textualSpatialEntityCount: 0,
  });

  // Prove the actual app runtime cannot read the association table directly, while
  // the authenticated HTTP request above successfully used the controlled service.
  const directReadProbe = h2IsolatedSql(
    "BEGIN; SET LOCAL ROLE mohen_app_runtime; " +
    "DO $h2$ DECLARE denied boolean := false; BEGIN " +
    "BEGIN PERFORM 1 FROM world.historical_space_claim_evidence; " +
    "EXCEPTION WHEN insufficient_privilege THEN denied := true; END; " +
    "IF NOT denied THEN RAISE EXCEPTION 'H2_SPATIAL_DIRECT_READ_WAS_NOT_DENIED'; END IF; " +
    "END $h2$; " +
    "SELECT has_function_privilege(current_user,'world.read_historical_space_evidence(text)','EXECUTE')::text; " +
    "ROLLBACK;"
  );
  expect(directReadProbe).toBe('true');
});
