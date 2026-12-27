import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "../../../../lib/session";
import { createPrivateSourceRegistrationRepository } from "../../../../../../packages/data-access/src/private-source-registration-repository.mjs";
import { signDatabaseSessionToken } from "../../../../lib/auth";
import { evaluateOriginalPreview, projectOriginalRegistration } from "../../../../lib/studio-source-projection";
import { getNodePgPool, createPrivateOriginalRepository, createPrivateOriginalWorkflow, createPrivateOriginalStorage, createLocalPrivateOriginalStorage, MAX_ORIGINAL_BYTES } from "@mohen/data-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED=new Set(["application/pdf","text/plain","image/png","image/jpeg","image/webp","application/octet-stream"]);
const noStore={"Cache-Control":"no-store"};
// Absent/invalid L0 registration means this original is UNBOUND, never a reason
// to hide every other original in the project. Any other SQL/RLS error still
// propagates to fail the whole inventory closed.
const ABSENT_REGISTRATION=new Set(["PRIVATE_SOURCE_REGISTRATION_INVALID","PRIVATE_SOURCE_REGISTRATION_NOT_BOUND"]);
function fail(reason:string,status:number){return NextResponse.json({ok:false,reason},{status,headers:noStore});}
function errorResult(e:unknown){
 const code=e instanceof Error?e.message:"";
 if(code==="STUDIO_IDENTITY_REQUIRED")return fail("login_required",401);
 if(code==="STUDIO_PROJECT_NOT_FOUND"||code==="ORIGINAL_NOT_FOUND")return fail("not_found",404);
 if(code==="ORIGINAL_IDEMPOTENCY_CONFLICT"||code==="ORIGINAL_ASSET_BINDING_CONFLICT")return fail("original_conflict",409);
 if(["ORIGINAL_ID_INVALID","ORIGINAL_IDEMPOTENCY_INVALID","ORIGINAL_INTEGRITY_INVALID","ORIGINAL_FILENAME_INVALID","ORIGINAL_MIME_INVALID","ORIGINAL_SIZE_INVALID"].includes(code))return fail("invalid_original",400);
 return fail("private_original_storage_unavailable",503);
}
function enabled(){return process.env.MOHEN_PRIVATE_ORIGINAL_UPLOAD_ENABLED==="true";}
function storage(){
 // Isolated/local workstation uses the local filesystem backend (same keys,
 // same verify/fail-closed rules). Production always uses Supabase Storage.
 if(process.env.MOHEN_PRIVATE_ORIGINAL_LOCAL_FS==="true")return createLocalPrivateOriginalStorage();
 return createPrivateOriginalStorage();
}
function workflow(){
 const repository=createPrivateOriginalRepository(getNodePgPool());
 return createPrivateOriginalWorkflow({repository,storage:storage()});
}
async function boundedForm(req:Request):Promise<FormData>{
 if(!req.body)throw new Error('ORIGINAL_BODY_INVALID');
 const reader=req.body.getReader(),chunks:Uint8Array[]=[];
 const deadline=Date.now()+20000;
 let length=0;
 try{
  while(true){
   let timer:ReturnType<typeof setTimeout>|undefined;
   const part=await Promise.race([
    reader.read(),
    new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error('ORIGINAL_BODY_TIMEOUT')),Math.max(1,deadline-Date.now()));}),
   ]).finally(()=>clearTimeout(timer));
   if(part.done)break;
   length+=part.value.byteLength;
   if(length>MAX_ORIGINAL_BYTES+4096)throw new Error('ORIGINAL_BODY_TOO_LARGE');
   chunks.push(part.value);
  }
 }catch(e){void reader.cancel().catch(()=>{});throw e;}
 finally{reader.releaseLock();}
 const body=new Uint8Array(length);let offset=0;
 for(const chunk of chunks){body.set(chunk,offset);offset+=chunk.length;}
 return new Request(req.url,{method:'POST',headers:{'content-type':req.headers.get('content-type')??''},body}).formData();
}
// Original bytes are only available to the authenticated owner by a fresh DB
// RLS transaction. Never mint a public/signed URL or return a storage key.
export async function POST(req:Request){
 const session=await getSession();
 if(!session)return fail("login_required",401);
 if(!enabled())return fail("private_original_storage_unavailable",503);
 const origin=req.headers.get('origin');
 if(origin){
  // Next may normalize req.url to localhost while preserving the actual Host.
  // Browser Origin must match that incoming authority; never trust x-forwarded-host.
  const requestUrl=new URL(req.url),host=req.headers.get('host');
  let expectedOrigin=requestUrl.origin;
  if(host){
   if(/[\s/\\?#@]/.test(host))return fail('origin_not_allowed',403);
   try{expectedOrigin=new URL(requestUrl.protocol+'//'+host).origin;}
   catch{return fail('origin_not_allowed',403);}
  }
  if(origin!==expectedOrigin)return fail('origin_not_allowed',403);
 }
 const size=Number(req.headers.get("content-length")||0);
 if(!Number.isSafeInteger(size)||size<0)return fail('bad_request',400);
 if(size>MAX_ORIGINAL_BYTES+4096)return fail("file_too_large",413);
 let form:FormData;
 try{form=await boundedForm(req);}catch(e){
  if(e instanceof Error&&e.message==='ORIGINAL_BODY_TOO_LARGE')return fail('file_too_large',413);
  if(e instanceof Error&&e.message==='ORIGINAL_BODY_TIMEOUT')return fail('upload_timeout',408);
  return fail("bad_request",400);
 }
 const file=form.get("file");
 if(!(file instanceof File))return fail("file_required",400);
 if(file.size===0||file.size>MAX_ORIGINAL_BYTES)return fail("file_size_invalid",413);
 const projectId=form.get("project_id"),key=form.get("idempotency_key");
 if(typeof projectId!=="string"||!UUID.test(projectId)||
    typeof key!=="string"||key.length<8||key.length>200||
    form.get("rights_declared")!=="true"||
    !file.name||file.name.length>200||!ALLOWED.has(file.type||"application/octet-stream"))return fail("invalid_original",400);
 try{
  const bytes=Buffer.from(await file.arrayBuffer());
  const data=await workflow().upload({projectId,originalId:randomUUID(),assetId:randomUUID(),
   idempotencyKey:key,bytes,fileName:file.name,contentType:file.type||"application/octet-stream"},
   signDatabaseSessionToken(session));
  return NextResponse.json({ok:true,original_id:data.original_id,asset_id:data.asset_id,
    revision_id:data.asset_revision_id,sha256:data.sha256,byte_size:data.byte_size,
    state:data.state,rights_status:"declared_unverified"},{status:201,headers:noStore});
 }catch(e){return errorResult(e);}
}
export async function GET(req:Request){
 const session=await getSession();
 if(!session)return fail("login_required",401);
 if(!enabled())return fail("private_original_storage_unavailable",503);
 const url=new URL(req.url);
 const originalId=url.searchParams.get("original_id");
 const projectId=url.searchParams.get("project_id");
 // ST-02: one Owner-RLS-scoped inventory for the ST-01 project. Metadata only:
 // do not download private bytes, reveal storage keys or infer a source license.
 if (projectId !== null && originalId === null) {
  if (!UUID.test(projectId))return fail("bad_request",400);
  try {
   const pool=getNodePgPool();
   const token=signDatabaseSessionToken(session);
   const originals=await createPrivateOriginalRepository(pool).listForProject(projectId,token);
   const registrations=createPrivateSourceRegistrationRepository(pool);
   // Only the trusted owner/RLS source-registration helper can confirm an L0
   // source binding. A stored byte object is NOT yet an eligible D00 source.
   const checked=[];
   for(const original of originals){
    let registration:unknown=null;
    try{
     const candidate=await registrations.lookup(original.original_id,token);
     // 精确绑定校验统一由只读投影完成（项目/原件 ID/内容类型/字节数/SHA/资产修订全部相符）。
     registration=candidate;
    }catch(error){
     if(!(error instanceof Error&&ABSENT_REGISTRATION.has(error.message)))throw error;
    }
    const projection=projectOriginalRegistration(original,registration,projectId);
    checked.push({
     original_id:original.original_id,project_id:original.project_id,
     asset_revision_id:original.asset_revision_id,file_name:original.file_name,
     content_type:original.content_type,sha256:original.sha256,
     byte_size:original.byte_size,state:original.state,
     registration_state:projection.registration_state,
     source_version_id:projection.source_version_id,
     // STD-R07 / STD-R13：来源身份、定位、九动作有效权利与登记回执只读投影；不含 storage_ref/存储键/字节。
     source:projection.source,
     locator:projection.locator,
     locator_verified:projection.locator_verified,
     rights:projection.rights,
     registration_receipt:projection.registration_receipt,
     next_action:projection.next_action,
    });
   }
   return NextResponse.json({ok:true,project_id:projectId,originals:checked},{headers:noStore});
  }catch(e){return errorResult(e);}
 }
 if (!originalId||projectId!==null||!UUID.test(originalId))return fail("bad_request",400);
 if (url.searchParams.get("preview")==="1") {
  // STD-R08：Studio 原件读取与定位预览（只读草稿）。逐请求复核绑定/精确修订与 access_view 权利，
  // 未绑定或权利未显式允许不返回字节；不写 ReadUnit（正式 ReadUnit 仅授权生产运行 Worker）。
  try {
   const token=signDatabaseSessionToken(session);
   const repo=createPrivateOriginalRepository(getNodePgPool());
   const record=await repo.getStored(originalId,token) as null|{
    original_id:string;project_id:string;asset_revision_id:string;file_name:string;
    content_type:string;sha256:string;byte_size:number;state:string;
   };
   if(!record)return fail("not_found",404);
   const registrations=createPrivateSourceRegistrationRepository(getNodePgPool());
   let registration:unknown=null;
   try{registration=await registrations.lookup(originalId,token);}
   catch(error){if(!(error instanceof Error&&ABSENT_REGISTRATION.has(error.message)))throw error;}
   const binding={original_id:record.original_id,project_id:record.project_id,
    asset_revision_id:record.asset_revision_id??"",content_type:record.content_type,
    sha256:record.sha256,byte_size:Number(record.byte_size)};
   const verdict=evaluateOriginalPreview(binding,registration,record.project_id);
   const preview={
    original_id:record.original_id,project_id:record.project_id,file_name:record.file_name,
    content_type:record.content_type,byte_size:Number(record.byte_size),sha256:record.sha256,state:record.state,
    registration_state:verdict.projection.registration_state,
    source_version_id:verdict.projection.source_version_id,
    source:verdict.projection.source,locator:verdict.projection.locator,
    locator_verified:verdict.projection.locator_verified,rights:verdict.projection.rights,
    registration_receipt:verdict.projection.registration_receipt,next_action:verdict.projection.next_action,
    access_view_allowed:verdict.access_view_allowed,
    inline_preview_supported:verdict.inline_preview_supported,
    bytes_preview_allowed:verdict.bytes_preview_allowed,
    bytes_preview_reason:verdict.reason,
    read_unit_written:false as const,
    read_unit_note:"正式 ReadUnit 仅授权生产运行 Worker 写入；本预览为只读草稿，不落库。",
   };
   if(url.searchParams.get("bytes")!=="1")return NextResponse.json({ok:true,preview},{headers:noStore});
   if(!verdict.bytes_preview_allowed)
    return NextResponse.json({ok:false,reason:verdict.reason??"SOURCE_PREVIEW_NOT_ALLOWED",preview},{status:403,headers:noStore});
   const {record:verified,bytes}=await workflow().download(originalId,token);
   if(verified.sha256!==record.sha256||bytes.length!==Number(record.byte_size))return fail("preview_integrity_failed",409);
   return new NextResponse(new Uint8Array(bytes),{status:200,headers:{...noStore,
    "Content-Type":record.content_type,"Content-Length":String(bytes.length),
    "X-Content-Type-Options":"nosniff","Content-Disposition":"inline; filename=\"original-preview\"",
    "Content-Security-Policy":"default-src 'none'; sandbox",
   }});
  } catch(e) { return errorResult(e); }
 }
 try{
  const {record,bytes}=await workflow().download(originalId,signDatabaseSessionToken(session));
  return new NextResponse(new Uint8Array(bytes),{status:200,headers:{
   ...noStore,"Content-Type":record.content_type,"Content-Length":String(bytes.length),
   "X-Content-Type-Options":"nosniff",
   "Content-Disposition":"attachment; filename=\"original\"",
  }});
 }catch(e){return errorResult(e);}
}
