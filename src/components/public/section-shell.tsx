import type { ReactNode } from "react";
import { SectionIntro } from "@/components/ui/section-intro";
import { cx } from "@/lib/utils/cx";

export type SectionTone = "ivory" | "beige" | "navy";

const toneClasses: Record<SectionTone, string> = {
  ivory: "bg-ivory",
  beige: "bg-beige",
  navy: "on-dark bg-navy text-ivory",
};

type SectionShellProps = {
  id: string;
  tone: SectionTone;
  eyebrow: string;
  title: string;
  intro?: string;
  children: ReactNode;
};

/** Section éditoriale : en-tête puis contenu, grille droite, rythme vertical commun. */
export function SectionShell({ id, tone, eyebrow, title, intro, children }: SectionShellProps) {
  return (
    <section id={id} aria-labelledby={`titre-${id}`} className={toneClasses[tone]}>
      <div className="container-page flex flex-col gap-12 py-section lg:gap-16">
        <SectionIntro
          id={`titre-${id}`}
          eyebrow={eyebrow}
          title={title}
          intro={intro}
          tone={tone === "navy" ? "dark" : "light"}
        />
        {children}
      </div>
    </section>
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
