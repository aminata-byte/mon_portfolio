import type { ReactNode } from "react";
import { cx } from "@/lib/utils/cx";
import { reveal } from "@/components/motion/reveal-attrs";

type Tone = "light" | "dark";

/** Libellé de section : capitales espacées suivies d'un filet doré. */
export function Eyebrow({ children, tone = "light" }: { children: ReactNode; tone?: Tone }) {
  return (
    <p
      className={cx(
        "flex items-center gap-4 text-eyebrow font-medium uppercase",
        tone === "light" ? "text-gold-deep" : "text-gold",
      )}
    >
      {children}
      <span aria-hidden="true" {...reveal("line")} className="h-px w-12 bg-gold" />
    </p>
  );
}

type SectionIntroProps = {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: Tone;
  /** Niveau du titre : h2 par défaut dans une page, h1 pour un en-tête de page. */
  as?: "h1" | "h2";
  id?: string;
};

/** En-tête de section éditorial : une idée dominante, texte court. */
export function SectionIntro({
  eyebrow,
  title,
  intro,
  tone = "light",
  as = "h2",
  id,
}: SectionIntroProps) {
  const Heading = as;
  return (
    <div className="flex max-w-xl flex-col gap-5">
      <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
      <Heading
        id={id}
        {...reveal("rise")}
        className={cx(as === "h1" ? "text-h1" : "text-h2", tone === "dark" && "text-ivory")}
      >
        {/* Enfant direct masqué par l'animation « rise » (globals.css). */}
        <span className="block">{title}</span>
      </Heading>
      {intro && (
        <p
          {...reveal("up")}
          className={cx("text-lead", tone === "light" ? "text-ink-muted" : "text-mist")}
        >
          {intro}
        </p>
      )}
    </div>
  );
}
