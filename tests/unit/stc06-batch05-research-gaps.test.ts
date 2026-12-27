import {describe,expect,it} from "vitest";
import {
  KNOWLEDGE_ROUTE_GAP_TEXT,
  ROUTE_SATISFIABLE_GAP_KINDS,
  buildGapCandidates,
  gapCloseEvidenceForRoute,
  gapIdFor,
  knowledgeRouteGapText,
  readResearchGapProjection,
  reconcileResearchGapProjection,
  type ResearchGapEvidenceRef,
  type ResearchGapProjection,
} from "../../apps/web/lib/mohen-agent/research-gaps";

const at="2026-12-23T01:00:00.000Z";
const meta={at,actor:"test_actor"};

describe("WP-G1-06 / STD-R14 研究缺口投影（纯函数）",()=>{
  it("缺口 ID 由类别与陈述确定，重复计算稳定",()=>{
    expect(gapIdFor("SOURCE_GAP","缺少来源")).toBe(gapIdFor("SOURCE_GAP","缺少来源"));
    expect(gapIdFor("SOURCE_GAP","缺少来源")).not.toBe(gapIdFor("COVERAGE_GAP","缺少来源"));
    expect(gapIdFor("SOURCE_GAP","缺少来源")).toMatch(/^rg_[a-f0-9]{16}$/);
  });

  it("知识路由缺口文本只对不可复用路由给出，不重复投影可复用路由",()=>{
    expect(knowledgeRouteGapText(undefined)).toBeNull();
    expect(knowledgeRouteGapText({disposition:"REUSE_QUALIFIED",may_reuse_l5:true})).toBeNull();
    expect(knowledgeRouteGapText({disposition:"REUSE_FORMAL_QUALIFIED",may_reuse_formal:true})).toBeNull();
    expect(knowledgeRouteGapText({disposition:"QUALIFICATION_REQUIRED"})).toBe(KNOWLEDGE_ROUTE_GAP_TEXT.QUALIFICATION_REQUIRED);
    expect(knowledgeRouteGapText({disposition:"UNKNOWN_ROUTE"})).toBeNull();
  });

  it("从缺失前提、执行暂停、降级、知识路由与决策缺口生成带类别/责任/下一动作的候选",()=>{
    const candidates=buildGapCandidates({
      missingRequirements:["REAL_PROVIDER_UNAVAILABLE","AGENT_QUALIFICATION_CONTEXT_REQUIRED"],
      executionHoldReason:"budget",
      degraded:true,
      knowledgeRoute:{disposition:"QUALIFICATION_REQUIRED",next_action:"REVIEW_PROJECT_CANDIDATES",reason:"PROJECT_CANDIDATES"},
      decisionGaps:["寺院与桥梁的关联仍缺少同时代证据","   "],
      affectedRefs:["task:t1","brief:b1"],
    });
    const byKind=(kind:string)=>candidates.filter((item)=>item.kind===kind);
    expect(byKind("PREREQUISITE_HOLD")).toHaveLength(2);
    expect(byKind("EXECUTION_HOLD")[0]).toMatchObject({
      statement:"研究预算不足，已在执行前暂停",responsibility:"owner",next_action:"AUTHORIZE_BUDGET_OR_ADJUST_SCOPE",blocking:true,
    });
    expect(byKind("SOURCE_UNAVAILABLE")[0]).toMatchObject({blocking:true,responsibility:"system",affected_refs:["task:t1","brief:b1"]});
    expect(byKind("QUALIFICATION_GAP")[0]).toMatchObject({
      statement:KNOWLEDGE_ROUTE_GAP_TEXT.QUALIFICATION_REQUIRED,blocking:true,responsibility:"qualification",
      next_action:"REVIEW_PROJECT_CANDIDATES",
    });
    expect(byKind("DECISION_GAP")).toHaveLength(1);
    expect(byKind("DECISION_GAP")[0]).toMatchObject({
      statement:"寺院与桥梁的关联仍缺少同时代证据",blocking:false,responsibility:"research",
      next_action:"ADDRESS_WITH_QUALIFIED_EVIDENCE",
    });
    expect(candidates.every((item)=>item.status==="OPEN"&&item.close_evidence.length===0)).toBe(true);
  });

  it("知识路由 PROJECT_SOURCE_GAP_CONFIRMED 投影为非阻断来源缺口并保留下一动作",()=>{
    const candidates=buildGapCandidates({
      knowledgeRoute:{disposition:"PROJECT_SOURCE_GAP_CONFIRMED",next_action:"DISCOVER_D00_SOURCE_CANDIDATES",reason:"NO_ELIGIBLE_ASSET"},
    });
    expect(candidates).toEqual([
      expect.objectContaining({
        kind:"SOURCE_GAP",blocking:false,responsibility:"source_discovery",
        next_action:"DISCOVER_D00_SOURCE_CANDIDATES",
        statement:KNOWLEDGE_ROUTE_GAP_TEXT.PROJECT_SOURCE_GAP_CONFIRMED,
      }),
    ]);
  });

  it("合格回读证据只接受精确引用：空引用剔除，正式引用带层与当前有效说明",()=>{
    const evidence=gapCloseEvidenceForRoute({
      qualifiedL5Refs:["l5:rev-1","  ","l5:rev-2"],
      formalRefs:[
        {layer:"L3",gate:"G3",objectId:"obj-1",revision:"rev-a"},
        {layer:"L2",gate:"G2",objectId:"",revision:"rev-b"},
      ],
    });
    expect(evidence).toEqual([
      {kind:"QUALIFIED_L5_REF",ref:"l5:rev-1",layer:"L5"},
      {kind:"QUALIFIED_L5_REF",ref:"l5:rev-2",layer:"L5"},
      {kind:"FORMAL_GATE_REF",ref:"L3:obj-1@rev-a",layer:"L3",detail:"G3 当前有效"},
    ]);
  });

  it("新缺口首次观察记录 opened；同缺口重现不重复记录",()=>{
    const [candidate]=buildGapCandidates({missingRequirements:["REAL_PROVIDER_UNAVAILABLE"],affectedRefs:["task:t1"]});
    const first=reconcileResearchGapProjection(undefined,[candidate],meta);
    expect(first.projection.schema).toBe("mohen.studio-research-gaps.v1");
    expect(first.projection.gaps[0]).toMatchObject({status:"OPEN",opened_at:at,affected_refs:["task:t1"]});
    expect(first.events).toEqual([
      expect.objectContaining({gap_id:candidate.gap_id,event:"opened",at,actor:"test_actor",basis:"OBSERVED_IN_CURRENT_RESEARCH_RESULT"}),
    ]);
    const second=reconcileResearchGapProjection(first.projection,[candidate],{at:"2026-12-23T02:00:00.000Z",actor:"test_actor"});
    expect(second.events).toEqual([]);
    expect(second.projection.gaps[0].opened_at).toBe(at);
    expect(second.projection.history).toHaveLength(1);
  });

  it("缺失条件被新合格读回结果满足且证据精确匹配缺口对象时才关闭，引用进入关闭记录",()=>{
    const [candidate]=buildGapCandidates({
      knowledgeRoute:{disposition:"PROJECT_SOURCE_GAP_CONFIRMED",next_action:"DISCOVER_D00_SOURCE_CANDIDATES"},
      affectedRefs:["l5:rev-1"],
    });
    const opened=reconcileResearchGapProjection(undefined,[candidate],meta);
    const evidence:ResearchGapEvidenceRef[]=[{kind:"QUALIFIED_L5_REF",ref:"l5:rev-1",layer:"L5"}];
    const closed=reconcileResearchGapProjection(opened.projection,[],{
      at:"2026-12-23T03:00:00.000Z",actor:"research_d04",
      satisfied:{kinds:ROUTE_SATISFIABLE_GAP_KINDS,evidence},
      validRefs:["l5:rev-1"],
    });
    expect(closed.projection.gaps[0]).toMatchObject({
      gap_id:candidate.gap_id,status:"RESOLVED",closed_at:"2026-12-23T03:00:00.000Z",close_evidence:evidence,
    });
    expect(closed.events).toEqual([
      expect.objectContaining({
        gap_id:candidate.gap_id,event:"closed",actor:"research_d04",
        basis:"MISSING_CONDITION_SATISFIED_BY_CURRENT_QUALIFIED_READ",evidence,
      }),
    ]);
  });

  it("证据引用不匹配缺口精确对象时不关闭（同一组引用不能顶替别的缺口）",()=>{
    const [candidate]=buildGapCandidates({
      knowledgeRoute:{disposition:"PROJECT_SOURCE_GAP_CONFIRMED",next_action:"DISCOVER_D00_SOURCE_CANDIDATES"},
      affectedRefs:["task:t1"],
    });
    const opened=reconcileResearchGapProjection(undefined,[candidate],meta);
    const unmatched:ResearchGapEvidenceRef[]=[{kind:"QUALIFIED_L5_REF",ref:"l5:rev-1",layer:"L5"}];
    const stayed=reconcileResearchGapProjection(opened.projection,[],{
      ...meta,satisfied:{kinds:ROUTE_SATISFIABLE_GAP_KINDS,evidence:unmatched},validRefs:["l5:rev-1"],
    });
    expect(stayed.projection.gaps[0]).toMatchObject({status:"OPEN",close_evidence:[]});
    expect(stayed.events).toEqual([]);
  });

  it("没有合格证据或类别不可满足时不关闭缺口（缺省/空结果不等于已满足）",()=>{
    const [candidate]=buildGapCandidates({decisionGaps:["缺少同时代文献"]});
    const opened=reconcileResearchGapProjection(undefined,[candidate],meta);
    const noEvidence=reconcileResearchGapProjection(opened.projection,[],{
      ...meta,satisfied:{kinds:ROUTE_SATISFIABLE_GAP_KINDS,evidence:[]},validRefs:[],
    });
    expect(noEvidence.projection.gaps[0].status).toBe("OPEN");
    expect(noEvidence.events).toEqual([]);
    const unsupportedKind=reconcileResearchGapProjection(opened.projection,[],{
      ...meta,
      satisfied:{kinds:["SOURCE_GAP"],evidence:[{kind:"QUALIFIED_L5_REF",ref:"l5:x",layer:"L5"}]},
      validRefs:["l5:x"],
    });
    expect(unsupportedKind.projection.gaps[0].status).toBe("OPEN");
  });

  it("已关闭缺口条件复发时重开并记录 reopened",()=>{
    const [candidate]=buildGapCandidates({missingRequirements:["U0_CONFIRMATION_RECEIPT_FAILED"],affectedRefs:["task:t1"]});
    const opened=reconcileResearchGapProjection(undefined,[candidate],meta);
    const evidence:ResearchGapEvidenceRef[]=[{kind:"QUALIFIED_L5_REF",ref:"l5:rev-1",layer:"L5"}];
    const closed=reconcileResearchGapProjection(opened.projection,[],{
      at:"2026-12-23T03:00:00.000Z",actor:"research_d04",
      satisfied:{kinds:ROUTE_SATISFIABLE_GAP_KINDS,evidence},validRefs:["l5:rev-1"],
    });
    // 该类别属于 PREREQUISITE_HOLD：不在可满足类别内，因此保持 OPEN。
    expect(closed.projection.gaps[0].status).toBe("OPEN");

    const [routeGap]=buildGapCandidates({knowledgeRoute:{disposition:"HOLD",next_action:"RETRY_AUTHORIZED_READ"}});
    const openedRoute=reconcileResearchGapProjection(undefined,[routeGap],meta);
    const closedRoute=reconcileResearchGapProjection(openedRoute.projection,[],{
      at:"2026-12-23T03:00:00.000Z",actor:"research_d04",
      satisfied:{kinds:ROUTE_SATISFIABLE_GAP_KINDS,evidence},validRefs:["l5:rev-1"],
    });
    expect(closedRoute.projection.gaps[0].status).toBe("RESOLVED");
    const reopened=reconcileResearchGapProjection(closedRoute.projection,[routeGap],{
      at:"2026-12-23T04:00:00.000Z",actor:"research_d04",
    });
    expect(reopened.projection.gaps[0]).toMatchObject({
      gap_id:routeGap.gap_id,status:"OPEN",reopened_at:"2026-12-23T04:00:00.000Z",close_evidence:[],
    });
    expect(reopened.events).toEqual([
      expect.objectContaining({gap_id:routeGap.gap_id,event:"reopened",basis:"MISSING_CONDITION_RECURRED"}),
    ]);
    expect(reopened.projection.history.map((entry)=>entry.event)).toEqual(["opened","closed","reopened"]);
  });

  it("已关闭缺口的闭合引用不再有效时重开并保留原证据供审计",()=>{
    const [routeGap]=buildGapCandidates({knowledgeRoute:{disposition:"HOLD",next_action:"RETRY_AUTHORIZED_READ"}});
    const opened=reconcileResearchGapProjection(undefined,[routeGap],meta);
    const evidence:ResearchGapEvidenceRef[]=[{kind:"QUALIFIED_L5_REF",ref:"l5:rev-old",layer:"L5"}];
    const closed=reconcileResearchGapProjection(opened.projection,[],{
      ...meta,satisfied:{kinds:ROUTE_SATISFIABLE_GAP_KINDS,evidence},validRefs:["l5:rev-old"],
    });
    const reopened=reconcileResearchGapProjection(closed.projection,[],{
      at:"2026-12-23T05:00:00.000Z",actor:"research_d04",
      satisfied:{kinds:ROUTE_SATISFIABLE_GAP_KINDS,evidence:[{kind:"QUALIFIED_L5_REF",ref:"l5:rev-new",layer:"L5"}]},
      validRefs:["l5:rev-new"],
    });
    expect(reopened.projection.gaps[0].status).toBe("OPEN");
    expect(reopened.projection.gaps[0].close_evidence).toEqual([]);
    expect(reopened.events).toEqual([
      expect.objectContaining({
        gap_id:routeGap.gap_id,event:"reopened",basis:"CLOSING_REFERENCE_NO_LONGER_CURRENT",
        evidence:[{kind:"QUALIFIED_L5_REF",ref:"l5:rev-old",layer:"L5"}],
      }),
    ]);
  });

  it("闭合引用仍有效且条件不复发时保持已关闭，不产生事件",()=>{
    const [routeGap]=buildGapCandidates({knowledgeRoute:{disposition:"HOLD",next_action:"RETRY_AUTHORIZED_READ"}});
    const opened=reconcileResearchGapProjection(undefined,[routeGap],meta);
    const evidence:ResearchGapEvidenceRef[]=[{kind:"QUALIFIED_L5_REF",ref:"l5:rev-1",layer:"L5"}];
    const closed=reconcileResearchGapProjection(opened.projection,[],{
      ...meta,satisfied:{kinds:ROUTE_SATISFIABLE_GAP_KINDS,evidence},validRefs:["l5:rev-1"],
    });
    const stable=reconcileResearchGapProjection(closed.projection,[],{
      ...meta,satisfied:{kinds:ROUTE_SATISFIABLE_GAP_KINDS,evidence},validRefs:["l5:rev-1"],
    });
    expect(stable.events).toEqual([]);
    expect(stable.projection.gaps[0].status).toBe("RESOLVED");
    expect(stable.projection.gaps[0].close_evidence).toEqual(evidence);
  });

  it("持久化的缺口投影可回读；非法结构返回 undefined",()=>{
    const [candidate]=buildGapCandidates({missingRequirements:["REAL_PROVIDER_UNAVAILABLE"]});
    const {projection}=reconcileResearchGapProjection(undefined,[candidate],meta);
    expect(readResearchGapProjection(JSON.parse(JSON.stringify(projection)))).toEqual(projection);
    expect(readResearchGapProjection(undefined)).toBeUndefined();
    expect(readResearchGapProjection([])).toBeUndefined();
    expect(readResearchGapProjection({schema:"other",gaps:[]})).toBeUndefined();
    expect(readResearchGapProjection({schema:"mohen.studio-research-gaps.v1",gaps:[]})).toEqual({
      schema:"mohen.studio-research-gaps.v1",gaps:[],history:[],
    });
  });

  it("U1 接受/删除文本不会关闭缺口：只有满足集合与证据同时成立才关闭",()=>{
    const opened:ResearchGapProjection={
      schema:"mohen.studio-research-gaps.v1",
      gaps:[{
        gap_id:gapIdFor("DECISION_GAP","缺少寺院与桥梁的关联证据"),
        kind:"DECISION_GAP",statement:"缺少寺院与桥梁的关联证据",
        missing_condition:"缺少寺院与桥梁的关联证据",blocking:false,responsibility:"research",
        next_action:"ADDRESS_WITH_QUALIFIED_EVIDENCE",affected_refs:[],status:"OPEN",close_evidence:[],
      }],
      history:[],
    };
    // decision.gaps 不再出现该条（如 U1 接受）：候选为空，但没有合格证据或类别不匹配。
    const afterAccept=reconcileResearchGapProjection(opened,[],{
      ...meta,satisfied:{kinds:ROUTE_SATISFIABLE_GAP_KINDS,evidence:[{kind:"QUALIFIED_L5_REF",ref:"l5:1",layer:"L5"}]},
      validRefs:["l5:1"],
    });
    expect(afterAccept.projection.gaps[0].status).toBe("OPEN");
    expect(afterAccept.events).toEqual([]);
  });
});
