// GL-006 搜索反馈状态判定（Batch-04）：空结果、部分降级与失败必须可区分。
// 只有所有适用来源正常完成且结果为零才是 EMPTY；degraded 即使有结果也如实标记 PARTIAL/DEGRADED。
// 纯逻辑，供 GlobalNav 与行为测试共用；不引入搜索服务、索引或新 API。

export type SearchStatus = "idle" | "loading" | "ok" | "empty" | "degraded" | "error";

export function classifySearchResult(input: {
  worksCount: number;
  knowledgeCount: number;
  degraded?: boolean;
}): Exclude<SearchStatus, "idle" | "loading" | "error"> {
  const hasResults = input.worksCount > 0 || input.knowledgeCount > 0;
  if (input.degraded === true) return "degraded";
  return hasResults ? "ok" : "empty";
}
