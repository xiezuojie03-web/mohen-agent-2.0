import {afterEach,beforeEach,expect,it,vi} from 'vitest';
const fx=vi.hoisted(()=>({run:vi.fn(),queryRows:vi.fn(),spawn:vi.fn(),local:vi.fn(()=>false),dispatch:vi.fn(),factory:vi.fn()}));
const d00=vi.hoisted(()=>({
  sweep:vi.fn(),open:vi.fn(),latest:vi.fn(),epoch:vi.fn(),markExpired:vi.fn(),createPending:vi.fn(),
}));
vi.mock('../../packages/data-access/src/index.mjs',()=>({run:fx.run,queryRows:fx.queryRows}));
vi.mock('node:child_process',()=>({spawn:fx.spawn}));
vi.mock('../../apps/web/lib/studio-execution-authority',()=>({isExecutionAuthorityReady:fx.local,startVerifier:vi.fn(),startDynamicTokenService:vi.fn(),buildAuthEnv:vi.fn(),executionDigest:vi.fn()}));
vi.mock('../../apps/web/lib/studio-d00-authorization',()=>({
  sweepExpiredD00Authorizations:d00.sweep,
  readOpenD00Authorization:d00.open,
  readLatestD00AuthorizationForInput:d00.latest,
  readD00HoldEpoch:d00.epoch,
  markD00AuthorizationExpired:d00.markExpired,
  createPendingD00Authorization:d00.createPending,
}));
vi.mock('../../pipelines/data-production/orchestrator/cloud-production-dispatch.mjs',()=>({createCloudProductionDispatch:fx.factory,cloudProductionFromStage:vi.fn(()=>'D00'),cloudProductionEndStage:vi.fn(v=>v?.to_stage??'D02')}));
import {triggerProduction,getProductionBlocker,d00RegistryPolicy} from '../../apps/web/lib/studio-production';
const id='123e4567-e89b-42d3-a456-426614174001';
const boundRun='123e4567-e89b-42d3-a456-4266141740aa';
const authId='123e4567-e89b-42d3-a456-4266141740bb';
const epoch='d00-auth-test-epoch';
const source={originalId:id,pageNumber:1,sourceVersionId:id,sha256:'a'.repeat(64),assetRevisionId:id,contentType:'text/plain',byteSize:10,uploadStartedAt:'2026-11-10T00:00:00.000Z',uploadVerifiedAt:'2026-11-10T00:01:00.000Z'};
const insertSql=(sql:unknown)=>String(sql).includes('insert into control.production_runs');
afterEach(()=>vi.unstubAllEnvs());
beforeEach(()=>{
  vi.clearAllMocks();
  vi.stubEnv('MOHEN_CLOUD_EXECUTION_ENABLED','true');
  vi.stubEnv('MOHEN_CLOUD_EXECUTOR_URL','https://private-worker.invalid/execute');
  vi.stubEnv('MOHEN_CLOUD_EXECUTOR_CREDENTIAL','synthetic-credential-at-least-32-characters');
  fx.factory.mockReturnValue(fx.dispatch);
  fx.dispatch.mockImplementation(async e=>({run_id:e.run_id,status:'HOLD',stage:'D00',reason_code:'INDEPENDENT_GATE_NOT_VERIFIED'}));
  fx.run.mockResolvedValue(undefined);
  fx.queryRows.mockImplementation(async (sql,params)=>insertSql(sql)?[{run_id:params?.run_id??boundRun}]:[]);
  const policy=d00RegistryPolicy();
  d00.sweep.mockResolvedValue(undefined);
  d00.epoch.mockResolvedValue(epoch);
  d00.open.mockResolvedValue({authorizationId:authId,runId:boundRun,status:'approved',
    registryDigest:policy?.registryDigest,holdEpoch:epoch});
  d00.latest.mockResolvedValue(null);
  d00.markExpired.mockResolvedValue(undefined);
  d00.createPending.mockResolvedValue(null);
});
it('cloud profile uses authenticated remote dispatch, retaining independent authorizers on executor',async()=>{
 expect(getProductionBlocker(source)).toBe(null);const r=await triggerProduction(id,'cloud test',id,source,'synthetic-owner-session');
 expect(r.started).toBe(true);expect(fx.spawn).not.toHaveBeenCalled();expect(fx.local).not.toHaveBeenCalled();
 const e=fx.dispatch.mock.calls[0][0];expect(e.scope.root_task_id).toBe(id);expect(e.scope.project_id).toBe(id);expect(e.consumer_method_plan.methods[0].method_id).toBe('C01');
 expect(e.run_id).toBe(boundRun);
 const insert=fx.queryRows.mock.calls.find(c=>insertSql(c[0]));
 expect(insert?.[1]?.metadata).toContain('input_digest');
 expect(insert?.[1]?.metadata).not.toContain('synthetic-owner-session');
});
it('network uncertainty after a claimed run retains exact identity and does not force HOLD or redispatch',async()=>{
 fx.dispatch.mockRejectedValue(Error('CLOUD_EXECUTOR_UNCERTAIN'));const r=await triggerProduction(id,'cloud test',id,source,'synthetic-owner-session');
 expect(r.started).toBe(false);expect(r.runId).not.toBe('');expect(r.reason).toBe('production_cloud_dispatch_uncertain');expect(fx.dispatch).toHaveBeenCalledTimes(1);expect(fx.spawn).not.toHaveBeenCalled();
 const sql=String(fx.queryRows.mock.calls.find(c=>String(c[0]).includes("CLOUD_DISPATCH_UNCLAIMED"))?.[0]);
 expect(sql).toContain("'claimed_at' is null");
 expect(fx.run.mock.calls.some(c=>String(c[0]).includes('cloud_dispatch_uncertain')&&String(c[0]).includes("status='RUNNING'"))).toBe(true);
});
it('failed delivery before claim atomically records a bounded HOLD, without inventing Gate PASS',async()=>{
 fx.dispatch.mockRejectedValue(Error('CLOUD_EXECUTOR_UNCERTAIN'));
 fx.queryRows.mockImplementation(async (sql,params)=>{
   if(insertSql(sql))return [{run_id:params?.run_id??boundRun}];
   return params?.id?[{run_id:params.id}]:[];
 });
 const r=await triggerProduction(id,'cloud test',id,source,'synthetic-owner-session');
 expect(r.started).toBe(false);expect(r.runId).toBeTruthy();
 expect(r.reason).toBe('production_cloud_unclaimed_hold');
 const update=fx.queryRows.mock.calls.find(c=>String(c[0]).includes('CLOUD_DISPATCH_UNCLAIMED'));
 expect(update).toBeDefined();
 expect(String(update![0])).toContain("status='RUNNING'");
 expect(String(update![0])).toContain("'claimed_at' is null");
 expect(String(update![0])).toContain("set status='HOLD'");
 expect(String(update![0])).toContain("'disposition','HOLD'");
 expect(update![1].id).toBe(r.runId);
 expect(fx.run.mock.calls.some(c=>String(c[0]).includes('cloud_dispatch_uncertain'))).toBe(false);
 expect(fx.dispatch).toHaveBeenCalledTimes(1);
 expect(fx.spawn).not.toHaveBeenCalled();
});
it('failed persistence cannot falsely report the cloud Runner as stopped',async()=>{
 fx.dispatch.mockRejectedValue(Error('CLOUD_EXECUTOR_UNCERTAIN'));
 fx.queryRows.mockImplementation(async (sql,params)=>{
   if(insertSql(sql))return [{run_id:params?.run_id??boundRun}];
   throw Error('DB unavailable');
 });
 const r=await triggerProduction(id,'cloud test',id,source,'synthetic-owner-session');
 expect(r.reason).toBe('production_cloud_dispatch_uncertain');
 expect(r.started).toBe(false);expect(fx.spawn).not.toHaveBeenCalled();
});
it('malformed cloud configuration blocks before run registration',async()=>{
 fx.factory.mockImplementation(()=>{throw Error('CLOUD_EXECUTOR_CONFIG_INVALID')});const r=await triggerProduction(id,'cloud test',id,source,'synthetic-owner-session');
 expect(r.reason).toBe('production_cloud_executor_not_configured');expect(fx.run).not.toHaveBeenCalled();expect(fx.spawn).not.toHaveBeenCalled();
});

it('executor setup HOLD is not announced as production started',async()=>{
 fx.dispatch.mockImplementation(async e=>({run_id:e.run_id,status:'HOLD',stage:'D00',reason_code:'CLOUD_EXECUTOR_SETUP_FAILED'}));
 const r=await triggerProduction(id,'cloud test',id,source,'synthetic-owner-session');
 expect(r.started).toBe(false);expect(r.reason).toBe('production_cloud_execution_hold');expect(fx.spawn).not.toHaveBeenCalled();
});

it('an explicitly requested stage refuses to start without an approved authorization or usable pre-approval',async()=>{
 d00.open.mockResolvedValue(null);d00.latest.mockResolvedValue(null);d00.createPending.mockResolvedValue(null);
 const r=await triggerProduction(id,'cloud test',id,source,'synthetic-owner-session','D00');
 expect(r.started).toBe(false);expect(r.runId).toBe('');
 expect(r.reason).toBe('production_d00_approval_binding_required');
 expect(fx.run.mock.calls.some(c=>String(c[0]).includes('insert into control.production_runs'))).toBe(false);
 expect(fx.run.mock.calls.some(c=>String(c[0]).includes('insert into public.research_events')&&c[1]?.event==='production_d00_authorization_unavailable')).toBe(true);
 expect(fx.dispatch).not.toHaveBeenCalled();
});
it('a matching pre-approved binding fixes the run id that D00 will be authorized for',async()=>{
 const {executionDigest}=await import('../../pipelines/data-production/orchestrator/execution-authority.mjs');
 const {buildSourceIntakeInput}=await import('../../pipelines/data-production/orchestrator/orchestrator.mjs');
 const bound='123e4567-e89b-42d3-a456-4266141740aa';
 const scope={project_id:id,root_task_id:id,original_id:id,page_number:1,source_version_id:id,
   asset_revision_id:id,raw_sha256:'a'.repeat(64),upload_started_at:source.uploadStartedAt,
   upload_verified_at:source.uploadVerifiedAt};
 const inputDigest=executionDigest(buildSourceIntakeInput({research_intent:'cloud test',scope,
   consumer_method_plan:[{method_id:'C01',method_version:'v1'}]}));
 vi.stubEnv('MOHEN_D00_APPROVED_RUN',JSON.stringify({runId:bound,inputDigest}));
 fx.queryRows.mockResolvedValue([{run_id:bound}]);
 const r=await triggerProduction(id,'cloud test',id,source,'synthetic-owner-session','D00');
 expect(r.started).toBe(true);expect(r.runId).toBe(bound);
 expect(fx.dispatch.mock.calls[0][0].run_id).toBe(bound);
 expect(fx.dispatch.mock.calls[0][0].to_stage).toBe('D00');
});
it('a pending D00 execution authorization waits without registering a run or dispatching',async()=>{
 d00.open.mockResolvedValue({authorizationId:authId,runId:boundRun,status:'pending'});
 const r=await triggerProduction(id,'cloud test',id,source,'synthetic-owner-session','D00');
 expect(r).toEqual({runId:'',started:false,reason:'production_d00_execution_authorization_pending',
   authorizationId:authId,authorizationStatus:'pending'});
 expect(fx.dispatch).not.toHaveBeenCalled();
 expect(fx.queryRows.mock.calls.some(c=>insertSql(c[0]))).toBe(false);
});
it('a rejected authorization is returned with its decision reason and is not bypassed',async()=>{
 d00.open.mockResolvedValue(null);
 d00.latest.mockResolvedValue({authorizationId:authId,status:'rejected',decisionReason:'范围不符'});
 const r=await triggerProduction(id,'cloud test',id,source,'synthetic-owner-session','D00',undefined,{requestedBy:id});
 expect(r.started).toBe(false);
 expect(r.runId).toBe('');
 expect(r.reason).toBe('production_d00_execution_authorization_rejected');
 expect(r.authorizationId).toBe(authId);
 expect(r.authorizationStatus).toBe('rejected');
 expect(r.decisionReason).toBe('范围不符');
 expect(fx.dispatch).not.toHaveBeenCalled();
 expect(fx.queryRows.mock.calls.some(c=>insertSql(c[0]))).toBe(false);
});
it('a revoked authorization is rejected with its revocation reason',async()=>{
 d00.open.mockResolvedValue(null);
 d00.latest.mockResolvedValue({authorizationId:authId,status:'revoked',revocationReason:'输入变更'});
 const r=await triggerProduction(id,'cloud test',id,source,'synthetic-owner-session','D00',undefined,{requestedBy:id});
 expect(r.reason).toBe('production_d00_execution_authorization_revoked');
 expect(r.authorizationStatus).toBe('revoked');
 expect(r.decisionReason).toBe('输入变更');
 expect(fx.dispatch).not.toHaveBeenCalled();
});
it('an approved authorization bound to a different input is not reused and a renewal asks for fresh approval',async()=>{
 d00.open.mockResolvedValue(null);
 d00.latest.mockResolvedValue({authorizationId:authId,status:'consumed'});
 d00.createPending.mockResolvedValue({authorizationId:'123e4567-e89b-42d3-a456-4266141740cc',runId:'123e4567-e89b-42d3-a456-4266141740dd'});
 const blocked=await triggerProduction(id,'cloud test',id,source,'synthetic-owner-session','D00',undefined,{requestedBy:id});
 expect(blocked.reason).toBe('production_d00_execution_authorization_consumed');
 expect(d00.createPending).not.toHaveBeenCalled();
 const renewed=await triggerProduction(id,'cloud test',id,source,'synthetic-owner-session','D00',undefined,{requestedBy:id,renewAuthorization:true});
 expect(renewed.reason).toBe('production_d00_execution_authorization_pending');
 expect(renewed.authorizationId).toBe('123e4567-e89b-42d3-a456-4266141740cc');
 expect(d00.createPending).toHaveBeenCalledTimes(1);
 expect(fx.dispatch).not.toHaveBeenCalled();
});
