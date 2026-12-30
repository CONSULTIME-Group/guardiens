/** Lot PHOTO5 (08/12/2026) : photo illisible sur le téléphone, message utile et échecs tracés. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { assertReadable, compressGalleryFile, FileUnreadableError, UNREADABLE_PHOTO_MESSAGE } from "@/lib/compressImage";
import { photoFailureMessage, uploadFailureReason } from "@/lib/uploadFailure";

function unreadableFile(): File {
  const file = new File([new Uint8Array(32)], "photo.jpg", { type: "image/jpeg" });
  Object.defineProperty(file, "slice", {
    value: () => ({ arrayBuffer: () => Promise.reject(new Error("NotReadableError")) }),
  });
  return file;
}

describe("PHOTO5, photo illisible", () => {
  it("assertReadable rejette un fichier vide ou illisible", async () => {
    await expect(assertReadable(new File([], "vide.jpg", { type: "image/jpeg" }))).rejects.toBeInstanceOf(FileUnreadableError);
    await expect(assertReadable(unreadableFile())).rejects.toBeInstanceOf(FileUnreadableError);
  });

  it("assertReadable laisse passer un fichier lisible", async () => {
    await expect(assertReadable(new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], "a.jpg", { type: "image/jpeg" }))).resolves.toBeUndefined();
  });

  it("la galerie échoue vite avec le message qui dit quoi faire", async () => {
    await expect(compressGalleryFile(unreadableFile())).rejects.toThrow(UNREADABLE_PHOTO_MESSAGE);
  });

  it("le motif journalisé est file_unreadable et le message membre est le texte dédié", () => {
    expect(uploadFailureReason(new FileUnreadableError())).toBe("file_unreadable");
    expect(photoFailureMessage(new FileUnreadableError(), "texte habituel")).toBe(UNREADABLE_PHOTO_MESSAGE);
    expect(photoFailureMessage(new Error("autre"), "texte habituel")).toBe("texte habituel");
    expect(UNREADABLE_PHOTO_MESSAGE).toContain("Galerie");
    expect(UNREADABLE_PHOTO_MESSAGE).not.toMatch(/[\u2013\u2014]/);
  });

  it("la photo de profil trace chaque étape d'échec", () => {
    // Lot PHOTO7 : le chemin est commun au gardien, au propriétaire, à la barre et à la candidature.
    const src = readFileSync("src/lib/memberPhotoUpload.ts", "utf8");
    for (const stage of ["validate", "compress", "upload", "persist"]) {
      expect(src).toContain(`fail("${stage}"`);
    }
    const picker = readFileSync("src/components/photo/useMemberPhoto.tsx", "utf8");
    expect(picker).toContain("avatar_file_selected");
    expect(picker).toContain("avatar_picker_opened");
    for (const hook of ["useSitterProfile", "useOwnerProfile"]) {
      expect(readFileSync(`src/hooks/${hook}.ts`, "utf8")).toContain("uploadMemberPhoto(");
    }
  });

  it("la galerie donne un seul message pour un lot illisible", () => {
    const src = readFileSync("src/components/profile/SitterGallery.tsx", "utf8");
    expect(src).toContain('id: "gallery-photo-unreadable"');
    expect(src).toContain('"file_unreadable"');
  });
});
