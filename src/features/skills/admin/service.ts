import "server-only";
import { prisma } from "@/lib/db/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { MoveDirection } from "./limits";
import { reorder } from "./order";
import type { SkillGroupInput, SkillInput } from "./schemas";

export class SkillNotFoundError extends Error {
  constructor(what: "compétence" | "catégorie") {
    super(
      what === "catégorie" ? "Cette catégorie n'existe plus." : "Cette compétence n'existe plus.",
    );
    this.name = "SkillNotFoundError";
  }
}

/** Doublon de nom (sans tenir compte de la casse) : catégorie, ou compétence dans sa catégorie. */
export class SkillNameTakenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SkillNameTakenError";
  }
}

export class SkillGroupNotEmptyError extends Error {
  constructor() {
    super("Supprimez ou déplacez d'abord les compétences de cette catégorie.");
    this.name = "SkillGroupNotEmptyError";
  }
}

const sameName = (name: string) => ({ equals: name, mode: "insensitive" as const });

async function nextSortOrder(
  tx: Prisma.TransactionClient,
  scope: { groupId: string } | null,
): Promise<number> {
  const last = scope
    ? await tx.skill.aggregate({ where: scope, _max: { sortOrder: true } })
    : await tx.skillGroup.aggregate({ _max: { sortOrder: true } });
  return (last._max.sortOrder ?? -1) + 1;
}

// --- Catégories ---

export async function createSkillGroup(input: SkillGroupInput): Promise<{ id: string }> {
  return prisma.$transaction(async (tx) => {
    if (await tx.skillGroup.findFirst({ where: { name: sameName(input.name) } })) {
      throw new SkillNameTakenError("Une catégorie porte déjà ce nom.");
    }
    return tx.skillGroup.create({
      data: { ...input, sortOrder: await nextSortOrder(tx, null) },
      select: { id: true },
    });
  });
}

export async function updateSkillGroup(id: string, input: SkillGroupInput): Promise<void> {
  await prisma.$transaction(async (tx) => {
    if (!(await tx.skillGroup.findUnique({ where: { id }, select: { id: true } }))) {
      throw new SkillNotFoundError("catégorie");
    }
    const duplicate = await tx.skillGroup.findFirst({
      where: { name: sameName(input.name), id: { not: id } },
    });
    if (duplicate) throw new SkillNameTakenError("Une catégorie porte déjà ce nom.");
    await tx.skillGroup.update({ where: { id }, data: input });
  });
}

export async function setSkillGroupVisible(id: string, isVisible: boolean): Promise<void> {
  const result = await prisma.skillGroup.updateMany({ where: { id }, data: { isVisible } });
  if (result.count === 0) throw new SkillNotFoundError("catégorie");
}

/** Suppression refusée tant que la catégorie contient des compétences. */
export async function deleteSkillGroup(id: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const group = await tx.skillGroup.findUnique({
      where: { id },
      select: { _count: { select: { skills: true } } },
    });
    if (!group) throw new SkillNotFoundError("catégorie");
    if (group._count.skills > 0) throw new SkillGroupNotEmptyError();
    await tx.skillGroup.delete({ where: { id } });
  });
}

export async function moveSkillGroup(id: string, direction: MoveDirection): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const groups = await tx.skillGroup.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true },
    });
    const updates = reorder(
      groups.map((group) => group.id),
      id,
      direction,
    );
    for (const { id: groupId, sortOrder } of updates ?? []) {
      await tx.skillGroup.update({ where: { id: groupId }, data: { sortOrder } });
    }
  });
}

// --- Compétences ---

async function assertUniqueSkill(
  tx: Prisma.TransactionClient,
  name: string,
  groupId: string,
  exceptId?: string,
): Promise<void> {
  const duplicate = await tx.skill.findFirst({
    where: { groupId, name: sameName(name), ...(exceptId ? { id: { not: exceptId } } : {}) },
    select: { id: true },
  });
  if (duplicate) throw new SkillNameTakenError("Cette compétence existe déjà dans la catégorie.");
}

async function assertGroupExists(tx: Prisma.TransactionClient, groupId: string): Promise<void> {
  if (!(await tx.skillGroup.findUnique({ where: { id: groupId }, select: { id: true } }))) {
    throw new SkillNotFoundError("catégorie");
  }
}

/** Ajoutée visible, en fin de catégorie. */
export async function createSkill(input: SkillInput): Promise<{ id: string }> {
  return prisma.$transaction(async (tx) => {
    await assertGroupExists(tx, input.groupId);
    await assertUniqueSkill(tx, input.name, input.groupId);
    return tx.skill.create({
      data: { ...input, sortOrder: await nextSortOrder(tx, { groupId: input.groupId }) },
      select: { id: true },
    });
  });
}

/** Changer de catégorie place la compétence en fin de sa nouvelle catégorie. */
export async function updateSkill(id: string, input: SkillInput): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const current = await tx.skill.findUnique({ where: { id }, select: { groupId: true } });
    if (!current) throw new SkillNotFoundError("compétence");
    await assertGroupExists(tx, input.groupId);
    await assertUniqueSkill(tx, input.name, input.groupId, id);
    const moved = current.groupId !== input.groupId;
    await tx.skill.update({
      where: { id },
      data: {
        ...input,
        ...(moved ? { sortOrder: await nextSortOrder(tx, { groupId: input.groupId }) } : {}),
      },
    });
  });
}

export async function setSkillVisible(id: string, isVisible: boolean): Promise<void> {
  const result = await prisma.skill.updateMany({ where: { id }, data: { isVisible } });
  if (result.count === 0) throw new SkillNotFoundError("compétence");
}

export async function deleteSkill(id: string): Promise<void> {
  const result = await prisma.skill.deleteMany({ where: { id } });
  if (result.count === 0) throw new SkillNotFoundError("compétence");
}

export async function moveSkill(id: string, direction: MoveDirection): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const skill = await tx.skill.findUnique({ where: { id }, select: { groupId: true } });
    if (!skill) throw new SkillNotFoundError("compétence");
    const siblings = await tx.skill.findMany({
      where: { groupId: skill.groupId },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true },
    });
    const updates = reorder(
      siblings.map((sibling) => sibling.id),
      id,
      direction,
    );
    for (const { id: skillId, sortOrder } of updates ?? []) {
      await tx.skill.update({ where: { id: skillId }, data: { sortOrder } });
    }
  });
}
