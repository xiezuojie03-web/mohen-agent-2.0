// STC-06 Batch-08 / STD-C09·C13（S04-F03.a/b）：restore/fork 的统一严格参数校验。
// 纯函数、无 IO：expected_revision_no（外部 CAS）与 operation_id（幂等键）都必须显式给出，
// 不再接受「缺版本/缺操作键」的旧调用；来源修订可选但必须是规范 UUID。
export const REVISION_UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export const FORK_REQUEST_KEYS = ["source_revision_id", "expected_revision_no", "operation_id"] as const;

export type ForkRevisionParams =
  | { ok: true; expectedRevisionNo: number; operationId: string; sourceRevisionId?: string }
  | { ok: false; reason: string };

export function parseForkRevisionParams(input: Record<string, unknown>): ForkRevisionParams {
  if (Object.keys(input).some((key) => !(FORK_REQUEST_KEYS as readonly string[]).includes(key))) {
    return { ok: false, reason: "bad_request" };
  }
  let sourceRevisionId: string | undefined;
  if (input.source_revision_id !== undefined) {
    if (typeof input.source_revision_id !== "string") return { ok: false, reason: "invalid_source_revision_id" };
    const source = input.source_revision_id.trim().toLowerCase();
    if (!REVISION_UUID.test(source)) return { ok: false, reason: "invalid_source_revision_id" };
    sourceRevisionId = source;
  }
  if (input.expected_revision_no === undefined) return { ok: false, reason: "expected_revision_no_required" };
  const expected = input.expected_revision_no;
  if (typeof expected !== "number" || !Number.isInteger(expected) || expected < 0) {
    return { ok: false, reason: "invalid_expected_revision_no" };
  }
  if (input.operation_id === undefined) return { ok: false, reason: "operation_id_required" };
  const operation = typeof input.operation_id === "string" ? input.operation_id.trim().toLowerCase() : "";
  if (!REVISION_UUID.test(operation)) return { ok: false, reason: "invalid_operation_id" };
  return { ok: true, expectedRevisionNo: expected, operationId: operation, ...(sourceRevisionId ? { sourceRevisionId } : {}) };
}
