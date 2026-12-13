import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { CACHE_TAGS, projectTag } from "@/lib/cache/tags";

export type PublicProject = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featured: boolean;
  demoUrl: string | null;
  repositoryUrl: string | null;
  cover: { url: string; alt: string; width: number | null; height: number | null } | null;
  technologies: string[];
  categories: string[];
};

/** Projets publiés uniquement, mis en avant d'abord puis par ordre éditorial. */
export async function getPublishedProjects(): Promise<PublicProject[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.projects);

  const rows = await prisma.project.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { publishedAt: "desc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      featured: true,
      demoUrl: true,
      repositoryUrl: true,
      coverImage: { select: { url: true, altText: true, width: true, height: true } },
      technologies: {
        select: { technology: { select: { name: true } } },
        orderBy: { technology: { sortOrder: "asc" } },
      },
      categories: {
        select: { category: { select: { name: true } } },
        orderBy: { category: { sortOrder: "asc" } },
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    featured: row.featured,
    demoUrl: row.demoUrl,
    repositoryUrl: row.repositoryUrl,
    cover: row.coverImage
      ? {
          url: row.coverImage.url,
          alt: row.coverImage.altText ?? "",
          width: row.coverImage.width,
          height: row.coverImage.height,
        }
      : null,
    technologies: row.technologies.map((link) => link.technology.name),
    categories: row.categories.map((link) => link.category.name),
  }));
}

export type PublicProjectDetail = PublicProject & {
  description: string;
  role: string | null;
  context: string | null;
  updatedAt: Date;
};

/** Détail d'un projet publié ; null si le slug n'existe pas ou n'est pas publié. */
export async function getPublishedProjectBySlug(slug: string): Promise<PublicProjectDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.projects, projectTag(slug));

  const row = await prisma.project.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      description: true,
      role: true,
      context: true,
      featured: true,
      demoUrl: true,
      repositoryUrl: true,
      updatedAt: true,
      coverImage: { select: { url: true, altText: true, width: true, height: true } },
      technologies: {
        select: { technology: { select: { name: true } } },
        orderBy: { technology: { sortOrder: "asc" } },
      },
      categories: {
        select: { category: { select: { name: true } } },
        orderBy: { category: { sortOrder: "asc" } },
      },
    },
  });
  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    description: row.description,
    role: row.role,
    context: row.context,
    featured: row.featured,
    demoUrl: row.demoUrl,
    repositoryUrl: row.repositoryUrl,
    updatedAt: row.updatedAt,
    cover: row.coverImage
      ? {
          url: row.coverImage.url,
          alt: row.coverImage.altText ?? "",
          width: row.coverImage.width,
          height: row.coverImage.height,
        }
      : null,
    technologies: row.technologies.map((link) => link.technology.name),
    categories: row.categories.map((link) => link.category.name),
  };
}

/** Slugs publiés et date de mise à jour : prérendu et sitemap. */
export async function getPublishedProjectSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.projects);

  return prisma.project.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, updatedAt: true },
  });
}
