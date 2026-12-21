import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  deriveSpatialPanelState,
  describeGap,
  describeMissingField,
  describeStatusToken,
} from "../../apps/web/lib/spatial-evidence-view";

// STC-02 X-04：空间证据面板视图模型纯函数测试（无 DB）。
// 只验证诚实呈现映射：几何恒不可渲染、缺字段如实列出、状态令牌人文化。

const SAMPLE_CLAIM = {
  claim: {
    id: "c1",
    claimType: "position",
    geometryClaim: { type: "text" },
    maturity: "candidate",
    epistemicStatus: "NOT_RECORDED",
    geometryStatus: "UNVERIFIED_CLAIM_ONLY",
    geometryRenderable: false,
    spatialRelationStatus: "RELATION_ONLY_NOT_GEOMETRY",
    missingPhysicalFields: ["method_ref", "control_basis"],
  },
  entity: { label: "万安桥", spatialScopeKind: "TEXTUAL_POSITION_ONLY" },
  evidence: [
    {
      evidenceId: "e1",
      supportType: "supports",
      sourceTitle: "某志书",
      spatialApplicabilityStatus: "MISSING",
      sourceVersionStatus: "VERSION_NOT_PINNED",
      rightsStatus: "RAW_RIGHTS_METADATA_NOT_EVALUATED",
      qualificationStatus: "NOT_VERIFIED",
    },
  ],
};

describe("stc02 spatial-evidence-view deriveSpatialPanelState", () => {
  it("X-04 malformed/missing payload is service_unavailable, not fake content", () => {
    for (const bad of [undefined, null, "text", 42, []]) {
      assert.equal(deriveSpatialPanelState(bad).kind, "service_unavailable");
    }
  });

  it("X-04 NO_SPATIAL_CLAIMS payload maps to no_spatial_claims with gaps", () => {
    const state = deriveSpatialPanelState({
      status: "NO_SPATIAL_CLAIMS",
      available: false,
      coverage: { claimCount: 0 },
      gaps: ["NO_HISTORICAL_SPACE_CLAIMS", "POSTGIS_NOT_INSTALLED"],
      claims: [],
    });
    assert.equal(state.kind, "no_spatial_claims");
    if (state.kind !== "no_spatial_claims") return;
    assert.equal(state.gaps.length, 2);
    assert.equal(state.coverage.claimCount, 0);
  });

  it("X-04 available=false with empty claims is no_spatial_claims", () => {
    const state = deriveSpatialPanelState({ status: "CLAIMS_PRESENT_UNVERIFIED", available: false, claims: [] });
    assert.equal(state.kind, "no_spatial_claims");
  });

  it("X-04 claims payload maps to claims_present_unverified and keeps geometryRenderable false", () => {
    const state = deriveSpatialPanelState({
      status: "CLAIMS_PRESENT_UNVERIFIED",
      available: true,
      coverage: { claimCount: 1 },
      gaps: ["GEOMETRY_VALIDATION_AND_RECONSTRUCTION_NOT_IMPLEMENTED"],
      geometryValidationStatus: "NOT_IMPLEMENTED",
      mapProjectionStatus: "NOT_IMPLEMENTED",
      claims: [SAMPLE_CLAIM],
    });
    assert.equal(state.kind, "claims_present_unverified");
    if (state.kind !== "claims_present_unverified") return;
    assert.equal(state.claims.length, 1);
    const view = state.claims[0];
    assert.equal(view.subjectEntityLabel, "万安桥");
    assert.equal(view.geometryRenderable, false);
    assert.equal(view.geometryStatus, "UNVERIFIED_CLAIM_ONLY");
    assert.equal(view.spatialScopeKind, "TEXTUAL_POSITION_ONLY");
    assert.deepEqual(view.missingPhysicalFields, ["method_ref", "control_basis"]);
    assert.equal(view.evidence[0].sourceTitle, "某志书");
    assert.equal(view.evidence[0].spatialApplicabilityStatus, "MISSING");
    assert.equal(state.geometryValidationStatus, "NOT_IMPLEMENTED");
  });

  it("X-04 raw claim without classification envelope still maps with honest fallbacks", () => {
    const state = deriveSpatialPanelState({
      available: true,
      claims: [{ claim: { id: "c2", geometryClaim: null }, entity: {}, evidence: [] }],
    });
    assert.equal(state.kind, "claims_present_unverified");
    if (state.kind !== "claims_present_unverified") return;
    const view = state.claims[0];
    assert.equal(view.epistemicStatus, "NOT_RECORDED");
    assert.equal(view.geometryStatus, "NO_GEOMETRY_CLAIM");
    assert.equal(view.geometryRenderable, false);
    assert.equal(view.spatialScopeKind, "NOT_RECORDED");
  });
});

describe("stc02 spatial-evidence-view labels", () => {
  it("X-04 describeGap humanizes known gap codes and passes through unknown ones", () => {
    assert.equal(describeGap("NO_HISTORICAL_SPACE_CLAIMS"), "当前话题还没有登记的历史空间主张。");
    assert.equal(describeGap("POSTGIS_NOT_INSTALLED"), "空间数据库扩展（PostGIS）未安装，无法进行几何验证。");
    assert.equal(describeGap("CUSTOM_GAP"), "CUSTOM_GAP");
  });

  it("X-04 describeMissingField covers the seven physical fields", () => {
    assert.equal(describeMissingField("method_ref"), "方法引用");
    assert.equal(describeMissingField("rights_and_qualification_refs"), "权利与资质引用");
    assert.equal(describeMissingField("claim_provenance"), "主张出处");
    assert.equal(describeMissingField("other_field"), "other_field");
  });

  it("X-04 describeStatusToken humanizes repository status tokens", () => {
    assert.equal(describeStatusToken("UNVERIFIED_CLAIM_ONLY"), "几何主张未验证");
    assert.equal(describeStatusToken("RAW_RIGHTS_METADATA_NOT_EVALUATED"), "原始权利元数据未评估");
    assert.equal(describeStatusToken("SOMETHING_ELSE"), "SOMETHING_ELSE");
  });
});

// STC-06 Batch-14 WP-G5-01（REV-G5-01 Live主题隔离）：Live 空间读取按入口 topic 请求，编码不注入额外参数。
import { spatialEvidenceUrl } from "../../apps/web/lib/spatial-evidence-view";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const srcOf = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("stc02 spatialEvidenceUrl topic isolation (WP-G5-01)", () => {
  it("passes encoded topic when present; omits topic when absent", () => {
    assert.equal(spatialEvidenceUrl("home-water-city"), "/api/explore/spatial?topic=home-water-city");
    assert.equal(spatialEvidenceUrl(" 金泽 桥 "), `/api/explore/spatial?topic=${encodeURIComponent("金泽 桥")}`);
    assert.equal(spatialEvidenceUrl(null), "/api/explore/spatial");
    assert.equal(spatialEvidenceUrl(undefined), "/api/explore/spatial");
    assert.equal(spatialEvidenceUrl("   "), "/api/explore/spatial");
  });
  it("Explore page passes topicKey and Workbench fetches via spatialEvidenceUrl (source contract)", () => {
    const page = srcOf("apps/web/app/explore/page.tsx");
    const wb = srcOf("apps/web/app/explore/ExploreWorkbench.tsx");
    assert.match(page, /topicKey:\s*topicRef/);
    assert.match(wb, /fetch\(spatialEvidenceUrl\(origin\.topicKey\)/);
    assert.doesNotMatch(wb, /fetch\("\/api\/explore\/spatial"/);
  });
});
