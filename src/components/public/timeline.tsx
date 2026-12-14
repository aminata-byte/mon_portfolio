import type { ReactNode } from "react";
import { reveal } from "@/components/motion/reveal-attrs";

export type TimelineEntry = {
  id: string;
  period: string;
  /** Absent (null) : période sans date, affichée en texte simple. */
  dateTime: string | null;
  title: string;
  subtitle: string;
  body?: string | null;
};

/**
 * Liste chronologique (plus récent d'abord), pensée pour une demi-colonne :
 * période au-dessus du titre, filet doré qui se trace à l'apparition.
 */
export function Timeline({ entries }: { entries: TimelineEntry[] }): ReactNode {
  return (
    <ol className="flex flex-col border-t border-ink">
      {entries.map((entry) => (
        <li
          key={entry.id}
          {...reveal("up")}
          className="flex flex-col gap-2 border-b border-ink/15 py-7"
        >
          <p className="flex items-center gap-3 text-sm font-medium text-gold-deep">
            <span aria-hidden="true" {...reveal("line")} className="h-px w-6 bg-gold" />
            {entry.dateTime ? <time dateTime={entry.dateTime}>{entry.period}</time> : entry.period}
          </p>
          <h3 className="text-h3">{entry.title}</h3>
          <p className="text-sm font-medium text-ink-muted">{entry.subtitle}</p>
          {entry.body && <p className="mt-2 whitespace-pre-line text-ink-muted">{entry.body}</p>}
        </li>
      ))}
    </ol>
  );
}
