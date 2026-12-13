import { describe, expect, it } from "vitest";
import { sniffImage } from "@/lib/storage/image";

function png(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13], 0);
  bytes.set([0x49, 0x48, 0x44, 0x52], 12);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

function jpeg(width: number, height: number): Uint8Array {
  // SOI, APP0 (longueur 16), SOF0 (longueur 17).
  const bytes = new Uint8Array(2 + 18 + 19);
  bytes.set([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10], 0);
  const sof = 20;
  bytes.set([0xff, 0xc0, 0x00, 0x11, 0x08], sof);
  const view = new DataView(bytes.buffer);
  view.setUint16(sof + 5, height);
  view.setUint16(sof + 7, width);
  return bytes;
}

function webpVp8x(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(30);
  const enc = new TextEncoder();
  bytes.set(enc.encode("RIFF"), 0);
  bytes.set(enc.encode("WEBP"), 8);
  bytes.set(enc.encode("VP8X"), 12);
  const w = width - 1;
  const h = height - 1;
  bytes.set([w & 0xff, (w >> 8) & 0xff, (w >> 16) & 0xff], 24);
  bytes.set([h & 0xff, (h >> 8) & 0xff, (h >> 16) & 0xff], 27);
  return bytes;
}

describe("sniffImage", () => {
  it("reconnaît un PNG et ses dimensions", () => {
    expect(sniffImage(png(1350, 540))).toEqual({
      mimeType: "image/png",
      extension: "png",
      width: 1350,
      height: 540,
    });
  });

  it("reconnaît un JPEG et ses dimensions", () => {
    expect(sniffImage(jpeg(800, 600))).toMatchObject({
      mimeType: "image/jpeg",
      width: 800,
      height: 600,
    });
  });

  it("reconnaît un WebP étendu", () => {
    expect(sniffImage(webpVp8x(1200, 630))).toMatchObject({
      mimeType: "image/webp",
      width: 1200,
      height: 630,
    });
  });

  it.each([
    ["texte", new TextEncoder().encode("<script>alert(1)</script>")],
    ["PDF", new TextEncoder().encode("%PDF-1.4 fichier pdf")],
    ["vide", new Uint8Array()],
    ["PNG tronqué", png(10, 10).slice(0, 14)],
  ])("refuse : %s", (_label, bytes) => {
    expect(sniffImage(bytes)).toBeNull();
  });
});
