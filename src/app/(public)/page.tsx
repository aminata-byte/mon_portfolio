import type { Metadata } from "next";
import { Suspense } from "react";
import { reveal } from "@/components/motion/reveal-attrs";
import { Hero, type HeroFact } from "@/components/public/hero";
import { SectionLoading, SectionNumber, SectionShell } from "@/components/public/section-shell";
import { SectionIntro } from "@/components/ui/section-intro";
import { educationTitle } from "@/features/education/display";
import { EducationList } from "@/features/education/components/education-list";
import { getPublishedEducation } from "@/features/education/queries";
import { ExperiencesList } from "@/features/experiences/components/experiences-list";
import { ProjectsList } from "@/features/projects/components/projects-list";
import { ContactForm } from "@/features/messages/components/contact-form";
import { AboutBio } from "@/features/settings/components/about-bio";
import { ContactDetails } from "@/features/settings/components/contact-details";
import { SkillsList } from "@/features/skills/components/skills-list";
import { ResumeDownload } from "@/features/resume/components/resume-download";
import {
  getPublicContactSettings,
  getPublicHero,
  getSeoSettings,
} from "@/features/settings/queries";
import { defaultOpenGraph } from "@/lib/site";

/**
 * Accueil one-page : Hero (PUB-01) puis sections numérotées alimentées par la base (PUB-02).
 * Seuls les contenus publiés / visibles sont lus. Textes du Hero et référencement : CMS-05.
 */

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoSettings();
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: "/" },
    openGraph: { ...defaultOpenGraph, title: seo.title, description: seo.description, url: "/" },
  };
}

const HERO_EYEBROW = "Aminata Diane · Développeuse web junior";

/** Faits du Hero : uniquement des données réelles (paramètres et formation publiés). */
async function HeroWithContent() {
  const [{ lead, availability }, { location }, education] = await Promise.all([
    getPublicHero(),
    getPublicContactSettings(),
    getPublishedEducation(),
  ]);
  const degree = education.find((item) => item.kind === "DEGREE");
  const facts: HeroFact[] = [];
  if (location) facts.push({ label: "Basée à", value: location });
  if (degree) facts.push({ label: "Formation", value: educationTitle(degree) });
  if (availability) facts.push({ label: "Recherche", value: availability });
  return <Hero eyebrow={HERO_EYEBROW} lead={lead} facts={facts} />;
}

const VALUES = ["Rigueur", "Créativité", "Intégrité"] as const;
const NUMERALS = ["I", "II", "III"] as const;

export default function Home() {
  return (
    <>
      <Suspense fallback={<Hero eyebrow={HERO_EYEBROW} />}>
        <HeroWithContent />
      </Suspense>

      <SectionShell id="a-propos" tone="ivory" index="01" eyebrow="À propos" title="Présentation">
        <div {...reveal("up")} className="flex flex-col gap-10">
          <Suspense fallback={<SectionLoading />}>
            <AboutBio />
          </Suspense>
          <Suspense fallback={null}>
            <ResumeDownload variant="button" />
          </Suspense>
        </div>
        <ul {...reveal("stagger")} className="grid border-t border-ink sm:grid-cols-3">
          {VALUES.map((value, index) => (
            <li
              key={value}
              className="flex flex-col gap-3 border-b border-ink/15 py-7 sm:border-b-0 sm:border-l sm:px-8 sm:first:border-l-0 sm:first:pl-0"
            >
              <span aria-hidden="true" className="font-serif text-lg text-gold-deep italic">
                {NUMERALS[index]}
              </span>
              <span className="font-serif text-h3">{value}</span>
            </li>
          ))}
        </ul>
      </SectionShell>

      <SectionShell
        id="competences"
        tone="navy"
        index="02"
        eyebrow="Compétences"
        title="Technologies et méthodes"
      >
        <Suspense fallback={<SectionLoading dark />}>
          <SkillsList />
        </Suspense>
      </SectionShell>

      <SectionShell
        id="projets"
        tone="beige"
        index="03"
        eyebrow="Projets"
        title="Réalisations"
        layout="stack"
      >
        <Suspense fallback={<SectionLoading />}>
          <ProjectsList />
        </Suspense>
      </SectionShell>

      {/* Parcours : expériences et formation côte à côte, deux sections distinctes (ancres du menu). */}
      <div className="bg-ivory">
        <div className="container-page grid gap-section py-section lg:grid-cols-2 lg:gap-16 xl:gap-24">
          <section
            id="experiences"
            aria-labelledby="titre-experiences"
            className="flex flex-col gap-10"
          >
            <div className="flex flex-col gap-6">
              <SectionNumber index="04" />
              <SectionIntro
                id="titre-experiences"
                eyebrow="Expériences"
                title="Parcours professionnel"
              />
            </div>
            <Suspense fallback={<SectionLoading />}>
              <ExperiencesList />
            </Suspense>
          </section>
          <section
            id="formation"
            aria-labelledby="titre-formation"
            className="flex flex-col gap-10"
          >
            <div className="flex flex-col gap-6">
              <SectionNumber index="05" />
              <SectionIntro id="titre-formation" eyebrow="Formation" title="Parcours académique" />
            </div>
            <Suspense fallback={<SectionLoading />}>
              <EducationList />
            </Suspense>
          </section>
        </div>
      </div>

      <SectionShell
        id="contact"
        tone="navy"
        index="06"
        eyebrow="Contact"
        title="Échangeons sur votre projet"
        layout="stack"
      >
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div {...reveal("up")}>
            <Suspense fallback={<SectionLoading dark />}>
              <ContactDetails />
            </Suspense>
          </div>
          <div {...reveal("up")} className="[--reveal-delay:150ms]">
            <ContactForm />
          </div>
        </div>
      </SectionShell>
    </>
  );
}
