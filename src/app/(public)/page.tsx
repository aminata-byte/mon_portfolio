import type { Metadata } from "next";
import { Suspense } from "react";
import { Hero } from "@/components/public/hero";
import { SectionLoading, SectionShell } from "@/components/public/section-shell";
import { EducationList } from "@/features/education/components/education-list";
import { ExperiencesList } from "@/features/experiences/components/experiences-list";
import { ProjectsList } from "@/features/projects/components/projects-list";
import { ContactForm } from "@/features/messages/components/contact-form";
import { AboutBio } from "@/features/settings/components/about-bio";
import { ContactDetails } from "@/features/settings/components/contact-details";
import { SkillsList } from "@/features/skills/components/skills-list";
import { ResumeDownload } from "@/features/resume/components/resume-download";
import { getPublicHero, getSeoSettings } from "@/features/settings/queries";
import { defaultOpenGraph } from "@/lib/site";
import { reveal } from "@/components/motion/reveal-attrs";

/**
 * Accueil one-page : Hero (PUB-01) puis sections alimentées par la base (PUB-02).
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

async function HeroWithContent() {
  const { lead, availability } = await getPublicHero();
  return <Hero eyebrow={HERO_EYEBROW} lead={lead} availability={availability} />;
}

const VALUES = ["Rigueur", "Créativité", "Intégrité"] as const;

export default function Home() {
  return (
    <>
      <Suspense fallback={<Hero eyebrow={HERO_EYEBROW} />}>
        <HeroWithContent />
      </Suspense>

      <SectionShell id="a-propos" tone="ivory" eyebrow="À propos" title="Présentation">
        <div {...reveal("up")} className="flex flex-col gap-12 lg:gap-16">
          <Suspense fallback={<SectionLoading />}>
            <AboutBio />
          </Suspense>
          <Suspense fallback={null}>
            <ResumeDownload variant="button" />
          </Suspense>
        </div>
        <ul {...reveal("stagger")} className="grid border-t border-ink sm:grid-cols-3">
          {VALUES.map((value) => (
            <li
              key={value}
              className="border-b border-ink/15 py-6 font-serif text-h3 sm:border-b-0 sm:border-l sm:px-8 sm:first:border-l-0 sm:first:pl-0"
            >
              {value}
            </li>
          ))}
        </ul>
      </SectionShell>

      <SectionShell
        id="competences"
        tone="navy"
        eyebrow="Compétences"
        title="Technologies et méthodes"
      >
        <Suspense fallback={<SectionLoading dark />}>
          <SkillsList />
        </Suspense>
      </SectionShell>

      <SectionShell id="projets" tone="beige" eyebrow="Projets" title="Réalisations">
        <Suspense fallback={<SectionLoading />}>
          <ProjectsList />
        </Suspense>
      </SectionShell>

      <SectionShell
        id="experiences"
        tone="ivory"
        eyebrow="Expériences"
        title="Parcours professionnel"
      >
        <Suspense fallback={<SectionLoading />}>
          <ExperiencesList />
        </Suspense>
      </SectionShell>

      <SectionShell id="formation" tone="beige" eyebrow="Formation" title="Parcours académique">
        <Suspense fallback={<SectionLoading />}>
          <EducationList />
        </Suspense>
      </SectionShell>

      <SectionShell id="contact" tone="navy" eyebrow="Contact" title="Échangeons sur votre projet">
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
