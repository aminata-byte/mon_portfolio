import Image from "next/image";
import Link from "next/link";
import { cx } from "@/lib/utils/cx";
import { SectionEmpty } from "@/components/public/section-shell";
import { getPublishedProjects, type PublicProject } from "../queries";
import { reveal } from "@/components/motion/reveal-attrs";

export async function ProjectsList() {
  const projects = await getPublishedProjects();
  if (projects.length === 0) {
    return <SectionEmpty>Les projets seront présentés ici une fois publiés.</SectionEmpty>;
  }
  const featured = projects.filter((project) => project.featured);
  const others = projects.filter((project) => !project.featured);
  // Sans projet mis en avant, tous les projets sont présentés en détail.
  const main = featured.length > 0 ? featured : others;
  const secondary = featured.length > 0 ? others : [];

  return (
    <div className="flex flex-col gap-16">
      <ul className="grid gap-x-12 gap-y-14 md:grid-cols-2">
        {main.map((project, index) => (
          // Deuxième colonne légèrement décalée : les deux projets d'une rangée arrivent en cascade.
          <li
            key={project.id}
            {...reveal("up")}
            className={index % 2 === 1 ? "md:[--reveal-delay:140ms]" : undefined}
          >
            <ProjectItem project={project} />
          </li>
        ))}
      </ul>
      {secondary.length > 0 && <OtherProjects projects={secondary} />}
    </div>
  );
}

/**
 * Projets secondaires : grille avec capture pour ceux qui en ont une,
 * puis liste compacte (sans image) pour les autres.
 */
function OtherProjects({ projects }: { projects: PublicProject[] }) {
  const illustrated = projects.filter((project) => project.cover);
  const textOnly = projects.filter((project) => !project.cover);
  return (
    <section aria-labelledby="titre-autres-projets" className="flex flex-col gap-8">
      <h3
        id="titre-autres-projets"
        className="flex items-center gap-4 font-sans text-eyebrow font-medium text-gold-deep uppercase"
      >
        Autres projets
        <span aria-hidden="true" {...reveal("line")} className="h-px w-12 bg-gold" />
      </h3>
      {illustrated.length > 0 && (
        <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {illustrated.map((project, index) => (
            <li
              key={project.id}
              {...reveal("up")}
              className={cx(
                index % 2 === 1 && "sm:max-lg:[--reveal-delay:120ms]",
                index % 3 === 1 && "lg:[--reveal-delay:120ms]",
                index % 3 === 2 && "lg:[--reveal-delay:240ms]",
              )}
            >
              <article className="group flex h-full flex-col gap-4">
                <ProjectVisual
                  project={project}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                />
                <h4 className="text-lg font-medium text-ink">
                  <Link href={`/projets/${project.slug}`} className="flex items-baseline gap-2">
                    <span className="link-draw">{project.title}</span>
                    <Arrow />
                  </Link>
                </h4>
                <p className="text-sm text-ink-muted">
                  {project.technologies.length > 0
                    ? project.technologies.join(" · ")
                    : project.excerpt}
                </p>
                {project.demoUrl && (
                  <p className="mt-auto text-sm font-medium">
                    <ExternalLink href={project.demoUrl} label={`Voir la démo de ${project.title}`}>
                      Démo
                    </ExternalLink>
                  </p>
                )}
              </article>
            </li>
          ))}
        </ul>
      )}
      {textOnly.length > 0 && (
        <ul
          {...reveal("stagger")}
          className="grid border-t border-ink/15 md:grid-cols-2 md:gap-x-12"
        >
          {textOnly.map((project) => (
            <li
              key={project.id}
              className="flex flex-col gap-1 border-b border-ink/15 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
            >
              <div className="flex flex-col gap-1">
                <Link
                  href={`/projets/${project.slug}`}
                  className="group flex items-baseline gap-2 font-medium text-ink"
                >
                  <span className="link-draw">{project.title}</span>
                  <Arrow />
                </Link>
                <p className="text-sm text-ink-muted">
                  {project.technologies.length > 0
                    ? project.technologies.join(" · ")
                    : project.excerpt}
                </p>
              </div>
              {project.demoUrl && (
                <p className="shrink-0 text-sm font-medium">
                  <ExternalLink href={project.demoUrl} label={`Voir la démo de ${project.title}`}>
                    Démo
                  </ExternalLink>
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Capture du projet, dévoilée au scroll et légèrement zoomée au survol. Rien sans capture. */
function ProjectVisual({ project, sizes }: { project: PublicProject; sizes: string }) {
  if (!project.cover) return null;
  return (
    <div {...reveal("image")} className="overflow-hidden border border-ink/10">
      <Image
        src={project.cover.url}
        alt={project.cover.alt}
        width={project.cover.width ?? 1200}
        height={project.cover.height ?? 750}
        sizes={sizes}
        className="aspect-[5/2] w-full object-cover object-top transition-[scale] duration-700 ease-editorial group-hover:scale-[1.04]"
        unoptimized
      />
    </div>
  );
}

function ProjectItem({ project }: { project: PublicProject }) {
  return (
    <article className="group relative flex h-full flex-col gap-5 border-t border-ink/15 pt-6">
      <ProjectVisual project={project} sizes="(min-width: 768px) 50vw, 100vw" />

      {project.categories.length > 0 && (
        <p className="text-eyebrow font-medium text-gold-deep uppercase">
          {project.categories.join(" · ")}
        </p>
      )}

      <h3 className="text-h3">
        <Link href={`/projets/${project.slug}`} className="flex items-baseline gap-3">
          <span className="link-draw">{project.title}</span>
          <Arrow />
        </Link>
      </h3>
      <p className="text-ink-muted">{project.excerpt}</p>

      {project.technologies.length > 0 && (
        <p className="text-sm">
          <span className="sr-only">Technologies : </span>
          {project.technologies.join(" · ")}
        </p>
      )}

      {(project.demoUrl || project.repositoryUrl) && (
        <p className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-2 text-sm font-medium">
          {project.demoUrl && (
            <ExternalLink href={project.demoUrl} label={`Voir la démo de ${project.title}`}>
              Démo
            </ExternalLink>
          )}
          {project.repositoryUrl && (
            <ExternalLink href={project.repositoryUrl} label={`Voir le code de ${project.title}`}>
              Code source
            </ExternalLink>
          )}
        </p>
      )}
    </article>
  );
}

/** Flèche qui glisse au survol de la carte ou du lien (décorative). */
function Arrow() {
  return (
    <span
      aria-hidden="true"
      className="text-gold-deep transition-transform duration-500 ease-editorial group-hover:translate-x-1.5"
    >
      →
    </span>
  );
}

function ExternalLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (nouvel onglet)`}
      className="underline decoration-gold underline-offset-[6px] transition-colors hover:decoration-ink"
    >
      {children}
      <span aria-hidden="true"> ↗</span>
    </a>
  );
}
