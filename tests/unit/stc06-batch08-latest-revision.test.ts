import { beforeEach, describe, expect, it, vi } from "vitest";

// 纯单元测试（无数据库、无 DATABASE_URL）：在 CI "Unit tests (no DB)" 门禁下验证
// getLatestRevision 按限定整数列 r.revision_no 排序，避免回退到输出别名 text 字典序。
const queryRows = vi.hoisted(() => vi.fn());
vi.mock("@mohen/data-access", () => ({
  queryRows,
  queryValue: vi.fn(),
  run: vi.fn(),
}));

import { getLatestRevision } from "../../apps/web/lib/publication";
import { readJsonColumn } from "../../apps/web/lib/db-json";

const workId = "00000000-0000-4000-8000-00000000b808";

describe("getLatestRevision numeric ordering (no-DB unit contract)", () => {
  beforeEach(() => {
    queryRows.mockReset();
    queryRows.mockResolvedValue([
      { revision_id: "00000000-0000-4000-8000-00000000b80c", title: "revision-12", content: JSON.stringify({ content_hash: "hash-12" }), revision_no: "12" },
    ]);
  });

  it("orders by qualified table column r.revision_no desc rather than text output alias revision_no", async () => {
    const rows = await getLatestRevision(workId);
    expect(queryRows).toHaveBeenCalledTimes(1);
    const sql = String(queryRows.mock.calls[0][0]);
    expect(sql).toMatch(/order by r\.revision_no desc limit 1/i);
    expect(sql).not.toMatch(/order by revision_no\b/i);
    expect(rows).toHaveLength(1);
    expect(String(rows[0].revision_no)).toBe("12");
    expect(readJsonColumn<{ content_hash?: string }>(rows[0].content, {}).content_hash).toBe("hash-12");
  });
});
