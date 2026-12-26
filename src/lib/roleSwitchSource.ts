/** Lot TDB1 : repère « espace déjà choisi pendant cette visite » (sessionStorage, suivi de l'identifiant du membre). */
export const FIRST_SPACE_KEY = "g_espace_visite_";

/** Lot NAV-V1 : origine d'un changement d'espace, pour l'événement active_role_switched. */
export type RoleSwitchSource =
  | "menu_lateral"
  | "menu_plus"
  | "reglages"
  | "retrait_espace"
  | "lien"
  | "rappel_candidatures"
  | "fiche_annonce"
  | "garde"
  | "recherche"
  | "entraide"
  | "publication"
  | "accueil"
  | "plus_presse"
  | "autre";
