import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { TextLink } from "@/components/ui/text-link";
import { createProjectAction } from "@/features/projects/admin/actions";
import { ProjectForm } from "@/features/projects/admin/components/project-form";
import { getProjectFormOptions } from "@/features/projects/admin/queries";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Nouveau projet — Administration",
  robots: { index: false, follow: false },
};

export default function NewProjectPage() {
  return (
    <div className="flex max-w-6xl flex-col gap-8">
      <TextLink href="/admin/projets" className="self-start">
        <span aria-hidden="true">← </span>Tous les projets
      </TextLink>
      <AdminPageHeader
        eyebrow="Projets"
        title="Nouveau projet"
        description="Le projet est créé en brouillon : vous le publierez quand il sera prêt."
      />
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement du formulaire…
          </p>
        }
      >
        <NewProjectForm />
      </Suspense>
    </div>
  );
}

async function NewProjectForm() {
  await requireAdmin();
  const { technologies, categories } = await getProjectFormOptions();
  return (
    <ProjectForm
      action={createProjectAction}
      technologies={technologies}
      categories={categories}
      submitLabel="Créer le brouillon"
      defaults={{
        title: "",
        slug: "",
        excerpt: "",
        description: "",
        context: "",
        role: "",
        demoUrl: "",
        repositoryUrl: "",
        featured: false,
        sortOrder: 100,
        technologyIds: [],
        categoryIds: [],
        cover: null,
      }}
    />
  );
}
