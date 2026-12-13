import { describe, expect, it } from "vitest";
import { isValidSlug, slugify } from "@/lib/utils/slug";

describe("slugify", () => {
  it("retire les accents et met en minuscules", () => {
    expect(slugify("Écran Données Été")).toBe("ecran-donnees-ete");
  });

  it("remplace les séparateurs et supprime les tirets en bordure", () => {
    expect(slugify("  Projet -- n°1 / démo !  ")).toBe("projet-n-1-demo");
  });

  it("limite la longueur sans tiret final", () => {
    const slug = slugify(`${"a".repeat(79)} b`);
    expect(slug.length).toBeLessThanOrEqual(80);
    expect(slug.endsWith("-")).toBe(false);
  });

  it("renvoie une chaîne vide pour une entrée sans caractère utile", () => {
    expect(slugify("!!!")).toBe("");
  });
});

describe("isValidSlug", () => {
  it("accepte un slug normalisé", () => {
    expect(isValidSlug("mon-projet-2")).toBe(true);
  });

  it.each(["", "Mon-Projet", "-debut", "fin-", "double--tiret", "a b"])("refuse %j", (value) => {
    expect(isValidSlug(value)).toBe(false);
  });
});
