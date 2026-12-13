import type { AdminFormState } from "@/components/admin/form-state";
import type { PeriodField } from "@/features/periods/schema";

/** Limites du formulaire formation, partagées client (attributs HTML) / serveur (zod). */
export const EDUCATION_LIMITS = {
  degree: { min: 2, max: 160 },
  field: { max: 120 },
  institution: { min: 2, max: 160 },
  description: { max: 4000 },
} as const;

export type EducationField = "degree" | "field" | "institution" | "description" | PeriodField;
export type EducationFormState = AdminFormState<EducationField>;
