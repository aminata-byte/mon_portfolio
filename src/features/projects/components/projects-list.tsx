import Image from "next/image";
import Link from "next/link";
import { SectionEmpty } from "@/components/public/section-shell";
import { getPublishedProjects, type PublicProject } from "../queries";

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
        {main.map((project) => (
          <li key={project.id}>
            <ProjectItem project={project} />
          </li>
        ))}
      </ul>
      {secondary.length > 0 && <OtherProjects projects={secondary} />}
    </div>
  );
}

/** Projets secondaires : liste compacte, alignée sur la grille, sans carte. */
function OtherProjects({ projects }: { projects: PublicProject[] }) {
  return (
    <section aria-labelledby="titre-autres-projets" className="flex flex-col gap-6">
      <h3
        id="titre-autres-projets"
        className="font-sans text-eyebrow font-medium text-gold-deep uppercase"
      >
        Autres projets
      </h3>
      <ul className="grid border-t border-ink/15 md:grid-cols-2 md:gap-x-12">
        {projects.map((project) => (
          <li
            key={project.id}
            className="flex flex-col gap-1 border-b border-ink/15 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
          >
            <div className="flex flex-col gap-1">
              <Link
                href={`/projets/${project.slug}`}
                className="font-medium text-ink underline-offset-[6px] hover:underline hover:decoration-gold"
              >
                {project.title}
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
    </section>
  );
}

function ProjectItem({ project }: { project: PublicProject }) {
  return (
    <article className="flex h-full flex-col gap-5 border-t border-ink/15 pt-6">
      {project.cover && (
        <Image
          src={project.cover.url}
          alt={project.cover.alt}
          width={project.cover.width ?? 1200}
          height={project.cover.height ?? 750}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="aspect-[5/2] w-full border border-ink/10 object-cover object-top"
          unoptimized
        />
      )}

      {project.categories.length > 0 && (
        <p className="text-eyebrow font-medium text-gold-deep uppercase">
          {project.categories.join(" · ")}
        </p>
      )}

      <h3 className="text-h3">
        <Link
          href={`/projets/${project.slug}`}
          className="underline-offset-[6px] transition-colors hover:underline hover:decoration-gold"
        >
          {project.title}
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
