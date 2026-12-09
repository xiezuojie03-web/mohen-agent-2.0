import assert from 'node:assert/strict';
import test from 'node:test';
import {createD01ResumeJournal} from '../../pipelines/data-production/orchestrator/d01-resume-journal.mjs';

const grant={run_id:'11111111-1111-4111-8111-111111111111',stage:'D01',job_id:'job',mode:'attended',
 hold_epoch:'epoch',registry_digest:'registry',input_digest:'input',jti:'nonce',exp:250};
const {exp,...binding}=grant;

test('D01 journal re-issues a consumed or an expired-unused grant in one atomic upsert',async()=>{
 const calls=[];
 const db={query:async(sql,params)=>{calls.push({sql,params});return {rowCount:1};}};
 const journal=createD01ResumeJournal(db);
 assert.equal(await journal.issueOnce(grant),true);
 const sql=calls[0].sql;
 assert.match(sql,/on conflict \(run_id\) do update/i);
 assert.match(sql,/where to_timestamp\(\$3\) > statement_timestamp\(\)/i);
 // A grant that expired unused must not block every later retry: without this
 // branch the row stays unconsumed forever and issue is denied for good.
 assert.match(sql,/consumed_at is not null\s+or control\.d01_resume_grant_journal\.expires_at <= statement_timestamp\(\)/i);
 assert.match(sql,/consumed_at=null/i);
 assert.deepEqual(calls[0].params,[grant.run_id,JSON.stringify(binding),exp]);
});

test('D01 journal refuses to re-issue while the previous grant is still live and unconsumed',async()=>{
 const db={query:async()=>({rowCount:0})};
 const journal=createD01ResumeJournal(db);
 assert.equal(await journal.issueOnce(grant),false);
});

test('D01 journal consumes only an unexpired, unconsumed exact binding',async()=>{
 const calls=[];
 const db={query:async(sql,params)=>{calls.push({sql,params});return {rowCount:1};}};
 const journal=createD01ResumeJournal(db);
 assert.equal(await journal.consumeOnce(binding),true);
 assert.match(calls[0].sql,/consumed_at is null and expires_at > statement_timestamp\(\)/i);
 assert.match(calls[0].sql,/binding = \$2::jsonb/i);
 assert.deepEqual(calls[0].params,[grant.run_id,JSON.stringify(binding)]);
});
