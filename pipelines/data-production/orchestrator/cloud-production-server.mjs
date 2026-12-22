// Deployable adapter around the existing Runner. The web control-plane pool
// only claims its pre-registered run; the child uses a separate Producer URL.
import path from 'node:path';
import {loadRegistry} from './registry.mjs';
import {createCloudProductionHandler} from './cloud-production-dispatch.mjs';
import {claimCloudProductionRun,executeCloudProductionCli,assertCloudExecutionConfiguration} from './cloud-production-runtime.mjs';
import {resolveMachineDatabaseUrl} from './cloud-execution-readiness.mjs';
import {createPrivateWorkerPool,createDedicatedMachinePool,assertPrivateWorkerIdentity} from '../../../packages/data-access/src/private-worker-pool.mjs';
import {assertProducerIdentity} from '../../../packages/data-access/src/producer-identity.mjs';
import {createPrivateSourceRegistrationRepository} from '../../../packages/data-access/src/private-source-registration-repository.mjs';
const fail=()=>Response.json({ok:false,reason:'cloud_executor_not_configured'},{status:503,headers:{'cache-control':'no-store'}});
export function createCloudProductionServer({environment=process.env,projectRoot,control,verifyOwnerOriginal,verifyProducerConnection,execute,resumeProvider}={}){
 if(environment.MOHEN_CLOUD_EXECUTION_ENABLED!=='true'||!projectRoot||!control||
  typeof control.claim!=='function'||typeof control.hold!=='function'||typeof control.readTerminal!=='function'||
  !environment.MOHEN_CLOUD_EXECUTOR_CREDENTIAL||!environment.MOHEN_PRODUCER_DATABASE_URL)return async()=>fail();
 if(!execute){try{assertCloudExecutionConfiguration(environment);loadRegistry(projectRoot);}catch{return async()=>fail();}}
 // Verify the actual TLS login/role before claiming a RUNNING record. The
 // Runner checks identity again inside the child; this preflight keeps bad
 // database credentials from irreversibly consuming the single cloud claim.
 async function verifyProducerLogin(){
  if(verifyProducerConnection)return verifyProducerConnection();
  const url=resolveMachineDatabaseUrl(environment.MOHEN_PRODUCER_DATABASE_URL,environment.MOHEN_PRODUCER_DATABASE_PASSWORD);
  const pool=createDedicatedMachinePool(url,{ca:environment.MOHEN_DATABASE_CA_CERT});
  try{
   await assertProducerIdentity(async query=>(await pool.query(query)).rows,{cloud:true});
  }finally{await pool.end();}
 }
 async function verify(v){
  if(verifyOwnerOriginal)await verifyOwnerOriginal(v);
  else{
   const url=resolveMachineDatabaseUrl(environment.MOHEN_PRIVATE_WORKER_DATABASE_URL,environment.MOHEN_PRIVATE_WORKER_DATABASE_PASSWORD);
   if(!url)throw Error('CLOUD_PRIVATE_WORKER_REQUIRED');
   const pool=createPrivateWorkerPool(url,{ca:environment.MOHEN_DATABASE_CA_CERT});
   try{
    await assertPrivateWorkerIdentity(pool);
    const r=await createPrivateSourceRegistrationRepository(pool).lookup(v.scope.original_id,v.owner_session_token);
    if(r.project_id!==v.scope.project_id||r.source_version_id!==v.scope.source_version_id||r.sha256!==v.scope.raw_sha256||
      r.asset_revision_id!==v.scope.asset_revision_id||
      (r.content_type==='text/plain'?'C01':['image/jpeg','image/png','image/webp'].includes(r.content_type)?'C02':null)!==v.consumer_method_plan.methods[0].method_id)
     throw Error('CLOUD_OWNER_ORIGINAL_MISMATCH');
   }finally{await pool.end();}
  }
  await verifyProducerLogin();
 }
 async function readTerminal(runId){
  return await control.readTerminal(runId);
 }
 async function holdRun(v,reason,diagnostic){
  return await control.hold({run_id:v.run_id,reason,diagnostic:typeof diagnostic==='string'?diagnostic:''});
 }
 return createCloudProductionHandler({credential:environment.MOHEN_CLOUD_EXECUTOR_CREDENTIAL,
  claim:input=>claimCloudProductionRun({control,input,verifyOwnerOriginal:verify}),
  execute:async input=>{
    try{return await (execute?execute(input):executeCloudProductionCli({input,projectRoot:path.resolve(projectRoot),environment,readTerminal,holdRun,resumeProvider}));}
    catch(error){
     const reason=['CLOUD_EXECUTOR_RUNNER_FILE_UNAVAILABLE','CLOUD_EXECUTOR_PROCESS_UNAVAILABLE'].includes(error?.message)
       ? error.message : 'CLOUD_EXECUTOR_SETUP_FAILED';
     await holdRun(input,reason);
     return readTerminal(input.run_id);
    }
  }});
}
