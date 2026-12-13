import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { colors, contrastPairs, contrastRatio } from "@/lib/design/tokens";

describe("contrastRatio", () => {
  it("donne 21 entre noir et blanc et 1 entre deux couleurs identiques", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#101d32", "#101d32")).toBeCloseTo(1, 5);
  });
});

describe("couples de contraste du design system", () => {
  it.each(contrastPairs)("$fg sur $bg ≥ $min ($usage)", ({ fg, bg, min }) => {
    expect(contrastRatio(colors[fg], colors[bg])).toBeGreaterThanOrEqual(min);
  });
});

describe("cohérence tokens.ts ↔ globals.css", () => {
  const css = readFileSync("src/app/globals.css", "utf8");

  it.each(Object.entries(colors))("--color-%s vaut %s", (name, value) => {
    const match = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6});`));
    expect(match?.[1]?.toLowerCase()).toBe(value);
  });
});
