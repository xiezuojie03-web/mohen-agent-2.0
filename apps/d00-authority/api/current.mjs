import {Readable} from 'node:stream';
import pg from 'pg';
import {readBoundedGateJson} from '../../../pipelines/data-production/orchestrator/bounded-gate-request.mjs';
import {createIndependentGateService} from '../../../pipelines/data-production/orchestrator/independent-gate-service.mjs';
import {independentGatePoolOptions} from '../../../pipelines/data-production/orchestrator/independent-gate-service-runtime.mjs';

let handle;
let readerPool;

async function runInApprovedScope(runId){
 const approvedRuns=String(process.env.MOHEN_D00_GATE_APPROVED_RUN_ID??'')
  .split(/[\s,]+/).map(v=>v.trim()).filter(Boolean);
 if(approvedRuns.includes(runId))return {ok:true};
 try{
  const result=await readerPool.query('select control.d00_execution_run_in_scope($1::uuid) as ok',[runId]);
  const value=result?.rows?.[0]?.ok;
  return {ok:value===true||value==='t'};
 }catch{
  return {ok:false,unavailable:true};
 }
}

export default async function current(req,res){
 res.setHeader('content-type','application/json');
 res.setHeader('cache-control','no-store');
 if(!['preview','production'].includes(process.env.VERCEL_ENV)||process.env.MOHEN_D00_GATE_READER_ENABLED!=='true'){
  res.statusCode=404;
  res.end('{"ok":false,"reason":"not_found"}');
  return;
 }
 if(req.method!=='POST'){
  res.statusCode=405;
  res.end('{"ok":false,"reason":"method_not_allowed"}');
  return;
 }
 try{
  if(!handle){
   const options=independentGatePoolOptions(process.env.MOHEN_D00_GATE_READER_DATABASE_URL,{ca:process.env.MOHEN_D00_AUTHORITY_DATABASE_CA});
   readerPool=new pg.Pool({...options,max:2});
   readerPool.on('error',()=>{});
   handle=createIndependentGateService({readOnly:true,readerPool});
  }
  const url=new URL('/current','https://d00-gate.invalid');
  url.search=new URL(req.url,'https://d00-gate.invalid').search;
  const headers=new Headers();
  for(const name of ['authorization','content-type','content-length']){
   const value=req.headers[name];
   if(typeof value==='string')headers.set(name,value);
  }
  const incoming=new Request(url,{method:'POST',headers,body:Readable.toWeb(req),duplex:'half'});
  let body;
  try{body=await readBoundedGateJson(incoming,{maxBytes:4096});}
  catch(error){
   res.statusCode=error.message==='REQUEST_TOO_LARGE'?413:error.message==='REQUEST_BODY_TIMEOUT'?408:400;
   res.end('{"ok":false,"reason":"invalid_current_request"}');return;
  }
  // 阶段与门禁必须成对（D00→G0、D01→G1…）；具体候选是否 CURRENT 由库内判定。
  const stageGate={D00:'G0',D01:'G1',D02:'G2',D03:'G3',D04:'G4',D05:'G5'};
  if(typeof body?.run_id!=='string'||typeof body?.stage!=='string'||stageGate[body.stage]!==body.gate_code){
   res.statusCode=403;res.end('{"ok":false,"reason":"gate_run_scope_denied"}');return;
  }
  // Run scope comes from the legacy deployment allow-list and/or a live D00
  // execution authorization bound to this exact run; never a wildcard.
  const scope=await runInApprovedScope(body.run_id);
  if(!scope.ok){
   res.statusCode=scope.unavailable?503:403;
   res.end(scope.unavailable?'{"ok":false,"reason":"gate_run_scope_unavailable"}':'{"ok":false,"reason":"gate_run_scope_denied"}');
   return;
  }
  headers.delete('content-length');
  const result=await handle(new Request(url,{method:'POST',headers,body:JSON.stringify(body)}));
  res.statusCode=result.status;
  result.headers.forEach((value,key)=>res.setHeader(key,value));
  res.end(Buffer.from(await result.arrayBuffer()));
 }catch{
  res.statusCode=503;
  res.end('{"ok":false,"reason":"independent_gate_unavailable"}');
 }
}
