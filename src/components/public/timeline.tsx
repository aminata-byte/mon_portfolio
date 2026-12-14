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

/** Liste chronologique (plus récent d'abord) : période à gauche, contenu à droite. */
export function Timeline({ entries }: { entries: TimelineEntry[] }): ReactNode {
  return (
    <ol className="flex flex-col">
      {entries.map((entry) => (
        <li
          key={entry.id}
          {...reveal("up")}
          className="grid gap-3 border-t border-ink/15 py-8 first:border-t-ink md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10"
        >
          <p className="text-sm font-medium text-gold-deep">
            {entry.dateTime ? <time dateTime={entry.dateTime}>{entry.period}</time> : entry.period}
          </p>
          <div className="flex max-w-2xl flex-col gap-2">
            <h3 className="text-h3">{entry.title}</h3>
            <p className="text-sm font-medium text-ink-muted">{entry.subtitle}</p>
            {entry.body && <p className="mt-2 whitespace-pre-line text-ink-muted">{entry.body}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
