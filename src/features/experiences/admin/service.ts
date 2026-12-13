import "server-only";
import { prisma } from "@/lib/db/prisma";
import type { ExperienceInput } from "./schemas";

export class ExperienceNotFoundError extends Error {
  constructor() {
    super("Cette expérience n'existe plus.");
    this.name = "ExperienceNotFoundError";
  }
}

/** Créée non publiée : elle n'apparaît sur le site qu'après « Publier ». */
export async function createExperience(input: ExperienceInput): Promise<{ id: string }> {
  return prisma.experience.create({ data: { ...input, isPublished: false }, select: { id: true } });
}

export async function updateExperience(id: string, input: ExperienceInput): Promise<void> {
  const result = await prisma.experience.updateMany({ where: { id }, data: input });
  if (result.count === 0) throw new ExperienceNotFoundError();
}

export async function setExperiencePublished(id: string, isPublished: boolean): Promise<void> {
  const result = await prisma.experience.updateMany({ where: { id }, data: { isPublished } });
  if (result.count === 0) throw new ExperienceNotFoundError();
}

export async function deleteExperience(id: string): Promise<void> {
  const result = await prisma.experience.deleteMany({ where: { id } });
  if (result.count === 0) throw new ExperienceNotFoundError();
}
