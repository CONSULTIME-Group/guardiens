/**
 * Photo de saison du hero de l'accueil (lots SAIS1 et SAIS2, 13/12/2026).
 *
 * Pendant la saison, elle EST la photo prioritaire de l'accueil (préchargement et
 * #boot-hero de src/app/head-inline.ts alignés, verrou src/__tests__/sais2/), en deux
 * cadrages : {saison}-garde-portrait-480.webp, -portrait-752.webp, -960.webp, -1344.webp.
 * Lot HOME17 (31/12/2026) : le hero garde une seule scène, sans vidéo.
 */
import type { Dressing } from "./seasonDressing";

type SceneKey = "garde";
type Season = Exclude<Dressing, null>;

export const HERO_SEASON_SCENES: Record<Season, Record<SceneKey, { alt: string }>> = {
  hiver: {
    garde: { alt: "Sous la neige, au coucher du soleil, des amis boivent un café chaud sur la terrasse d'un mas en pierre, un golden retriever et un chat au premier plan." },
  },
};

export type HeroSeasonFormat = "portrait-480" | "portrait-752" | "960" | "1344";

/** Dossier des photos de saison, version comprise. */
export const HERO_SEASON_DIR = "/saison/hero/v3";

export const heroSeasonPhoto = (season: Season, key: SceneKey, format: HeroSeasonFormat) =>
  `${HERO_SEASON_DIR}/${season}-${key}-${format}.webp`;

/** Sources de la photo de saison, téléphone puis ordinateur (mêmes chaînes dans head-inline.ts). */
export const heroSeasonSrcSet = (season: Season, key: SceneKey) => ({
  portrait: `${heroSeasonPhoto(season, key, "portrait-480")} 480w, ${heroSeasonPhoto(season, key, "portrait-752")} 752w`,
  paysage: `${heroSeasonPhoto(season, key, "960")} 960w, ${heroSeasonPhoto(season, key, "1344")} 1344w`,
  src: heroSeasonPhoto(season, key, "1344"),
});
