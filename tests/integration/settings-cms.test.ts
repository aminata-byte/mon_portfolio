/**
 * CMS-05 : À propos et Paramètres contre la base locale.
 * La ligne « site » est sauvegardée avant les tests et restaurée à l'identique après.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("paramètres (CMS)", async () => {
  const { prisma } = await import("@/lib/db/prisma");
  const { updateAbout, updateSettings } = await import("@/features/settings/admin/service");
  const { getSettingsForEdit } = await import("@/features/settings/admin/queries");
  const queries = await import("@/features/settings/queries");
  const { DEFAULT_SEO } = await import("@/lib/site");

  type Row = NonNullable<Awaited<ReturnType<typeof prisma.siteSettings.findUnique>>>;
  let original: Row | null = null;

  beforeAll(async () => {
    original = await prisma.siteSettings.findUnique({ where: { id: "site" } });
  });

  afterAll(async () => {
    if (original) {
      const { tagline, availability, shortBio, publicEmail, publicPhone, location, socialLinks } =
        original;
      await prisma.siteSettings.update({
        where: { id: "site" },
        data: {
          tagline,
          availability,
          shortBio,
          publicEmail,
          publicPhone,
          location,
          socialLinks: socialLinks ?? [],
          seoTitle: original.seoTitle,
          seoDescription: original.seoDescription,
        },
      });
    } else {
      await prisma.siteSettings.deleteMany({ where: { id: "site" } });
    }
    await prisma.$disconnect();
  });

  it("enregistre les textes À propos et les expose au site", async () => {
    await updateAbout({
      tagline: "Accroche de test CMS-05.",
      availability: null,
      shortBio: "Paragraphe un de test.\n\nParagraphe deux.",
    });
    expect(await queries.getPublicHero()).toEqual({
      lead: "Accroche de test CMS-05.",
      availability: null,
    });
    expect(await queries.getPublicBio()).toEqual(["Paragraphe un de test.", "Paragraphe deux."]);
  });

  it("enregistre les coordonnées, les liens et le référencement", async () => {
    await updateSettings({
      publicEmail: "test-cms05@exemple.invalid",
      publicPhone: null,
      location: "Thiès",
      socialLinks: [{ label: "GitHub", url: "https://github.com/test" }],
      seoTitle: "Titre de test",
      seoDescription: null,
    });
    expect(await queries.getPublicContactSettings()).toEqual({
      publicEmail: "test-cms05@exemple.invalid",
      publicPhone: null,
      location: "Thiès",
      socialLinks: [{ label: "GitHub", url: "https://github.com/test" }],
    });
    // Description vide : valeur par défaut.
    expect(await queries.getSeoSettings()).toEqual({
      title: "Titre de test",
      description: DEFAULT_SEO.description,
    });
    const edit = await getSettingsForEdit();
    expect(edit.publicPhone).toBe("");
    expect(edit.socialLinks).toHaveLength(1);
  });
});
