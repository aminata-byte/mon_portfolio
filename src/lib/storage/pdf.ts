/**
 * Reconnaît un PDF par ses octets (signature « %PDF- » en tête de fichier),
 * sans se fier au type MIME ni à l'extension envoyés par le navigateur.
 */
const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d] as const;

export function isPdf(bytes: Uint8Array): boolean {
  return PDF_SIGNATURE.every((byte, index) => bytes[index] === byte);
}
