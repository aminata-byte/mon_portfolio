import { z } from "zod";
import { firstFieldErrors, formText } from "@/lib/forms/field-errors";
import { publicPhoneSchema, socialLinkSchema, type SocialLink } from "../schemas";
import { SETTINGS_LIMITS as L, type AboutField, type SettingsField } from "./limits";

const trimmed = z.string().trim();
const optional = (max: number, label: string) =>
  trimmed
    .max(max, `${label} : ${max} caractères maximum.`)
    .transform((value) => (value === "" ? null : value));

type Parsed<T, F extends string> =
  { success: true; data: T } | { success: false; fieldErrors: Partial<Record<F, string>> };

// --- À propos ---

const aboutSchema = z.object({
  tagline: trimmed
    .min(L.tagline.min, `Accroche : ${L.tagline.min} caractères minimum.`)
    .max(L.tagline.max, `Accroche : ${L.tagline.max} caractères maximum.`),
  availability: optional(L.availability.max, "Disponibilité"),
  // Paragraphes séparés par une ligne vide ; retours chariot Windows normalisés.
  shortBio: trimmed
    .transform((value) => value.replace(/\r\n?/g, "\n"))
    .pipe(
      z
        .string()
        .min(L.shortBio.min, `Présentation : ${L.shortBio.min} caractères minimum.`)
        .max(L.shortBio.max, `Présentation : ${L.shortBio.max} caractères maximum.`),
    ),
});
export type AboutInput = z.output<typeof aboutSchema>;

export function parseAboutForm(form: FormData): Parsed<AboutInput, AboutField> {
  const parsed = aboutSchema.safeParse({
    tagline: formText(form, "tagline"),
    availability: formText(form, "availability"),
    shortBio: formText(form, "shortBio"),
  });
  if (parsed.success) return { success: true, data: parsed.data };
  return {
    success: false,
    fieldErrors: firstFieldErrors(parsed.error, ["tagline", "availability", "shortBio"]),
  };
}

// --- Paramètres ---

const settingsSchema = z.object({
  publicEmail: trimmed
    .max(L.publicEmail.max, "Email : adresse trop longue.")
    .refine((value) => value === "" || z.email().safeParse(value).success, {
      message: "Email : adresse invalide.",
    })
    .transform((value) => (value === "" ? null : value.toLowerCase())),
  publicPhone: trimmed
    .refine((value) => value === "" || publicPhoneSchema.safeParse(value).success, {
      message: "Téléphone : numéro invalide (8 à 15 chiffres, « + » initial possible).",
    })
    .transform((value) => (value === "" ? null : value)),
  location: optional(L.location.max, "Localisation"),
  seoTitle: optional(L.seoTitle.max, "Titre"),
  seoDescription: optional(L.seoDescription.max, "Description"),
});
export type SettingsInput = z.output<typeof settingsSchema> & { socialLinks: SocialLink[] };

/**
 * Liens professionnels saisis en lignes (libellé + adresse) : lignes vides ignorées,
 * ligne à moitié remplie ou adresse non https refusée, avec le numéro de ligne.
 */
export function parseSocialLinkRows(form: FormData): { links: SocialLink[] } | { error: string } {
  const labels = form.getAll("socialLabel");
  const urls = form.getAll("socialUrl");
  const links: SocialLink[] = [];
  const rows = Math.max(labels.length, urls.length);
  if (rows > L.socialLinks.max + L.socialLinks.emptyRows) return { error: "Trop de liens." };
  for (let index = 0; index < rows; index += 1) {
    const label = String(labels[index] ?? "").trim();
    const url = String(urls[index] ?? "").trim();
    if (label === "" && url === "") continue;
    const row = `Lien ${index + 1}`;
    if (label === "" || url === "") return { error: `${row} : libellé et adresse obligatoires.` };
    if (label.length > L.socialLabel.max) {
      return { error: `${row} : libellé de ${L.socialLabel.max} caractères maximum.` };
    }
    if (url.length > L.socialUrl.max) return { error: `${row} : adresse trop longue.` };
    const parsed = socialLinkSchema.safeParse({ label, url });
    if (!parsed.success) return { error: `${row} : adresse https:// valide attendue.` };
    links.push(parsed.data);
  }
  if (links.length > L.socialLinks.max) {
    return { error: `${L.socialLinks.max} liens maximum.` };
  }
  return { links };
}

export function parseSettingsForm(form: FormData): Parsed<SettingsInput, SettingsField> {
  const parsed = settingsSchema.safeParse({
    publicEmail: formText(form, "publicEmail"),
    publicPhone: formText(form, "publicPhone"),
    location: formText(form, "location"),
    seoTitle: formText(form, "seoTitle"),
    seoDescription: formText(form, "seoDescription"),
  });
  const social = parseSocialLinkRows(form);
  if (parsed.success && "links" in social) {
    return { success: true, data: { ...parsed.data, socialLinks: social.links } };
  }
  const fieldErrors: Partial<Record<SettingsField, string>> = parsed.success
    ? {}
    : firstFieldErrors(parsed.error, [
        "publicEmail",
        "publicPhone",
        "location",
        "seoTitle",
        "seoDescription",
      ]);
  if ("error" in social) fieldErrors.socialLinks = social.error;
  return { success: false, fieldErrors };
}
