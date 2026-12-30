/**
 * Lot MEN1 (30/12/2026, maquettes https://claude.ai/artifact/RTWq8PfcRAumzvxupD4jHp, page 15) : le menu du site.
 * Les annonces en ligne d'abord, le prix toujours visible, les sorties à part. Guides de ville et journal
 * vivent dans le menu du téléphone et au pied de page.
 */
import type { FamilyKey } from "@/lib/perrons";

export interface PublicNavEntry { key: string; shortKey?: string; to: string; art?: FamilyKey | "porte" | "valise"; line?: string }

/** Sorties et Entraide, chacune son entrée (Jérémie, 30/12/2026, 9 h 51 : construire pour le volume à venir). */
export const SORTIES_APART: boolean = true;

export const publicNav = (apart: boolean = SORTIES_APART): readonly PublicNavEntry[] => [
  { key: "listings", shortKey: "listings_short", to: "/annonces", art: "porte", line: "Des maisons et des animaux à garder" },
  { key: "house_sitting", to: "/house-sitting", art: "valise", line: "Quelqu'un s'installe chez vous pendant votre absence" },
  ...(apart
    ? [
        { key: "outings", to: "/sorties", art: "marcher" as const, line: "Marcher, jouer, cuisiner près de chez vous" },
        { key: "mutual_aid", to: "/petites-missions", art: "jardiner" as const, line: "Un potager, des courses, un trajet" },
      ]
    : [{ key: "small_missions", to: "/petites-missions", art: "jardiner" as const, line: "Un potager, un trajet, une partie de cartes" }]),
  { key: "pricing", to: "/tarifs" },
];

/** Sous le menu du téléphone. */
export const MENU_MORE: ReadonlyArray<{ to: string; label: string }> = [
  { to: "/guides", label: "Guides de ville" },
  { to: "/actualites", label: "Le journal" },
  { to: "/a-propos", label: "Qui sommes-nous" },
];
