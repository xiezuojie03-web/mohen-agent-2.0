import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  classifyRelationEdge,
  classifyRelationEdges,
  parseRelationEdge,
  REQUIRED_EDGE_EVIDENCE_FIELDS,
} from "../../apps/web/lib/relation-edge-evidence";

// STC-02 X-01：逐边证据规则（纯函数）。字符串关系边缺逐边证据字段，
// 一律 UNVERIFIED_STRING_EDGE，不得作为已验证历史关系展示。

describe("stc02 relation-edge-evidence parseRelationEdge", () => {
  it("X-01 parses a—pred—b and preserves long right endpoints", () => {
    assert.deepEqual(parseRelationEdge("万安桥—互为姐妹桥—普济桥"), {
      a: "万安桥",
      pred: "互为姐妹桥",
      b: "普济桥",
    });
    assert.deepEqual(parseRelationEdge("甲—谓词—乙—丙"), {
      a: "甲",
      pred: "谓词",
      b: "乙—丙",
    });
  });

  it("X-01 rejects malformed edges", () => {
    for (const bad of ["", "只有一端", "甲—缺右端", "甲——乙", "—谓词—乙"]) {
      assert.equal(parseRelationEdge(bad), null);
    }
    assert.equal(parseRelationEdge("not a string" as unknown as string), null);
  });
});

describe("stc02 relation-edge-evidence classifyRelationEdge", () => {
  it("X-01 every string edge is UNVERIFIED_STRING_EDGE with all evidence fields missing", () => {
    const view = classifyRelationEdge("万安桥—互为姐妹桥—普济桥");
    assert.ok(view);
    assert.equal(view.verificationStatus, "UNVERIFIED_STRING_EDGE");
    assert.equal(view.isVerified, false);
    assert.deepEqual(view.missingFields, REQUIRED_EDGE_EVIDENCE_FIELDS);
    assert.deepEqual(REQUIRED_EDGE_EVIDENCE_FIELDS, [
      "source_id",
      "evidence_id",
      "endpoint_typed_refs",
      "endpoint_revisions",
      "relation_type",
      "provenance_ownership",
      "epistemic_conflict_status",
      "rights_qualification_snapshot",
    ]);
  });

  it("X-01 malformed edges are dropped, never silently displayed as verified", () => {
    const views = classifyRelationEdges(["有效—关系—边", "畸形边", "", "缺—谓词"]);
    assert.equal(views.length, 1);
    assert.equal(views[0].isVerified, false);
  });

  it("X-01 empty input yields no edges", () => {
    assert.deepEqual(classifyRelationEdges([]), []);
  });
});
