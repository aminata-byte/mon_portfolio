import type { AdminFormState } from "@/components/admin/form-state";
import type { PeriodField } from "@/features/periods/schema";

/** Limites du formulaire expérience, partagées client (attributs HTML) / serveur (zod). */
export const EXPERIENCE_LIMITS = {
  role: { min: 2, max: 120 },
  organization: { min: 2, max: 120 },
  location: { max: 120 },
  description: { min: 10, max: 4000 },
} as const;

export type ExperienceField = "role" | "organization" | "location" | "description" | PeriodField;
export type ExperienceFormState = AdminFormState<ExperienceField>;
