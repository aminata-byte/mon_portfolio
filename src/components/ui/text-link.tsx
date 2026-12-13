import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/utils/cx";

type TextLinkProps = ComponentProps<typeof Link> & {
  tone?: "light" | "dark";
  /** Flèche de direction (fonctionnelle, masquée aux lecteurs d'écran). */
  arrow?: boolean;
};

/** Lien éditorial : souligné doré, flèche optionnelle qui avance au survol. */
export function TextLink({
  tone = "light",
  arrow = false,
  className,
  children,
  ...props
}: TextLinkProps) {
  return (
    <Link
      className={cx(
        "group inline-flex items-baseline gap-2 text-sm font-medium underline underline-offset-[6px]",
        "transition-colors duration-200",
        tone === "light"
          ? "text-ink decoration-gold hover:decoration-ink"
          : "text-ivory decoration-gold hover:text-gold",
        className,
      )}
      {...props}
    >
      {children}
      {arrow && (
        <span
          aria-hidden="true"
          className="no-underline transition-transform duration-200 ease-editorial group-hover:translate-x-1"
        >
          →
        </span>
      )}
    </Link>
  );
}
