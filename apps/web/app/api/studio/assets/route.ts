import { NextResponse } from 'next/server';
import { getSession } from '../../../../lib/session';
import { signDatabaseSessionToken } from '../../../../lib/auth';
import { studioAssetStore, studioObjectBody, studioAssetFailure } from '../../../../lib/studio-assets';
import {
  recordSupplementOnOriginTask, verifyOriginTaskForSupplement, type VerifiedOriginTask,
} from '../../../../lib/studio-supplement';

export const runtime='nodejs';
export const dynamic='force-dynamic';
// Private draft/revision responses must never survive rights changes in a cache.
function privateJson(payload: unknown, status = 200) {
  return NextResponse.json(payload, {status,headers:{'cache-control':'no-store'}});
}
function privateFailure(error: unknown) {
  const response = studioAssetFailure(error);
  response.headers.set('cache-control','no-store');
  return response;
}

// Private drafts only; owner_user_id is checked by the DB's project/revision RLS.
export async function GET(request: Request) {
  const session=await getSession();
  if (!session) return privateJson({ok:false,reason:'login_required'},401);
  const query=new URL(request.url).searchParams;
  try {
    const store=studioAssetStore(),token=signDatabaseSessionToken(session);
    // Private F05/Studio inspection only. All reads are joined through exact
    // project+asset and the caller's transaction-scoped owner RLS.
    if (query.get('history')==='1') {
      const projectId=query.get('project_id'),assetId=query.get('asset_id');
      if (!projectId || !assetId)
        return privateJson({ok:false,reason:'project_and_asset_required'},400);
      const revisions=await store.listAssetRevisions(projectId,assetId,token);
      return privateJson({ok:true,revisions});
    }
    if (query.get('references')==='1') {
      const projectId=query.get('project_id'),revisionId=query.get('revision_id');
      if (!projectId || !revisionId)
        return privateJson({ok:false,reason:'project_and_revision_required'},400);
      const report=await store.assetReferenceReport(projectId,revisionId,token);
      if (!report) return privateJson({ok:false,reason:'asset_not_found'},404);
      return privateJson({ok:true,references:report});
    }
    if (query.get('use_events')==='1') {
      const projectId=query.get('project_id'),revisionId=query.get('revision_id');
      if (!projectId || !revisionId)
        return privateJson({ok:false,reason:'project_and_revision_required'},400);
      const events=await store.listRevisionUseEvents(projectId,revisionId,token);
      return privateJson({ok:true,events});
    }
    if (query.has('revision_id')) {
      if (!query.get('asset_id')) return privateJson({ok:false,reason:'asset_id_required'},400);
      const asset=await store.getRevision(query.get('revision_id')!,token);
      if (!asset || asset.asset_id!==query.get('asset_id')) return privateJson({ok:false,reason:'asset_not_found'},404);
      return privateJson({ok:true,asset});
    }
    if (!query.get('project_id')) return privateJson({ok:false,reason:'project_id_required'},400);
    if(query.get('browse')==='1'){
      const limit=Number(query.get('limit')??20),q=query.get('q')??'',kind=query.get('kind')??'',cursor=query.get('cursor');
      if(!Number.isInteger(limit)||limit<1||limit>100||q.length>200||(kind&&!['research_brief','source_anchor','reading_note','evidence_note','spacetime_candidate','relation_hypothesis','humanistic_insight','research_collection','director_plan','media_selection','work_revision','citation_snapshot','consented_feedback'].includes(kind)))return privateJson({ok:false,reason:'invalid_browse_options'},400);
      const rows=await store.listAssets(query.get('project_id')!,token,{browse:true,q,kind,cursor,limit});
      const assets=rows.slice(0,limit);
      return privateJson({ok:true,assets,next_cursor:rows.length>limit?assets[assets.length-1].revision_id:null});
    }
    return privateJson({ok:true,assets:await store.listAssets(query.get('project_id')!,token)});
  } catch(error) { return privateFailure(error); }
}
export async function POST(request: Request) {
  const session=await getSession();
  if (!session) return privateJson({ok:false,reason:'login_required'},401);
  const body=await studioObjectBody(request);
  if (body instanceof NextResponse) {
    body.headers.set('cache-control','no-store');
    return body;
  }
  try {
    if (body.origin_kind!==undefined && body.origin_kind!=='human') throw new Error('STUDIO_ORIGIN_BINDING_REQUIRED');
    // REV-G1-07-01 / STD-R15：补证来源任务由服务端逐请求核验（Task→Project→Owner→ACTIVE
    // 且快照不得自相矛盾），落库快照一律用服务端真值；保存后回写同一任务并重评证据快照。
    const rawOriginTaskId=body.origin_task_id??null;
    let originTaskId=rawOriginTaskId as string|null;
    let originTaskSnapshot=(body.origin_task_snapshot??{}) as Record<string,unknown>;
    let verifiedOrigin:VerifiedOriginTask|null=null;
    if (rawOriginTaskId!==null&&rawOriginTaskId!==undefined) {
      const verified=await verifyOriginTaskForSupplement({
        originTaskId:rawOriginTaskId,projectId:body.project_id,actorUserId:session.uid,
        clientSnapshot:body.origin_task_snapshot,
      });
      if (!verified.ok) return privateJson({ok:false,reason:verified.reason},409);
      verifiedOrigin=verified.task;
      originTaskId=verified.task.task_id;
      originTaskSnapshot=verified.task.snapshot;
    }
    const sessionToken=signDatabaseSessionToken(session);
    const asset=await studioAssetStore().saveRevision({projectId:body.project_id as string,assetId:body.asset_id as string,
      kind:body.asset_kind as string,expectedRevisionId:body.expected_revision_id as string|null,
      idempotencyKey:body.idempotency_key as string,payload:body.payload,sourceRefs:body.source_refs as unknown[]|undefined,
      dependencyRefs:body.dependency_refs as unknown[]|undefined,originTaskId,originTaskSnapshot},sessionToken);
    let supplement:unknown=null;
    if (verifiedOrigin&&asset&&typeof asset.asset_id==='string'&&typeof asset.revision_id==='string') {
      const sourceRefs=Array.isArray(body.source_refs)?body.source_refs as Array<{type?:unknown;id?:unknown}>:[];
      const originalIds=sourceRefs.filter(ref=>ref?.type==='private_original'&&typeof ref.id==='string')
        .map(ref=>ref.id as string);
      const recorded=await recordSupplementOnOriginTask({
        taskId:verifiedOrigin.task_id,projectId:verifiedOrigin.project_id,actorUserId:session.uid,
        asset:{asset_id:asset.asset_id,revision_id:asset.revision_id,
          revision_no:typeof asset.revision_no==='number'?asset.revision_no:null,
          content_hash:typeof asset.content_hash==='string'?asset.content_hash:null},
        assetKind:String(body.asset_kind??''),originalIds,sessionToken,
      });
      supplement=recorded.ok
        ?{recorded:true,replayed:recorded.replayed,supplement_id:recorded.supplement.supplement_id,evidence_snapshot:recorded.evidence_snapshot}
        :{recorded:false,reason:recorded.reason};
    }
    return privateJson({ok:true,asset,...(verifiedOrigin?{supplement}:{})});
  } catch(error) { return privateFailure(error); }
}
