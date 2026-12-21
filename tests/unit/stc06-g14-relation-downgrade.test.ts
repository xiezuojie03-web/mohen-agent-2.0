import { describe, expect, it, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// STC-06 Batch-14 隔离反例：WP-G5-01 关系裸字符串不升格（REV-G5-01-02），
// WP-G5-03/05 HOLD 留证。用真实 retrieveMaterials + 隔离 DB mock，不连生产。

const m = vi.hoisted(() => ({ queryRows: vi.fn() }));
vi.mock("../../packages/data-access/src/index.mjs", async (original) => ({
  ...(await original<Record<string, unknown>>()),
  queryRows: m.queryRows,
}));

import { retrieveMaterials, mapEpistemic } from "../../apps/web/lib/mohen-agent/retrieve";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

const qualification = {
  consumer: "agent" as const,
  purpose: { namespace: "G5", code: "public_explore", version: "1" },
  scope: { requested_action: "access_view" },
};

beforeEach(() => {
  m.queryRows.mockReset();
});

describe("STC-06 Batch-14 WP-G5-01 关系裸字符串不升格（REV-G5-01-02）", () => {
  it("relation 字符串边 epistemic 恒 UNKNOWN，即使父投影 vstatus 被标 SUPPORTED", async () => {
    m.queryRows.mockResolvedValue([{
      id: "p-rel-0", kind: "relation", snippet: "万安桥—互为姐妹桥—普济桥",
      vstatus: "SUPPORTED", conf: "0.700", entity_txt: "万安桥—互为姐妹桥—普济桥",
      match_score: "1", time_hint: "", source_ref: "已发布世界投影（真实产出）",
    }]);
    const result = await retrieveMaterials(["万安桥"], 20, { qualification } as never);
    expect(result.degraded).toBe(false);
    expect(result.materials).toHaveLength(1);
    expect(result.materials[0].kind).toBe("relation");
    expect(result.materials[0].epistemic).toBe("UNKNOWN");
    expect(result.materials[0].epistemic).not.toBe("FACT_EVIDENCED");
  });

  it("SQL relation 分支源头已降为 UNVERIFIED_STRING_EDGE 且 TS 层双重保险", () => {
    const src = source("apps/web/lib/mohen-agent/retrieve.ts");
    expect(src).toContain("'UNVERIFIED_STRING_EDGE'::text");
    expect(src).toContain("classifyRelationEdge");
    expect(src).toContain('edge && !edge.isVerified ? "UNKNOWN"');
  });

  it("非关系类 SUPPORTED 材料仍可按既有映射（不误伤 claim/evidence）", () => {
    expect(mapEpistemic("SUPPORTED")).toBe("FACT_EVIDENCED");
    expect(mapEpistemic("UNVERIFIED_STRING_EDGE")).toBe("UNKNOWN");
  });
});

describe("STC-06 Batch-14 WP-G5-03/05 HOLD 留证", () => {
  it("空间证据 view 未验证几何不渲染（源码契约）", () => {
    const src = source("apps/web/lib/spatial-evidence-view.ts");
    expect(src).toMatch(/geometryRenderable|NOT_IMPLEMENTED|UNKNOWN|NOT_VERIFIED/);
  });

  it("失效纯函数 BLOCKED 不等于 APPLIED（源码契约）", () => {
    const src = source("packages/data-access/src/invalidation.mjs");
    expect(src).toMatch(/BLOCKED|unknown_dependency|suspension/);
    expect(src).not.toMatch(/disposition\s*=\s*['"]APPLIED/);
  });
});
