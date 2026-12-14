import { SectionEmpty } from "@/components/public/section-shell";
import { Timeline } from "@/components/public/timeline";
import { educationPeriod, educationTitle } from "../display";
import { getPublishedEducation } from "../queries";

/** Diplômes à l'année (le CV ne donne pas les mois), puis certifications. */
export async function EducationList() {
  const items = await getPublishedEducation();
  if (items.length === 0) {
    return <SectionEmpty>Les formations seront présentées ici une fois publiées.</SectionEmpty>;
  }
  return (
    <Timeline
      entries={items.map((item) => {
        const period = educationPeriod(item);
        return {
          id: item.id,
          period: period.label,
          dateTime: period.dateTime,
          title: educationTitle(item),
          subtitle: item.institution,
          body: item.description,
        };
      })}
    />
  );
}
