"use server";

import { refresh, updateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { requireAdmin } from "@/lib/auth/admin";
import type { AboutFormState, SettingsFormState } from "./limits";
import { parseAboutForm, parseSettingsForm } from "./schemas";
import { updateAbout, updateSettings } from "./service";

const SAVE_FAILED = "L'enregistrement a échoué. Réessayez dans un instant.";

function logFailure(error: unknown): void {
  console.error("[cms/parametres] échec", error instanceof Error ? error.name : "inconnu");
}

/** Le site public (Hero, À propos, Contact, pied de page, métadonnées) relit les paramètres. */
function invalidate(): void {
  updateTag(CACHE_TAGS.settings);
  refresh();
}

export async function updateAboutAction(
  _previous: AboutFormState,
  form: FormData,
): Promise<AboutFormState> {
  await requireAdmin();
  const parsed = parseAboutForm(form);
  if (!parsed.success) {
    return { status: "error", message: "Vérifiez le formulaire.", fieldErrors: parsed.fieldErrors };
  }
  try {
    await updateAbout(parsed.data);
  } catch (error) {
    logFailure(error);
    return { status: "error", message: SAVE_FAILED, fieldErrors: {} };
  }
  invalidate();
  return { status: "success", message: "Textes enregistrés : ils sont en ligne." };
}

export async function updateSettingsAction(
  _previous: SettingsFormState,
  form: FormData,
): Promise<SettingsFormState> {
  await requireAdmin();
  const parsed = parseSettingsForm(form);
  if (!parsed.success) {
    return { status: "error", message: "Vérifiez le formulaire.", fieldErrors: parsed.fieldErrors };
  }
  try {
    await updateSettings(parsed.data);
  } catch (error) {
    logFailure(error);
    return { status: "error", message: SAVE_FAILED, fieldErrors: {} };
  }
  invalidate();
  return { status: "success", message: "Paramètres enregistrés : ils sont en ligne." };
}
