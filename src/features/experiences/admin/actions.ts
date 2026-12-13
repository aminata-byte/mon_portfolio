"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { requireAdmin } from "@/lib/auth/admin";
import type { ExperienceFormState } from "./limits";
import { parseExperienceForm } from "./schemas";
import {
  ExperienceNotFoundError,
  createExperience,
  deleteExperience,
  setExperiencePublished,
  updateExperience,
} from "./service";

const LIST = "/admin/experiences";

function failure(error: unknown): ExperienceFormState {
  if (error instanceof ExperienceNotFoundError) {
    return { status: "error", message: error.message, fieldErrors: {} };
  }
  console.error("[cms/experiences] échec", error instanceof Error ? error.name : "inconnu");
  return {
    status: "error",
    message: "L'enregistrement a échoué. Réessayez dans un instant.",
    fieldErrors: {},
  };
}

export async function createExperienceAction(
  _previous: ExperienceFormState,
  form: FormData,
): Promise<ExperienceFormState> {
  await requireAdmin();
  const parsed = parseExperienceForm(form);
  if (!parsed.success) {
    return { status: "error", message: "Vérifiez le formulaire.", fieldErrors: parsed.fieldErrors };
  }
  let id: string;
  try {
    ({ id } = await createExperience(parsed.data));
  } catch (error) {
    return failure(error);
  }
  // Non publiée : rien de public à invalider.
  redirect(`${LIST}/${id}?cree=1`);
}

export async function updateExperienceAction(
  id: string,
  _previous: ExperienceFormState,
  form: FormData,
): Promise<ExperienceFormState> {
  await requireAdmin();
  const parsed = parseExperienceForm(form);
  if (!parsed.success) {
    return { status: "error", message: "Vérifiez le formulaire.", fieldErrors: parsed.fieldErrors };
  }
  try {
    await updateExperience(id, parsed.data);
  } catch (error) {
    return failure(error);
  }
  updateTag(CACHE_TAGS.experiences);
  refresh();
  return { status: "success", message: "Expérience enregistrée." };
}

export async function setExperiencePublishedAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  try {
    await setExperiencePublished(id, form.get("isPublished") === "true");
  } catch (error) {
    if (!(error instanceof ExperienceNotFoundError)) throw error;
  }
  updateTag(CACHE_TAGS.experiences);
  refresh();
}

export async function deleteExperienceAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  if (form.get("confirm") !== "on") redirect(`${LIST}/${id}?suppression=confirmer`);
  try {
    await deleteExperience(id);
  } catch (error) {
    if (!(error instanceof ExperienceNotFoundError)) throw error;
  }
  updateTag(CACHE_TAGS.experiences);
  redirect(`${LIST}?supprime=1`);
}
