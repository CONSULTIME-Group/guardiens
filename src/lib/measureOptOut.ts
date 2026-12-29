/**
 * Lot RGPD6 : opposition à la mesure interne et à Matomo.
 * Le choix vit dans ce navigateur et arrête tout envoi. L'enregistrer sert à
 * respecter la demande de la personne : il ne dépend pas de l'accord cookies.
 */
import { isLabOrBotTraffic } from "@/lib/labTraffic";
import { getSafeLocalStorage } from "@/lib/storageFallback";

export const MEASURE_OPT_OUT_KEY = "guardiens_mesure_opposition";

export function isMeasureOptedOut(): boolean {
  try {
    return typeof window !== "undefined" && getSafeLocalStorage()?.getItem(MEASURE_OPT_OUT_KEY) === "1";
  } catch {
    return false;
  }
}

/** Renvoie l'état réellement enregistré, relu après l'écriture. */
export function setMeasureOptOut(optedOut: boolean): boolean {
  try {
    const store = getSafeLocalStorage();
    if (optedOut) store?.setItem(MEASURE_OPT_OUT_KEY, "1");
    else store?.removeItem(MEASURE_OPT_OUT_KEY);
  } catch {
    /* stockage indisponible : l'état relu ci-dessous le dit */
  }
  return isMeasureOptedOut();
}

/** Vrai quand rien ne doit partir : robot, laboratoire ou personne qui s'est opposée. */
export function isMeasureBlocked(): boolean {
  return isLabOrBotTraffic() || isMeasureOptedOut();
}
