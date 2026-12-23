import {NextResponse} from "next/server";
import {createResearchTask} from "../../../../lib/studio-research";
import {resolveTopic} from "../../../../lib/mohen-agent/research";
import {canAccess} from "../../../../lib/ownership";
import {getSession,isOperatorSession} from "../../../../lib/session";
import {signDatabaseSessionToken} from "../../../../lib/auth";
import {studioAssetStore} from "../../../../lib/studio-assets";
import {normalizeResearchBrief} from "../../../../lib/studio-research-brief";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
function privateJson(body:unknown,status=200){
  return NextResponse.json(body,{status,headers:{"cache-control":"no-store"}});
}

// API-067 / ST-01 / WP-G1-03：task、project 与不可变 research_brief 属同一次请求谱系；
// U0 确认回执（绑定 Project/Task/Owner/Brief 资产+修订/请求与幂等键）持久化后才启动研究。
// 调用方只提供幂等 UUID；项目作用域与行为主体由服务端派生。
// 结构化 Brief（STD-B01）与用户约束（STD-B04）缺失字段显式记 not_specified，绝不由自由文本猜测补齐。
export async function POST(req:Request){
  const session=await getSession();
  if(!session)return privateJson({ok:false,reason:"login_required"},401);
  let body:Record<string,unknown>;
  try{
    const parsed=await req.json();
    if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))return privateJson({ok:false,reason:"bad_request"},400);
    body=parsed as Record<string,unknown>;
  }catch{return privateJson({ok:false,reason:"bad_request"},400);}

  const prompt=body.prompt;
  const topicRaw=body.topic;
  const work_id=body.work_id;
  const project_id=body.project_id;
  const idempotency_key=body.idempotency_key;
  const structured=body.brief;
  const hasStructured=structured!==undefined&&structured!==null;

  const legacyInput = !hasStructured && typeof prompt==="string" && prompt.trim()
    ? {question:prompt,topic:typeof topicRaw==="string"?topicRaw:undefined}
    : undefined;
  const briefInput = hasStructured ? structured : legacyInput;
  if(briefInput===undefined)
    return privateJson({ok:false,reason:"brief_fields_missing",missing:["question"],issues:[{field:"question",code:"missing"}]},400);

  // topic 由服务端归一（resolveTopic），结构化/既有入口同口径。
  const topicKey=resolveTopic(typeof topicRaw==="string"?topicRaw:(briefInput as {topic?:unknown}).topic);
  const normalized=normalizeResearchBrief(briefInput,{resolvedTopic:topicKey});
  if(!normalized.ok)
    return privateJson({ok:false,reason:"brief_invalid",missing:normalized.missing,issues:normalized.issues},400);

  if(typeof project_id!=="string"||!uuid.test(project_id))return privateJson({ok:false,reason:"project_id_required"},400);
  if(typeof idempotency_key!=="string"||!uuid.test(idempotency_key))
    return privateJson({ok:false,reason:"idempotency_key_required"},400);

  const workId=typeof work_id==="string"?work_id:undefined;
  if(workId){
    const allowed=await canAccess("publication.works",workId,session.uid,isOperatorSession(session));
    if(!allowed)return privateJson({ok:false,reason:"work_forbidden"},403);
  }

  // ST-01 的研究run会先走模型理解再读项目私有材料；30 秒的一次性令牌会在读到 DB 前过期，
  // 表现为 STUDIO_KNOWLEDGE_READ_NOT_AUTHORIZED_OR_UNAVAILABLE。这里与 production 路由同口径给 5 分钟。
  const sessionToken=signDatabaseSessionToken(session,300_000);
  const projects=await studioAssetStore().listProjects(sessionToken);
  const project=projects.find(item=>item.project_id===project_id);
  if(!project)return privateJson({ok:false,reason:"project_not_found"},404);
  const projectScope=project.research_scope&&typeof project.research_scope==="object"&&!Array.isArray(project.research_scope)
    ? project.research_scope as Record<string,unknown> : {};

  let created;
  try{
    created=await createResearchTask(normalized.brief.question.value,topicKey,session.uid,workId,undefined,{
      projectId:project.project_id,projectScope,sessionToken,idempotencyKey:idempotency_key,
    },briefInput);
  }catch(error){
    const reason=error instanceof Error?error.message:"";
    if(reason==="STUDIO_RESEARCH_TASK_IDEMPOTENCY_CONFLICT")
      return privateJson({ok:false,reason},409);
    if(reason==="STUDIO_RESEARCH_TASK_NOT_FOUND")
      return privateJson({ok:false,reason:"task_not_found"},404);
    if(reason==="STUDIO_PROJECT_REQUIRED"||reason.startsWith("STUDIO_BRIEF_INVALID"))
      return privateJson({ok:false,reason:"brief_invalid",detail:reason},400);
    throw error;
  }

  // ST-01 only creates/reuses the research task and its private brief.
  // ST-04 formal production is a separate explicit Creator decision; never auto-dispatch here.
  return privateJson({
    ok:true,status:created.status,hold_reason:created.holdReason??null,
    missing_requirements:created.missingRequirements??[],task_id:created.taskId,
    brief_asset_ref:created.briefAssetRef??null,brief_revision:created.briefAssetRef??null,
    brief_missing_fields:normalized.brief.missing_fields,
    brief_missing_constraints:normalized.brief.missing_constraints,
    u0_receipt:created.u0Receipt??null,u0_confirmed:Boolean(created.u0Receipt),
    gap_projection:created.gapProjection??null,
    replayed:created.replayed===true,
    degraded:created.degraded,decision:created.decision,research_leads:created.researchLeads,
    knowledge_route:created.knowledgeRoute??null,production:null,
  });
}
