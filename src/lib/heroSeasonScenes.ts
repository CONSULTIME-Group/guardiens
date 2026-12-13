/**
 * Scènes de saison du hero de l'accueil (lot SAIS1, 13/12/2026).
 *
 * Une photo par scène et par saison, en deux cadrages (public/saison/hero) :
 * {saison}-{scène}-portrait-480.webp, -portrait-752.webp, -960.webp, -1344.webp.
 * Elles se posent en couches après le premier affichage : la photo prioritaire
 * de l'accueil, #boot-hero et les préchargements restent ceux de toujours.
 * Chaque scène a aussi sa vidéo lente de 5 s, muette, dans les deux formats
 * (public/saison/hero/videos/{saison}-{scène}-16x9.mp4 et -9x16.mp4), posée
 * au-dessus de sa photo comme les vidéos de HOME11b.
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
      alt: "Dans un village de montagne sous la neige, une gardienne ouvre la porte d'une maison en pierre, un golden retriever assis sur le seuil.",
    },
    entraide: {
      phrase: "Pour déneiger l'allée.",
      alt: "Deux personnes déneigent ensemble l'allée d'une maison de village en riant.",
    },
    sortie: {
      phrase: "Pour une partie de cartes.",
      alt: "Dans un chalet, quatre personnes jouent aux cartes près du poêle pendant que la neige tombe dehors.",
    },
    balade: {
      phrase: "Pour une balade avec le chien.",
      alt: "Sur un chemin enneigé, une personne promène son chien vers une maison de montagne aux fenêtres éclairées.",
    },
  },
};

export type HeroSeasonFormat = "portrait-480" | "portrait-752" | "960" | "1344";

export const heroSeasonPhoto = (season: Season, key: SceneKey, format: HeroSeasonFormat) =>
  `/saison/hero/${season}-${key}-${format}.webp`;

export const heroSeasonVideo = (season: Season, key: SceneKey, format: "16x9" | "9x16") =>
  `/saison/hero/videos/${season}-${key}-${format}.mp4`;
