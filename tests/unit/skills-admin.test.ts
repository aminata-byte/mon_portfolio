import { describe, expect, it } from "vitest";
import { isMoveDirection, reorder } from "@/features/skills/admin/order";
import { parseSkillForm, parseSkillGroupForm } from "@/features/skills/admin/schemas";

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

describe("reorder", () => {
  it("échange un élément avec son voisin et renumérote 0..n-1", () => {
    expect(reorder(["a", "b", "c"], "c", "up")).toEqual([
      { id: "a", sortOrder: 0 },
      { id: "c", sortOrder: 1 },
      { id: "b", sortOrder: 2 },
    ]);
    expect(reorder(["a", "b"], "a", "down")?.map((item) => item.id)).toEqual(["b", "a"]);
  });
  it("ne fait rien en bout de liste ou pour un élément absent", () => {
    expect(reorder(["a", "b"], "a", "up")).toBeNull();
    expect(reorder(["a", "b"], "b", "down")).toBeNull();
    expect(reorder(["a"], "z", "up")).toBeNull();
  });
  it("valide la direction", () => {
    expect(isMoveDirection("up")).toBe(true);
    expect(isMoveDirection("gauche")).toBe(false);
    expect(isMoveDirection(null)).toBe(false);
  });
});

describe("parseSkillGroupForm", () => {
  it("nettoie les champs et lit la case à cocher", () => {
    expect(
      parseSkillGroupForm(form({ name: "  Mobile ", description: " ", isVisible: "on" })),
    ).toEqual({ success: true, data: { name: "Mobile", description: null, isVisible: true } });
    const hidden = parseSkillGroupForm(form({ name: "Mobile", description: "" }));
    expect(hidden.success && hidden.data.isVisible).toBe(false);
  });
  it("signale un nom trop court ou une description trop longue", () => {
    const result = parseSkillGroupForm(form({ name: "M", description: "x".repeat(301) }));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.fieldErrors.name).toMatch(/2 caractères minimum/);
      expect(result.fieldErrors.description).toMatch(/300 caractères maximum/);
    }
  });
});

describe("parseSkillForm", () => {
  it("exige un nom et une catégorie", () => {
    const result = parseSkillForm(form({ name: "  ", groupId: "" }));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.fieldErrors.name).toBeDefined();
      expect(result.fieldErrors.groupId).toBeDefined();
    }
  });
  it("accepte une compétence valide", () => {
    expect(parseSkillForm(form({ name: "Docker", groupId: "g1", isVisible: "on" }))).toEqual({
      success: true,
      data: { name: "Docker", groupId: "g1", isVisible: true },
    });
  });
});
