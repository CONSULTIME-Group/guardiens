/**
 * Lot ENV1 (29/12/2026) : « Qu'est-ce qui vous ferait envie ? », la lettre du
 * troisième jour. Module sans dépendance, partagé entre les fonctions serveur,
 * le site et les tests.
 */
export const ENVIES = ["coup", "sortie", "projet", "garde"] as const;
export type Envie = (typeof ENVIES)[number];

export const ENVIES_TEMPLATE = "owner-envies-j3";
export const ENVIES_WORD_MAX = 300;

export const isEnvie = (v: unknown): v is Envie => typeof v === "string" && (ENVIES as readonly string[]).includes(v);

/** Choix connus, dans l'ordre d'affichage, sans doublon. */
export const cleanEnvies = (v: unknown): Envie[] => (Array.isArray(v) ? ENVIES.filter((e) => v.includes(e)) : []);

export const ENVIE_TITLE: Record<Envie, string> = {
  coup: "Un coup de main",
  sortie: "Une sortie",
  projet: "Un projet",
  garde: "Une garde",
};
export const ENVIE_LINE: Record<Envie, string> = {
  coup: "Jardin, courses, trajet : en donner ou en recevoir",
  sortie: "Balade, cartes, jeux de société",
  projet: "Chantier participatif, association",
  garde: "Confier ma maison, ou garder ailleurs",
};

/** Adresse de la page de réponse. Sans choix : la page s'ouvre sans rien cocher. */
export function enviesUrl(token: string | null | undefined, envie?: Envie): string {
  const q = [token ? `t=${encodeURIComponent(token)}` : "", envie ? `e=${envie}` : ""].filter(Boolean).join("&");
  return `https://guardiens.fr/envies${q ? `?${q}` : ""}`;
}

/** Vrai si le membre a répondu sans choisir la garde : le J+7 « gardiens à proximité » se tait. */
export const answeredWithoutGuard = (envies: unknown): boolean => {
  const known = cleanEnvies(envies);
  return known.length > 0 && !known.includes("garde");
};

// deno-lint-ignore no-explicit-any
type Client = any;

/** Lecture de la réponse. Lève une erreur si la lecture échoue : l'étape repart au passage suivant. */
export async function loadAnsweredWithoutGuard(client: Client, userId: string): Promise<boolean> {
  const { data, error } = await client.from("member_envies").select("envies").eq("user_id", userId).maybeSingle();
  // Table absente : la fonction est en ligne avant la migration, l'étape part comme avant.
  if (error && (error.code === "42P01" || error.code === "PGRST205")) return false;
  if (error) throw new Error(`member_envies lookup failed: ${error.message}`);
  return answeredWithoutGuard(data?.envies);
}
