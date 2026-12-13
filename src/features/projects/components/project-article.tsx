import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClasses } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/section-intro";
import type { PublicProjectDetail } from "../queries";
import { reveal } from "@/components/motion/reveal-attrs";

/** Découpe un texte brut en paragraphes (lignes vides). Rendu échappé par React. */
function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Rendu d'un projet : page publique et aperçu du CMS (même composant, pas de divergence).
 */
export function ProjectArticle({
  project,
  backHref = "/#projets",
  backLabel = "Tous les projets",
}: {
  project: PublicProjectDetail;
  backHref?: string;
  backLabel?: string;
}) {
  const hasLinks = Boolean(project.demoUrl || project.repositoryUrl);
  return (
    <article>
      <header className="bg-ivory">
        <div className="container-page flex flex-col gap-8 pt-12 pb-16 sm:pt-16">
          <nav aria-label="Fil d'Ariane">
            <Link
              href={backHref}
              className="text-sm text-ink-muted underline decoration-gold underline-offset-[6px] hover:text-ink"
            >
              <span aria-hidden="true">← </span>
              {backLabel}
            </Link>
          </nav>
          <div className="flex max-w-3xl flex-col gap-6">
            <Eyebrow>
              {project.categories.length > 0 ? project.categories.join(" · ") : "Projet"}
            </Eyebrow>
            {/* En haut de page : animation CSS immédiate, sans attendre l'hydratation. */}
            <h1 className="hero-rise text-h1 [--hero-delay:80ms]">{project.title}</h1>
            <p className="hero-rise text-lead text-ink-muted [--hero-delay:200ms]">
              {project.excerpt}
            </p>
          </div>
        </div>
      </header>

      {project.cover && (
        <div className="bg-ivory">
          <div className="container-page pb-16">
            <Image
              src={project.cover.url}
              alt={project.cover.alt}
              width={project.cover.width ?? 1600}
              height={project.cover.height ?? 1000}
              sizes="(min-width: 1216px) 1216px, 100vw"
              priority
              unoptimized
              className="hero-unveil w-full border border-ink/10 [--hero-delay:300ms]"
            />
          </div>
        </div>
      )}

      <div className="bg-ivory">
        <div className="container-page grid gap-14 border-t border-ink/15 py-16 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-20">
          <div className="flex max-w-2xl flex-col gap-12">
            <ProjectBlock title="Le projet">
              {paragraphs(project.description).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </ProjectBlock>
            {project.context && (
              <ProjectBlock title="Contexte">
                {paragraphs(project.context).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </ProjectBlock>
            )}
            {project.role && (
              <ProjectBlock title="Rôle et contribution">
                {paragraphs(project.role).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </ProjectBlock>
            )}
          </div>

          <aside
            aria-label="Informations du projet"
            {...reveal("up")}
            className="flex flex-col gap-10 [--reveal-delay:150ms]"
          >
            {project.technologies.length > 0 && (
              <div className="flex flex-col gap-4">
                <h2 className="border-t border-ink pt-4 font-sans text-eyebrow font-medium uppercase">
                  Technologies
                </h2>
                <ul className="flex flex-col">
                  {project.technologies.map((name) => (
                    <li key={name} className="border-b border-ink/10 py-2.5 last:border-b-0">
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {hasLinks && (
              <div className="flex flex-col gap-4">
                <h2 className="border-t border-ink pt-4 font-sans text-eyebrow font-medium uppercase">
                  Liens
                </h2>
                <div className="flex flex-col items-start gap-3">
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClasses("primary")}
                    >
                      Voir la démo<span className="sr-only"> (nouvel onglet)</span>
                      <span aria-hidden="true"> ↗</span>
                    </a>
                  )}
                  {project.repositoryUrl && (
                    <a
                      href={project.repositoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClasses("outline")}
                    >
                      Code source<span className="sr-only"> (nouvel onglet)</span>
                      <span aria-hidden="true"> ↗</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </article>
  );
}

function ProjectBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section {...reveal("up")} className="flex flex-col gap-4">
      <h2 className="text-h3">{title}</h2>
      <div className="flex flex-col gap-4 text-ink-muted">{children}</div>
    </section>
  );
}
