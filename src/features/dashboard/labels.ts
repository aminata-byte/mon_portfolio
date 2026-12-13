import type { MessageStatus, ProjectStatus } from "@/generated/prisma/enums";

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  DRAFT: "Brouillon",
  PUBLISHED: "Publié",
  ARCHIVED: "Archivé",
};

export const MESSAGE_STATUS_LABELS: Record<MessageStatus, string> = {
  UNREAD: "Non lu",
  READ: "Lu",
  ARCHIVED: "Archivé",
};

/** « 1 message non lu », « 3 messages non lus » : accord simple du français. */
export function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count > 1 ? pluralForm : singular}`;
}
