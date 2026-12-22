/**
 * Lot HOOK1 (22/12/2026) : emails de compte (confirmation d'inscription, mot de passe).
 *
 * Depuis le passage du site au rendu serveur (publié le 20/12/2026), aucun email de compte
 * n'arrivait plus dans la fonction auth-email-hook. Un projet TanStack Start reçoit ces appels
 * sur une adresse du site, /lovable/email/auth/webhook, qui répondait 404.
 * Ce relais transmet l'appel, corps et signature intacts, à la fonction existante : elle
 * vérifie la signature Lovable et rend les gabarits Guardiens. Aucun secret n'est lu ici.
 */
const HOOK_URL = "https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/auth-email-hook";

const ROUTES: Record<string, { url: string; headers: string[] }> = {
  "/lovable/email/auth/webhook": { url: HOOK_URL, headers: ["content-type", "x-lovable-signature", "x-lovable-timestamp"] },
  "/lovable/email/auth/preview": { url: `${HOOK_URL}/preview`, headers: ["content-type", "authorization"] },
};

const MAX_BODY_BYTES = 1 << 20;
const TIMEOUT_MS = 20_000;

const json = (status: number, error: string, extra?: Record<string, string>) =>
  new Response(JSON.stringify({ error }), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...extra },
  });

/** Réponse du relais, ou null quand l'adresse ne le concerne pas. */
export async function relayAuthEmail(request: Request, send: typeof fetch = fetch): Promise<Response | null> {
  const route = ROUTES[new URL(request.url).pathname.replace(/\/+$/, "")];
  if (!route) return null;
  if (request.method !== "POST") return json(405, "Method not allowed", { allow: "POST" });

  // Un appel sans signature (ou sans clé pour l'aperçu) s'arrête ici, la fonction n'est pas sollicitée.
  const credential = route.headers[route.headers.length - 1];
  if (!request.headers.get(credential)) return json(401, "Invalid signature");

  const body = await request.arrayBuffer();
  if (body.byteLength > MAX_BODY_BYTES) return json(413, "Body too large");

  const headers = new Headers();
  for (const name of route.headers) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  try {
    const res = await send(route.url, { method: "POST", headers, body, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) console.error("Relais des emails de compte : réponse", res.status);
    return new Response(await res.arrayBuffer(), {
      status: res.status,
      headers: { "content-type": res.headers.get("content-type") ?? "application/json", "cache-control": "no-store" },
    });
  } catch (error) {
    // 502 : l'appelant sait que l'email n'est pas pris en charge, il peut réessayer.
    console.error("Relais des emails de compte : fonction injoignable", error);
    return json(502, "Auth email function unreachable");
  }
}
