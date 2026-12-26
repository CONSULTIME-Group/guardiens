/**
 * Habillage de saison (lot SAIS1, 13/12/2026).
 *
 * Une saison pour le moment, l'hiver : du 1er décembre au 21 mars inclus, à
 * l'heure de Paris. Noël n'a pas d'habillage propre (décision de Jérémie du
 * 13/12 : trop court) ; le logotype de Noël (NOEL1) garde sa fenêtre et son
 * module, src/lib/seasonalBrand.ts.
 *
 * La saison entre par les scènes du hero de l'accueil (photos et vidéos de
 * saison, src/lib/heroSeasonScenes.ts). Lot SAIS2 : l'hiver est là dès la
 * première image (le script de saison d'index.html pose data-season, précharge
 * la photo d'hiver et peint #boot-hero avec elle ; il reprend à l'identique le
 * calendrier et l'aperçu de ce module, verrou src/__tests__/sais2/). S'y
 * ajoutent la neige et la congère du hero, les quatre vignettes d'hiver, la
 * carte de vœux, les fonds givrés, et dans l'espace membre les gouaches
 * d'hiver et la carte « Cet hiver ».
 *
 * SEASON_DRESSING_LIVE est ouvert depuis le 13/12/2026 : la date décide.
 * Aperçu hors saison par ?saison=hiver, retrait par ?saison=off (retenus
 * pour l'onglet).
 */
import { readDressingPreview } from "./seasonPreview";

export type Dressing = "hiver" | null;

/** Ouvre l'habillage à tous les visiteurs. Faux : aperçu seulement. Ouvert le 13/12/2026 (« Oui hiver à tous » de Jérémie). */
export const SEASON_DRESSING_LIVE = true;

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

/** Vrai du 1er décembre au 21 mars inclus, heure de Paris. */
export function isWinterWindow(now: Date = new Date()): boolean {
  const { month, day } = parisMonthDay(now);
  return month === 12 || month === 1 || month === 2 || (month === 3 && day <= 21);
}

/** Saison du calendrier, sans aperçu ni interrupteur. */
export function dressingForDate(now: Date = new Date()): Dressing {
  return isWinterWindow(now) ? "hiver" : null;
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
  hiver: "Bel hiver à vous, au chaud ou sur les pistes.",
};

export const SEASON_SIGNATURE = "Jérémie et Elisa";

/** Aquarelles de saison (public/saison), largeur et hauteur du fichier. */
export const SEASON_ART = {
  hiver: {
    greeting: { src: "/saison/hiver-sapins.webp", width: 520, height: 152 },
    gardes: { src: "/saison/hiver-chalet.webp", width: 320, height: 286 },
    entraide: { src: "/saison/hiver-entraide.webp", width: 240, height: 244 },
    sorties: { src: "/saison/hiver-sortie.webp", width: 240, height: 195 },
    balades: { src: "/saison/hiver-balade.webp", width: 251, height: 400 },
    skis: { src: "/saison/hiver-skis.webp", width: 177, height: 300 },
    arrivee: { src: "/saison/hiver-arrivee.webp", width: 340, height: 368 },
    congere: { src: "/saison/hiver-congere.webp", width: 1344, height: 151 },
    /** Lot SAIS4 : congère et son miroir, bord à bord, pour la répéter sans raccord à hauteur fixe. */
    congereTuile: { src: "/saison/hiver-congere-tuile.webp", width: 2000, height: 112 },
  },
} as const;

/** Lot SAIS2 : gouaches de saison des cartes d'accueil de l'espace membre (480 × 480). */
export const SEASON_COCKPIT_ART = {
  hiver: {
    sitterAvailable: "/saison/cockpit-gardien.webp",
    sitterWaiting: "/saison/cockpit-indispo.webp",
    owner: "/saison/cockpit-proprio.webp",
  },
} as const;

export type SeasonCockpitSlot = keyof (typeof SEASON_COCKPIT_ART)["hiver"];

/** Gouache d'une carte d'accueil : celle de la saison, sinon celle de toujours. */
export function seasonalCockpitArt(slot: SeasonCockpitSlot, fallback: string, dressing: Dressing = currentDressing()): string {
  return dressing ? SEASON_COCKPIT_ART[dressing][slot] : fallback;
}

export type SeasonVignette = "gardes" | "entraide" | "sorties" | "balades" | "arrivee";

/** Aquarelle d'un usage ou d'un moment : celle de la saison, sinon celle de toujours. */
export function seasonalArt(key: SeasonVignette, fallback: string, dressing: Dressing = currentDressing()): string {
  return dressing ? SEASON_ART[dressing][key].src : fallback;
}

/**
 * Lot SAIS2 : carte « Cet hiver » de l'espace membre. Elle pousse l'action du
 * rôle (priorité produit : plus d'annonces publiées, gardes d'abord).
 */
export const SEASON_MEMBER_CARD = {
  hiver: {
    eyebrow: "Cet hiver",
    sitter: {
      title: "Des gardes à la montagne et au coin du feu",
      text: null as string | null,
      cta: { label: "Voir les gardes ouvertes", to: "/annonces" },
    },
    owner: {
      title: "Vous partez à la neige ?",
      text: "Publiez vos dates : les gardiens à proximité vous écrivent." as string | null,
      cta: { label: "Publier mon annonce", to: "/sits/create" },
    },
  },
} as const;

/** Vignette « Garde de maison » : celle de la saison, sinon celle de toujours. */
export function seasonalGardesArt(fallback: string, dressing: Dressing = currentDressing()): string {
  return seasonalArt("gardes", fallback, dressing);
}

/**
 * Lot SAIS3 : aquarelles de saison des écrans vides partagés (EmptyState),
 * détourées, en 384 et 640 px (public/saison/vides). Thème clair seulement.
 */
export const SEASON_EMPTY_ART = {
  hiver: {
    sleepingCat: "chat",
    emptyMailbox: "boite",
    walkingDog: "balade",
    emptyCalendar: "calendrier",
    heartBookmark: "lettre",
    sitterReady: "depart",
    quietLeaf: "branche",
  },
} as const;

export type SeasonEmptyKey = keyof (typeof SEASON_EMPTY_ART)["hiver"];

export function seasonalEmptyArt(key: SeasonEmptyKey, dressing: Dressing = currentDressing()): { src: string; srcSet: string } | null {
  if (!dressing) return null;
  const base = `/saison/vides/${dressing}-${SEASON_EMPTY_ART[dressing][key]}`;
  return { src: `${base}-384.webp`, srcSet: `${base}-384.webp 384w, ${base}-640.webp 640w` };
}
