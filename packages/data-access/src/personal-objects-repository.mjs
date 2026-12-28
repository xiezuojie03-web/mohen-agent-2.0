/**
 * G3 个人对象服务 —— PersonalSave / PersonalCollection / PersonalActionNote / Tag。
 *
 * 施工依据：B3 V1.15 §11.7.4（typed ref、公共字段与写入规则、四类对象、Revision 与源对象失效）、
 *           §11.7.6（RLS/GRANT）、§11.7.7.2/§11.7.7.5（API、幂等、CAS）；PLAN V1.72 §12.4—§12.6。
 *
 * 约束：
 * - 只保存 typed ref、精确 Revision 与必要摘要，不复制源作品/知识正文；
 * - Owner 只来自可信 Session → Principal，不接受客户端 principal_id；
 * - 主对象删除为软删除（deleted_at/status），关系行（专题集条目、标签关联）解除即删行；
 * - 所有可变对象更新走 expected_version CAS，冲突 409，不覆盖较新状态。
 */
import { createHash } from 'node:crypto';
import { createAppTransaction } from './app-transaction.mjs';

const MAX_LIST = 200;

function digestOf(value) {
  return createHash('sha256').update(JSON.stringify(value ?? null)).digest('hex');
}

async function principalOf(client) {
  const { rows } = await client.query(
    'select principal_id::text as principal_id from identity.ensure_current_principal()',
  );
  if (!rows[0]?.principal_id) throw new Error('IDENTITY_NOT_READY');
  return rows[0].principal_id;
}

async function replayOrCreate(client, { endpoint, idempotencyKey, digest, resourceType, load }, create) {
  if (!idempotencyKey) return { ...(await create()), replayed: false };
  const { rows } = await client.query(
    'select request_digest, resource_type, resource_id::text as resource_id ' +
    'from personal.write_receipts where endpoint = $1 and idempotency_key = $2::uuid',
    [endpoint, idempotencyKey],
  );
  if (rows.length) {
    if (rows[0].request_digest !== digest) throw new Error('IDEMPOTENCY_KEY_REUSED');
    const loaded = load ? await load(rows[0].resource_id) : {};
    return { ...loaded, id: rows[0].resource_id, resourceType: rows[0].resource_type, replayed: true };
  }
  const created = await create();
  await client.query(
    'insert into personal.write_receipts (principal_id, endpoint, idempotency_key, request_digest, resource_type, resource_id) ' +
    'values (identity.current_app_principal_id(), $1, $2::uuid, $3, $4, $5::uuid) on conflict do nothing',
    [endpoint, idempotencyKey, digest, created.resourceType ?? resourceType, created.id],
  );
  return { ...created, replayed: false };
}

function normalizeTagName(name) {
  return name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('zh-CN');
}

// B3 §11.7.14：引用/收藏/札记每次读取经 typed_ref_state 重验来源（撤权不可见/修订变更/有效）。
const SAVE_COLUMNS =
  'save_id::text as id, source_type, source_id, source_revision, relation_type, status, label_snapshot, ' +
  'row_version::text as row_version, created_at::text as created_at, updated_at::text as updated_at, ' +
  "deleted_at::text as deleted_at, personal.typed_ref_state(source_type, source_id, source_revision) as source_state";
const COLLECTION_COLUMNS =
  'collection_id::text as id, title, description, visibility, status, cover_ref, ' +
  'row_version::text as row_version, created_at::text as created_at, updated_at::text as updated_at, ' +
  'deleted_at::text as deleted_at';
const ITEM_COLUMNS =
  'collection_item_id::text as id, collection_id::text as collection_id, source_type, source_id, source_revision, ' +
  "position_key, added_at::text as added_at, row_version::text as row_version, " +
  "personal.typed_ref_state(source_type, source_id, source_revision) as source_state";
const NOTE_COLUMNS =
  'note_id::text as id, target_source_type, target_source_id, target_source_revision, note_title, note_body, ' +
  'note_status, visibility, row_version::text as row_version, created_at::text as created_at, ' +
  "updated_at::text as updated_at, deleted_at::text as deleted_at, " +
  "personal.typed_ref_state(target_source_type, target_source_id, target_source_revision) as source_state";
const TAG_COLUMNS =
  'tag_id::text as id, tag_name, normalized_name, color_token, row_version::text as row_version, ' +
  'created_at::text as created_at, updated_at::text as updated_at, deleted_at::text as deleted_at';

function shape(row, map) {
  if (!row) return null;
  const out = {};
  for (const [key, as] of Object.entries(map)) {
    out[as] = key === 'row_version' || key === 'grant_version' ? Number(row[key]) : row[key];
  }
  return out;
}

const SAVE_MAP = {
  id: 'id', source_type: 'sourceType', source_id: 'sourceId', source_revision: 'sourceRevision',
  relation_type: 'relationType', status: 'status', label_snapshot: 'labelSnapshot',
  row_version: 'rowVersion', created_at: 'createdAt', updated_at: 'updatedAt', deleted_at: 'deletedAt',
  source_state: 'sourceState',
};
const COLLECTION_MAP = {
  id: 'id', title: 'title', description: 'description', visibility: 'visibility', status: 'status',
  cover_ref: 'coverRef', row_version: 'rowVersion', created_at: 'createdAt', updated_at: 'updatedAt',
  deleted_at: 'deletedAt',
};
const ITEM_MAP = {
  id: 'id', collection_id: 'collectionId', source_type: 'sourceType', source_id: 'sourceId',
  source_revision: 'sourceRevision', position_key: 'positionKey', added_at: 'addedAt', row_version: 'rowVersion',
  source_state: 'sourceState',
};
const NOTE_MAP = {
  id: 'id', target_source_type: 'targetSourceType', target_source_id: 'targetSourceId',
  target_source_revision: 'targetSourceRevision', note_title: 'noteTitle', note_body: 'noteBody',
  note_status: 'noteStatus',
  visibility: 'visibility', row_version: 'rowVersion', created_at: 'createdAt', updated_at: 'updatedAt',
  deleted_at: 'deletedAt', source_state: 'sourceState',
};
const TAG_MAP = {
  id: 'id', tag_name: 'tagName', normalized_name: 'normalizedName', color_token: 'colorToken',
  row_version: 'rowVersion', created_at: 'createdAt', updated_at: 'updatedAt', deleted_at: 'deletedAt',
};

const DB_REASONS = [
  'TYPED_REF_INVALID', 'SOURCE_REVISION_INVALID', 'SOURCE_NOT_VISIBLE', 'SOURCE_REVISION_CHANGED',
  'SOURCE_RIGHTS_NOT_ALLOWED', 'VERSION_CONFLICT', 'IDEMPOTENCY_KEY_REUSED',
  'GRANT_DENIED', 'RESOURCE_NOT_FOUND', 'IDENTITY_NOT_READY', 'PRINCIPAL_MISMATCH',
];

// 归属校验探针：全部以 principal_id = identity.current_app_principal_id() 作用域，
// 非本人或不存在一律 RESOURCE_NOT_FOUND（B3 §11.7.7.5：为防枚举隐藏未授权对象），
// 本人对象但 expected_version 不符才是 VERSION_CONFLICT（409）。
const OWNED_PROBE = {
  save: 'select 1 from personal.personal_saves where save_id = $1::uuid and deleted_at is null '
    + 'and principal_id = identity.current_app_principal_id() limit 1',
  collection: 'select 1 from personal.personal_collections where collection_id = $1::uuid and deleted_at is null '
    + 'and principal_id = identity.current_app_principal_id() limit 1',
  note: 'select 1 from personal.personal_action_notes where note_id = $1::uuid and deleted_at is null '
    + 'and principal_id = identity.current_app_principal_id() limit 1',
  tag: 'select 1 from personal.personal_tags where tag_id = $1::uuid and deleted_at is null '
    + 'and principal_id = identity.current_app_principal_id() limit 1',
};

async function throwConflictOrNotFound(client, kind, id) {
  const { rows } = await client.query(OWNED_PROBE[kind], [id]);
  throw new Error(rows.length ? 'VERSION_CONFLICT' : 'RESOURCE_NOT_FOUND');
}

async function assertOwnedCollection(client, collectionId) {
  const { rows } = await client.query(OWNED_PROBE.collection, [collectionId]);
  if (!rows.length) throw new Error('RESOURCE_NOT_FOUND');
}

function translate(error) {
  const message = error instanceof Error ? error.message : '';
  if (message.includes('duplicate key value') || message.includes('saves_relation_key')
    || message.includes('collection_items_ref_key') || message.includes('tags_principal_normalized_key')
    || message.includes('assignments_unique_key')) {
    return new Error('VERSION_CONFLICT');
  }
  for (const reason of DB_REASONS) {
    if (message.includes(reason)) return new Error(reason);
  }
  return new Error('PERSONAL_SERVICE_UNAVAILABLE');
}

export function createPersonalObjectsRepository(pool) {
  const transaction = createAppTransaction(pool, 'PERSONAL_IDENTITY_SESSION_REQUIRED');
  const guarded = async (sessionToken, operation) => {
    try {
      return await transaction(sessionToken, operation);
    } catch (error) {
      throw translate(error);
    }
  };

  return {
    // ---- PersonalSave ----
    async listSaves(sessionToken) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          `select ${SAVE_COLUMNS} from personal.personal_saves where deleted_at is null ` +
          'order by updated_at desc limit ' + MAX_LIST,
        );
        return rows.map((row) => shape(row, SAVE_MAP));
      });
    },

    async createSave(sessionToken, input) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const digest = digestOf(input);
        return replayOrCreate(client, {
          endpoint: 'POST /api/personal/saves',
          idempotencyKey: input.idempotencyKey,
          digest,
          resourceType: 'personal_save',
          load: async (id) => {
            const { rows } = await client.query(
              `select ${SAVE_COLUMNS} from personal.personal_saves where save_id = $1::uuid`, [id],
            );
            return { save: shape(rows[0], SAVE_MAP) };
          },
        }, async () => {
          const { rows } = await client.query(
            `insert into personal.personal_saves (principal_id, source_type, source_id, source_revision, relation_type, label_snapshot) ` +
            `values ($1::uuid, $2, $3, $4, $5, $6) returning ${SAVE_COLUMNS}`,
            [
              principalId,
              input.sourceRef.sourceType,
              input.sourceRef.sourceId,
              input.sourceRef.sourceRevision,
              input.relationType,
              input.labelSnapshot ?? null,
            ],
          );
          return { id: rows[0].id, resourceType: 'personal_save', save: shape(rows[0], SAVE_MAP) };
        });
      });
    },

    async updateSave(sessionToken, saveId, input) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          `update personal.personal_saves set status = coalesce($2, status), ` +
          'label_snapshot = coalesce($3, label_snapshot), row_version = row_version + 1, updated_at = now() ' +
          `where save_id = $1::uuid and deleted_at is null and row_version = $4::bigint ` +
          'and principal_id = identity.current_app_principal_id() returning ' + SAVE_COLUMNS,
          [saveId, input.status ?? null, input.labelSnapshot ?? null, input.expectedVersion],
        );
        if (!rows.length) await throwConflictOrNotFound(client, 'save', saveId);
        return shape(rows[0], SAVE_MAP);
      });
    },

    async removeSave(sessionToken, saveId, expectedVersion) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          `update personal.personal_saves set deleted_at = now(), status = 'REMOVED', row_version = row_version + 1, ` +
          `updated_at = now() where save_id = $1::uuid and deleted_at is null and row_version = $2::bigint ` +
          'and principal_id = identity.current_app_principal_id() returning ' + SAVE_COLUMNS,
          [saveId, expectedVersion],
        );
        if (!rows.length) await throwConflictOrNotFound(client, 'save', saveId);
        return shape(rows[0], SAVE_MAP);
      });
    },

    // ---- PersonalCollection ----
    async listCollections(sessionToken) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          `select ${COLLECTION_COLUMNS} from personal.personal_collections where deleted_at is null ` +
          'order by updated_at desc limit ' + MAX_LIST,
        );
        return rows.map((row) => shape(row, COLLECTION_MAP));
      });
    },

    async createCollection(sessionToken, input) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const { rows } = await client.query(
          `insert into personal.personal_collections (principal_id, title, description) ` +
          `values ($1::uuid, $2, $3) returning ${COLLECTION_COLUMNS}`,
          [principalId, input.title, input.description ?? null],
        );
        return shape(rows[0], COLLECTION_MAP);
      });
    },

    async updateCollection(sessionToken, collectionId, input) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          `update personal.personal_collections set title = coalesce($2, title), ` +
          'description = coalesce($3, description), status = coalesce($4, status), ' +
          'row_version = row_version + 1, updated_at = now() ' +
          `where collection_id = $1::uuid and deleted_at is null and row_version = $5::bigint ` +
          'and principal_id = identity.current_app_principal_id() returning ' + COLLECTION_COLUMNS,
          [collectionId, input.title ?? null, input.description ?? null, input.status ?? null, input.expectedVersion],
        );
        if (!rows.length) await throwConflictOrNotFound(client, 'collection', collectionId);
        return shape(rows[0], COLLECTION_MAP);
      });
    },

    async deleteCollection(sessionToken, collectionId, expectedVersion) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          `update personal.personal_collections set status = 'DELETED', deleted_at = now(), ` +
          `row_version = row_version + 1, updated_at = now() ` +
          `where collection_id = $1::uuid and deleted_at is null and row_version = $2::bigint ` +
          'and principal_id = identity.current_app_principal_id() returning ' + COLLECTION_COLUMNS,
          [collectionId, expectedVersion],
        );
        if (!rows.length) await throwConflictOrNotFound(client, 'collection', collectionId);
        return shape(rows[0], COLLECTION_MAP);
      });
    },

    async listCollectionItems(sessionToken, collectionId) {
      return guarded(sessionToken, async (client) => {
        await assertOwnedCollection(client, collectionId);
        const { rows } = await client.query(
          `select ${ITEM_COLUMNS} from personal.personal_collection_items ` +
          'where collection_id = $1::uuid order by position_key asc limit ' + MAX_LIST,
          [collectionId],
        );
        return rows.map((row) => shape(row, ITEM_MAP));
      });
    },

    async addCollectionItem(sessionToken, collectionId, input) {
      return guarded(sessionToken, async (client) => {
        await assertOwnedCollection(client, collectionId);
        const principalId = await principalOf(client);
        const digest = digestOf({ collectionId, ...input });
        return replayOrCreate(client, {
          endpoint: 'POST /api/personal/collections/{collectionId}/items',
          idempotencyKey: input.idempotencyKey,
          digest,
          resourceType: 'personal_collection_item',
          load: async (id) => {
            const { rows } = await client.query(
              `select ${ITEM_COLUMNS} from personal.personal_collection_items where collection_item_id = $1::uuid`, [id],
            );
            return { item: shape(rows[0], ITEM_MAP) };
          },
        }, async () => {
          const { rows } = await client.query(
            `insert into personal.personal_collection_items ` +
            '(collection_id, principal_id, source_type, source_id, source_revision, position_key) ' +
            `values ($1::uuid, $2::uuid, $3, $4, $5, $6) returning ${ITEM_COLUMNS}`,
            [
              collectionId,
              principalId,
              input.sourceRef.sourceType,
              input.sourceRef.sourceId,
              input.sourceRef.sourceRevision,
              input.positionKey,
            ],
          );
          return { id: rows[0].id, resourceType: 'personal_collection_item', item: shape(rows[0], ITEM_MAP) };
        });
      });
    },

    async removeCollectionItem(sessionToken, collectionId, collectionItemId) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          'delete from personal.personal_collection_items ' +
          'where collection_id = $1::uuid and collection_item_id = $2::uuid ' +
          'and principal_id = identity.current_app_principal_id() returning collection_item_id::text as id',
          [collectionId, collectionItemId],
        );
        if (!rows.length) throw new Error('RESOURCE_NOT_FOUND');
        return { id: rows[0].id, removed: true };
      });
    },

    // ---- PersonalActionNote ----
    async listNotes(sessionToken) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          `select ${NOTE_COLUMNS} from personal.personal_action_notes where deleted_at is null ` +
          'order by updated_at desc limit ' + MAX_LIST,
        );
        return rows.map((row) => shape(row, NOTE_MAP));
      });
    },

    async createNote(sessionToken, input) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const digest = digestOf(input);
        return replayOrCreate(client, {
          endpoint: 'POST /api/personal/action-notes',
          idempotencyKey: input.idempotencyKey,
          digest,
          resourceType: 'personal_action_note',
          load: async (id) => {
            const { rows } = await client.query(
              `select ${NOTE_COLUMNS} from personal.personal_action_notes where note_id = $1::uuid`, [id],
            );
            return { note: shape(rows[0], NOTE_MAP) };
          },
        }, async () => {
          const { rows } = await client.query(
            `insert into personal.personal_action_notes ` +
            '(principal_id, target_source_type, target_source_id, target_source_revision, note_title, note_body, note_status) ' +
            `values ($1::uuid, $2, $3, $4, $5, $6, coalesce($7, 'SAVED')) returning ${NOTE_COLUMNS}`,
            [
              principalId,
              input.targetRef.sourceType,
              input.targetRef.sourceId,
              input.targetRef.sourceRevision,
              input.noteTitle ?? null,
              input.noteBody,
              input.noteStatus ?? null,
            ],
          );
          return { id: rows[0].id, resourceType: 'personal_action_note', note: shape(rows[0], NOTE_MAP) };
        });
      });
    },

    async updateNote(sessionToken, noteId, input) {
      return guarded(sessionToken, async (client) => {
        // undefined = 不修改；null/空 = 显式写入（清空标题）。body 受表约束不得为空，由接口层拒绝。
        const hasTitle = input.noteTitle !== undefined;
        const hasBody = input.noteBody !== undefined;
        // WP-G6-02-S6-SUP-01：无变化保存不得递增 row_version / updated_at。
        // 仅当有效值与本行确有差异时才执行 UPDATE；无差异时回读当前行返回（版本保持不变）。
        const { rows } = await client.query(
          `update personal.personal_action_notes set ` +
          'note_title = case when $6::boolean then $2::text else note_title end, ' +
          'note_body = case when $7::boolean then $3::text else note_body end, ' +
          'note_status = coalesce($4::text, note_status), ' +
          'row_version = row_version + 1, updated_at = now() ' +
          `where note_id = $1::uuid and deleted_at is null and row_version = $5::bigint ` +
          'and principal_id = identity.current_app_principal_id() ' +
          'and ( ' +
          '(case when $6::boolean then note_title is distinct from $2::text else false end) ' +
          'or (case when $7::boolean then note_body is distinct from $3::text else false end) ' +
          'or (coalesce($4::text, note_status) is distinct from note_status) ' +
          ') returning ' + NOTE_COLUMNS,
          [
            noteId,
            hasTitle ? (input.noteTitle ?? null) : null,
            hasBody ? (input.noteBody ?? null) : null,
            input.noteStatus ?? null,
            input.expectedVersion,
            hasTitle,
            hasBody,
          ],
        );
        if (rows.length) return shape(rows[0], NOTE_MAP);
        const current = await client.query(
          `select ${NOTE_COLUMNS} from personal.personal_action_notes ` +
          'where note_id = $1::uuid and deleted_at is null and row_version = $2::bigint ' +
          'and principal_id = identity.current_app_principal_id()',
          [noteId, input.expectedVersion],
        );
        if (current.rows.length) return shape(current.rows[0], NOTE_MAP);
        await throwConflictOrNotFound(client, 'note', noteId);
      });
    },

    async deleteNote(sessionToken, noteId, expectedVersion) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          `update personal.personal_action_notes set note_status = 'DELETED', deleted_at = now(), ` +
          `row_version = row_version + 1, updated_at = now() ` +
          `where note_id = $1::uuid and deleted_at is null and row_version = $2::bigint ` +
          'and principal_id = identity.current_app_principal_id() returning ' + NOTE_COLUMNS,
          [noteId, expectedVersion],
        );
        if (!rows.length) await throwConflictOrNotFound(client, 'note', noteId);
        return shape(rows[0], NOTE_MAP);
      });
    },

    // ---- Tags ----
    async listTags(sessionToken) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          `select ${TAG_COLUMNS} from personal.personal_tags where deleted_at is null ` +
          'order by updated_at desc limit ' + MAX_LIST,
        );
        return rows.map((row) => shape(row, TAG_MAP));
      });
    },

    async createTag(sessionToken, input) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const { rows } = await client.query(
          `insert into personal.personal_tags (principal_id, tag_name, normalized_name, color_token) ` +
          `values ($1::uuid, $2, $3, $4) returning ${TAG_COLUMNS}`,
          [principalId, input.tagName.trim(), normalizeTagName(input.tagName), input.colorToken ?? null],
        );
        return shape(rows[0], TAG_MAP);
      });
    },

    async updateTag(sessionToken, tagId, input) {
      return guarded(sessionToken, async (client) => {
        const name = typeof input.tagName === 'string' ? input.tagName.trim() : null;
        const { rows } = await client.query(
          'update personal.personal_tags set tag_name = coalesce($2, tag_name), ' +
          'normalized_name = coalesce($3, normalized_name), color_token = coalesce($4, color_token), ' +
          'row_version = row_version + 1, updated_at = now() ' +
          `where tag_id = $1::uuid and deleted_at is null and row_version = $5::bigint ` +
          'and principal_id = identity.current_app_principal_id() returning ' + TAG_COLUMNS,
          [tagId, name, name ? normalizeTagName(name) : null, input.colorToken ?? null, input.expectedVersion],
        );
        if (!rows.length) await throwConflictOrNotFound(client, 'tag', tagId);
        return shape(rows[0], TAG_MAP);
      });
    },

    async deleteTag(sessionToken, tagId, expectedVersion) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          'update personal.personal_tags set deleted_at = now(), row_version = row_version + 1, updated_at = now() ' +
          `where tag_id = $1::uuid and deleted_at is null and row_version = $2::bigint ` +
          'and principal_id = identity.current_app_principal_id() returning ' + TAG_COLUMNS,
          [tagId, expectedVersion],
        );
        if (!rows.length) await throwConflictOrNotFound(client, 'tag', tagId);
        return shape(rows[0], TAG_MAP);
      });
    },

    async assignTag(sessionToken, input) {
      return guarded(sessionToken, async (client) => {
        const principalId = await principalOf(client);
        const digest = digestOf(input);
        return replayOrCreate(client, {
          endpoint: 'PUT /api/personal/tag-assignments',
          idempotencyKey: input.idempotencyKey,
          digest,
          resourceType: 'personal_tag_assignment',
          load: async (id) => {
            const { rows } = await client.query(
              'select assignment_id::text as id, tag_id::text as tag_id, target_type, target_id::text as target_id ' +
              'from personal.personal_tag_assignments where assignment_id = $1::uuid', [id],
            );
            if (!rows.length) return {};
            return {
              assignment: {
                id: rows[0].id, tagId: rows[0].tag_id,
                targetType: rows[0].target_type, targetId: rows[0].target_id,
              },
            };
          },
        }, async () => {
          const { rows } = await client.query(
            'insert into personal.personal_tag_assignments (principal_id, tag_id, target_type, target_id) ' +
            'values ($1::uuid, $2::uuid, $3, $4::uuid) ' +
            'returning assignment_id::text as id, tag_id::text as tag_id, target_type, target_id::text as target_id',
            [principalId, input.tagId, input.targetType, input.targetId],
          );
          return {
            id: rows[0].id,
            resourceType: 'personal_tag_assignment',
            assignment: {
              id: rows[0].id,
              tagId: rows[0].tag_id,
              targetType: rows[0].target_type,
              targetId: rows[0].target_id,
            },
          };
        });
      });
    },

    async unassignTag(sessionToken, input) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          'delete from personal.personal_tag_assignments ' +
          'where tag_id = $1::uuid and target_type = $2 and target_id = $3::uuid ' +
          'and principal_id = identity.current_app_principal_id() returning assignment_id::text as id',
          [input.tagId, input.targetType, input.targetId],
        );
        if (!rows.length) throw new Error('RESOURCE_NOT_FOUND');
        return { id: rows[0].id, removed: true };
      });
    },

    // WP-G6-02-S6-SUP-02：标签目录呈现真实分配关系（只读，Owner 作用域）。
    async listTagAssignments(sessionToken) {
      return guarded(sessionToken, async (client) => {
        const { rows } = await client.query(
          'select assignment_id::text as id, tag_id::text as tag_id, target_type, target_id::text as target_id ' +
          'from personal.personal_tag_assignments ' +
          'where principal_id = identity.current_app_principal_id() ' +
          'order by tag_id asc, target_type asc, assignment_id asc limit ' + MAX_LIST,
        );
        return rows.map((row) => ({
          id: row.id,
          tagId: row.tag_id,
          targetType: row.target_type,
          targetId: row.target_id,
        }));
      });
    },
  };
}

export const PERSONAL_OBJECT_REASONS = DB_REASONS;
