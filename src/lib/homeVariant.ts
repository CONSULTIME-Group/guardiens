/**
 * Lot ALM13 (26/12/2026) : essai de la bulle d'Alma sur l'accueil, un visiteur
 * sur deux. « avant » : l'accueil seul ; « bulle » : le même accueil, avec la bulle
 * en bas de l'écran. L'essai d'ALM11 (texte du bouton) s'arrête, l'accueil retrouve
 * son bouton d'inscription pour tous.
 * Tiré une fois par appareil. Un robot reste sur « avant ». `?alma=1` montre la
 * bulle, `?alma=0` l'accueil seul, sans toucher au tirage.
 */
import { isBotUserAgent } from "@/lib/cookieConsent";

export type HomeVariant = "avant" | "bulle";

export const HOME_VARIANT_KEY = "guardiens_home_bulle";
/** Part des visiteurs qui voient la bulle, en pour cent. */
export const BUBBLE_SHARE = 50;

/** Version demandée par l'adresse, null sinon. */
export function forcedHomeVariant(search: string): HomeVariant | null {
  const v = new URLSearchParams(search).get("alma");
  return v === "1" ? "bulle" : v === "0" ? "avant" : null;
}

/** Version tirée pour cet appareil, null sans tirage : suivie jusqu'à l'inscription. */
export function storedHomeVariant(): HomeVariant | null {
  try {
    const v = localStorage.getItem(HOME_VARIANT_KEY);
    return v === "avant" || v === "bulle" ? v : null;
  } catch { return null; }
}

/** À appeler dans le navigateur, une fois la page affichée. */
export function drawHomeVariant(search: string = window.location.search, random: () => number = Math.random): HomeVariant {
  const forced = forcedHomeVariant(search);
  if (forced) return forced;
  if (isBotUserAgent()) return "avant";
  const known = storedHomeVariant();
  if (known) return known;
  const v: HomeVariant = random() * 100 < BUBBLE_SHARE ? "bulle" : "avant";
  try {
    localStorage.setItem(HOME_VARIANT_KEY, v);
    return v;
  } catch { return "avant"; }
}
