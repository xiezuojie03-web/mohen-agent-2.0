import {beforeEach,expect,it,vi} from "vitest";
const db=vi.hoisted(()=>({queryRows:vi.fn(),queryValue:vi.fn(),run:vi.fn()}));
const guard=vi.hoisted(()=>({guardRoute:vi.fn()}));
const auth=vi.hoisted(()=>({getSession:vi.fn(),verifyStudioWorkActor:vi.fn()}));
vi.mock("../../packages/data-access/src/index.mjs",()=>db);
vi.mock("../../apps/web/lib/guard",()=>guard);
vi.mock("../../apps/web/lib/session",()=>({getSession:auth.getSession}));
vi.mock("../../apps/web/lib/studio-object-authorization",()=>({verifyStudioWorkActor:auth.verifyStudioWorkActor}));
import {forkWorkRevision} from "../../apps/web/lib/publication";
import {POST as restore} from "../../apps/web/app/api/studio/works/[id]/restore/route";
import {POST as fork} from "../../apps/web/app/api/studio/works/[id]/fork/route";

const wid="11111111-1111-4111-8111-111111111111";
const src="22222222-2222-4222-8222-222222222222";
const op="33333333-3333-4333-8333-333333333333";
const source={revision_id:src,revision_no:2,title:"历史",description:"来源",content:{beats:[{title:"原件",provenanceRefs:["s@v1"]}],content_hash:"previous"}};
const context={params:Promise.resolve({id:wid})};
beforeEach(()=>{vi.resetAllMocks();guard.guardRoute.mockResolvedValue(null);
 auth.getSession.mockResolvedValue({uid:"owner"});
 auth.verifyStudioWorkActor.mockResolvedValue({ok:true,workId:wid,ownerUserId:"owner",projectId:"11111111-1111-4111-8111-111111111112"});
 db.queryValue.mockResolvedValue("4");});
it("a historical restore binds the exact source revision and uses one database CAS",async()=>{
 db.queryRows.mockResolvedValueOnce([source]).mockResolvedValueOnce([{revision_no:3}])
 .mockResolvedValueOnce([]).mockResolvedValueOnce([{revision_id:op}]);
 const out=await forkWorkRevision(wid,{sourceRevisionId:src,expectedRevisionNo:3,operationId:op});
 expect(out).toEqual({ok:true,revisionId:op,revisionNo:4});
 const insert=db.queryRows.mock.calls.find(([sql])=>String(sql).includes("insert into publication.work_revisions"));
 expect(insert).toBeDefined();
 expect(String(insert![0])).toContain("coalesce(max(revision_no),0)");
 expect(String(insert![0])).toContain("on conflict do nothing");
 const saved=JSON.parse(insert![1].content);
 expect(saved.fork_source).toEqual({work_id:wid,revision_id:src,revision_no:2});
 expect(saved.beats).toEqual(source.content.beats);
 expect(saved.content_hash).not.toBe("previous");
 expect(db.run).not.toHaveBeenCalled();
});
it("never claims success when the insert races another edit",async()=>{
 db.queryRows.mockResolvedValueOnce([source]).mockResolvedValueOnce([{revision_no:2}]).mockResolvedValueOnce([]);
 await expect(forkWorkRevision(wid)).resolves.toEqual({ok:false,reason:"version_conflict",revisionNo:4});
});
it("the same operation id can acknowledge a verified previous fork without duplicating it",async()=>{
 let saved:Record<string,unknown>|null=null;
 db.queryRows.mockImplementation(async(sql:string,args:any)=>{
  if(sql.includes("insert into publication.work_revisions")){saved=JSON.parse(args.content);return [{revision_id:op}];}
  if(sql.includes("order by revision_no desc")&&sql.includes("content"))return [source];
  if(sql.includes("order by revision_no desc"))return [{revision_no:2}];
  if(sql.includes("revision_id=:'rid'"))return saved?[{revision_id:op,revision_no:3,content:saved}]:[];
  throw Error("UNEXPECTED_SQL:"+sql);
 });
 await expect(forkWorkRevision(wid,{operationId:op})).resolves.toMatchObject({ok:true,revisionNo:3});
 await expect(forkWorkRevision(wid,{operationId:op})).resolves.toMatchObject({ok:true,revisionId:op,revisionNo:3});
 expect(db.queryRows.mock.calls.filter(([sql])=>String(sql).includes("insert into publication.work_revisions"))).toHaveLength(1);
});
it("rejects malformed historical source, stale expected version and corrupt JSON without inserts",async()=>{
 expect(await forkWorkRevision(wid,{sourceRevisionId:"not-a-uuid"})).toMatchObject({ok:false,reason:"invalid_source"});
 db.queryRows.mockResolvedValueOnce([source]).mockResolvedValueOnce([{revision_no:3}]);
 expect(await forkWorkRevision(wid,{sourceRevisionId:src,expectedRevisionNo:2})).toMatchObject({ok:false,reason:"version_conflict"});
 db.queryRows.mockReset().mockResolvedValueOnce([{...source,content:"{broken"}]);
 expect(await forkWorkRevision(wid)).toMatchObject({ok:false,reason:"source_unavailable"});
 expect(db.queryRows.mock.calls.some(([sql])=>String(sql).includes("insert into publication.work_revisions"))).toBe(false);
});
it("restore binds exact source, requires strict CAS and operation key, and reports the saved revision",async()=>{
 db.queryRows.mockResolvedValueOnce([source]).mockResolvedValueOnce([{revision_no:3}])
  .mockResolvedValueOnce([]).mockResolvedValueOnce([{revision_id:op}]);
 const request=new Request("http://localhost/restore",{method:"POST",body:JSON.stringify({source_revision_id:src,expected_revision_no:3,operation_id:op})});
 const response=await restore(request,context);
 expect(response.status).toBe(200);
 expect(response.headers.get("cache-control")).toBe("no-store");
 expect(await response.json()).toMatchObject({ok:true,revision_id:op,revision_no:4,source_revision_id:src});
 expect(auth.verifyStudioWorkActor).toHaveBeenCalledWith(wid,"owner",src);
 const firstSql=String(db.queryRows.mock.calls[0][0]);
 expect(firstSql).toContain("revision_id=:'src'");
});
it("restore/fork reject missing expected version or operation key without reading or writing revisions",async()=>{
 const cases: Array<[Record<string, unknown>, string]> = [
  [{source_revision_id:src},"expected_revision_no_required"],
  [{expected_revision_no:3},"operation_id_required"],
  [{expected_revision_no:-1,operation_id:op},"invalid_expected_revision_no"],
  [{expected_revision_no:3,operation_id:"not-a-uuid"},"invalid_operation_id"],
  [{source_revision_id:"not-a-uuid",expected_revision_no:3,operation_id:op},"invalid_source_revision_id"],
 ];
 for(const [body,reason] of cases){
  const response=await restore(new Request("http://localhost/restore",{method:"POST",body:JSON.stringify(body)}),context);
  expect(response.status).toBe(400);
  expect((await response.json()).reason).toBe(reason);
 }
 const forkResp=await fork(new Request("http://localhost/fork",{method:"POST",body:JSON.stringify({source_revision_id:src})}),context);
 expect(forkResp.status).toBe(400);
 expect((await forkResp.json()).reason).toBe("expected_revision_no_required");
 expect(db.queryRows).not.toHaveBeenCalled();
});
it("restore/fork refuse actors that fail the object binding before touching revisions",async()=>{
 auth.verifyStudioWorkActor.mockResolvedValueOnce({ok:false,reason:"forbidden"});
 const denied=await restore(new Request("http://localhost/restore",{method:"POST",body:JSON.stringify({expected_revision_no:3,operation_id:op})}),context);
 expect(denied.status).toBe(403);
 expect((await denied.json()).reason).toBe("forbidden");
 auth.verifyStudioWorkActor.mockResolvedValueOnce({ok:false,reason:"revision_not_bound"});
 const wrongSource=await fork(new Request("http://localhost/fork",{method:"POST",body:JSON.stringify({source_revision_id:src,expected_revision_no:3,operation_id:op})}),context);
 expect(wrongSource.status).toBe(409);
 expect(db.queryRows).not.toHaveBeenCalled();
});
it("fork/restore reject unauthenticated actors before fetching private revisions",async()=>{
 guard.guardRoute.mockResolvedValue(new Response(null,{status:403}));
 const resp=await fork(new Request("http://localhost/fork",{method:"POST"}),context);
 expect(resp.status).toBe(403);
 expect(db.queryRows).not.toHaveBeenCalled();
});
