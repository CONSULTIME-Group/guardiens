import type { NeedArt } from "@/lib/needStory";
import cuisine from "@/assets/aquarelles/sortie-cuisine-480.webp";
import tasse from "@/assets/aquarelles/tasse-384.webp";
import jardin from "@/assets/missions/spot-jardin-480.webp";
import verger from "@/assets/missions/spot-verger-480.webp";
import bricolage from "@/assets/missions/spot-bricolage-480.webp";
import courses from "@/assets/missions/spot-courses-480.webp";
import coup from "@/assets/aquarelles/coup-de-main-448.webp";

const card = (n: string) => `/cles/cartes/${n}.webp`;
/** Lot PUBL2 : les dessins du coup de main. */
export const NEED_ART: Record<NeedArt, string> = {
  chat: card("chat_garde"), chien: card("chien_garde"), outils: card("boite_a_outils"), jardin, verger, bricolage, trajet: card("trajet_partage"),
  courses, lettre: card("lettre_de_reponse"), cle: card("cle_confiee"), cuisine, guide: card("guide_de_la_maison"), confiture: card("pot_de_confiture"), tasse,
};
export const NEED_DEFAULT_ART = coup;
