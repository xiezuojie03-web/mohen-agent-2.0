import Link from "next/link";

// 全局页尾（G-03）。
// D-02 Owner 裁决（2026-12-06）：采用 R4 最终父壳的 30px 单行信息条为唯一可见 Footer
// （桌面30px / 平板28px / 手机不占主布局高度）。.footer-inner 完整三组内容不再常驻，
// 必要入口必须由信息条内的真实链接承接，不得保留指向 "/" 的占位链接；
// /admin/sources 是治理页，不得充当公开来源页。手机端由账户菜单承接同一入口。
export default function GlobalFooter() {
  return (
    <footer className="mo-global-footer">
      <div className="mo-global-footer__inner" aria-hidden="true">
        <span>墨痕 MoHen</span>
        <span>在广阔的历史知识中，探寻当下生活的乐趣与意义。</span>
      </div>
      <div className="mo-global-footer__bottom">
        <span className="mo-global-footer__meta">
          墨痕 MoHen 2.0 · 历史文化与当下生活的连接 · 来源透明 · 权利清晰 · 用户可控
        </span>
        <nav className="mo-global-footer__nav" aria-label="页脚导航">
          <Link href="/about#about">关于</Link>
          <Link href="/about#help">帮助</Link>
          <Link href="/about#rights">来源与权利</Link>
          <Link href="/about#privacy">隐私说明</Link>
        </nav>
      </div>
    </footer>
  );
}
