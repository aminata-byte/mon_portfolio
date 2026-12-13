import { buttonClasses } from "@/components/ui/button";

/** Bouton publier / retirer du site (formulaire d'action serveur, champ isPublished). */
export function PublishToggle({
  action,
  isPublished,
  label,
  compact = false,
}: {
  action: (form: FormData) => Promise<void>;
  isPublished: boolean;
  /** Nom de l'élément, lu par les lecteurs d'écran. */
  label: string;
  compact?: boolean;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="isPublished" value={isPublished ? "false" : "true"} />
      <button
        type="submit"
        className={
          compact
            ? "min-h-9 border border-ink/20 px-3 text-xs font-medium text-ink transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            : buttonClasses(isPublished ? "outline" : "primary")
        }
      >
        {isPublished ? "Retirer du site" : "Publier"}
        <span className="sr-only"> {label}</span>
      </button>
    </form>
  );
}
