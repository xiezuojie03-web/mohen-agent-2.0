import Link from "next/link";
import type { ReactNode } from "react";

export type ModeVariant = "studio" | "watch" | "exp" | "admin";

export default function ModeEntryCard({
  href,
  badge,
  variant,
  title,
  desc,
  preview,
}: {
  href: string;
  badge: string;
  variant: ModeVariant;
  title: string;
  desc: string;
  /** 卡片附加预览（如 WATCH 已发布作品策展），承载独立链接，渲染在卡片主链接之外。 */
  preview?: ReactNode;
}) {
  return (
    <div className={`mo-mode-card mo-mode-card--${variant}`}>
      <Link href={href} className="mo-mode-card__main">
        <span className="mo-mode-card__badge">{badge}</span>
        <h3 className="mo-mode-card__title">{title}</h3>
        <p className="mo-mode-card__desc">{desc}</p>
      </Link>
      {preview ? <div className="mo-mode-card__preview">{preview}</div> : null}
    </div>
  );
}
