/**
 * Tokens de couleur du design system (INIT-04).
 * Source de vérité lisible par le code et les tests ; reprise à l'identique
 * dans le bloc @theme de src/app/globals.css (vérifié par tests/unit/design-tokens.test.ts).
 */
export const colors = {
  navy: "#101d32",
  ink: "#172235",
  "ink-muted": "#4a5466",
  ivory: "#faf9f6",
  beige: "#eae2d4",
  /** Doré d'origine : texte sur navy, filets décoratifs. Jamais en texte sur fond clair. */
  gold: "#b89a62",
  /** Doré foncé : texte d'accent sur ivoire et beige (AA). */
  "gold-deep": "#7d5f2e",
  /** Texte secondaire sur navy. */
  mist: "#aeb6c4",
  /** Erreurs de formulaire sur fond clair. */
  danger: "#9f2d20",
} as const;

export type ColorToken = keyof typeof colors;

export type ContrastPair = {
  fg: ColorToken;
  bg: ColorToken;
  /** 4.5 pour le texte courant, 3 pour le grand texte et les composants d'interface. */
  min: 4.5 | 3;
  usage: string;
};

/** Couples autorisés pour le texte et les contours d'interface. */
export const contrastPairs: readonly ContrastPair[] = [
  { fg: "ink", bg: "ivory", min: 4.5, usage: "Texte courant sur fond clair" },
  { fg: "ink", bg: "beige", min: 4.5, usage: "Texte courant sur section beige" },
  { fg: "ink-muted", bg: "ivory", min: 4.5, usage: "Texte secondaire sur fond clair" },
  { fg: "ink-muted", bg: "beige", min: 4.5, usage: "Texte secondaire sur beige" },
  { fg: "gold-deep", bg: "ivory", min: 4.5, usage: "Accent texte sur fond clair" },
  { fg: "gold-deep", bg: "beige", min: 4.5, usage: "Accent texte sur beige" },
  { fg: "ivory", bg: "navy", min: 4.5, usage: "Texte courant sur navy" },
  { fg: "mist", bg: "navy", min: 4.5, usage: "Texte secondaire sur navy" },
  { fg: "gold", bg: "navy", min: 4.5, usage: "Accent texte et focus sur navy" },
  { fg: "navy", bg: "gold", min: 4.5, usage: "Texte du bouton doré" },
  { fg: "ivory", bg: "ink", min: 4.5, usage: "Bouton principal au survol" },
  { fg: "danger", bg: "ivory", min: 4.5, usage: "Message d'erreur de champ" },
  { fg: "danger", bg: "beige", min: 4.5, usage: "Message d'erreur sur beige" },
];

function channel(value: number): number {
  const v = value / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const r = channel(parseInt(hex.slice(1, 3), 16));
  const g = channel(parseInt(hex.slice(3, 5), 16));
  const b = channel(parseInt(hex.slice(5, 7), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Ratio de contraste WCAG 2.x entre deux couleurs hexadécimales #rrggbb. */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}
