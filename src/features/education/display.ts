import { formatPeriod, toDateTimeAttr } from "@/lib/utils/dates";
import type { EducationKind } from "./admin/limits";

type EducationLike = {
  kind: EducationKind;
  degree: string;
  field: string | null;
  startDate: Date | null;
  endDate: Date | null;
  isCurrent: boolean;
};

/** « Licence 3 en Génie Logiciel », ou l'intitulé seul. */
export function educationTitle({ degree, field }: Pick<EducationLike, "degree" | "field">): string {
  return field ? `${degree} en ${field}` : degree;
}

/**
 * Libellé de période affiché (à l'année : le CV ne donne pas les mois).
 * Certification : « Certification », suivi de l'année d'obtention si elle est connue.
 */
export function educationPeriod(item: EducationLike): { label: string; dateTime: string | null } {
  const { kind, startDate, endDate, isCurrent } = item;
  if (kind === "CERTIFICATION") {
    return startDate
      ? {
          label: `Certification · ${toDateTimeAttr(startDate, "year")}`,
          dateTime: toDateTimeAttr(startDate, "year"),
        }
      : { label: "Certification", dateTime: null };
  }
  // Un diplôme a toujours un début (validation du CMS) ; repli défensif.
  if (!startDate) return { label: "Date à préciser", dateTime: null };
  return {
    label: formatPeriod({ start: startDate, end: endDate, isCurrent }, "year"),
    dateTime: toDateTimeAttr(startDate, "year"),
  };
}
