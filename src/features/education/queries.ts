import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { CACHE_TAGS } from "@/lib/cache/tags";

export type PublicEducation = {
  id: string;
  institution: string;
  degree: string;
  field: string | null;
  description: string | null;
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
};

/** Formations publiées, ordre chronologique inverse. */
export async function getPublishedEducation(): Promise<PublicEducation[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.education);

  return prisma.education.findMany({
    where: { isPublished: true },
    orderBy: [{ startDate: "desc" }, { sortOrder: "asc" }],
    select: {
      id: true,
      institution: true,
      degree: true,
      field: true,
      description: true,
      startDate: true,
      endDate: true,
      isCurrent: true,
    },
  });
}
