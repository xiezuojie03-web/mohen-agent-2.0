import HomeDiscoveryStage from "./components/HomeDiscoveryStage";

export const metadata = {
  title: "墨痕 MoHen · 从历史中发现与今天的连接",
  description: "用自然语言创作历史作品，沉浸观看，独立探索历史知识库",
};

// HOME 首屏主体是连续横向策展漫游世界（R4/V1.8.3），不出现门户 Hero 或工作面入口墙。
// Demo/Live 隔离：本 Server Component 不无条件读取生产 G5/read_model；
// 数据模式判定与 Live 读取由 HomeDiscoveryStage（客户端）按 DemoSession 分流。
export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ return?: string; focus?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="mo-home">
      <HomeDiscoveryStage initialPerspective={params.return} initialFocus={params.focus} />
    </main>
  );
}
