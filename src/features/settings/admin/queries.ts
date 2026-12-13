import "server-only";
import { prisma } from "@/lib/db/prisma";
import { parseSocialLinks, type SocialLink } from "../schemas";

export type SettingsForEdit = {
  tagline: string;
  availability: string;
  shortBio: string;
  publicEmail: string;
  publicPhone: string;
  location: string;
  socialLinks: SocialLink[];
  seoTitle: string;
  seoDescription: string;
  updatedAt: Date | null;
};

/** Valeurs actuelles pour les formulaires du CMS, lues sans cache ("" si non renseigné). */
export async function getSettingsForEdit(): Promise<SettingsForEdit> {
  const s = await prisma.siteSettings.findUnique({ where: { id: "site" } });
  return {
    tagline: s?.tagline ?? "",
    availability: s?.availability ?? "",
    shortBio: s?.shortBio ?? "",
    publicEmail: s?.publicEmail ?? "",
    publicPhone: s?.publicPhone ?? "",
    location: s?.location ?? "",
    socialLinks: parseSocialLinks(s?.socialLinks),
    seoTitle: s?.seoTitle ?? "",
    seoDescription: s?.seoDescription ?? "",
    updatedAt: s?.updatedAt ?? null,
  };
}
