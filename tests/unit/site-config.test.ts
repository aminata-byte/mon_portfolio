import { describe, expect, it } from "vitest";
import { parseSiteConfig } from "@/lib/site";

describe("parseSiteConfig", () => {
  it("par défaut : localhost et non indexable", () => {
    const config = parseSiteConfig({});
    expect(config.url.origin).toBe("http://localhost:3000");
    expect(config.indexable).toBe(false);
  });

  it("lit l'URL et active l'indexation uniquement sur « true »", () => {
    expect(parseSiteConfig({ SITE_URL: "https://exemple.sn", SITE_INDEXABLE: "true" })).toEqual({
      url: new URL("https://exemple.sn"),
      indexable: true,
    });
    expect(parseSiteConfig({ SITE_INDEXABLE: "false" }).indexable).toBe(false);
  });

  it.each([
    { SITE_URL: "pas-une-url" },
    { SITE_URL: "ftp://exemple.sn" },
    { SITE_INDEXABLE: "oui" },
  ])("refuse une configuration invalide %j", (env) => {
    expect(() => parseSiteConfig(env)).toThrow(/Configuration du site invalide/);
  });
});
