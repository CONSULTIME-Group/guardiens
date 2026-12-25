/**
 * Lot ALM12 (25/12/2026) : ce que dit le bouton de l'accueil, ou la pastille.
 * Jérémie : « un truc qui projette une expérience ». Le slogan dit « il y a
 * toujours quelqu'un », la phrase de la scène dit pour quoi, l'invitation répond
 * à la première personne. Elle parle de la chose à vivre, jamais d'une rencontre.
 */
import type { HomeWording } from "@/lib/homeVariant";
import type { PrepAnswers, PrepKind } from "@/lib/visitorPrep";
import { seasonHelp } from "@/lib/visitorPrep";

export type InviteScene = "garde" | "entraide" | "sortie" | "balade";
export interface PrepStart { kind: PrepKind; answers: PrepAnswers }

const INVITE: Record<InviteScene, Record<HomeWording, string>> = {
  garde: { image: "Je prépare ma valise", envie: "J'aimerais partir tranquille" },
  entraide: { image: "Je sors l'arrosoir", envie: "J'aimerais un coup de main" },
  sortie: { image: "J'apporte les cartes", envie: "J'aimerais jouer aux cartes" },
  balade: { image: "Je prends la laisse", envie: "J'aimerais une balade" },
};
export const homeInvite = (scene: InviteScene, wording: HomeWording, winter: boolean): string =>
  scene === "entraide" && wording === "image" && winter ? "Je sors les pelles" : INVITE[scene][wording];

/** L'annonce que la scène commence. */
export function sceneStart(scene: InviteScene, winter: boolean): PrepStart {
  const what: Record<InviteScene, [PrepKind, string[]]> = {
    garde: ["maison", ["maison", "chat"]], entraide: ["aide", [seasonHelp(winter)]], sortie: ["sortie", ["cartes"]], balade: ["sortie", ["chiens"]],
  };
  const [kind, keys] = what[scene];
  return { kind, answers: { what: keys, when: null, city: "" } };
}
