import "server-only";
import { prisma } from "@/lib/db/prisma";

const SELECT = {
  id: true,
  role: true,
  organization: true,
  location: true,
  description: true,
  startDate: true,
  endDate: true,
  isCurrent: true,
  isPublished: true,
  updatedAt: true,
} as const;

/** Toutes les expériences, publiées ou non, dans l'ordre du site (plus récente d'abord). */
export async function listExperiencesForAdmin() {
  return prisma.experience.findMany({
    orderBy: [{ startDate: "desc" }, { sortOrder: "asc" }],
    select: SELECT,
  });
}

export async function getExperienceForEdit(id: string) {
  return prisma.experience.findUnique({ where: { id }, select: SELECT });
}
