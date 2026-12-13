import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { DEFAULT_SEO } from "@/lib/site";
import { parsePublicPhone, parseSocialLinks, type PublicPhone, type SocialLink } from "./schemas";

export type PublicContactSettings = {
  publicEmail: string | null;
  publicPhone: PublicPhone | null;
  location: string | null;
  socialLinks: SocialLink[];
};

/** Coordonnées publiques choisies par l'administratrice (vides tant qu'elles ne sont pas renseignées). */
export async function getPublicContactSettings(): Promise<PublicContactSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.settings);

  const settings = await prisma.siteSettings.findUnique({
    where: { id: "site" },
    select: { publicEmail: true, publicPhone: true, location: true, socialLinks: true },
  });

  return {
    publicEmail: settings?.publicEmail ?? null,
    publicPhone: parsePublicPhone(settings?.publicPhone),
    location: settings?.location?.trim() || null,
    socialLinks: parseSocialLinks(settings?.socialLinks),
  };
}

/** Présentation publique (section « À propos »), découpée en paragraphes sur les lignes vides. */
export async function getPublicBio(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.settings);

  const settings = await prisma.siteSettings.findUnique({
    where: { id: "site" },
    select: { shortBio: true },
  });

  return (settings?.shortBio ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export type PublicHero = { lead: string | null; availability: string | null };

/** Accroche et disponibilité du Hero (la disponibilité vide masque la ligne). */
export async function getPublicHero(): Promise<PublicHero> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.settings);

  const settings = await prisma.siteSettings.findUnique({
    where: { id: "site" },
    select: { tagline: true, availability: true },
  });
  return {
    lead: settings?.tagline?.trim() || null,
    availability: settings?.availability?.trim() || null,
  };
}

export type SeoSettings = { title: string; description: string };

/** Titre et description pour les moteurs de recherche et le partage, avec valeurs par défaut. */
export async function getSeoSettings(): Promise<SeoSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.settings);

  const settings = await prisma.siteSettings.findUnique({
    where: { id: "site" },
    select: { seoTitle: true, seoDescription: true },
  });
  return {
    title: settings?.seoTitle?.trim() || DEFAULT_SEO.title,
    description: settings?.seoDescription?.trim() || DEFAULT_SEO.description,
  };
}
