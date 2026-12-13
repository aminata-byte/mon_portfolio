import { describe, expect, it } from "vitest";
import { formatPeriod, toDateTimeAttr } from "@/lib/utils/dates";

const d = (iso: string) => new Date(`${iso}T00:00:00Z`);

describe("formatPeriod", () => {
  it("formate une période terminée au mois", () => {
    expect(formatPeriod({ start: d("2025-09-01"), end: d("2025-12-31"), isCurrent: false })).toBe(
      "sept. 2025 – déc. 2025",
    );
  });

  it("indique « depuis » pour un élément en cours ou sans fin", () => {
    expect(formatPeriod({ start: d("2025-09-01"), end: null, isCurrent: true })).toBe(
      "depuis sept. 2025",
    );
    expect(formatPeriod({ start: d("2025-09-01"), end: d("2026-01-01"), isCurrent: true })).toBe(
      "depuis sept. 2025",
    );
  });

  it("formate à l'année pour les formations", () => {
    expect(
      formatPeriod({ start: d("2025-01-01"), end: d("2026-01-01"), isCurrent: false }, "year"),
    ).toBe("2025 – 2026");
  });

  it("n'affiche qu'une valeur quand début et fin coïncident", () => {
    expect(
      formatPeriod({ start: d("2025-01-01"), end: d("2025-06-01"), isCurrent: false }, "year"),
    ).toBe("2025");
  });

  it("utilise l'UTC (pas de glissement au 31 décembre)", () => {
    expect(formatPeriod({ start: d("2024-12-31"), end: d("2025-01-01"), isCurrent: false })).toBe(
      "déc. 2024 – janv. 2025",
    );
  });
});

describe("toDateTimeAttr", () => {
  it("donne AAAA-MM ou AAAA", () => {
    expect(toDateTimeAttr(d("2025-09-01"))).toBe("2025-09");
    expect(toDateTimeAttr(d("2025-09-01"), "year")).toBe("2025");
  });
});
