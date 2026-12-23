import {beforeEach,describe,expect,it,vi} from "vitest";

const d=vi.hoisted(()=>({
  listProjects:vi.fn(),listAssets:vi.fn(),listForProject:vi.fn(),listByOriginal:vi.fn(),
  createPrivateOriginalRepository:vi.fn(),createPrivateTextReadingRepository:vi.fn(),getNodePgPool:vi.fn(),
  retrieveMaterials:vi.fn(),retrieveQualifiedFormalProject:vi.fn(),consumerContext:vi.fn(),
}));
vi.mock("@mohen/data-access",()=>({
  createPrivateOriginalRepository:d.createPrivateOriginalRepository,
  createPrivateTextReadingRepository:d.createPrivateTextReadingRepository,
  getNodePgPool:d.getNodePgPool,
}));
vi.mock("../../apps/web/lib/studio-assets",()=>({
  studioAssetStore:()=>({listProjects:d.listProjects,listAssets:d.listAssets}),
}));
vi.mock("../../apps/web/lib/mohen-agent/retrieve",()=>({retrieveMaterials:d.retrieveMaterials}));
vi.mock("../../apps/web/lib/mohen-agent/retrieve-formal",()=>({retrieveQualifiedFormalProject:d.retrieveQualifiedFormalProject}));
vi.mock("../../apps/web/lib/kad1-policy.mjs",()=>({consumerContext:d.consumerContext}));
import {
  normalizeKnowledgeQuery,
  projectKnowledgeReadGaps,
  readStudioQualifiedKnowledge,
  type StudioKnowledgeReadResult,
} from "../../apps/web/lib/mohen-agent/studio-knowledge-read";

const projectId="11111111-1111-4111-8111-111111111111";
const assetRev="22222222-2222-4222-8222-222222222222";
const originalId="33333333-3333-4333-8333-333333333333";
const originalAssetId="44444444-4444-4444-8444-444444444444";
const assetId="55555555-5555-4555-8555-555555555555";
const revisionId="66666666-6666-4666-8666-666666666666";
const sha="a".repeat(64);
const token="server-signed-session";
const purpose={namespace:"mohen",code:"research",version:"v1"};
const project={project_id:projectId,lifecycle_status:"ACTIVE",research_scope:{place:"金泽"}};
const original={original_id:originalId,project_id:projectId,asset_id:originalAssetId,asset_revision_id:assetRev,sha256:sha,state:"STORED_VERIFIED"};
const readingContext={
  project_id:projectId,asset_revision_id:assetRev,sha256:sha,direct_storage_reference_exposed:false,
  readings:[{evidence:[{evidence_id:"77777777-7777-4777-8777-777777777777",link_id:"88888888-8888-4888-8888-888888888888",qualification:"UNASSESSED",literal_reading:"桥与寺相邻"}]}],
};
const material={id:"g5:m1",kind:"evidence",epistemic:"FACT_EVIDENCED",sourceRef:"g5:src",snippet:"金泽古桥"};
const formalRef={layer:"L3",gate:"G3",objectType:"relation_claim",objectId:"99999999-9999-4999-8999-999999999999",revision:"b".repeat(64)};

function setupReady(){
  d.consumerContext.mockReturnValue({purpose,scope:{requested_action:"read"}});
  d.listProjects.mockResolvedValue([project]);
  d.listByOriginal.mockResolvedValue(readingContext);
  d.listAssets.mockResolvedValue([
    {asset_id:assetId,revision_id:revisionId,asset_kind:"evidence_note",access_state:"ACTIVE",content_state:"READY"},
    {asset_id:"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",revision_id:"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",asset_kind:"evidence_note",access_state:"REVOKED",content_state:"READY"},
    {asset_id:"cccccccc-cccc-4ccc-8ccc-cccccccccccc",revision_id:"dddddddd-dddd-4ddd-8ddd-dddddddddddd",asset_kind:"evidence_note",access_state:"ACTIVE",content_state:"ARCHIVED"},
    {asset_id:"eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",revision_id:"ffffffff-ffff-4fff-8fff-ffffffffffff",asset_kind:"unknown_kind",access_state:"ACTIVE",content_state:"READY"},
  ]);
  d.listForProject.mockResolvedValue([original]);
  d.retrieveMaterials.mockResolvedValue({materials:[material],coverage:"COMPLETE",degraded:false});
  d.retrieveQualifiedFormalProject.mockResolvedValue({refs:[formalRef],projectQualifiedCoverage:"COMPLETE",degraded:false,truncated:false});
}

function read(query:unknown= "金泽 古桥",overrides:Partial<{projectId:string;sessionToken:string;limit:number}>={}){
  return readStudioQualifiedKnowledge({
    projectId:overrides.projectId??projectId,query,sessionToken:overrides.sessionToken??token,limit:overrides.limit,
  });
}

beforeEach(()=>{
  vi.clearAllMocks();
  d.getNodePgPool.mockReturnValue({pool:true});
  d.createPrivateOriginalRepository.mockReturnValue({listForProject:d.listForProject});
  d.createPrivateTextReadingRepository.mockReturnValue({listByOriginal:d.listByOriginal});
  d.consumerContext.mockReturnValue({purpose,scope:{requested_action:"read"}});
  d.listProjects.mockResolvedValue([project]);
  d.listAssets.mockResolvedValue([]);
  d.listForProject.mockResolvedValue([]);
});

describe("WP-G1-06 / STD-R01 只读检索词归一",()=>{
  it("只做分隔、去重与去空，不生成额外检索词",()=>{
    expect(normalizeKnowledgeQuery(" 金泽 古桥，寺院、古桥 ")).toEqual({ok:true,terms:["金泽","古桥","寺院"]});
    expect(normalizeKnowledgeQuery(["万安桥"," 普济桥 ","万安桥"])).toEqual({ok:true,terms:["万安桥","普济桥"]});
    expect(normalizeKnowledgeQuery("a;b|c")).toEqual({ok:true,terms:["a","b","c"]});
  });

  it("空查询、超长或过多检索词被拒绝",()=>{
    expect(normalizeKnowledgeQuery(undefined)).toEqual({ok:false,reason:"query_required"});
    expect(normalizeKnowledgeQuery("   ")).toEqual({ok:false,reason:"query_required"});
    expect(normalizeKnowledgeQuery([])).toEqual({ok:false,reason:"query_required"});
    expect(normalizeKnowledgeQuery(42)).toEqual({ok:false,reason:"query_required"});
    expect(normalizeKnowledgeQuery("x".repeat(501))).toEqual({ok:false,reason:"query_too_long"});
    expect(normalizeKnowledgeQuery(["x".repeat(91)])).toEqual({ok:false,reason:"query_too_long"});
    expect(normalizeKnowledgeQuery(["a","b","c","d","e","f","g","h","i"])).toEqual({ok:false,reason:"query_too_many_terms"});
  });
});

describe("WP-G1-06 / STD-R01 独立只读合格知识检索",()=>{
  it.each([
    [{projectId:"bad"},"project_id_required",400],
    [{sessionToken:""},"login_required",401],
    [{query:""},"query_required",400],
    [{query:"x".repeat(501)},"query_too_long",400],
  ])("请求参数不合格时直接拒绝：%j",async(overrides,reason,status)=>{
    const input=(overrides as {projectId?:string;sessionToken?:string;query?:unknown});
    const outcome=await read(input.query??"金泽",input);
    expect(outcome).toEqual({ok:false,reason,status});
    expect(d.listProjects).not.toHaveBeenCalled();
    expect(d.retrieveMaterials).not.toHaveBeenCalled();
  });

  it("缺 agent 读取资格上下文时失败关闭，不读取项目或知识",async()=>{
    for(const context of [null,{purpose,scope:{requested_action:"write"}},{purpose,scope:{}}]){
      d.consumerContext.mockReturnValueOnce(context);
      expect(await read()).toEqual({ok:false,reason:"AGENT_QUALIFICATION_CONTEXT_REQUIRED",status:503});
    }
    expect(d.listProjects).not.toHaveBeenCalled();
    expect(d.retrieveMaterials).not.toHaveBeenCalled();
    expect(d.retrieveQualifiedFormalProject).not.toHaveBeenCalled();
  });

  it("异主、归档或非 ACTIVE 项目拒绝为 project_not_found，不泄露命中",async()=>{
    for(const projects of [[],[{...project,lifecycle_status:"ARCHIVED"}],[{...project,project_id:"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"}]]){
      d.listProjects.mockResolvedValueOnce(projects);
      expect(await read()).toEqual({ok:false,reason:"project_not_found",status:404});
    }
    expect(d.listAssets).not.toHaveBeenCalled();
    expect(d.retrieveMaterials).not.toHaveBeenCalled();
  });

  it("成功检索：G5/L5 与 Owner/Project G0—G4 分开呈现，共享 L0—L4 恒 NOT_VERIFIED，只读无副作用",async()=>{
    setupReady();
    const outcome=await read("金泽 古桥");
    expect(outcome.ok).toBe(true);
    if(!outcome.ok)return;
    const {result}=outcome;
    expect(result).toMatchObject({
      schema:"mohen.studio-knowledge-read.v1",project_id:projectId,query:{terms:["金泽","古桥"]},
      context:{consumer:"agent",purpose,scope:{requested_action:"read"}},
      g5_l5:{
        coverage:"COMPLETE",degraded:false,count:1,
        refs:[{id:"g5:m1",kind:"evidence",epistemic:"FACT_EVIDENCED",source_ref:"g5:src",snippet:"金泽古桥"}],
      },
      project_formal:{
        coverage:"COMPLETE",shared_coverage:"NOT_VERIFIED",degraded:false,truncated:false,count:1,
        refs:[formalRef],failure_code:null,
      },
      project_snapshot:{available:true,degraded:false,failure_code:null},
      degraded:false,
      read_only:{task_created:false,provider_called:false,persisted:false,discovery_triggered:false},
    });
    expect(result.knowledge_route).toMatchObject({
      disposition:"REUSE_QUALIFIED",may_reuse_l5:true,production_started:false,gate_signed:false,
      external_processing_allowed:false,may_use_project_candidates_as_facts:false,
    });
    expect(result.knowledge_route?.coverage).toMatchObject({
      qualified_l5:1,current_formal_l0_l4_refs:1,project_l1_read_units:1,project_l2_links:1,
      project_asset_candidates:1,shared_l0_l4_coverage:"NOT_VERIFIED",
    });
    const qualification={consumer:"agent",purpose,scope:{requested_action:"read"}};
    expect(d.retrieveMaterials).toHaveBeenCalledWith(["金泽","古桥"],24,{qualification});
    expect(d.retrieveQualifiedFormalProject).toHaveBeenCalledWith(projectId,["金泽","古桥"],qualification,token);
    // 撤销/归档/未知类别资产不进入快照；原件登记与读数单位按只读接口计数。
    expect(d.listByOriginal).toHaveBeenCalledWith(originalId,token);
  });

  it("limit 被夹取在 1—24 之间",async()=>{
    setupReady();
    await read("金泽",{limit:999});
    expect(d.retrieveMaterials.mock.calls[0][1]).toBe(24);
    await read("金泽",{limit:-5});
    expect(d.retrieveMaterials.mock.calls[1][1]).toBe(1);
  });

  it("项目快照不可用时降级为 HOLD，不把未知覆盖说成缺来源",async()=>{
    setupReady();
    d.listAssets.mockRejectedValue(new Error("snapshot index unavailable"));
    d.retrieveMaterials.mockResolvedValue({materials:[],coverage:"COMPLETE",degraded:false});
    d.retrieveQualifiedFormalProject.mockResolvedValue({refs:[],projectQualifiedCoverage:"COMPLETE",degraded:false,truncated:false});
    const outcome=await read("金泽");
    expect(outcome.ok).toBe(true);
    if(!outcome.ok)return;
    expect(outcome.result.project_snapshot).toEqual({
      available:false,degraded:true,failure_code:"PROJECT_SNAPSHOT_UNAVAILABLE",
    });
    expect(outcome.result.degraded).toBe(true);
    expect(outcome.result.knowledge_route).toMatchObject({
      disposition:"HOLD",next_action:"RETRY_AUTHORIZED_READ",reason:"PROJECT_READ_UNAVAILABLE",
    });
    expect(outcome.result.project_formal.shared_coverage).toBe("NOT_VERIFIED");
  });

  it("只读上下文与原件绑定不一致时抛出 STUDIO_RESEARCH_READ_BINDING_INVALID",async()=>{
    setupReady();
    d.listByOriginal.mockResolvedValue({...readingContext,sha256:"c".repeat(64)});
    await expect(read()).rejects.toThrow("STUDIO_RESEARCH_READ_BINDING_INVALID");
  });

  it("项目无合格知识且正式扫描完整时只确认项目范围缺口，不断言共享库缺口",async()=>{
    setupReady();
    d.listAssets.mockResolvedValue([]);
    d.listForProject.mockResolvedValue([]);
    d.retrieveMaterials.mockResolvedValue({materials:[],coverage:"COMPLETE",degraded:false});
    d.retrieveQualifiedFormalProject.mockResolvedValue({refs:[],projectQualifiedCoverage:"COMPLETE",degraded:false,truncated:false});
    const outcome=await read("金泽");
    expect(outcome.ok).toBe(true);
    if(!outcome.ok)return;
    expect(outcome.result.knowledge_route).toMatchObject({
      disposition:"PROJECT_SOURCE_GAP_CONFIRMED",next_action:"DISCOVER_D00_SOURCE_CANDIDATES",
      should_discover_sources:true,may_reuse_l5:false,may_reuse_formal:false,
    });
    expect(outcome.result.knowledge_route?.coverage.shared_l0_l4_coverage).toBe("NOT_VERIFIED");
    expect(outcome.result.read_only.discovery_triggered).toBe(false);
  });
});

describe("WP-G1-06 / STD-R14 只读检索缺口视图",()=>{
  async function successResult():Promise<StudioKnowledgeReadResult>{
    setupReady();
    const outcome=await read("金泽");
    if(!outcome.ok)throw new Error("fixture failed");
    return outcome.result;
  }

  it("缺口无合格回读证据时保持 OPEN，显示阶段、原因、责任与下一动作",async()=>{
    const result=await successResult();
    const noEvidence:StudioKnowledgeReadResult={
      ...result,
      g5_l5:{coverage:"EMPTY",degraded:false,count:0,refs:[]},
      project_formal:{...result.project_formal,refs:[],count:0},
      knowledge_route:{
        ...result.knowledge_route!,
        disposition:"HOLD",next_action:"RETRY_AUTHORIZED_READ",reason:"QUALIFIED_LAYER_QUERY_UNAVAILABLE",
        may_reuse_l5:false,may_reuse_formal:false,should_discover_sources:false,
      },
    };
    const projection=projectKnowledgeReadGaps(noEvidence);
    expect(projection.schema).toBe("mohen.studio-research-gaps.v1");
    expect(projection.gaps).toEqual([
      expect.objectContaining({
        kind:"RETRIEVAL_HOLD",status:"OPEN",blocking:true,responsibility:"system",
        next_action:"RETRY_AUTHORIZED_READ",close_evidence:[],
        statement:"知识检索范围或当前资格未能可靠核对，暂停来源调度。",
      }),
    ]);
    expect(projection.history.map((entry)=>entry.event)).toEqual(["opened"]);
  });

  it("当前合格引用作为闭合证据投影（只读单次视图，不落库）",async()=>{
    const result=await successResult();
    const withGapAndEvidence:StudioKnowledgeReadResult={
      ...result,
      knowledge_route:{
        ...result.knowledge_route!,
        disposition:"SOURCE_GAP_CONFIRMED",next_action:"DISCOVER_D00_SOURCE_CANDIDATES",reason:"ROUTE_REPORTED_GAP",
        may_reuse_l5:false,may_reuse_formal:false,should_discover_sources:true,
      },
    };
    const projection=projectKnowledgeReadGaps(withGapAndEvidence);
    expect(projection.gaps).toEqual([
      expect.objectContaining({
        kind:"SOURCE_GAP",status:"RESOLVED",blocking:false,responsibility:"source_discovery",
        close_evidence:[
          {kind:"QUALIFIED_L5_REF",ref:"g5:m1",layer:"L5"},
          {kind:"FORMAL_GATE_REF",ref:`L3:${formalRef.objectId}@${formalRef.revision}`,layer:"L3",detail:"G3 当前有效"},
        ],
      }),
    ]);
    expect(projection.history.map((entry)=>entry.event)).toEqual(["opened","closed"]);
  });
});
