import { z } from "zod";

/**
 * Période d'une expérience ou d'une formation, saisie au mois (champ « month » : AAAA-MM).
 * Règles partagées : début obligatoire ; fin obligatoire sauf si « en cours » ;
 * fin postérieure ou égale au début ; « en cours » efface la date de fin.
 */
export type PeriodField = "startDate" | "endDate";

const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;
const MIN_YEAR = 1950;
const MAX_YEAR = 2100;

/** « 2025-09 » → 1er septembre 2025 à 00:00 UTC ; null si invalide. */
export function parseMonth(value: string): Date | null {
  const match = MONTH.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  if (year < MIN_YEAR || year > MAX_YEAR) return null;
  return new Date(Date.UTC(year, Number(match[2]) - 1, 1));
}

/** Valeur d'un champ « month » (AAAA-MM) pour une date stockée en UTC. */
export function toMonthValue(date: Date | null): string {
  if (!date) return "";
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Mois facultatif (AAAA-MM) : chaîne vide → null, valeur invalide → erreur. */
export const monthField = (label: string) =>
  z
    .string()
    .trim()
    .transform((value, context) => {
      if (value === "") return null;
      const date = parseMonth(value);
      if (!date) {
        context.addIssue({ code: "custom", message: `${label} : mois invalide (AAAA-MM).` });
        return z.NEVER;
      }
      return date;
    });

export const periodSchema = z
  .object({
    startDate: monthField("Début"),
    endDate: monthField("Fin"),
    isCurrent: z
      .union([z.literal("on"), z.literal("true"), z.null()])
      .transform((value) => value !== null),
  })
  .superRefine((period, context) => {
    if (!period.startDate) {
      context.addIssue({ code: "custom", path: ["startDate"], message: "Début : obligatoire." });
    }
    if (!period.isCurrent && !period.endDate) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Fin : obligatoire, sauf si c'est en cours.",
      });
    }
    if (
      !period.isCurrent &&
      period.startDate &&
      period.endDate &&
      period.endDate < period.startDate
    ) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Fin : doit être postérieure ou égale au début.",
      });
    }
  })
  .transform((period) => ({
    // Début garanti par superRefine.
    startDate: period.startDate as Date,
    endDate: period.isCurrent ? null : period.endDate,
    isCurrent: period.isCurrent,
  }));

export type Period = z.output<typeof periodSchema>;

/** Valeurs brutes de la période lues dans un FormData. */
export function periodValues(form: FormData) {
  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value : "";
  };
  return {
    startDate: text("startDate"),
    endDate: text("endDate"),
    isCurrent: form.get("isCurrent"),
  };
}
