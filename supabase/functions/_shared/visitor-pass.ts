/**
 * Lot DATA1 : laissez-passer des listes de membres, pour une fonction qui lit avec la clé publique
 * (mêmes règles qu'un visiteur) : plan du site, image de partage d'un profil.
 */
export async function visitorPassHeaders(url: string, serviceKey: string | undefined, send: typeof fetch = fetch): Promise<Record<string, string>> {
  if (!url || !serviceKey) return {};
  try {
    const res = await send(`${url}/rest/v1/visitor_gate?select=pass`, {
      headers: { apikey: serviceKey, ...(serviceKey.startsWith("sb_") ? {} : { Authorization: `Bearer ${serviceKey}` }) },
      signal: AbortSignal.timeout(8_000),
    });
    const rows = res.ok ? await res.json() : [];
    return rows?.[0]?.pass ? { "x-guardiens-pass": rows[0].pass } : {};
  } catch {
    return {};
  }
}
