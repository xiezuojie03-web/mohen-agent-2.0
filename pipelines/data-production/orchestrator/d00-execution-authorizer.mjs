// Runs in the independent authority. The journal must atomically enforce one
// issuance per approved run and one matching consumption before expiration.
// Two approval sources are supported:
//   - static `approval` (deployment-pinned single run, controlled recovery only);
//   - `approvalResolver(runId)` + `journal.consumeAuthorization(...)` (product
//     initiated, DB-bound authorization with expiry/revocation checked live).
import { randomBytes, sign } from 'node:crypto';
import { executionDigest } from './execution-authority.mjs';

const header=Buffer.from(JSON.stringify({alg:'EdDSA',typ:'MOHEN-STAGE',kid:'mohen-stage-v1'})).toString('base64url');
const jobId='d00.source-intake';
const hexDigest=/^[a-f0-9]{64}$/;
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const denied=()=>Error('D00_EXECUTION_AUTHORITY_DENIED');

export function createD00ExecutionAuthorizer({registry,approval,approvalResolver,privateKey,journal,now=Date.now}={}){
 const job=registry?.jobs?.find(entry=>entry.stage==='D00'&&entry.job_id===jobId);
 const policy=job?.execution_policy;
 const registryDigest=executionDigest(registry);
 const hasStatic=approval!==undefined&&approval!==null;
 const dynamic=typeof approvalResolver==='function';
 if(registry?.status!=='ACTIVE_AUTHORIZED'||registry.activation?.enabled!==true||
  typeof registry.architecture_generation!=='string'||!registry.architecture_generation||
  policy?.enabled!==true||policy.attended!==true||!Array.isArray(policy.enable_requires)||
  !policy.enable_requires.length||
  (!hasStatic&&!dynamic)||
  privateKey?.type!=='private'||privateKey.asymmetricKeyType!=='ed25519'||
  typeof journal?.consumeOnce!=='function'||
  (hasStatic?typeof journal.issueOnce!=='function':typeof journal.consumeAuthorization!=='function')){
  throw Error('D00_EXECUTION_AUTHORITY_CONFIG_INVALID');
 }
 const binding={run_id:'',stage:'D00',job_id:jobId,mode:'attended'};
 const conditions=Object.fromEntries(policy.enable_requires.map(key=>[key,true]));
 const architectureGeneration=registry.architecture_generation;

 function validateStaticApproval(raw){
  const {runId,inputDigest,registryDigest:approvedRegistry,holdEpoch,authorizedConditions}=raw??{};
  if(!uuid.test(runId??'')||!hexDigest.test(inputDigest??'')||approvedRegistry!==registryDigest||
   typeof holdEpoch!=='string'||!holdEpoch.trim()||holdEpoch.length>128||
   !Object.keys(conditions).every(key=>Object.hasOwn(authorizedConditions??{},key)&&authorizedConditions[key]===true)){
   throw Error('D00_EXECUTION_AUTHORITY_CONFIG_INVALID');
  }
  return {run_id:runId,input_digest:inputDigest,registry_digest:approvedRegistry,
   hold_epoch:holdEpoch,authorized_conditions:authorizedConditions};
 }
 function resolvedApproval(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  if(raw.status!=='approved'||raw.revoked_at!==null&&raw.revoked_at!==undefined||
   raw.consumed_at!==null&&raw.consumed_at!==undefined)return null;
  if(typeof raw.expires_at==='string'&&Number.isFinite(Date.parse(raw.expires_at))&&Date.parse(raw.expires_at)<=now())return null;
  const {run_id,input_digest,registry_digest,hold_epoch,authorized_conditions}=raw;
  if(!uuid.test(run_id??'')||!hexDigest.test(input_digest??'')||registry_digest!==registryDigest||
   typeof hold_epoch!=='string'||!hold_epoch.trim()||hold_epoch.length>128)return null;
  if(!authorized_conditions||typeof authorized_conditions!=='object'||Array.isArray(authorized_conditions))return null;
  const keys=Object.keys(authorized_conditions);
  if(keys.length!==Object.keys(conditions).length||
   !Object.keys(conditions).every(key=>authorized_conditions[key]===true))return null;
  return {run_id,input_digest,registry_digest,hold_epoch,authorized_conditions};
 }
 function matches(value,expected){
  return value&&Object.entries(expected).every(([key,required])=>value[key]===required);
 }
 const staticApproval=hasStatic?validateStaticApproval(approval):null;
 const staticBinding=staticApproval?{...binding,run_id:staticApproval.run_id,
  hold_epoch:staticApproval.hold_epoch,registry_digest:staticApproval.registry_digest,
  input_digest:staticApproval.input_digest}:null;

 function buildClaims(approvalBinding,iat,jti){
  return {...approvalBinding,iss:'mohen-independent-execution-authorizer',aud:'mohen-production-stage',
   architecture_generation:architectureGeneration,iat,exp:iat+240,
   jti,authorized_conditions:Object.fromEntries(policy.enable_requires.map(key=>[key,true]))};
 }
 function signToken(claims){
  const payload=Buffer.from(JSON.stringify(claims)).toString('base64url');
  const message=header+'.'+payload;
  const signature=sign(null,Buffer.from(message),privateKey).toString('base64url');
  return message+'.'+signature;
 }

 return {
  async issue(request){
   if(!request||typeof request!=='object'||request.stage!=='D00'||request.job_id!==jobId||request.mode!=='attended'||
    typeof request.run_id!=='string'||!uuid.test(request.run_id)){
    throw denied();
   }
   let approvalBinding=null;
   let useDynamic=false;
   // Product path: a live DB authorization bound to this exact run wins.
   if(dynamic){
    let resolved=null;
    try{resolved=await approvalResolver(request.run_id);}catch{resolved=null;}
    const valid=resolvedApproval(resolved);
    if(valid&&valid.run_id===request.run_id){
     approvalBinding={...binding,run_id:valid.run_id,hold_epoch:valid.hold_epoch,
      registry_digest:valid.registry_digest,input_digest:valid.input_digest};
     useDynamic=true;
    }
   }
   if(!approvalBinding&&staticApproval&&staticApproval.run_id===request.run_id){
    approvalBinding={...binding,run_id:staticApproval.run_id,hold_epoch:staticApproval.hold_epoch,
     registry_digest:staticApproval.registry_digest,input_digest:staticApproval.input_digest};
   }
   if(!approvalBinding)throw denied();
   if(!matches(request,{...binding,run_id:request.run_id})||executionDigest(request.input)!==approvalBinding.input_digest)throw denied();
   const iat=Math.floor(now()/1000);
   const jti=randomBytes(24).toString('hex');
   const claims=buildClaims(approvalBinding,iat,jti);
   const token=signToken(claims);
   const issuedBinding={...approvalBinding,jti};
   if(useDynamic){
    if(typeof journal.consumeAuthorization!=='function')throw denied();
    let consumed;
    try{
     consumed=await journal.consumeAuthorization({
      runId:approvalBinding.run_id,inputDigest:approvalBinding.input_digest,
      registryDigest:approvalBinding.registry_digest,binding:issuedBinding,jti,
      expiresAt:new Date(claims.exp*1000).toISOString(),expectedConditions:conditions});
    }catch{consumed=null;}
    if(consumed?.ok!==true)throw denied();
   }else if(await journal.issueOnce({...approvalBinding,jti,exp:claims.exp})!==true){
    throw denied();
   }
   return {token};
  },
  async consume(request){
   if(!request||typeof request!=='object'){
    throw denied();
   }
   if(!dynamic){
    if(!staticBinding||!matches(request,staticBinding)||
     typeof request.jti!=='string'||!/^[a-f0-9]{48}$/.test(request.jti)){
     throw denied();
    }
    const issuedBinding={...staticBinding,jti:request.jti};
    if(await journal.consumeOnce(issuedBinding,Math.floor(now()/1000))!==true)throw denied();
    return {allowed:true,consumed_nonce:issuedBinding.jti,...staticBinding};
   }
   // Dynamic (or mixed) mode: the journal row itself carries the exact binding
   // that the authority issued; only an exact match can be consumed once.
   if(request.stage!=='D00'||request.job_id!==jobId||request.mode!=='attended'||
    !uuid.test(request.run_id??'')||!hexDigest.test(request.registry_digest??'')||
    !hexDigest.test(request.input_digest??'')||typeof request.hold_epoch!=='string'||!request.hold_epoch.trim()||
    typeof request.jti!=='string'||!/^[a-f0-9]{48}$/.test(request.jti)){
    throw denied();
   }
   const issuedBinding={run_id:request.run_id,stage:'D00',job_id:jobId,mode:'attended',
    hold_epoch:request.hold_epoch,registry_digest:request.registry_digest,
    input_digest:request.input_digest,jti:request.jti};
   if(await journal.consumeOnce(issuedBinding,Math.floor(now()/1000))!==true)throw denied();
   return {allowed:true,consumed_nonce:issuedBinding.jti,run_id:request.run_id,stage:'D00',job_id:jobId,
    mode:'attended',hold_epoch:request.hold_epoch,registry_digest:request.registry_digest,
    input_digest:request.input_digest};
  },
 };
}
