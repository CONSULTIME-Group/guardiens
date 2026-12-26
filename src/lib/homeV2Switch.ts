/**
 * Lot TDB2 : interrupteur du nouvel accueil, seul dans son fichier parce que le démarrage du site le lit.
 * Fermé pour tous tant que HOME_V2_LIVE est faux. ?accueil=2 l'ouvre pour l'onglet, ?accueil=off le retire.
 */
export const HOME_V2_LIVE = false;
export const HOME_V2_KEY = "guardiens_home2_preview";

export function isHomeV2On(live: boolean = HOME_V2_LIVE): boolean {
  if (typeof window === "undefined") return live;
  try {
    const param = new URLSearchParams(window.location.search).get("accueil");
    if (param !== null) window.sessionStorage.setItem(HOME_V2_KEY, param === "off" || param === "0" ? "off" : "on");
    const stored = window.sessionStorage.getItem(HOME_V2_KEY);
    if (stored === "on") return true;
    if (stored === "off") return false;
  } catch {
    /* stockage indisponible : l'interrupteur décide */
  }
  return live;
}

/** Vrai quand ?accueil=2 a été posé dans l'onglet, que l'accueil soit ouvert à tous ou non (lot TDB2e). */
export function homePreviewAsked(): boolean {
  try {
    return window.sessionStorage.getItem(HOME_V2_KEY) === "on";
  } catch {
    return false;
  }
}
