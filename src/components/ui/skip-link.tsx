/** Lien d'évitement : invisible jusqu'au focus clavier, puis affiché en haut à gauche. */
export function SkipLink({ href = "#contenu" }: { href?: string }) {
  return (
    <a
      href={href}
      className="sr-only text-sm font-medium text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ivory focus:px-4 focus:py-3 focus:shadow-lg"
    >
      Aller au contenu
    </a>
  );
}
