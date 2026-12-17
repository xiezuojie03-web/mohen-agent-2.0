import WatchGallery from "./WatchGallery";
import { parseWatchEntry } from "../../lib/watch-entry";

export const metadata = { title: "观看 WATCH · 墨痕" };

// WATCH 为公开工作面（体验合同§8）：不设会话门；typed ref 入口参数只作导航引用，
// 客户端每次进入/继续仍经 /api/works/published 重新核验发布指针与资格（参数不是授权凭证）。
export default async function WatchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const entry = parseWatchEntry(await searchParams);
  return <WatchGallery entry={entry} />;
}
