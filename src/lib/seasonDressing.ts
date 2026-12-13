/**
 * Habillage de saison (lot SAIS1, 13/12/2026).
 *
 * Deux saisons, à l'heure de Paris : Noël du 1er décembre au 6 janvier inclus
 * (même fenêtre que le logotype de NOEL1), hiver du 7 janvier au 21 mars
 * inclus. Le reste de l'année, rien ne change.
 *
 * L'habillage se pose par l'attribut data-season de <html>, avant le premier
 * rendu de React : une guirlande dans le bas de l'en-tête (image de fond, la
 * hauteur de l'en-tête reste la même, donc #boot-hero et #boot-listings
 * gardent leur place), des jetons givrés en hiver, un ornement, des vœux
 * avant le pied de page et la vignette des gardes. Thème clair seulement :
 * la neige des aquarelles disparaît sur fond sombre.
 *
 * Tant que SEASON_DRESSING_LIVE est faux, l'habillage se voit par l'aperçu
 * seul : ?saison=noel, ?saison=hiver, ?saison=off (retenu pour l'onglet).
 */
import { isChristmasWindow } from "./seasonalBrand";
import { readDressingPreview } from "./seasonPreview";

export type Dressing = "noel" | "hiver" | null;

/** Ouvre l'habillage à tous les visiteurs. Faux : aperçu seulement. */
export const SEASON_DRESSING_LIVE = false;

function parisMonthDay(now: Date): { month: number; day: number } {
  const parts = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  return {
    month: Number(parts.find((p) => p.type === "month")?.value),
    day: Number(parts.find((p) => p.type === "day")?.value),
  };
}

/** Vrai du 7 janvier au 21 mars inclus, heure de Paris. */
export function isWinterWindow(now: Date = new Date()): boolean {
  const { month, day } = parisMonthDay(now);
  return (month === 1 && day >= 7) || month === 2 || (month === 3 && day <= 21);
}

/** Saison du calendrier, sans aperçu ni interrupteur. */
export function dressingForDate(now: Date = new Date()): Dressing {
  if (isChristmasWindow(now)) return "noel";
  if (isWinterWindow(now)) return "hiver";
  return null;
}

export function currentDressing(now: Date = new Date(), live: boolean = SEASON_DRESSING_LIVE): Dressing {
  const preview = readDressingPreview();
  if (preview === "off") return null;
  if (preview) return preview;
  return live ? dressingForDate(now) : null;
}

/** Pose data-season sur <html>. Appelé une fois au démarrage. */
export function applySeasonDressing(doc: Document = document, now: Date = new Date()): Dressing {
  const dressing = currentDressing(now);
  if (dressing) doc.documentElement.dataset.season = dressing;
  else delete doc.documentElement.dataset.season;
  return dressing;
}

export const SEASON_GREETINGS: Record<Exclude<Dressing, null>, string> = {
  noel: "Belles fêtes à vous, et à ceux qui veillent sur vos maisons.",
  hiver: "Bel hiver à vous, au chaud ou sur les pistes.",
};

export const SEASON_SIGNATURE = "Jérémie et Elisa";

/** Aquarelles de saison (public/saison), largeur et hauteur du fichier. */
export const SEASON_ART = {
  noel: {
    sprig: { src: "/saison/noel-brin.webp", width: 420, height: 106 },
    greeting: { src: "/saison/noel-chien-sapin.webp", width: 240, height: 228 },
    gardes: { src: "/saison/noel-porte.webp", width: 240, height: 344 },
  },
  hiver: {
    sprig: { src: "/saison/hiver-sapins.webp", width: 520, height: 152 },
    greeting: { src: "/saison/hiver-sapins.webp", width: 520, height: 152 },
    gardes: { src: "/saison/hiver-chalet.webp", width: 320, height: 286 },
  },
} as const;

/** Vignette « Garde de maison » : celle de la saison, sinon celle de toujours. */
export function seasonalGardesArt(fallback: string, dressing: Dressing = currentDressing()): string {
  return dressing ? SEASON_ART[dressing].gardes.src : fallback;
}
