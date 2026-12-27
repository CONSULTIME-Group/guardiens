/**
 * Lot PUB4 (27/12/2026) : une adresse email ou un jeton présent dans un lien
 * ne part jamais dans la mesure (table analytics_events, Google Analytics).
 * Le reste du lien est gardé tel quel : ville, campagne, identifiant de clic.
 * Lit aussi un lien porté par un autre (« redirect=%2Funsubscribe%3Ftoken%3D… »).
 */
const PRIVATE_PARAMS = /((?:[?&#]|%3F|%26|%23)(?:email|token|t|code|access_token|refresh_token|id_token)(?:=|%3D))(?:(?!%26|%23)[^&#\s])+/gi;
const ANY_EMAIL = /((?:=|%3D))(?:(?!%26|%3D|%3F)[^&#=?\s])*(?:@|%40|%2540)(?:(?!%26|%23)[^&#\s])*/gi;

export function maskPrivateUrl(url: string): string {
  return url.replace(PRIVATE_PARAMS, "$1masque").replace(ANY_EMAIL, "$1masque");
}

const URL_KEYS = ["search", "landing_search", "referrer", "url", "href"];

/** Même objet quand il n'y a rien à masquer. */
export function maskPrivateMetadata<T extends Record<string, any> | null | undefined>(metadata: T): T {
  if (!metadata) return metadata;
  let out: Record<string, any> = metadata;
  for (const key of URL_KEYS) {
    const value = metadata[key];
    if (typeof value !== "string") continue;
    const masked = maskPrivateUrl(value);
    if (masked !== value) out = { ...out, [key]: masked };
  }
  return out as T;
}
