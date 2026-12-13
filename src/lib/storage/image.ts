/**
 * Détection du format réel d'une image par ses premiers octets (« magic bytes »),
 * sans dépendance : le type MIME annoncé par le navigateur n'est jamais cru.
 * Formats acceptés : JPEG, PNG, WebP. Les dimensions sont lues dans l'en-tête.
 */
export type ImageFormat = {
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  extension: string;
};
export type SniffedImage = ImageFormat & { width: number; height: number };

function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(start, start + length));
}

function readPng(bytes: Uint8Array): SniffedImage | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 24 || ascii(bytes, 12, 4) !== "IHDR") return null;
  return {
    mimeType: "image/png",
    extension: "png",
    width: view.getUint32(16),
    height: view.getUint32(20),
  };
}

function readJpeg(bytes: Uint8Array): SniffedImage | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) return null;
    const marker = bytes[offset + 1] ?? 0;
    // Marqueurs sans longueur (remplissage, RST, SOI).
    if (marker === 0xff || (marker >= 0xd0 && marker <= 0xd8) || marker === 0x01) {
      offset += marker === 0xff ? 1 : 2;
      continue;
    }
    const length = view.getUint16(offset + 2);
    const isStartOfFrame =
      marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isStartOfFrame) {
      return {
        mimeType: "image/jpeg",
        extension: "jpg",
        height: view.getUint16(offset + 5),
        width: view.getUint16(offset + 7),
      };
    }
    offset += 2 + length;
  }
  return null;
}

function readWebp(bytes: Uint8Array): SniffedImage | null {
  if (bytes.length < 30) return null;
  const chunk = ascii(bytes, 12, 4);
  const at = (index: number) => bytes[index] ?? 0;
  let width: number;
  let height: number;
  if (chunk === "VP8 ") {
    width = (at(26) | (at(27) << 8)) & 0x3fff;
    height = (at(28) | (at(29) << 8)) & 0x3fff;
  } else if (chunk === "VP8L") {
    const bits = at(21) | (at(22) << 8) | (at(23) << 16) | (at(24) << 24);
    width = (bits & 0x3fff) + 1;
    height = ((bits >>> 14) & 0x3fff) + 1;
  } else if (chunk === "VP8X") {
    width = (at(24) | (at(25) << 8) | (at(26) << 16)) + 1;
    height = (at(27) | (at(28) << 8) | (at(29) << 16)) + 1;
  } else {
    return null;
  }
  return { mimeType: "image/webp", extension: "webp", width, height };
}

export function sniffImage(bytes: Uint8Array): SniffedImage | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0x89 && ascii(bytes, 1, 3) === "PNG") return readPng(bytes);
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return readJpeg(bytes);
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return readWebp(bytes);
  return null;
}
