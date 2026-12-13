import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminNotice } from "@/components/admin/page-header";
import { PROJECT_STATUS_LABELS } from "@/features/dashboard/labels";
import { ProjectArticle } from "@/features/projects/components/project-article";
import { getProjectPreview } from "@/features/projects/admin/queries";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Aperçu du projet — Administration",
  robots: { index: false, follow: false },
};

/** Aperçu d'un projet quel que soit son statut, avec le rendu exact de la page publique. */
export default function ProjectPreviewPage({ params }: PageProps<"/admin/projets/[id]/apercu">) {
  return (
    <Suspense
      fallback={
        <p role="status" className="text-sm text-ink-muted">
          Chargement de l&apos;aperçu…
        </p>
      }
    >
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: Pick<PageProps<"/admin/projets/[id]/apercu">, "params">) {
  await requireAdmin();
  const { id } = await params;
  const project = await getProjectPreview(id);
  if (!project) notFound();
  return (
    <div className="-mx-4 flex flex-col gap-6 sm:-mx-8 lg:-mx-12">
      <div className="px-4 sm:px-8 lg:px-12">
        <AdminNotice tone="info">
          Aperçu — statut : {PROJECT_STATUS_LABELS[project.status]}.
          {project.status === "PUBLISHED"
            ? " Cette page est visible sur le site."
            : " Cette page n'est pas visible sur le site tant que le projet n'est pas publié."}
        </AdminNotice>
      </div>
      <div className="border-y border-ink/15">
        <ProjectArticle
          project={project}
          backHref={`/admin/projets/${project.id}`}
          backLabel="Retour à la modification"
        />
      </div>
    </div>
  );
}
