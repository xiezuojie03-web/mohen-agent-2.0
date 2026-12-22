// STC-06 5.3：D00 执行授权 SQL 的参数渲染回归。
// 曾出现 'user:' || :'actor' 被贪婪正则吞成单个伪占位符，导致 pg 报
// "bind message supplies N+1 parameters, but prepared statement requires N"。
import { describe, expect, it } from "vitest";
import { renderSqlToPg } from "../../packages/data-access/src/index.mjs";

describe("STC-06 D00 authorization SQL parameter rendering", () => {
  it("does not swallow 'user:' || :'actor' as a pseudo placeholder", () => {
    const { sql, params } = renderSqlToPg(
      "select 'user:' || :'actor' as actor, :'actor'::uuid as actor_id, :'reason' as reason",
      { actor: "u-1", reason: "r-1" },
    );
    expect(sql).toBe("select 'user:' || $1 as actor, $2::uuid as actor_id, $3 as reason");
    expect(params).toEqual(["u-1", "u-1", "r-1"]);
    expect((sql.match(/\$\d+/g) ?? []).length).toBe(params.length);
  });

  it("keeps placeholders for identifier-only names in multi-parameter SQL", () => {
    const { sql, params } = renderSqlToPg(
      "insert into t (a, b) select 'requested', 'user:' || :'requestedBy' from p where x=:'project'::uuid",
      { requestedBy: "u-2", project: "p-1" },
    );
    expect(sql).toBe("insert into t (a, b) select 'requested', 'user:' || $1 from p where x=$2::uuid");
    expect(params).toEqual(["u-2", "p-1"]);
  });
});
