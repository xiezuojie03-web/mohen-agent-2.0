"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// 普通用户移动主导航固定五项（Owner裁决，MHKA-02 §13.1）：
// HOME、EXP、Studio、WATCH、Personal Space；Admin不占底栏，经账户/工作身份入口进入。
const MOBILE_ITEMS = [
  { href: "/", label: "首页", glyph: "⌂" },
  { href: "/explore", label: "探索", glyph: "⌕" },
  { href: "/studio", label: "创作", glyph: "✎" },
  { href: "/watch", label: "观看", glyph: "▷" },
  { href: "/personal", label: "我的", glyph: "◉" },
];

export default function MobilePrimaryNav() {
  const pathname = usePathname();
  return (
    <nav className="mo-mobile-nav" aria-label="移动端主导航">
      {MOBILE_ITEMS.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`mo-mobile-nav__item${active ? " is-active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <span className="mo-mobile-nav__glyph" aria-hidden="true">{item.glyph}</span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
