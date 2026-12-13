/** Variantes d'apparition au scroll (CSS : globals.css, observateur : reveal.tsx). */
export type RevealKind = "up" | "rise" | "line" | "image" | "stagger";

/**
 * Attributs à étaler sur l'élément animé : `<div {...reveal("up")}>`.
 * L'observateur peut poser `data-revealed` avant que React n'hydrate une partie
 * diffusée en streaming : suppressHydrationWarning évite une alerte sans objet.
 */
export function reveal(kind: RevealKind) {
  return { "data-reveal": kind, suppressHydrationWarning: true } as const;
}
