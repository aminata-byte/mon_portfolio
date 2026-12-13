import "server-only";
import { prisma } from "@/lib/db/prisma";

const ORDER = [{ sortOrder: "asc" as const }, { name: "asc" as const }];

/** Catégories et compétences, visibles ou non, lues sans cache pour le CMS. */
export async function listSkillGroupsForAdmin() {
  return prisma.skillGroup.findMany({
    orderBy: ORDER,
    select: {
      id: true,
      name: true,
      description: true,
      isVisible: true,
      skills: { orderBy: ORDER, select: { id: true, name: true, isVisible: true } },
    },
  });
}
export type AdminSkillGroup = Awaited<ReturnType<typeof listSkillGroupsForAdmin>>[number];

export async function getSkillGroupForEdit(id: string) {
  return prisma.skillGroup.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      description: true,
      isVisible: true,
      _count: { select: { skills: true } },
    },
  });
}

export async function getSkillForEdit(id: string) {
  return prisma.skill.findUnique({
    where: { id },
    select: { id: true, name: true, groupId: true, isVisible: true },
  });
}

export async function listSkillGroupOptions() {
  return prisma.skillGroup.findMany({ orderBy: ORDER, select: { id: true, name: true } });
}
