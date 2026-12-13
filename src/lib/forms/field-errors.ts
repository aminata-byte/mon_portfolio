import type { z } from "zod";

/** Première erreur zod par champ connu ; les autres chemins sont ignorés. */
export function firstFieldErrors<F extends string>(
  error: z.ZodError,
  fields: readonly F[],
): Partial<Record<F, string>> {
  const result: Partial<Record<F, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    const field = fields.find((candidate) => candidate === key);
    if (field && !result[field]) result[field] = issue.message;
  }
  return result;
}

/** Texte d'un champ de formulaire ("" s'il est absent ou s'il s'agit d'un fichier). */
export function formText(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}
