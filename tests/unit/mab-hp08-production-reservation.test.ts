import {beforeEach,describe,expect,it,vi} from "vitest";
const {queryRows,queryValue,run,runResearch,triggerProduction,getProductionBlocker}=vi.hoisted(()=>({
  queryRows:vi.fn(),queryValue:vi.fn(),run:vi.fn(),runResearch:vi.fn(),
  triggerProduction:vi.fn(),getProductionBlocker:vi.fn(),
}));
vi.mock("@mohen/data-access",()=>({queryRows,queryValue,run}));
vi.mock("../../apps/web/lib/mohen-agent/research",()=>({
  runResearch,resolveTopic:()=> "generic",
}));
vi.mock("../../apps/web/lib/studio-production",()=>({
  triggerProduction,getProductionBlocker,
}));
import {requestProduction} from "../../apps/web/lib/studio-research";
const taskId="123e4567-e89b-42d3-a456-426614174001";
const ownerId="123e4567-e89b-42d3-a456-426614174002";
const projectId="123e4567-e89b-42d3-a456-426614174003";
const prior={prompt:"historical materials",budgetSpent:1,reserved:0,ceiling:8,studio:{project_id:projectId}};
function rows(claim=true){
  queryRows.mockImplementation(async(sql:string)=>{
    if(sql.startsWith("select prompt, status, checkpoint"))return [{
      prompt:"historical materials",status:"done",checkpoint:JSON.stringify(prior),
    }];
    if(sql.includes("from studio.projects"))return [{project_id:projectId}];
    if(sql.includes("set checkpoint = :'next'::jsonb"))
      return claim?[{task_id:taskId}]:[];
    throw Error("UNEXPECTED_SQL:"+sql);
  });
}
describe("HP08 paid production preflight and atomic budget reservation",()=>{
  beforeEach(()=>{
    for(const mock of [queryRows,queryValue,run,runResearch,triggerProduction,getProductionBlocker])
      mock.mockReset();
    getProductionBlocker.mockReturnValue(null);
    run.mockResolvedValue(undefined);
    triggerProduction.mockResolvedValue({started:true,runId:"synthetic-run"});
  });

  it("does not reserve or start when signed production input remains inactive",async()=>{
    rows();
    getProductionBlocker.mockReturnValue("production_input_binding_required");
    expect(await requestProduction(taskId,ownerId)).toEqual({
      ok:false,reason:"production_input_binding_required",
    });
    expect(triggerProduction).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
    expect(queryRows).toHaveBeenCalledTimes(2);
  });

  it("atomically claims budget and persists reservation receipt before calling Runner",async()=>{
    const order:string[]=[];
    rows();
    queryRows.mockImplementation(async(sql:string,params:Record<string,string>)=>{
      if(sql.startsWith("select prompt, status, checkpoint"))return [{
        prompt:"historical materials",status:"done",checkpoint:JSON.stringify(prior),
      }];
      if(sql.includes("from studio.projects")){ 
        expect(params.project).toBe(projectId);
        expect(params.owner).toBe(ownerId);
        return [{project_id:projectId}];
      }
      if(sql.includes("set checkpoint = :'next'::jsonb")){
        const cp=JSON.parse(params.next);
        expect(cp.reserved).toBe(5);
        expect(cp.productionReservation.cost).toBe(5);
        expect(cp.productionReservation.invocation_id).toMatch(/^[0-9a-f-]{36}$/);
        expect(JSON.parse(params.previous)).toEqual(prior);
        order.push("CAS");
        return [{task_id:taskId}];
      }
      throw Error("UNEXPECTED_SQL");
    });
    run.mockImplementation(async(_sql:string,params:Record<string,string>)=>{
      order.push("durable-reservation");
      expect(params.status).toBe("reserved");
      expect(params.cost).toBe(5);
    });
    triggerProduction.mockImplementation(async()=>{order.push("RUNNER");return {
      started:true,runId:"synthetic-run",
    };});
    const outcome=await requestProduction(taskId,ownerId);
    expect(outcome).toEqual({ok:true,run_id:"synthetic-run"});
    expect(order).toEqual(["CAS","durable-reservation","RUNNER"]);
    expect(triggerProduction).toHaveBeenCalledWith(taskId,"historical materials",projectId,undefined,undefined,undefined,undefined,{
      requestedBy:ownerId,renewAuthorization:false,
    });
  });

  it("does not invoke production if same checkpoint reservation lost the CAS",async()=>{
    rows(false);
    expect(await requestProduction(taskId,ownerId)).toEqual({
      ok:false,reason:"production_reservation_conflict",
    });
    expect(run).not.toHaveBeenCalled();
    expect(triggerProduction).not.toHaveBeenCalled();
  });

  it("does not spawn Runner when durable reservation receipt is unavailable",async()=>{
    rows();
    run.mockRejectedValueOnce(new Error("DB_RECEIPT_FAILED"));
    expect(await requestProduction(taskId,ownerId)).toEqual({
      ok:false,reason:"production_reservation_receipt_uncertain",
    });
    expect(triggerProduction).not.toHaveBeenCalled();
  });

  it("refuses arbitrary caller-supplied budget without authorization",async()=>{
    rows();
    expect(await requestProduction(taskId,ownerId,[],500)).toEqual({
      ok:false,reason:"additional_budget_requires_authorization",
    });
    expect(queryRows).toHaveBeenCalledTimes(2);
    expect(triggerProduction).not.toHaveBeenCalled();
  });

  it("refuses insufficient authorized task balance without making any reservation",async()=>{
    queryRows.mockImplementation(async(sql:string)=>{
      if(sql.includes("from studio.projects"))return [{project_id:projectId}];
      if(sql.startsWith("select prompt, status, checkpoint"))return [{
        prompt:"historical materials",status:"done",
        checkpoint:JSON.stringify({...prior,budgetSpent:5}),
      }];
      throw Error("UNEXPECTED_SQL:"+sql);
    });
    expect(await requestProduction(taskId,ownerId)).toEqual({ok:false,reason:"budget_hold"});
    expect(run).not.toHaveBeenCalled();
    expect(triggerProduction).not.toHaveBeenCalled();
  });

  it("does not refund an ambiguous launch; leaves HOLD receipt for reconciliation",async()=>{
    rows();
    triggerProduction.mockResolvedValueOnce({
      started:false,runId:"",reason:"production_spawn_failed",
    });
    expect(await requestProduction(taskId,ownerId)).toEqual({
      ok:false,reason:"production_spawn_failed",run_id:"",
    });
    const calls=run.mock.calls;
    expect(calls).toHaveLength(2);
    expect(calls.map(([,params])=>params.status)).toEqual(["reserved","hold"]);
    expect(JSON.parse(calls[1][1].payload).retry_requires_reconciliation).toBe(true);
  });

  it("在登记任何运行之前被拒的派发会释放预留并留下拒绝回执",async()=>{
    const order:string[]=[];
    queryRows.mockImplementation(async(sql:string,params:Record<string,string>)=>{
      if(sql.startsWith("select prompt, status, checkpoint"))return [{
        prompt:"historical materials",status:"done",checkpoint:JSON.stringify(prior),
      }];
      if(sql.includes("from studio.projects"))return [{project_id:projectId}];
      if(sql.includes("set checkpoint = :'released'::jsonb")||params.released){
        const released=JSON.parse(params.released);
        expect(released.productionReservation).toBeUndefined();
        expect(released.reserved).toBe(0);
        order.push("release");
        return [{task_id:taskId}];
      }
      if(sql.includes("set checkpoint = :'next'::jsonb")){
        expect(JSON.parse(params.next).productionReservation).toBeTruthy();
        order.push("reserve");
        return [{task_id:taskId}];
      }
      throw Error("UNEXPECTED_SQL:"+sql);
    });
    run.mockImplementation(async (_sql:string,params:Record<string,string>)=>{
      order.push(`receipt:${params.status}`);
    });
    triggerProduction.mockResolvedValueOnce({
      started:false,runId:"",reason:"production_d00_approval_binding_required",
    });
    expect(await requestProduction(taskId,ownerId)).toEqual({
      ok:false,reason:"production_d00_approval_binding_required",run_id:"",
    });
    expect(order).toEqual(["reserve","receipt:reserved","release","receipt:hold"]);
    const holdPayload=JSON.parse(run.mock.calls[1][1].payload);
    expect(holdPayload.reconciliation).toBe("rejected_before_run_registration");
    expect(holdPayload.retry_requires_reconciliation).toBeUndefined();
  });

  it("reconciles a local-spawn startup failure that produced nothing, then re-reserves",async()=>{
    const runId="123e4567-e89b-42d3-a456-426614174004";
    const invocation="123e4567-e89b-42d3-a456-426614174005";
    const stuck={...prior,reserved:5,production_run_id:runId,
      productionReservation:{invocation_id:invocation,tool_id:"production-run",cost:5,
        status:"reserved",requires_receipt_reconciliation:true}};
    queryRows.mockImplementation(async(sql:string,params:Record<string,string>)=>{
      if(sql.startsWith("select prompt, status, checkpoint"))return [{
        prompt:"historical materials",status:"done",checkpoint:JSON.stringify(stuck),
      }];
      if(sql.includes("from studio.projects"))return [{project_id:projectId}];
      if(sql.includes("from control.production_runs"))
        return [{status:"FAILED",reason_code:"PRODUCTION_PROCESS_EXIT_NONZERO"}];
      if(sql.includes("from control.gate_candidates"))return [];
      if(sql.includes("from public.study_asset_receipts"))return [];
      if(sql.includes("set checkpoint = :'next'::jsonb")){
        const previous=JSON.parse(params.previous);
        if(previous.productionReservation){
          expect(previous.reserved).toBe(5);
          expect(previous.productionReservation.invocation_id).toBe(invocation);
          expect(JSON.parse(params.next).reserved).toBe(0);
          return [{task_id:taskId}];
        }
        const next=JSON.parse(params.next);
        expect(next.reserved).toBe(5);
        return [{task_id:taskId}];
      }
      throw Error("UNEXPECTED_SQL:"+sql);
    });
    run.mockImplementation(async(_sql:string,params:Record<string,string>)=>{
      expect(["hold","reserved"]).toContain(params.status);
    });
    triggerProduction.mockResolvedValue({started:true,runId});
    const outcome=await requestProduction(taskId,ownerId);
    expect(outcome).toEqual({ok:true,run_id:runId});
    const receipts=run.mock.calls.map(([,p])=>p.status);
    expect(receipts).toEqual(["hold","reserved"]);
    expect(triggerProduction).toHaveBeenCalled();
  });

  it("结果未知、超时或运行登记不确定时保留预留，不得凭空 run_id 释放",async()=>{
    for(const reason of ["production_start_uncertain","production_cloud_dispatch_uncertain","production_run_register_failed","production_spawn_failed","production_cloud_executor_timeout"]){
      queryRows.mockReset();run.mockReset();
      queryRows.mockImplementation(async(sql:string)=>{
        if(sql.startsWith("select prompt, status, checkpoint"))return [{
          prompt:"historical materials",status:"done",checkpoint:JSON.stringify(prior),
        }];
        if(sql.includes("from studio.projects"))return [{project_id:projectId}];
        if(sql.includes("set checkpoint = :'next'::jsonb"))return [{task_id:taskId}];
        if(sql.includes("set checkpoint = :'released'::jsonb"))throw Error("MUST_NOT_RELEASE:"+reason);
        throw Error("UNEXPECTED_SQL:"+sql);
      });
      run.mockResolvedValue(undefined);
      triggerProduction.mockResolvedValueOnce({started:false,runId:"",reason});
      const outcome=await requestProduction(taskId,ownerId);
      expect(outcome.ok).toBe(false);
      expect(outcome.reason).toBe(reason);
      const hold=run.mock.calls.find(c=>c[1]?.status==="hold");
      expect(hold).toBeTruthy();
      const payload=JSON.parse(hold![1].payload);
      expect(payload.retry_requires_reconciliation).toBe(true);
      expect(payload.reconciliation).toBeUndefined();
    }
  });

  it("denies a foreign or archived project before budget reservation and Runner",async()=>{
    queryRows.mockImplementation(async(sql:string)=>{
      if(sql.startsWith("select prompt, status, checkpoint"))return [{
        prompt:"historical materials",status:"done",checkpoint:JSON.stringify(prior),
      }];
      if(sql.includes("from studio.projects"))return [];
      throw Error("UNEXPECTED_SQL");
    });
    expect(await requestProduction(taskId,ownerId)).toEqual({ok:false,reason:"production_project_forbidden"});
    expect(getProductionBlocker).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
    expect(triggerProduction).not.toHaveBeenCalled();
  });
  it("refuses an unbound legacy research task without spending or spawning",async()=>{
    queryRows.mockResolvedValueOnce([{
      prompt:"historical materials",status:"done",checkpoint:JSON.stringify({budgetSpent:1,reserved:0,ceiling:8}),
    }]);
    expect(await requestProduction(taskId,ownerId)).toEqual({ok:false,reason:"production_project_binding_required"});
    expect(queryRows).toHaveBeenCalledTimes(1);
    expect(run).not.toHaveBeenCalled();
    expect(triggerProduction).not.toHaveBeenCalled();
  });
  it("refuses missing Creator identity before reading private tasks",async()=>{
    expect(await requestProduction(taskId,"not-a-user-id")).toEqual({ok:false,reason:"forbidden"});
    expect(queryRows).not.toHaveBeenCalled();
    expect(triggerProduction).not.toHaveBeenCalled();
  });
});
