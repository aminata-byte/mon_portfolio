/**
 * CMS-03 : catégories et compétences contre la base locale.
 * Les éléments de test sont préfixés et supprimés ; l'ordre des catégories réelles est restauré.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const hasDb = Boolean(process.env.DATABASE_URL);
const PREFIX = "Test CMS-03";

describe.skipIf(!hasDb)("compétences (CMS)", async () => {
  const { prisma } = await import("@/lib/db/prisma");
  const service = await import("@/features/skills/admin/service");
  const { listSkillGroupsForAdmin } = await import("@/features/skills/admin/queries");
  const { getVisibleSkillGroups } = await import("@/features/skills/queries");

  let originalOrder: { id: string; sortOrder: number }[] = [];

  async function cleanup() {
    const groups = await prisma.skillGroup.findMany({
      where: { name: { startsWith: PREFIX } },
      select: { id: true },
    });
    const ids = groups.map((group) => group.id);
    await prisma.skill.deleteMany({ where: { groupId: { in: ids } } });
    await prisma.skillGroup.deleteMany({ where: { id: { in: ids } } });
  }

  beforeAll(async () => {
    await cleanup();
    originalOrder = await prisma.skillGroup.findMany({ select: { id: true, sortOrder: true } });
  });

  afterAll(async () => {
    await cleanup();
    for (const { id, sortOrder } of originalOrder) {
      await prisma.skillGroup.update({ where: { id }, data: { sortOrder } });
    }
    await prisma.$disconnect();
  });

  const group = (name: string) => ({
    name: `${PREFIX} ${name}`,
    description: null,
    isVisible: true,
  });

  it("crée des catégories en fin de liste et refuse un nom en double (casse ignorée)", async () => {
    const a = await service.createSkillGroup(group("A"));
    const b = await service.createSkillGroup(group("B"));
    const all = await listSkillGroupsForAdmin();
    expect(all.at(-2)?.id).toBe(a.id);
    expect(all.at(-1)?.id).toBe(b.id);
    await expect(service.createSkillGroup(group("a"))).rejects.toBeInstanceOf(
      service.SkillNameTakenError,
    );
    await expect(service.updateSkillGroup(b.id, group("A"))).rejects.toBeInstanceOf(
      service.SkillNameTakenError,
    );
  });

  it("ajoute, ordonne, déplace et masque des compétences", async () => {
    const [a, b] = (await listSkillGroupsForAdmin()).filter((g) => g.name.startsWith(PREFIX));
    const x = await service.createSkill({ name: "X", groupId: a!.id, isVisible: true });
    const y = await service.createSkill({ name: "Y", groupId: a!.id, isVisible: true });
    await expect(
      service.createSkill({ name: "x", groupId: a!.id, isVisible: true }),
    ).rejects.toBeInstanceOf(service.SkillNameTakenError);

    await service.moveSkill(y.id, "up");
    let groups = await listSkillGroupsForAdmin();
    expect(groups.find((g) => g.id === a!.id)?.skills.map((s) => s.name)).toEqual(["Y", "X"]);

    // Changer de catégorie : la compétence passe en fin de la nouvelle catégorie.
    await service.createSkill({ name: "Z", groupId: b!.id, isVisible: true });
    await service.updateSkill(x.id, { name: "X2", groupId: b!.id, isVisible: false });
    groups = await listSkillGroupsForAdmin();
    expect(groups.find((g) => g.id === b!.id)?.skills.map((s) => s.name)).toEqual(["Z", "X2"]);

    const publicNames = (await getVisibleSkillGroups()).flatMap((g) => g.skills);
    expect(publicNames).not.toContain("X2");
  });

  it("déplace une catégorie et renumérote l'ordre", async () => {
    const before = await listSkillGroupsForAdmin();
    const last = before.at(-1)!;
    await service.moveSkillGroup(last.id, "up");
    const after = await listSkillGroupsForAdmin();
    expect(after.at(-2)?.id).toBe(last.id);
    const orders = await prisma.skillGroup.findMany({
      orderBy: { sortOrder: "asc" },
      select: { sortOrder: true },
    });
    expect(orders.map((o) => o.sortOrder)).toEqual(orders.map((_, i) => i));
  });

  it("refuse de supprimer une catégorie non vide, puis la supprime une fois vide", async () => {
    const [a] = (await listSkillGroupsForAdmin()).filter((g) => g.name === `${PREFIX} A`);
    await expect(service.deleteSkillGroup(a!.id)).rejects.toBeInstanceOf(
      service.SkillGroupNotEmptyError,
    );
    for (const skill of a!.skills) await service.deleteSkill(skill.id);
    await service.deleteSkillGroup(a!.id);
    expect(await prisma.skillGroup.count({ where: { id: a!.id } })).toBe(0);
    await expect(service.deleteSkill("inexistant")).rejects.toBeInstanceOf(
      service.SkillNotFoundError,
    );
  });
});
