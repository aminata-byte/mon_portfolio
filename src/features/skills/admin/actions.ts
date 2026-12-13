"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { requireAdmin } from "@/lib/auth/admin";
import type { SkillField, SkillFormState, SkillGroupField } from "./limits";
import { isMoveDirection } from "./order";
import { parseSkillForm, parseSkillGroupForm } from "./schemas";
import {
  SkillGroupNotEmptyError,
  SkillNameTakenError,
  SkillNotFoundError,
  createSkill,
  createSkillGroup,
  deleteSkill,
  deleteSkillGroup,
  moveSkill,
  moveSkillGroup,
  setSkillGroupVisible,
  setSkillVisible,
  updateSkill,
  updateSkillGroup,
} from "./service";

const LIST = "/admin/competences";

/** Le site public relit les compétences ; la page du CMS se réaffiche avec les données fraîches. */
function invalidate(): void {
  updateTag(CACHE_TAGS.skills);
  refresh();
}

function failure<F extends string>(error: unknown, nameField: F): SkillFormState<F> {
  if (error instanceof SkillNameTakenError) {
    const fieldErrors: Partial<Record<F, string>> = {};
    fieldErrors[nameField] = error.message;
    return { status: "error", message: "Vérifiez le formulaire.", fieldErrors };
  }
  if (error instanceof SkillNotFoundError) {
    return { status: "error", message: error.message, fieldErrors: {} };
  }
  console.error("[cms/competences] échec", error instanceof Error ? error.name : "inconnu");
  return {
    status: "error",
    message: "L'enregistrement a échoué. Réessayez dans un instant.",
    fieldErrors: {},
  };
}

// --- Formulaires (useActionState) ---

export async function createSkillGroupAction(
  _previous: SkillFormState<SkillGroupField>,
  form: FormData,
): Promise<SkillFormState<SkillGroupField>> {
  await requireAdmin();
  const parsed = parseSkillGroupForm(form);
  if (!parsed.success) {
    return { status: "error", message: "Vérifiez le formulaire.", fieldErrors: parsed.fieldErrors };
  }
  try {
    await createSkillGroup(parsed.data);
  } catch (error) {
    return failure(error, "name");
  }
  invalidate();
  return { status: "success", message: `Catégorie « ${parsed.data.name} » ajoutée.` };
}

export async function updateSkillGroupAction(
  id: string,
  _previous: SkillFormState<SkillGroupField>,
  form: FormData,
): Promise<SkillFormState<SkillGroupField>> {
  await requireAdmin();
  const parsed = parseSkillGroupForm(form);
  if (!parsed.success) {
    return { status: "error", message: "Vérifiez le formulaire.", fieldErrors: parsed.fieldErrors };
  }
  try {
    await updateSkillGroup(id, parsed.data);
  } catch (error) {
    return failure(error, "name");
  }
  invalidate();
  return { status: "success", message: "Catégorie enregistrée." };
}

export async function createSkillAction(
  _previous: SkillFormState<SkillField>,
  form: FormData,
): Promise<SkillFormState<SkillField>> {
  await requireAdmin();
  // Ajout rapide depuis la liste : toujours visible.
  form.set("isVisible", "on");
  const parsed = parseSkillForm(form);
  if (!parsed.success) {
    return { status: "error", message: "Vérifiez le formulaire.", fieldErrors: parsed.fieldErrors };
  }
  try {
    await createSkill(parsed.data);
  } catch (error) {
    return failure(error, "name");
  }
  invalidate();
  return { status: "success", message: `« ${parsed.data.name} » ajoutée.` };
}

export async function updateSkillAction(
  id: string,
  _previous: SkillFormState<SkillField>,
  form: FormData,
): Promise<SkillFormState<SkillField>> {
  await requireAdmin();
  const parsed = parseSkillForm(form);
  if (!parsed.success) {
    return { status: "error", message: "Vérifiez le formulaire.", fieldErrors: parsed.fieldErrors };
  }
  try {
    await updateSkill(id, parsed.data);
  } catch (error) {
    return failure(error, "name");
  }
  invalidate();
  return { status: "success", message: "Compétence enregistrée." };
}

// --- Boutons de la liste (ordre, visibilité) ---

export async function moveSkillGroupAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  const direction = form.get("direction");
  if (isMoveDirection(direction)) await moveSkillGroup(id, direction);
  invalidate();
}

export async function moveSkillAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  const direction = form.get("direction");
  if (isMoveDirection(direction)) await moveSkill(id, direction).catch(ignoreMissing);
  invalidate();
}

export async function setSkillGroupVisibleAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  await setSkillGroupVisible(id, form.get("isVisible") === "true").catch(ignoreMissing);
  invalidate();
}

export async function setSkillVisibleAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  await setSkillVisible(id, form.get("isVisible") === "true").catch(ignoreMissing);
  invalidate();
}

/** Élément supprimé entre-temps (autre onglet) : la liste rafraîchie suffit. */
function ignoreMissing(error: unknown): void {
  if (!(error instanceof SkillNotFoundError)) throw error;
}

// --- Suppressions (case de confirmation obligatoire) ---

export async function deleteSkillGroupAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  if (form.get("confirm") !== "on") redirect(`${LIST}/categories/${id}?suppression=confirmer`);
  try {
    await deleteSkillGroup(id);
  } catch (error) {
    if (error instanceof SkillGroupNotEmptyError) {
      redirect(`${LIST}/categories/${id}?suppression=non-vide`);
    }
    if (!(error instanceof SkillNotFoundError)) throw error;
  }
  updateTag(CACHE_TAGS.skills);
  redirect(`${LIST}?supprime=categorie`);
}

export async function deleteSkillAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  if (form.get("confirm") !== "on") redirect(`${LIST}/${id}?suppression=confirmer`);
  await deleteSkill(id).catch(ignoreMissing);
  updateTag(CACHE_TAGS.skills);
  redirect(`${LIST}?supprime=competence`);
}
