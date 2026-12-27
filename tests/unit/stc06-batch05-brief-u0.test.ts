import {beforeEach,describe,expect,it,vi} from "vitest";

const {queryRows,queryValue,run,runResearch,saveRevision}=vi.hoisted(()=>({
  queryRows:vi.fn(),queryValue:vi.fn(),run:vi.fn(),runResearch:vi.fn(),saveRevision:vi.fn(),
}));
vi.mock("@mohen/data-access",()=>({queryRows,queryValue,run}));
vi.mock("../../apps/web/lib/mohen-agent/research",()=>({
  runResearch,resolveTopic:(topic:unknown)=>topic==="jinze"?"jinze":"generic",
}));
vi.mock("../../apps/web/lib/studio-production",()=>({triggerProduction:vi.fn(),getProductionBlocker:()=>null}));
vi.mock("../../apps/web/lib/studio-assets",()=>({studioAssetStore:()=>({saveRevision})}));
import {
  EXTERNAL_PROCESSING_VALUES,
  MAX_USER_BUDGET_CEILING,
  STUDIO_RESEARCH_BRIEF_SCHEMA,
  STRUCTURED_BRIEF_FIELD_KEYS,
  normalizeResearchBrief,
  researchBriefFingerprint,
  briefMetaFromNormalized,
  rawBriefFromForm,
  stableStringify,
  type NormalizedResearchBrief,
} from "../../apps/web/lib/studio-research-brief";
import {DEFAULT_BUDGET_CEILING} from "../../apps/web/lib/studio/tool-ledger";
import {createResearchTask,resumeResearchTask} from "../../apps/web/lib/studio-research";
import {
  buildGapCandidates,
  reconcileResearchGapProjection,
  type ResearchGapProjection,
} from "../../apps/web/lib/mohen-agent/research-gaps";
import {ResearchPrerequisiteHold} from "../../apps/web/lib/mohen-agent/research-prerequisites";

const taskId="123e4567-e89b-42d3-a456-426614174001";
const owner="123e4567-e89b-42d3-a456-426614174002";
const projectId="123e4567-e89b-42d3-a456-426614174003";
const revisionId="123e4567-e89b-42d3-a456-426614174005";
const binding={projectId,projectScope:{period:"TEST_ONLY"},sessionToken:"synthetic-signed-session",idempotencyKey:taskId};
const decision={verdict:"partial",materials:[],gaps:[],confidence:0.5};

function normalizedBrief(): NormalizedResearchBrief {
  const result=normalizeResearchBrief({question:"  金泽古桥与寺院  ",topic:"jinze"});
  if(!result.ok)throw new Error("fixture brief invalid");
  return result.brief;
}

describe("WP-G1-03 / STD-B01 + STD-B04 结构化委托与约束（纯函数）",()=>{
  it("预算上限政策与工具账本默认值一致",()=>{
    expect(MAX_USER_BUDGET_CEILING).toBe(DEFAULT_BUDGET_CEILING);
    expect(EXTERNAL_PROCESSING_VALUES).toEqual(["allowed","local_only"]);
  });

  it("缺失字段一律显式 not_specified，不由自由文本猜测补齐",()=>{
    const result=normalizeResearchBrief({question:"金泽古桥与寺院"});
    expect(result.ok).toBe(true);
    if(!result.ok)return;
    expect(result.brief.schema).toBe(STUDIO_RESEARCH_BRIEF_SCHEMA);
    expect(result.brief.question).toEqual({value:"金泽古桥与寺院",state:"user_specified"});
    expect(result.brief.topic).toEqual({value:"generic",state:"system_default"});
    for(const key of STRUCTURED_BRIEF_FIELD_KEYS){
      expect(result.brief.fields[key]).toEqual({value:null,state:"not_specified"});
    }
    expect(result.brief.missing_fields).toEqual([...STRUCTURED_BRIEF_FIELD_KEYS]);
    expect(result.brief.missing_constraints).toEqual([
      "constraints.budget_ceiling","constraints.time_limit","constraints.research_scope","constraints.external_processing",
    ]);
    expect(result.brief.constraints.budget_ceiling).toEqual({value:null,source:"system_default"});
    expect(result.brief.constraints.external_processing).toEqual({value:"allowed",source:"system_default"});
  });

  it("legacy 入口只把 prompt 落为 question，其余保持未记录",()=>{
    const result=normalizeResearchBrief(undefined,{legacyQuestion:"朱家角古桥",resolvedTopic:"jinze"});
    expect(result.ok).toBe(true);
    if(!result.ok)return;
    expect(result.brief.question.value).toBe("朱家角古桥");
    expect(result.brief.topic).toEqual({value:"jinze",state:"system_default"});
    expect(result.brief.missing_fields.length).toBe(STRUCTURED_BRIEF_FIELD_KEYS.length);
  });

  it("用户提供的字段与约束标记 user_specified/user，并进入缺失清单之外的记录",()=>{
    const result=normalizeResearchBrief({
      question:"金泽古桥与寺院",
      objects:["万安桥","普济桥","万安桥"],
      temporal_scope:"明清",
      comparison_dimensions:"建造年代、位置",
      output_form:"研究底稿",
      audience:"地方文史爱好者",
      expression_goal:"说明桥与寺院的关系",
      acceptance_criteria:"每个判断都有引用",
      constraints:{budget_ceiling:12,time_limit:"两周",research_scope:"金泽镇",external_processing:"local_only"},
    });
    expect(result.ok).toBe(true);
    if(!result.ok)return;
    expect(result.brief.fields.objects).toEqual({value:["万安桥","普济桥"],state:"user_specified"});
    expect(result.brief.fields.temporal_scope).toEqual({value:"明清",state:"user_specified"});
    expect(result.brief.fields.spatial_scope).toEqual({value:null,state:"not_specified"});
    expect(result.brief.constraints).toEqual({
      budget_ceiling:{value:12,source:"user"},
      time_limit:{value:"两周",source:"user"},
      research_scope:{value:"金泽镇",source:"user"},
      external_processing:{value:"local_only",source:"user"},
    });
    expect(result.brief.missing_fields).toEqual(["spatial_scope"]);
    expect(result.brief.missing_constraints).toEqual([]);
  });

  it("预算上限超过默认政策被拒绝，且不产生 Brief",()=>{
    const result=normalizeResearchBrief({question:"越权预算",constraints:{budget_ceiling:17}});
    expect(result).toEqual({ok:false,missing:[],issues:[{field:"constraints.budget_ceiling",code:"above_policy"}]});
  });

  it.each([
    [{constraints:{budget_ceiling:0}},"constraints.budget_ceiling","out_of_range"],
    [{constraints:{budget_ceiling:1.5}},"constraints.budget_ceiling","out_of_range"],
    [{constraints:{budget_ceiling:"16"}},"constraints.budget_ceiling","invalid_type"],
    [{constraints:{external_processing:"always"}},"constraints.external_processing","not_allowed"],
    [{objects:["桥",123]},"objects","invalid_type"],
    [{objects:"万安桥"},"objects",null],
    [{audience:42},"audience","invalid_type"],
    [{acceptance_criteria:"x".repeat(1001)},"acceptance_criteria","too_long"],
  ])("字段/约束类型、范围与长度校验：%j",(input,field,code)=>{
    const result=normalizeResearchBrief({question:"校验",...input});
    if(code===null){expect(result.ok).toBe(true);return;}
    expect(result.ok).toBe(false);
    if(result.ok)return;
    expect(result.issues).toContainEqual({field,code});
  });

  it("question 缺失或非字符串被拒绝并给出 missing/issues",()=>{
    expect(normalizeResearchBrief({})).toMatchObject({ok:false,missing:["question"],issues:[{field:"question",code:"missing"}]});
    expect(normalizeResearchBrief(null)).toMatchObject({ok:false,missing:["question"]});
    expect(normalizeResearchBrief({question:12})).toMatchObject({ok:false,issues:[{field:"question",code:"invalid_type"}]});
    expect(normalizeResearchBrief("not-an-object")).toMatchObject({ok:false,issues:[{field:"brief",code:"invalid_type"}]});
  });

  it("草稿指纹对字段/约束变化敏感，对同义空白不敏感，且序列化键序稳定",()=>{
    const base=normalizedBrief();
    const changedConstraint=normalizedBrief();
    const spaced=normalizedBrief();
    changedConstraint.constraints.budget_ceiling={value:8,source:"user"};
    expect(researchBriefFingerprint(base)).toBe(researchBriefFingerprint(spaced));
    const different=normalizeResearchBrief({question:"金泽古桥与寺院",topic:"jinze",objects:["万安桥"]});
    expect(different.ok).toBe(true);
    if(!different.ok)return;
    expect(researchBriefFingerprint(different.brief)).not.toBe(researchBriefFingerprint(base));
    expect(researchBriefFingerprint(null)).toBe("");
    expect(stableStringify({b:1,a:{d:2,c:3}})).toBe('{"a":{"c":3,"d":2},"b":1}');
  });
});

function checkpointWrites(){
  return run.mock.calls.filter(([sql]:[string])=>sql.includes("update public.research_tasks")&&/status\s*=\s*'done'/.test(sql));
}

describe("WP-G1-03 / STD-B06 U0 确认回执先于研究启动",()=>{
  const order:string[]=[];
  const structuredBrief={
    question:"金泽古桥与寺院：哪些能证实哪些仍有疑问？",
    topic:"jinze",
    objects:["万安桥","普济桥"],
    constraints:{budget_ceiling:12,external_processing:"local_only"},
  };

  function prepareCreate(){
    queryRows
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{task_id:taskId}])
      .mockResolvedValueOnce([{task_id:taskId}]);
    saveRevision.mockImplementation(async (input:{assetId?:string})=>({
      asset_id:input?.assetId,revision_id:revisionId,revision_no:1,
    }));
  }

  beforeEach(()=>{
    queryRows.mockReset();queryValue.mockReset();run.mockReset();runResearch.mockReset();saveRevision.mockReset();
    order.length=0;
    queryRows.mockResolvedValue([]);
    saveRevision.mockReset();
    run.mockImplementation(async (sql:string,params:Record<string,unknown>)=>{
      if(sql.includes("study_asset_receipts"))order.push(`receipt:${String(params.stage)}:${String(params.status)}`);
      if(sql.includes("research_events"))order.push(`event:${String(params.event)}`);
      return undefined;
    });
    runResearch.mockImplementation(async ()=>{
      order.push("runResearch");
      return {decision,degraded:false,researchLeads:[]};
    });
  });

  it("用户明确提交后：Brief 保存并读回核对 → U0 回执持久化 → research_started → 才运行研究",async()=>{
    prepareCreate();
    const created=await createResearchTask(
      structuredBrief.question,"jinze",owner,undefined,8,binding,structuredBrief,
    );
    expect(created).toMatchObject({taskId,status:"done"});
    expect(created.u0Receipt).toMatchObject({
      schema:"mohen.studio-u0-confirmation.v1",task_id:taskId,project_id:projectId,
      owner_user_id:owner,actor_user_id:owner,request_id:taskId,idempotency_key:taskId,
      brief_asset_revision_id:revisionId,brief_asset_revision_no:1,
      brief_schema:STUDIO_RESEARCH_BRIEF_SCHEMA,
    });
    expect(created.u0Receipt?.brief_asset_id).toBe(saveRevision.mock.calls[0][0].assetId);
    expect(created.briefAssetRef).toEqual({
      asset_id:saveRevision.mock.calls[0][0].assetId,revision_id:revisionId,revision_no:1,
    });
    // 保存到 Brief 修订的 payload 携带结构化字段、约束与请求指纹。
    const savedPayload=saveRevision.mock.calls[0][0].payload as Record<string,unknown>;
    expect(savedPayload).toMatchObject({
      schema:STUDIO_RESEARCH_BRIEF_SCHEMA,topic:"jinze",task_id:taskId,
      constraints:{budget_ceiling:{value:12,source:"user"},external_processing:{value:"local_only",source:"user"}},
      missing_fields:["temporal_scope","spatial_scope","comparison_dimensions","output_form","audience","expression_goal","acceptance_criteria"],
    });
    // 用户预算上限优先于调用参数，不超过默认政策。
    expect(JSON.parse(checkpointWrites().at(-1)![1].cp as string).ceiling).toBe(12);
    // 本地处理限制传入研究运行。
    expect(runResearch.mock.calls[0][3]).toMatchObject({projectId,sessionToken:binding.sessionToken,externalProcessing:"local_only"});
    // 先后顺序：U0 回执 → u0_confirmed → research_started → runResearch。
    const receiptAt=order.indexOf("receipt:U0:settled");
    const confirmedAt=order.indexOf("event:u0_confirmed");
    const startedAt=order.indexOf("event:research_started");
    const runAt=order.indexOf("runResearch");
    expect(receiptAt).toBeGreaterThanOrEqual(0);
    expect(receiptAt).toBeLessThan(confirmedAt);
    expect(confirmedAt).toBeLessThan(startedAt);
    expect(startedAt).toBeLessThan(runAt);
    const u0Event=run.mock.calls.find(([sql,params]:[string,Record<string,unknown>])=>sql.includes("research_events")&&params.event==="u0_confirmed");
    expect(JSON.parse(String(u0Event![1].payload))).toMatchObject({receipt_id:created.u0Receipt?.receipt_id,task_id:taskId,brief_asset_revision_id:revisionId});
    const startedEvent=run.mock.calls.find(([sql,params]:[string,Record<string,unknown>])=>sql.includes("research_events")&&params.event==="research_started");
    expect(JSON.parse(String(startedEvent![1].payload)).u0_receipt_id).toBe(created.u0Receipt?.receipt_id);
  });

  it("U0 回执写入失败时保持 HOLD，不写 research_started、不启动研究",async()=>{
    prepareCreate();
    run.mockImplementation(async (sql:string,params:Record<string,unknown>)=>{
      if(sql.includes("research_events"))order.push(`event:${String(params.event)}`);
      if(sql.includes("study_asset_receipts")&&params.stage==="U0"&&params.status==="settled")
        throw new Error("RECEIPT_WRITE_FAILED");
      return undefined;
    });
    const created=await createResearchTask(structuredBrief.question,"jinze",owner,undefined,undefined,binding,structuredBrief);
    expect(created).toMatchObject({
      taskId,status:"hold",holdReason:"u0_receipt_persistence_failed",
      missingRequirements:["U0_CONFIRMATION_RECEIPT_FAILED"],u0Receipt:undefined,
    });
    expect(runResearch).not.toHaveBeenCalled();
    expect(order).not.toContain("event:research_started");
    expect(order).toContain("event:u0_confirmation_persistence_failed");
    expect(queryRows).toHaveBeenCalledTimes(2);
    expect(created.gapProjection?.gaps).toEqual([
      expect.objectContaining({kind:"PREREQUISITE_HOLD",status:"OPEN",blocking:true,next_action:"RETRY_U0_CONFIRMATION_ON_SAME_TASK"}),
    ]);
    const failed=run.mock.calls.find(([sql,params]:[string,Record<string,unknown>])=>
      sql.includes("update public.research_tasks")&&String(params.cp).includes("u0_receipt_persistence_failed"));
    expect(failed).toBeTruthy();
  });

  it("竞争启动时仅胜者运行：claim 未命中原行不调用研究",async()=>{
    queryRows
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{task_id:taskId}])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{
        status:"running",
        checkpoint:JSON.stringify({
          holdReason:"research_running",
          studio:{
            request_hash:"occupied-by-winner",
            u0_receipt:{
              schema:"mohen.studio-u0-confirmation.v1",task_id:taskId,
              brief_asset_revision_id:revisionId,request_hash:"occupied-by-winner",
            },
          },
        }),
      }]);
    saveRevision.mockImplementation(async (input:{assetId?:string})=>({
      asset_id:input?.assetId,revision_id:revisionId,revision_no:1,
    }));
    const created=await createResearchTask(structuredBrief.question,"jinze",owner,undefined,undefined,binding,structuredBrief);
    expect(created).toMatchObject({taskId,status:"hold",replayed:true});
    expect(created.u0Receipt?.task_id).toBe(taskId);
    expect(runResearch).not.toHaveBeenCalled();
    expect(order).not.toContain("event:research_started");
  });

  it("Brief 保存失败保持 HOLD，不写 U0 回执、不启动研究",async()=>{
    prepareCreate();
    saveRevision.mockRejectedValueOnce(new Error("ASSET_WRITE_DOWN"));
    const created=await createResearchTask(structuredBrief.question,"jinze",owner,undefined,undefined,binding,structuredBrief);
    expect(created).toMatchObject({
      taskId,status:"hold",holdReason:"brief_asset_persistence_failed",
      missingRequirements:["RESEARCH_BRIEF_ASSET_PERSISTENCE_FAILED"],
    });
    expect(created.u0Receipt).toBeUndefined();
    expect(runResearch).not.toHaveBeenCalled();
    expect(order).not.toContain("event:u0_confirmed");
    expect(order).not.toContain("event:research_started");
    expect(queryRows).toHaveBeenCalledTimes(2);
    expect(created.gapProjection?.gaps).toEqual([
      expect.objectContaining({kind:"PREREQUISITE_HOLD",status:"OPEN",statement:"研究委托底稿未能保存，研究未启动"}),
    ]);
  });

  it("保存结果读回核对失败（资产或修订不匹配）保持 HOLD，不启动研究",async()=>{
    prepareCreate();
    saveRevision.mockResolvedValueOnce({asset_id:"99999999-9999-4999-8999-999999999999",revision_id:revisionId,revision_no:1});
    const created=await createResearchTask(structuredBrief.question,"jinze",owner,undefined,undefined,binding,structuredBrief);
    expect(created).toMatchObject({
      taskId,status:"hold",holdReason:"brief_binding_unverified",
      missingRequirements:["RESEARCH_BRIEF_BINDING_UNVERIFIED"],
    });
    expect(created.u0Receipt).toBeUndefined();
    expect(runResearch).not.toHaveBeenCalled();
    expect(order).not.toContain("event:u0_confirmed");
    expect(order).not.toContain("event:research_started");
  });

  it("同键同内容重放返回原任务与原回执，不再次保存 Brief 或启动研究",async()=>{
    prepareCreate();
    const first=await createResearchTask(structuredBrief.question,"jinze",owner,undefined,undefined,binding,structuredBrief);
    expect(first.u0Receipt).toBeTruthy();
    const savedCheckpoint=checkpointWrites().at(-1)![1].cp as string;
    expect(JSON.parse(savedCheckpoint).studio.u0_receipt.receipt_id).toBe(first.u0Receipt?.receipt_id);

    queryRows.mockReset();run.mockReset();runResearch.mockReset();saveRevision.mockClear();
    queryRows.mockResolvedValueOnce([{task_id:taskId,owner_user_id:owner,status:"done",checkpoint:savedCheckpoint}]);
    const replay=await createResearchTask(structuredBrief.question,"jinze",owner,undefined,undefined,binding,structuredBrief);
    expect(replay).toMatchObject({taskId,status:"done",replayed:true});
    expect(replay.u0Receipt?.receipt_id).toBe(first.u0Receipt?.receipt_id);
    expect(saveRevision).not.toHaveBeenCalled();
    expect(runResearch).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
  });

  it("同键不同 Brief/约束被拒绝，不借用旧确认",async()=>{
    queryRows.mockResolvedValueOnce([{
      task_id:taskId,owner_user_id:owner,status:"hold",
      checkpoint:JSON.stringify({studio:{request_hash:"hash-of-earlier-brief",project_id:projectId,state:"BRIEF_PENDING"}}),
    }]);
    await expect(createResearchTask(structuredBrief.question,"jinze",owner,undefined,undefined,binding,structuredBrief))
      .rejects.toThrow("STUDIO_RESEARCH_TASK_IDEMPOTENCY_CONFLICT");
    expect(saveRevision).not.toHaveBeenCalled();
    expect(runResearch).not.toHaveBeenCalled();
  });

  it("请求指纹包含结构化字段与用户约束：仅改约束即换指纹",()=>{
    const a=normalizedBrief();
    const b=normalizeResearchBrief({question:"  金泽古桥与寺院  ",topic:"jinze",constraints:{budget_ceiling:4}});
    expect(b.ok).toBe(true);
    if(!b.ok)return;
    expect(researchBriefFingerprint(a)).not.toBe(researchBriefFingerprint(b.brief));
  });

  it("委托参数中的非法结构化字段在落库前被拒绝",async()=>{
    await expect(createResearchTask("越权", "jinze", owner, undefined, undefined, binding, {
      question:"越权",constraints:{budget_ceiling:99},
    })).rejects.toThrow("STUDIO_BRIEF_INVALID:constraints.budget_ceiling:above_policy");
    expect(queryRows).not.toHaveBeenCalled();
    expect(saveRevision).not.toHaveBeenCalled();
    expect(runResearch).not.toHaveBeenCalled();
  });
});

describe("WP-G1-06 / STD-R14 任务续跑时的缺口关闭与重开",()=>{
  const evidence={kind:"QUALIFIED_L5_REF" as const,ref:"g5:m1",layer:"L5"};
  const routeGapCandidate=()=>buildGapCandidates({
    knowledgeRoute:{disposition:"HOLD",next_action:"RETRY_AUTHORIZED_READ",reason:"QUALIFIED_LAYER_QUERY_UNAVAILABLE"},
  })[0];

  function priorCheckpoint(gapProjection:ResearchGapProjection){
    return {
      prompt:"金泽古桥",topic:"generic",holdReason:"budget",holdAt:{toolId:"llm-understand"},
      budgetSpent:0,reserved:0,ceiling:8,
      studio:{
        project_id:projectId,
        brief_snapshot:{schema:"mohen.studio-research-brief.v2",constraints:{external_processing:{value:"local_only"}}},
      },
      gapProjection,
    };
  }

  beforeEach(()=>{
    queryRows.mockReset();queryValue.mockReset();run.mockReset();runResearch.mockReset();
    run.mockResolvedValue(undefined);
  });

  it("续跑取得当前合格回读后关闭可满足缺口并写入 research_gap_closed 事件",async()=>{
    const {projection}=reconcileResearchGapProjection(undefined,[routeGapCandidate()],{
      at:"2026-12-23T00:00:00.000Z",actor:"research_d04",
    });
    queryRows
      .mockResolvedValueOnce([{prompt:"prior",topic:"generic",checkpoint:priorCheckpoint(projection)}])
      .mockResolvedValueOnce([{task_id:taskId}]);
    runResearch.mockResolvedValue({
      decision:{verdict:"supported",materials:[],gaps:[]},degraded:false,researchLeads:[],
      knowledgeRoute:{disposition:"REUSE_QUALIFIED",next_action:"REUSE_L5",reason:"MATCHED_CURRENT_G5_READ_MODEL",may_reuse_l5:true},
      qualifiedL5Refs:["g5:m1"],formalRefs:[],
    });
    const task=await resumeResearchTask(taskId,undefined,binding.sessionToken,undefined,owner);
    expect(task).toMatchObject({taskId,status:"done"});
    expect(task.gapProjection?.gaps).toEqual([
      expect.objectContaining({
        gap_id:routeGapCandidate().gap_id,status:"RESOLVED",
        close_evidence:[evidence,expect.objectContaining({kind:"READ_BACK"})],
      }),
    ]);
    const closedEvent=run.mock.calls.find(([sql,params]:[string,Record<string,unknown>])=>
      sql.includes("research_events")&&params.event==="research_gap_closed");
    expect(closedEvent).toBeTruthy();
    expect(JSON.parse(String(closedEvent![1].payload))).toMatchObject({
      gap_id:routeGapCandidate().gap_id,event:"closed",actor:"research_resume",
    });
    // 续跑沿用 Brief 中用户的本地处理限制。
    expect(runResearch.mock.calls[0][3]).toMatchObject({externalProcessing:"local_only"});
    const done=JSON.parse(checkpointWrites().at(-1)![1].cp as string);
    expect(done.gapProjection.gaps[0].status).toBe("RESOLVED");
  });

  it("已关闭的缺口在续跑结果中复发时重开并写入 research_gap_reopened 事件",async()=>{
    const opened=reconcileResearchGapProjection(undefined,[routeGapCandidate()],{
      at:"2026-12-23T00:00:00.000Z",actor:"research_d04",
    }).projection;
    const closed=reconcileResearchGapProjection(opened,[],{
      at:"2026-12-23T00:01:00.000Z",actor:"research_d04",
      satisfied:{kinds:["QUALIFICATION_GAP","SOURCE_GAP","COVERAGE_GAP","RETRIEVAL_HOLD"],evidence:[evidence]},
      validRefs:["g5:m1"],
    }).projection;
    expect(closed.gaps[0].status).toBe("RESOLVED");
    queryRows
      .mockResolvedValueOnce([{prompt:"prior",topic:"generic",checkpoint:priorCheckpoint(closed)}])
      .mockResolvedValueOnce([{task_id:taskId}]);
    runResearch.mockResolvedValue({
      decision:{verdict:"partial",materials:[],gaps:[]},degraded:false,researchLeads:[],
      knowledgeRoute:{disposition:"HOLD",next_action:"RETRY_AUTHORIZED_READ",reason:"QUALIFIED_LAYER_QUERY_UNAVAILABLE"},
      qualifiedL5Refs:[],formalRefs:[],
    });
    const task=await resumeResearchTask(taskId,undefined,binding.sessionToken,undefined,owner);
    expect(task.status).toBe("done");
    expect(task.gapProjection?.gaps).toEqual([
      expect.objectContaining({gap_id:routeGapCandidate().gap_id,status:"OPEN",close_evidence:[]}),
    ]);
    const reopened=run.mock.calls.find(([sql,params]:[string,Record<string,unknown>])=>
      sql.includes("research_events")&&params.event==="research_gap_reopened");
    expect(reopened).toBeTruthy();
    expect(JSON.parse(String(reopened![1].payload))).toMatchObject({
      gap_id:routeGapCandidate().gap_id,event:"reopened",actor:"research_resume",basis:"MISSING_CONDITION_RECURRED",
    });
  });

  it("续跑前置条件再次不足时保留旧缺口并新增 OPEN 前置缺口事件",async()=>{
    const opened=reconcileResearchGapProjection(undefined,[routeGapCandidate()],{
      at:"2026-12-23T00:00:00.000Z",actor:"research_d04",
    }).projection;
    const closed=reconcileResearchGapProjection(opened,[],{
      at:"2026-12-23T00:01:00.000Z",actor:"research_d04",
      satisfied:{kinds:["QUALIFICATION_GAP","SOURCE_GAP","COVERAGE_GAP","RETRIEVAL_HOLD"],evidence:[evidence]},
      validRefs:["g5:m1"],
    }).projection;
    queryRows
      .mockResolvedValueOnce([{prompt:"prior",topic:"generic",checkpoint:priorCheckpoint(closed)}])
      .mockResolvedValueOnce([{task_id:taskId}]);
    runResearch.mockRejectedValue(new ResearchPrerequisiteHold(["REAL_PROVIDER_UNAVAILABLE"]));
    const task=await resumeResearchTask(taskId,undefined,binding.sessionToken,undefined,owner);
    expect(task).toMatchObject({status:"hold",holdReason:"research_prerequisites",missingRequirements:["REAL_PROVIDER_UNAVAILABLE"]});
    const gaps=task.gapProjection?.gaps??[];
    expect(gaps).toEqual([
      expect.objectContaining({gap_id:routeGapCandidate().gap_id,status:"RESOLVED"}),
      expect.objectContaining({
        kind:"PREREQUISITE_HOLD",status:"OPEN",blocking:true,next_action:"CONFIGURE_RESEARCH_MODEL_AND_RETRY",
      }),
    ]);
    const openedEvent=run.mock.calls.find(([sql,params]:[string,Record<string,unknown>])=>
      sql.includes("research_events")&&params.event==="research_gap_opened");
    expect(openedEvent).toBeTruthy();
    expect(JSON.parse(String(openedEvent![1].payload))).toMatchObject({event:"opened",actor:"research_resume"});
  });

  it("重开服务端 Brief（含非默认 topic）后表单草稿指纹与服务端一致，改约束即失效",()=>{
    const server=normalizeResearchBrief({
      question:"请仅依据本项目已保存的材料，说明金泽古桥与水网的关系，并标明哪些可证实、哪些仍待查证。",
      topic:"jinze",objects:["万安桥","普济桥"],audience:"地方文史读者",output_form:"研究底稿",
      spatial_scope:"金泽古镇",temporal_scope:"明清至近代",expression_goal:"区分可证实与待查证的判断",
      acceptance_criteria:"每个判断都需要可复核的出处或明确标注未见来源",
      comparison_dimensions:["建造年代","空间位置","与寺院的关系"],
      constraints:{budget_ceiling:1,time_limit:"本次请求内",research_scope:"仅本项目已保存材料",external_processing:"local_only"},
    },{resolvedTopic:"jinze"});
    expect(server.ok).toBe(true);
    if(!server.ok)return;
    const meta=briefMetaFromNormalized(server.brief);
    expect(meta.topic).toBe("jinze");
    const rebuilt=normalizeResearchBrief(rawBriefFromForm(server.brief.question.value,meta));
    expect(rebuilt.ok).toBe(true);
    if(!rebuilt.ok)return;
    expect(researchBriefFingerprint(rebuilt.brief)).toBe(researchBriefFingerprint(server.brief));
    const changed=normalizeResearchBrief(rawBriefFromForm(server.brief.question.value,{...meta,budget_ceiling:"2"}));
    expect(changed.ok).toBe(true);
    if(!changed.ok)return;
    expect(researchBriefFingerprint(changed.brief)).not.toBe(researchBriefFingerprint(server.brief));
  });
});
