-- MAB-STC06-D01-ATTESTOR-RLS-01 (2026-12-09)
--
-- Why: the D01 resume endpoint rebuilds the real D01 input from persisted facts
-- BEFORE it signs the one-use stage grant. That rebuild must attest the exact
-- private original bound to the run (studio.private_originals <-> source.raw_items).
-- The only policy that admits the machine attestor on studio.private_originals is
-- m5_machine_reviewer_read, whose predicate keys on
-- control.gate_candidates.candidate_status = 'SUBMITTED'. Signing the upstream G0
-- moves that candidate to CONSUMED, so the attestor immediately loses sight of the
-- very original its resume grant is about and the endpoint fails closed with
-- D01_RESUME_SOURCE_NOT_UNIQUE (surfaced as HTTP 503 d01_issue_denied).
--
-- Fix: authorize the read on the run's own authorization scope instead of a
-- transient gate-lifecycle value, and bound it to runs that are actually in
-- flight. This adds a policy for the dedicated attestor login only; the existing
-- m5_machine_reviewer_read and studio_private_original_owner policies are left
-- untouched, so the gate signer's visibility is not widened.
--
-- Rollback: drop policy d01_attestor_run_scope_read on studio.private_originals;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'studio'
      and tablename = 'private_originals'
      and policyname = 'd01_attestor_run_scope_read'
  ) then
    create policy d01_attestor_run_scope_read on studio.private_originals
      for select to mohen_d01_attestor_login
      using (
        exists (
          select 1
          from control.production_runs r
          where r.status in ('RUNNING', 'HOLD')
            and r.scope->>'project_id' = private_originals.project_id::text
            and r.scope->>'original_id' = private_originals.original_id::text
        )
      );
  end if;
end
$$;

comment on policy d01_attestor_run_scope_read on studio.private_originals is
  'D01 resume attestor may read only the original bound to an in-flight run scope (MAB-STC06-D01-ATTESTOR-RLS-01)';
