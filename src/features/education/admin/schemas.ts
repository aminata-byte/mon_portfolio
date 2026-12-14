import { z } from "zod";
import { monthField, periodSchema, periodValues } from "@/features/periods/schema";
import { firstFieldErrors, formText } from "@/lib/forms/field-errors";
import {
  EDUCATION_KINDS,
  EDUCATION_LIMITS as L,
  type EducationField,
  type EducationKind,
} from "./limits";

const trimmed = z.string().trim();
const optional = (max: number, label: string) =>
  trimmed
    .max(max, `${label} : ${max} caractères maximum.`)
    .transform((value) => (value === "" ? null : value));

const contentSchema = z.object({
  degree: trimmed
    .min(L.degree.min, `Diplôme : ${L.degree.min} caractères minimum.`)
    .max(L.degree.max, `Diplôme : ${L.degree.max} caractères maximum.`),
  field: optional(L.field.max, "Spécialité"),
  institution: trimmed
    .min(L.institution.min, `Établissement : ${L.institution.min} caractères minimum.`)
    .max(L.institution.max, `Établissement : ${L.institution.max} caractères maximum.`),
  description: optional(L.description.max, "Description"),
});

/** Absent du formulaire : diplôme (comportement d'origine). */
const kindSchema = z
  .union([z.enum(EDUCATION_KINDS), z.literal("")])
  .transform((value): EducationKind => (value === "" ? "DEGREE" : value));

/** Certification : seule la date d'obtention, facultative, est saisie (champ startDate). */
const certificationDateSchema = z.object({ startDate: monthField("Date d'obtention") });

export type EducationInput = z.output<typeof contentSchema> & {
  kind: EducationKind;
  startDate: Date | null;
  endDate: Date | null;
  isCurrent: boolean;
};

const FIELDS: readonly EducationField[] = [
  "degree",
  "field",
  "institution",
  "description",
  "startDate",
  "endDate",
];

export function parseEducationForm(
  form: FormData,
):
  | { success: true; data: EducationInput }
  | { success: false; fieldErrors: Partial<Record<EducationField, string>> } {
  const kind = kindSchema.safeParse(formText(form, "kind"));
  if (!kind.success) {
    return { success: false, fieldErrors: { degree: "Type de formation invalide." } };
  }
  const content = contentSchema.safeParse({
    degree: formText(form, "degree"),
    field: formText(form, "field"),
    institution: formText(form, "institution"),
    description: formText(form, "description"),
  });
  const period =
    kind.data === "CERTIFICATION"
      ? certificationDateSchema
          .transform((value) => ({ ...value, endDate: null, isCurrent: false }))
          .safeParse({ startDate: formText(form, "startDate") })
      : periodSchema.safeParse(periodValues(form));
  if (content.success && period.success) {
    return { success: true, data: { kind: kind.data, ...content.data, ...period.data } };
  }
  return {
    success: false,
    fieldErrors: {
      ...(content.success ? {} : firstFieldErrors(content.error, FIELDS)),
      ...(period.success ? {} : firstFieldErrors(period.error, FIELDS)),
    },
  };
}
