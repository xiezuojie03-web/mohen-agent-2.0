import {beforeEach,describe,expect,it,vi} from "vitest";
import {NextResponse} from "next/server";

const d=vi.hoisted(()=>({
  getSession:vi.fn(),isOperatorSession:vi.fn(),signDatabaseSessionToken:vi.fn(),
  canAccess:vi.fn(),createResearchTask:vi.fn(),
  readStudioQualifiedKnowledge:vi.fn(),projectKnowledgeReadGaps:vi.fn(),
  listProjects:vi.fn(),studioObjectBody:vi.fn(),
}));
vi.mock("../../apps/web/lib/session",()=>({getSession:d.getSession,isOperatorSession:d.isOperatorSession}));
vi.mock("../../apps/web/lib/auth",()=>({signDatabaseSessionToken:d.signDatabaseSessionToken}));
vi.mock("../../apps/web/lib/ownership",()=>({canAccess:d.canAccess}));
vi.mock("../../apps/web/lib/studio-research",()=>({createResearchTask:d.createResearchTask}));
vi.mock("../../apps/web/lib/mohen-agent/research",()=>({
  resolveTopic:(topic:unknown)=>topic==="jinze"?"jinze":"generic",
}));
vi.mock("../../apps/web/lib/mohen-agent/studio-knowledge-read",()=>({
  readStudioQualifiedKnowledge:d.readStudioQualifiedKnowledge,
  projectKnowledgeReadGaps:d.projectKnowledgeReadGaps,
}));
vi.mock("../../apps/web/lib/studio-assets",()=>({
  studioAssetStore:()=>({listProjects:d.listProjects}),
  studioObjectBody:d.studioObjectBody,
}));
import {POST as researchTasksPost} from "../../apps/web/app/api/studio/research-tasks/route";
import {POST as knowledgeReadPost} from "../../apps/web/app/api/studio/knowledge-read/route";

const projectId="11111111-1111-4111-8111-111111111111";
const taskId="123e4567-e89b-42d3-a456-426614174001";
const project={project_id:projectId,research_scope:{place:"金泽"}};

function post(body:unknown){
  return new Request("https://test.invalid/api",{
    method:"POST",headers:{"content-type":"application/json"},
    body:typeof body==="string"?body:JSON.stringify(body),
  });
}

function legacyCreated(overrides:Record<string,unknown>={}){
  return {
    taskId,status:"done",decision:{verdict:"partial",materials:[],gaps:[],confidence:0.5},
    degraded:false,researchLeads:[],replayed:false,
    briefAssetRef:{asset_id:"44444444-4444-4444-8444-444444444444",revision_id:"55555555-5555-4555-8555-555555555555",revision_no:1},
    u0Receipt:{schema:"mohen.studio-u0-confirmation.v1",receipt_id:"66666666-6666-4666-8666-666666666666",task_id:taskId},
    gapProjection:null,
    ...overrides,
  };
}

beforeEach(()=>{
  vi.clearAllMocks();
  d.getSession.mockResolvedValue({uid:"owner-user",r:[]});
  d.isOperatorSession.mockReturnValue(false);
  d.signDatabaseSessionToken.mockReturnValue("signed-token");
  d.canAccess.mockResolvedValue(true);
  d.listProjects.mockResolvedValue([project]);
  d.createResearchTask.mockResolvedValue(legacyCreated());
  d.studioObjectBody.mockImplementation(async (request:Request)=>{
    const parsed=await request.json();
    if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))
      return NextResponse.json({ok:false,reason:"bad_request"},{status:400});
    return parsed;
  });
  d.readStudioQualifiedKnowledge.mockResolvedValue({
    ok:true,
    result:{schema:"mohen.studio-knowledge-read.v1",project_id:projectId,query:{terms:["金泽"]}},
  });
  d.projectKnowledgeReadGaps.mockReturnValue({schema:"mohen.studio-research-gaps.v1",gaps:[],history:[]});
});

describe("POST /api/studio/research-tasks（WP-G1-03 入口）",()=>{
  it("未登录返回 401 login_required，不创建任务",async()=>{
    d.getSession.mockResolvedValue(null);
    const r=await researchTasksPost(post({project_id:projectId,idempotency_key:taskId,prompt:"金泽古桥"}));
    expect(r.status).toBe(401);
    expect(await r.json()).toEqual({ok:false,reason:"login_required"});
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(d.createResearchTask).not.toHaveBeenCalled();
  });

  it("非对象或畸形 JSON 返回 400 bad_request",async()=>{
    for(const body of ["not-json","[]","null"]){
      const r=await researchTasksPost(post(body));
      expect(r.status).toBe(400);
      expect(await r.json()).toEqual({ok:false,reason:"bad_request"});
    }
    expect(d.createResearchTask).not.toHaveBeenCalled();
  });

  it("缺 prompt 与结构化 brief 返回 400 brief_fields_missing",async()=>{
    const r=await researchTasksPost(post({project_id:projectId,idempotency_key:taskId}));
    expect(r.status).toBe(400);
    expect(await r.json()).toMatchObject({
      ok:false,reason:"brief_fields_missing",missing:["question"],issues:[{field:"question",code:"missing"}],
    });
    expect(d.createResearchTask).not.toHaveBeenCalled();
  });

  it("结构化 brief 非法（空问题/越权预算）返回 400 brief_invalid，不落库",async()=>{
    const empty=await researchTasksPost(post({project_id:projectId,idempotency_key:taskId,brief:{question:"   "}}));
    expect(empty.status).toBe(400);
    expect(await empty.json()).toMatchObject({
      ok:false,reason:"brief_invalid",missing:["question"],issues:[{field:"question",code:"missing"}],
    });
    const budget=await researchTasksPost(post({
      project_id:projectId,idempotency_key:taskId,brief:{question:"越权预算",constraints:{budget_ceiling:99}},
    }));
    expect(budget.status).toBe(400);
    const budgetBody=await budget.json();
    expect(budgetBody).toMatchObject({ok:false,reason:"brief_invalid"});
    expect(budgetBody.issues).toContainEqual({field:"constraints.budget_ceiling",code:"above_policy"});
    expect(d.createResearchTask).not.toHaveBeenCalled();
  });

  it("缺 project_id 或幂等键返回 400，不创建任务",async()=>{
    const noProject=await researchTasksPost(post({idempotency_key:taskId,prompt:"金泽古桥"}));
    expect(noProject.status).toBe(400);
    expect(await noProject.json()).toEqual({ok:false,reason:"project_id_required"});
    const badProject=await researchTasksPost(post({project_id:"not-a-uuid",idempotency_key:taskId,prompt:"金泽古桥"}));
    expect(badProject.status).toBe(400);
    const noKey=await researchTasksPost(post({project_id:projectId,prompt:"金泽古桥"}));
    expect(noKey.status).toBe(400);
    expect(await noKey.json()).toEqual({ok:false,reason:"idempotency_key_required"});
    expect(d.createResearchTask).not.toHaveBeenCalled();
    expect(d.listProjects).not.toHaveBeenCalled();
  });

  it("无权作品返回 403 work_forbidden，不创建任务",async()=>{
    d.canAccess.mockResolvedValueOnce(false);
    const r=await researchTasksPost(post({project_id:projectId,idempotency_key:taskId,prompt:"金泽古桥",work_id:"w-1"}));
    expect(r.status).toBe(403);
    expect(await r.json()).toEqual({ok:false,reason:"work_forbidden"});
    expect(d.canAccess).toHaveBeenCalledWith("publication.works","w-1","owner-user",false);
    expect(d.createResearchTask).not.toHaveBeenCalled();
    expect(d.listProjects).not.toHaveBeenCalled();
  });

  it("非本人或非 ACTIVE 项目返回 404 project_not_found，不创建任务",async()=>{
    d.listProjects.mockResolvedValueOnce([]);
    const r=await researchTasksPost(post({project_id:projectId,idempotency_key:taskId,prompt:"金泽古桥"}));
    expect(r.status).toBe(404);
    expect(await r.json()).toEqual({ok:false,reason:"project_not_found"});
    expect(d.createResearchTask).not.toHaveBeenCalled();
  });

  it("legacy prompt 入口：服务端归一 topic、绑定项目与幂等键，返回 U0 回执与未填字段清单",async()=>{
    const r=await researchTasksPost(post({project_id:projectId,idempotency_key:taskId,prompt:"金泽古桥",topic:"jinze"}));
    expect(r.status).toBe(200);
    expect(r.headers.get("cache-control")).toBe("no-store");
    const body=await r.json();
    expect(body).toMatchObject({
      ok:true,status:"done",hold_reason:null,missing_requirements:[],task_id:taskId,
      u0_receipt:{receipt_id:"66666666-6666-4666-8666-666666666666",task_id:taskId},
      u0_confirmed:true,production:null,replayed:false,
      brief_missing_fields:["objects","temporal_scope","spatial_scope","comparison_dimensions","output_form","audience","expression_goal","acceptance_criteria"],
      brief_missing_constraints:["constraints.budget_ceiling","constraints.time_limit","constraints.research_scope","constraints.external_processing"],
    });
    expect(body.gap_projection).toBeNull();
    expect(d.createResearchTask).toHaveBeenCalledWith(
      "金泽古桥","jinze","owner-user",undefined,undefined,
      {projectId,projectScope:{place:"金泽"},sessionToken:"signed-token",idempotencyKey:taskId},
      expect.objectContaining({question:"金泽古桥"}),
    );
  });

  it("结构化 brief 入口保留用户字段并透传原始结构给服务端规范化",async()=>{
    const brief={question:"金泽古桥与寺院",topic:"jinze",objects:["万安桥"],constraints:{budget_ceiling:12,external_processing:"local_only"}};
    const r=await researchTasksPost(post({project_id:projectId,idempotency_key:taskId,brief}));
    expect(r.status).toBe(200);
    const body=await r.json();
    expect(body).toMatchObject({ok:true,u0_confirmed:true});
    expect(body.brief_missing_fields).toEqual([
      "temporal_scope","spatial_scope","comparison_dimensions","output_form","audience","expression_goal","acceptance_criteria",
    ]);
    expect(body.brief_missing_constraints).toEqual(["constraints.time_limit","constraints.research_scope"]);
    expect(d.createResearchTask).toHaveBeenCalledWith(
      "金泽古桥与寺院","jinze","owner-user",undefined,undefined,
      expect.objectContaining({projectId,idempotencyKey:taskId}),
      brief,
    );
  });

  it("同键不同内容冲突返回 409；任务不存在返回 404；服务端校验异常返回 400 brief_invalid",async()=>{
    d.createResearchTask.mockRejectedValueOnce(new Error("STUDIO_RESEARCH_TASK_IDEMPOTENCY_CONFLICT"));
    const conflict=await researchTasksPost(post({project_id:projectId,idempotency_key:taskId,prompt:"金泽古桥"}));
    expect(conflict.status).toBe(409);
    expect(await conflict.json()).toEqual({ok:false,reason:"STUDIO_RESEARCH_TASK_IDEMPOTENCY_CONFLICT"});
    d.createResearchTask.mockRejectedValueOnce(new Error("STUDIO_RESEARCH_TASK_NOT_FOUND"));
    const missing=await researchTasksPost(post({project_id:projectId,idempotency_key:taskId,prompt:"金泽古桥"}));
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({ok:false,reason:"task_not_found"});
    d.createResearchTask.mockRejectedValueOnce(new Error("STUDIO_BRIEF_INVALID:objects:invalid_type"));
    const invalid=await researchTasksPost(post({project_id:projectId,idempotency_key:taskId,prompt:"金泽古桥"}));
    expect(invalid.status).toBe(400);
    expect(await invalid.json()).toEqual({
      ok:false,reason:"brief_invalid",detail:"STUDIO_BRIEF_INVALID:objects:invalid_type",
    });
  });

  it("未取得 U0 回执的 HOLD 响应如实给出 u0_confirmed=false",async()=>{
    d.createResearchTask.mockResolvedValueOnce(legacyCreated({
      status:"hold",decision:null,degraded:false,u0Receipt:undefined,
      holdReason:"u0_receipt_persistence_failed",missingRequirements:["U0_CONFIRMATION_RECEIPT_FAILED"],
    }));
    const r=await researchTasksPost(post({project_id:projectId,idempotency_key:taskId,prompt:"金泽古桥"}));
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({
      ok:true,status:"hold",hold_reason:"u0_receipt_persistence_failed",
      missing_requirements:["U0_CONFIRMATION_RECEIPT_FAILED"],u0_receipt:null,u0_confirmed:false,
    });
  });
});

describe("POST /api/studio/knowledge-read（WP-G1-06 只读入口）",()=>{
  it("未登录返回 401 login_required，不读取知识",async()=>{
    d.getSession.mockResolvedValue(null);
    const r=await knowledgeReadPost(post({project_id:projectId,query:"金泽"}));
    expect(r.status).toBe(401);
    expect(await r.json()).toEqual({ok:false,reason:"login_required"});
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(d.readStudioQualifiedKnowledge).not.toHaveBeenCalled();
  });

  it("畸形请求体被拒绝且不缓存",async()=>{
    const r=await knowledgeReadPost(post([]));
    expect(r.status).toBe(400);
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(d.readStudioQualifiedKnowledge).not.toHaveBeenCalled();
  });

  it("使用服务端会话令牌调用只读检索并附带缺口视图",async()=>{
    const gaps={schema:"mohen.studio-research-gaps.v1",gaps:[{gap_id:"rg_1"}],history:[]};
    d.projectKnowledgeReadGaps.mockReturnValueOnce(gaps);
    const r=await knowledgeReadPost(post({project_id:projectId,query:"金泽 古桥",limit:5}));
    expect(r.status).toBe(200);
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(d.readStudioQualifiedKnowledge).toHaveBeenCalledWith({
      projectId,query:"金泽 古桥",sessionToken:"signed-token",limit:5,
    });
    const body=await r.json();
    expect(body).toMatchObject({ok:true,schema:"mohen.studio-knowledge-read.v1",project_id:projectId,gaps});
    expect(d.projectKnowledgeReadGaps).toHaveBeenCalledWith(expect.objectContaining({project_id:projectId}));
  });

  it("支持 q / terms 别名，非数字 limit 不传",async()=>{
    await knowledgeReadPost(post({project_id:projectId,q:"金泽"}));
    expect(d.readStudioQualifiedKnowledge).toHaveBeenLastCalledWith({
      projectId,query:"金泽",sessionToken:"signed-token",limit:undefined,
    });
    await knowledgeReadPost(post({project_id:projectId,terms:["金泽","古桥"],limit:"5"}));
    expect(d.readStudioQualifiedKnowledge).toHaveBeenLastCalledWith({
      projectId,query:["金泽","古桥"],sessionToken:"signed-token",limit:undefined,
    });
  });

  it("检索服务的拒绝结果原样带状态码返回，不附加缺口",async()=>{
    d.readStudioQualifiedKnowledge.mockResolvedValueOnce({ok:false,reason:"project_not_found",status:404});
    const r=await knowledgeReadPost(post({project_id:projectId,query:"金泽"}));
    expect(r.status).toBe(404);
    expect(await r.json()).toEqual({ok:false,reason:"project_not_found"});
    expect(d.projectKnowledgeReadGaps).not.toHaveBeenCalled();
  });

  it("异常按原因映射状态码并隐藏内部细节",async()=>{
    const cases:[string,number,string][]=[
      ["STUDIO_IDENTITY_REQUIRED",401,"login_required"],
      ["STUDIO_PROJECT_NOT_FOUND",404,"project_not_found"],
      ["STUDIO_RESEARCH_READ_BINDING_INVALID",409,"STUDIO_RESEARCH_READ_BINDING_INVALID"],
      ["STUDIO_SOMETHING_ELSE",503,"knowledge_read_unavailable"],
      ["private bucket path /secret",503,"knowledge_read_unavailable"],
    ];
    for(const [message,status,reason] of cases){
      d.readStudioQualifiedKnowledge.mockRejectedValueOnce(new Error(message));
      const r=await knowledgeReadPost(post({project_id:projectId,query:"金泽"}));
      expect(r.status).toBe(status);
      expect(r.headers.get("cache-control")).toBe("no-store");
      const body=await r.json();
      expect(body).toEqual({ok:false,reason});
      expect(JSON.stringify(body)).not.toContain("private bucket");
    }
  });
});
