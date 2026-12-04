import Link from "next/link";
import ModeEntryCard, { type ModeVariant } from "./components/ModeEntryCard";
import HomeDiscoveryStage from "./components/HomeDiscoveryStage";
import { readProductionRelationSummary } from "../lib/read-model-bridge";
import {
  derivePerspectiveFeed,
  HOME_PERSPECTIVES,
  ROAM_ALL_PERSPECTIVE,
  type PerspectiveFeedState,
} from "../lib/home-perspectives";

export const metadata = {
  title: "墨痕 MoHen · 从历史中发现与今天的连接",
  description: "用自然语言创作历史作品，沉浸观看，独立探索历史知识库",
};

// 首页发现舞台读取真实 G5(visual_stage) 合格读模型；不缓存旧摘要。
export const dynamic = "force-dynamic";

const MODES: {
  href: string;
  badge: string;
  variant: ModeVariant;
  title: string;
  desc: string;
}[] = [
  {
    href: "/studio",
    badge: "创作",
    variant: "studio",
    title: "创作 Studio",
    desc: "用自然语言委托墨痕，研究、编导并创作你的历史作品",
  },
  {
    href: "/watch",
    badge: "观看",
    variant: "watch",
    title: "观看 WATCH",
    desc: "沉浸式欣赏已发布的历史作品",
  },
  {
    href: "/explore",
    badge: "探索",
    variant: "exp",
    title: "探索 EXP",
    desc: "独立探索整个合格的历史知识库",
  },

];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ return?: string; focus?: string }>;
}) {
  const params = await searchParams;
  const [roamAllSummary, ...perspectiveSummaries] = await Promise.all([
    readProductionRelationSummary(),
    ...HOME_PERSPECTIVES.map((p) => readProductionRelationSummary(p.topicKey)),
  ]);
  const feeds: Record<string, PerspectiveFeedState> = {
    [ROAM_ALL_PERSPECTIVE.key]: derivePerspectiveFeed(ROAM_ALL_PERSPECTIVE, roamAllSummary),
  };
  for (let i = 0; i < HOME_PERSPECTIVES.length; i++) {
    const perspective = HOME_PERSPECTIVES[i];
    feeds[perspective.key] = derivePerspectiveFeed(perspective, perspectiveSummaries[i]);
  }

  return (
    <main className="mo-home">
      <section className="mo-hero">
        <div className="mo-hero__inner">
          <div>
            <p className="mo-hero__eyebrow">墨痕 MOHEN</p>
            <h1 className="mo-hero__title">从广阔历史中，发现与今天生活的连接</h1>
            <p className="mo-hero__lead">
              从一个历史问题出发，发现人与地方、时代与日常生活的联系。
              可以独立探索知识世界，也可以委托研究与创作，或观看已发布的作品。
            </p>
            <div className="mo-hero__cta">
              <Link href="/studio" className="mo-btn mo-btn--primary">开始创作</Link>
              <a href="#modes" className="mo-btn mo-btn--ghost">
                了解墨痕
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="mo-section" id="discovery">
        <HomeDiscoveryStage
          feeds={feeds}
          initialPerspective={params.return}
          initialFocus={params.focus}
        />
      </section>

      <section className="mo-section" id="modes">
        <div className="mo-cards">
          {MODES.map((m) => (
            <ModeEntryCard key={m.href} {...m} />
          ))}
        </div>
      </section>
    </main>
  );
}
