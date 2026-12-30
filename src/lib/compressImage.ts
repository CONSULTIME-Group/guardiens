import { uploadFailureMetadata } from "@/lib/uploadFailure";
import { trackEvent } from "@/lib/analytics";

/**
 * Compress an image using native Canvas API.
 * - Max width: 1200px (preserves ratio)
 * - Quality: 0.8
 * - Format: webp if supported, else jpeg
 * - Target: < 300kb
 * Non-image files (PDF, etc.) are returned as-is.
 */

function supportsWebp(): boolean {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL("image/webp").startsWith("data:image/webp");
  } catch {
    return false;
  }
}

/**
 * Lecture des premiers octets : certains Android (Samsung en « photos haute
 * efficacité ») livrent un HEIF étiqueté image/jpeg et nommé .jpg. Chrome
 * Android ne le décode pas : l'image échouait avec un « [object Event] »
 * sans explication (lot PHOTO4, 07/12/2026, 11 échecs de selfie d'affilée).
 */
export async function sniffHeif(file: Blob): Promise<boolean> {
  try {
    const part = file.slice(0, 16);
    const buffer: ArrayBuffer = typeof part.arrayBuffer === "function"
      ? await part.arrayBuffer()
      : await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as ArrayBuffer);
          reader.onerror = () => reject(reader.error);
          reader.readAsArrayBuffer(part);
        });
    const head = new Uint8Array(buffer);
    const text = String.fromCharCode(...head.slice(4, 12));
    return /^ftyp(heic|heix|hevc|hevx|heim|heis|mif1|msf1|avif)/.test(text);
  } catch {
    return false;
  }
}

/** Erreur de décodage lisible, au lieu de l'objet Event brut. */
export class ImageDecodeError extends Error {
  constructor(message = "Cette image n'a pas pu être lue par votre navigateur.") {
    super(message);
    this.name = "ImageDecodeError";
  }
}

/**
 * Lot PHOTO5 (08/12/2026) : photo que le téléphone refuse de lire (photo
 * restée dans un cloud, accès retiré entre le choix et la lecture).
 * FileReader échouait en une dizaine de millisecondes avec « object
 * ProgressEvent » (39 échecs de galerie du 08/11 au 08/12, dont 26 d'un coup
 * pour une gardienne) ; createImageBitmap et heic2any relisent les mêmes
 * octets et échouent de même. Une lecture d'essai des premiers octets le
 * repère tout de suite, sans second essai inutile, avec un message qui dit
 * quoi faire.
 */
export const UNREADABLE_PHOTO_MESSAGE =
  "Pour envoyer cette photo, enregistrez-la d'abord sur votre téléphone (option Télécharger de votre application photos), puis choisissez-la depuis la Galerie.";

export class FileUnreadableError extends Error {
  constructor() {
    super(UNREADABLE_PHOTO_MESSAGE);
    this.name = "FileUnreadableError";
  }
}

/** Lecture d'essai des 16 premiers octets : si elle échoue, aucun décodeur ne lira la suite. */
export async function assertReadable(file: Blob): Promise<void> {
  if (file.size === 0) throw new FileUnreadableError();
  try {
    const part = file.slice(0, 16);
    if (typeof part.arrayBuffer === "function") {
      await part.arrayBuffer();
      return;
    }
    await new Promise<void>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve();
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(part);
    });
  } catch {
    throw new FileUnreadableError();
  }
}

function loadImageFromDataUrl(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new ImageDecodeError());
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new ImageDecodeError("Le fichier n'a pas pu être lu sur cet appareil."));
    reader.readAsDataURL(file);
  });
}

type Drawable = HTMLImageElement | ImageBitmap;

/**
 * Décodage en trois essais : balise img, puis createImageBitmap, puis
 * conversion HEIF si les premiers octets l'annoncent malgré le type affiché.
 */
async function loadImage(file: File): Promise<Drawable> {
  try {
    return await loadImageFromDataUrl(file);
  } catch (firstError) {
    if (typeof createImageBitmap === "function") {
      try {
        return await createImageBitmap(file);
      } catch {
        // essai suivant
      }
    }
    if (await sniffHeif(file)) {
      const { default: heic2any } = await import("heic2any");
      const converted = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 });
      const blob = Array.isArray(converted) ? converted[0] : converted;
      return await loadImageFromDataUrl(
        new File([blob as Blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }),
      );
    }
    throw firstError;
  }
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Canvas toBlob failed"))),
      mimeType,
      quality
    );
  });
}

async function convertHeicIfNeeded(file: File): Promise<File> {
  const nameLower = file.name.toLowerCase();
  const isHeic =
    /heic|heif/i.test(file.type) ||
    nameLower.endsWith(".heic") ||
    nameLower.endsWith(".heif");
  if (!isHeic) return file;
  // Lazy import : ~200 ko, chargé uniquement si un HEIC est détecté.
  try {
    const { default: heic2any } = await import("heic2any");
    const converted = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 });
    const blob = Array.isArray(converted) ? converted[0] : converted;
    const newName = file.name.replace(/\.(heic|heif)$/i, ".jpg") || "photo.jpg";
    return new File([blob], newName, { type: "image/jpeg" });
  } catch {
    // Sur iOS, Safari sait décoder le HEIC nativement : on laisse le pipeline
    // canvas prendre le relais, il produira un JPG ou un WebP.
    return new File([file], file.name.replace(/\.(heic|heif)$/i, ".jpg"), {
      type: "image/jpeg",
    });
  }
}


export async function compressImageFile(
  file: File,
  _maxSizeMB = 5,
  maxWidthOrHeight = 1200,
  startQuality = 0.8
): Promise<File> {
  // Lot PHOTO5 : un fichier que le téléphone refuse de lire échoue ici, vite.
  await assertReadable(file);

  // Convertit HEIC/HEIF iPhone en JPG avant toute manipulation canvas.
  file = await convertHeicIfNeeded(file);

  // Skip non-image files
  if (!file.type.startsWith("image/")) return file;

  const img = await loadImage(file);

  // Calculate new dimensions (preserve ratio)
  let width = img.width;
  let height = img.height;
  if (width > maxWidthOrHeight || height > maxWidthOrHeight) {
    if (width >= height) {
      height = Math.round((height * maxWidthOrHeight) / width);
      width = maxWidthOrHeight;
    } else {
      width = Math.round((width * maxWidthOrHeight) / height);
      height = maxWidthOrHeight;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, width, height);

  const useWebp = supportsWebp();
  const mimeType = useWebp ? "image/webp" : "image/jpeg";
  const ext = useWebp ? "webp" : "jpg";

  // Try startQuality first, then reduce if > 300kb
  let quality = startQuality;
  let blob = await canvasToBlob(canvas, mimeType, quality);

  // Progressive quality reduction to reach < 300kb
  const TARGET = 300 * 1024;
  while (blob.size > TARGET && quality > 0.3) {
    quality -= 0.1;
    blob = await canvasToBlob(canvas, mimeType, quality);
  }

  const newName = file.name.replace(/\.\w+$/, `.${ext}`);
  return new File([blob], newName, { type: mimeType });
}

/** Côté le plus long de l'image de travail du cadrage : assez pour zoomer, assez léger pour un téléphone. */
const CROP_SOURCE_MAX = 2400;

/**
 * Lot PHOTO7 : lit la photo choisie (HEIC compris, orientation du téléphone appliquée) et rend une image
 * de travail affichable partout, sans la baisse de qualité de `compressImageFile`.
 */
export async function prepareCropSource(file: File): Promise<HTMLCanvasElement> {
  await assertReadable(file);
  const img = await loadImage(await convertHeicIfNeeded(file));
  const scale = Math.min(1, CROP_SOURCE_MAX / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Lot PHOTO7 : découpe le cadre choisi. La compression d'avatar habituelle passe ensuite. */
export async function cropToFile(
  source: HTMLCanvasElement,
  rect: { x: number; y: number; width: number; height: number },
): Promise<File> {
  const height = Math.min(AVATAR_MAX_DIMENSION, Math.round(rect.height));
  const canvas = document.createElement("canvas");
  canvas.height = height;
  canvas.width = Math.round((height * rect.width) / rect.height);
  canvas.getContext("2d")!.drawImage(source, rect.x, rect.y, rect.width, rect.height, 0, 0, canvas.width, canvas.height);
  return new File([await canvasToBlob(canvas, "image/jpeg", 0.92)], "photo.jpg", { type: "image/jpeg" });
}

/** Image de travail en adresse locale, à libérer après usage. */
export async function canvasToObjectUrl(canvas: HTMLCanvasElement): Promise<string> {
  return URL.createObjectURL(await canvasToBlob(canvas, "image/jpeg", 0.88));
}

/**
 * Plafond d'ingestion des avatars. Le plus grand consommateur est la
 * lightbox de la fiche publique (~1000 px affichés) ; toutes les vignettes
 * rendues font 96 px ou moins. 1024 px côté long en WebP q0,8 produit
 * environ 60 à 150 ko, contre plusieurs Mo pour une photo brute de
 * téléphone (cas mesuré en production : 8,8 Mo pour un rendu de 34 px).
 */
export const AVATAR_MAX_DIMENSION = 1024;

/**
 * Compression avatar avec repli dégradé : un second essai à 512 px / qualité
 * 0,6 absorbe les échecs canvas (mémoire, toBlob null) sans jamais stocker le
 * fichier brut. Les échecs de décodage (fichier corrompu, mime mensonger)
 * échouent vite et bloquent à juste titre : un fichier indécodable ici est
 * inaffichable par ce navigateur de toute façon. L'échec final est tracé pour
 * quantifier le taux réel (aucune télémétrie avant le 14/08/2026).
 */
export async function compressAvatarFile(file: File): Promise<File> {
  try {
    return await compressImageFile(file, 5, AVATAR_MAX_DIMENSION);
  } catch (firstError) {
    if (firstError instanceof FileUnreadableError) {
      void trackEvent("avatar_compression_failed", {
        metadata: uploadFailureMetadata(file, "read", firstError),
      });
      throw firstError;
    }
    try {
      return await compressImageFile(file, 1, 512, 0.6);
    } catch (secondError) {
      void trackEvent("avatar_compression_failed", {
        metadata: uploadFailureMetadata(file, "compress", secondError),
      });
      throw firstError;
    }
  }
}

/**
 * Plafond d'ingestion des galeries (sitter-gallery, animaux). Le plus grand
 * consommateur est la lightbox de la fiche publique (~85vh, soit ~920 px de
 * haut sur un écran 1080p) ; 1600 px côté long couvre les grands écrans 1:1
 * sans stocker des originaux de 2736 px et plus (cas mesuré : 19,2 Mo de
 * galerie pour des vignettes de 193 px).
 */
export const GALLERY_MAX_DIMENSION = 1600;

/**
 * Repli dégradé galerie : 1024 px reste au-dessus du cadre lightbox mesuré
 * (~920 px à 85vh sur 1080p), le repli sert donc encore le plus grand
 * consommateur sans upscale, tout en divisant la mémoire canvas par ~2,4
 * (rapport de surfaces (1024/1600)²). Qualité 0,6 : même delta que le repli
 * avatar (0,8 vers 0,6). 512 px aurait été sous le cadre lightbox.
 */
export const GALLERY_FALLBACK_DIMENSION = 1024;

export async function compressGalleryFile(file: File): Promise<File> {
  try {
    return await compressImageFile(file, 5, GALLERY_MAX_DIMENSION);
  } catch (firstError) {
    if (firstError instanceof FileUnreadableError) throw firstError;
    try {
      return await compressImageFile(file, 2, GALLERY_FALLBACK_DIMENSION, 0.6);
    } catch {
      throw firstError;
    }
  }
}

/**
 * Photos de messagerie : plafond 1200 px, aligné sur la lightbox
 * conversation servie en 1200x1200 contain. Repli dégradé 768 px / 0,6 :
 * même ratio de surface que le repli galerie (~0,41x), couvre la vignette
 * conversation (480 px) sans upscale.
 */
export const MESSAGE_PHOTO_MAX_DIMENSION = 1200;
export const MESSAGE_PHOTO_FALLBACK_DIMENSION = 768;

export async function compressMessagePhotoFile(file: File): Promise<File> {
  try {
    return await compressImageFile(file, 5, MESSAGE_PHOTO_MAX_DIMENSION);
  } catch (firstError) {
    if (firstError instanceof FileUnreadableError) throw firstError;
    try {
      return await compressImageFile(file, 1, MESSAGE_PHOTO_FALLBACK_DIMENSION, 0.6);
    } catch {
      throw firstError;
    }
  }
}

/**
 * Couvertures d'articles : plafond 1200 px, aligné sur l'ingestion du
 * bucket property-photos et sur le standard og:image (1200 x 630), la
 * couverture partant dans les métadonnées de partage. Le plus grand rendu
 * en page est le hero d'ArticleDetail, servi à 800 px de large dans une
 * colonne max-w-3xl. Repli dégradé 1024 px / 0,6 : il couvre ce rendu de
 * 800 px sans upscale, là où 768 px passerait sous la demande.
 */
export const ARTICLE_COVER_MAX_DIMENSION = 1200;
export const ARTICLE_COVER_FALLBACK_DIMENSION = 1024;

export async function compressArticleCoverFile(file: File): Promise<File> {
  try {
    return await compressImageFile(file, 5, ARTICLE_COVER_MAX_DIMENSION);
  } catch (firstError) {
    if (firstError instanceof FileUnreadableError) throw firstError;
    try {
      return await compressImageFile(file, 2, ARTICLE_COVER_FALLBACK_DIMENSION, 0.6);
    } catch {
      throw firstError;
    }
  }
}
