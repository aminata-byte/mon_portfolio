import Link from "next/link";
import type { ReactNode } from "react";
import { siteConfig } from "@/lib/site";
import { formatDateTime } from "@/lib/utils/dates";
import { cx } from "@/lib/utils/cx";
import { MESSAGE_STATUS_LABELS, PROJECT_STATUS_LABELS, plural } from "../labels";
import {
  getDashboardCounts,
  getRecentMessages,
  getRecentProjects,
  getSiteOverview,
  type PublishedCount,
} from "../queries";

const linkClass =
  "text-ink underline decoration-gold underline-offset-4 transition-colors hover:decoration-ink";

/** Titre de bloc du tableau de bord : filet droit, sans carte. */
export function DashboardBlock({
  id,
  title,
  children,
  className,
}: {
  id: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section aria-labelledby={id} className={cx("flex flex-col gap-4", className)}>
      <h2 id={id} className="text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function BlockLoading({ label }: { label: string }) {
  return (
    <p role="status" aria-live="polite" className="text-sm text-ink-muted">
      Chargement {label}…
    </p>
  );
}

function ratio({ total }: PublishedCount): string {
  return total === 0 ? "Aucun élément pour l'instant" : `sur ${total} au total`;
}

/** Chiffres clés : uniquement des comptages réels de la base. */
export async function DashboardSummary() {
  const counts = await getDashboardCounts();
  const items = [
    {
      label: "Projets publiés",
      value: counts.projects.published,
      detail:
        counts.projects.total === 0
          ? "Aucun projet pour l'instant"
          : `${plural(counts.projects.drafts, "brouillon", "brouillons")} · ${counts.projects.total} au total`,
    },
    {
      label: "Compétences visibles",
      value: counts.skills.published,
      detail: ratio(counts.skills),
    },
    {
      label: "Expériences publiées",
      value: counts.experiences.published,
      detail: ratio(counts.experiences),
    },
    {
      label: "Formations publiées",
      value: counts.education.published,
      detail: ratio(counts.education),
    },
    {
      label: "Messages non lus",
      value: counts.messages.unread,
      detail:
        counts.messages.total === 0
          ? "Aucun message reçu"
          : `${plural(counts.messages.total, "message", "messages")} non archivé${counts.messages.total > 1 ? "s" : ""}`,
      highlight: counts.messages.unread > 0,
    },
  ];

  return (
    <dl className="grid border-t border-ink sm:grid-cols-2 lg:grid-cols-5">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-col gap-2 border-b border-ink/15 py-5 sm:px-5 sm:odd:pl-0 lg:border-b-0 lg:border-l lg:px-5 lg:first:border-l-0 lg:first:pl-0 lg:odd:pl-5 lg:first:odd:pl-0"
        >
          <dt className="text-sm text-ink-muted">{item.label}</dt>
          <dd className="flex flex-col gap-1">
            <span
              className={cx(
                "font-serif text-4xl leading-none",
                item.highlight ? "text-gold-deep" : "text-ink",
              )}
            >
              {item.value}
            </span>
            <span className="text-xs text-ink-muted">{item.detail}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export async function RecentProjects() {
  const projects = await getRecentProjects();
  if (projects.length === 0) {
    return <p className="text-sm text-ink-muted">Aucun projet pour l&apos;instant.</p>;
  }
  return (
    <ul className="flex flex-col border-t border-ink/15">
      {projects.map((project) => (
        <li
          key={project.id}
          className="flex flex-col gap-1 border-b border-ink/15 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
        >
          <div className="flex flex-col gap-0.5">
            {project.status === "PUBLISHED" ? (
              <Link href={`/projets/${project.slug}`} className={linkClass}>
                {project.title}
              </Link>
            ) : (
              <span className="text-ink">{project.title}</span>
            )}
            <span className="text-xs text-ink-muted">
              Modifié le{" "}
              <time dateTime={project.updatedAt.toISOString()}>
                {formatDateTime(project.updatedAt)}
              </time>
            </span>
          </div>
          <span className="shrink-0 text-xs font-medium tracking-wide text-ink-muted uppercase">
            {PROJECT_STATUS_LABELS[project.status]}
          </span>
        </li>
      ))}
    </ul>
  );
}

export async function RecentMessages() {
  const messages = await getRecentMessages();
  if (messages.length === 0) {
    return (
      <p className="text-sm text-ink-muted">
        Aucun message reçu pour l&apos;instant. Les messages du formulaire de contact apparaîtront
        ici.
      </p>
    );
  }
  return (
    <ul className="flex flex-col border-t border-ink/15">
      {messages.map((message) => (
        <li
          key={message.id}
          className="flex flex-col gap-1 border-b border-ink/15 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
        >
          <div className="flex min-w-0 flex-col gap-0.5">
            <Link
              href={`/admin/messages/${message.id}`}
              prefetch={false}
              className={cx(
                "truncate text-ink underline-offset-4 hover:underline hover:decoration-gold",
                message.status === "UNREAD" ? "font-medium" : "",
              )}
            >
              {message.name}
              {message.subject && (
                <span className="font-normal text-ink-muted"> — {message.subject}</span>
              )}
            </Link>
            <span className="text-xs text-ink-muted">
              Reçu le{" "}
              <time dateTime={message.receivedAt.toISOString()}>
                {formatDateTime(message.receivedAt)}
              </time>
            </span>
          </div>
          <span
            className={cx(
              "shrink-0 text-xs font-medium tracking-wide uppercase",
              message.status === "UNREAD" ? "text-gold-deep" : "text-ink-muted",
            )}
          >
            {MESSAGE_STATUS_LABELS[message.status]}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Aperçu du site : état réel de la configuration publique. */
export async function SiteOverviewBlock() {
  const overview = await getSiteOverview();
  const rows: { label: string; value: ReactNode }[] = [
    {
      label: "Adresse du site",
      value: (
        <a
          href={siteConfig.url.href}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          {siteConfig.url.host}
          <span className="sr-only"> (nouvel onglet)</span>
        </a>
      ),
    },
    {
      label: "Moteurs de recherche",
      value: siteConfig.indexable
        ? "Indexation autorisée"
        : "Indexation désactivée (SITE_INDEXABLE à activer au lancement)",
    },
    { label: "Email public", value: overview.publicEmail ?? "Non renseigné" },
    {
      label: "Téléphone et localisation",
      value:
        overview.hasPhone && overview.hasLocation
          ? "Renseignés"
          : overview.hasPhone || overview.hasLocation
            ? "Partiellement renseignés"
            : "Non renseignés",
    },
    {
      label: "Liens professionnels",
      value:
        overview.socialLinksCount === 0
          ? "Aucun"
          : plural(overview.socialLinksCount, "lien", "liens"),
    },
    {
      label: "CV public",
      value: overview.resume ? (
        <>
          <a
            href={overview.resume.url}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            {overview.resume.filename}
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
          {overview.resume.isActive ? " — publié" : " — retiré du site"}
        </>
      ) : (
        <Link href="/admin/documents" className={linkClass}>
          Aucun CV — en ajouter un
        </Link>
      ),
    },
  ];
  return (
    <dl className="flex flex-col border-t border-ink/15">
      {rows.map((row) => (
        <div
          key={row.label}
          className="grid gap-1 border-b border-ink/15 py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4"
        >
          <dt className="text-sm text-ink-muted">{row.label}</dt>
          <dd className="text-sm text-ink">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
