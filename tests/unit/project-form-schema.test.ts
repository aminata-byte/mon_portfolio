import { describe, expect, it } from "vitest";
import { parseProjectForm } from "@/features/projects/admin/schemas";

function form(values: Record<string, string | string[]>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) {
    for (const item of Array.isArray(value) ? value : [value]) data.append(key, item);
  }
  return data;
}

const valid = {
  title: "Plateforme d'Été",
  slug: "",
  excerpt: "Un résumé assez long.",
  description: "Une description assez longue.",
  context: "",
  role: "",
  demoUrl: "",
  repositoryUrl: "https://github.com/exemple/projet",
  sortOrder: "3",
  newTechnologies: "Next.js, Prisma, Next.js",
  coverAlt: "",
};

describe("parseProjectForm", () => {
  it("déduit l'adresse du titre et normalise les champs vides", () => {
    const result = parseProjectForm(
      form({ ...valid, featured: "on", technologyIds: ["t1", "t2"] }),
    );
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.slug).toBe("plateforme-d-ete");
    expect(result.data.context).toBeNull();
    expect(result.data.demoUrl).toBeNull();
    expect(result.data.featured).toBe(true);
    expect(result.data.sortOrder).toBe(3);
    expect(result.data.technologyIds).toEqual(["t1", "t2"]);
    expect(result.data.newTechnologies).toEqual(["Next.js", "Prisma"]);
  });

  it("normalise une adresse saisie", () => {
    const result = parseProjectForm(form({ ...valid, slug: "Mon Projet 2026" }));
    expect(result.success && result.data.slug).toBe("mon-projet-2026");
  });

  it("rattache les erreurs à leur champ", () => {
    const result = parseProjectForm(
      form({ ...valid, title: "x", demoUrl: "http://non-securise.example", sortOrder: "abc" }),
    );
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(Object.keys(result.fieldErrors).sort()).toEqual(["demoUrl", "sortOrder", "title"]);
  });

  it("refuse les liens non https (javascript:, http:)", () => {
    for (const url of ["javascript:alert(1)", "http://exemple.com"]) {
      const result = parseProjectForm(form({ ...valid, repositoryUrl: url }));
      expect(result.success).toBe(false);
    }
  });
});
