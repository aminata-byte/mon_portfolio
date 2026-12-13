import { describe, expect, it } from "vitest";
import {
  parseAboutForm,
  parseSettingsForm,
  parseSocialLinkRows,
} from "@/features/settings/admin/schemas";

function form(values: Record<string, string | string[]>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) {
    for (const item of Array.isArray(value) ? value : [value]) data.append(key, item);
  }
  return data;
}

describe("parseAboutForm", () => {
  it("nettoie les textes, normalise les retours à la ligne et accepte une disponibilité vide", () => {
    const result = parseAboutForm(
      form({
        tagline: "  Une accroche assez longue. ",
        availability: " ",
        shortBio: "Premier paragraphe assez long.\r\n\r\nSecond paragraphe.",
      }),
    );
    expect(result).toEqual({
      success: true,
      data: {
        tagline: "Une accroche assez longue.",
        availability: null,
        shortBio: "Premier paragraphe assez long.\n\nSecond paragraphe.",
      },
    });
  });
  it("exige l'accroche et une présentation suffisante", () => {
    const result = parseAboutForm(form({ tagline: "", availability: "", shortBio: "court" }));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.fieldErrors.tagline).toBeDefined();
      expect(result.fieldErrors.shortBio).toBeDefined();
    }
  });
});

describe("parseSocialLinkRows", () => {
  it("ignore les lignes vides et garde l'ordre", () => {
    const result = parseSocialLinkRows(
      form({
        socialLabel: ["LinkedIn", "", "GitHub"],
        socialUrl: ["https://www.linkedin.com/in/x", "", "https://github.com/x"],
      }),
    );
    expect(result).toEqual({
      links: [
        { label: "LinkedIn", url: "https://www.linkedin.com/in/x" },
        { label: "GitHub", url: "https://github.com/x" },
      ],
    });
  });
  it("refuse une ligne incomplète ou une adresse non https, avec son numéro", () => {
    expect(parseSocialLinkRows(form({ socialLabel: ["", "GitHub"], socialUrl: ["", ""] }))).toEqual(
      { error: "Lien 2 : libellé et adresse obligatoires." },
    );
    expect(
      parseSocialLinkRows(form({ socialLabel: ["Site"], socialUrl: ["http://exemple.com"] })),
    ).toEqual({ error: "Lien 1 : adresse https:// valide attendue." });
    expect(
      parseSocialLinkRows(form({ socialLabel: ["X"], socialUrl: ["javascript:alert(1)"] })),
    ).toHaveProperty("error");
  });
});

describe("parseSettingsForm", () => {
  const valid = {
    publicEmail: " Contact@Exemple.com ",
    publicPhone: "+221 77 000 00 00",
    location: "Dakar, Sénégal",
    seoTitle: "",
    seoDescription: "",
    socialLabel: [""],
    socialUrl: [""],
  };
  it("accepte des coordonnées valides et vide ce qui est vide", () => {
    const result = parseSettingsForm(form(valid));
    expect(result).toEqual({
      success: true,
      data: {
        publicEmail: "contact@exemple.com",
        publicPhone: "+221 77 000 00 00",
        location: "Dakar, Sénégal",
        seoTitle: null,
        seoDescription: null,
        socialLinks: [],
      },
    });
  });
  it("signale l'email, le téléphone et les liens invalides ensemble", () => {
    const result = parseSettingsForm(
      form({
        ...valid,
        publicEmail: "pas-un-email",
        publicPhone: "123",
        socialLabel: ["GitHub"],
        socialUrl: [""],
      }),
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(Object.keys(result.fieldErrors).sort()).toEqual([
        "publicEmail",
        "publicPhone",
        "socialLinks",
      ]);
    }
  });
});
