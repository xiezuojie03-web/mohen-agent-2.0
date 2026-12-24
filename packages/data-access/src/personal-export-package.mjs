/**
 * PER-022 / PD-02 个人数据导出包内容构建（Manifest + 分类文件）。
 *
 * 依据：B3 §11.7.13（用户自选类别；ZIP 容器；按类型 Markdown/JSON/CSV/合法原始格式；
 * Manifest 记录类别、范围、源 Revision、生成时间、排除项及原因、完整性摘要；
 * 来源业务对象仅输出 TypedRef@Revision 与可公开来源摘要，不复制源原件/他人数据/未授权内容）。
 *
 * 约束：
 * - 只序列化当前 Principal 自己的 Personal 域对象；源对象仅引用；
 * - Manifest 不含正文，可用于最小审计与回执；
 * - 所有文件与摘要确定性生成，便于复核完整性。
 */
import { createHash } from 'node:crypto';

export const PERSONAL_EXPORT_VALIDITY_DAYS = 7;
export const PERSONAL_DATA_RIGHTS_POLICY_VERSION = 'personal-data-rights-v1';
export const PERSONAL_EXPORT_SCHEMA_VERSION = '1.0';
export const PERSONAL_EXPORT_MAX_PACKAGE_BYTES = 25 * 1024 * 1024;

export const PERSONAL_EXPORT_CATEGORIES = Object.freeze([
  Object.freeze({
    key: 'profile',
    label: '个人资料与主体映射',
    description: '当前 Principal 的主体状态与账户映射（来自身份映射表，不含登录凭据）。',
    formats: Object.freeze(['json']),
  }),
  Object.freeze({
    key: 'preferences',
    label: '账号级偏好与变更记录',
    description: '账号级偏好当前值（audio_muted / proactive_hints_enabled / prompt_types）与变更事件。',
    formats: Object.freeze(['json', 'csv']),
  }),
  Object.freeze({
    key: 'saves',
    label: '收藏与稍后读（引用）',
    description: '你明确保存的 TypedRef@Revision 收藏关系，不含源对象正文。',
    formats: Object.freeze(['json', 'csv']),
  }),
  Object.freeze({
    key: 'collections',
    label: '专题集与条目',
    description: '你的私有专题集及其中的引用条目。',
    formats: Object.freeze(['json']),
  }),
  Object.freeze({
    key: 'action_notes',
    label: '研究记录（札记）',
    description: '你针对精确作品修订撰写的札记正文与目标引用。',
    formats: Object.freeze(['markdown', 'json']),
  }),
  Object.freeze({
    key: 'tags',
    label: '标签与关联',
    description: '你的私有标签及它们与收藏/专题集/札记的关联。',
    formats: Object.freeze(['json']),
  }),
  Object.freeze({
    key: 'grants',
    label: '个人数据授权记录',
    description: '你对 Agent/服务的 PersonalDataGrant 申请、状态与最小消费审计。',
    formats: Object.freeze(['json', 'csv']),
  }),
  Object.freeze({
    key: 'source_references',
    label: '来源对象引用（TypedRef@Revision）',
    description: '你的 Personal 记录所引用的来源业务对象修订标识与最小摘要；不复制 Studio/EXP/WATCH/Knowledge/World 原件。',
    formats: Object.freeze(['json']),
  }),
  Object.freeze({
    key: 'personal_experience',
    label: '个人体验：兴趣脉络、继续体验索引与旅程',
    description: '你本人确认的兴趣主题/候选/关系、继续体验 Resume 索引、个人旅程与领域事件（P-03）；只含你名下的 Personal 自有记录。',
    formats: Object.freeze(['json']),
  }),
  Object.freeze({
    key: 'personal_copies',
    label: '个人副本（Studio 显式复制）',
    description: '你明确复制为独立个人资产的 Studio 研究专题集/研读笔记副本（B3 §11.7.14），含复制时精确来源修订、内容快照、权利快照与来源谱系；不等于源项目资产。',
    formats: Object.freeze(['json']),
  }),
]);

export const PERSONAL_EXPORT_CATEGORY_KEYS = Object.freeze(PERSONAL_EXPORT_CATEGORIES.map((item) => item.key));

// 固定排除项：每次导出都写入 Manifest，说明权利边界。
export const PERSONAL_EXPORT_EXCLUSIONS = Object.freeze([
  Object.freeze({
    key: 'studio_source_assets',
    reason: 'SOURCE_ASSET_EXCLUDED',
    detail: '不复制 Studio 项目原件、研究任务原始材料、作品正文或证据链；只输出 TypedRef@Revision 与最小来源摘要。',
  }),
  Object.freeze({
    key: 'exp_watch_knowledge_world_assets',
    reason: 'SOURCE_ASSET_EXCLUDED',
    detail: '不复制 EXP/WATCH/Knowledge/World 源资产原件、私有媒资字节或未公开内容；只输出引用与来源摘要。',
  }),
  Object.freeze({
    key: 'other_principals_data',
    reason: 'OTHER_PRINCIPAL_EXCLUDED',
    detail: '其他 Principal / 其他账户的个人资料、收藏、札记、偏好、授权与导出记录不在你的导出范围。',
  }),
  Object.freeze({
    key: 'unauthorized_source_assets',
    reason: 'UNAUTHORIZED_EXCLUDED',
    detail: '你无权导出的受限或未授权源资产不会被复制或打包。',
  }),
  Object.freeze({
    key: 'soft_deleted_objects',
    reason: 'DELETED_BY_USER',
    detail: '已删除/已移除的 Personal 对象不在导出包内（仅导出当前有效记录）。',
  }),
  Object.freeze({
    key: 'audit_internal_receipts',
    reason: 'INTERNAL_AUDIT_NOT_BULK_EXPORTED',
    detail: '内部幂等写入回执、删除回执与保留持有标记属最小操作审计，不随导出包批量复制。',
  }),
]);

// 当前服务不保存、因而无可导出数据的类别：诚实列在预览/Manifest，不伪造空类别为“已导出”。
export const PERSONAL_EXPORT_UNAVAILABLE_CATEGORIES = Object.freeze([
  Object.freeze({
    key: 'conversation_sessions',
    label: '对话/会话记录',
    reason: 'NO_STORED_DATA',
    detail: '当前墨痕服务不保存账号级对话/会话记录，因此没有可导出的会话数据。',
  }),
  Object.freeze({
    key: 'uploads_and_copies',
    label: '个人上传资料',
    reason: 'NO_STORED_DATA',
    detail: '当前 Personal 域没有已登记的个人上传资料存储，无可导出数据；Studio 显式复制形成的个人副本见「个人副本（Studio 显式复制）」类别。',
  }),
]);

function sortValue(value) {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value).sort()) out[key] = sortValue(value[key]);
    return out;
  }
  return value;
}

export function canonicalJson(value) {
  return JSON.stringify(sortValue(value ?? null));
}

export function sha256Hex(value) {
  const input = Buffer.isBuffer(value) ? value : Buffer.from(String(value), 'utf8');
  return createHash('sha256').update(input).digest('hex');
}

export function digestOf(value) {
  return sha256Hex(canonicalJson(value));
}

function csvCell(value) {
  if (value === null || value === undefined) return '';
  const text = typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv(headers, rows) {
  const lines = [headers.map(csvCell).join(',')];
  for (const row of rows) lines.push(headers.map((header) => csvCell(row[header])).join(','));
  return lines.join('\r\n') + '\r\n';
}

function jsonFile(value) {
  return JSON.stringify(value, null, 2) + '\n';
}

function normalizeCategories(categories) {
  if (!Array.isArray(categories)) throw new Error('TYPED_REF_INVALID');
  const known = new Set(PERSONAL_EXPORT_CATEGORY_KEYS);
  const unique = [];
  for (const item of categories) {
    if (typeof item !== 'string' || !known.has(item)) throw new Error('TYPED_REF_INVALID');
    if (!unique.includes(item)) unique.push(item);
  }
  if (unique.length === 0) throw new Error('TYPED_REF_INVALID');
  return unique;
}

export function normalizeExportCategories(categories) {
  return normalizeCategories(categories).sort();
}

function tagAssignmentShape(item) {
  return { id: item.id, tagId: item.tagId, targetType: item.targetType, targetId: item.targetId };
}

function buildSourceReferences(data) {
  const map = new Map();
  const add = (ref, from) => {
    if (!ref || typeof ref.sourceType !== 'string' || typeof ref.sourceId !== 'string'
      || typeof ref.sourceRevision !== 'string') return;
    if (!ref.sourceType || !ref.sourceId || !ref.sourceRevision) return;
    const key = `${ref.sourceType}\u0000${ref.sourceId}\u0000${ref.sourceRevision}`;
    const existing = map.get(key) ?? {
      sourceType: ref.sourceType,
      sourceId: ref.sourceId,
      sourceRevision: ref.sourceRevision,
      referencedBy: [],
    };
    if (!existing.referencedBy.includes(from)) existing.referencedBy.push(from);
    map.set(key, existing);
  };
  for (const save of data.saves ?? []) add(save, 'saves');
  for (const item of data.collectionItems ?? []) add(item, 'collections');
  for (const note of data.notes ?? []) {
    add({
      sourceType: note.targetSourceType,
      sourceId: note.targetSourceId,
      sourceRevision: note.targetSourceRevision,
    }, 'action_notes');
  }
  for (const ref of data.referenceSources ?? []) add(ref, ref.from ?? 'source');
  for (const copy of data.copies ?? []) {
    add({ sourceType: copy.sourceType, sourceId: copy.sourceId, sourceRevision: copy.sourceRevision }, 'copies');
  }
  return [...map.values()]
    .map((ref) => ({ ...ref, referencedBy: ref.referencedBy.sort() }))
    .sort((a, b) => `${a.sourceType}|${a.sourceId}|${a.sourceRevision}`.localeCompare(`${b.sourceType}|${b.sourceId}|${b.sourceRevision}`));
}

function categoryEntries(category, data, context) {
  const files = [];
  const add = (path, content) => files.push({ path, content });
  if (category === 'profile') {
    add('profile/profile.json', jsonFile(data.profile));
  } else if (category === 'preferences') {
    const preferences = data.preferences ?? { current: null, events: [] };
    add('preferences/preferences.json', jsonFile(preferences));
    add('preferences/change-events.csv', toCsv(
      ['eventId', 'changeSource', 'rowVersion', 'changedAt', 'audioMuted', 'proactiveHintsEnabled', 'researchSuggestion', 'generalProactive', 'restoredFromVersion'],
      (preferences.events ?? []).map((event) => ({
        eventId: event.eventId,
        changeSource: event.changeSource,
        rowVersion: event.rowVersion,
        changedAt: event.changedAt,
        audioMuted: event.afterState?.audio_muted,
        proactiveHintsEnabled: event.afterState?.proactive_hints_enabled,
        researchSuggestion: event.afterState?.prompt_types?.research_suggestion,
        generalProactive: event.afterState?.prompt_types?.general_proactive,
        restoredFromVersion: event.restoredFromVersion,
      })),
    ));
  } else if (category === 'saves') {
    add('saves/saves.json', jsonFile({ saves: data.saves ?? [] }));
    add('saves/saves.csv', toCsv(
      ['id', 'sourceType', 'sourceId', 'sourceRevision', 'relationType', 'status', 'labelSnapshot', 'rowVersion', 'createdAt', 'updatedAt'],
      data.saves ?? [],
    ));
  } else if (category === 'collections') {
    const itemsByCollection = new Map();
    for (const item of data.collectionItems ?? []) {
      const list = itemsByCollection.get(item.collectionId) ?? [];
      list.push(item);
      itemsByCollection.set(item.collectionId, list);
    }
    add('collections/collections.json', jsonFile({
      collections: (data.collections ?? []).map((collection) => ({
        ...collection,
        items: itemsByCollection.get(collection.id) ?? [],
      })),
    }));
  } else if (category === 'action_notes') {
    add('action_notes/notes.json', jsonFile({ notes: data.notes ?? [] }));
    const lines = ['# 研究记录（札记）', ''];
    for (const note of data.notes ?? []) {
      lines.push(`## ${note.noteTitle || '（未命名札记）'}`, '');
      lines.push(`- 札记 ID：${note.id}`);
      lines.push(`- 目标引用：${note.targetSourceType}@${note.targetSourceId}/${note.targetSourceRevision}`);
      lines.push(`- 状态：${note.noteStatus} · 版本：${note.rowVersion}`);
      lines.push(`- 创建：${note.createdAt} · 更新：${note.updatedAt}`, '');
      lines.push(note.noteBody ?? '', '');
    }
    if ((data.notes ?? []).length === 0) lines.push('当前账号没有研究记录（札记）。', '');
    add('action_notes/notes.md', lines.join('\n'));
  } else if (category === 'tags') {
    add('tags/tags.json', jsonFile({
      tags: data.tags ?? [],
      assignments: (data.tagAssignments ?? []).map(tagAssignmentShape),
    }));
  } else if (category === 'grants') {
    add('grants/grants.json', jsonFile({ grants: data.grants ?? [], events: data.grantEvents ?? [] }));
    add('grants/grant-events.csv', toCsv(
      ['eventId', 'eventType', 'purposeCode', 'action', 'requestRef', 'occurredAt', 'policyVersion'],
      data.grantEvents ?? [],
    ));
  } else if (category === 'source_references') {
    add('source_references/source-references.json', jsonFile({
      policy: 'REFERENCES_ONLY',
      note: '仅输出 TypedRef@Revision 与引用来源类别；不复制 Studio/EXP/WATCH/Knowledge/World 源资产原件。',
      references: context.sourceReferences,
    }));
  } else if (category === 'personal_copies') {
    add('personal_copies/copies.json', jsonFile({
      policy: 'INDEPENDENT_PERSONAL_COPY',
      note: 'Studio 显式复制的独立个人副本：含复制时来源 TypedRef@Revision、内容快照、权利快照与来源谱系；删除副本不删除 Studio 源对象。',
      copies: data.copies ?? [],
    }));
  } else if (category === 'personal_experience') {
    const experience = data.personalExperience ?? {};
    add('personal_experience/interest-topics.json', jsonFile({ topics: experience.interestTopics ?? [] }));
    add('personal_experience/interest-candidates.json', jsonFile({ candidates: experience.interestCandidates ?? [] }));
    add('personal_experience/interest-relations.json', jsonFile({ relations: experience.interestRelations ?? [] }));
    add('personal_experience/resume-items.json', jsonFile({ resumeItems: experience.resumeItems ?? [] }));
    add('personal_experience/journeys.json', jsonFile({ journeys: experience.journeys ?? [] }));
    add('personal_experience/domain-events.json', jsonFile({
      note: 'P-03 领域事件为本人 Personal 域事件日志；不替代授权事件或生产执行回执。',
      domainEvents: experience.domainEvents ?? [],
    }));
  }
  return files;
}

function itemCountOf(category, data, context) {
  switch (category) {
    case 'profile': return data.profile ? 1 + (data.profile.accountMappings?.length ?? 0) : 0;
    case 'preferences': return (data.preferences?.current ? 1 : 0) + (data.preferences?.events?.length ?? 0);
    case 'saves': return data.saves?.length ?? 0;
    case 'collections': return data.collections?.length ?? 0;
    case 'action_notes': return data.notes?.length ?? 0;
    case 'tags': return data.tags?.length ?? 0;
    case 'grants': return (data.grants?.length ?? 0) + (data.grantEvents?.length ?? 0);
    case 'source_references': return context.sourceReferences.length;
    case 'personal_copies': return data.copies?.length ?? 0;
    case 'personal_experience': {
      const experience = data.personalExperience ?? {};
      return (experience.interestTopics?.length ?? 0)
        + (experience.interestCandidates?.length ?? 0)
        + (experience.interestRelations?.length ?? 0)
        + (experience.resumeItems?.length ?? 0)
        + (experience.journeys?.length ?? 0)
        + (experience.domainEvents?.length ?? 0);
    }
    default: return 0;
  }
}

export function buildExportPackage(input) {
  const categories = normalizeCategories(input.categories);
  const generatedAt = input.generatedAt ?? new Date().toISOString();
  const expiresAt = input.expiresAt;
  const data = input.data ?? {};
  const sourceReferences = buildSourceReferences(data);
  const context = { sourceReferences };

  const files = [];
  const scopeCategories = [];
  for (const key of categories) {
    const meta = PERSONAL_EXPORT_CATEGORIES.find((item) => item.key === key);
    const entries = categoryEntries(key, data, context);
    for (const entry of entries) files.push(entry);
    scopeCategories.push({
      key,
      label: meta.label,
      formats: [...meta.formats],
      itemCount: itemCountOf(key, data, context),
    });
  }

  const readme = [
    '# 墨痕个人数据导出包',
    '',
    `导出 ID：${input.exportId}`,
    `生成时间：${generatedAt}`,
    `有效期至：${expiresAt}（默认 ${PERSONAL_EXPORT_VALIDITY_DAYS} 天，可提前撤销；到期或撤销后服务端临时副本会被清理）`,
    `策略版本：${PERSONAL_DATA_RIGHTS_POLICY_VERSION}`,
    '',
    '## 包含类别',
    ...scopeCategories.map((item) => `- ${item.label}（${item.key}）：${item.itemCount} 项；格式 ${item.formats.join('/')}`),
    '',
    '## 排除项与原因',
    ...PERSONAL_EXPORT_EXCLUSIONS.map((item) => `- [${item.reason}] ${item.detail}`),
    ...PERSONAL_EXPORT_UNAVAILABLE_CATEGORIES.map((item) => `- [${item.reason}] ${item.label}：${item.detail}`),
    '',
    '## 完整性',
    'manifest.json 记录每个文件的 SHA-256 与字节数；下载回执与操作审计保存在服务端。',
    '',
  ].join('\n');
  files.push({ path: 'README.md', content: readme });

  const fileSummaries = files
    .map((file) => {
      const bytes = Buffer.from(file.content, 'utf8');
      return { path: file.path, bytes: bytes.length, sha256: sha256Hex(bytes) };
    })
    .sort((a, b) => a.path.localeCompare(b.path));

  const omittedCategories = PERSONAL_EXPORT_CATEGORY_KEYS
    .filter((key) => !categories.includes(key))
    .map((key) => ({ key, reason: 'NOT_SELECTED' }));

  const manifest = {
    schemaVersion: PERSONAL_EXPORT_SCHEMA_VERSION,
    exportId: input.exportId,
    generatedAt,
    validityDays: PERSONAL_EXPORT_VALIDITY_DAYS,
    expiresAt,
    policyVersion: PERSONAL_DATA_RIGHTS_POLICY_VERSION,
    principal: { principalId: data.principal?.principalId ?? input.principalId },
    scope: {
      categories: scopeCategories,
      omittedCategories,
      sourceReferences: sourceReferences.length,
      exclusions: PERSONAL_EXPORT_EXCLUSIONS.map((item) => ({ ...item })),
      unavailableCategories: PERSONAL_EXPORT_UNAVAILABLE_CATEGORIES.map((item) => ({ ...item })),
    },
    sourceRevisions: sourceReferences.map((ref) => ({
      sourceType: ref.sourceType,
      sourceId: ref.sourceId,
      sourceRevision: ref.sourceRevision,
      referencedBy: ref.referencedBy,
    })),
    files: fileSummaries,
    integrity: {
      algorithm: 'SHA-256',
      digestScope: 'all files except manifest.json',
      files: Object.fromEntries(fileSummaries.map((file) => [file.path, file.sha256])),
    },
  };

  return {
    categories,
    scope: manifest.scope,
    exclusions: manifest.scope.exclusions,
    manifest,
    files: [...files, { path: 'manifest.json', content: jsonFile(manifest) }],
  };
}
