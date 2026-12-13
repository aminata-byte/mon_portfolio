import { z } from "zod";
import { isValidSlug, slugify } from "@/lib/utils/slug";
import { PROJECT_LIMITS as L, type ProjectField } from "./limits";

const trimmed = z.string().trim();

const optionalText = (max: number, label: string) =>
  trimmed
    .max(max, `${label} : ${max} caractères maximum.`)
    .transform((value) => (value === "" ? null : value));

const optionalHttpsUrl = (label: string) =>
  trimmed
    .max(L.url.max, `${label} : adresse trop longue.`)
    .refine((value) => value === "" || /^https:\/\/[^\s]+$/.test(value), {
      message: `${label} : adresse https:// valide attendue.`,
    })
    .refine(
      (value) => {
        if (value === "") return true;
        try {
          new URL(value);
          return true;
        } catch {
          return false;
        }
      },
      { message: `${label} : adresse invalide.` },
    )
    .transform((value) => (value === "" ? null : value));

const ids = z.array(z.string().min(1).max(64)).max(50);

/** Champs éditoriaux d'un projet (le statut et la couverture sont gérés à part). */
export const projectInputSchema = z
  .object({
    title: trimmed
      .min(L.title.min, `Titre : ${L.title.min} caractères minimum.`)
      .max(L.title.max, `Titre : ${L.title.max} caractères maximum.`),
    slug: trimmed.max(L.slug.max, `Adresse : ${L.slug.max} caractères maximum.`),
    excerpt: trimmed
      .min(L.excerpt.min, `Résumé : ${L.excerpt.min} caractères minimum.`)
      .max(L.excerpt.max, `Résumé : ${L.excerpt.max} caractères maximum.`),
    description: trimmed
      .min(L.description.min, `Description : ${L.description.min} caractères minimum.`)
      .max(L.description.max, `Description : ${L.description.max} caractères maximum.`),
    context: optionalText(L.context.max, "Contexte"),
    role: optionalText(L.role.max, "Rôle"),
    demoUrl: optionalHttpsUrl("Démo"),
    repositoryUrl: optionalHttpsUrl("Code source"),
    featured: z.boolean(),
    sortOrder: z.coerce
      .number({ message: "Ordre : nombre attendu." })
      .int("Ordre : nombre entier attendu.")
      .min(L.sortOrder.min, "Ordre : 0 minimum.")
      .max(L.sortOrder.max, `Ordre : ${L.sortOrder.max} maximum.`),
    technologyIds: ids,
    newTechnologies: trimmed
      .max(L.newTechnologies.max, "Nouvelles technologies : liste trop longue.")
      .transform((value) =>
        [
          ...new Set(
            value
              .split(",")
              .map((name) => name.trim())
              .filter(Boolean),
          ),
        ].slice(0, 10),
      )
      .pipe(z.array(z.string().max(40, "Nom de technologie : 40 caractères maximum."))),
    categoryIds: ids,
    coverAlt: trimmed.max(200, "Texte alternatif : 200 caractères maximum."),
    removeCover: z.boolean(),
  })
  .transform((input, ctx) => {
    // Adresse vide : déduite du titre. Sinon normalisée puis vérifiée.
    const slug = input.slug === "" ? slugify(input.title) : slugify(input.slug);
    if (!isValidSlug(slug)) {
      ctx.addIssue({
        code: "custom",
        path: ["slug"],
        message: "Adresse : lettres, chiffres et tirets uniquement.",
      });
      return z.NEVER;
    }
    return { ...input, slug };
  });

export type ProjectInput = z.output<typeof projectInputSchema>;

const FIELDS: readonly ProjectField[] = [
  "title",
  "slug",
  "excerpt",
  "description",
  "context",
  "role",
  "demoUrl",
  "repositoryUrl",
  "sortOrder",
  "technologyIds",
  "newTechnologies",
  "categoryIds",
  "cover",
  "coverAlt",
];

function isProjectField(value: unknown): value is ProjectField {
  return typeof value === "string" && (FIELDS as readonly string[]).includes(value);
}

function text(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

function list(form: FormData, key: string): string[] {
  return form.getAll(key).filter((value): value is string => typeof value === "string");
}

export type ProjectParseResult =
  | { success: true; data: ProjectInput }
  | { success: false; fieldErrors: Partial<Record<ProjectField, string>> };

/** Lit et valide le formulaire projet. Les erreurs sont rattachées à leur champ. */
export function parseProjectForm(form: FormData): ProjectParseResult {
  const parsed = projectInputSchema.safeParse({
    title: text(form, "title"),
    slug: text(form, "slug"),
    excerpt: text(form, "excerpt"),
    description: text(form, "description"),
    context: text(form, "context"),
    role: text(form, "role"),
    demoUrl: text(form, "demoUrl"),
    repositoryUrl: text(form, "repositoryUrl"),
    featured: form.get("featured") === "on",
    sortOrder: text(form, "sortOrder") || "0",
    technologyIds: list(form, "technologyIds"),
    newTechnologies: text(form, "newTechnologies"),
    categoryIds: list(form, "categoryIds"),
    coverAlt: text(form, "coverAlt"),
    removeCover: form.get("removeCover") === "on",
  });
  if (parsed.success) return { success: true, data: parsed.data };

  const fieldErrors: Partial<Record<ProjectField, string>> = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    const field: ProjectField = isProjectField(key) ? key : "title";
    fieldErrors[field] ??= issue.message;
  }
  return { success: false, fieldErrors };
}

/** Fichier de couverture éventuel (validé ensuite par le service média). */
export function coverFileFrom(form: FormData): File | null {
  const value = form.get("cover");
  return value instanceof File && value.size > 0 ? value : null;
}
