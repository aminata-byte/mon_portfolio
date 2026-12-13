import { cx } from "@/lib/utils/cx";

/**
 * Monogramme typographique provisoire « AD » (le fichier logo n'est pas encore fourni).
 * Décoratif : le nom complet doit toujours être présent en texte à côté.
 */
export function Monogram({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx("font-serif leading-none tracking-[-0.08em] text-gold select-none", className)}
    >
      A<span className="italic">D</span>
    </span>
  );
}
