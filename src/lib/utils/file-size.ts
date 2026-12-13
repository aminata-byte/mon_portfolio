const megaFormat = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

/** Taille lisible en français : « 62 Ko », « 1,2 Mo » (base 1024, comme les explorateurs de fichiers). */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${megaFormat.format(bytes / (1024 * 1024))} Mo`;
}
