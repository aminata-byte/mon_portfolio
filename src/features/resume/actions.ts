"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { requireAdmin } from "@/lib/auth/admin";
import { UploadError } from "@/features/media/service";
import type { ResumeFormState } from "./limits";
import { resumeFileFrom } from "./schemas";
import { ResumeNotFoundError, replaceResume, setResumeActive } from "./service";

export async function replaceResumeAction(
  _previous: ResumeFormState,
  form: FormData,
): Promise<ResumeFormState> {
  await requireAdmin();
  const file = resumeFileFrom(form);
  if (!file) return { status: "error", message: "Choisissez un fichier PDF." };
  try {
    await replaceResume(file);
  } catch (error) {
    if (error instanceof UploadError) return { status: "error", message: error.message };
    console.error("[cms/cv] échec", error instanceof Error ? error.name : "inconnu");
    return { status: "error", message: "L'envoi a échoué. Réessayez dans un instant." };
  }
  updateTag(CACHE_TAGS.resume);
  return { status: "success", message: "CV remplacé : la nouvelle version est en ligne." };
}

export async function setResumeActiveAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  const isActive = form.get("isActive") === "true";
  try {
    await setResumeActive(id, isActive);
  } catch (error) {
    if (error instanceof ResumeNotFoundError) redirect("/admin/documents");
    throw error;
  }
  updateTag(CACHE_TAGS.resume);
  redirect(`/admin/documents?statut=${isActive ? "publie" : "retire"}`);
}
