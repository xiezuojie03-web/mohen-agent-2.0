import {NextResponse} from 'next/server';
import {getSession} from '../../../../lib/session';
import {signDatabaseSessionToken} from '../../../../lib/auth';
import {studioObjectBody} from '../../../../lib/studio-assets';
import {
  readStudioQualifiedKnowledge,
  projectKnowledgeReadGaps,
} from '../../../../lib/mohen-agent/studio-knowledge-read';

export const runtime='nodejs';
export const dynamic='force-dynamic';

function privateJson(body:unknown,status=200){
  return NextResponse.json(body,{status,headers:{'cache-control':'no-store'}});
}

// WP-G1-06 / STD-R01：Studio 独立只读合格知识检索入口。
// 不创建 ResearchTask、不调用模型/Provider、不写库、不触发 D00；
// 每次在目标端重新核验 Session/Owner/ACTIVE Project/consumer/purpose/scope/资格。
export async function POST(request:Request){
  const session=await getSession();
  if(!session)return privateJson({ok:false,reason:'login_required'},401);
  const body=await studioObjectBody(request);
  if(body instanceof NextResponse){body.headers.set('cache-control','no-store');return body;}
  const projectId=typeof body.project_id==='string'?body.project_id:'';
  const query=body.query!==undefined?body.query:(body.q!==undefined?body.q:body.terms);
  const limit=typeof body.limit==='number'?body.limit:undefined;
  try{
    const outcome=await readStudioQualifiedKnowledge({
      projectId,
      query,
      sessionToken:signDatabaseSessionToken(session,300_000),
      limit,
    });
    if(!outcome.ok)return privateJson({ok:false,reason:outcome.reason},outcome.status);
    return privateJson({
      ok:true,
      ...outcome.result,
      gaps:projectKnowledgeReadGaps(outcome.result),
    });
  }catch(error){
    const reason=error instanceof Error&&/^STUDIO_[A-Z0-9_]+$/.test(error.message)?error.message:'knowledge_read_unavailable';
    if(reason==='STUDIO_IDENTITY_REQUIRED')return privateJson({ok:false,reason:'login_required'},401);
    if(reason==='STUDIO_PROJECT_NOT_FOUND')return privateJson({ok:false,reason:'project_not_found'},404);
    if(reason==='STUDIO_RESEARCH_READ_BINDING_INVALID')return privateJson({ok:false,reason},409);
    return privateJson({ok:false,reason:'knowledge_read_unavailable'},503);
  }
}
