import marcheurs from "@/assets/aquarelles/sortie-marcheurs-480.webp";
import cuisine from "@/assets/aquarelles/sortie-cuisine-480.webp";
import ensemble from "@/assets/aquarelles/univers-ensemble-440.webp";
import bienetre from "@/assets/missions/spot-bienetre-480.webp";
import jardin from "@/assets/missions/spot-jardin-480.webp";
import tasse from "@/assets/aquarelles/tasse-384.webp";
import type { IdeaArt } from "@/lib/publishIdeas";
import type { OutingCategory } from "@/lib/outings";

const card = (n: string) => `/cles/cartes/${n}.webp`;
export const IDEA_ART: Readonly<Record<IdeaArt, string>> = {
  marcheurs, cuisine, ensemble, bienetre, jardin, guide: card("guide_de_la_maison"), tasse, nappe: card("nappe"), carnet: card("carnet_de_balades"),
  tablee: card("grande_tablee"), chaussures: card("chaussures_de_marche"), chiens: card("laisse_et_chemin"), cartes: card("cartes_du_jeudi"), confiture: card("pot_de_confiture"), ballon: card("ballon"), panier: card("panier_partage"),
};
export const CATEGORY_ART: Readonly<Record<OutingCategory, string>> = {
  jeux: IDEA_ART.cartes, balades: IDEA_ART.marcheurs, chiens: IDEA_ART.chiens, velo: IDEA_ART.ballon, jardin: IDEA_ART.jardin, repas: IDEA_ART.cuisine, culture: IDEA_ART.guide, ateliers: IDEA_ART.confiture, autre: IDEA_ART.ensemble,
};
