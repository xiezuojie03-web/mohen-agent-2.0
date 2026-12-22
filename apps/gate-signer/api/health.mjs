// Read-only health probe. Never prints or returns secret values.
function sendJson(res, status, body) {
  const text = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader("content-type", "application/json");
  res.setHeader("cache-control", "no-store");
  res.end(text);
}

export default async function health(req, res) {
  if (req.method !== "GET") {
    res.setHeader("allow", "GET");
    return sendJson(res, 405, { ok: false, reason: "method_not_allowed" });
  }
  const runs = String(process.env.MOHEN_GATE_SIGNER_APPROVED_RUN_ID ?? "")
    .split(/[\s,]+/)
    .map((value) => value.trim())
    .filter(Boolean);
  const gates = String(process.env.MOHEN_GATE_SIGNER_AUTO_SIGN_GATES ?? "G0,G1,G2,G3,G4")
    .split(/[\s,]+/)
    .map((value) => value.trim().toUpperCase())
    .filter(Boolean);
  const configured = process.env.MOHEN_GATE_SIGNER_ENABLED === "true" &&
    typeof process.env.MOHEN_GATE_SIGNER_VERIFY_CREDENTIAL === "string" &&
    process.env.MOHEN_GATE_SIGNER_VERIFY_CREDENTIAL.length >= 32 &&
    Boolean(process.env.MOHEN_GATE_MACHINE_DATABASE_URL) &&
    typeof process.env.MOHEN_DATABASE_SESSION_SECRET === "string" &&
    process.env.MOHEN_DATABASE_SESSION_SECRET.length >= 32;
  return sendJson(res, configured ? 200 : 503, {
    ok: configured,
    service: "mohen-gate-signer",
    approved_run_count: runs.length,
    dynamic_run_scope: Boolean(process.env.MOHEN_GATE_MACHINE_DATABASE_URL),
    auto_sign_gates: gates,
    signer_db_configured: Boolean(process.env.MOHEN_GATE_MACHINE_DATABASE_URL),
    session_secret_configured: typeof process.env.MOHEN_DATABASE_SESSION_SECRET === "string" &&
      process.env.MOHEN_DATABASE_SESSION_SECRET.length >= 32,
  });
}
