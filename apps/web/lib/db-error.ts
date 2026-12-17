/** 把数据库错误翻成一句可读的原因，避免把 psql 命令行、临时文件路径和驱动栈丢给运营看。
 *
 * 只解释「能不能读」这一类原因；不猜业务语义，也不把失败说成空数据。
 */
export function explainDbError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error ?? "");
  const text = raw.toLowerCase();

  if (/不存在|does not exist|no such table|undefined table|not found/.test(text)) {
    return "该数据库里没有这张表或这个 schema（通常意味着对应迁移尚未应用到本环境）。";
  }
  if (/权限|permission denied|insufficient privilege|must be owner/.test(text)) {
    return "当前数据库角色没有读取权限（最小权限角色看不到 source schema 等受限对象）。";
  }
  if (/econnrefused|connect|connection|timeout|超时/.test(text)) {
    return "数据库连接不可用（连接被拒或超时）。";
  }
  if (/column .* does not exist|字段|column/.test(text)) {
    return "对象结构与当前代码不一致（列不存在，通常意味着迁移版本不匹配）。";
  }
  // 都归不进去时才显示原始信息的首行，并限长，避免整条命令打进界面。
  const firstLine = raw.split("\n")[0]?.trim() ?? "";
  return firstLine.length > 140 ? `读取失败：${firstLine.slice(0, 140)}…` : `读取失败：${firstLine}`;
}
