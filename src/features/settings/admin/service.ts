import "server-only";
import { prisma } from "@/lib/db/prisma";
import { SITE_NAME } from "@/lib/site";
import type { AboutInput, SettingsInput } from "./schemas";

/** Ligne unique « site » : créée au besoin (base neuve), sinon mise à jour. */
async function saveSettings(data: Partial<AboutInput & SettingsInput>): Promise<void> {
  await prisma.siteSettings.upsert({
    where: { id: "site" },
    update: data,
    create: { id: "site", displayName: SITE_NAME, ...data },
  });
}

export async function updateAbout(input: AboutInput): Promise<void> {
  await saveSettings(input);
}

export async function updateSettings(input: SettingsInput): Promise<void> {
  await saveSettings(input);
}
