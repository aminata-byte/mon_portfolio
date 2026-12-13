import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNotice, AdminPageHeader } from "@/components/admin/page-header";
import { ButtonLink } from "@/components/ui/button";
import { PROJECT_STATUS_LABELS } from "@/features/dashboard/labels";
import { countProjectsByStatus, listProjectsForAdmin } from "@/features/projects/admin/queries";
import type { ProjectStatus } from "@/generated/prisma/enums";
import { requireAdmin } from "@/lib/auth/admin";
import { formatDateTime } from "@/lib/utils/dates";
import { cx } from "@/lib/utils/cx";

export const metadata: Metadata = {
  title: "Projets — Administration",
  robots: { index: false, follow: false },
};

/** Filtre d'URL lisible (?statut=publie) ↔ statut en base. */
const STATUS_FILTERS: { param: string; status: ProjectStatus; label: string }[] = [
  { param: "publie", status: "PUBLISHED", label: "Publiés" },
  { param: "brouillon", status: "DRAFT", label: "Brouillons" },
  { param: "archive", status: "ARCHIVED", label: "Archivés" },
];

export default function AdminProjectsPage({ searchParams }: PageProps<"/admin/projets">) {
  return (
    <div className="flex max-w-6xl flex-col gap-8">
      <AdminPageHeader
        eyebrow="Contenus"
        title="Projets"
        description="Créez, modifiez et publiez les projets présentés sur le site."
        actions={<ButtonLink href="/admin/projets/nouveau">Nouveau projet</ButtonLink>}
      />
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement des projets…
          </p>
        }
      >
        <ProjectsTable searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function ProjectsTable({ searchParams }: Pick<PageProps<"/admin/projets">, "searchParams">) {
  await requireAdmin();
  const params = await searchParams;
  const statutParam = first(params.statut);
  const query = first(params.q)?.trim() ?? "";
  const filter = STATUS_FILTERS.find((item) => item.param === statutParam);

  const [projects, counts] = await Promise.all([
    listProjectsForAdmin({ status: filter?.status, query }),
    countProjectsByStatus(),
  ]);
  const total = counts.DRAFT + counts.PUBLISHED + counts.ARCHIVED;

  const hrefFor = (param?: string) => {
    const search = new URLSearchParams();
    if (param) search.set("statut", param);
    if (query) search.set("q", query);
    const value = search.toString();
    return value ? `/admin/projets?${value}` : "/admin/projets";
  };

  return (
    <div className="flex flex-col gap-6">
      {first(params.supprime) === "1" && <AdminNotice tone="success">Projet supprimé.</AdminNotice>}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <nav aria-label="Filtrer par statut">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {[
              { param: undefined, label: "Tous", count: total },
              ...STATUS_FILTERS.map((item) => ({
                param: item.param,
                label: item.label,
                count: counts[item.status],
              })),
            ].map((item) => {
              const current = item.param === filter?.param;
              return (
                <li key={item.label}>
                  <Link
                    href={hrefFor(item.param)}
                    aria-current={current ? "page" : undefined}
                    className={cx(
                      "border-b-2 pb-1 transition-colors",
                      current
                        ? "border-gold font-medium text-ink"
                        : "border-transparent text-ink-muted hover:text-ink",
                    )}
                  >
                    {item.label} <span className="text-ink-muted">({item.count})</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <form role="search" className="flex items-end gap-3" action="/admin/projets">
          {filter && <input type="hidden" name="statut" value={filter.param} />}
          <div className="flex flex-col gap-1">
            <label htmlFor="q" className="text-sm font-medium text-ink">
              Rechercher un titre
            </label>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={query}
              maxLength={100}
              className="w-64 max-w-full border border-ink/25 bg-ivory px-3 py-2 text-sm text-ink hover:border-ink/50"
            />
          </div>
          <button
            type="submit"
            className="min-h-10 border border-ink px-4 text-sm text-ink transition-colors hover:bg-ink hover:text-ivory"
          >
            Rechercher
          </button>
        </form>
      </div>

      {projects.length === 0 ? (
        <p className="border-t border-ink/15 pt-6 text-sm text-ink-muted">
          {total === 0
            ? "Aucun projet pour l'instant. Créez le premier avec « Nouveau projet »."
            : "Aucun projet ne correspond à ce filtre."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
            <caption className="sr-only">Liste des projets</caption>
            <thead>
              <tr className="border-y border-ink text-xs tracking-wide text-ink-muted uppercase">
                <th scope="col" className="py-3 pr-4 font-medium">
                  Titre
                </th>
                <th scope="col" className="py-3 pr-4 font-medium">
                  Statut
                </th>
                <th scope="col" className="py-3 pr-4 font-medium">
                  Mise en avant
                </th>
                <th scope="col" className="py-3 pr-4 font-medium">
                  Modifié le
                </th>
                <th scope="col" className="py-3 font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="border-b border-ink/15 align-baseline">
                  <th scope="row" className="py-3 pr-4 font-normal">
                    <Link
                      href={`/admin/projets/${project.id}`}
                      className="font-medium text-ink underline-offset-4 hover:underline hover:decoration-gold"
                    >
                      {project.title}
                    </Link>
                    {!project.hasCover && (
                      <span className="block text-xs text-ink-muted">Sans image</span>
                    )}
                  </th>
                  <td className="py-3 pr-4">
                    <span
                      className={cx(
                        "text-xs font-medium tracking-wide uppercase",
                        project.status === "PUBLISHED" ? "text-gold-deep" : "text-ink-muted",
                      )}
                    >
                      {PROJECT_STATUS_LABELS[project.status]}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-ink-muted">{project.featured ? "Oui" : "Non"}</td>
                  <td className="py-3 pr-4 text-ink-muted">
                    <time dateTime={project.updatedAt.toISOString()}>
                      {formatDateTime(project.updatedAt)}
                    </time>
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <Link
                      href={`/admin/projets/${project.id}`}
                      className="text-ink underline decoration-gold underline-offset-4 hover:decoration-ink"
                    >
                      Modifier<span className="sr-only"> {project.title}</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
