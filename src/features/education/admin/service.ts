import "server-only";
import { prisma } from "@/lib/db/prisma";
import type { EducationInput } from "./schemas";

export class EducationNotFoundError extends Error {
  constructor() {
    super("Cette formation n'existe plus.");
    this.name = "EducationNotFoundError";
  }
}

/** Créée non publiée : elle n'apparaît sur le site qu'après « Publier ». */
export async function createEducation(input: EducationInput): Promise<{ id: string }> {
  return prisma.education.create({ data: { ...input, isPublished: false }, select: { id: true } });
}

export async function updateEducation(id: string, input: EducationInput): Promise<void> {
  const result = await prisma.education.updateMany({ where: { id }, data: input });
  if (result.count === 0) throw new EducationNotFoundError();
}

export async function setEducationPublished(id: string, isPublished: boolean): Promise<void> {
  const result = await prisma.education.updateMany({ where: { id }, data: { isPublished } });
  if (result.count === 0) throw new EducationNotFoundError();
}

export async function deleteEducation(id: string): Promise<void> {
  const result = await prisma.education.deleteMany({ where: { id } });
  if (result.count === 0) throw new EducationNotFoundError();
}
