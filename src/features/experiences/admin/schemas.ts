import { z } from "zod";
import { periodSchema, periodValues, type Period } from "@/features/periods/schema";
import { firstFieldErrors, formText } from "@/lib/forms/field-errors";
import { EXPERIENCE_LIMITS as L, type ExperienceField } from "./limits";

const trimmed = z.string().trim();

const contentSchema = z.object({
  role: trimmed
    .min(L.role.min, `Poste : ${L.role.min} caractères minimum.`)
    .max(L.role.max, `Poste : ${L.role.max} caractères maximum.`),
  organization: trimmed
    .min(L.organization.min, `Structure : ${L.organization.min} caractères minimum.`)
    .max(L.organization.max, `Structure : ${L.organization.max} caractères maximum.`),
  location: trimmed
    .max(L.location.max, `Lieu : ${L.location.max} caractères maximum.`)
    .transform((value) => (value === "" ? null : value)),
  description: trimmed
    .min(L.description.min, `Description : ${L.description.min} caractères minimum.`)
    .max(L.description.max, `Description : ${L.description.max} caractères maximum.`),
});

export type ExperienceInput = z.output<typeof contentSchema> & Period;

const FIELDS: readonly ExperienceField[] = [
  "role",
  "organization",
  "location",
  "description",
  "startDate",
  "endDate",
];

export function parseExperienceForm(
  form: FormData,
):
  | { success: true; data: ExperienceInput }
  | { success: false; fieldErrors: Partial<Record<ExperienceField, string>> } {
  const content = contentSchema.safeParse({
    role: formText(form, "role"),
    organization: formText(form, "organization"),
    location: formText(form, "location"),
    description: formText(form, "description"),
  });
  const period = periodSchema.safeParse(periodValues(form));
  if (content.success && period.success) {
    return { success: true, data: { ...content.data, ...period.data } };
  }
  return {
    success: false,
    fieldErrors: {
      ...(content.success ? {} : firstFieldErrors(content.error, FIELDS)),
      ...(period.success ? {} : firstFieldErrors(period.error, FIELDS)),
    },
  };
}
