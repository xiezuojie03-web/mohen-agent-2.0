import Link from "next/link";

export default function GlobalFooter() {
  return (
    <footer className="mo-global-footer">
      <div className="mo-global-footer__inner">
        <div className="mo-global-footer__brand">
          <strong>墨痕 MoHen</strong>
          <span>历史文化与当下生活的连接</span>
        </div>
        <nav className="mo-global-footer__links" aria-label="页脚导航">
          <Link href="/">帮助</Link>
          <Link href="/">来源与权利</Link>
          <Link href="/">隐私说明</Link>
        </nav>
      </div>
      <div className="mo-global-footer__bottom">
        <span>墨痕 MoHen 2.0 · 历史文化与当下生活的连接</span>
        <span>来源透明 · 权利清晰 · 用户可控</span>
      </div>
    </footer>
  );
}
