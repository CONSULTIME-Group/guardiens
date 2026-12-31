/**
 * Scènes de saison du hero de l'accueil (lots SAIS1 et HOME12, 13/12/2026).
 * Chaque scène a sa vidéo lente de 5 s, muette ({saison}-{scène}-16x9.mp4), et sa photo,
 * première image de cette vidéo (même nom en .webp). Lot HERO3 : phrase, couleur du ciel
 * et cadrage de chaque scène ; le titre reste celui de toute l'année (HeroScenes.tsx).
 */
import type { HeroSceneKey, HeroSceneLook } from "@/components/landing/HeroScenes";
import type { Dressing } from "./seasonDressing";

type Season = Exclude<Dressing, null>;

export const HERO_SEASON_SCENES: Record<Season, Record<HeroSceneKey, HeroSceneLook>> = {
  hiver: {
    garde: {
      text: "Un membre s'installe chez vous pendant votre absence.",
      alt: "Sous la neige, au coucher du soleil, des amis boivent un café chaud sur la terrasse d'un mas en pierre, un golden retriever et un chat au premier plan.",
      sky: "#cba09f",
      framing: 1,
    },
    entraide: {
      text: "Rentrer du bois, jardiner, faire les courses.",
      alt: "Dans un potager enneigé, une femme tend un panier à un homme qui tient une pelle à neige.",
      sky: "#a8886a",
      framing: 1,
    },
    sortie: {
      text: "Lancez une sortie, ou rejoignez celle d'un autre.",
      alt: "À la tombée du jour, quatre amis emmitouflés jouent aux cartes sous une pergola enneigée, un chien couché sous la table.",
      sky: "#54301f",
      framing: 0.62,
      shift: { x: "17%", ground: "#21130e" },
    },
    balade: {
      text: "Avec ou sans chien, près de chez vous.",
      alt: "Sur un chemin enneigé, une personne promène son chien vers une maison de montagne aux fenêtres éclairées.",
      sky: "#83858d",
      framing: 1,
    },
  },
};

/** Dossier des scènes de saison, version comprise (un nouveau nom évite les anciens caches). */
export const HERO_SEASON_DIR = "/saison/hero/v3";

export const heroSeasonVideo = (season: Season, key: HeroSceneKey) => `${HERO_SEASON_DIR}/${season}-${key}-16x9.mp4`;
export const heroSeasonFrame = (season: Season, key: HeroSceneKey) => `${HERO_SEASON_DIR}/${season}-${key}-16x9.webp`;
