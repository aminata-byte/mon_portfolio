import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { formatFileSize } from "@/lib/utils/file-size";
import { RESUME_DOWNLOAD_NAME } from "./limits";

export type PublicResume = { href: string; downloadName: string; sizeLabel: string };

/**
 * Lien de téléchargement du CV publié, ou null s'il n'y en a pas (le site masque alors le lien).
 * Sur Vercel Blob (autre domaine), l'attribut `download` est ignoré : `?download=1` force le téléchargement.
 */
export function toPublicResume(media: { url: string; sizeBytes: number }): PublicResume {
  const href = /^https?:\/\//.test(media.url) ? `${media.url}?download=1` : media.url;
  return {
    href,
    downloadName: RESUME_DOWNLOAD_NAME,
    sizeLabel: formatFileSize(media.sizeBytes),
  };
}

export async function getPublicResume(): Promise<PublicResume | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.resume);

  const resume = await prisma.resume.findFirst({
    where: { isActive: true },
    orderBy: { updatedAt: "desc" },
    select: { media: { select: { url: true, sizeBytes: true } } },
  });
  return resume ? toPublicResume(resume.media) : null;
}

export type AdminResume = {
  id: string;
  originalFilename: string;
  isActive: boolean;
  updatedAt: Date;
  url: string;
  sizeLabel: string;
};

/** CV conservé (publié ou non), lu sans cache pour le CMS. */
export async function getResumeForAdmin(): Promise<AdminResume | null> {
  const resume = await prisma.resume.findFirst({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      originalFilename: true,
      isActive: true,
      updatedAt: true,
      media: { select: { url: true, sizeBytes: true } },
    },
  });
  if (!resume) return null;
  return {
    id: resume.id,
    originalFilename: resume.originalFilename,
    isActive: resume.isActive,
    updatedAt: resume.updatedAt,
    url: resume.media.url,
    sizeLabel: formatFileSize(resume.media.sizeBytes),
  };
}
