/** Lot PHOTO4 (08/12/2026) : photos Android HEIF étiquetées JPEG, photos brutes de plus de 5 Mo. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { sniffHeif, ImageDecodeError } from "@/lib/compressImage";
import { validateAvatarFile } from "@/lib/validateAvatarFile";

function fileFrom(bytes: number[], name: string, type: string, size = 0): File {
  const body = new Uint8Array(Math.max(bytes.length, size));
  body.set(bytes);
  return new File([body], name, { type });
}
const ftyp = (brand: string) => [0, 0, 0, 24, ...[..."ftyp" + brand].map((c) => c.charCodeAt(0))];

describe("PHOTO4, décodage des photos Android", () => {
  it("reconnaît un HEIF nommé .jpg et étiqueté image/jpeg", async () => {
    expect(await sniffHeif(fileFrom(ftyp("heic"), "IMG_1.jpg", "image/jpeg"))).toBe(true);
    expect(await sniffHeif(fileFrom(ftyp("mif1"), "IMG_2.jpg", "image/jpeg"))).toBe(true);
  });
  it("ne prend pas un vrai JPEG pour un HEIF", async () => {
    expect(await sniffHeif(fileFrom([0xff, 0xd8, 0xff, 0xe0, 0, 16, 74, 70, 73, 70], "a.jpg", "image/jpeg"))).toBe(false);
  });
  it("donne une erreur lisible au lieu de [object Event]", () => {
    expect(new ImageDecodeError().message).not.toContain("object");
    const src = readFileSync("src/lib/compressImage.ts", "utf8");
    expect(src).not.toMatch(/img\.onerror = reject;/);
    expect(src).toContain("createImageBitmap");
  });
  it("accepte une photo de téléphone de 8 Mo, la compression vient après", () => {
    expect(validateAvatarFile(fileFrom([], "photo.jpg", "image/jpeg", 8 * 1024 * 1024)).ok).toBe(true);
    expect(validateAvatarFile(fileFrom([], "photo.jpg", "image/jpeg", 30 * 1024 * 1024)).ok).toBe(false);
  });
  it("accepte une photo sans type déclaré si son nom est une image", () => {
    expect(validateAvatarFile(fileFrom([], "photo.jpg", "")).ok).toBe(true);
    expect(validateAvatarFile(fileFrom([], "notes.txt", "")).ok).toBe(false);
  });
});
