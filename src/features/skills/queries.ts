import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { CACHE_TAGS } from "@/lib/cache/tags";

export type PublicSkillGroup = {
  id: string;
  name: string;
  description: string | null;
  skills: string[];
};

/** Groupes visibles contenant au moins une compétence visible. */
export async function getVisibleSkillGroups(): Promise<PublicSkillGroup[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.skills);

  const groups = await prisma.skillGroup.findMany({
    where: { isVisible: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      description: true,
      skills: { where: { isVisible: true }, orderBy: { sortOrder: "asc" }, select: { name: true } },
    },
  });

  return groups
    .filter((group) => group.skills.length > 0)
    .map((group) => ({
      id: group.id,
      name: group.name,
      description: group.description,
      skills: group.skills.map((skill) => skill.name),
    }));
}
