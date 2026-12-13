/**
 * Scènes de saison du hero de l'accueil (lot SAIS1, 13/12/2026).
 *
 * Une photo par scène et par saison, en deux cadrages (public/saison/hero/v3, lot HOME12) :
 * {saison}-{scène}-portrait-480.webp, -portrait-752.webp, -960.webp, -1344.webp.
 * Chaque scène a aussi sa vidéo lente de 5 s, muette, dans les deux formats
 * (videos/{saison}-{scène}-16x9.mp4 et -9x16.mp4), posée au-dessus de sa
 * photo comme les vidéos de HOME11b.
 *
 * Lot SAIS2 (13/12/2026) : pendant la saison, la première scène EST la photo
 * prioritaire de l'accueil (préchargement et #boot-hero d'index.html alignés,
 * verrou src/__tests__/sais2/). Les photos d'ordinateur ont un cadrage large
 * (sujet à droite, sous la partie claire du voile). Le dossier v2 change le nom
 * des fichiers : aucun cache ne ressert les cadrages serrés du lot SAIS1.
 */
import type { Dressing } from "./seasonDressing";

type SceneKey = "garde" | "entraide" | "sortie" | "balade";
type Season = Exclude<Dressing, null>;

export interface HeroSeasonScene {
  phrase: string;
  alt: string;
}

export const HERO_SEASON_SCENES: Record<Season, Record<SceneKey, HeroSeasonScene>> = {
  hiver: {
    garde: {
      phrase: "Pour garder la maison et le chat.",
      alt: "Sous la neige, au coucher du soleil, des amis boivent un café chaud sur la terrasse d'un mas en pierre, un golden retriever et un chat au premier plan.",
    },
    entraide: {
      phrase: "Pour déneiger l'allée.",
      alt: "Dans un potager enneigé, une femme tend un panier de bûches à un homme qui tient une pelle à neige.",
    },
    sortie: {
      phrase: "Pour une partie de cartes.",
      alt: "À la tombée du jour, quatre amis emmitouflés jouent aux cartes sous une pergola enneigée, un chien couché sous la table.",
    },
    balade: {
      phrase: "Pour une balade avec le chien.",
      alt: "Sur un chemin enneigé, une personne promène son chien vers une maison de montagne aux fenêtres éclairées.",
    },
  },
};

export type HeroSeasonFormat = "portrait-480" | "portrait-752" | "960" | "1344";

/** Dossier des scènes de saison, version comprise. */
/** Lot HOME12 : v3, scènes d'hiver refaites en jumeau de l'été (photos = première image de chaque vidéo). */
export const HERO_SEASON_DIR = "/saison/hero/v3";

export const heroSeasonPhoto = (season: Season, key: SceneKey, format: HeroSeasonFormat) =>
  `${HERO_SEASON_DIR}/${season}-${key}-${format}.webp`;

/** Sources de la photo d'une scène de saison, téléphone puis ordinateur (mêmes chaînes dans index.html). */
export const heroSeasonSrcSet = (season: Season, key: SceneKey) => ({
  portrait: `${heroSeasonPhoto(season, key, "portrait-480")} 480w, ${heroSeasonPhoto(season, key, "portrait-752")} 752w`,
  paysage: `${heroSeasonPhoto(season, key, "960")} 960w, ${heroSeasonPhoto(season, key, "1344")} 1344w`,
  src: heroSeasonPhoto(season, key, "1344"),
});

/** Lot HOME12 : vidéos de saison à la couleur intégrée, et leur première image (photo des scènes 2 à 4). */
export const HERO_SEASON_VIDEO_DIR = "/saison/hero/v3";

export const heroSeasonVideo = (season: Season, key: SceneKey, format: "16x9" | "9x16") =>
  `${HERO_SEASON_VIDEO_DIR}/${season}-${key}-${format}.mp4`;

export const heroSeasonFrame = (season: Season, key: SceneKey, format: "16x9" | "9x16") =>
  `${HERO_SEASON_VIDEO_DIR}/${season}-${key}-${format}.webp`;
