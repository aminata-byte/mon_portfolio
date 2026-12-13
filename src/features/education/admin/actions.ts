"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { requireAdmin } from "@/lib/auth/admin";
import type { EducationFormState } from "./limits";
import { parseEducationForm } from "./schemas";
import {
  EducationNotFoundError,
  createEducation,
  deleteEducation,
  setEducationPublished,
  updateEducation,
} from "./service";

const LIST = "/admin/formations";

function failure(error: unknown): EducationFormState {
  if (error instanceof EducationNotFoundError) {
    return { status: "error", message: error.message, fieldErrors: {} };
  }
  console.error("[cms/formations] échec", error instanceof Error ? error.name : "inconnu");
  return {
    status: "error",
    message: "L'enregistrement a échoué. Réessayez dans un instant.",
    fieldErrors: {},
  };
}

export async function createEducationAction(
  _previous: EducationFormState,
  form: FormData,
): Promise<EducationFormState> {
  await requireAdmin();
  const parsed = parseEducationForm(form);
  if (!parsed.success) {
    return { status: "error", message: "Vérifiez le formulaire.", fieldErrors: parsed.fieldErrors };
  }
  let id: string;
  try {
    ({ id } = await createEducation(parsed.data));
  } catch (error) {
    return failure(error);
  }
  // Non publiée : rien de public à invalider.
  redirect(`${LIST}/${id}?cree=1`);
}

export async function updateEducationAction(
  id: string,
  _previous: EducationFormState,
  form: FormData,
): Promise<EducationFormState> {
  await requireAdmin();
  const parsed = parseEducationForm(form);
  if (!parsed.success) {
    return { status: "error", message: "Vérifiez le formulaire.", fieldErrors: parsed.fieldErrors };
  }
  try {
    await updateEducation(id, parsed.data);
  } catch (error) {
    return failure(error);
  }
  updateTag(CACHE_TAGS.education);
  refresh();
  return { status: "success", message: "Formation enregistrée." };
}

export async function setEducationPublishedAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  try {
    await setEducationPublished(id, form.get("isPublished") === "true");
  } catch (error) {
    if (!(error instanceof EducationNotFoundError)) throw error;
  }
  updateTag(CACHE_TAGS.education);
  refresh();
}

export async function deleteEducationAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  if (form.get("confirm") !== "on") redirect(`${LIST}/${id}?suppression=confirmer`);
  try {
    await deleteEducation(id);
  } catch (error) {
    if (!(error instanceof EducationNotFoundError)) throw error;
  }
  updateTag(CACHE_TAGS.education);
  redirect(`${LIST}?supprime=1`);
}
