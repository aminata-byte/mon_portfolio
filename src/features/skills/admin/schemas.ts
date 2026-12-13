import { z } from "zod";
import { firstFieldErrors, formText } from "@/lib/forms/field-errors";
import { SKILL_LIMITS as L, type SkillField, type SkillGroupField } from "./limits";

const trimmed = z.string().trim();
// Cases cochées : « on » si cochée, absente sinon.
const checkbox = z
  .union([z.literal("on"), z.literal("true"), z.null()])
  .transform((value) => value !== null);

export const skillGroupInputSchema = z.object({
  name: trimmed
    .min(L.groupName.min, `Nom : ${L.groupName.min} caractères minimum.`)
    .max(L.groupName.max, `Nom : ${L.groupName.max} caractères maximum.`),
  description: trimmed
    .max(L.groupDescription.max, `Description : ${L.groupDescription.max} caractères maximum.`)
    .transform((value) => (value === "" ? null : value)),
  isVisible: checkbox,
});
export type SkillGroupInput = z.infer<typeof skillGroupInputSchema>;

export const skillInputSchema = z.object({
  name: trimmed
    .min(L.skillName.min, "Nom : obligatoire.")
    .max(L.skillName.max, `Nom : ${L.skillName.max} caractères maximum.`),
  groupId: z.string().min(1, "Catégorie : obligatoire.").max(64),
  isVisible: checkbox,
});
export type SkillInput = z.infer<typeof skillInputSchema>;

type Parsed<T, F extends string> =
  { success: true; data: T } | { success: false; fieldErrors: Partial<Record<F, string>> };

export function parseSkillGroupForm(form: FormData): Parsed<SkillGroupInput, SkillGroupField> {
  const parsed = skillGroupInputSchema.safeParse({
    name: formText(form, "name"),
    description: formText(form, "description"),
    isVisible: form.get("isVisible"),
  });
  if (parsed.success) return { success: true, data: parsed.data };
  return { success: false, fieldErrors: firstFieldErrors(parsed.error, ["name", "description"]) };
}

export function parseSkillForm(form: FormData): Parsed<SkillInput, SkillField> {
  const parsed = skillInputSchema.safeParse({
    name: formText(form, "name"),
    groupId: formText(form, "groupId"),
    isVisible: form.get("isVisible"),
  });
  if (parsed.success) return { success: true, data: parsed.data };
  return { success: false, fieldErrors: firstFieldErrors(parsed.error, ["name", "groupId"]) };
}
