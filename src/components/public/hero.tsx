import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";

export type HeroFact = { label: string; value: string };

type HeroProps = {
  /** Nom et intitulé validés (CV), ex. « Aminata Diane · Développeuse web junior ». */
  eyebrow: string;
  /** Proposition de valeur : une phrase courte (CMS, À propos). */
  lead?: string | null;
  /** Repères factuels (localisation, formation, recherche) : données publiées uniquement. */
  facts?: HeroFact[];
};

/**
 * Hero (PUB-01) : composition graphique originale, sans photo ni portrait.
 * Seul endroit du site où les courbes sont un motif : cercles et arc autour du monogramme,
 * vague basse qui déborde sur la section suivante (fond ivoire). Trame verticale très fine
 * en fond, bande de repères factuels en bas.
 * Mouvement CSS uniquement, joué une fois (titre dévoilé ligne par ligne, monogramme qui
 * se pose, tracés), neutralisé par prefers-reduced-motion.
 */
export function Hero({ eyebrow, lead, facts = [] }: HeroProps) {
  return (
    <section
      aria-labelledby="titre-accueil"
      className="on-dark relative isolate overflow-hidden bg-navy text-ivory"
    >
      <HeroGrid />
      <HeroArtwork />

      <div className="container-page relative pt-14 pb-[clamp(7rem,4rem+10vw,11rem)] sm:pt-20 lg:pt-24">
        <div className="flex max-w-4xl flex-col gap-8">
          <p className="hero-rise flex items-center gap-4 text-eyebrow font-medium text-gold uppercase [--hero-delay:80ms]">
            {eyebrow}
            <span
              aria-hidden="true"
              className="hero-grow hidden h-px w-12 shrink-0 bg-gold [--hero-delay:500ms] sm:block"
            />
          </p>

          <h1
            id="titre-accueil"
            className="text-[clamp(2.9rem,1.3rem+5.4vw,5.75rem)] leading-[1.02] tracking-[-0.025em]"
          >
            <HeroLine delay="[--hero-delay:160ms]">
              Développer avec <em className="text-gold">sens.</em>
            </HeroLine>{" "}
            <HeroLine delay="[--hero-delay:300ms]">
              Créer avec <em className="text-gold">intention.</em>
            </HeroLine>
          </h1>

          {lead && (
            <p className="hero-rise max-w-xl text-lead text-mist [--hero-delay:420ms]">{lead}</p>
          )}

          <div className="hero-rise flex flex-wrap items-center gap-x-8 gap-y-4 [--hero-delay:520ms]">
            <ButtonLink href="/#projets" variant="accent">
              Découvrir mes projets
            </ButtonLink>
            <TextLink href="/#contact" tone="dark" arrow>
              Me contacter
            </TextLink>
          </div>
        </div>

        {facts.length > 0 && (
          <dl className="hero-rise mt-14 grid max-w-5xl border-t border-ivory/15 [--hero-delay:680ms] sm:grid-cols-3 lg:mt-20">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="flex flex-col gap-1.5 border-b border-ivory/10 py-5 sm:border-b-0 sm:border-l sm:px-6 sm:first:border-l-0 sm:first:pl-0"
              >
                <dt className="text-eyebrow font-medium text-gold uppercase">{fact.label}</dt>
                <dd className="text-sm text-ivory">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <HeroWave />
    </section>
  );
}

/** Trame de filets verticaux très discrets, alignée sur les colonnes de la page. */
function HeroGrid() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20">
      <div className="container-page grid h-full grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, index) => (
          <span
            key={index}
            className="hero-fade border-l border-ivory/[0.05] last:border-r max-lg:[&:nth-child(n+5)]:hidden [--hero-delay:100ms]"
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Ligne du titre dévoilée derrière un masque. Le padding bas laisse passer les jambages
 * (p, g), compensé par une marge négative pour garder l'interlignage.
 */
function HeroLine({ delay, children }: { delay: string; children: ReactNode }) {
  return (
    <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
      <span className={`hero-line block ${delay}`}>{children}</span>
    </span>
  );
}

/** Monogramme en contour et arc fin : décoratifs, masqués aux technologies d'assistance. */
function HeroArtwork() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 -right-16 -z-10 hidden w-[38%] xl:-right-8 items-center justify-center lg:flex"
    >
      <svg
        viewBox="0 0 400 400"
        className="hero-fade absolute h-[min(34rem,80%)] w-auto text-gold [--hero-delay:300ms]"
        fill="none"
      >
        <circle cx="200" cy="200" r="196" stroke="currentColor" strokeOpacity="0.18" />
        <circle cx="200" cy="200" r="150" stroke="currentColor" strokeOpacity="0.1" />
        <line x1="200" y1="0" x2="200" y2="400" stroke="currentColor" strokeOpacity="0.08" />
        <line x1="0" y1="200" x2="400" y2="200" stroke="currentColor" strokeOpacity="0.08" />
        <circle
          cx="300"
          cy="46"
          r="3.5"
          fill="currentColor"
          className="hero-fade [--hero-delay:1300ms]"
        />
        <path
          d="M 32 284 A 180 180 0 0 1 300 46"
          stroke="currentColor"
          strokeWidth="1.25"
          pathLength={1}
          className="hero-draw [--hero-delay:500ms]"
        />
      </svg>
      <span className="hero-settle font-serif text-[clamp(14rem,20vw,22rem)] leading-none tracking-[-0.08em] text-transparent [-webkit-text-stroke:1px_color-mix(in_srgb,var(--color-gold)_55%,transparent)] [--hero-delay:200ms]">
        A<span className="italic">D</span>
      </span>
    </div>
  );
}

/** Vague basse : remplit la transition vers la section ivoire, doublée d'un trait doré. */
function HeroWave() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 180"
      preserveAspectRatio="none"
      className="absolute inset-x-0 bottom-0 h-[clamp(4.5rem,2rem+9vw,10rem)] w-full"
    >
      <path
        d="M0 180 V128 C 260 176 520 58 820 86 C 1080 110 1250 36 1440 14 V180 Z"
        className="fill-ivory"
      />
      <path
        d="M0 104 C 260 152 520 34 820 62 C 1080 86 1250 22 1440 4"
        fill="none"
        stroke="var(--color-gold)"
        strokeWidth="1.25"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
        className="hero-draw [--hero-delay:600ms]"
      />
    </svg>
  );
}
