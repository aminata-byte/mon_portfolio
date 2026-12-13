import "server-only";
import type { ProjectStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";
import type { PublicProjectDetail } from "../queries";

/** Lectures du CMS : fraîches (sans cache), tous statuts. Appelant : requireAdmin() d'abord. */

export const PROJECT_STATUSES: readonly ProjectStatus[] = ["DRAFT", "PUBLISHED", "ARCHIVED"];

export function isProjectStatus(value: unknown): value is ProjectStatus {
  return typeof value === "string" && (PROJECT_STATUSES as readonly string[]).includes(value);
}

export type AdminProjectRow = {
  id: string;
  title: string;
  slug: string;
  status: ProjectStatus;
  featured: boolean;
  hasCover: boolean;
  updatedAt: Date;
};

export async function listProjectsForAdmin(filters: {
  status?: ProjectStatus;
  query?: string;
}): Promise<AdminProjectRow[]> {
  const query = filters.query?.trim().slice(0, 100);
  const rows = await prisma.project.findMany({
    where: {
      ...(filters.status && { status: filters.status }),
      ...(query && { title: { contains: query, mode: "insensitive" } }),
    },
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      featured: true,
      coverImageId: true,
      updatedAt: true,
    },
  });
  return rows.map(({ coverImageId, ...row }) => ({ ...row, hasCover: coverImageId !== null }));
}

export async function countProjectsByStatus(): Promise<Record<ProjectStatus, number>> {
  const rows = await prisma.project.groupBy({ by: ["status"], _count: { _all: true } });
  const counts: Record<ProjectStatus, number> = { DRAFT: 0, PUBLISHED: 0, ARCHIVED: 0 };
  for (const row of rows) counts[row.status] = row._count._all;
  return counts;
}

export type ProjectFormValues = {
  id: string;
  title: string;
  slug: string;
  status: ProjectStatus;
  excerpt: string;
  description: string;
  context: string;
  role: string;
  demoUrl: string;
  repositoryUrl: string;
  featured: boolean;
  sortOrder: number;
  technologyIds: string[];
  categoryIds: string[];
  cover: { url: string; alt: string } | null;
  publishedAt: Date | null;
  updatedAt: Date;
};

export async function getProjectForEdit(id: string): Promise<ProjectFormValues | null> {
  const row = await prisma.project.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      excerpt: true,
      description: true,
      context: true,
      role: true,
      demoUrl: true,
      repositoryUrl: true,
      featured: true,
      sortOrder: true,
      publishedAt: true,
      updatedAt: true,
      coverImage: { select: { url: true, altText: true } },
      technologies: { select: { technologyId: true } },
      categories: { select: { categoryId: true } },
    },
  });
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    status: row.status,
    excerpt: row.excerpt,
    description: row.description,
    context: row.context ?? "",
    role: row.role ?? "",
    demoUrl: row.demoUrl ?? "",
    repositoryUrl: row.repositoryUrl ?? "",
    featured: row.featured,
    sortOrder: row.sortOrder,
    technologyIds: row.technologies.map((link) => link.technologyId),
    categoryIds: row.categories.map((link) => link.categoryId),
    cover: row.coverImage ? { url: row.coverImage.url, alt: row.coverImage.altText ?? "" } : null,
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
  };
}

export type Option = { id: string; name: string };

export async function getProjectFormOptions(): Promise<{
  technologies: Option[];
  categories: Option[];
}> {
  const [technologies, categories] = await Promise.all([
    prisma.technology.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  return { technologies, categories };
}

/** Aperçu d'un projet quel que soit son statut (même rendu que la page publique). */
export async function getProjectPreview(
  id: string,
): Promise<(PublicProjectDetail & { status: ProjectStatus }) | null> {
  const row = await prisma.project.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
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
    ...row,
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
