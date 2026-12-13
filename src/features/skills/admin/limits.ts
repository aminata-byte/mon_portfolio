import type { AdminFormState } from "@/components/admin/form-state";

/** Limites des formulaires compétences, partagées client (attributs HTML) / serveur (zod). */
export const SKILL_LIMITS = {
  groupName: { min: 2, max: 60 },
  groupDescription: { max: 300 },
  skillName: { min: 1, max: 60 },
} as const;

export type SkillGroupField = "name" | "description";
export type SkillField = "name" | "groupId";

/** État renvoyé par les actions de formulaire (useActionState). */
export type SkillFormState<F extends string> = AdminFormState<F>;

export type MoveDirection = "up" | "down";
