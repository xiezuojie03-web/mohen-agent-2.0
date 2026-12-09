begin;

-- Retry support for D01 grants that expired unused. The D01 journal kept the
-- narrow 20261121060000 reissue policy, which only allowed overwriting a
-- CONSUMED grant, while the journal code already re-issues an expired-unused
-- row (same condition every later stage received in 20261122140000). A D01
-- grant issued for an attempt that failed before live consumption (for example
-- a transport failure between the Producer and the Runner) therefore left the
-- run permanently un-resumable: the row stayed consumed_at is null with
-- expires_at in the past, the upsert matched no row, issue was denied, and the
-- denial surfaced only as an opaque 503.
-- Replacing an EXPIRED grant cannot widen single-use semantics: consume still
-- requires expires_at > statement_timestamp(), and the upsert keeps at most one
-- live grant per run under a row lock.
drop policy if exists d01_resume_grant_journal_reissue on control.d01_resume_grant_journal;

create policy d01_resume_grant_journal_reissue on control.d01_resume_grant_journal
  for update to mohen_d00_grant_journal
  using (consumed_at is not null or expires_at <= statement_timestamp())
  with check (consumed_at is null and expires_at > statement_timestamp()
    and expires_at <= statement_timestamp() + interval '5 minutes');

commit;
