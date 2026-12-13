/**
 * Formatage des périodes en français, en UTC (dates stockées en UTC, sans décalage
 * selon le fuseau du serveur).
 */
const monthYear = new Intl.DateTimeFormat("fr-FR", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatMonthYear(date: Date): string {
  return monthYear.format(date);
}

export function formatYear(date: Date): string {
  return String(date.getUTCFullYear());
}

type Period = { start: Date; end: Date | null; isCurrent: boolean };

/**
 * « sept. 2025 – déc. 2025 », « depuis sept. 2025 » si en cours.
 * precision "year" pour les formations saisies à l'année : « 2025 – 2026 ».
 */
export function formatPeriod(
  { start, end, isCurrent }: Period,
  precision: "month" | "year" = "month",
): string {
  const format = precision === "year" ? formatYear : formatMonthYear;
  if (isCurrent || !end) return `depuis ${format(start)}`;
  const from = format(start);
  const to = format(end);
  return from === to ? from : `${from} – ${to}`;
}

/** Attribut dateTime HTML (AAAA-MM ou AAAA). */
export function toDateTimeAttr(date: Date, precision: "month" | "year" = "month"): string {
  const year = String(date.getUTCFullYear());
  if (precision === "year") return year;
  return `${year}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

const dateTime = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
  // Fuseau de l'administratrice (Dakar, UTC+0 sans heure d'été).
  timeZone: "Africa/Dakar",
});

/** « 13 déc. 2026, 14:05 » : horodatage lisible dans le CMS. */
export function formatDateTime(date: Date): string {
  return dateTime.format(date);
}
