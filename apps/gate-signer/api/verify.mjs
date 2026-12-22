// Independent Gate signer for the production Runner.
//
// This service is intentionally separate from the Producer/web deployment: it
// owns the machine Reviewer DB connection and session secret, accepts only a
// bound current-qualification request, and reuses the sanctioned deterministic
// rule reviewer. Producer never receives signing credentials.
import { timingSafeEqual } from "node:crypto";
import { createRuleGateReviewer, RULE_VERSION_BY_GATE } from "../../../tools/rule-gate-reviewer.mjs";
import { selectExactStageCandidate, selectDigestBoundStageCandidate } from "../../../tools/gate-stage-candidate-selection.mjs";
import { attestStageOutputForRequest } from "../../../tools/gate-stage-output-attestation.mjs";
import { openMachineQuery } from "../../../tools/machine-reviewer-session.mjs";
import { createGateAuthorityRepository } from "../../../packages/data-access/src/gate-authority-repository.mjs";
import { getNodePgPool } from "../../../packages/data-access/src/node-pg-client.mjs";
import {
  assertStageQualificationRequest,
  auditHasExactStageBinding,
} from "../../../packages/data-access/src/gate-stage-qualification.mjs";
import registry from "../../../specs/data-production/production-registry.json" with { type: "json" };

const MAX_BODY_BYTES = 8192;
const DEFAULT_AUTO_SIGN_GATES = ["G0", "G1", "G2", "G3", "G4"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let queryPromise = null;
let authority = null;

function sendJson(res, status, body) {
  const text = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader("content-type", "application/json");
  res.setHeader("cache-control", "no-store");
  res.setHeader("content-length", Buffer.byteLength(text));
  res.end(text);
}

function config() {
  const credential = process.env.MOHEN_GATE_SIGNER_VERIFY_CREDENTIAL;
  const approvedRuns = String(process.env.MOHEN_GATE_SIGNER_APPROVED_RUN_ID ?? "")
    .split(/[\s,]+/)
    .map((value) => value.trim())
    .filter(Boolean);
  const rawGates = process.env.MOHEN_GATE_SIGNER_AUTO_SIGN_GATES;
  const autoSignGates = new Set(
    (rawGates === undefined ? DEFAULT_AUTO_SIGN_GATES : rawGates.split(/[\s,]+/))
      .map((value) => value.trim().toUpperCase())
      .filter(Boolean)
  );
  return {
    enabled: process.env.MOHEN_GATE_SIGNER_ENABLED === "true",
    credential: typeof credential === "string" && credential.length >= 32 ? credential : null,
    approvedRuns,
    autoSignGates,
    signerDbConfigured: Boolean(process.env.MOHEN_GATE_MACHINE_DATABASE_URL),
    sessionSecretConfigured: typeof process.env.MOHEN_DATABASE_SESSION_SECRET === "string" &&
      process.env.MOHEN_DATABASE_SESSION_SECRET.length >= 32,
  };
}

function authorized(req, credential) {
  const provided = req.headers.authorization ?? "";
  const expected = `Bearer ${credential}`;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function readBoundedBody(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw Error("REQUEST_TOO_LARGE");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size).toString("utf8");
}

async function getQuery() {
  if (!queryPromise) queryPromise = openMachineQuery();
  return queryPromise;
}

function getAuthority() {
  if (!authority) authority = createGateAuthorityRepository(getNodePgPool());
  return authority;
}

async function findCurrentAudit(query, request) {
  const audits = await query(
    `select a.gate_audit_id, a.object_type, a.object_id, a.artifact_revision, a.input_fingerprint,
            a.valid_until, a.stage, a.consumer, a.details->'stage_binding' as stage_binding
     from control.gate_audits a
     where a.run_id = :'run'::uuid and a.gate_code = :'gate' and a.stage = :'stage'
       and a.result = 'PASS' and a.decision_origin = 'independent_gate' and a.consumer = 'producer'
     order by a.signed_at desc`,
    { run: request.run_id, gate: request.gate_code, stage: request.stage }
  );
  for (const audit of Array.isArray(audits) ? audits : []) {
    if (!auditHasExactStageBinding(audit, request)) continue;
    const current = await query(
      `select control.current_qualification_is_valid(:'id'::uuid) as valid`,
      { id: audit.gate_audit_id }
    );
    if (current[0]?.valid === true || current[0]?.valid === "t") return audit;
  }
  return null;
}

function attestationFor(query) {
  return ({ candidate, request: stageRequest, projectId }) =>
    attestStageOutputForRequest({ query, candidate, request: stageRequest, registry, projectId });
}

async function decideThroughAuthority(decision, sessionToken) {
  return getAuthority().decide(decision, sessionToken);
}

async function runInApprovedScope(query, runId, cfg) {
  if (cfg.approvedRuns.includes(runId)) return true;
  // Product path: per-run scope comes from the live D00 execution authorization
  // bound to this exact run; the legacy env list remains only a fallback.
  try {
    const rows = await query(
      "select control.d00_execution_run_in_scope(:'id'::uuid) as ok",
      { id: runId }
    );
    const value = Array.isArray(rows) ? rows[0]?.ok : null;
    return value === true || value === "t";
  } catch {
    return false;
  }
}

async function autoSign(query, request, cfg) {
  const { run_id, gate_code } = request;
  if (!(await runInApprovedScope(query, run_id, cfg))) return null;
  if (!cfg.autoSignGates.has(gate_code)) return null;
  if (!RULE_VERSION_BY_GATE[gate_code]) return null;

  let selected = await selectExactStageCandidate(query, request);
  if (!selected && gate_code === "G1") {
    selected = await selectDigestBoundStageCandidate(query, request, {
      attest: attestationFor(query),
    });
  }
  if (!selected || !UUID.test(selected.candidateId) || !UUID.test(selected.projectId)) return null;

  const reviewer = createRuleGateReviewer({
    query,
    decide: decideThroughAuthority,
    projectId: selected.projectId,
    attestStageOutput: attestationFor(query),
    log: () => {},
  });
  const outcome = await reviewer.review({
    gate: gate_code,
    stageRequest: request,
    candidateId: selected.candidateId,
  });
  if (outcome.status !== "PASS") return null;
  return findCurrentAudit(query, request);
}

export default async function verify(req, res) {
  const cfg = config();
  if (!cfg.enabled || !cfg.credential || !cfg.signerDbConfigured || !cfg.sessionSecretConfigured ||
      cfg.autoSignGates.size === 0) {
    return sendJson(res, 503, { ok: false, reason: "signer_not_configured" });
  }
  if (req.method !== "POST") {
    res.setHeader("allow", "POST");
    return sendJson(res, 405, { ok: false, reason: "method_not_allowed" });
  }
  if (!authorized(req, cfg.credential)) {
    return sendJson(res, 401, { ok: false, reason: "independent_credential_required" });
  }
  if ((req.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase() !== "application/json") {
    return sendJson(res, 415, { ok: false, reason: "json_required" });
  }

  let request;
  try {
    const raw = await readBoundedBody(req);
    request = JSON.parse(raw);
    assertStageQualificationRequest(request);
  } catch (error) {
    const tooLarge = String(error?.message ?? "") === "REQUEST_TOO_LARGE";
    return sendJson(res, tooLarge ? 413 : 400, {
      ok: false,
      reason: tooLarge ? "request_too_large" : "invalid_request",
    });
  }

  try {
    const query = await getQuery();
    let audit = await findCurrentAudit(query, request);
    if (!audit) audit = await autoSign(query, request, cfg);
    if (!audit) return sendJson(res, 404, { ok: false, reason: "no_current_qualification" });

    return sendJson(res, 200, {
      qualification_current: true,
      decision_origin: "independent_gate",
      result: "PASS",
      schema: "mohen.independent-gate-current-receipt.v1",
      run_id: request.run_id,
      job_id: request.job_id,
      stage: request.stage,
      gate_code: request.gate_code,
      input_digest: request.input_digest,
      output_digest: request.output_digest,
      reviewer_binding_ref: request.reviewer_binding_ref,
      consumer: "producer",
      gate_audit_id: audit.gate_audit_id,
      artifact_revision: audit.artifact_revision,
      object_type: audit.object_type,
      object_id: audit.object_id,
      valid_until: audit.valid_until,
    });
  } catch (error) {
    console.error("[gate-signer] verify failed", String(error?.message ?? error).split("\n")[0]);
    return sendJson(res, 500, { ok: false, reason: "verifier_internal" });
  }
}
