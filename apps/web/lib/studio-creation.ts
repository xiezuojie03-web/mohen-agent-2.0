// apps/web/lib/studio-creation.ts — 创作编导引擎（LLM 生成导演方案 / 章节旁白）
//
// 铁律（与 C2/C4 一致）：LLM 只负责"叙事编排"，历史事实必须来自已审核真实材料；
// 生成内容禁止新增任何年份、地名、人物、关系、事件。无材料或无 key 时返回 null（不编造）。
import { readProductionRelationSummary } from "./read-model-bridge";
import { runResearch } from "./mohen-agent/research";
import {
  DIRECTOR_DECISION_DEFS,
  DIRECTOR_DECISION_UNKNOWN,
  normalizeDirectorDecisions,
  type DirectorDecision,
} from "./director-decisions";
import {
  createStudioDispatcherDeps,
  dispatchAuthorizedCall,
  dispatchWithGrant,
  isUsableDispatchGrant,
  isUsableDispatchHandle,
} from "./studio/provider-dispatcher";

// H1 五母题定义（取自 specs/experience-ui/MoHen_Narrative_Motif_Framework.md §3）。
// 母题是追问方向，不是预设答案；可组合、可单独使用，不要求五母题全出现。
export const MOTIFS: Record<string, { code: string; name: string; question: string }> = {
  M1: { code: "M1", name: "消失的关系世界", question: "今天彼此孤立的桥、河、寺、街、市场、遗址、人物或制度，过去是否曾属于同一个生活世界？" },
  M2: { code: "M2", name: "一个地方为什么会长成这样", question: "为什么这里会有这么多桥/庙/巷/码头/城门/会馆/园林？反复出现的事物背后是什么结构？" },
  M3: { code: "M3", name: "过去的人生活在怎样的一张地图里", question: "过去的人如何通过水、路、市场、信仰、生产和往来理解这里？" },
  M4: { code: "M4", name: "一个地方究竟是怎样活起来的", question: "自然条件、交通、生产、贸易、信仰、制度与人的日常如何共同生成聚落、街区、城市或文化空间？" },
  M5: { code: "M5", name: "今天到底还剩多少过去", question: "眼前哪些是原物、重建、延续的名称、空间关系、生活习惯、记忆或后来的文化重塑？" },
};

export interface H1Finding {
  motifCodes: string[];
  historicalQuestion: string;
  understandingDelta: string;
  supportScope: string;
  limitations: string[];
}

export interface DirectorPlan {
  angle: string;
  points: string[];
  cover: string;
  /** 适用母题（H1→H2 时由 LLM 填充；兼容旧调用可选） */
  motif?: string;
  /** D1-D7 导演取舍（H2）：结构化七项；兼容旧版自由文本 string[]（不满足结构化完备性，不得同维比较） */
  directorDecisions?: Array<DirectorDecision | string>;
}

export interface Beat {
  title: string;
  narration: string;
  visual: string;
  /** 导演时码（毫秒），不是历史年代 */
  directorTimecodeMs: number;
  /** 来源引用（真实材料里的对象/出处，不是新编内容） */
  provenanceRefs: string[];
}

// Structural validation only: this does not attest historical meaning or G qualification.
const nonempty = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every(nonempty);

/** D1—D7 取舍合法性：缺省、旧版自由文本（不校验完备性）或严格七项结构化三者之一。 */
function validDirectorDecisions(value: unknown): boolean {
  if (value === undefined) return true;
  if (strings(value)) return true;
  return normalizeDirectorDecisions(value) !== null;
}

function validPlan(value: unknown): value is DirectorPlan {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const p = value as Partial<DirectorPlan>;
  return nonempty(p.angle) && strings(p.points) && p.points.length > 0 && nonempty(p.cover)
    && (p.motif === undefined || (typeof p.motif === "string" && Object.hasOwn(MOTIFS, p.motif)))
    && validDirectorDecisions(p.directorDecisions);
}

/** 命中严格七项结构时按 D1—D7 规范顺序输出；旧版自由文本或缺省原样保留（不得被当成结构化）。 */
function normalizePlan(plan: DirectorPlan): DirectorPlan {
  const structured = normalizeDirectorDecisions(plan.directorDecisions);
  return structured ? { ...plan, directorDecisions: structured } : plan;
}

/** H1 限制（含结构化 finding 或显式限制数组）的规范化列表：只收非空字符串，不猜补。 */
export function findingLimitations(value: unknown): string[] {
  const source = value && typeof value === "object" && !Array.isArray(value)
    ? (value as { limitations?: unknown }).limitations
    : value;
  return Array.isArray(source) ? source.filter(nonempty).map((item) => item.trim()) : [];
}

/** H2 取舍的提示/回执行：结构化用 D1—D7 逐项（缺项标 UNKNOWN），旧版自由文本加显式标记。 */
export function directorDecisionLines(decisions: unknown): string[] {
  const structured = normalizeDirectorDecisions(decisions);
  if (structured) {
    const names = new Map<string, string>(DIRECTOR_DECISION_DEFS.map((d) => [d.code, `${d.name}（${d.field}）`]));
    return structured.map((item) => (item.applicable
      ? `${item.code} ${names.get(item.code) ?? ""}：${item.choice}｜依据：${item.basis}｜代价：${item.cost}｜风险：${item.risk}｜范围：${item.scope}`
      : `${item.code} ${names.get(item.code) ?? ""}：不适用｜依据：${item.basis}｜代价：${item.cost}｜风险：${item.risk}｜范围：${item.scope}`));
  }
  if (strings(decisions)) return decisions.map((line, index) => `旧版自由文本取舍 ${index + 1}（未按 D1—D7 结构化）：${line}`);
  return [];
}

/** No current director adapter verifies per-source external_processing rights,
 * provider/purpose/input binding and authorized spend. Display/research read,
 * a client boolean, an API key or engineering permission cannot admit a call.
 * 唯一放行路径：持有 provider-dispatcher 签发的一次性授权句柄（M4 受控派发）
 * 或路由级授权 Grant（M5 批次 G，每次调用仍逐次铸句柄），其余一律失败关闭。 */
export function directorExternalProcessingBlocker(auth?: unknown): string | null {
  return isUsableDispatchHandle(auth) || isUsableDispatchGrant(auth)
    ? null
    : "external_processing_not_authorized";
}

/** LLM 调用唯一通道：无授权恒阻断；句柄直接派发，grant 逐次铸句柄派发（真实委托/
 * 预算/逐来源权利/一次性消费/回执），不存在绕过 dispatcher 的原始 fetch 路径。 */
async function callLlm(
  system: string,
  user: string,
  temperature: number,
  auth?: unknown,
  action?: string
): Promise<string | null> {
  if (directorExternalProcessingBlocker(auth)) return null;
  try {
    const deps = await createStudioDispatcherDeps();
    if (isUsableDispatchGrant(auth)) {
      if (!action) return null;
      const result = await dispatchWithGrant(deps, auth, action, { system, user, temperature });
      return result.text;
    }
    const result = await dispatchAuthorizedCall(deps, auth as never, { system, user, temperature });
    return result.text;
  } catch {
    return null;
  }
}

/** Repair unescaped ASCII double quotes that an LLM placed inside a JSON string
 *  value (e.g. 以强化"可证实"的秩序感). A quote only closes a string when the next
 *  non-space character is a JSON separator/closing token; otherwise it is escaped. */
function repairInnerQuotes(json: string): string {
  let out = "";
  let inString = false;
  for (let i = 0; i < json.length; i++) {
    const ch = json[i];
    if (!inString) {
      if (ch === '"') inString = true;
      out += ch;
      continue;
    }
    if (ch === "\\") { out += ch + (json[i + 1] ?? ""); i++; continue; }
    if (ch === '"') {
      let j = i + 1;
      while (j < json.length && /\s/.test(json[j])) j++;
      const next = json[j];
      if (next === undefined || next === "," || next === ":" || next === "}" || next === "]") {
        inString = false;
        out += ch;
      } else {
        out += '\\"';
      }
      continue;
    }
    out += ch;
  }
  return out;
}

export function parseJson(text: string): unknown | null {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    return JSON.parse(m[0]);
  } catch {
    try {
      return JSON.parse(repairInnerQuotes(m[0]));
    } catch {
      return null;
    }
  }
}

/** 收集某主题的真实材料事实（故事陈述 + 史料原文 + 关系三元组） */
async function collectFacts(topic: string): Promise<string[]> {
  const summary = await readProductionRelationSummary(topic);
  if (!summary.available) return [];
  return [
    ...summary.stories.map((s) => s.statement).filter(Boolean),
    ...summary.relations.filter(Boolean),
    ...summary.evidence.map((e) => e.excerpt).filter(Boolean),
  ];
}

export interface DirectorPlansResult {
  planA: DirectorPlan;
  planB: DirectorPlan;
  facts: string[];
  finding: H1Finding;
}

export function parseH1Candidate(value: unknown): H1Finding | null {
  const parsed = value as Partial<H1Finding> | null;
  if (!parsed || !strings(parsed.motifCodes) || !parsed.motifCodes.length
    || !parsed.motifCodes.every(c => Object.hasOwn(MOTIFS, c))
    || !nonempty(parsed.historicalQuestion) || !nonempty(parsed.understandingDelta)
    || !nonempty(parsed.supportScope) || !strings(parsed.limitations)) return null;
  return {
    motifCodes: parsed.motifCodes.filter((c) => typeof c === "string" && c in MOTIFS).slice(0, 3),
    historicalQuestion: String(parsed.historicalQuestion ?? ""),
    understandingDelta: String(parsed.understandingDelta ?? ""),
    supportScope: String(parsed.supportScope ?? ""),
    limitations: Array.isArray(parsed.limitations) ? parsed.limitations.map(String) : [],
  };
}

/** H1：从真实材料识别适用母题 + 认识增量（母题是追问方向，不是答案；材料不足如实收窄） */
export async function identifyMotifs(facts: string[], brief: string, auth?: unknown): Promise<H1Finding | null> {
  if (directorExternalProcessingBlocker(auth)) return null;
  const system = `你是墨痕的 H1 历史叙事方法。基于真实材料识别适用母题（M1-M5），形成认识增量。
铁律：1. 母题是追问方向，不是答案；材料不足就收窄问题、保留未知；2. 禁止新增任何年份、地名、人物、关系、事件；3. 认识增量必须基于材料里能查证的内容。
母题定义：
${Object.values(MOTIFS).map((m) => `${m.code} ${m.name}：${m.question}`).join("\n")}
只输出 JSON：{"motifCodes":["M1"],"historicalQuestion":"...","understandingDelta":"...","supportScope":"...","limitations":["..."]}。`;

  const user = `真实材料：\n${facts.map((f) => "- " + f).join("\n")}\n\n委托：${brief}`;
  const text = await callLlm(system, user, 0.3, auth, "llm_director_h1");
  if (!text) return null;
  return parseH1Candidate(parseJson(text));
}

export function parseDirectorCandidates(value: unknown): {planA: DirectorPlan; planB: DirectorPlan} | null {
  const parsed = value as {planA?: unknown; planB?: unknown} | null;
  if (!validPlan(parsed?.planA) || !validPlan(parsed?.planB)) return null;
  return {planA: normalizePlan(parsed.planA), planB: normalizePlan(parsed.planB)};
}

/** H1→H2：先识别母题（H1），再生成 A/B 导演方案（H2，D1-D7 导演取舍）。
 * facts 由调用方供给（M5 正道 = 项目真实材料快照）。 */
export async function generateDirectorPlansFromFacts(
  facts: string[],
  brief: string,
  auth?: unknown
): Promise<DirectorPlansResult | null> {
  if (directorExternalProcessingBlocker(auth)) return null;
  if (!strings(facts) || !facts.length) return null;

  const finding = await identifyMotifs(facts, brief, auth);
  if (!finding) return null;
  const limitsLine = finding.limitations.length
    ? finding.limitations.join("；")
    : "（H1 未给出限制：按未知保留，不得补为已证或可外推）";
  const motifLine = `适用母题：${finding.motifCodes.join("、")}\n历史问题：${finding.historicalQuestion}\n认识增量：${finding.understandingDelta}\n支持范围：${finding.supportScope}\n限制：${limitsLine}`;

  const decisionSpec = DIRECTOR_DECISION_DEFS.map((d) => `${d.code} ${d.name}（${d.field}）`).join("、");
  const decisionExample = DIRECTOR_DECISION_DEFS.map((d) => `{"code":"${d.code}","applicable":true,"choice":"...","basis":"...","cost":"...","risk":"...","scope":"..."}`).join(",");
  const system = `你是墨痕的创作编导（H2）。基于给定的真实历史材料、H1 认识增量和 H1 限制，为一部短纪录片式作品生成两个不同的讲故事方案（A/B）。
铁律（违反即作废）：1. 只能使用「真实材料」里出现的事实，禁止新增任何年份、地名、人物、关系、事件；2. 方案A与方案B的差异必须来自叙事角度/结构（导演取舍 D1-D7：作品承诺与发现选择、入口与钩子、展开与揭示顺序、情绪与节奏、表现与声画调度、收束、方案比较与修改），不是换措辞；3. 必须遵守上面列出的 H1 限制，不得越界外推或把候选写成史实；4. 每个方案给出 angle（一句话角度）、points（3条结构要点）、cover（封面画面建议）、motif（一个母题代码 M1—M5）、directorDecisions（固定七项 D1—D7 的结构化取舍数组，顺序 D1—D7）。
directorDecisions 规则：每项为 {"code","applicable","choice","basis","cost","risk","scope"}；basis 必须引用 H1 发现/限制或真实材料；cost（代价）、risk（风险）、scope（适用范围与不适用范围）缺依据时写 "${DIRECTOR_DECISION_UNKNOWN}"，禁止编造；某项不适用于本方案时 applicable 为 false 且 choice 为空字符串，原因写在 basis；若没有生成真实替代方案，在 D7 明确写为单候选，不得伪造对照；不给数值评分。
5. 只输出 JSON：{"planA":{"angle":"...","points":["..."],"cover":"...","motif":"M1","directorDecisions":[${decisionExample}]},"planB":{...}}，不要多余文字。
D1—D7 是固定七项（${decisionSpec}），缺项、重复、序号不是 D1—D7 或七项之外的内容一律作废。`;

  const user = `真实材料：\n${facts.map((f) => "- " + f).join("\n")}\n\n${motifLine}\n\n委托：${brief}`;
  const text = await callLlm(system, user, 0.7, auth, "llm_director_h2");
  if (!text) return null;
  const candidates = parseDirectorCandidates(parseJson(text));
  return candidates ? { ...candidates, facts, finding } : null;
}

/** 旧 topic 路径（jinze/a001 读模型事实）：无授权仍恒阻断。 */
export async function generateDirectorPlans(
  brief: string,
  topic = "jinze",
  auth?: unknown
): Promise<DirectorPlansResult | null> {
  if (directorExternalProcessingBlocker(auth)) return null;
  const facts = await collectFacts(topic);
  if (!facts.length) return null;
  return generateDirectorPlansFromFacts(facts, brief, auth);
}

/** H3 may reference one numbered input fact by its strict index alias ("[0]"/"0"),
 *  or copy only the exact 「（出处：…）」 part or the exact snippet of one material
 *  instead of the whole fact string. Resolve it back to that single source fact;
 *  never widen beyond the facts actually passed in. Long verbatim copies are
 *  error-prone for LLMs, so the numbered alias is the primary path. */
function resolveBeatProvenanceRef(ref: string, facts: string[]): string | null {
  if (facts.includes(ref)) return ref;
  const indexAlias = /^(?:\[(\d+)\]|(\d+))$/.exec(ref.trim());
  if (indexAlias) {
    const idx = Number(indexAlias[1] ?? indexAlias[2]);
    return Number.isSafeInteger(idx) && idx >= 0 && idx < facts.length ? facts[idx] : null;
  }
  const matches = facts.filter((fact) => {
    const m = /（出处：([\s\S]+)）$/.exec(fact);
    if (!m) return false;
    const snippet = fact.slice(0, m.index);
    return ref === m[1] || (snippet.length > 0 && ref === snippet);
  });
  return matches.length === 1 ? matches[0] : null;
}

export function parseBeatCandidates(value: unknown, facts: string[]): Beat[] | null {
  const parsed = value as { beats?: Array<Partial<Beat>> } | null;
  if (!Array.isArray(parsed?.beats) || !parsed.beats.length) return null;
  let previous = -1;
  const normalized: Beat[] = [];
  for (const beat of parsed.beats) {
    if (!beat || !nonempty(beat.title) || !nonempty(beat.narration) || !nonempty(beat.visual)
      || !Number.isSafeInteger(beat.directorTimecodeMs) || beat.directorTimecodeMs! < 0
      || beat.directorTimecodeMs! <= previous || !strings(beat.provenanceRefs)
      || !beat.provenanceRefs.length) return null;
    const refs: string[] = [];
    for (const ref of beat.provenanceRefs) {
      const resolved = resolveBeatProvenanceRef(ref, facts);
      if (!resolved) return null;
      refs.push(resolved);
    }
    previous = beat.directorTimecodeMs!;
    normalized.push({ ...(beat as Beat), provenanceRefs: refs });
  }
  return normalized;
}

/** H3：生成章节 + 旁白（基于选定方案 + 真实材料），带导演时码与溯源。
 * context.limitations 为同一快照 H1 的限制，必须传入并保留（缺限制按未知处理，不猜补）。 */
export async function generateBeats(
  plan: DirectorPlan,
  facts: string[],
  auth?: unknown,
  context?: { limitations?: string[] }
): Promise<Beat[] | null> {
  if (directorExternalProcessingBlocker(auth)) return null;
  if (!validPlan(plan) || !strings(facts) || !facts.length) return null;
  if (context?.limitations !== undefined && (!Array.isArray(context.limitations) || !context.limitations.every(nonempty)))
    return null;
  const limitations = context?.limitations?.length ? context.limitations.join("；") : "";
  const decisionLines = directorDecisionLines(plan.directorDecisions);
  const system = `你是墨痕的创作编导。基于给定的真实历史材料和一个选定的讲故事方案，生成这部短作品的分镜章节。
铁律：1. 只能使用材料里的事实，禁止新增任何年份、地名、人物、关系、事件；2. 每章给出 title（标题）、narration（旁白，2-3句话，纪录片口吻，只讲有据内容）、visual（画面建议，1句，基于材料里的对象）、directorTimecodeMs（导演时码，毫秒，从0递增，各章间隔约5000-15000）、provenanceRefs（每项必须是「真实材料」编号列表中的编号字符串，如 "[0]" 或 "[1]"；服务端据此精确解析为该条完整原文事实，禁止抄写整条原文、截断、改写或自编标识符）；3. 共 3-5 章；时码是播放时间，不是历史年代。4. 必须继承选定方案的 H2 七项导演取舍（D1—D7）与 H1 限制，不得改变历史意义或越界补证；缺依据处保留未知。5. 只输出 JSON：{"beats":[{"title":"...","narration":"...","visual":"...","directorTimecodeMs":0,"provenanceRefs":["[0]"]}]}，不要多余文字。`;

  const user = `真实材料：\n${facts.map((f, i) => `[${i}] ${f}`).join("\n")}\n\n选定方案：${plan.angle}\n结构要点：${plan.points.join("；")}\n适用母题：${plan.motif ?? "未提供"}\n\nH1 限制（同一快照，必须遵守）：${limitations || "未提供限制（按未知保留，不得补为已证）"}\n\nH2 导演七项取舍（D1—D7，下游同版本继承）：\n${decisionLines.length ? decisionLines.join("\n") : "未提供结构化 D1—D7（按未知保留，不得据此宣称已确认）"}`;
  const text = await callLlm(system, user, 0.7, auth, "llm_director_h3");
  if (!text) return null;
  return parseBeatCandidates(parseJson(text), facts);
}

/** 旁白 AI 优化：只润色措辞/口吻/节奏，绝不新增或篡改事实（复用 DeepSeek + 事实护栏）。 */
export async function suggestNarration(narration: string, auth?: unknown): Promise<string | null> {
  if (directorExternalProcessingBlocker(auth)) return null;
  const system = `你是墨痕的旁白润色助手。只润色措辞、语气、节奏，使旁白更像纪录片口吻。
铁律：1. 绝不新增任何年份、地名、人名、关系、事件、数字；2. 绝不删改或替换既有事实表述；3. 只调整语序、用词、标点与口吻。4. 只输出润色后的旁白文本，不要任何解释或引号。`;
  const text = await callLlm(system, `原始旁白：${narration}`, 0.4, auth, "llm_narration_suggest");
  return text && text.trim() ? text.trim() : null;
}

// ---------- 作品四面板（API-X01）：故事结构 / 画面风格 / 配音旁白 / 背景音乐 ----------
export interface WorkPanelStoryStructure {
  title: string;
  timecode: string;
  visual: string;
}
export interface WorkPanels {
  storyStructure: WorkPanelStoryStructure[];
  visualStyle: { style: string; palette: string; shot: string };
  voiceover: { full: string; note: string };
  soundtrack: { plan: string; note: string };
}

function formatTimecode(ms: number): string {
  const totalSec = Math.round(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * 生成作品四面板：故事结构 + 旁白 从 beats 直接提炼（不另调 LLM），
 * 画面风格 + 背景音乐 由 LLM 基于导演方案与真实材料生成（克制、不编造）。
 */
export async function generateWorkPanels(
  plan: DirectorPlan,
  facts: string[],
  beats: Beat[],
  auth?: unknown
): Promise<WorkPanels | null> {
  if (directorExternalProcessingBlocker(auth)) return null;
  const storyStructure = beats.map((b) => ({
    title: b.title,
    timecode: formatTimecode(b.directorTimecodeMs),
    visual: b.visual,
  }));
  const fullNarration = beats.map((b) => b.narration).filter(Boolean).join("\n\n");

  const system = `你是墨痕的视觉与音乐导演。基于给定的导演方案和真实材料，为一部短纪录片式历史作品设计画面风格与背景音乐方案。
铁律：1. 禁止新增任何年份、地名、人物、关系、事件；2. 画面风格要克制、真实，符合历史纪录片的质感；3. 音乐方案必须诚实——无版权音乐就建议"静音 + 环境声"，不得虚构可用的音乐曲目；4. 所有字符串值内禁止出现英文双引号（"），需要引用时使用中文引号「」；5. 精简表达，每个字段不超过 80 字，必须完整闭合 JSON 的所有花括号，不得截断。
只输出 JSON：{"visualStyle":{"style":"...","palette":"...","shot":"..."},"soundtrack":{"plan":"...","note":"..."}}，不要多余文字。`;

  const user = `导演方案：${plan.angle}\n真实材料：\n${facts.map((f) => "- " + f).join("\n")}`;
  const text = await callLlm(system, user, 0.6, auth, "llm_work_panels");
  if (!text) return null;
  const parsed = parseJson(text) as {
    visualStyle?: { style?: string; palette?: string; shot?: string };
    soundtrack?: { plan?: string; note?: string };
  } | null;
  if (!parsed?.visualStyle || !parsed?.soundtrack) return null;

  return {
    storyStructure,
    visualStyle: {
      style: String(parsed.visualStyle.style ?? ""),
      palette: String(parsed.visualStyle.palette ?? ""),
      shot: String(parsed.visualStyle.shot ?? ""),
    },
    voiceover: {
      full: fullNarration,
      note: "旁白为文字版；语音合成能力尚未接入，当前仅可阅读。",
    },
    soundtrack: {
      plan: String(parsed.soundtrack.plan ?? ""),
      note: String(parsed.soundtrack.note ?? ""),
    },
  };
}

// ---------- 探索页「AI 动态图见」（API-X02）：从检索材料生成关系图 ----------
export interface InsightGraphNode {
  id: string;
  label: string;
  type: string;
}
export interface InsightGraphEdge {
  from: string;
  to: string;
  label: string;
  source: string;
}
export interface InsightGraph {
  nodes: InsightGraphNode[];
  edges: InsightGraphEdge[];
}

/** 基于检索到的真实材料，用 LLM 提取实体与关系，生成可溯源的关系图（不新增事实）。 */
export async function generateInsightView(question: string, auth?: unknown): Promise<InsightGraph | null> {
  if (directorExternalProcessingBlocker(auth)) return null;
  const { decision } = await runResearch(question);
  const materials = decision.materials ?? [];
  if (!materials.length) return null;

  const system = `你是墨痕的知识图谱生成器。基于给定的真实材料，提取实体和它们之间的关系，生成一个关系图。
铁律：1. 只使用材料里出现的事实，禁止新增任何实体或关系；2. 同义实体要归一（如"普济桥"与"普济"合并为"普济桥"）；3. 每条关系必须标注它的来源出处；4. 关系标签用简短中文短语。
只输出 JSON：{"nodes":[{"id":"..","label":"..","type":"bridge|temple|place|waterway|person|event|other"}],"edges":[{"from":"..","to":"..","label":"..","source":".."}]}，from/to 用节点 id，不要多余文字。`;

  const user = `真实材料：\n${materials
    .map((m) => "- " + m.snippet + "（出处：" + m.sourceRef + "）")
    .join("\n")}`;
  const text = await callLlm(system, user, 0.3, auth, "llm_insight_view");
  if (!text) return null;
  const parsed = parseJson(text) as { nodes?: InsightGraphNode[]; edges?: InsightGraphEdge[] } | null;
  if (!parsed?.nodes?.length) return null;
  return {
    nodes: parsed.nodes.map((n) => ({
      id: String(n.id),
      label: String(n.label),
      type: String(n.type || "other"),
    })),
    edges: Array.isArray(parsed.edges)
      ? parsed.edges.map((e) => ({
          from: String(e.from),
          to: String(e.to),
          label: String(e.label),
          source: String(e.source || ""),
        }))
      : [],
  };
}
