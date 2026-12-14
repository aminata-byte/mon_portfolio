import type { ReactNode } from "react";
import { SectionIntro } from "@/components/ui/section-intro";
import { cx } from "@/lib/utils/cx";
import { reveal } from "@/components/motion/reveal-attrs";

export type SectionTone = "ivory" | "beige" | "navy";

const toneClasses: Record<SectionTone, string> = {
  ivory: "bg-ivory",
  beige: "bg-beige",
  navy: "on-dark bg-navy text-ivory",
};

type SectionShellProps = {
  id: string;
  tone: SectionTone;
  /** Numéro de section affiché en grand (« 01 »), décoratif. */
  index: string;
  eyebrow: string;
  title: string;
  intro?: string;
  /**
   * split (défaut) : en-tête à gauche, fixe pendant le défilement sur grand écran, contenu à droite.
   * stack : en-tête au-dessus, contenu sur toute la largeur (grandes captures).
   */
  layout?: "split" | "stack";
  children: ReactNode;
};

/** Section éditoriale numérotée : grille droite, rythme vertical commun. */
export function SectionShell({
  id,
  tone,
  index,
  eyebrow,
  title,
  intro,
  layout = "split",
  children,
}: SectionShellProps) {
  const dark = tone === "navy";
  const header = (
    <div className="flex flex-col gap-6">
      <SectionNumber index={index} dark={dark} />
      <SectionIntro
        id={`titre-${id}`}
        eyebrow={eyebrow}
        title={title}
        intro={intro}
        tone={dark ? "dark" : "light"}
      />
    </div>
  );

  return (
    <section id={id} aria-labelledby={`titre-${id}`} className={toneClasses[tone]}>
      {layout === "split" ? (
        <div className="container-page grid gap-12 py-section lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">{header}</div>
          <div className="flex min-w-0 flex-col gap-12">{children}</div>
        </div>
      ) : (
        <div className="container-page flex flex-col gap-12 py-section lg:gap-16">
          {header}
          {children}
        </div>
      )}
    </section>
  );
}

/** Grand numéro en contour doré : repère de lecture, masqué aux technologies d'assistance. */
export function SectionNumber({ index, dark = false }: { index: string; dark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      {...reveal("up")}
      className={cx(
        "font-serif text-[clamp(3.5rem,2.6rem+3vw,5.5rem)] leading-none tracking-[-0.04em] text-transparent [font-variant-numeric:lining-nums]",
        dark
          ? "[-webkit-text-stroke:1px_color-mix(in_srgb,var(--color-gold)_70%,transparent)]"
          : "[-webkit-text-stroke:1px_color-mix(in_srgb,var(--color-gold-deep)_55%,transparent)]",
      )}
    >
      {index}
    </span>
  );
}

/** État vide : message neutre, sans détail technique. */
export function SectionEmpty({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <p
      className={cx(
        "max-w-xl border-l pl-6 text-sm",
        dark ? "border-gold/50 text-mist" : "border-gold text-ink-muted",
      )}
    >
      {children}
    </p>
  );
}

/** Repli de chargement d'une section (affiché pendant le streaming). */
export function SectionLoading({ dark = false }: { dark?: boolean }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={cx("text-sm", dark ? "text-mist" : "text-ink-muted")}
    >
      Chargement…
    </p>
  );
}
