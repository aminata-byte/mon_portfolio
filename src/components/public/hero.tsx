import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";

type HeroProps = {
  /** Nom et intitulé validés (CV), ex. « Aminata Diane · Développeuse web junior ». */
  eyebrow: string;
  /** Proposition de valeur : une phrase courte (CMS, À propos). */
  lead?: string | null;
  /** Disponibilité recherchée (CMS, À propos), affichée sous la proposition de valeur. */
  availability?: string | null;
};

/**
 * Hero (PUB-01) : composition graphique originale, sans photo ni portrait.
 * Seul endroit du site où les courbes sont un motif : un arc fin autour du monogramme
 * et la vague basse qui déborde sur la section suivante (fond ivoire).
 * Mouvement CSS uniquement, joué une fois (titre dévoilé ligne par ligne, monogramme qui
 * se pose, tracés), neutralisé par prefers-reduced-motion.
 */
export function Hero({ eyebrow, lead, availability }: HeroProps) {
  return (
    <section
      aria-labelledby="titre-accueil"
      className="on-dark relative isolate overflow-hidden bg-navy text-ivory"
    >
      <HeroArtwork />

      <div className="container-page relative pt-12 pb-[clamp(7rem,4rem+10vw,11rem)] sm:pt-16 lg:pt-20">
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
            className="text-[clamp(2.75rem,1.4rem+4.6vw,4.75rem)] leading-[1.04] tracking-[-0.02em]"
          >
            <HeroLine delay="[--hero-delay:160ms]">
              Développer avec <em className="text-gold">sens.</em>
            </HeroLine>{" "}
            <HeroLine delay="[--hero-delay:300ms]">
              Créer avec <em className="text-gold">intention.</em>
            </HeroLine>
          </h1>

          {lead && (
            <p className="hero-rise max-w-xl text-lead text-mist [--hero-delay:260ms]">{lead}</p>
          )}

          {availability && (
            <p className="hero-rise flex items-center gap-4 text-sm font-medium text-ivory [--hero-delay:300ms]">
              <span
                aria-hidden="true"
                className="hero-grow h-px w-10 bg-gold [--hero-delay:700ms]"
              />
              {availability}
            </p>
          )}

          <div className="hero-rise flex flex-wrap items-center gap-x-8 gap-y-4 [--hero-delay:340ms]">
            <ButtonLink href="/#projets" variant="accent">
              Découvrir mes projets
            </ButtonLink>
            <TextLink href="/#contact" tone="dark" arrow>
              Me contacter
            </TextLink>
          </div>

          <p className="hero-rise text-eyebrow font-medium text-mist uppercase [--hero-delay:420ms]">
            Rigueur · Créativité · Intégrité
          </p>
        </div>
      </div>

      <HeroWave />
    </section>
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
