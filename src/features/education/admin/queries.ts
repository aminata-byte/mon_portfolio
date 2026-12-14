import "server-only";
import { prisma } from "@/lib/db/prisma";

const SELECT = {
  id: true,
  kind: true,
  degree: true,
  field: true,
  institution: true,
  description: true,
  startDate: true,
  endDate: true,
  isCurrent: true,
  isPublished: true,
  updatedAt: true,
} as const;

/** Toutes les formations, publiées ou non, dans l'ordre du site (diplômes puis certifications). */
export async function listEducationForAdmin() {
  return prisma.education.findMany({
    orderBy: [
      { kind: "asc" },
      { startDate: { sort: "desc", nulls: "last" } },
      { sortOrder: "asc" },
    ],
    select: SELECT,
  });
}

export async function getEducationForEdit(id: string) {
  return prisma.education.findUnique({ where: { id }, select: SELECT });
}
