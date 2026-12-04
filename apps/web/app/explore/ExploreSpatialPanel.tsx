"use client";

import type { ProductionVisual } from "../../lib/read-model-bridge";
import {
  describeGap,
  describeMissingField,
  describeStatusToken,
  type SpatialPanelState,
} from "../../lib/spatial-evidence-view";

// X-04：空间观察面板。只呈现 API-018 的真实空间证据状态，
// 不生成地图几何；summary.visuals 仅作为「今貌影像」保留并如实标注。
export default function ExploreSpatialPanel({
  state,
  visuals,
  onRetry,
}: {
  state: SpatialPanelState;
  visuals: ProductionVisual[];
  onRetry: () => void;
}) {
  return (
    <>
      <h3>空间观察</h3>

      {state.kind === "loading" && (
        <p className="explore__spatial-note" role="status">正在读取空间证据…</p>
      )}

      {state.kind === "login_required" && (
        <p className="explore__spatial-note" role="status">
          请先登录后再查看空间证据。
        </p>
      )}

      {state.kind === "service_unavailable" && (
        <div className="explore__spatial-note" role="status">
          <p>空间证据服务暂不可用；可以继续观察人物、关系与时间，不生成地图。</p>
          <button type="button" className="explore__spatial-retry" onClick={onRetry}>重试</button>
        </div>
      )}

      {state.kind === "no_spatial_claims" && (
        <div className="explore__spatial-empty">
          <p className="explore__spatial-note">
            当前知识库还没有登记的历史空间主张，因此这里不生成任何地图。
          </p>
          <ul className="explore__spatial-gaps">
            {state.gaps.map((gap) => (
              <li key={gap}>{describeGap(gap)}</li>
            ))}
          </ul>
          <VisualGrid visuals={visuals} />
        </div>
      )}

      {state.kind === "claims_present_unverified" && (
        <div className="explore__spatial-claims">
          <p className="explore__spatial-note explore__spatial-note--strong" role="status">
            存在历史空间主张，但均未经过几何验证：
            几何验证（{describeStatusToken(state.geometryValidationStatus)}）与地图投影（
            {describeStatusToken(state.mapProjectionStatus)}）未实现，本面板只呈现主张与证据状态，不渲染地图。
          </p>
          <div className="explore__spatial-claim-list">
            {state.claims.map((claim) => (
              <article className="explore__spatial-claim" key={claim.id || claim.subjectEntityLabel}>
                <header className="explore__spatial-claim-head">
                  <span className="explore__spatial-claim-entity">
                    {claim.subjectEntityLabel || "未命名对象"}
                  </span>
                  <span className="explore__spatial-claim-type">
                    {claim.claimType || "未记录主张类型"}
                  </span>
                </header>
                <dl className="explore__spatial-claim-facts">
                  <div><dt>几何状态</dt><dd>{describeStatusToken(claim.geometryStatus)}</dd></div>
                  <div><dt>空间关系</dt><dd>{describeStatusToken(claim.spatialRelationStatus)}</dd></div>
                  <div><dt>位置记录</dt><dd>{describeStatusToken(claim.spatialScopeKind)}</dd></div>
                  <div><dt>认识论状态</dt><dd>{describeStatusToken(claim.epistemicStatus)}</dd></div>
                  <div><dt>成熟度</dt><dd>{describeStatusToken(claim.maturity)}</dd></div>
                </dl>
                {claim.missingPhysicalFields.length > 0 && (
                  <p className="explore__spatial-claim-fields">
                    缺失的物理与依据字段：
                    {claim.missingPhysicalFields.map((field) => (
                      <span className="explore__spatial-field-chip" key={field}>
                        {describeMissingField(field)}
                      </span>
                    ))}
                  </p>
                )}
                {claim.evidence.length > 0 && (
                  <ul className="explore__spatial-evidence">
                    {claim.evidence.map((item) => (
                      <li key={item.evidenceId || item.sourceTitle}>
                        <span className="explore__spatial-evidence-title">
                          {item.sourceTitle || "未命名来源"}
                        </span>
                        <span className="explore__spatial-evidence-meta">
                          佐证方式 {describeStatusToken(item.supportType || "NOT_RECORDED")} ·
                          版本 {describeStatusToken(item.sourceVersionStatus)} ·
                          空间适用性 {describeStatusToken(item.spatialApplicabilityStatus)} ·
                          权利 {describeStatusToken(item.rightsStatus)} ·
                          资质 {describeStatusToken(item.qualificationStatus)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
          {state.gaps.length > 0 && (
            <ul className="explore__spatial-gaps">
              {state.gaps.map((gap) => (
                <li key={gap}>{describeGap(gap)}</li>
              ))}
            </ul>
          )}
          <VisualGrid visuals={visuals} />
        </div>
      )}
    </>
  );
}

function VisualGrid({ visuals }: { visuals: ProductionVisual[] }) {
  if (visuals.length === 0) return null;
  return (
    <div className="explore__spatial-visuals">
      <p className="explore__spatial-visuals-caption">
        以下为今貌影像，仅作视觉参照；它们不是历史空间主张，也不是几何配准证据。
      </p>
      <div className="explore__grid">
        {visuals.map((v, i) => (
          <div className="explore__card" key={i}>
            <img src={v.displayUrl} alt={v.entities.join(" ") || "影像"} />
            <div className="explore__card-body">
              <p className="explore__card-title">{v.entities.join(" · ") || "今貌影像"}</p>
              <p className="explore__card-text">{v.excerpt}</p>
              <div className="explore__card-meta">
                {v.artist} · {v.license}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
