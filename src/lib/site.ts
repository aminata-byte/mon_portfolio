import { z } from "zod";

/**
 * Configuration publique du site (URL canonique, indexation).
 * SITE_URL : domaine final, à définir au lancement (défaut : localhost en développement).
 * SITE_INDEXABLE : « true » uniquement en production validée ; sinon noindex + robots.txt fermé.
 */
const siteEnvSchema = z.object({
  SITE_URL: z.url({ protocol: /^https?$/ }).default("http://localhost:3000"),
  SITE_INDEXABLE: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
});

export type SiteConfig = { url: URL; indexable: boolean };

export function parseSiteConfig(env: Record<string, string | undefined>): SiteConfig {
  const parsed = siteEnvSchema.safeParse({
    SITE_URL: env.SITE_URL || undefined,
    SITE_INDEXABLE: env.SITE_INDEXABLE || undefined,
  });
  if (!parsed.success) {
    const keys = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Configuration du site invalide : ${keys}`);
  }
  return { url: new URL(parsed.data.SITE_URL), indexable: parsed.data.SITE_INDEXABLE };
}

export const siteConfig: SiteConfig = parseSiteConfig(process.env);

export const SITE_NAME = "Aminata DIANE";
export const SITE_DESCRIPTION =
  "Portfolio d'Aminata DIANE, développeuse web junior diplômée en Génie Logiciel (ISI, Dakar) : projets, compétences et parcours.";

/** Titre et description par défaut, remplacés par ceux saisis dans le CMS (Paramètres). */
export const DEFAULT_SEO = {
  title: `${SITE_NAME} — Développeuse web junior`,
  description: SITE_DESCRIPTION,
} as const;

export function absoluteUrl(path: string): string {
  return new URL(path, siteConfig.url).toString();
}

/** Open Graph commun : une page qui définit openGraph remplace celui du layout, d'où ce socle partagé. */
export const defaultOpenGraph: {
  type: "website";
  locale: string;
  siteName: string;
  images: { url: string; width: number; height: number; alt: string }[];
} = {
  type: "website",
  locale: "fr_FR",
  siteName: SITE_NAME,
  images: [
    { url: "/og-image", width: 1200, height: 630, alt: `${SITE_NAME} — Développeuse web junior` },
  ],
};
