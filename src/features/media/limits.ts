/** Limites des images téléversées (partagées client / serveur, sans import lourd). */
export const IMAGE_UPLOAD = {
  // Vercel refuse les corps de requête au-delà de 4,5 Mo.
  maxBytes: 4 * 1024 * 1024,
  maxLabel: "4 Mo",
  accept: "image/jpeg,image/png,image/webp",
  maxAltLength: 200,
} as const;
