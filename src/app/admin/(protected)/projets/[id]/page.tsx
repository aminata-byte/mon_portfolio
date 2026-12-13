import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminNotice, AdminPageHeader } from "@/components/admin/page-header";
import { Button, buttonClasses } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { PROJECT_STATUS_LABELS } from "@/features/dashboard/labels";
import {
  deleteProjectAction,
  setProjectStatusAction,
  updateProjectAction,
} from "@/features/projects/admin/actions";
import { ProjectForm } from "@/features/projects/admin/components/project-form";
import { getProjectForEdit, getProjectFormOptions } from "@/features/projects/admin/queries";
import type { ProjectStatus } from "@/generated/prisma/enums";
import { requireAdmin } from "@/lib/auth/admin";
import { formatDateTime } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Modifier un projet — Administration",
  robots: { index: false, follow: false },
};

const STATUS_NOTICES: Record<string, string> = {
  published: "Projet publié : il est visible sur le site.",
  draft: "Projet repassé en brouillon : il n'est plus visible sur le site.",
  archived: "Projet archivé : il n'est plus visible sur le site.",
};

export default function EditProjectPage({
  params,
  searchParams,
}: PageProps<"/admin/projets/[id]">) {
  return (
    <div className="flex max-w-6xl flex-col gap-8">
      <TextLink href="/admin/projets" className="self-start">
        <span aria-hidden="true">← </span>Tous les projets
      </TextLink>
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement du projet…
          </p>
        }
      >
        <EditProject params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function EditProject({ params, searchParams }: PageProps<"/admin/projets/[id]">) {
  await requireAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [project, options] = await Promise.all([getProjectForEdit(id), getProjectFormOptions()]);
  if (!project) notFound();

  const statusNotice = STATUS_NOTICES[first(query.statut) ?? ""];
  const updateAction = updateProjectAction.bind(null, project.id);
  const statusAction = setProjectStatusAction.bind(null, project.id);
  const deleteAction = deleteProjectAction.bind(null, project.id);

  return (
    <>
      <AdminPageHeader
        eyebrow={`Projet · ${PROJECT_STATUS_LABELS[project.status]}`}
        title={project.title}
        description={
          <>
            Modifié le{" "}
            <time dateTime={project.updatedAt.toISOString()}>
              {formatDateTime(project.updatedAt)}
            </time>
            {project.publishedAt && (
              <>
                {" · "}publié pour la première fois le{" "}
                <time dateTime={project.publishedAt.toISOString()}>
                  {formatDateTime(project.publishedAt)}
                </time>
              </>
            )}
          </>
        }
        actions={
          <>
            <Link href={`/admin/projets/${project.id}/apercu`} className={buttonClasses("outline")}>
              Aperçu
            </Link>
            {project.status === "PUBLISHED" && (
              <a
                href={`/projets/${project.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses("outline")}
              >
                Voir en ligne<span className="sr-only"> (nouvel onglet)</span>
              </a>
            )}
          </>
        }
      />

      {first(query.cree) === "1" && (
        <AdminNotice tone="success">
          Brouillon créé. Vérifiez l&apos;aperçu puis publiez-le quand il est prêt.
        </AdminNotice>
      )}
      {statusNotice && <AdminNotice tone="success">{statusNotice}</AdminNotice>}
      {first(query.suppression) === "confirmer" && (
        <AdminNotice tone="error">
          Cochez la case de confirmation pour supprimer le projet.
        </AdminNotice>
      )}

      <section
        aria-labelledby="titre-publication"
        className="flex flex-col gap-4 border-y border-ink/15 py-6"
      >
        <h2
          id="titre-publication"
          className="text-xs font-medium tracking-[0.2em] text-ink-muted uppercase"
        >
          Publication
        </h2>
        <p className="text-sm text-ink">
          Statut actuel :{" "}
          <strong className="font-medium">{PROJECT_STATUS_LABELS[project.status]}</strong>
          {project.status === "PUBLISHED" ? " — visible sur le site." : " — invisible sur le site."}
        </p>
        <div className="flex flex-wrap gap-3">
          {project.status !== "PUBLISHED" && (
            <StatusButton action={statusAction} status="PUBLISHED" label="Publier" primary />
          )}
          {project.status !== "DRAFT" && (
            <StatusButton action={statusAction} status="DRAFT" label="Repasser en brouillon" />
          )}
          {project.status !== "ARCHIVED" && (
            <StatusButton action={statusAction} status="ARCHIVED" label="Archiver" />
          )}
        </div>
        <p className="text-xs text-ink-muted">
          Enregistrez vos modifications avant de changer le statut.
        </p>
      </section>

      <ProjectForm
        action={updateAction}
        technologies={options.technologies}
        categories={options.categories}
        submitLabel="Enregistrer les modifications"
        defaults={project}
      />

      <section
        aria-labelledby="titre-suppression"
        className="flex flex-col gap-4 border-t border-danger/40 pt-6"
      >
        <h2
          id="titre-suppression"
          className="text-xs font-medium tracking-[0.2em] text-danger uppercase"
        >
          Supprimer le projet
        </h2>
        <p className="text-sm text-ink-muted">
          Suppression définitive, sans retour possible. Pour simplement le masquer du site, préférez
          « Archiver ».
        </p>
        <form action={deleteAction} className="flex flex-col items-start gap-4">
          <label className="flex items-center gap-3 text-sm text-ink">
            <input type="checkbox" name="confirm" required className="size-4 accent-danger" />
            Je confirme la suppression définitive de « {project.title} »
          </label>
          <button
            type="submit"
            className="min-h-11 border border-danger px-6 text-sm font-medium text-danger transition-colors hover:bg-danger hover:text-ivory"
          >
            Supprimer définitivement
          </button>
        </form>
      </section>
    </>
  );
}

function StatusButton({
  action,
  status,
  label,
  primary = false,
}: {
  action: (form: FormData) => Promise<void>;
  status: ProjectStatus;
  label: string;
  primary?: boolean;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="status" value={status} />
      <Button type="submit" variant={primary ? "primary" : "outline"}>
        {label}
      </Button>
    </form>
  );
}
