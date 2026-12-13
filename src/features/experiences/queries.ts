import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { CACHE_TAGS } from "@/lib/cache/tags";

export type PublicExperience = {
  id: string;
  organization: string;
  role: string;
  location: string | null;
  description: string;
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
};

/** Expériences publiées, ordre chronologique inverse. */
export async function getPublishedExperiences(): Promise<PublicExperience[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.experiences);

  return prisma.experience.findMany({
    where: { isPublished: true },
    orderBy: [{ startDate: "desc" }, { sortOrder: "asc" }],
    select: {
      id: true,
      organization: true,
      role: true,
      location: true,
      description: true,
      startDate: true,
      endDate: true,
      isCurrent: true,
    },
  });
}
