import type { MetadataRoute } from "next";
import { getPublishedProjectSlugs } from "@/features/projects/queries";
import { absoluteUrl } from "@/lib/site";

/** Sitemap : accueil et projets publiés uniquement. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getPublishedProjectSlugs();
  return [
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 },
    ...projects.map((project) => ({
      url: absoluteUrl(`/projets/${project.slug}`),
      lastModified: project.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
