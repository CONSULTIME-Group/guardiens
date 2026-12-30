/** Aquarelles de la page du membre, une par famille de goûts. */
import marcher from "@/assets/sorties/marcher-240.webp";
import glisser from "@/assets/sorties/glisser-240.webp";
import cuisiner from "@/assets/sorties/cuisiner-240.webp";
import jouer from "@/assets/sorties/jouer-240.webp";
import jardiner from "@/assets/sorties/jardiner-240.webp";
import fabriquer from "@/assets/sorties/fabriquer-240.webp";
import lire from "@/assets/sorties/lire-240.webp";
import souffler from "@/assets/sorties/souffler-240.webp";
import animaux from "@/assets/accueil/f-nourrir.webp";
import { familyOfTaste } from "@/lib/maPage";
import type { TasteFamilyKey } from "@/lib/tastes";

export const FAMILY_ART: Readonly<Record<TasteFamilyKey, string>> = { nature: marcher, sport: glisser, cuisine: cuisiner, jeux: jouer, jardin: jardiner, culture: lire, animaux, souffler };
const MADE = ["Bricolage", "Couture et tricot", "Poterie", "Rénover des meubles"];
export const tasteArt = (taste: string): string => (MADE.includes(taste) ? fabriquer : FAMILY_ART[familyOfTaste(taste) ?? "nature"]);
