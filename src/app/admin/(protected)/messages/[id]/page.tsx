import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminNotice, AdminPageHeader } from "@/components/admin/page-header";
import { Button, buttonClasses } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { MESSAGE_STATUS_LABELS } from "@/features/dashboard/labels";
import {
  deleteMessageAction,
  markMessageReadAction,
  setMessageStatusAction,
} from "@/features/messages/admin/actions";
import { MarkReadOnView } from "@/features/messages/admin/components/mark-read-on-view";
import { getMessage } from "@/features/messages/admin/service";
import type { MessageStatus } from "@/generated/prisma/enums";
import { requireAdmin } from "@/lib/auth/admin";
import { formatDateTime } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Message — Administration",
  robots: { index: false, follow: false },
};

const STATUS_NOTICES: Record<string, string> = {
  read: "Message marqué comme lu.",
  unread: "Message marqué comme non lu.",
};

export default function AdminMessagePage({
  params,
  searchParams,
}: PageProps<"/admin/messages/[id]">) {
  return (
    <div className="flex max-w-4xl flex-col gap-8">
      <TextLink href="/admin/messages" className="self-start">
        <span aria-hidden="true">← </span>Tous les messages
      </TextLink>
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement du message…
          </p>
        }
      >
        <MessageDetail params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** mailto sûr : sujet « Re : … » encodé, aucune donnée dans l'URL du site. */
function replyHref(email: string, subject: string | null): string {
  const re = subject ? `Re : ${subject}` : "Votre message sur mon portfolio";
  return `mailto:${encodeURIComponent(email).replace("%40", "@")}?subject=${encodeURIComponent(re)}`;
}

async function MessageDetail({ params, searchParams }: PageProps<"/admin/messages/[id]">) {
  await requireAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const message = await getMessage(id);
  if (!message) notFound();

  const statusAction = setMessageStatusAction.bind(null, message.id);
  const deleteAction = deleteMessageAction.bind(null, message.id);
  const notice = STATUS_NOTICES[first(query.statut) ?? ""];
  // Ne pas re-marquer lu juste après un « marquer comme non lu ».
  const autoMarkRead = message.status === "UNREAD" && first(query.statut) !== "unread";

  return (
    <>
      {autoMarkRead && <MarkReadOnView action={markMessageReadAction.bind(null, message.id)} />}
      <AdminPageHeader
        eyebrow={`Message · ${MESSAGE_STATUS_LABELS[message.status]}`}
        title={message.subject ?? "Sans sujet"}
        description={
          <>
            Reçu le{" "}
            <time dateTime={message.receivedAt.toISOString()}>
              {formatDateTime(message.receivedAt)}
            </time>
          </>
        }
        actions={
          <a href={replyHref(message.email, message.subject)} className={buttonClasses("primary")}>
            Répondre par email
          </a>
        }
      />

      {notice && <AdminNotice tone="success">{notice}</AdminNotice>}
      {first(query.suppression) === "confirmer" && (
        <AdminNotice tone="error">
          Cochez la case de confirmation pour supprimer le message.
        </AdminNotice>
      )}

      <dl className="grid gap-x-6 gap-y-3 border-y border-ink/15 py-5 text-sm sm:grid-cols-[8rem_minmax(0,1fr)]">
        <dt className="text-ink-muted">De</dt>
        <dd className="font-medium text-ink">{message.name}</dd>
        <dt className="text-ink-muted">Email</dt>
        <dd>
          <a
            href={`mailto:${message.email}`}
            className="break-all text-ink underline decoration-gold underline-offset-4 hover:decoration-ink"
          >
            {message.email}
          </a>
        </dd>
      </dl>

      <section aria-label="Contenu du message">
        {/* Texte brut, échappé par React ; retours à la ligne conservés. */}
        <p className="text-base leading-relaxed whitespace-pre-wrap text-ink">{message.body}</p>
      </section>

      <section
        aria-labelledby="titre-actions"
        className="flex flex-col gap-4 border-t border-ink/15 pt-6"
      >
        <h2
          id="titre-actions"
          className="text-xs font-medium tracking-[0.2em] text-ink-muted uppercase"
        >
          Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          {message.status === "READ" && (
            <StatusButton action={statusAction} status="UNREAD" label="Marquer comme non lu" />
          )}
          {message.status === "UNREAD" && (
            <StatusButton action={statusAction} status="READ" label="Marquer comme lu" />
          )}
          {message.status === "ARCHIVED" ? (
            <StatusButton
              action={statusAction}
              status="READ"
              label="Remettre dans la boîte de réception"
            />
          ) : (
            <StatusButton action={statusAction} status="ARCHIVED" label="Archiver" />
          )}
        </div>
      </section>

      <section
        aria-labelledby="titre-suppression"
        className="flex flex-col gap-4 border-t border-danger/40 pt-6"
      >
        <h2
          id="titre-suppression"
          className="text-xs font-medium tracking-[0.2em] text-danger uppercase"
        >
          Supprimer le message
        </h2>
        <p className="text-sm text-ink-muted">Suppression définitive, sans retour possible.</p>
        <form action={deleteAction} className="flex flex-col items-start gap-4">
          <label className="flex items-center gap-3 text-sm text-ink">
            <input type="checkbox" name="confirm" required className="size-4 accent-danger" />
            Je confirme la suppression définitive de ce message
          </label>
          <button
            type="submit"
            className="min-h-11 border border-danger px-6 text-sm font-medium text-danger transition-colors hover:bg-danger hover:text-ivory"
          >
            Supprimer définitivement
          </button>
        </form>
      </section>
    </>
  );
}

function StatusButton({
  action,
  status,
  label,
}: {
  action: (form: FormData) => Promise<void>;
  status: MessageStatus;
  label: string;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="status" value={status} />
      <Button type="submit" variant="outline">
        {label}
      </Button>
    </form>
  );
}
