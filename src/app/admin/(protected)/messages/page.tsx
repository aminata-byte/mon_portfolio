import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNotice, AdminPageHeader } from "@/components/admin/page-header";
import { MESSAGE_STATUS_LABELS } from "@/features/dashboard/labels";
import { countMessagesByStatus, listMessages } from "@/features/messages/admin/service";
import type { MessageStatus } from "@/generated/prisma/enums";
import { requireAdmin } from "@/lib/auth/admin";
import { formatDateTime } from "@/lib/utils/dates";
import { cx } from "@/lib/utils/cx";

export const metadata: Metadata = {
  title: "Messages — Administration",
  robots: { index: false, follow: false },
};

type Filter = { param?: string; value: MessageStatus | "INBOX" | "ALL"; label: string };

const INBOX: Filter = { param: undefined, value: "INBOX", label: "Boîte de réception" };

const FILTERS: Filter[] = [
  INBOX,
  { param: "non-lus", value: "UNREAD", label: "Non lus" },
  { param: "lus", value: "READ", label: "Lus" },
  { param: "archives", value: "ARCHIVED", label: "Archivés" },
  { param: "tous", value: "ALL", label: "Tous" },
];

export default function AdminMessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  return (
    <div className="flex max-w-6xl flex-col gap-8">
      <AdminPageHeader
        eyebrow="Contact"
        title="Messages"
        description="Messages reçus par le formulaire de contact du site. Aucun email n'est envoyé automatiquement."
      />
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement des messages…
          </p>
        }
      >
        <MessagesList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function MessagesList({ searchParams }: Pick<PageProps<"/admin/messages">, "searchParams">) {
  await requireAdmin();
  const params = await searchParams;
  const active = FILTERS.find((item) => item.param === first(params.filtre)) ?? INBOX;
  const [messages, counts] = await Promise.all([
    listMessages(active.value),
    countMessagesByStatus(),
  ]);

  const countFor = (value: Filter["value"]) => {
    if (value === "INBOX") return counts.UNREAD + counts.READ;
    if (value === "ALL") return counts.UNREAD + counts.READ + counts.ARCHIVED;
    return counts[value];
  };

  return (
    <div className="flex flex-col gap-6">
      {first(params.supprime) === "1" && (
        <AdminNotice tone="success">Message supprimé.</AdminNotice>
      )}
      {first(params.archive) === "1" && <AdminNotice tone="success">Message archivé.</AdminNotice>}

      <nav aria-label="Filtrer les messages">
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {FILTERS.map((item) => {
            const current = item === active;
            return (
              <li key={item.value}>
                <Link
                  href={item.param ? `/admin/messages?filtre=${item.param}` : "/admin/messages"}
                  aria-current={current ? "page" : undefined}
                  className={cx(
                    "border-b-2 pb-1 transition-colors",
                    current
                      ? "border-gold font-medium text-ink"
                      : "border-transparent text-ink-muted hover:text-ink",
                  )}
                >
                  {item.label} <span className="text-ink-muted">({countFor(item.value)})</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {messages.length === 0 ? (
        <p className="border-t border-ink/15 pt-6 text-sm text-ink-muted">
          {active.value === "INBOX"
            ? "Aucun message pour l'instant. Les messages envoyés depuis le formulaire de contact apparaîtront ici."
            : "Aucun message dans cette catégorie."}
        </p>
      ) : (
        <ul className="flex flex-col border-t border-ink">
          {messages.map((message) => {
            const unread = message.status === "UNREAD";
            return (
              <li key={message.id} className="border-b border-ink/15">
                <Link
                  href={`/admin/messages/${message.id}`}
                  prefetch={false}
                  className="group grid gap-1 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <span
                      className={cx(
                        "text-ink group-hover:underline group-hover:decoration-gold",
                        unread && "font-semibold",
                      )}
                    >
                      {unread && <span className="sr-only">Non lu : </span>}
                      {message.name}
                      {message.subject && (
                        <span className="font-normal text-ink-muted"> — {message.subject}</span>
                      )}
                    </span>
                    <span className="truncate text-sm text-ink-muted">{message.preview}</span>
                  </div>
                  <div className="flex items-baseline gap-4 text-xs sm:flex-col sm:items-end sm:gap-1">
                    <time dateTime={message.receivedAt.toISOString()} className="text-ink-muted">
                      {formatDateTime(message.receivedAt)}
                    </time>
                    <span
                      className={cx(
                        "font-medium tracking-wide uppercase",
                        unread ? "text-gold-deep" : "text-ink-muted",
                      )}
                    >
                      {MESSAGE_STATUS_LABELS[message.status]}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
