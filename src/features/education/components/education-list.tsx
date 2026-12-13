import { SectionEmpty } from "@/components/public/section-shell";
import { Timeline } from "@/components/public/timeline";
import { formatPeriod, toDateTimeAttr } from "@/lib/utils/dates";
import { getPublishedEducation } from "../queries";

/** Les formations sont affichées à l'année (le CV ne donne pas les mois). */
export async function EducationList() {
  const items = await getPublishedEducation();
  if (items.length === 0) {
    return <SectionEmpty>Les formations seront présentées ici une fois publiées.</SectionEmpty>;
  }
  return (
    <Timeline
      entries={items.map((item) => ({
        id: item.id,
        period: formatPeriod(
          { start: item.startDate, end: item.endDate, isCurrent: item.isCurrent },
          "year",
        ),
        dateTime: toDateTimeAttr(item.startDate, "year"),
        title: item.field ? `${item.degree} en ${item.field}` : item.degree,
        subtitle: item.institution,
        body: item.description,
      }))}
    />
  );
}
