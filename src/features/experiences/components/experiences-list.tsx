import { SectionEmpty } from "@/components/public/section-shell";
import { Timeline } from "@/components/public/timeline";
import { formatPeriod, toDateTimeAttr } from "@/lib/utils/dates";
import { getPublishedExperiences } from "../queries";

export async function ExperiencesList() {
  const experiences = await getPublishedExperiences();
  if (experiences.length === 0) {
    return (
      <SectionEmpty>Le parcours professionnel sera présenté ici une fois publié.</SectionEmpty>
    );
  }
  return (
    <Timeline
      entries={experiences.map((item) => ({
        id: item.id,
        period: formatPeriod({
          start: item.startDate,
          end: item.endDate,
          isCurrent: item.isCurrent,
        }),
        dateTime: toDateTimeAttr(item.startDate),
        title: item.role,
        subtitle: [item.organization, item.location].filter(Boolean).join(" · "),
        body: item.description,
      }))}
    />
  );
}
