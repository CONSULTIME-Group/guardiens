/** Lot PHOTO7 : calculs du cadrage de la photo de profil. Tout est en pixels de l'image d'origine. */

/** Format du tirage : quatre de large pour cinq de haut, comme sur la fiche publique. */
export const PRINT_RATIO = 4 / 5;
/** En dessous, un visage agrandi devient flou : le zoom s'arrête là. */
const MIN_CROP_WIDTH = 240;
const MAX_ZOOM = 5;
/** Départ un peu au-dessus du milieu : sur une photo en hauteur, le visage est rarement au centre. */
const START_TOP = 0.15;

export interface PhotoSize { width: number; height: number }
export interface CropState { zoom: number; cx: number; cy: number }
export interface CropRect { x: number; y: number; width: number; height: number }

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max));

/** Plus grand cadre 4:5 qui tient dans l'image. */
function baseWidth({ width, height }: PhotoSize): number {
  return Math.min(width, height * PRINT_RATIO);
}

export function maxZoom(size: PhotoSize): number {
  return clamp(baseWidth(size) / MIN_CROP_WIDTH, 1, MAX_ZOOM);
}

export function cropRect(size: PhotoSize, { zoom, cx, cy }: CropState): CropRect {
  const width = baseWidth(size) / clamp(zoom, 1, maxZoom(size));
  const height = width / PRINT_RATIO;
  return {
    width,
    height,
    x: clamp(cx - width / 2, 0, size.width - width),
    y: clamp(cy - height / 2, 0, size.height - height),
  };
}

export function startCrop(size: PhotoSize): CropState {
  const height = baseWidth(size) / PRINT_RATIO;
  return { zoom: 1, cx: size.width / 2, cy: (size.height - height) * START_TOP + height / 2 };
}

/** Applique un geste, puis ramène le centre dans l'image : aucun déplacement « à vide » à rattraper ensuite. */
export function applyCrop(size: PhotoSize, state: CropState, change: { dx?: number; dy?: number; zoom?: number }): CropState {
  const zoom = clamp(change.zoom ?? state.zoom, 1, maxZoom(size));
  const r = cropRect(size, { zoom, cx: state.cx + (change.dx ?? 0), cy: state.cy + (change.dy ?? 0) });
  return { zoom, cx: r.x + r.width / 2, cy: r.y + r.height / 2 };
}

/** Carré central du tirage : c'est lui que montrent les petits ronds (candidatures, messages, listes). */
export function roundRect(r: CropRect): CropRect {
  return { x: r.x, width: r.width, height: r.width, y: r.y + (r.height - r.width) / 2 };
}

/** Pose l'image dans une fenêtre qui n'en montre que `rect`. */
export function windowStyle(size: PhotoSize, rect: CropRect) {
  return {
    position: "absolute" as const,
    maxWidth: "none",
    width: `${(size.width / rect.width) * 100}%`,
    height: `${(size.height / rect.height) * 100}%`,
    left: `${(-rect.x / rect.width) * 100}%`,
    top: `${(-rect.y / rect.height) * 100}%`,
  };
}
