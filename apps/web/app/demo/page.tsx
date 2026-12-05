import DemoEntry from "./DemoEntry";

export const metadata = { title: "演示体验 · 墨痕" };

// 「演示体验」显式入口路由（B3 §12.2）：用户明确选择进入演示，不自动切换。
export default function DemoPage() {
  return <DemoEntry />;
}
