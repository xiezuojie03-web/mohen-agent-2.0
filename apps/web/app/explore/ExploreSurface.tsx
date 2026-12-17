"use client";

// EXP 动态视觉 Surface（B3 §11.4.2 Dynamic Stage / §11.4.9）：
// 按当前 Focus 的对象类型、可用证据与用户意图装配「一个」主要视觉表达，
// 不是固定四 Tab、不是对象列表门户、不是信息表格。
// - 关系 Surface 只呈现策展线索，不描绘未证历史因果或地理邻近；
// - 空间 Surface 在无经验证几何/坐标/空间适用性时不绘制历史地图，只呈现精度阶梯与缺口；
// - 时间 Surface 显示时间口径与精度，不用均匀刻度伪装精确年代；
// - 比较 Surface 同时给出两侧身份、来源与不可比项；
// - 未知 Surface 保留缺口与可继续方向，不补造关系。

import {
  DEMO_SURFACE_LABELS,
  type DemoExplorationObject,
  type DemoSurfaceKind,
} from "../lib/exploration/demo-exploration-repository";

const SURFACE_ORDER: DemoSurfaceKind[] = [
  "object",
  "relation",
  "time",
  "spatial",
  "compare",
  "present",
  "unknown",
];

function SurfaceShell({
  object,
  kind,
  reason,
  children,
}: {
  object: DemoExplorationObject;
  kind: DemoSurfaceKind;
  reason: string;
  children: React.ReactNode;
}) {
  return (
    <div className="exp-surface" data-surface={kind} aria-label={`${DEMO_SURFACE_LABELS[kind]}主视觉`}>
      <div className="exp-surface-head">
        <small>{DEMO_SURFACE_LABELS[kind]} · 主视觉</small>
        <p className="exp-surface-reason">{reason}</p>
      </div>
      {children}
      <p className="exp-surface-boundary">
        演示夹具 · 不代表墨痕正式知识结论或 G5 资格 · 对象身份 {object.subjectRef}
      </p>
    </div>
  );
}

function ObjectSurface({ object }: { object: DemoExplorationObject }) {
  return (
    <div className="exp-object">
      <div className="exp-object-art" aria-hidden="true">
        <span>{object.kindLabel.slice(0, 2)}</span>
      </div>
      <div className="exp-object-body">
        <small>OBJECT OBSERVATION · 对象观察</small>
        <h2>{object.label}</h2>
        <p className="exp-object-claim">{object.claim}</p>
        <dl className="exp-object-facts">
          <div>
            <dt>时代</dt>
            <dd>{object.era || "未登记"}</dd>
          </div>
          <div>
            <dt>区域</dt>
            <dd>{object.region || "未登记"}</dd>
          </div>
          <div>
            <dt>材料类型</dt>
            <dd>{object.kindLabel}</dd>
          </div>
          <div>
            <dt>资格状态</dt>
            <dd>{object.qualificationStatus}</dd>
          </div>
        </dl>
        <p className="exp-object-source">来源：{object.source}</p>
        <p className="exp-object-limit">认识限制：{object.unknownNote}</p>
      </div>
    </div>
  );
}

function RelationSurface({
  object,
  objects,
  onDirectTurn,
}: {
  object: DemoExplorationObject;
  objects: DemoExplorationObject[];
  onDirectTurn: (subjectRef: string) => void;
}) {
  const neighbors = object.connections
    .map((ref) => objects.find((candidate) => candidate.subjectRef === ref))
    .filter((candidate): candidate is DemoExplorationObject => Boolean(candidate));
  return (
    <div className="exp-relation">
      <div className="exp-relation-figure" role="group" aria-label="策展关系结构示意（非历史地图）">
        <ul className="exp-relation-nodes">
          <li className="exp-relation-center" aria-current="true">
            <strong>{object.label}</strong>
            <small>当前焦点</small>
          </li>
          {neighbors.map((neighbor) => (
            <li key={neighbor.subjectRef}>
              <button type="button" className="exp-relation-node" onClick={() => onDirectTurn(neighbor.subjectRef)}>
                <strong>{neighbor.label}</strong>
                <small>{neighbor.era || "年代未登记"} · 主动转向</small>
              </button>
            </li>
          ))}
        </ul>
        <p className="exp-relation-note">{object.relationNote}</p>
      </div>
      <ul className="exp-relation-list">
        {neighbors.length === 0 ? (
          <li className="exp-relation-empty">当前对象没有登记任何策展线索；不补造关系。</li>
        ) : (
          neighbors.map((neighbor) => (
            <li key={`edge-${neighbor.subjectRef}`}>
              <span className="exp-relation-edge" aria-hidden="true">
                —
              </span>
              <span>
                {object.label} ↔ {neighbor.label}
              </span>
              <small>策展继续发现（未证历史关系）</small>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

function TimeSurface({ object }: { object: DemoExplorationObject }) {
  return (
    <div className="exp-time">
      <ol className="exp-time-list">
        {object.timeAnchors.map((anchor) => (
          <li key={anchor.key} className="exp-time-item">
            <div className="exp-time-marker" aria-hidden="true" />
            <div>
              <strong>{anchor.label}</strong>
              <p>{anchor.detail}</p>
              <small>时间口径：{anchor.precision}</small>
            </div>
          </li>
        ))}
      </ol>
      {object.timeAnchors.length < 2 && (
        <p className="exp-time-gap">
          当前只有一条时间口径，不能据此构成年代序列或推断先后关系；缺环如实留白。
        </p>
      )}
    </div>
  );
}

const SPATIAL_PRECISION_LADDER = [
  { key: "exact", label: "精确坐标" },
  { key: "approx", label: "近似位置" },
  { key: "historical-map", label: "历史图籍落点" },
  { key: "text", label: "文字描述" },
  { key: "unknown", label: "未知" },
] as const;

function SpatialSurface({ object }: { object: DemoExplorationObject }) {
  const current: (typeof SPATIAL_PRECISION_LADDER)[number]["key"] = object.region ? "text" : "unknown";
  return (
    <div className="exp-spatial">
      <div className="exp-spatial-head">
        <small>SPATIAL · 空间表达</small>
        <h2>{object.region || "区域未登记"}</h2>
        <p>{object.spatialNote}</p>
      </div>
      <ul className="exp-spatial-ladder" aria-label="空间精度阶梯">
        {SPATIAL_PRECISION_LADDER.map((step) => (
          <li
            key={step.key}
            className={`exp-spatial-step${step.key === current ? " is-current" : ""}`}
            aria-current={step.key === current ? "true" : undefined}
          >
            {step.label}
          </li>
        ))}
      </ul>
      <p className="exp-spatial-gap">
        没有经验证几何、坐标或空间适用性证据时不绘制历史地图：本区域只保留文字描述与未知，不用装饰图代替史料。
      </p>
    </div>
  );
}

function CompareSurface({
  object,
  objects,
  onDirectTurn,
}: {
  object: DemoExplorationObject;
  objects: DemoExplorationObject[];
  onDirectTurn: (subjectRef: string) => void;
}) {
  const other =
    object.connections
      .map((ref) => objects.find((candidate) => candidate.subjectRef === ref))
      .filter((candidate): candidate is DemoExplorationObject => Boolean(candidate))[0] ?? null;
  if (!other) {
    return (
      <div className="exp-compare">
        <p className="exp-compare-gap">当前对象没有另一个可并置的策展对象；并置比较需要两侧独立身份与来源。</p>
      </div>
    );
  }
  const sameEra = object.era && other.era && object.era === other.era;
  return (
    <div className="exp-compare">
      <div className="exp-compare-pair">
        {[object, other].map((side, index) => (
          <article key={side.subjectRef} className="exp-compare-card">
            <small>{index === 0 ? "当前焦点" : "并置对象"}</small>
            <h3>{side.label}</h3>
            <dl>
              <div>
                <dt>时代</dt>
                <dd>{side.era || "未登记"}</dd>
              </div>
              <div>
                <dt>区域</dt>
                <dd>{side.region || "未登记"}</dd>
              </div>
              <div>
                <dt>来源</dt>
                <dd>{side.source}</dd>
              </div>
            </dl>
            <button type="button" className="exp-link-btn" onClick={() => onDirectTurn(side.subjectRef)}>
              转向这一侧继续观察
            </button>
          </article>
        ))}
      </div>
      <p className="exp-compare-note">
        可比性说明：{sameEra ? "两侧时代口径相同，仍只在一定维度上可比。" : "两侧时代或区域口径不同，差异不构成因果或影响。"}
        并置只帮助辨认差异，不暗示二者之间存在传播、先后或因果关系。
      </p>
    </div>
  );
}

function PresentSurface({ object }: { object: DemoExplorationObject }) {
  return (
    <div className="exp-present">
      <div className="exp-present-card">
        <small>PRESENT CONNECTION · 当代联系</small>
        <h2>把「{object.label}」放回今天</h2>
        <p>{object.presentNote}</p>
        <p className="exp-present-note">
          当代联系是可选表达：需要独立的当代来源，或明确标注为观察视角；它不进入历史结论，也不作为固定结尾。
        </p>
      </div>
    </div>
  );
}

function UnknownSurface({ object }: { object: DemoExplorationObject }) {
  return (
    <div className="exp-unknown">
      <div className="exp-unknown-core">
        <strong>尚未证实的部分</strong>
        <p>{object.unknownNote}</p>
        <p>{object.relationNote}</p>
      </div>
      <ul className="exp-unknown-gaps">
        <li>证据覆盖：{object.evidenceRefs.join("；") || "无登记证据引用"}</li>
        <li>资格状态：{object.qualificationStatus}</li>
        <li>来源：{object.source}</li>
      </ul>
      <p className="exp-unknown-note">
        允许无图、留白与冲突并列：不得为视觉完整补造关系、路线、位置或人物结局。
      </p>
    </div>
  );
}

export default function ExploreSurface({
  object,
  surface,
  reason,
  objects,
  onDirectTurn,
  onSelectSurface,
}: {
  object: DemoExplorationObject | null;
  surface: DemoSurfaceKind;
  reason: string;
  objects: DemoExplorationObject[];
  onDirectTurn: (subjectRef: string) => void;
  onSelectSurface: (kind: DemoSurfaceKind) => void;
}) {
  if (!object) {
    return (
      <div className="exp-surface" data-surface="unknown">
        <div className="exp-surface-head">
          <small>未知与待证 · 主视觉</small>
          <p className="exp-surface-reason">没有可核验的当前对象，舞台停在未知；不会静默切换到相似对象。</p>
        </div>
        <div className="exp-unknown">
          <div className="exp-unknown-core">
            <strong>对象不可用</strong>
            <p>交入的对象不存在、已失效或缺少 demo: 命名空间。请回到首页重新选择对象。</p>
          </div>
        </div>
      </div>
    );
  }

  const available = SURFACE_ORDER.filter((kind) => object.availableSurfaces.includes(kind));

  return (
    <div className="exp-surface-stack">
      <SurfaceShell object={object} kind={surface} reason={reason}>
        {surface === "object" && <ObjectSurface object={object} />}
        {surface === "relation" && (
          <RelationSurface object={object} objects={objects} onDirectTurn={onDirectTurn} />
        )}
        {surface === "time" && <TimeSurface object={object} />}
        {surface === "spatial" && <SpatialSurface object={object} />}
        {surface === "compare" && (
          <CompareSurface object={object} objects={objects} onDirectTurn={onDirectTurn} />
        )}
        {surface === "present" && <PresentSurface object={object} />}
        {surface === "unknown" && <UnknownSurface object={object} />}
      </SurfaceShell>
      <div className="exp-surface-switch" role="group" aria-label="换一种看法">
        <small>换一种看法（只列当前对象有证据支撑的表达）</small>
        <div className="exp-surface-switch-row">
          {available.map((kind) => (
            <button
              key={kind}
              type="button"
              className="exp-surface-chip"
              aria-pressed={kind === surface}
              onClick={() => onSelectSurface(kind)}
            >
              {DEMO_SURFACE_LABELS[kind]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
