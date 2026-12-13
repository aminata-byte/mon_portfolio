"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { CACHE_TAGS, projectTag } from "@/lib/cache/tags";
import { requireAdmin } from "@/lib/auth/admin";
import { UploadError } from "@/features/media/service";
import type { ProjectFormState } from "./limits";
import { isProjectStatus } from "./queries";
import { coverFileFrom, parseProjectForm } from "./schemas";
import {
  ProjectNotFoundError,
  ProjectSlugTakenError,
  createProject,
  deleteProject,
  setProjectStatus,
  updateProject,
} from "./service";

/** Le site public relit les projets (liste, détail, sitemap) après chaque mutation. */
function invalidatePublicProjects(...slugs: string[]): void {
  updateTag(CACHE_TAGS.projects);
  for (const slug of new Set(slugs)) updateTag(projectTag(slug));
}

function failure(error: unknown): ProjectFormState {
  if (error instanceof ProjectSlugTakenError) {
    return {
      status: "error",
      message: "Vérifiez le formulaire.",
      fieldErrors: { slug: error.message },
    };
  }
  if (error instanceof UploadError) {
    return { status: "error", message: "Image refusée.", fieldErrors: { cover: error.message } };
  }
  if (error instanceof ProjectNotFoundError) {
    return { status: "error", message: error.message, fieldErrors: {} };
  }
  // Détail technique gardé côté serveur ; message neutre pour l'interface.
  console.error("[cms/projets] échec", error instanceof Error ? error.name : "inconnu");
  return {
    status: "error",
    message: "L'enregistrement a échoué. Réessayez dans un instant.",
    fieldErrors: {},
  };
}

export async function createProjectAction(
  _previous: ProjectFormState,
  form: FormData,
): Promise<ProjectFormState> {
  await requireAdmin();
  const parsed = parseProjectForm(form);
  if (!parsed.success) {
    return { status: "error", message: "Vérifiez le formulaire.", fieldErrors: parsed.fieldErrors };
  }
  let id: string;
  try {
    ({ id } = await createProject(parsed.data, coverFileFrom(form)));
  } catch (error) {
    return failure(error);
  }
  // Brouillon : rien de public à invalider.
  redirect(`/admin/projets/${id}?cree=1`);
}

export async function updateProjectAction(
  id: string,
  _previous: ProjectFormState,
  form: FormData,
): Promise<ProjectFormState> {
  await requireAdmin();
  const parsed = parseProjectForm(form);
  if (!parsed.success) {
    return { status: "error", message: "Vérifiez le formulaire.", fieldErrors: parsed.fieldErrors };
  }
  try {
    const { slug, previousSlug } = await updateProject(id, parsed.data, coverFileFrom(form));
    invalidatePublicProjects(slug, previousSlug);
  } catch (error) {
    return failure(error);
  }
  return { status: "success", message: "Modifications enregistrées." };
}

export async function setProjectStatusAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  const status = form.get("status");
  if (!isProjectStatus(status)) throw new Error("Statut invalide.");
  const { slug } = await setProjectStatus(id, status);
  invalidatePublicProjects(slug);
  redirect(`/admin/projets/${id}?statut=${status.toLowerCase()}`);
}

export async function deleteProjectAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  if (form.get("confirm") !== "on") redirect(`/admin/projets/${id}?suppression=confirmer`);
  const { slug } = await deleteProject(id);
  invalidatePublicProjects(slug);
  redirect("/admin/projets?supprime=1");
}
