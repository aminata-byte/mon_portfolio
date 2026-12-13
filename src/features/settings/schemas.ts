import { z } from "zod";

/** Liens sociaux stockés en JSON dans SiteSettings.socialLinks. */
export const socialLinkSchema = z.object({
  label: z.string().trim().min(1).max(40),
  url: z.url({ protocol: /^https$/ }),
});

export const socialLinksSchema = z.array(socialLinkSchema).max(10);

export type SocialLink = z.infer<typeof socialLinkSchema>;

/** Lecture tolérante : une donnée invalide en base n'est jamais affichée. */
export function parseSocialLinks(value: unknown): SocialLink[] {
  const parsed = socialLinksSchema.safeParse(value);
  return parsed.success ? parsed.data : [];
}

/** Téléphone public : chiffres, espaces, points, tirets et « + » initial ; 8 à 15 chiffres. */
export const publicPhoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9][0-9 .-]{6,22}$/, "Numéro de téléphone invalide.")
  .refine((value) => {
    const digits = value.replace(/\D/g, "").length;
    return digits >= 8 && digits <= 15;
  }, "Numéro de téléphone invalide.");

export type PublicPhone = { display: string; href: string };

/** Lecture tolérante du téléphone : affichage tel quel et lien `tel:` normalisé. */
export function parsePublicPhone(value: string | null | undefined): PublicPhone | null {
  const parsed = publicPhoneSchema.safeParse(value ?? "");
  if (!parsed.success) return null;
  const plus = parsed.data.startsWith("+") ? "+" : "";
  return { display: parsed.data, href: `tel:${plus}${parsed.data.replace(/\D/g, "")}` };
}
