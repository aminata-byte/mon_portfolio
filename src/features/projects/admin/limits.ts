/** Limites du formulaire projet, partagées client (attributs HTML) / serveur (zod). */
export const PROJECT_LIMITS = {
  title: { min: 2, max: 120 },
  slug: { max: 80 },
  excerpt: { min: 10, max: 300 },
  description: { min: 10, max: 10000 },
  context: { max: 2000 },
  role: { max: 2000 },
  url: { max: 500 },
  sortOrder: { min: 0, max: 999 },
  newTechnologies: { max: 300 },
} as const;

export type ProjectField =
  | "title"
  | "slug"
  | "excerpt"
  | "description"
  | "context"
  | "role"
  | "demoUrl"
  | "repositoryUrl"
  | "sortOrder"
  | "technologyIds"
  | "newTechnologies"
  | "categoryIds"
  | "cover"
  | "coverAlt";

/** État renvoyé par les actions du formulaire projet (useActionState). */
export type ProjectFormState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors: Partial<Record<ProjectField, string>> }
  | { status: "success"; message: string };
