import { getPublicBio } from "../queries";

/** Présentation issue des paramètres du site ; rien n'est affiché tant qu'elle est vide. */
export async function AboutBio() {
  const paragraphs = await getPublicBio();
  if (paragraphs.length === 0) return null;
  const [lead, ...rest] = paragraphs;
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <p className="text-lead text-ink">{lead}</p>
      {rest.map((paragraph) => (
        <p key={paragraph} className="text-ink-muted">
          {paragraph}
        </p>
      ))}
    </div>
  );
}
