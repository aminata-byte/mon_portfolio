import "server-only";
import { Prisma, type ProjectStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";
import { slugify } from "@/lib/utils/slug";
import { deleteMediaIfUnused, saveImage } from "@/features/media/service";
import type { ProjectInput } from "./schemas";

/**
 * Règles métier des projets côté CMS. Aucune vérification d'accès ici :
 * les Server Actions appellent requireAdmin() avant chaque fonction.
 */

export class ProjectSlugTakenError extends Error {
  constructor() {
    super("Cette adresse est déjà utilisée par un autre projet.");
    this.name = "ProjectSlugTakenError";
  }
}

export class ProjectNotFoundError extends Error {
  constructor() {
    super("Projet introuvable.");
    this.name = "ProjectNotFoundError";
  }
}

type Tx = Prisma.TransactionClient;

async function assertSlugFree(tx: Tx, slug: string, exceptId?: string): Promise<void> {
  const existing = await tx.project.findUnique({ where: { slug }, select: { id: true } });
  if (existing && existing.id !== exceptId) throw new ProjectSlugTakenError();
}

/** Technologies cochées (existantes uniquement) + nouvelles, créées si besoin. */
async function technologyIdsFor(tx: Tx, input: ProjectInput): Promise<string[]> {
  const existing = await tx.technology.findMany({
    where: { id: { in: input.technologyIds } },
    select: { id: true },
  });
  const ids = existing.map((row) => row.id);
  for (const name of input.newTechnologies) {
    const slug = slugify(name);
    if (!slug) continue;
    const row = await tx.technology.upsert({
      where: { slug },
      update: {},
      create: { name, slug, sortOrder: 999 },
      select: { id: true },
    });
    ids.push(row.id);
  }
  return [...new Set(ids)];
}

async function categoryIdsFor(tx: Tx, input: ProjectInput): Promise<string[]> {
  const rows = await tx.category.findMany({
    where: { id: { in: input.categoryIds } },
    select: { id: true },
  });
  return rows.map((row) => row.id);
}

async function replaceLinks(tx: Tx, projectId: string, input: ProjectInput): Promise<void> {
  const [technologyIds, categoryIds] = await Promise.all([
    technologyIdsFor(tx, input),
    categoryIdsFor(tx, input),
  ]);
  await tx.projectTechnology.deleteMany({ where: { projectId } });
  await tx.projectCategory.deleteMany({ where: { projectId } });
  await tx.projectTechnology.createMany({
    data: technologyIds.map((technologyId) => ({ projectId, technologyId })),
  });
  await tx.projectCategory.createMany({
    data: categoryIds.map((categoryId) => ({ projectId, categoryId })),
  });
}

function editorialData(input: ProjectInput) {
  return {
    title: input.title,
    slug: input.slug,
    excerpt: input.excerpt,
    description: input.description,
    context: input.context,
    role: input.role,
    demoUrl: input.demoUrl,
    repositoryUrl: input.repositoryUrl,
    featured: input.featured,
    sortOrder: input.sortOrder,
  };
}

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

/** Crée un projet en brouillon (la publication est une action distincte). */
export async function createProject(
  input: ProjectInput,
  cover: File | null,
): Promise<{ id: string; slug: string }> {
  const coverImageId = cover
    ? await saveImage(cover, input.coverAlt || input.title, "projets")
    : null;
  try {
    return await prisma.$transaction(async (tx) => {
      await assertSlugFree(tx, input.slug);
      const project = await tx.project.create({
        data: { ...editorialData(input), status: "DRAFT", coverImageId },
        select: { id: true, slug: true },
      });
      await replaceLinks(tx, project.id, input);
      return project;
    });
  } catch (error) {
    if (coverImageId) await deleteMediaIfUnused(coverImageId);
    if (isUniqueViolation(error)) throw new ProjectSlugTakenError();
    throw error;
  }
}

/** Met à jour un projet ; renvoie l'ancien et le nouveau slug pour l'invalidation du cache. */
export async function updateProject(
  id: string,
  input: ProjectInput,
  cover: File | null,
): Promise<{ slug: string; previousSlug: string }> {
  const current = await prisma.project.findUnique({
    where: { id },
    select: { slug: true, coverImageId: true },
  });
  if (!current) throw new ProjectNotFoundError();

  // « Retirer l'image actuelle » l'emporte sur un fichier encore sélectionné dans le formulaire.
  const newCoverId =
    cover && !input.removeCover
      ? await saveImage(cover, input.coverAlt || input.title, "projets")
      : null;
  const coverImageId = newCoverId ?? (input.removeCover ? null : current.coverImageId);

  try {
    await prisma.$transaction(async (tx) => {
      await assertSlugFree(tx, input.slug, id);
      await tx.project.update({ where: { id }, data: { ...editorialData(input), coverImageId } });
      await replaceLinks(tx, id, input);
      // Texte alternatif modifiable sans renvoyer l'image.
      if (coverImageId && !newCoverId && input.coverAlt) {
        await tx.media.update({ where: { id: coverImageId }, data: { altText: input.coverAlt } });
      }
    });
  } catch (error) {
    if (newCoverId) await deleteMediaIfUnused(newCoverId);
    if (isUniqueViolation(error)) throw new ProjectSlugTakenError();
    throw error;
  }

  if (current.coverImageId && current.coverImageId !== coverImageId) {
    await deleteMediaIfUnused(current.coverImageId);
  }
  return { slug: input.slug, previousSlug: current.slug };
}

/** Publication / dépublication / archivage. publishedAt est fixé à la première publication. */
export async function setProjectStatus(
  id: string,
  status: ProjectStatus,
): Promise<{ slug: string }> {
  const current = await prisma.project.findUnique({
    where: { id },
    select: { slug: true, publishedAt: true },
  });
  if (!current) throw new ProjectNotFoundError();
  await prisma.project.update({
    where: { id },
    data: {
      status,
      ...(status === "PUBLISHED" && !current.publishedAt && { publishedAt: new Date() }),
    },
  });
  return { slug: current.slug };
}

/** Suppression définitive ; la couverture est supprimée si plus aucun contenu ne l'utilise. */
export async function deleteProject(id: string): Promise<{ slug: string }> {
  const current = await prisma.project.findUnique({
    where: { id },
    select: { slug: true, coverImageId: true },
  });
  if (!current) throw new ProjectNotFoundError();
  await prisma.project.delete({ where: { id } });
  if (current.coverImageId) await deleteMediaIfUnused(current.coverImageId);
  return { slug: current.slug };
}
