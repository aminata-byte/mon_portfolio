import { describe, expect, it } from "vitest";
import { parseEducationForm } from "@/features/education/admin/schemas";
import { parseExperienceForm } from "@/features/experiences/admin/schemas";
import { parseMonth, periodSchema, toMonthValue } from "@/features/periods/schema";

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

const utc = (year: number, month: number) => new Date(Date.UTC(year, month - 1, 1));

describe("parseMonth / toMonthValue", () => {
  it("convertit AAAA-MM en 1er du mois UTC, et inversement", () => {
    expect(parseMonth("2025-09")).toEqual(utc(2025, 9));
    expect(toMonthValue(utc(2025, 9))).toBe("2025-09");
    expect(toMonthValue(null)).toBe("");
  });
  it("refuse un format ou une année hors bornes", () => {
    for (const value of ["2025-13", "2025-9", "25-09", "1900-01", "2025-09-01", ""]) {
      expect(parseMonth(value)).toBeNull();
    }
  });
});

describe("periodSchema", () => {
  const parse = (values: { startDate: string; endDate: string; isCurrent: string | null }) =>
    periodSchema.safeParse(values);

  it("accepte une période terminée", () => {
    expect(parse({ startDate: "2025-09", endDate: "2025-12", isCurrent: null }).data).toEqual({
      startDate: utc(2025, 9),
      endDate: utc(2025, 12),
      isCurrent: false,
    });
  });
  it("« en cours » efface la date de fin", () => {
    expect(parse({ startDate: "2025-09", endDate: "2025-12", isCurrent: "on" }).data).toEqual({
      startDate: utc(2025, 9),
      endDate: null,
      isCurrent: true,
    });
  });
  it("exige le début, et la fin si ce n'est pas en cours", () => {
    const result = parse({ startDate: "", endDate: "", isCurrent: null });
    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((issue) => issue.path[0]);
    expect(paths).toContain("startDate");
    expect(paths).toContain("endDate");
  });
  it("refuse une fin antérieure au début", () => {
    const result = parse({ startDate: "2025-09", endDate: "2025-08", isCurrent: null });
    expect(result.error?.issues[0]?.message).toMatch(/postérieure/);
  });
});

describe("parseExperienceForm", () => {
  const valid = {
    role: "Développeuse web",
    organization: "Structure",
    location: " ",
    description: "Description suffisamment longue.",
    startDate: "2025-09",
    endDate: "2025-12",
  };
  it("renvoie les données nettoyées", () => {
    const result = parseExperienceForm(form(valid));
    expect(result.success && result.data).toMatchObject({ location: null, isCurrent: false });
  });
  it("regroupe les erreurs de contenu et de période", () => {
    const result = parseExperienceForm(form({ ...valid, role: "D", endDate: "2024-01" }));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.fieldErrors.role).toBeDefined();
      expect(result.fieldErrors.endDate).toBeDefined();
    }
  });
});

describe("parseEducationForm", () => {
  it("accepte une formation sans spécialité ni description", () => {
    const result = parseEducationForm(
      form({ degree: "Licence 3", institution: "ISI", startDate: "2025-01", endDate: "2026-01" }),
    );
    expect(result.success && result.data).toMatchObject({ field: null, description: null });
  });
  it("exige le diplôme et l'établissement", () => {
    const result = parseEducationForm(form({ degree: "", institution: "", startDate: "2025-01" }));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(Object.keys(result.fieldErrors).sort()).toEqual(["degree", "endDate", "institution"]);
    }
  });
});
