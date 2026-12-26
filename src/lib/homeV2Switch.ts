/**
 * Lot TDB2 : interrupteur du nouvel accueil, seul dans son fichier parce que le démarrage du site le lit.
 * Ouvert à tous depuis le 28/12/2026 (accord de Jérémie du 26/12). ?accueil=off rend l'ancien dans l'onglet.
 * Retour en arrière : remettre HOME_V2_LIVE à faux et publier.
 */
export const HOME_V2_LIVE = true;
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
