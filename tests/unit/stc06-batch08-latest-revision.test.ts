import { afterAll, beforeAll, expect, it } from "vitest";
import { getNodePgPool } from "@mohen/data-access";
import { getLatestRevision } from "../../apps/web/lib/publication";
import { readJsonColumn } from "../../apps/web/lib/db-json";

const workId = "00000000-0000-4000-8000-00000000b808";

beforeAll(async () => {
  const pool = getNodePgPool();
  await pool.query("delete from publication.work_revisions where work_id = $1", [workId]);
  await pool.query("delete from publication.works where work_id = $1", [workId]);
  await pool.query("insert into publication.works (work_id, title, creator) values ($1, $2, 'STC-06 Batch-08')", [workId, "latest revision regression"]);
  for (let no = 1; no <= 12; no++) {
    await pool.query(
      "insert into publication.work_revisions (work_id, revision_no, title, content) values ($1, $2, $3, $4::jsonb)",
      [workId, no, `revision-${no}`, JSON.stringify({ content_hash: `hash-${no}` })]
    );
  }
});

afterAll(async () => {
  const pool = getNodePgPool();
  await pool.query("delete from publication.work_revisions where work_id = $1", [workId]);
  await pool.query("delete from publication.works where work_id = $1", [workId]);
});

it("returns the numeric latest revision after the work passes 9 revisions", async () => {
  const rows = await getLatestRevision(workId);
  expect(rows).toHaveLength(1);
  expect(String(rows[0].revision_no)).toBe("12");
  expect(readJsonColumn<{ content_hash?: string }>(rows[0].content, {}).content_hash).toBe("hash-12");
});
