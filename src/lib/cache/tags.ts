/**
 * Tags de cache des lectures publiques. Le CMS les invalide après chaque mutation
 * (updateTag / revalidateTag), pour que le site public reflète les publications.
 */
export const CACHE_TAGS = {
  projects: "projects",
  skills: "skills",
  experiences: "experiences",
  education: "education",
  settings: "settings",
  resume: "resume",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

/** Tag d'un projet précis, invalidé quand ce projet change. */
export function projectTag(slug: string): string {
  return `project:${slug}`;
}
