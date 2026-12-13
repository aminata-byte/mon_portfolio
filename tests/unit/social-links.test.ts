import { describe, expect, it } from "vitest";
import { parseSocialLinks } from "@/features/settings/schemas";

describe("parseSocialLinks", () => {
  it("accepte une liste valide", () => {
    expect(parseSocialLinks([{ label: "GitHub", url: "https://github.com/exemple" }])).toEqual([
      { label: "GitHub", url: "https://github.com/exemple" },
    ]);
  });

  it.each([
    ["non-tableau", { label: "x" }],
    ["URL non https", [{ label: "Site", url: "http://exemple.com" }]],
    ["schéma javascript:", [{ label: "X", url: "javascript:alert(1)" }]],
    ["libellé vide", [{ label: " ", url: "https://exemple.com" }]],
    ["null", null],
  ])("renvoie une liste vide pour une donnée invalide (%s)", (_case, value) => {
    expect(parseSocialLinks(value)).toEqual([]);
  });
});

describe("parsePublicPhone", async () => {
  const { parsePublicPhone } = await import("@/features/settings/schemas");

  it("garde l'affichage et normalise le lien tel:", () => {
    expect(parsePublicPhone("+221 77 992 92 09")).toEqual({
      display: "+221 77 992 92 09",
      href: "tel:+221779929209",
    });
  });

  it.each([null, "", "abc", "12", "+221 77 992 92 09 <script>"])("ignore %s", (value) => {
    expect(parsePublicPhone(value)).toBeNull();
  });
});
