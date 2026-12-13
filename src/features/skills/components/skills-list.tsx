import { SectionEmpty } from "@/components/public/section-shell";
import { getVisibleSkillGroups } from "../queries";
import { reveal } from "@/components/motion/reveal-attrs";

/** Compétences par catégorie, en texte : pas de jauges ni de grille de badges. */
export async function SkillsList() {
  const groups = await getVisibleSkillGroups();
  if (groups.length === 0) {
    return (
      <SectionEmpty dark>Les compétences seront présentées ici une fois publiées.</SectionEmpty>
    );
  }
  return (
    <div {...reveal("stagger")} className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {groups.map((group) => (
        <section
          key={group.id}
          aria-labelledby={`competences-${group.id}`}
          className="flex flex-col gap-4"
        >
          <h3 id={`competences-${group.id}`} className="border-t border-gold/60 pt-5 text-h3">
            {group.name}
          </h3>
          {group.description && <p className="text-sm text-mist">{group.description}</p>}
          <ul className="flex flex-col">
            {group.skills.map((skill) => (
              <li key={skill} className="border-b border-ivory/10 py-2.5 text-mist last:border-b-0">
                {skill}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
