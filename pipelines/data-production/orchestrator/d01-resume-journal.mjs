// Dedicated one-use journal for D01 resume grants. Separate table from the D00
// journal so D00's immutable (run_id) primary key and stage='D00' check are
// untouched. One grant per run; issue exactly once, consume exactly once; a
// consumed grant may be re-issued for a retry, as may a grant that expired unused.
export function createD01ResumeJournal(db){
 if(typeof db?.query!=='function')throw Error('D01_RESUME_JOURNAL_CONFIG_INVALID');
 return {
  async issueOnce({exp,...binding}){
   // A run may be resumed again when its previous grant was consumed, or when it
   // expired unused (a grant that failed before live consumption would otherwise
   // block every later retry forever). An unexpired, unconsumed grant stays
   // one-use and rejects a re-issue (rowCount 0). Same semantics as the D02—D05
   // journals; only this stage kept the narrower condition.
   const result=await db.query(
    `insert into control.d01_resume_grant_journal (run_id,binding,expires_at)
     select $1::uuid,$2::jsonb,to_timestamp($3)
     where to_timestamp($3) > statement_timestamp()
     on conflict (run_id) do update
       set binding=excluded.binding, expires_at=excluded.expires_at, consumed_at=null
       where control.d01_resume_grant_journal.consumed_at is not null
          or control.d01_resume_grant_journal.expires_at <= statement_timestamp()`,
    [binding.run_id,JSON.stringify(binding),exp]);
   return result.rowCount===1;
  },
  async consumeOnce(binding){
   const result=await db.query(
    `update control.d01_resume_grant_journal
     set consumed_at=statement_timestamp()
     where run_id=$1::uuid and binding = $2::jsonb
       and consumed_at is null and expires_at > statement_timestamp()`,
    [binding.run_id,JSON.stringify(binding)]);
   return result.rowCount===1;
  },
 };
}
