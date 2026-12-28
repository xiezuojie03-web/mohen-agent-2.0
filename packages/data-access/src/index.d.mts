// packages/data-access/src/index.d.mts
//
// 为 ESM 运行时 `index.mjs` 补类型声明（新增文件，不改运行时行为）。
// 目的：让 TS 侧（如 Next route handler）能安全地 import 本包，而不必绕过类型检查。
//
// 注意：`src/index.ts` 仍是 TASK-0001 的占位（foundation-only），仅服务于既有
// typecover 清单；**真实实现是 index.mjs**，本声明与之一致。

export interface PgRow {
  [column: string]: string;
}

export type SqlParams = Record<string, string | number | null | undefined> | null;

/** 执行查询并返回对象数组（psql --csv 解析；jsonb 列返回字符串，NULL 渲染为空串） */
export declare function queryRows(sql: string, params?: SqlParams): Promise<PgRow[]>;

/** 单值查询（首行首列） */
export declare function queryValue(sql: string, params?: SqlParams): Promise<string | null>;

/** 执行写 / DDL */
export declare function run(sql: string, params?: SqlParams): Promise<boolean>;

/** 批量执行（一次 psql 调用） */
export declare function runMany(
  items: Array<string | { sql: string; params?: SqlParams }>
): Promise<number>;

export declare function getConnection(): {
  user: string;
  password: string;
  host: string;
  port: string;
  db: string;
};

export declare const PSQL_PATH: string;
export declare const PROJECT_ROOT: string;

declare const _default: {
  getConnection: typeof getConnection;
  run: typeof run;
  runMany: typeof runMany;
  queryRows: typeof queryRows;
  queryValue: typeof queryValue;
  PSQL_PATH: string;
  PROJECT_ROOT: string;
};
export default _default;

export interface ImportedMaterialInput {
  title: string;
  text: string;
  sourceUrl: string | null;
  license: string | null;
  rightsDeclared: boolean;
}
export interface ImportedMaterialView {
  material_id: string;
  title: string;
  source_url: string | null;
  license: string | null;
  rights_declared: boolean;
  excerpt: string;
  created_at: string;
}
export interface ImportedMaterialDetail {
  material_id: string;
  title: string;
  text: string;
  source_url: string | null;
  license: string | null;
  rights_declared: boolean;
  created_at: string;
}
export interface ImportedMaterialRepository {
  get(materialId: string, sessionToken: string | null): Promise<ImportedMaterialDetail | null>;
  list(sessionToken: string | null): Promise<ImportedMaterialView[]>;
  create(input: ImportedMaterialInput, sessionToken: string | null): Promise<{material_id: string; owner_user_id: string}>;
}
export declare function createImportedMaterialRepository(pool: {connect: Function}): ImportedMaterialRepository;
export declare function getNodePgPool(): {connect: Function; query(sql: string, params?: unknown[]): Promise<{rows: Array<Record<string, unknown>>}>; end(): Promise<void>};
export declare function getMachineGateSignerPool(): {connect: Function; query(sql: string, params?: unknown[]): Promise<{rows: Array<Record<string, unknown>>}>; end(): Promise<void>};
export interface GateAuthorityDecision {
  candidateId: string;
  requestId: string;
  result: string;
  ruleVersion: string;
  validUntil: string;
  receipt: Record<string, unknown>;
  expectedAuditId?: string | null;
}
export interface GateAuthorityRepository {
  decide(decision: GateAuthorityDecision, sessionToken: string): Promise<string>;
  revoke(input: {auditId: string; requestId: string; reason: string}, sessionToken: string): Promise<number>;
}
export declare function createGateAuthorityRepository(pool: {connect: Function}): GateAuthorityRepository;

export interface StudioStoredRevision {
  revision_id: string;
  asset_id: string;
  project_id: string;
  asset_kind: string;
  revision_no: number;
  supersedes_revision_id: string | null;
  payload: unknown;
  content_hash: string;
  content_state: string;
  access_state: string;
  validation: unknown;
}
export interface StudioAssetRepository {
  listProjects(token: string): Promise<Array<{project_id: string; project_title: string; research_scope: unknown; lifecycle_status: string; created_at: string}>>;
  listPlanAssets(projectId:string,token:string,cursor?:string|null):Promise<StudioStoredRevision[]>;
  listAssets(projectId: string, token: string, options?: {excludeGeneratedReadingNotes?: boolean; browse?: boolean; q?: string; kind?: string; cursor?: string|null; limit?: number}): Promise<StudioStoredRevision[]>;
  listAssetRevisions(projectId: string, assetId: string, token: string): Promise<StudioStoredRevision[]>;
  listRevisionUseEvents(projectId: string, revisionId: string, token: string): Promise<Array<{
    use_event_id: string; asset_revision_id: string; consumer: string; purpose: string;
    requested_action: string; rights_decision_ref: string; created_at: string;
  }>>;
  createProject(input: {projectId: string; title: string; scope?: Record<string, unknown>}, token: string): Promise<{project_id: string; project_title: string; research_scope: unknown}>;
  updateProjectTitle(input: {projectId: string; title: string}, token: string): Promise<{project_id: string; project_title: string; research_scope: unknown}>;
  saveRevision(input: {projectId: string; assetId: string; kind: string; expectedRevisionId: string | null; idempotencyKey: string; payload: unknown; sourceRefs?: unknown[]; dependencyRefs?: unknown[]; originTaskId?: string | null; originTaskSnapshot?: Record<string,unknown>}, token: string): Promise<StudioStoredRevision>;
  withdrawFeedback(input: {projectId: string; assetId: string; expectedRevisionId: string; idempotencyKey: string},token:string):Promise<StudioStoredRevision>;
  getRevision(revisionId: string, token: string): Promise<StudioStoredRevision | null>;
  assetConsumptionDecision(revisionId: string, requestedAction: string, token: string): Promise<{
    disposition: 'ELIGIBLE' | 'BLOCKED'; action: string; blockers: string[]; source_origin?: string;
    verified_original_bindings?: number; right?: string; source?: unknown; dependency?: unknown;
  }>;
  recordUseEvent(input: {projectId: string; revisionId: string; consumer: string; purpose: string; requestedAction: string; rightsDecisionRef?: string | null}, token: string): Promise<{
    use_event_id: string; asset_revision_id: string; consumer: string; purpose: string;
    requested_action: string; rights_decision_ref: string; created_at: string;
  }>;
  assetReferenceReport(projectId: string, revisionId: string, token: string): Promise<{
    revision_id: string; asset_id: string; asset_kind: string; epistemic_class: string;
    access_state: string; content_state: string; freshness_state: string;
    source_refs: unknown; dependency_refs: unknown; source: unknown; dependency: unknown;
    use_event_count: number; decision: Record<string, unknown>;
  } | null>;
}
export declare function createStudioAssetRepository(pool: {connect: Function}): StudioAssetRepository;
/** Existing signed-session, SET LOCAL mohen_app_runtime transaction boundary. */
export declare function createAppTransaction(pool:{connect:Function},identityError:string):
  <T>(sessionToken:string,operation:(client:{
    query(sql:string,params?:unknown[]):Promise<{rows:Array<Record<string,any>>}>;
  },actorId:string)=>Promise<T>)=>Promise<T>;

/** Cloud Control 最小写入端口（专用角色 mohen_cloud_control，仅 claim/hold/readTerminal）。 */
export interface CloudControlRunClaimInput {
  run_id: string;
  research_intent: string;
  scope: Record<string, unknown>;
  digest: string;
}
export interface CloudControlRunHoldInput {
  run_id: string;
  reason: string;
  diagnostic?: string;
}
export interface CloudControlTerminal {
  run_id: string;
  status: string;
  stage: string;
  reason_code: string | null;
}
export interface CloudControlPort {
  claim(input: CloudControlRunClaimInput): Promise<boolean>;
  hold(input: CloudControlRunHoldInput): Promise<boolean>;
  readTerminal(runId: string): Promise<CloudControlTerminal | null>;
}
export declare function createCloudControlPort(options?: { pool?: { connect: Function } | null }): CloudControlPort;


export interface PrivateOriginalRecord {
 original_id:string;project_id:string;asset_id:string;asset_revision_id:string|null;
 state:string;sha256:string;byte_size:number;file_name:string;content_type:string;
}
export interface PrivateOriginalInput {
 projectId:string;originalId:string;assetId:string;idempotencyKey:string;
 bytes:Buffer;fileName:string;contentType:string;
}
export interface PrivateOriginalRepository {
 reserve(input: Omit<PrivateOriginalInput,"bytes"> & {sha256:string;byteSize:number},token:string):Promise<PrivateOriginalRecord & {storage_key:string}>;
 finalize(originalId:string,sha256:string,token:string):Promise<PrivateOriginalRecord>;
 listForProject(projectId:string,token:string):Promise<PrivateOriginalRecord[]>;
 getStored(originalId:string,token:string):Promise<(PrivateOriginalRecord & {storage_key:string;upload_started_at:Date|string|null;upload_verified_at:Date|string|null})|null>;
}
export interface PrivateOriginalStorage {
 putVerified(key:string,bytes:Buffer,contentType?:string):Promise<{sha256:string;byteSize:number;contentType:string}>;
 readVerified(key:string,hash:string,size?:number):Promise<Buffer>;
 discardUnverified(key:string):Promise<void>;
}
export declare function createPrivateOriginalRepository(pool:{connect:Function}):PrivateOriginalRepository;
export declare function createPrivateOriginalWorkflow(args:{repository:PrivateOriginalRepository;storage:PrivateOriginalStorage}):{
 upload(input:PrivateOriginalInput,token:string):Promise<PrivateOriginalRecord>;
 download(originalId:string,token:string):Promise<{record:PrivateOriginalRecord;bytes:Buffer}>;
};
export declare function createPrivateOriginalStorage(options?:{
 endpoint?:string;token?:string;fetcher?:typeof fetch;
}):PrivateOriginalStorage;
export declare function createLocalPrivateOriginalStorage(options?:{
 dir?:string;
}):PrivateOriginalStorage;
export declare const MAX_ORIGINAL_BYTES:number;

export interface PrivateTextExtent {
 kind:'utf8_byte_range/v1';source_version_id:string;raw_item_id:string;
 start_byte:number;end_byte:number;raw_sha256:string;quote_sha256:string;
}
export interface EvidenceBridgeRepository {
 linkReading(input:{originalId:string;evidenceId:string;readUnitId:string;extent:PrivateTextExtent;quote:string;extentOrder?:number},token:string):Promise<{link_id:string;qualification:'UNASSESSED'}>;
 linkClaim(input:{originalId:string;evidenceId:string;claimRevisionId:string;supportType:'supports'|'contradicts'|'contextualizes'},token:string):Promise<{link_id:string;qualification:'UNASSESSED'}>;
}
export declare function createEvidenceBridgeRepository(pool:{connect:Function},options:{readOriginal:(id:string,token:string)=>Promise<{record:PrivateOriginalRecord;bytes:Buffer}>;verificationKey?:string;keyVersion?:string}):EvidenceBridgeRepository;
export interface QualificationPurpose {
  namespace: string;
  code: string;
  version: string;
}
export interface QualificationReadOptions {
  consumer: "visual_stage" | "agent" | "evidence_on_demand";
  purpose: QualificationPurpose;
  scope: Record<string, unknown>;
}
export interface ReadModelRepository {
  getRuntimeEligible(kind: string, id: string, options: QualificationReadOptions): Promise<Record<string, unknown> | null>;
  listRuntimeEligible(kind: string, options: QualificationReadOptions): Promise<Array<Record<string, unknown>>>;
}
export declare function assertQualificationContext(options: unknown): QualificationReadOptions;
export declare function createReadModelRepository(db: { query: (sql: string, params: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }> }): ReadModelRepository;
/** A verified D01 source binding; returns false for mismatch, throws on denied DB access. */
export declare function createPrivateOriginalSourceVerifier(pool:{connect:Function}):(
  binding:{originalId:string;sourceVersionId:string;rawItemId:string;rawSha256:string},
  token:string
)=>Promise<boolean>;

/** Persistence of unverified envelopes and HOLD observations, never execution permission. */
export interface StudioDelegationInput {
 projectId:string;rootTaskRef:string;rootTaskSnapshot:Record<string,unknown>;subtaskRef:string;
 /** Optional same-root binding (QR-06); verified for ownership+project before write. */
 rootTaskId?:string|null;
 seriesId:string;revisionNo:number;executor:string;provider:string;engineVersion:string;
 inputManifest:Record<string,unknown>;allowedActions:string[];transferRightsDecision:Record<string,unknown>;
 policyVersion:string;expiresAt:string;budgetLimit:string;currency:string;idempotencyKey:string;outputSchema:string;
}
export interface StudioDelegationRecord {
 delegation_id:string;project_id:string;root_task_ref:string;root_task_id:string|null;requester:string;
 request_hash:string;budget_limit:string;[key:string]:unknown;
}
export interface StudioHeldReceiptInput {
 delegationId:string;attemptNo:number;requestHash:string;resultManifest:Record<string,unknown>;candidateRefs:unknown[];
 acceptanceState?:'HOLD';actualProvider:string;actualEngineVersion:string;
 startedAt:string;finishedAt:string;cost:string|null;currency:string|null;costConfidence:'UNKNOWN'|'ESTIMATED';errorCode:string;
}
export interface StudioExecutionReceiptRecord {
 receipt_id:string;delegation_id:string;attempt_no:number;request_hash:string;result_hash:string|null;
 acceptance_state:'ACCEPT_AS_CANDIDATE'|'QUARANTINE'|'REJECT'|'REQUEST_D_STAGE'|'WAITING_GATE'|'HOLD';
 cost:string|null;cost_confidence:'UNKNOWN'|'ESTIMATED'|'ACTUAL';[key:string]:unknown;
}
export interface StudioHeldReceiptRecord extends StudioExecutionReceiptRecord {
 result_hash:string;acceptance_state:'HOLD';cost_confidence:'UNKNOWN'|'ESTIMATED';
}
export interface StudioVerifiedReceiptInput {
 delegationId:string;attemptNo:number;requestHash:string;resultManifest:Record<string,unknown>;candidateRefs:unknown[];
 acceptanceState?:'ACCEPT_AS_CANDIDATE';actualProvider:string;actualEngineVersion:string;
 startedAt:string;finishedAt:string;cost:string;currency:string;costConfidence:'ESTIMATED';errorCode?:null;
}
export interface StudioVerifiedReceiptRecord extends StudioExecutionReceiptRecord {
 result_hash:string;acceptance_state:'ACCEPT_AS_CANDIDATE';cost:string;cost_confidence:'ESTIMATED';
}
export declare function createStudioDelegationRepository(pool:{connect:Function}):{
 saveDelegation(input:StudioDelegationInput,token:string):Promise<StudioDelegationRecord>;
 appendHeldReceipt(input:StudioHeldReceiptInput,token:string):Promise<StudioHeldReceiptRecord>;
 appendVerifiedReceipt(input:StudioVerifiedReceiptInput,token:string):Promise<StudioVerifiedReceiptRecord>;
 getDelegationForPlan(projectId:string,rootTaskRef:string,idempotencyKey:string,token:string):Promise<StudioDelegationRecord|null>;
 listDelegations(projectId:string,token:string):Promise<StudioDelegationRecord[]>;
 getDelegation(delegationId:string,token:string):Promise<StudioDelegationRecord|null>;
 listReceipts(delegationId:string,token:string):Promise<StudioExecutionReceiptRecord[]>;
};

/** Owner-scoped read-only private L1/L2 snapshot; never returns storage_key or payload_ref. */
export interface PrivateTextReadingContext {
 schema:'mohen.private-reading-context.v1';original_id:string;project_id:string;
 asset_id:string;asset_revision_id:string;file_name:string;content_type:string;
 byte_size:number;sha256:string;original_state:'STORED_VERIFIED';
 readings:Array<Record<string,unknown>>;readings_limit:number;direct_storage_reference_exposed:false;
}
/** Byte-attested private L1 candidate write, never a Gate decision. */
export declare function createPrivateTextReadingRepository(pool:{connect:Function},options?:{verificationKey?:string;keyVersion?:string}):{
 listByOriginal(originalId:string,token:string):Promise<PrivateTextReadingContext>;
 save(input:{runId:string;originalId:string;extent:PrivateTextExtent;quote:string;
   record:PrivateOriginalRecord;bytes:Buffer},token:string):Promise<{
     read_run_id:string;read_unit_id:string;artifact_revision:string;request_digest:string;qualification:'UNASSESSED'}>;
};

/** Owner-scoped immutable receipt inspection. Never grants execution/knowledge use. */
export declare function assessStudioReceiptCandidates(input:{
 delegation:StudioDelegationRecord;receipt:StudioExecutionReceiptRecord;
 verifyCurrent?:(request:Record<string,unknown>)=>Promise<unknown>;timeoutMs?:number;
}):Promise<{schema:string;receipt_id:string;state:'HOLD';execution_authorized:false;
 knowledge_use_authorized:false;cost:string|null;cost_confidence:string;
 items:{index:number;state:'hold';checks:Record<string,string>}[]}>;

export {createStudioExecutionRepository} from './studio-execution-repository.mjs';
export type {StudioExecutionState,StudioExecutionRepository} from './studio-execution-repository.mjs';
export {createStudioCandidateReceiver} from './studio-receive-candidate.mjs';

/** Read-only exact WorkRevision/current independent G5 binding. */
export declare function workContentDigest(content: Record<string, unknown>): string;
export declare function createWorkQualificationReader(db: {query: Function}): {
 check(workId: string,revisionId: string,context: {consumer: string;purpose: {namespace:string;code:string;version:string};scope: Record<string,unknown>},content: Record<string,unknown>): Promise<boolean>;
};

/** CP2-A：唯一权利动作词典与判定器（QR-04/QR-05）。 */
export {
  RIGHTS_ACTIONS,RIGHTS_VALUES,RIGHTS_ACTION_ALIASES,G0_REQUIRED_ACTIONS,G0_RETAIN_ACTION,CONSUMER_ACTIONS,
  canonicalRightsAction,canonicalRightsValue,normalizeRightsSnapshot,
  decideRightsAction,decideRightsActions,evaluateG0Rights,assertRightsActionsAllowed,
} from './rights-actions.mjs';
export type {
  RightsAction,RightsValue,RightsIssue,NormalizedRights,RightsDecision,RightsDecisionSet,
  G0RightsDecision,RightsSnapshotInput,
} from './rights-actions.mjs';


export interface NotificationCursor {
  createdAt: string;
  id: string;
}
export interface NotificationRecord {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
}
export interface NotificationRepository {
  list(sessionToken: string, options?: {limit?: number; cursor?: NotificationCursor | null}): Promise<{
    notifications: NotificationRecord[];
    unreadCount: number;
    nextCursor: NotificationCursor | null;
  }>;
  markRead(sessionToken: string, notificationId: string): Promise<{
    notification: NotificationRecord | null;
    unreadCount: number;
  }>;
  markAllRead(sessionToken: string): Promise<{updatedCount: number; unreadCount: number}>;
}
export declare function createNotificationRepository(pool: {connect: Function}): NotificationRepository;

export interface PersonalPrincipalIdentity {
  principalId: string;
  principalStatus: 'ACTIVE' | 'SUSPENDED' | 'CLOSED';
  linkStatus: 'PENDING_VERIFICATION' | 'VERIFIED' | 'SUSPENDED' | 'UNLINKED';
  accountUserId: string;
  verifiedAt: string | null;
  rowVersion: number;
  created: boolean;
}
export interface PersonalIdentityRepository {
  ensurePrincipal(sessionToken: string): Promise<PersonalPrincipalIdentity>;
}
export declare function createPersonalIdentityRepository(pool: {connect: Function}): PersonalIdentityRepository;
export declare const PERSONAL_IDENTITY_ERRORS: {
  IDENTITY_NOT_READY: string;
  PRINCIPAL_MISMATCH: string;
};

export interface PersonalDataGrantSummary {
  grantId: string;
  granteeType: 'AGENT' | 'INTERNAL_SERVICE' | 'HUMAN_DELEGATE';
  granteeRef: string;
  scopeMode: 'EXACT_RESOURCE' | 'CATEGORY';
  purposeCode: string;
  allowedActions: string[];
  status: 'REQUESTED' | 'ACTIVE' | 'SUSPENDED' | 'REVOKED' | 'EXPIRED' | 'REJECTED';
  issuedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  revocationReason: string | null;
  policyVersion: string;
  grantVersion: number;
  supersedesGrantId: string | null;
  auditRef: string;
}
export interface PersonalDataGrantRequestInput {
  granteeType: string;
  granteeRef: string;
  scopeMode: string;
  dataScope: Record<string, unknown>;
  purposeCode: string;
  allowedActions: string[];
  consentBasis: string;
  policyVersion: string;
  requestedExpiresAt?: string | null;
  supersedesGrantId?: string | null;
}
export interface PersonalGrantRepository {
  list(sessionToken: string): Promise<PersonalDataGrantSummary[]>;
  createRequest(sessionToken: string, input: PersonalDataGrantRequestInput): Promise<{
    grantId: string; status: string; grantVersion: number; auditRef: string; requestedExpiresAt: string | null;
  }>;
  revoke(sessionToken: string, grantId: string, options: { reason: string; expectedVersion: number }): Promise<{
    grantId: string; status: string; grantVersion: number; revokedAt: string | null;
  }>;
  listEvents(sessionToken: string, grantId: string): Promise<Array<{
    eventId: string; eventType: string; purposeCode: string; action: string | null;
    requestRef: string | null; occurredAt: string; policyVersion: string;
  }>>;
}
export declare function createPersonalGrantRepository(pool: {connect: Function}): PersonalGrantRepository;
export declare const PERSONAL_GRANT_REASONS: string[];

export interface PersonalTypedRef {
  sourceType: string;
  sourceId: string;
  sourceRevision: string;
}
export interface PersonalWriteResult {
  id: string;
  resourceType: string;
  replayed: boolean;
  [key: string]: unknown;
}
export interface PersonalObjectsRepository {
  listSaves(sessionToken: string): Promise<Record<string, unknown>[]>;
  createSave(sessionToken: string, input: {
    sourceRef: PersonalTypedRef; relationType: string; labelSnapshot?: string | null; idempotencyKey?: string | null;
  }): Promise<PersonalWriteResult>;
  updateSave(sessionToken: string, saveId: string, input: {
    status?: string | null; labelSnapshot?: string | null; expectedVersion: number;
  }): Promise<Record<string, unknown>>;
  removeSave(sessionToken: string, saveId: string, expectedVersion: number): Promise<Record<string, unknown>>;

  listCollections(sessionToken: string): Promise<Record<string, unknown>[]>;
  createCollection(sessionToken: string, input: { title: string; description?: string | null }): Promise<Record<string, unknown>>;
  updateCollection(sessionToken: string, collectionId: string, input: {
    title?: string | null; description?: string | null; status?: string | null; expectedVersion: number;
  }): Promise<Record<string, unknown>>;
  deleteCollection(sessionToken: string, collectionId: string, expectedVersion: number): Promise<Record<string, unknown>>;
  listCollectionItems(sessionToken: string, collectionId: string): Promise<Record<string, unknown>[]>;
  addCollectionItem(sessionToken: string, collectionId: string, input: {
    sourceRef: PersonalTypedRef; positionKey: string; idempotencyKey?: string | null;
  }): Promise<PersonalWriteResult>;
  removeCollectionItem(sessionToken: string, collectionId: string, collectionItemId: string): Promise<Record<string, unknown>>;

  listNotes(sessionToken: string): Promise<Record<string, unknown>[]>;
  createNote(sessionToken: string, input: {
    targetRef: PersonalTypedRef; noteTitle?: string | null; noteBody: string;
    noteStatus?: string | null; idempotencyKey?: string | null;
  }): Promise<PersonalWriteResult>;
  updateNote(sessionToken: string, noteId: string, input: {
    noteTitle?: string | null; noteBody?: string | null; noteStatus?: string | null; expectedVersion: number;
  }): Promise<Record<string, unknown>>;
  deleteNote(sessionToken: string, noteId: string, expectedVersion: number): Promise<Record<string, unknown>>;

  listTags(sessionToken: string): Promise<Record<string, unknown>[]>;
  createTag(sessionToken: string, input: { tagName: string; colorToken?: string | null }): Promise<Record<string, unknown>>;
  updateTag(sessionToken: string, tagId: string, input: {
    tagName?: string | null; colorToken?: string | null; expectedVersion: number;
  }): Promise<Record<string, unknown>>;
  deleteTag(sessionToken: string, tagId: string, expectedVersion: number): Promise<Record<string, unknown>>;

  assignTag(sessionToken: string, input: {
    tagId: string; targetType: string; targetId: string; idempotencyKey?: string | null;
  }): Promise<PersonalWriteResult>;
  unassignTag(sessionToken: string, input: {
    tagId: string; targetType: string; targetId: string;
  }): Promise<Record<string, unknown>>;
  listTagAssignments(sessionToken: string): Promise<Record<string, unknown>[]>;
}
export declare function createPersonalObjectsRepository(pool: {connect: Function}): PersonalObjectsRepository;
export declare const PERSONAL_OBJECT_REASONS: string[];

// G6 Studio→Personal 引用/复制与个人副本（B3 §11.7.14 / XWK-007 / XWK-018）。
export interface StudioPersonalSave {
  id: string;
  sourceType: string;
  sourceId: string;
  sourceRevision: string;
  relationType: string;
  status: string;
  labelSnapshot: string | null;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
}
export interface StudioPersonalCopy {
  id: string;
  sourceType: string;
  sourceId: string;
  sourceRevision: string;
  sourceRevisionNo: number | null;
  sourceProjectId: string | null;
  title: string | null;
  copyText: string | null;
  copyPayload: Record<string, unknown>;
  rightsSnapshot: Record<string, unknown>;
  provenance: Record<string, unknown>;
  status: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  sourceState?: string;
}
export interface StudioPersonalRepository {
  createConnection(sessionToken: string, input: {
    action: 'REFERENCE' | 'COPY';
    sourceRef: PersonalTypedRef;
    idempotencyKey?: string | null;
  }): Promise<{
    mode: 'REFERENCE' | 'COPY';
    save?: StudioPersonalSave;
    copy?: StudioPersonalCopy;
    resourceId: string;
    sourceState: string;
    replayed: boolean;
    receiptId: string;
  }>;
  listCopies(sessionToken: string): Promise<StudioPersonalCopy[]>;
  removeCopy(sessionToken: string, copyId: string, expectedVersion: number): Promise<StudioPersonalCopy>;
}
export declare function createStudioPersonalRepository(pool: {connect: Function}): StudioPersonalRepository;
export declare const STUDIO_SOURCE_KINDS: Readonly<Record<'studio_research_collection' | 'studio_reading_note', string>>;

export interface PersonalAccountPreferences {
  audioMuted: boolean;
  proactiveHintsEnabled: boolean;
  promptTypes: { research_suggestion: boolean; general_proactive: boolean };
  rowVersion: number;
  source: 'ACCOUNT_PERSISTED' | 'ACCOUNT_DEFAULT';
  updatedAt: string | null;
}
export interface PersonalPreferenceEvent {
  eventId: string;
  resourceType: string;
  scope: 'ACCOUNT';
  changeSource: 'USER_EXPLICIT' | 'USER_RESTORE';
  rowVersion: number;
  beforeState: Record<string, unknown> | null;
  afterState: Record<string, unknown>;
  restoredFromVersion: number | null;
  changedAt: string;
}
export interface PersonalPreferencesRepository {
  getPreferences(sessionToken: string): Promise<{ preferences: PersonalAccountPreferences; persisted: boolean }>;
  listPreferenceEvents(sessionToken: string): Promise<PersonalPreferenceEvent[]>;
  updatePreferences(sessionToken: string, input: {
    expectedVersion: number;
    audioMuted?: boolean;
    proactiveHintsEnabled?: boolean;
    promptTypes?: { research_suggestion?: boolean; general_proactive?: boolean };
    idempotencyKey?: string | null;
  }): Promise<{
    preferences: PersonalAccountPreferences; changed: boolean; replayed: boolean; event: PersonalPreferenceEvent | null;
  }>;
  restorePreferenceVersion(sessionToken: string, input: {
    targetVersion: number; expectedVersion: number; idempotencyKey?: string | null;
  }): Promise<{
    preferences: PersonalAccountPreferences; changed: boolean; replayed: boolean; event: PersonalPreferenceEvent | null;
  }>;
}
export declare function createPersonalPreferencesRepository(pool: {connect: Function}): PersonalPreferencesRepository;
export declare const PERSONAL_PREFERENCE_REASONS: string[];
export declare const ACCOUNT_PREFERENCE_DEFAULTS: {
  readonly audioMuted: boolean;
  readonly proactiveHintsEnabled: boolean;
  readonly promptTypes: { readonly research_suggestion: boolean; readonly general_proactive: boolean };
};
export declare const ACCOUNT_PREFERENCE_MUTABLE_PROMPT_TYPES: readonly string[];
export declare const ACCOUNT_PREFERENCE_MANDATORY_PROMPT_TYPES: readonly string[];

export interface PersonalExportCategoryPreview {
  key: string;
  label: string;
  description: string;
  formats: string[];
  itemCount: number;
  detail: Record<string, number>;
}
export interface PersonalExportRecord {
  exportId: string;
  status: 'READY' | 'REVOKED' | 'EXPIRED' | 'FAILED';
  categories: string[];
  scope: Record<string, unknown>;
  manifest: Record<string, unknown>;
  exclusions: Array<Record<string, unknown>>;
  policyVersion: string;
  packageSha256: string | null;
  packageSizeBytes: number | null;
  temporaryCopyState: 'PRESENT' | 'PURGED' | 'NONE';
  expiresAt: string;
  revokedAt: string | null;
  revocationReason: string | null;
  purgedAt: string | null;
  failureReason: string | null;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
}
export interface PersonalExportReceipt {
  receiptId: string;
  exportId: string;
  receiptType: string;
  detail: Record<string, unknown>;
  occurredAt: string;
}
export interface PersonalExportPreview {
  ok: true;
  policyVersion: string;
  schemaVersion: string;
  validityDays: number;
  defaultCategories: string[];
  categories: PersonalExportCategoryPreview[];
  exclusions: Array<Record<string, unknown>>;
  unavailableCategories: Array<Record<string, unknown>>;
  sourceRevisions: Array<{ sourceType: string; sourceId: string; sourceRevision: string; ref: string }>;
  sourceRevisionsTruncated: boolean;
  delivery: Record<string, unknown>;
}
export interface PersonalExportRepository {
  preview(sessionToken: string): Promise<PersonalExportPreview>;
  listExports(sessionToken: string): Promise<{ exports: PersonalExportRecord[]; cleaned: number }>;
  getExport(sessionToken: string, exportId: string): Promise<{
    export: PersonalExportRecord; receipts: PersonalExportReceipt[]; cleaned: number;
  }>;
  createExport(sessionToken: string, input: {
    categories: string[]; idempotencyKey?: string | null;
  }): Promise<{
    export: PersonalExportRecord;
    receipt: PersonalExportReceipt | null;
    receipts: PersonalExportReceipt[];
    downloadToken: string | null;
    downloadPath: string | null;
    replayed: boolean;
  }>;
  revokeExport(sessionToken: string, exportId: string, input: {
    reason: string; expectedVersion?: number | null;
  }): Promise<{
    export: PersonalExportRecord;
    receipt: PersonalExportReceipt | null;
    receipts: PersonalExportReceipt[];
    replayed: boolean;
  }>;
  issueDownloadCredential(sessionToken: string, exportId: string): Promise<Record<string, unknown>>;
  downloadExport(sessionToken: string, exportId: string, token: string): Promise<Record<string, unknown>>;
}
export declare function createPersonalExportRepository(
  pool: { connect: Function },
  options?: Record<string, unknown>,
): PersonalExportRepository;
export declare const PERSONAL_EXPORT_REASONS: string[];
export declare const PERSONAL_DATA_RIGHTS_POLICY_VERSION: string;
export declare const PERSONAL_EXPORT_CATEGORIES: readonly Array<Record<string, unknown>>;
export declare const PERSONAL_EXPORT_CATEGORY_KEYS: readonly string[];
export declare const PERSONAL_EXPORT_EXCLUSIONS: readonly Array<Record<string, unknown>>;
export declare const PERSONAL_EXPORT_UNAVAILABLE_CATEGORIES: readonly Array<Record<string, unknown>>;
export declare const PERSONAL_EXPORT_VALIDITY_DAYS: number;
export declare const PERSONAL_EXPORT_SCHEMA_VERSION: string;
export declare const PERSONAL_EXPORT_MAX_PACKAGE_BYTES: number;
export declare function buildExportPackage(input: Record<string, unknown>): {
  categories: string[];
  scope: Record<string, unknown>;
  exclusions: Array<Record<string, unknown>>;
  manifest: Record<string, unknown>;
  files: Array<{ path: string; content: string }>;
};
export declare function normalizeExportCategories(categories: unknown): string[];
export declare function canonicalJson(value: unknown): string;
export declare function sha256Hex(value: unknown): string;
export declare function digestOf(value: unknown): string;
export declare function toCsv(headers: string[], rows: Array<Record<string, unknown>>): string;
export declare function buildZip(
  entries: Array<{ path: string; data: Buffer | Uint8Array | string }>,
  options?: { mtime?: Date },
): Buffer;
export declare function crc32(input: Buffer | Uint8Array | string): number;

export interface PersonalDeletionPreview {
  ok: true;
  policyVersion: string;
  previewDigest: string;
  scope: 'ITEM' | 'PERSONAL_SPACE';
  targetType: string | null;
  targetId: string | null;
  target: Record<string, unknown> | null;
  targetExists: boolean | null;
  estimatedDeletions: Record<string, number>;
  relations: Record<string, number>;
  willProcess: Record<string, unknown>;
  impact: Record<string, unknown>;
  holds: Array<Record<string, unknown>>;
  retained: Array<Record<string, unknown>>;
  backupNotice: Record<string, unknown>;
  sourceObjects: Record<string, unknown>;
  unsupported: Array<Record<string, unknown>>;
  requiresConfirmation: boolean;
  confirmationInstruction: string;
}
export interface PersonalDeletionRecord {
  deletionId: string;
  scope: 'ITEM' | 'PERSONAL_SPACE';
  targetType: string | null;
  targetId: string | null;
  status: 'COMPLETED' | 'PARTIAL' | 'BLOCKED' | 'FAILED';
  previewDigest: string;
  previewSummary: Record<string, unknown>;
  result: Record<string, unknown>;
  rowVersion: number;
  createdAt: string;
  completedAt: string | null;
  updatedAt: string;
}
export interface PersonalDeletionReceipt {
  receiptId: string;
  deletionId: string;
  receiptType: 'COMPLETED' | 'PARTIAL' | 'BLOCKED' | 'FAILED' | 'RETRY';
  detail: Record<string, unknown>;
  occurredAt: string;
}
export interface PersonalDeletionRepository {
  preview(sessionToken: string, input: {
    scope: string; targetType?: string | null; targetId?: string | null;
  }): Promise<PersonalDeletionPreview>;
  listDeletions(sessionToken: string): Promise<{ deletions: PersonalDeletionRecord[] }>;
  getDeletion(sessionToken: string, deletionId: string): Promise<{
    deletion: PersonalDeletionRecord; receipts: PersonalDeletionReceipt[];
  }>;
  createDeletion(sessionToken: string, input: {
    scope: string;
    targetType?: string | null;
    targetId?: string | null;
    previewDigest: string;
    confirmed: boolean;
    confirmationText: string;
    idempotencyKey?: string | null;
  }): Promise<{
    deletion: PersonalDeletionRecord;
    receipt: PersonalDeletionReceipt | null;
    receipts: PersonalDeletionReceipt[];
    replayed: boolean;
    failed: boolean;
  }>;
  retryDeletion(sessionToken: string, deletionId: string, input?: {
    idempotencyKey?: string | null;
  }): Promise<{
    deletion: PersonalDeletionRecord;
    receipt: PersonalDeletionReceipt | null;
    receipts: PersonalDeletionReceipt[];
    replayed: boolean;
    failed: boolean;
  }>;
}
export declare function createPersonalDeletionRepository(pool: { connect: Function }): PersonalDeletionRepository;
export declare const PERSONAL_DELETION_REASONS: string[];

// P-03 个人体验：兴趣脉络 / 继续体验 Resume / 我的旅程（B3 V1.72 §11.7.11）。
export interface PersonalInterestExpression { text: string; expression_kind: string; added_at?: string; }
export interface PersonalInterestTopic {
  id: string;
  title: string;
  description: string | null;
  topicStatus: string;
  expressions: PersonalInterestExpression[];
  evidenceRefs: unknown[];
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}
export interface PersonalInterestRelation {
  id: string;
  fromTopicId: string;
  toTopicId: string;
  relationType: string;
  relationNote: string | null;
  evidenceRefs: unknown[];
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}
export interface PersonalInterestCandidate {
  id: string;
  proposedTitle: string;
  explanation: string;
  evidenceRefs: unknown[];
  candidateSource: string;
  candidateStatus: string;
  createdByActorRef: string;
  acceptedTopicId: string | null;
  candidateVersion: number;
  createdAt: string;
  updatedAt: string;
  decidedAt: string | null;
}
export interface PersonalResumeItem {
  id: string;
  sourceSurface: string;
  sourceType: string;
  sourceId: string;
  sourceRevision: string;
  checkpointRef: Record<string, unknown>;
  focusRef: Record<string, unknown> | null;
  recoverySummary: string;
  nextStep: string | null;
  returnAnchor: Record<string, unknown>;
  resumeStatus: string;
  lastRecoveredAt: string | null;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}
export interface PersonalJourneyNode {
  node_id: string;
  title: string;
  summary?: string | null;
  stage?: string | null;
  branch_id?: string | null;
  parent_node_id?: string | null;
  checkpoint_ref?: unknown;
  confirmed?: boolean;
  [key: string]: unknown;
}
export interface PersonalJourneyState {
  confirmed_nodes: PersonalJourneyNode[];
  candidate_nodes: PersonalJourneyNode[];
  edges: Array<Record<string, unknown>>;
  branches: Array<Record<string, unknown>>;
  stages: Array<Record<string, unknown>>;
  unresolved_questions: string[];
  current_branch_id: string | null;
}
export interface PersonalJourney {
  id: string;
  title: string;
  goal: string | null;
  description: string | null;
  journeyStatus: string;
  journeyState: PersonalJourneyState;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}
export interface PersonalDomainEvent {
  id: string;
  aggregateType: string;
  aggregateId: string;
  aggregateVersion: number;
  eventType: string;
  actorType: string;
  actorRef: string;
  eventRefs: unknown[];
  occurredAt: string;
}
export interface PersonalResumeRegistry {
  resolveCheckpoint(surface: string, checkpoint: unknown, sourceRef?: {
    sourceType: string; sourceId: string; sourceRevision: string;
  }): { ok: boolean; reasonCode?: string; checkpoint?: unknown };
  authorizeRecovery?(input: {
    principalId: string; item: PersonalResumeItem; sourceRef: { sourceType: string; sourceId: string; sourceRevision: string };
    checkpoint: unknown;
  }): { ok: boolean; reasonCode?: string; markInvalid?: boolean };
  buildRecoveryContext?(input: {
    principalId: string; item: PersonalResumeItem; checkpoint: unknown; base: Record<string, unknown>;
  }): Record<string, unknown>;
  recordRecoveryAttempt?(input: { resumeItemId: string; sourceSurface: string; status: string }): Record<string, unknown> | null;
  verifySource?(input: {
    surface: string; checkpoint: unknown;
    sourceRef?: { sourceType: string; sourceId: string; sourceRevision: string };
  }): Promise<{ ok: boolean; reasonCode?: string; markInvalid?: boolean }> | { ok: boolean; reasonCode?: string; markInvalid?: boolean };
}
export interface PersonalExperienceRepository {
  listInterests(sessionToken: string): Promise<{
    items: PersonalInterestTopic[]; relations: PersonalInterestRelation[]; nextCursor: string | null;
  }>;
  createInterest(sessionToken: string, input: {
    title: string; description?: string | null;
    expression: { text: string; expression_kind: string }; idempotencyKey?: string | null;
  }): Promise<{ item: PersonalInterestTopic; rowVersion: number; receiptId?: string | null; replayed: boolean }>;
  getInterest(sessionToken: string, interestId: string): Promise<{ item: PersonalInterestTopic; rowVersion: number }>;
  updateInterest(sessionToken: string, interestId: string, input: {
    title?: string; description?: string | null; topicStatus?: string; expectedVersion: number; idempotencyKey?: string | null;
  }): Promise<{ item: PersonalInterestTopic; rowVersion: number; receiptId?: string | null; replayed: boolean }>;
  removeInterest(sessionToken: string, interestId: string, expectedVersion: number, idempotencyKey?: string | null):
    Promise<{ item: PersonalInterestTopic; rowVersion: number; receiptId?: string | null; replayed: boolean }>;
  listCandidates(sessionToken: string): Promise<{
    items: PersonalInterestCandidate[]; nextCursor: string | null; closedReason: string;
  }>;
  decideCandidate(sessionToken: string, candidateId: string, input: {
    decision: string; expectedVersion: number; idempotencyKey?: string | null;
  }): Promise<{
    candidate: PersonalInterestCandidate; topic: PersonalInterestTopic | null;
    rowVersion: number; receiptId?: string | null; replayed: boolean;
  }>;
  createRelation(sessionToken: string, input: {
    fromTopicId: string; toTopicId: string; relationType?: string; relationNote?: string | null; idempotencyKey?: string | null;
  }): Promise<{ item: PersonalInterestRelation; rowVersion: number; receiptId?: string | null; replayed: boolean }>;
  removeRelation(sessionToken: string, relationId: string, expectedVersion: number):
    Promise<{ item: PersonalInterestRelation; rowVersion: number; replayed: boolean }>;
  listResumeItems(sessionToken: string): Promise<{ items: PersonalResumeItem[]; nextCursor: string | null }>;
  createResumeItem(sessionToken: string, input: {
    sourceSurface: string;
    sourceRef: { sourceType: string; sourceId: string; sourceRevision: string };
    checkpointRef: Record<string, unknown>;
    focusRef?: Record<string, unknown> | null;
    recoverySummary: string;
    nextStep?: string | null;
    returnAnchor: Record<string, unknown>;
    idempotencyKey?: string | null;
  }, registry?: PersonalResumeRegistry): Promise<{
    item: PersonalResumeItem; rowVersion: number; receiptId?: string | null; replayed: boolean;
  }>;
  getResumeItem(sessionToken: string, resumeItemId: string): Promise<{ item: PersonalResumeItem; rowVersion: number }>;
  updateResumeItem(sessionToken: string, resumeItemId: string, input: {
    recoverySummary?: string; nextStep?: string | null; focusRef?: Record<string, unknown> | null;
    returnAnchor?: Record<string, unknown>; resumeStatus?: string; expectedVersion: number;
    idempotencyKey?: string | null;
  }): Promise<{ item: PersonalResumeItem; rowVersion: number; receiptId?: string | null; replayed: boolean }>;
  deleteResumeItem(sessionToken: string, resumeItemId: string, expectedVersion: number, idempotencyKey?: string | null):
    Promise<{ item: PersonalResumeItem; rowVersion: number; receiptId?: string | null; replayed: boolean }>;
  recoverResumeItem(sessionToken: string, resumeItemId: string, registry?: PersonalResumeRegistry, idempotencyKey?: string | null):
    Promise<{
      status: 'READY' | 'BLOCKED'; reason_code?: string; recovery_context?: Record<string, unknown>;
      return_anchor?: Record<string, unknown>; row_version?: number; receipt_id?: string | null; replayed?: boolean;
    }>;
  listJourneys(sessionToken: string): Promise<{ items: PersonalJourney[]; nextCursor: string | null }>;
  createJourney(sessionToken: string, input: {
    title: string; goal?: string | null; description?: string | null; idempotencyKey?: string | null;
  }): Promise<{ item: PersonalJourney; rowVersion: number; receiptId?: string | null; replayed: boolean }>;
  getJourney(sessionToken: string, journeyId: string): Promise<{ item: PersonalJourney; rowVersion: number }>;
  updateJourney(sessionToken: string, journeyId: string, input: {
    title?: string; goal?: string | null; description?: string | null;
    expectedVersion: number; idempotencyKey?: string | null;
  }): Promise<{ item: PersonalJourney; rowVersion: number; receiptId?: string | null; replayed: boolean }>;
  deleteJourney(sessionToken: string, journeyId: string, expectedVersion: number, idempotencyKey?: string | null):
    Promise<{ item: PersonalJourney; rowVersion: number; receiptId?: string | null; replayed: boolean }>;
  commandJourney(sessionToken: string, journeyId: string, input: {
    command: string; payload: Record<string, unknown>;
    expectedVersion: number; idempotencyKey?: string | null;
    verifyExternalCheckpoint?: (checkpoint: unknown) =>
      Promise<{ ok: boolean; reasonCode?: string; markInvalid?: boolean }>;
  }): Promise<{ item: PersonalJourney; rowVersion: number; receiptId?: string | null; replayed: boolean }>;
  listDomainEvents(sessionToken: string, aggregateType?: string | null, aggregateId?: string | null):
    Promise<PersonalDomainEvent[]>;
}
export declare function createPersonalExperienceRepository(pool: { connect: Function }): PersonalExperienceRepository;
export declare const PERSONAL_INTEREST_TOPIC_STATUSES: readonly string[];
export declare const PERSONAL_CANDIDATE_DECISIONS: readonly string[];
export declare const PERSONAL_CANDIDATE_STATUSES: readonly string[];
export declare const PERSONAL_RESUME_SOURCE_SURFACES: readonly string[];
export declare const PERSONAL_RESUME_READY_SURFACES: readonly string[];
export declare const PERSONAL_RESUME_STATUSES: readonly string[];
export declare const PERSONAL_JOURNEY_STATUSES: readonly string[];
export declare const PERSONAL_JOURNEY_COMMANDS: readonly string[];
export declare const PERSONAL_JOURNEY_EDGE_TYPES: readonly string[];
export declare const PERSONAL_EXPERIENCE_REASONS: readonly string[];
export declare function emptyJourneyState(): PersonalJourneyState;
export declare function isValidReturnAnchor(anchor: unknown): boolean;
export declare function isValidTypedRef(ref: unknown): boolean;
export declare function isPlainJsonEnvelope(value: unknown, maxBytes: number, maxDepth?: number): boolean;
export declare function isValidJourneyCheckpoint(
  surface: string,
  checkpoint: unknown,
  sourceRef?: { sourceType: string; sourceId: string; sourceRevision: string } | null,
): { journeyId: string; journeyRevision: number } | null;
export declare function resolveWatchResumeCheckpoint(
  checkpoint: unknown,
  sourceRef?: { sourceType: string; sourceId: string; sourceRevision: string } | null,
): { ok: boolean; reasonCode?: string; checkpoint?: { workId: string; revisionId: string; deviceScope: string; watchSessionVersion: number } };
export declare function isValidWatchCheckpoint(
  surface: string,
  checkpoint: unknown,
  sourceRef?: { sourceType: string; sourceId: string; sourceRevision: string } | null,
): { workId: string; revisionId: string; deviceScope: string; watchSessionVersion: number } | null;

// H-04 / API-081 观看进度（public.watch_sessions，本人 + 精确修订 + 设备作用域）
export interface WatchProgressItem {
  id: string;
  workId: string;
  revisionId: string;
  chapterRef: string | null;
  playhead: number;
  playheadUnit: string;
  deviceScope: string;
  rowVersion: number;
  sessionState?: "ACTIVE" | "ENDED";
  endedAt?: string | null;
  completionState?: "NOT_MARKED" | "USER_MARKED_COMPLETE";
  exitReason?: "USER_END" | "USER_MARKED_COMPLETE" | null;
  updatedAt: string;
}
export interface WatchSessionRepository {
  readProgress(sessionToken: string, input: {
    workId: string; revisionId: string; deviceScope?: string | null;
  }): Promise<{ item: WatchProgressItem | null }>;
  listOwnProgress(sessionToken: string, options?: { limit?: number }): Promise<{ items: WatchProgressItem[] }>;
  saveProgress(sessionToken: string, input: {
    action?: "SAVE_POSITION" | "END_SESSION";
    workId: string; revisionId: string;
    chapterRef?: string | null; playhead: number; playheadUnit?: string | null;
    deviceScope?: string | null; expectedVersion?: number | null; idempotencyKey?: string | null;
  }): Promise<{
    item: WatchProgressItem | null;
    replay?: Record<string, unknown>;
    rowVersion: number;
    replayed: boolean;
    action?: "SAVE_POSITION" | "END_SESSION";
    receiptId?: string | null;
    alreadyEnded?: boolean;
  }>;
}
export declare function createWatchSessionRepository(pool: { connect: Function }): WatchSessionRepository;
export declare const WATCH_PLAYHEAD_UNITS: readonly string[];
export declare const WATCH_DEFAULT_DEVICE_SCOPE: string;
export declare const WATCH_DEVICE_SCOPE_RE: RegExp;
export declare const WATCH_CHAPTER_REF_MAX: number;
export declare function validWatchPlayhead(value: unknown): boolean;

export interface HistoricalSpaceEvidenceResult {
  status: 'NO_SPATIAL_CLAIMS' | 'CLAIMS_PRESENT_UNVERIFIED';
  available: boolean;
  coverage: Record<string, unknown>;
  gaps: string[];
  claims: Array<Record<string, unknown>>;
}
export declare function classifyHistoricalSpaceEvidence(item: Record<string, unknown>): Record<string, unknown>;
export declare function summarizeHistoricalSpaceEvidence(payload: unknown): HistoricalSpaceEvidenceResult;
export declare function createHistoricalSpaceEvidenceRepository(pool: {connect: Function}): {
  list(sessionToken: string, topic?: string | null): Promise<HistoricalSpaceEvidenceResult>;
};
