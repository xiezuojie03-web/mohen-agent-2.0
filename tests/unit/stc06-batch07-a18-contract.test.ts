import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  compareDirectorDecisions,
  DIRECTOR_DECISION_CODES,
  DIRECTOR_DECISION_UNKNOWN,
  normalizeDirectorDecisions,
  type DirectorDecision,
} from "../../apps/web/lib/director-decisions";
import {
  directorDecisionLines,
  findingLimitations,
  parseDirectorCandidates,
} from "../../apps/web/lib/studio-creation";

// STC-06 Batch-07 A18 / WP-G1-02（STD-C01—C04）：H1 限制传递、H2 D1—D7 结构化取舍与 A/B 同维比较。
// 纯结构与源码合同测试：不调用 Provider、不声明历史资格或费用授权。

const decision = (code: string, overrides: Partial<DirectorDecision> = {}): DirectorDecision => ({
  code: code as DirectorDecision["code"],
  applicable: true,
  choice: `取舍-${code}`,
  basis: `依据-${code}（H1 限制）`,
  cost: "UNKNOWN",
  risk: "UNKNOWN",
  scope: "适用于本方案；不外推",
  ...overrides,
});

const seven = () => DIRECTOR_DECISION_CODES.map((code) => decision(code));
const plan = (overrides: Record<string, unknown> = {}) => ({
  angle: "角度",
  points: ["要点一", "要点二", "要点三"],
  cover: "封面",
  motif: "M1",
  directorDecisions: seven(),
  ...overrides,
});

describe("STD-C03 D1—D7 结构化导演取舍", () => {
  it("按 D1—D7 规范顺序输出七项结构化取舍", () => {
    const reversed = [...seven()].reverse();
    const normalized = normalizeDirectorDecisions(reversed);
    expect(normalized).not.toBeNull();
    expect(normalized!.map((d) => d.code)).toEqual([...DIRECTOR_DECISION_CODES]);
  });

  it("拒绝缺项、重复、非法序号与非布尔适用性", () => {
    expect(normalizeDirectorDecisions(seven().slice(0, 6))).toBeNull();
    expect(normalizeDirectorDecisions([...seven().slice(0, 6), decision("D1")])).toBeNull();
    expect(normalizeDirectorDecisions([...seven().slice(0, 6), decision("D8")])).toBeNull();
    expect(normalizeDirectorDecisions(seven().map((d, i) => (i === 0 ? { ...d, applicable: "true" } : d)))).toBeNull();
    expect(normalizeDirectorDecisions(null)).toBeNull();
    expect(normalizeDirectorDecisions("D1")).toBeNull();
  });

  it("拒绝空依据/代价/风险/范围，以及不适用项夹带取舍内容", () => {
    for (const key of ["basis", "cost", "risk", "scope"] as const) {
      const bad = seven().map((d, i) => (i === 2 ? { ...d, [key]: "  " } : d));
      expect(normalizeDirectorDecisions(bad)).toBeNull();
    }
    const naWithChoice = seven().map((d, i) => (i === 3 ? { ...d, applicable: false, choice: "仍然取舍" } : d));
    expect(normalizeDirectorDecisions(naWithChoice)).toBeNull();
    const naProper = seven().map((d, i) => (i === 3 ? { ...d, applicable: false, choice: "" } : d));
    const normalized = normalizeDirectorDecisions(naProper);
    expect(normalized).not.toBeNull();
    expect(normalized![3]).toMatchObject({ code: "D4", applicable: false, choice: "", basis: "依据-D4（H1 限制）" });
  });

  it("适用项必须给出取舍", () => {
    expect(normalizeDirectorDecisions(seven().map((d, i) => (i === 0 ? { ...d, choice: " " } : d)))).toBeNull();
  });
});

describe("STD-C02 A/B 同维比较", () => {
  it("逐 D1—D7 并列两方案并标出差异与未知字段", () => {
    const a = seven();
    const b = seven().map((d, i) => (i === 0 ? { ...d, choice: "另一取舍" } : d));
    const rows = compareDirectorDecisions(a, b);
    expect(rows).toHaveLength(7);
    expect(rows.map((r) => r.code)).toEqual([...DIRECTOR_DECISION_CODES]);
    expect(rows[0].differs).toBe(true);
    expect(rows.slice(1).every((r) => r.differs === false)).toBe(true);
    expect(rows[0].unknown_a).toContain("cost");
    expect(rows[0].unknown_b).toContain("risk");
    expect(rows[0].applicable_a).toBe(true);
  });

  it("两侧都未提供结构化取舍时一律 UNKNOWN 且不标为差异", () => {
    const rows = compareDirectorDecisions(undefined, undefined);
    expect(rows.every((r) => r.a === null && r.b === null && r.differs === false)).toBe(true);
    expect(rows[0].unknown_a).toEqual(["choice", "basis", "cost", "risk", "scope"]);
  });

  it("单侧缺失或旧版自由文本按 UNKNOWN 处理，不以自由文本冒充结构", () => {
    const rows = compareDirectorDecisions(seven(), ["旧版自由文本取舍"] as unknown as DirectorDecision[]);
    expect(rows.every((r) => r.b === null && r.differs === true)).toBe(true);
    expect(rows[0].unknown_b).toEqual(["choice", "basis", "cost", "risk", "scope"]);
  });

  it("不适用项把 applicable 差异识别为差异，并在未知字段中跳过 choice", () => {
    const a = seven();
    const b = seven().map((d, i) => (i === 5 ? { ...d, applicable: false, choice: "" } : d));
    const rows = compareDirectorDecisions(a, b);
    expect(rows[5].differs).toBe(true);
    expect(rows[5].applicable_b).toBe(false);
    expect(rows[5].unknown_b).not.toContain("choice");
    expect(DIRECTOR_DECISION_UNKNOWN).toBe("UNKNOWN");
  });
});

describe("STD-C01/H2 候选校验与兼容", () => {
  it("接受结构化 D1—D7 并规范为 D1—D7 顺序", () => {
    const a = plan({ directorDecisions: [...seven()].reverse() });
    const parsed = parseDirectorCandidates({ planA: a, planB: plan({ angle: "另一角度" }) });
    expect(parsed).not.toBeNull();
    expect((parsed!.planA.directorDecisions as DirectorDecision[]).map((d) => d.code)).toEqual([...DIRECTOR_DECISION_CODES]);
  });

  it("拒绝结构化但不完整或不合法的方案", () => {
    expect(parseDirectorCandidates({ planA: plan({ directorDecisions: seven().slice(0, 6) }), planB: plan() })).toBeNull();
    expect(parseDirectorCandidates({
      planA: plan({ directorDecisions: [...seven().slice(0, 6), decision("D1")] }),
      planB: plan(),
    })).toBeNull();
  });

  it("旧版自由文本 string[] 仍按原样接受（不升级为结构化）", () => {
    const legacy = plan({ directorDecisions: ["保留观察顺序"] });
    expect(parseDirectorCandidates({ planA: legacy, planB: legacy })).toEqual({ planA: legacy, planB: legacy });
  });
});

describe("STD-C01 H1 限制传递与 H3 继承", () => {
  it("从 finding 或显式数组提取限制，忽略空值与非法值", () => {
    expect(findingLimitations({ limitations: [" 限制一 ", "", 3, "限制二"] })).toEqual(["限制一", "限制二"]);
    expect(findingLimitations(["限制一"])).toEqual(["限制一"]);
    expect(findingLimitations({})).toEqual([]);
    expect(findingLimitations(null)).toEqual([]);
  });

  it("结构化取舍逐项格式化为下游可读行，含依据/代价/风险/范围与不适用标记", () => {
    const lines = directorDecisionLines(seven().map((d, i) => (i === 1 ? { ...d, applicable: false, choice: "" } : d)));
    expect(lines).toHaveLength(7);
    expect(lines[0]).toContain("D1 作品承诺与发现选择");
    expect(lines[0]).toContain("依据：");
    expect(lines[0]).toContain("代价：");
    expect(lines[0]).toContain("范围：");
    expect(lines[1]).toContain("不适用");
    const legacy = directorDecisionLines(["旧版一条"]);
    expect(legacy).toEqual(["旧版自由文本取舍 1（未按 D1—D7 结构化）：旧版一条"]);
    expect(directorDecisionLines(undefined)).toEqual([]);
  });

  it("H1 限制进入 H2 提示，且旧版 2-3 条自由文本要求已移除", () => {
    const source = readFileSync("apps/web/lib/studio-creation.ts", "utf8");
    expect(source).toContain("限制：${limitsLine}");
    expect(source).toContain("限制：${limitsLine}`;");
    expect(source).toContain("finding.limitations.join(\"；\")");
    expect(source).toContain("directorDecisions（固定七项 D1—D7 的结构化取舍数组");
    expect(source).toContain("\"applicable\":true,\"choice\":\"...\",\"basis\":\"...\",\"cost\":\"...\",\"risk\":\"...\",\"scope\":\"...\"");
    expect(source).toContain("D1—D7 是固定七项");
    expect(source).not.toContain("2-3条导演取舍");
    expect(source).toContain("不得伪造对照");
  });

  it("H3 接收 D1—D7 与 H1 限制，构造不猜补", () => {
    const source = readFileSync("apps/web/lib/studio-creation.ts", "utf8");
    expect(source).toContain("context?: { limitations?: string[] }");
    expect(source).toContain("H1 限制（同一快照，必须遵守）");
    expect(source).toContain("directorDecisionLines(plan.directorDecisions)");
    expect(source).toContain("H2 导演七项取舍（D1—D7，下游同版本继承）");
    expect(source).toContain("未提供限制（按未知保留，不得补为已证）");
    expect(source).toContain("必须继承选定方案的 H2 七项导演取舍（D1—D7）与 H1 限制");
  });

  it("选择方案时把同一行的 H1 限制传给 H3", () => {
    const source = readFileSync("apps/web/lib/studio-director.ts", "utf8");
    expect(source).toContain("const finding = readJsonColumn<Partial<H1Finding>>(row.finding, {});");
    expect(source).toContain("const beats = await generateBeats(plan, facts, auth, { limitations });");
    expect(source).toContain("finding.limitations.filter((item): item is string =>");
  });
});

describe("STD-C02/C03 Studio 界面同维比较", () => {
  const ui = () => readFileSync("apps/web/app/studio/StudioWorkbench.tsx", "utf8");

  it("展示 H1 母题并渲染 D1—D7 同维比较", () => {
    const source = ui();
    expect(source).toContain("import {\n  compareDirectorDecisions,\n  normalizeDirectorDecisions,");
    expect(source).toContain("function DirectorDecisionComparison(");
    expect(source).toContain("aria-label=\"A/B 导演七项取舍同维比较（D1—D7）\"");
    expect(source).toContain("<DirectorDecisionComparison planA={plans.planA} planB={plans.planB} />");
    expect(source).toContain("适用母题");
    expect(source).toContain("UNKNOWN（未提供结构化取舍）");
    expect(source).toContain("旧版自由文本取舍（未按 D1—D7 结构化，无法同维比较）");
    expect(source).toContain("取舍不签知识资格，也不开启媒体权利");
    expect(source).toContain("已按 D1—D7 结构化，见下方同维比较");
  });

  it("修订快照保留大小写/对象形态的取舍数组，不做字符串强转", () => {
    const source = ui();
    expect(source).toContain("directorDecisions: Array.isArray(p.directorDecisions) ? p.directorDecisions : [],");
    expect(source).not.toContain("p.directorDecisions as string[]");
  });
});

describe("02-02 U2 两项决定与认识投影界面", () => {
  const ui = () => readFileSync("apps/web/app/studio/StudioWorkbench.tsx", "utf8");

  it("U2 认识方向独立回执经 insight-direction 持久化，与导演方案采纳分开", () => {
    const source = ui();
    expect(source).toContain("/insight-direction");
    expect(source).toContain("submitU2Direction");
    expect(source).toContain("U2 · 认识方向确认（I09）");
    expect(source).toContain("采纳当前认识方向");
    expect(source).toContain("退回研究补证");
    expect(source).toContain("方案采纳决定已保存，但分镜生成失败");
    expect(source).toContain("u2_direction_required");
    expect(source).toContain("u2_insight_direction");
  });

  it("认识阶段读取只读认识投影（I01—I10）并移除旧 NOT_CONNECTED 声明", () => {
    const source = ui();
    expect(source).toContain("/recognition");
    expect(source).toContain("认识投影（I01—I10）：事实、假设、解释与回证");
    expect(source).toContain("事实与解释分层（I02）");
    expect(source).toContain("关系与变化（I03）");
    expect(source).toContain("时空（I04）");
    expect(source).toContain("多种解释比较（I05）");
    expect(source).toContain("五母题线索（I06）");
    expect(source).toContain("当下生活联系（I07）");
    expect(source).toContain("未决问题与不确定性（I08）");
    expect(source).toContain("认识→证据回查链（I10）");
    expect(source).not.toContain("主张—证据关系图与持久化 Claim 读取链在当前工作面尚未接通（NOT_CONNECTED）");
  });

  it("U2 门禁：认识方向与方案采纳共同构成 U2，不再只凭 adoptedPlanId", () => {
    const source = ui();
    expect(source).toContain("const u2DirectionAdopted = demo || Boolean(");
    expect(source).toContain("directionAdopted: u2DirectionAdopted && adoptedPlanId !== null,");
  });
});
