import { createHash, randomUUID } from 'node:crypto';
import { createAppTransaction } from './app-transaction.mjs';
import { RIGHTS_ACTIONS, canonicalRightsAction } from './rights-actions.mjs';

const kinds = new Set(['research_brief','source_anchor','reading_note','evidence_note','spacetime_candidate',
  'relation_hypothesis','humanistic_insight','research_collection','director_plan','media_selection','work_revision','citation_snapshot','consented_feedback']);
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
function requireId(value) { if (typeof value !== 'string' || !uuid.test(value)) throw new Error('STUDIO_ID_INVALID'); }
function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value !== null && typeof value === 'object') return '{' + Object.keys(value).sort().map(k => JSON.stringify(k)+':'+canonical(value[k])).join(',') + '}';
  return JSON.stringify(value);
}
function jsonCopy(value, code) {
  try {
    const text = JSON.stringify(value);
    if (!text || Buffer.byteLength(text,'utf8') > 1_000_000) throw new Error();
    return JSON.parse(text);
  } catch { throw new Error(code); }
}
// QR-05：动作名不再在本文件另列一套。`read` 等旧写法由唯一词典归一，
// 撤回快照必须覆盖全部九动作（少写一个就等于给该动作留了未知口子）。
const deniedActions = Object.freeze(Object.fromEntries(RIGHTS_ACTIONS.map(action => [action, 'denied'])));
const actions = RIGHTS_ACTIONS;
const refType = /^[a-z][a-z0-9_]{0,63}$/;

// The epistemic class is a property of the asset kind, not a constant. Marking
// every human save 'editorial' hid exactly the class that must carry a source
// ref (observation/original_material), so backlink enforcement never applied.
const epistemicByKind = Object.freeze({
  research_brief:'editorial', source_anchor:'original_material', reading_note:'observation',
  evidence_note:'observation', spacetime_candidate:'hypothesis', relation_hypothesis:'hypothesis',
  humanistic_insight:'editorial', research_collection:'editorial', director_plan:'editorial',
  media_selection:'editorial', work_revision:'editorial', citation_snapshot:'editorial',
  consented_feedback:'editorial',
});
const evidenceBearing = new Set(['original_material','observation','claim','hypothesis','qualified_L_ref']);

/** A stored backlink must name a registered object type and a non-empty id.
 * A bare string, an unknown type or a silently dropped field is not a ref.
 */
function normalizeReferences(value, code='STUDIO_REFERENCES_INVALID') {
  if (!Array.isArray(value)) throw new Error(code);
  if (value.length > 50) throw new Error(code);
  const seen = new Set(); const out = [];
  for (const item of value) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error(code);
    const type = typeof item.type === 'string' ? item.type.trim() : '';
    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const rawRevision = item.revision ?? null;
    const revision = rawRevision === null ? null : String(rawRevision).trim();
    if (!refType.test(type) || !id || id.length > 200) throw new Error(code);
    if (revision !== null && (!revision || revision.length > 200)) throw new Error(code);
    const key = `${type}:${id}${revision ? '@' + revision : ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(revision === null ? {type, id} : {type, id, revision});
  }
  return out;
}

async function requireResolvableReferences(client, refs) {
  if (!refs.length) return null;
  const {rows} = await client.query('select studio.resolve_asset_references($1::jsonb) as report',
    [JSON.stringify(refs)]);
  const report = rows[0]?.report;
  if (!report || report.status !== 'OK' || Number(report.blocked) > 0) {
    const first = Array.isArray(report?.blocked_items) ? report.blocked_items[0] : null;
    throw new Error(`STUDIO_REFERENCE_UNRESOLVED:${first?.type ?? 'unknown'}:${first?.status ?? 'INVALID'}`);
  }
  return report;
}

function requireConsentedFeedback(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) ||
      payload.consent !== true || payload.withdrawal_allowed !== true ||
      typeof payload.text !== 'string' || !payload.text.trim() ||
      payload.text.length > 10000) throw new Error('STUDIO_FEEDBACK_CONSENT_REQUIRED');
}

// Immutable historic rows remain for restricted audit, but a withdrawn
// feedback body must never be returned by the normal Owner asset-history API.
function redactWithdrawnFeedback(row) {
  return {...row,payload:{consent:false,withdrawn:true},
    source_refs:[],dependency_refs:[],permission_scope:{},
    access_state:'REVOKED',rights_by_action:{...deniedActions}};
}

const revisionSelect = `select r.*,h.project_id,h.asset_kind from studio.asset_revisions r
  join studio.asset_heads h on h.asset_id=r.asset_id`;

async function savedRevision(client, revisionId) {
  const {rows} = await client.query(revisionSelect+' where r.revision_id=$1',[revisionId]);
  if (rows.length !== 1) throw new Error('STUDIO_REVISION_NOT_PERSISTED');
  return rows[0];
}

/** Private persistence only. Saved candidates remain WORKING/RESTRICTED/UNASSESSED.
 * Formal references, reuse eligibility and publication require their separate
 * authorized services; storing a payload or reading one's draft grants none.
 */
export function createStudioAssetRepository(pool) {
  const transaction = createAppTransaction(pool, 'STUDIO_IDENTITY_REQUIRED');
  return {
    listProjects(sessionToken) {
      // REV-G1-07-01 注释纠偏：生产 catalog 只读核验显示 studio.projects 当前
      // RLS ON 且 owner policy 对 mohen_app_runtime 有效（非 superuser、无 BYPASSRLS）。
      // 但显式 owner 过滤仍保留为 defense-in-depth：不依赖单一 RLS 状态，避免
      // 环境/策略变化或宽松 qual 策略导致跨 Owner 读取。此处按身份作用域过滤，
      // 与 Owner RLS 各司其职；不得据此删除过滤或擅自改 RLS/Policy/GRANT。
      return transaction(sessionToken, async client => (await client.query(`select project_id,project_title,research_scope,lifecycle_status,
        created_at::text as created_at from studio.projects
        where owner_user_id = control.current_app_user_id()
        order by created_at desc,project_id limit 100`)).rows);
    },
    async listPlanAssets(projectId, sessionToken, cursor=null) {
      requireId(projectId);if(cursor!==null)requireId(cursor);
      return transaction(sessionToken,async client=>(await client.query(revisionSelect+`
        where h.project_id=$1 and h.current_revision_id=r.revision_id
          and r.payload->>'schema'='mohen.studio-research-plan.v1'
          and ($2::uuid is null or (h.created_at,h.asset_id)<(
            select c.created_at,c.asset_id from studio.asset_heads c
            where c.project_id=$1 and c.asset_id=$2::uuid))
        order by h.created_at desc,h.asset_id desc limit 21`,[projectId,cursor])).rows);
    },
    listAssets(projectId, sessionToken, {excludeGeneratedReadingNotes=false,browse=false,q='',kind='',cursor=null,limit=20}={}) {
      if(browse){
        requireId(projectId);if(cursor!==null)requireId(cursor);
        if(!Number.isInteger(limit)||limit<1||limit>100||typeof q!=='string'||q.length>200||typeof kind!=='string'||(kind&&!kinds.has(kind)))throw new Error('STUDIO_BROWSE_INVALID');
        return transaction(sessionToken,async client=>(await client.query(revisionSelect+`
          where h.project_id=$1 and h.current_revision_id=r.revision_id
            and ($2::text='' or position(lower($2) in lower(r.payload::text||' '||h.asset_kind||' '||h.asset_id::text))>0)
            and ($3::text='' or h.asset_kind=$3)
            and ($4::uuid is null or (r.created_at,r.revision_id)<(
              select c.created_at,c.revision_id from studio.asset_revisions c
              join studio.asset_heads ch on ch.asset_id=c.asset_id
              where ch.project_id=$1 and c.revision_id=$4::uuid))
          order by r.created_at desc,r.revision_id desc limit $5`,[projectId,q,kind,cursor,limit+1])).rows);
      }
      requireId(projectId);
      return transaction(sessionToken, async client => (await client.query(revisionSelect+
        " where h.project_id=$1 and h.current_revision_id=r.revision_id"+
        " and (not $2::boolean or h.asset_kind<>'reading_note' or r.payload->>'schema' is distinct from 'mohen.studio-reading-note.v1')"+
        ' order by r.created_at desc,r.revision_id limit 100',[projectId,excludeGeneratedReadingNotes===true])).rows);
    },
    /** Full immutable revision lineage for one owner's exact asset.
     * This is private history, never G5 publication or reuse authorization.
     */
    listAssetRevisions(projectId, assetId, sessionToken) {
      requireId(projectId); requireId(assetId);
      return transaction(sessionToken, async client => {
        const {rows} = await client.query(revisionSelect + ` where h.project_id=$1 and h.asset_id=$2
          order by r.revision_no desc,r.revision_id limit 100`,[projectId,assetId]);
        if (rows[0]?.asset_kind === 'consented_feedback' && rows[0].access_state === 'REVOKED')
          return rows.map(redactWithdrawnFeedback);
        return rows;
      });
    },
    /** Private trace of actual recorded uses. An empty result cannot be
     * interpreted as permission to reuse the asset or as a missing Gate.
     */
    listRevisionUseEvents(projectId, revisionId, sessionToken) {
      requireId(projectId); requireId(revisionId);
      return transaction(sessionToken, async client => (await client.query(
        `select e.use_event_id,e.asset_revision_id,e.consumer,e.purpose,
           e.requested_action,e.rights_decision_ref,e.created_at::text as created_at
         from studio.use_events e
         join studio.asset_revisions r on r.revision_id=e.asset_revision_id
         join studio.asset_heads h on h.asset_id=r.asset_id
         where e.project_id=$1 and h.project_id=$1
           and e.asset_revision_id=$2
         order by e.created_at desc,e.use_event_id limit 100`,
        [projectId,revisionId]
      )).rows);
    },
    /** Fail-closed per-revision decision for one consumption action. An empty
     * ref set is reported as unknown dependency, never as a pass.
     */
    assetConsumptionDecision(revisionId, requestedAction, sessionToken) {
      requireId(revisionId);
      const action = canonicalRightsAction(requestedAction);
      if (!action) return Promise.reject(new Error('STUDIO_USE_ACTION_INVALID'));
      return transaction(sessionToken, async client => {
        const {rows} = await client.query('select studio.asset_consumption_disposition($1,$2) as decision',
          [revisionId,action]);
        const decision = rows[0]?.decision;
        if (!decision || typeof decision !== 'object') throw new Error('STUDIO_CONSUMPTION_DECISION_UNAVAILABLE');
        return decision;
      });
    },
    /** Records one actually executed, authorized use. Append-only and
     * independently guarded in the database: a blocked revision/action cannot
     * be recorded, and no event can be edited or deleted afterwards.
     */
    recordUseEvent({projectId,revisionId,consumer,purpose,requestedAction,rightsDecisionRef=null},sessionToken) {
      requireId(projectId); requireId(revisionId);
      const action = canonicalRightsAction(requestedAction);
      if (!action) throw new Error('STUDIO_USE_ACTION_INVALID');
      const bounded=(value,code,max)=>{if(typeof value!=='string'||!value.trim()||value.trim().length>max)throw new Error(code);return value.trim();};
      const consumerName=bounded(consumer,'STUDIO_USE_CONTEXT_INVALID',80);
      const purposeName=bounded(purpose,'STUDIO_USE_CONTEXT_INVALID',120);
      const decisionRef=rightsDecisionRef===null
        ?`studio_rights_by_action_v1:${action}`
        :bounded(rightsDecisionRef,'STUDIO_USE_CONTEXT_INVALID',200);
      return transaction(sessionToken, async (client,actor) => {
        const {rows:decided} = await client.query('select studio.asset_consumption_disposition($1,$2) as decision',
          [revisionId,action]);
        const decision=decided[0]?.decision;
        if (!decision||decision.disposition!=='ELIGIBLE')
          throw new Error('STUDIO_USE_BLOCKED:'+(Array.isArray(decision?.blockers)?decision.blockers.join(','):'UNKNOWN'));
        const {rows} = await client.query(`insert into studio.use_events
          (project_id,asset_revision_id,actor_id,consumer,purpose,requested_action,rights_decision_ref)
          values($1,$2,$3,$4,$5,$6,$7)
          returning use_event_id,asset_revision_id,consumer,purpose,requested_action,rights_decision_ref,
            created_at::text as created_at`,
          [projectId,revisionId,actor,consumerName,purposeName,action,decisionRef]);
        return rows[0];
      });
    },
    /** Per-revision reverse lookup: what each stored ref actually resolves to,
     * plus the recorded use events. Missing refs stay visible as gaps.
     */
    assetReferenceReport(projectId, revisionId, sessionToken) {
      requireId(projectId); requireId(revisionId);
      return transaction(sessionToken, async client => {
        const {rows} = await client.query(
          `select r.revision_id::text as revision_id,r.asset_id::text as asset_id,h.asset_kind,
             r.epistemic_class,r.access_state,r.content_state,r.freshness_state,
             r.source_refs,r.dependency_refs,
             studio.resolve_asset_references(r.source_refs) as source,
             studio.resolve_asset_references(r.dependency_refs) as dependency,
             (select count(*) from studio.use_events e where e.asset_revision_id=r.revision_id)::int as use_event_count
           from studio.asset_revisions r join studio.asset_heads h on h.asset_id=r.asset_id
           where h.project_id=$1 and r.revision_id=$2`,[projectId,revisionId]);
        const row=rows[0];
        if (!row) return null;
        const decision={};
        for (const action of actions)
          decision[action]=(await client.query('select studio.asset_consumption_disposition($1,$2) as decision',
            [revisionId,action])).rows[0]?.decision??null;
        return {...row,decision};
      });
    },
    async createProject({projectId,title,scope={}}, sessionToken) {
      requireId(projectId);
      if (typeof title !== 'string' || !title.trim() || title.trim().length > 200) throw new Error('STUDIO_PROJECT_TITLE_INVALID');
      const cleanScope = jsonCopy(scope,'STUDIO_SCOPE_INVALID');
      if (cleanScope === null || Array.isArray(cleanScope) || typeof cleanScope !== 'object') throw new Error('STUDIO_SCOPE_INVALID');
      return transaction(sessionToken, async (client, actor) => {
        await client.query(`insert into studio.projects(project_id,owner_user_id,project_title,research_scope)
          values($1,$2,$3,$4::jsonb) on conflict(project_id) do nothing`,[projectId,actor,title.trim(),JSON.stringify(cleanScope)]);
        const {rows} = await client.query('select project_id,project_title,research_scope from studio.projects where project_id=$1',[projectId]);
        if (rows.length !== 1 || rows[0].project_title !== title.trim() || canonical(rows[0].research_scope) !== canonical(cleanScope)) {
          throw new Error('STUDIO_PROJECT_IDEMPOTENCY_CONFLICT');
        }
        return rows[0];
      });
    },
    // 底稿改名：只允许改显示名称。project_id/归属/材料一律不动，不能借改名合并档案。
    async updateProjectTitle({projectId,title}, sessionToken) {
      requireId(projectId);
      if (typeof title !== 'string' || !title.trim() || title.trim().length > 200) throw new Error('STUDIO_PROJECT_TITLE_INVALID');
      return transaction(sessionToken, async (client, actor) => {
        const {rows} = await client.query(`update studio.projects set project_title=$2
          where project_id=$1 and owner_user_id=$3
          returning project_id,project_title,research_scope`,[projectId,title.trim(),actor]);
        if (rows.length !== 1) throw new Error('STUDIO_PROJECT_NOT_FOUND');
        return rows[0];
      });
    },
    async saveRevision(input, sessionToken) {
      const {projectId,assetId,kind,expectedRevisionId=null,idempotencyKey,payload,sourceRefs=[],dependencyRefs=[],originTaskId=null,originTaskSnapshot={}} = input;
      requireId(projectId); requireId(assetId); if (expectedRevisionId !== null) requireId(expectedRevisionId);
      if (!kinds.has(kind)) throw new Error('STUDIO_ASSET_KIND_INVALID');
      if (['director_plan','media_selection','work_revision'].includes(kind)) throw new Error('STUDIO_CANONICAL_BINDING_REQUIRED');
      if (input.originKind && input.originKind !== 'human') throw new Error('STUDIO_ORIGIN_BINDING_REQUIRED');
      if (typeof idempotencyKey !== 'string' || !idempotencyKey.trim() || idempotencyKey.length > 200) throw new Error('STUDIO_IDEMPOTENCY_KEY_INVALID');
      if (payload === undefined || payload === null) throw new Error('STUDIO_PAYLOAD_REQUIRED');
      const content = jsonCopy(payload,'STUDIO_PAYLOAD_INVALID');
      if (kind === 'consented_feedback') requireConsentedFeedback(content);
      if (originTaskId !== null) requireId(originTaskId);
      const taskSnapshot = jsonCopy(originTaskSnapshot,'STUDIO_ORIGIN_SNAPSHOT_INVALID');
      if (taskSnapshot === null || Array.isArray(taskSnapshot) || typeof taskSnapshot !== 'object' ||
          (originTaskId === null && Object.keys(taskSnapshot).length > 0))
        throw new Error('STUDIO_ORIGIN_SNAPSHOT_INVALID');
      const sources = normalizeReferences(sourceRefs);
      const dependencies = normalizeReferences(dependencyRefs);
      const epistemicClass = epistemicByKind[kind];
      // An evidence-bearing asset without a single source ref would be an
      // unverifiable "observation". Refuse it instead of storing a gap.
      if (evidenceBearing.has(epistemicClass) && sources.length === 0)
        throw new Error('STUDIO_SOURCE_REFERENCE_REQUIRED');
      return transaction(sessionToken, async (client, actor) => {
        const project = await client.query("select project_id from studio.projects where project_id=$1 and lifecycle_status='ACTIVE'",[projectId]);
        if (project.rows.length !== 1) throw new Error('STUDIO_PROJECT_NOT_FOUND');
        // Dangling or unknown refs fail closed before anything is written.
        await requireResolvableReferences(client, sources);
        await requireResolvableReferences(client, dependencies);
        if (expectedRevisionId === null) {
          await client.query(`insert into studio.asset_heads(asset_id,project_id,asset_kind) values($1,$2,$3)
            on conflict(asset_id) do nothing`,[assetId,projectId,kind]);
        }
        const headResult = await client.query('select project_id,asset_kind,current_revision_id from studio.asset_heads where asset_id=$1 for update',[assetId]);
        const head = headResult.rows[0];
        if (!head || head.project_id !== projectId || head.asset_kind !== kind) throw new Error('STUDIO_ASSET_NOT_FOUND');
        if (kind === 'consented_feedback' && head.current_revision_id) {
          const {rows} = await client.query(
            'select access_state from studio.asset_revisions where revision_id=$1',[head.current_revision_id]);
          if (rows[0]?.access_state === 'REVOKED') throw new Error('STUDIO_FEEDBACK_WITHDRAWN');
        }
        const hash = createHash('sha256').update(canonical({projectId,assetId,kind,actor,expectedRevisionId,
          payload:content,sourceRefs:sources,dependencyRefs:dependencies,originTaskId,originTaskSnapshot:taskSnapshot,
          origin:'human',epistemicClass,contentState:'WORKING',accessState:'RESTRICTED',
          freshnessState:'UNKNOWN_DEPENDENCY',validation:'UNASSESSED'})).digest('hex');
        const previous = await client.query('select revision_id,content_hash from studio.asset_revisions where asset_id=$1 and idempotency_key=$2',[assetId,idempotencyKey]);
        if (previous.rows.length) {
          if (previous.rows[0].content_hash !== hash) throw new Error('STUDIO_IDEMPOTENCY_CONFLICT');
          return savedRevision(client, previous.rows[0].revision_id);
        }
        if (head.current_revision_id !== expectedRevisionId) throw new Error('STUDIO_REVISION_CONFLICT');
        let revisionNo = 1;
        if (expectedRevisionId !== null) {
          const current = await client.query('select revision_no from studio.asset_revisions where asset_id=$1 and revision_id=$2',[assetId,expectedRevisionId]);
          if (current.rows.length !== 1) throw new Error('STUDIO_REVISION_CONFLICT');
          revisionNo = current.rows[0].revision_no + 1;
        }
        const revisionId = randomUUID();
        await client.query(`insert into studio.asset_revisions(revision_id,asset_id,revision_no,supersedes_revision_id,actor_id,workspace_id,
          origin_kind,epistemic_class,payload,content_hash,source_refs,dependency_refs,idempotency_key,correlation_id,
          origin_task_id,origin_task_snapshot)
          values($1,$2,$3,$4,$5,'studio','human',$6,$7::jsonb,$8,$9::jsonb,$10::jsonb,$11,$12,$13,$14::jsonb)`,
          [revisionId,assetId,revisionNo,expectedRevisionId,actor,epistemicClass,JSON.stringify(content),hash,
            JSON.stringify(sources),JSON.stringify(dependencies),idempotencyKey,randomUUID(),originTaskId,
            JSON.stringify(taskSnapshot)]);
        const changed = await client.query(`update studio.asset_heads set current_revision_id=$1
          where asset_id=$2 and current_revision_id is not distinct from $3::uuid returning asset_id`,[revisionId,assetId,expectedRevisionId]);
        if (changed.rows.length !== 1) throw new Error('STUDIO_REVISION_CONFLICT');
        return savedRevision(client, revisionId);
      });
    },
    /** A withdrawn feedback creates an immutable, body-free terminal revision.
     * Replays use the same idempotency key; only one current-head CAS may win.
     * No independent G or permission to republish is granted by this mutation.
     */
    async withdrawFeedback({projectId,assetId,expectedRevisionId,idempotencyKey},sessionToken) {
      requireId(projectId);requireId(assetId);requireId(expectedRevisionId);
      if (typeof idempotencyKey !== 'string' || !idempotencyKey.trim() || idempotencyKey.length > 200)
        throw new Error('STUDIO_IDEMPOTENCY_KEY_INVALID');
      return transaction(sessionToken, async (client,actor) => {
        const {rows:projects} = await client.query(
          "select project_id from studio.projects where project_id=$1 and lifecycle_status='ACTIVE'",[projectId]);
        if (projects.length !== 1) throw new Error('STUDIO_PROJECT_NOT_FOUND');
        const {rows:heads} = await client.query(
          'select project_id,asset_kind,current_revision_id from studio.asset_heads where asset_id=$1 for update',[assetId]);
        const head=heads[0];
        if(!head || head.project_id!==projectId || head.asset_kind!=='consented_feedback')
          throw new Error('STUDIO_ASSET_NOT_FOUND');
        const {rows:previous} = await client.query(
          'select revision_id,supersedes_revision_id,access_state from studio.asset_revisions where asset_id=$1 and idempotency_key=$2',
          [assetId,idempotencyKey]);
        if(previous.length) {
          if(previous[0].access_state!=='REVOKED' ||
              previous[0].supersedes_revision_id!==expectedRevisionId)
            throw new Error('STUDIO_IDEMPOTENCY_CONFLICT');
          return savedRevision(client,previous[0].revision_id);
        }
        if(head.current_revision_id!==expectedRevisionId) throw new Error('STUDIO_REVISION_CONFLICT');
        const {rows:current}=await client.query(
          'select revision_no,access_state from studio.asset_revisions where asset_id=$1 and revision_id=$2',
          [assetId,expectedRevisionId]);
        if(current.length!==1) throw new Error('STUDIO_REVISION_CONFLICT');
        if(current[0].access_state==='REVOKED') throw new Error('STUDIO_FEEDBACK_WITHDRAWN');
        const payload={consent:false,withdrawn:true,withdrawal_of_revision_id:expectedRevisionId};
        const contentHash=createHash('sha256').update(canonical({projectId,assetId,
          kind:'consented_feedback',actor,expectedRevisionId,payload,
          withdrawal:true,rightsByAction:deniedActions,accessState:'REVOKED'})).digest('hex');
        const revisionId=randomUUID();
        await client.query(`insert into studio.asset_revisions
          (revision_id,asset_id,revision_no,supersedes_revision_id,actor_id,workspace_id,
           origin_kind,epistemic_class,payload,content_hash,source_refs,dependency_refs,
           rights_by_action,permission_scope,content_state,access_state,freshness_state,
           validation,idempotency_key,correlation_id)
           values($1,$2,$3,$4,$5,'studio','human','editorial',$6::jsonb,$7,'[]'::jsonb,
           '[]'::jsonb,$8::jsonb,'{}'::jsonb,'ARCHIVED','REVOKED','STALE',
           '{"status":"HOLD","rule_version":null,"findings":["CONSENT_WITHDRAWN"]}'::jsonb,$9,$10)`,
          [revisionId,assetId,current[0].revision_no+1,expectedRevisionId,actor,JSON.stringify(payload),
           contentHash,JSON.stringify(deniedActions),idempotencyKey,randomUUID()]);
        const {rows:changed}=await client.query(`update studio.asset_heads set current_revision_id=$1
          where asset_id=$2 and current_revision_id=$3 returning asset_id`,
          [revisionId,assetId,expectedRevisionId]);
        if(changed.length!==1) throw new Error('STUDIO_REVISION_CONFLICT');
        return savedRevision(client,revisionId);
      });
    },
    getRevision(revisionId, sessionToken) {
      requireId(revisionId);
      return transaction(sessionToken, async client => {
        const {rows}=await client.query(revisionSelect+' where r.revision_id=$1',[revisionId]);
        const result=rows[0];
        if(!result) return null;
        if(result.asset_kind==='consented_feedback') {
          const {rows:heads}=await client.query(`select current.access_state from studio.asset_heads h
            join studio.asset_revisions current on current.revision_id=h.current_revision_id
            where h.asset_id=$1`,[result.asset_id]);
          if(heads[0]?.access_state==='REVOKED') {
            // Historical identity/hash is obtainable from Owner-only revision
            // history, but the withdrawn original body is not a live asset.
            return result.access_state==='REVOKED'?redactWithdrawnFeedback(result):null;
          }
        }
        return result;
      });
    },
  };
}
