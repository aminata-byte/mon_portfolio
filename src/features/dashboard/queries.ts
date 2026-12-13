import "server-only";
import { prisma } from "@/lib/db/prisma";
import type { MessageStatus, ProjectStatus } from "@/generated/prisma/client";

/**
 * Lectures du tableau de bord : toujours fraîches (aucun cache) et réservées au CMS.
 * L'appelant doit avoir vérifié le rôle ADMIN (requireAdmin) avant d'appeler ces fonctions.
 */

export type PublishedCount = { published: number; total: number };

export type DashboardCounts = {
  projects: PublishedCount & { drafts: number };
  skills: PublishedCount;
  experiences: PublishedCount;
  education: PublishedCount;
  messages: { unread: number; total: number };
};

export type RecentProject = {
  id: string;
  title: string;
  slug: string;
  status: ProjectStatus;
  updatedAt: Date;
};

export type RecentMessage = {
  id: string;
  name: string;
  subject: string | null;
  status: MessageStatus;
  receivedAt: Date;
};

export type SiteOverview = {
  publicEmail: string | null;
  hasPhone: boolean;
  hasLocation: boolean;
  socialLinksCount: number;
  /** CV conservé dans le CMS, publié ou non. */
  resume: { isActive: boolean; filename: string; url: string } | null;
};

export async function getDashboardCounts(): Promise<DashboardCounts> {
  const [
    projectsByStatus,
    skillsVisible,
    skillsTotal,
    experiencesPublished,
    experiencesTotal,
    educationPublished,
    educationTotal,
    unread,
    messagesTotal,
  ] = await Promise.all([
    prisma.project.groupBy({ by: ["status"], _count: { _all: true } }),
    // Une compétence n'est visible sur le site que si son groupe l'est aussi.
    prisma.skill.count({ where: { isVisible: true, group: { isVisible: true } } }),
    prisma.skill.count(),
    prisma.experience.count({ where: { isPublished: true } }),
    prisma.experience.count(),
    prisma.education.count({ where: { isPublished: true } }),
    prisma.education.count(),
    prisma.message.count({ where: { status: "UNREAD" } }),
    prisma.message.count({ where: { status: { not: "ARCHIVED" } } }),
  ]);

  const byStatus = (status: ProjectStatus) =>
    projectsByStatus.find((row) => row.status === status)?._count._all ?? 0;

  return {
    projects: {
      published: byStatus("PUBLISHED"),
      drafts: byStatus("DRAFT"),
      total: projectsByStatus.reduce((sum, row) => sum + row._count._all, 0),
    },
    skills: { published: skillsVisible, total: skillsTotal },
    experiences: { published: experiencesPublished, total: experiencesTotal },
    education: { published: educationPublished, total: educationTotal },
    messages: { unread, total: messagesTotal },
  };
}

export async function getRecentProjects(take = 5): Promise<RecentProject[]> {
  return prisma.project.findMany({
    orderBy: { updatedAt: "desc" },
    take,
    select: { id: true, title: true, slug: true, status: true, updatedAt: true },
  });
}

/** Derniers messages non archivés (aperçu : ni email ni contenu affichés ici). */
export async function getRecentMessages(take = 5): Promise<RecentMessage[]> {
  return prisma.message.findMany({
    where: { status: { not: "ARCHIVED" } },
    orderBy: { receivedAt: "desc" },
    take,
    select: { id: true, name: true, subject: true, status: true, receivedAt: true },
  });
}

export async function getSiteOverview(): Promise<SiteOverview> {
  const [settings, resume] = await Promise.all([
    prisma.siteSettings.findUnique({
      where: { id: "site" },
      select: { publicEmail: true, publicPhone: true, location: true, socialLinks: true },
    }),
    prisma.resume.findFirst({
      orderBy: { updatedAt: "desc" },
      select: { isActive: true, originalFilename: true, media: { select: { url: true } } },
    }),
  ]);
  return {
    publicEmail: settings?.publicEmail ?? null,
    hasPhone: Boolean(settings?.publicPhone),
    hasLocation: Boolean(settings?.location),
    socialLinksCount: Array.isArray(settings?.socialLinks) ? settings.socialLinks.length : 0,
    resume: resume
      ? { isActive: resume.isActive, filename: resume.originalFilename, url: resume.media.url }
      : null,
  };
}
