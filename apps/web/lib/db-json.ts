/** node-pg returns decoded JSONB; the psql adapter returns JSON text.
 *
 * 两个适配器对 NULL 的表达不同：node-pg 给 null，psql --csv 给**空串**。
 * 聚合列（json_agg 无行时返回 NULL）走 psql 通道时会变成 ""，直接 JSON.parse("") 会抛
 * 「Unexpected end of JSON input」——这曾把 `/api/admin/overview` 打成 500。
 * 因此：空串／纯空白按 NULL 处理（＝没有行，取 fallback）；
 *       非空但畸形的 JSON 仍然照常抛出，不吞错误。
 */
export function readJsonColumn<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") {
    if (value.trim() === "") return fallback;
    return JSON.parse(value) as T;
  }
  return value as T;
}
