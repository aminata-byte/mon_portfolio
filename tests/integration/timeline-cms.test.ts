/**
 * CMS-04 : expériences et formations contre la base locale. Les éléments de test
 * sont marqués et supprimés ; les données réelles ne sont pas modifiées.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const hasDb = Boolean(process.env.DATABASE_URL);
const MARK = "Test CMS-04";
const utc = (year: number, month: number) => new Date(Date.UTC(year, month - 1, 1));

describe.skipIf(!hasDb)("expériences et formations (CMS)", async () => {
  const { prisma } = await import("@/lib/db/prisma");
  const experiences = await import("@/features/experiences/admin/service");
  const education = await import("@/features/education/admin/service");
  const { listExperiencesForAdmin } = await import("@/features/experiences/admin/queries");
  const { getPublishedExperiences } = await import("@/features/experiences/queries");
  const { getPublishedEducation } = await import("@/features/education/queries");

  async function cleanup() {
    await prisma.experience.deleteMany({ where: { organization: MARK } });
    await prisma.education.deleteMany({ where: { institution: MARK } });
  }
  beforeAll(cleanup);
  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  it("crée une expérience non publiée, la publie, la modifie puis la supprime", async () => {
    const { id } = await experiences.createExperience({
      role: "Poste de test",
      organization: MARK,
      location: null,
      description: "Description de test.",
      startDate: utc(2030, 1),
      endDate: null,
      isCurrent: true,
    });
    expect((await getPublishedExperiences()).some((item) => item.id === id)).toBe(false);

    await experiences.setExperiencePublished(id, true);
    const published = await getPublishedExperiences();
    // Plus récente d'abord : la date de 2030 passe en tête.
    expect(published[0]?.id).toBe(id);

    await experiences.updateExperience(id, {
      role: "Poste modifié",
      organization: MARK,
      location: "Dakar",
      description: "Description modifiée.",
      startDate: utc(2030, 1),
      endDate: utc(2030, 6),
      isCurrent: false,
    });
    const listed = (await listExperiencesForAdmin()).find((item) => item.id === id);
    expect(listed).toMatchObject({ role: "Poste modifié", isCurrent: false, isPublished: true });
    expect(listed?.endDate).toEqual(utc(2030, 6));

    await experiences.deleteExperience(id);
    await expect(experiences.deleteExperience(id)).rejects.toBeInstanceOf(
      experiences.ExperienceNotFoundError,
    );
    await expect(experiences.setExperiencePublished(id, true)).rejects.toBeInstanceOf(
      experiences.ExperienceNotFoundError,
    );
  });

  it("gère une formation de la même façon", async () => {
    const { id } = await education.createEducation({
      kind: "DEGREE",
      degree: "Diplôme de test",
      field: null,
      institution: MARK,
      description: null,
      startDate: utc(2029, 1),
      endDate: utc(2029, 12),
      isCurrent: false,
    });
    expect((await getPublishedEducation()).some((item) => item.id === id)).toBe(false);
    await education.setEducationPublished(id, true);
    expect((await getPublishedEducation()).some((item) => item.id === id)).toBe(true);
    await education.setEducationPublished(id, false);
    expect((await getPublishedEducation()).some((item) => item.id === id)).toBe(false);
    await education.deleteEducation(id);
    await expect(
      education.updateEducation(id, {
        kind: "DEGREE",
        degree: "x",
        field: null,
        institution: MARK,
        description: null,
        startDate: utc(2029, 1),
        endDate: null,
        isCurrent: true,
      }),
    ).rejects.toBeInstanceOf(education.EducationNotFoundError);
  });

  it("place une certification sans date après les diplômes", async () => {
    const certification = await education.createEducation({
      kind: "CERTIFICATION",
      degree: "Certification de test",
      field: null,
      institution: MARK,
      description: null,
      startDate: null,
      endDate: null,
      isCurrent: false,
    });
    const degree = await education.createEducation({
      kind: "DEGREE",
      degree: "Diplôme ancien de test",
      field: null,
      institution: MARK,
      description: null,
      startDate: utc(1990, 1),
      endDate: utc(1991, 1),
      isCurrent: false,
    });
    await education.setEducationPublished(certification.id, true);
    await education.setEducationPublished(degree.id, true);
    const items = await getPublishedEducation();
    const ids = items.map((item) => item.id);
    // Même plus ancien, le diplôme passe avant la certification.
    expect(ids.indexOf(degree.id)).toBeLessThan(ids.indexOf(certification.id));
    // Indépendant des données déjà présentes : aucun diplôme après une certification.
    const firstCertification = items.findIndex((item) => item.kind === "CERTIFICATION");
    expect(items.slice(firstCertification).every((item) => item.kind === "CERTIFICATION")).toBe(
      true,
    );
  });
});
