import {beforeEach,describe,expect,it,vi} from "vitest";

const {queryRows,queryValue,run,writeReceipt}=vi.hoisted(()=>({
  queryRows:vi.fn(),queryValue:vi.fn(),run:vi.fn(),writeReceipt:vi.fn(),
}));
vi.mock("@mohen/data-access",()=>({queryRows,queryValue,run}));
vi.mock("../../apps/web/lib/mohen-agent/research",()=>({
  runResearch:vi.fn(),resolveTopic:(topic:unknown)=>topic==="jinze"?"jinze":"generic",
}));
vi.mock("../../apps/web/lib/studio-production",()=>({triggerProduction:vi.fn(),getProductionBlocker:()=>null}));
vi.mock("../../apps/web/lib/studio-assets",()=>({studioAssetStore:()=>({saveRevision:vi.fn()})}));
vi.mock("../../apps/web/lib/studio/tool-ledger",()=>({
  writeReceipt,
  createBudget:vi.fn(),
  useTool:vi.fn(),
  getTool:vi.fn(),
  BudgetHoldError:class BudgetHoldError extends Error{},
  ToolExecutionUncertainError:class ToolExecutionUncertainError extends Error{},
  ToolReceiptPersistenceError:class ToolReceiptPersistenceError extends Error{},
}));
import {reconcileUnclaimedProduction} from "../../apps/web/lib/studio-research";

const taskId="123e4567-e89b-42d3-a456-426614174001";
const runId="123e4567-e89b-42d3-a456-426614174009";

// 三种真实终结原因：零成本门未签发（本次要放行）、零成本执行器进程失败、非放行类原因。
function saved(cost:number,extra:Record<string,unknown>={}){
  return {
    productionReservation:{
      cost,status:"reserved",tool_id:"production-d00-intake",
      invocation_id:"123e4567-e89b-42d3-a456-426614174010",
      requires_receipt_reconciliation:true,
    },
    production_run_id:runId,reserved:0,budgetSpent:4,ceiling:16,
    studio:{project_id:"123e4567-e89b-42d3-a456-426614174003"},
    ...extra,
  };
}

function backend({reason_code,hasCandidate,settled}:{reason_code:string;hasCandidate:boolean;settled:boolean}){
  queryRows.mockImplementation(async(sql:string)=>{
    if(sql.includes("from control.production_runs"))return [{status:"HOLD",reason_code}];
    if(sql.includes("from control.gate_candidates"))return hasCandidate?[{1:1}]:[];
    if(sql.includes("from public.study_asset_receipts"))return settled?[{1:1}]:[];
    if(sql.includes("update public.research_tasks"))return [{task_id:taskId}];
    throw Error("UNEXPECTED_SQL "+sql.slice(0,80));
  });
}

beforeEach(()=>{
  queryRows.mockReset();queryValue.mockReset();run.mockReset();writeReceipt.mockReset();
  writeReceipt.mockResolvedValue(undefined);
});

describe("零成本 D00 接收的预留对账",()=>{
  it("零成本且独立门未签发时按真实回执释放，并留下对账回执",async()=>{
    // 该 run 确实产出了候选，但 intake 成本为 0、回执从未 settled，重试必须换新 run。
    backend({reason_code:"INDEPENDENT_GATE_NOT_VERIFIED",hasCandidate:true,settled:false});
    const result=await reconcileUnclaimedProduction(taskId,saved(0));
    expect(result.ok).toBe(true);
    if(!result.ok)return;
    const checkpoint=result.checkpoint as Record<string,unknown>;
    expect(checkpoint.productionReservation).toBeUndefined();
    expect(checkpoint.reserved).toBe(0);
    expect(writeReceipt).toHaveBeenCalledTimes(1);
    const receipt=writeReceipt.mock.calls[0][0] as {status:string;cost:number;payload:Record<string,unknown>};
    expect(receipt.status).toBe("hold");
    expect(receipt.cost).toBe(0);
    expect(receipt.payload.reconciliation).toBe("unclaimed_dispatch_released");
  });

  it("同一原因但成本为正时仍拒绝对账",async()=>{
    backend({reason_code:"INDEPENDENT_GATE_NOT_VERIFIED",hasCandidate:true,settled:false});
    const result=await reconcileUnclaimedProduction(taskId,saved(5));
    expect(result).toEqual({ok:false,reason:"production_reservation_reconciliation_required"});
    expect(writeReceipt).not.toHaveBeenCalled();
  });

  it("零成本但终结原因不在放行集合内时仍拒绝对账",async()=>{
    backend({reason_code:"PRIVATE_NEXT_STAGE_REQUEST_NOT_READY",hasCandidate:true,settled:false});
    const result=await reconcileUnclaimedProduction(taskId,saved(0));
    expect(result).toEqual({ok:false,reason:"production_reservation_reconciliation_required"});
    expect(writeReceipt).not.toHaveBeenCalled();
  });

  it("回执已 settled 时即使零成本也不释放",async()=>{
    backend({reason_code:"INDEPENDENT_GATE_NOT_VERIFIED",hasCandidate:true,settled:true});
    const result=await reconcileUnclaimedProduction(taskId,saved(0));
    expect(result).toEqual({ok:false,reason:"production_reservation_reconciliation_required"});
  });
});

describe("登记任何运行之前被拒的预留对账",()=>{
  function backendBeforeRun({refused,settled,reason="production_d00_approval_binding_required",claim=true}:{
    refused:boolean;settled:boolean;reason?:string;claim?:boolean;
  }){
    queryRows.mockImplementation(async(sql:string,params:Record<string,string>)=>{
      if(sql.includes("from public.study_asset_receipts")){
        if(sql.includes("status = 'settled'"))return settled?[{1:1}]:[];
        if(sql.includes("status = 'hold'")){
          const allowed=(params.reasons??"").split(",");
          return refused&&allowed.includes(reason)?[{1:1}]:[];
        }
        return [];
      }
      if(sql.includes("update public.research_tasks"))return claim?[{task_id:taskId}]:[];
      throw Error("UNEXPECTED_SQL "+sql.slice(0,80));
    });
  }

  it("无 run 绑定但存在明确登记前拒绝的 hold 回执时释放，并标记 rejected_before_run_registration",async()=>{
    backendBeforeRun({refused:true,settled:false});
    const result=await reconcileUnclaimedProduction(taskId,saved(0,{production_run_id:undefined}));
    expect(result.ok).toBe(true);
    if(!result.ok)return;
    const checkpoint=result.checkpoint as Record<string,unknown>;
    expect(checkpoint.productionReservation).toBeUndefined();
    expect(checkpoint.reserved).toBe(0);
    const receipt=writeReceipt.mock.calls[0][0] as {status:string;payload:Record<string,unknown>};
    expect(receipt.status).toBe("hold");
    expect(receipt.payload.run_id).toBeNull();
    expect(receipt.payload.reconciliation).toBe("rejected_before_run_registration");
  });

  it("有费用的明确登记前拒绝同样只释放一次并保持余额与审计一致",async()=>{
    backendBeforeRun({refused:true,settled:false});
    const payload=saved(5,{production_run_id:undefined,reserved:5,budgetSpent:3});
    const result=await reconcileUnclaimedProduction(taskId,payload);
    expect(result.ok).toBe(true);
    if(!result.ok)return;
    const checkpoint=result.checkpoint as Record<string,unknown>;
    expect(checkpoint.reserved).toBe(0);
    expect(checkpoint.budgetSpent).toBe(3);
    const receipt=writeReceipt.mock.calls[0][0] as {cost:number;status:string;payload:Record<string,unknown>};
    expect(receipt.cost).toBe(5);
    expect(receipt.payload.released).toBe(5);
  });

  it("无 run 绑定但只有结果未知/请求超时/登记不确定的 hold 回执时不得释放",async()=>{
    for(const reason of [
      "production_start_uncertain",
      "production_cloud_dispatch_uncertain",
      "production_run_register_failed",
      "production_spawn_failed",
      "production_cloud_executor_timeout",
    ]){
      queryRows.mockReset();writeReceipt.mockReset();writeReceipt.mockResolvedValue(undefined);
      backendBeforeRun({refused:true,settled:false,reason});
      const result=await reconcileUnclaimedProduction(taskId,saved(0,{production_run_id:undefined}));
      expect(result).toEqual({ok:false,reason:"production_reservation_reconciliation_required"});
      expect(writeReceipt).not.toHaveBeenCalled();
    }
  });

  it("并发对账只有一个赢家能释放并写回执",async()=>{
    backendBeforeRun({refused:true,settled:false});
    queryRows.mockImplementation(async(sql:string,params:Record<string,string>)=>{
      if(sql.includes("from public.study_asset_receipts")){
        if(sql.includes("status = 'settled'"))return [];
        if(sql.includes("status = 'hold'")){
          return (params.reasons??"").split(",").includes("production_d00_approval_binding_required")?[{1:1}]:[];
        }
        return [];
      }
      if(sql.includes("update public.research_tasks"))return []; // 另一对账已先 CAS 成功
      throw Error("UNEXPECTED_SQL "+sql.slice(0,80));
    });
    const result=await reconcileUnclaimedProduction(taskId,saved(0,{production_run_id:undefined}));
    expect(result).toEqual({ok:false,reason:"production_reservation_conflict"});
    expect(writeReceipt).not.toHaveBeenCalled();
  });

  it("无 run 绑定且没有拒绝回执时仍拒绝释放",async()=>{
    backendBeforeRun({refused:false,settled:false});
    const result=await reconcileUnclaimedProduction(taskId,saved(0,{production_run_id:undefined}));
    expect(result).toEqual({ok:false,reason:"production_reservation_reconciliation_required"});
    expect(writeReceipt).not.toHaveBeenCalled();
  });

  it("无 run 绑定但同 invocation 已 settled 时拒绝释放",async()=>{
    backendBeforeRun({refused:true,settled:true});
    const result=await reconcileUnclaimedProduction(taskId,saved(0,{production_run_id:undefined}));
    expect(result).toEqual({ok:false,reason:"production_reservation_reconciliation_required"});
    expect(writeReceipt).not.toHaveBeenCalled();
  });
});

describe("预算不变量（05）：对账标识、同工具阶段与只释放一次",()=>{
  function backendMatched({tool="production-d00-intake",claim=true}:{tool?:string;claim?:boolean}={}){
    const seen:string[]=[];
    queryRows.mockImplementation(async(sql:string,params:Record<string,string>)=>{
      seen.push(sql);
      if(sql.includes("from public.study_asset_receipts")){
        if(sql.includes("status = 'settled'"))return [];
        if(sql.includes("status = 'hold'")){
          const matched=params.tool===tool&&
            sql.includes("kind = 'tool'")&&sql.includes("stage = 'D00'")&&sql.includes("tool_id = :'tool'");
          return matched?[{1:1}]:[];
        }
        return [];
      }
      if(sql.includes("update public.research_tasks"))return claim?[{task_id:taskId}]:[];
      throw Error("UNEXPECTED_SQL "+sql.slice(0,80));
    });
    return seen;
  }

  it("派发拒绝后的对账按同任务/调用/工具/D00阶段/hold终态核对回执",async()=>{
    const seen=backendMatched();
    const result=await reconcileUnclaimedProduction(taskId,saved(0,{production_run_id:undefined}));
    expect(result.ok).toBe(true);
    const holdQuery=seen.find(sql=>sql.includes("status = 'hold'"))??"";
    expect(holdQuery).toContain("task_id = :'id'::uuid");
    expect(holdQuery).toContain("payload->>'invocation_id' = :'inv'");
    expect(holdQuery).toContain("kind = 'tool'");
    expect(holdQuery).toContain("stage = 'D00'");
    expect(holdQuery).toContain("tool_id = :'tool'");
    expect(holdQuery).toContain("status = 'hold'");
  });

  it("同一调用但记录属于另一工具时不释放",async()=>{
    backendMatched({tool:"production-run"});
    const result=await reconcileUnclaimedProduction(taskId,saved(0,{production_run_id:undefined}));
    expect(result).toEqual({ok:false,reason:"production_reservation_reconciliation_required"});
    expect(writeReceipt).not.toHaveBeenCalled();
  });

  it("畸形调用标识保持预留并查证",async()=>{
    const payload=saved(0,{production_run_id:undefined});
    (payload.productionReservation as Record<string,unknown>).invocation_id="not-a-uuid";
    const result=await reconcileUnclaimedProduction(taskId,payload);
    expect(result).toEqual({ok:false,reason:"production_reservation_reconciliation_required"});
    expect(queryRows).not.toHaveBeenCalled();
    expect(writeReceipt).not.toHaveBeenCalled();
  });

  it("畸形或未登记的工具标识保持预留并查证",async()=>{
    for(const tool of ["", "unknown-tool"]){
      queryRows.mockReset();
      const payload=saved(0,{production_run_id:undefined});
      (payload.productionReservation as Record<string,unknown>).tool_id=tool;
      const result=await reconcileUnclaimedProduction(taskId,payload);
      expect(result).toEqual({ok:false,reason:"production_reservation_reconciliation_required"});
      expect(queryRows).not.toHaveBeenCalled();
      expect(writeReceipt).not.toHaveBeenCalled();
    }
  });

  it("畸形运行标识保持预留并查证，不进入空 run_id 释放分支",async()=>{
    queryRows.mockReset();writeReceipt.mockReset();writeReceipt.mockResolvedValue(undefined);
    backendMatched();
    const result=await reconcileUnclaimedProduction(taskId,saved(0,{production_run_id:"malformed-run-id"}));
    expect(result).toEqual({ok:false,reason:"production_reservation_reconciliation_required"});
    expect(writeReceipt).not.toHaveBeenCalled();
  });

  it("成功释放后的重复对账不会再次释放或重复记审计",async()=>{
    backendMatched();
    const first=await reconcileUnclaimedProduction(taskId,saved(0,{production_run_id:undefined}));
    expect(first.ok).toBe(true);
    if(!first.ok)return;
    const released=first.checkpoint as Record<string,unknown>;
    expect(released.productionReservation).toBeUndefined();
    expect(writeReceipt).toHaveBeenCalledTimes(1);
    queryRows.mockClear();writeReceipt.mockClear();
    const second=await reconcileUnclaimedProduction(taskId,released);
    expect(second).toEqual({ok:false,reason:"production_reservation_reconciliation_required"});
    expect(queryRows).not.toHaveBeenCalled();
    expect(writeReceipt).not.toHaveBeenCalled();
  });
});
