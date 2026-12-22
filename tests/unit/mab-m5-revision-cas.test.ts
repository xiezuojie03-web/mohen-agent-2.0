import {beforeEach,expect,it,vi} from 'vitest';
const db=vi.hoisted(()=>({queryRows:vi.fn(),queryValue:vi.fn(),run:vi.fn()}));
vi.mock('../../packages/data-access/src/index.mjs',()=>db);
import {reviseBeat,reorderBeats} from '../../apps/web/lib/studio-director';
const work='22222222-2222-4222-8222-222222222222';
const actor='33333333-3333-4333-8333-333333333333';
const project='44444444-4444-4444-8444-444444444444';
const binding={owner_user_id:actor,project_id:project,project_active:true};
const latest={rid:'11111111-1111-4111-8111-111111111111',revision_no:1,title:'private',description:'',content:{beats:[{narration:'first'},{narration:'second'}]}};
beforeEach(()=>{vi.resetAllMocks();db.queryValue.mockResolvedValue('2');});
it('narration reports conflict if another writer inserts the next revision after the read',async()=>{
  db.queryRows.mockResolvedValueOnce([latest]).mockResolvedValue([]);
  expect(await reviseBeat(work,1,[{index:0,patch:{narration:'changed'}}])).toEqual({revisionId:'',revisionNo:2,conflict:true});
  expect(db.run).not.toHaveBeenCalled();
});
it('narration does not confirm a save when the actual insert fails',async()=>{
  db.queryRows.mockResolvedValueOnce([latest]).mockRejectedValueOnce(Error('storage unavailable'));
  await expect(reviseBeat(work,1,[{index:0,patch:{narration:'changed'}}])).rejects.toThrow('storage unavailable');
});
it('order reports conflict if another writer inserts the next revision after the read',async()=>{
  db.queryRows.mockResolvedValueOnce([binding]).mockResolvedValueOnce([latest]).mockResolvedValue([]);
  expect(await reorderBeats(work,1,[1,0],actor)).toEqual({revisionId:'',revisionNo:2,conflict:true});
  expect(db.run).not.toHaveBeenCalled();
});
it('order does not confirm a save when the actual insert fails',async()=>{
  db.queryRows.mockResolvedValueOnce([binding]).mockResolvedValueOnce([latest]).mockRejectedValueOnce(Error('storage unavailable'));
  await expect(reorderBeats(work,1,[1,0],actor)).rejects.toThrow('storage unavailable');
});
it('order rejects a non-owner/foreign actor before reading or writing any revision',async()=>{
  db.queryRows.mockResolvedValueOnce([{owner_user_id:'55555555-5555-4555-8555-555555555555',project_id:project,project_active:true}]).mockResolvedValue([]);
  expect(await reorderBeats(work,1,[1,0],actor)).toMatchObject({forbidden:true,revisionId:''});
  expect(db.queryRows).toHaveBeenCalledTimes(1);
  expect(db.queryRows.mock.calls[0][0]).toContain('publication.works');
  expect(db.queryRows.mock.calls[0][1]).toEqual({work});
});
it('order rejects an archived/foreign project as forbidden without reading revisions',async()=>{
  db.queryRows.mockResolvedValueOnce([{owner_user_id:actor,project_id:project,project_active:false}]).mockResolvedValue([]);
  expect(await reorderBeats(work,1,[1,0],actor)).toMatchObject({forbidden:true});
  expect(db.queryRows).toHaveBeenCalledTimes(1);
});
