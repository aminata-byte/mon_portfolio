import Link from "next/link";
import { cx } from "@/lib/utils/cx";
import { PublishToggle } from "./publish-toggle";

export type AdminEntry = {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  isPublished: boolean;
  editHref: string;
  publishAction: (form: FormData) => Promise<void>;
};

/** Liste du CMS pour les éléments datés (expériences, formations), dans l'ordre du site. */
export function EntryList({ entries }: { entries: AdminEntry[] }) {
  return (
    <ol className="flex flex-col border-t border-ink/15">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="flex flex-col gap-3 border-b border-ink/15 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-col gap-1">
            <Link
              href={entry.editHref}
              className="font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
            >
              {entry.title}
            </Link>
            <p className="text-sm text-ink-muted">
              {entry.subtitle} · {entry.period}
            </p>
            <p
              className={cx(
                "text-xs font-medium",
                entry.isPublished ? "text-gold-deep" : "text-ink-muted",
              )}
            >
              {entry.isPublished ? "Publiée — visible sur le site" : "Non publiée"}
            </p>
          </div>
          <PublishToggle
            action={entry.publishAction}
            isPublished={entry.isPublished}
            label={entry.title}
            compact
          />
        </li>
      ))}
    </ol>
  );
}
