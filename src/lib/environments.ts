/**
 * Lot RCH16 (16/12/2026) : un seul vocabulaire d'environnements.
 *
 * Les clés de l'annonce (sits.environments) et du profil propriétaire
 * (owner_profiles.environments) font foi : ville, campagne, montagne, lac,
 * mer, vignes, foret. Trois autres écritures existent en base et dans le
 * code : les libellés des préférences gardien (« Forêt », « Bord de mer »),
 * l'enum du logement (city_center, countryside, seaside…) et des clés
 * anglaises d'anciens filtres (city, lake, vineyard…). toEnvKey les ramène
 * toutes à la clé de l'annonce, sans migration.
 */

export const ENVIRONMENTS = [
  { key: "ville", label: "Ville" },
  { key: "campagne", label: "Campagne" },
  { key: "montagne", label: "Montagne" },
  { key: "lac", label: "Lac" },
  { key: "mer", label: "Bord de mer" },
  { key: "vignes", label: "Vignes" },
  { key: "foret", label: "Forêt" },
] as const;

export type EnvKey = (typeof ENVIRONMENTS)[number]["key"];

export const ENV_KEY_LIST: readonly EnvKey[] = ENVIRONMENTS.map((e) => e.key);

const LABEL_BY_KEY: Record<EnvKey, string> = Object.fromEntries(
  ENVIRONMENTS.map((e) => [e.key, e.label]),
) as Record<EnvKey, string>;

const fold = (value: string) =>
  value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ");

const ALIASES: Record<string, EnvKey> = {
  ville: "ville", city: "ville", "city center": "ville", "centre ville": "ville", urbain: "ville",
  campagne: "campagne", countryside: "campagne", rural: "campagne",
  montagne: "montagne", mountain: "montagne",
  lac: "lac", lake: "lac",
  mer: "mer", "bord de mer": "mer", sea: "mer", seaside: "mer", plage: "mer",
  vignes: "vignes", vigne: "vignes", vineyard: "vignes", vignoble: "vignes",
  foret: "foret", forest: "foret", bois: "foret",
};

/** Clé de l'annonce pour n'importe quelle écriture connue, sinon null (ex. « Périurbain »). */
export function toEnvKey(value: string | null | undefined): EnvKey | null {
  if (!value || typeof value !== "string") return null;
  return ALIASES[fold(value)] ?? null;
}

/** Clés uniques, dans l'ordre du référentiel, valeurs inconnues écartées. */
export function toEnvKeys(values: ReadonlyArray<string | null | undefined> | null | undefined): EnvKey[] {
  if (!Array.isArray(values)) return [];
  const found = new Set<EnvKey>();
  for (const v of values) {
    const k = toEnvKey(v);
    if (k) found.add(k);
  }
  return ENV_KEY_LIST.filter((k) => found.has(k));
}

/** Libellé affiché : celui du référentiel, sinon la valeur d'origine. */
export function envLabel(value: string): string {
  const k = toEnvKey(value);
  return k ? LABEL_BY_KEY[k] : value;
}

/**
 * Environnements d'une annonce pour la recherche et l'affinité : ceux de
 * l'annonce, sinon ceux du profil propriétaire, sinon celui du logement.
 */
export function sitEnvKeys(
  sitEnvs: ReadonlyArray<string> | null | undefined,
  ownerEnvs?: ReadonlyArray<string> | null,
  propertyEnv?: string | null,
): EnvKey[] {
  const fromSit = toEnvKeys(sitEnvs);
  if (fromSit.length > 0) return fromSit;
  const fromOwner = toEnvKeys(ownerEnvs);
  if (fromOwner.length > 0) return fromOwner;
  return toEnvKeys([propertyEnv]);
}

/**
 * Lot INF2 (20/12/2026) : le cadre dit en phrase, pour la tuile du profil
 * propriétaire (« Ville à Lyon » se lisait mal et répétait « Habite à Lyon »).
 */
export const ENV_PLACE_PHRASES: Record<EnvKey, string> = {
  ville: "en ville",
  campagne: "à la campagne",
  montagne: "à la montagne",
  lac: "au bord d'un lac",
  mer: "au bord de la mer",
  vignes: "dans les vignes",
  foret: "près de la forêt",
};

/** « En ville, près de la forêt » ; null sans environnement connu. */
export function envPlaceLine(values: ReadonlyArray<string | null | undefined> | null | undefined): string | null {
  const keys = toEnvKeys(values);
  if (keys.length === 0) return null;
  const line = keys.map((k) => ENV_PLACE_PHRASES[k]).join(", ");
  return line.charAt(0).toUpperCase() + line.slice(1);
}
