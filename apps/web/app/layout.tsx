import "./styles.css";
import "./five-ui.css";
import "./studio.css";
import "./explore.css";
import "./watch.css";
import "./admin.css";
import "./auth.css";
import "./personal.css";
import GlobalNav from "./components/GlobalNav";
import GlobalFooter from "./components/GlobalFooter";
import MobilePrimaryNav from "./components/MobilePrimaryNav";
import MohenHost from "./components/MohenHost";
import DemoModeBanner from "./components/DemoModeBanner";
import { MohenHostProvider } from "./lib/mohen/host-context";

export const metadata = {
  title: "墨痕 MoHen",
  description: "从广阔历史中发现与今天生活的连接",
};

export const viewport = {
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <MohenHostProvider>
          <GlobalNav />
          <DemoModeBanner />
          <div className="mo-shell-main">{children}</div>
          <GlobalFooter />
          <MobilePrimaryNav />
          <MohenHost />
        </MohenHostProvider>
      </body>
    </html>
  );
}
