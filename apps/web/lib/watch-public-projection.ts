// apps/web/lib/watch-public-projection.ts
//
// 公开 WATCH 内容投影（服务端白名单，STC-05 联 STC-03 / Batch-16 / REMEDIATION §3）。
//
// 匿名读者只能看到面向读者的字段：章节 title / narration / visual / directorTimecodeMs /
// 清理后的 provenanceRefs，以及已核权利的作品媒体目录（media，只保留白名单字段）。
// 内部标识不出现在公开响应里：read_unit: / projection: / asset: 等命名空间 ID、UUID、
// @修订串、私有原件文件名以及「私有原件证据候选 / read unit / evidence」等内部标签。
// 内容清洗后没有读者可读的出处时，直接省略 provenanceRefs（前端诚实显示未提供可读出处），
// 不补造、不猜测、不把内部编号当成品。

const UUID_PATTERN = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?:@[A-Za-z0-9._~:-]+)?/gi;
const NAMESPACED_ID = /\b[A-Za-z][A-Za-z0-9_]{1,40}:[A-Za-z0-9._~-]+(?:@[A-Za-z0-9._~:-]+)?/g;
const REVISION_AT = /@[A-Za-z0-9._~:-]+/g;
const FILE_NAME = /[^\s/\\|·,，;；:：()（）[\]【】"'<>]+\.(?:pdf|jpe?g|png|tiff?|webp|bmp|gif|txt|md|csv|json|docx?|xlsx?|pptx?|zip|rar|7z|xml|html?|mht)(?=$|[\s/\\|·,，;；:：()（）[\]【】"'<>])/gi;

/** 段落开头即为内部标签（原件/读单元/证据/项目资产等），整段不属于读者可读出处。 */
const INTERNAL_SEGMENT_HEAD = /^(?:private\s+original|studio\s+project\s+asset|read\s+unit|evidence|original|private[_-][a-z][a-z_-]*|read[_-]unit|projection|asset|source[_-]version|raw[_-]item)\b|^(?:私有原件|私有证据|原件证据|L1\s*阅读定位)/i;

function dropUnbalancedBrackets(text: string): string {
  let depth = 0;
  let out = "";
  for (const ch of text) {
    if (ch === "（" || ch === "(") {
      depth++;
      out += ch;
    } else if (ch === "）" || ch === ")") {
      if (depth > 0) {
        depth--;
        out += ch;
      } else {
        out += " ";
      }
    } else {
      out += ch;
    }
  }
  while (depth > 0) {
    const index = Math.max(out.lastIndexOf("（"), out.lastIndexOf("("));
    if (index < 0) break;
    out = `${out.slice(0, index)} ${out.slice(index + 1)}`;
    depth--;
  }
  return out.replace(/\s+/g, " ").trim();
}

function cleanProvenanceSegment(segment: string): string {
  let value = segment.trim();
  if (!value) return "";
  if (INTERNAL_SEGMENT_HEAD.test(value)) return "";
  value = value
    .replace(UUID_PATTERN, " ")
    .replace(NAMESPACED_ID, " ")
    .replace(FILE_NAME, " ")
    .replace(REVISION_AT, " ")
    .replace(/[（(]\s*[)）]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s·/\\|:：,，;；、@\[\]【】"'<>-]+/, "")
    .replace(/[\s·/\\|:：,，;；、@\[\]【】"'<>-]+$/, "")
    .trim();
  value = dropUnbalancedBrackets(value).replace(/^[\s·/\\|:：,，;；、@\[\]【】"'<>-]+/, "")
    .replace(/[\s·/\\|:：,，;；、@\[\]【】"'<>-]+$/, "").trim();
  if (!value) return "";
  // 清理后只剩单个内部代号（如 e065f45a / r1 / e1）不算读者可读出处；
  // 保留中文、至少两个英文词的读者文本或足够长的馆藏编号。
  if (!/[\u4e00-\u9fff]/.test(value) && !/[A-Za-z]{2,}/.test(value) && !/\d{3,}/.test(value)) return "";
  if (!/[\u4e00-\u9fff]/.test(value) && !/\s/.test(value) && !/^https?:\/\//i.test(value) && !/\d{5,}/.test(value)) return "";
  return value;
}

/** 把一条原始出处（事实串或来源标签）清洗为读者可读文本；无读者内容时返回 null。 */
export function readerProvenanceRef(raw: string): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (!value) return null;
  const fact = /^([\s\S]*?)（出处：([\s\S]+)）$/.exec(value);
  const sourcePart = fact ? fact[2] : value;
  const segments = sourcePart
    .split(/\s*[·|]\s*|\s+\/\s+|\s+—\s+|\s+-\s+/)
    .map(cleanProvenanceSegment)
    .filter((segment) => segment.length > 0);
  if (!segments.length) return null;
  return segments.join(" · ");
}

/**
 * 面向读者的正文（标题/旁白/画面说明）内嵌的「（出处：…）」著录：
 * 出处部分可读时替换为清洗后的读者来源；仅有内部标识时整段移除，
 * 再把残留的命名空间 ID / UUID / 内部文件名清零，绝不把内部编号当成品。
 */
export function scrubEmbeddedProvenance(text: string): string {
  if (typeof text !== "string") return "";
  let value = text;
  const replaceSource = (match: string, inner: string): string => {
    const cleaned = readerProvenanceRef(`（出处：${inner}）`);
    return cleaned ? `（出处：${cleaned}）` : "";
  };
  value = value
    .replace(/（出处：([\s\S]*?)）/g, replaceSource)
    .replace(/\(出处：([\s\S]*?)\)/g, replaceSource);
  value = value
    .replace(UUID_PATTERN, " ")
    .replace(NAMESPACED_ID, " ")
    .replace(FILE_NAME, " ")
    .replace(REVISION_AT, " ");
  return value
    .replace(/[ \t]+/g, " ")
    .replace(/[ \t]+（/g, "（")
    .replace(/（\s*）/g, "")
    .replace(/[ \t]+([，。；：、])/g, "$1")
    .trim();
}

function projectBeat(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const beat = raw as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  if (typeof beat.title === "string") out.title = scrubEmbeddedProvenance(beat.title);
  if (typeof beat.narration === "string") out.narration = scrubEmbeddedProvenance(beat.narration);
  if (typeof beat.visual === "string") out.visual = scrubEmbeddedProvenance(beat.visual);
  if (typeof beat.directorTimecodeMs === "number" && Number.isFinite(beat.directorTimecodeMs)) {
    out.directorTimecodeMs = beat.directorTimecodeMs;
  }
  if (Array.isArray(beat.provenanceRefs)) {
    const refs: string[] = [];
    for (const rawRef of beat.provenanceRefs) {
      if (typeof rawRef !== "string") continue;
      const cleaned = readerProvenanceRef(rawRef);
      if (cleaned && !refs.includes(cleaned)) refs.push(cleaned);
    }
    if (refs.length > 0) out.provenanceRefs = refs;
  }
  return out;
}

const MEDIA_FIELDS = ["asset_id", "kind", "title", "license", "rights_status", "src", "caption"] as const;
const MEDIA_PROVENANCE_FIELDS = [
  "work_title",
  "edition",
  "catalog_no",
  "page_no",
  "held_by",
  "content_sha256",
  "source_url",
] as const;

function projectMedia(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const media = raw as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const field of MEDIA_FIELDS) {
    if (typeof media[field] === "string") out[field] = media[field];
  }
  if (media.provenance && typeof media.provenance === "object" && !Array.isArray(media.provenance)) {
    const source = media.provenance as Record<string, unknown>;
    const provenance: Record<string, string | number> = {};
    for (const field of MEDIA_PROVENANCE_FIELDS) {
      const value = source[field];
      if (typeof value === "string" || (typeof value === "number" && Number.isFinite(value))) {
        provenance[field] = value;
      }
    }
    if (Object.keys(provenance).length > 0) out.provenance = provenance;
  }
  return Object.keys(out).length > 0 ? out : null;
}

/**
 * 公开 WATCH 内容字符串投影：只保留读者可见的 beats 与已核权利 media。
 * 非 JSON 或非对象输入按空内容返回，避免原样透传未知内部结构。
 */
export function projectWatchPublicContent(contentJson: string): string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(contentJson || "{}");
  } catch {
    return "{}";
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return "{}";
  const content = parsed as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  if (Array.isArray(content.beats)) {
    out.beats = content.beats
      .map(projectBeat)
      .filter((beat): beat is Record<string, unknown> => beat !== null);
  }
  if (Array.isArray(content.media)) {
    const media = content.media
      .map(projectMedia)
      .filter((item): item is Record<string, unknown> => item !== null);
    if (media.length > 0) out.media = media;
  }
  return JSON.stringify(out);
}

/**
 * 公开 WATCH 的 `studio_beats` 投影：该列是 studio.work_revisions.beats 原文，
 * 目录/详情接口若原样透传会带出内部出处（私有原件文件名/read unit/UUID 等）。
 * 与 content.beats 同口径白名单输出；非 JSON 数组按 null 返回（不原样透传）。
 */
export function projectWatchPublicStudioBeats(raw: string | null | undefined): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  let list: unknown[] | null = null;
  if (Array.isArray(parsed)) list = parsed;
  else if (parsed && typeof parsed === "object" && Array.isArray((parsed as Record<string, unknown>).beats)) {
    list = (parsed as Record<string, unknown>).beats as unknown[];
  }
  if (!list) return null;
  const beats = list.map(projectBeat).filter((beat): beat is Record<string, unknown> => beat !== null);
  return JSON.stringify(beats);
}
