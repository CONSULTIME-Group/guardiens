/**
 * Lieu d'une garde et périmètre France, source unique (lot A5, audit Alma du
 * 14/10/2026 ; décision de Jérémie du 14/10/2026 : l'outre-mer suit la règle du
 * site). Partagé par le moteur d'annonces (src/lib/sitSearchRules.ts le
 * réexporte) et par Alma (_shared/alma-truth.ts) : la Polynésie française et
 * les territoires hors départements vont sur la page internationale, pour le
 * site comme pour Alma. Module pur, sans import.
 *
 *  - France : pays du lieu résolu === "FR" strictement. Un pays absent n'est
 *    pas la France.
 *  - Hors de France : pays du lieu résolu connu et différent de "FR" (règle de
 *    /annonces/international, src/lib/intlSitSearch.ts).
 *  - Lieu de garde : commune de l'annonce quand elle en nomme une autre que
 *    le profil du propriétaire, sinon profil public du propriétaire, repli sur
 *    l'annonce si la ville du profil manque (lot RCH11). Voir resolveSitPlace.
 */

/** Codes pays servis comme France. */
export const FRANCE_COUNTRY_CODES: readonly string[] = ["FR"];

export interface SitPlaceInput {
  city?: string | null;
  country?: string | null;
  departement_code?: string | null;
  owner?: {
    city?: string | null;
    postal_code?: string | null;
    country?: string | null;
    departement_code?: string | null;
  } | null;
}

export interface SitPlace {
  /** Commune retenue, null si aucune source n'en fournit. */
  city: string | null;
  /** Pays ISO retenu, null si inconnu (jamais déduit FR). */
  country: string | null;
  /** Département (France seulement), null si non fiable. */
  dept: string | null;
  /** owner = profil public du propriétaire ; sit = repli annonce ; none. */
  source: "owner" | "sit" | "none";
}

export const cleanPlaceText = (v: unknown): string => {
  if (typeof v !== "string") return "";
  const t = v.trim();
  const l = t.toLowerCase();
  return t && l !== "null" && l !== "undefined" ? t : "";
};

export const normDept = (d: string | null | undefined): string | null => {
  const v = (d ?? "").trim().toUpperCase();
  if (!v) return null;
  return /^\d$/.test(v) ? `0${v}` : v;
};

const deptFromPostalStrict = (postal: string | null | undefined): string | null => {
  const p = cleanPlaceText(postal);
  if (!/^\d{5}$/.test(p)) return null;
  return p.startsWith("97") || p.startsWith("98") ? p.slice(0, 3) : p.slice(0, 2);
};

/** Pays servi comme France (code ISO, casse et espaces ignorés). */
export function isFranceCountry(code: string | null | undefined): boolean {
  return FRANCE_COUNTRY_CODES.includes((code ?? "").trim().toUpperCase());
}

/** Nom de commune réduit à ses lettres (accents, casse, chiffres, tirets et espaces retirés). */
export const communeKey = (v: unknown): string =>
  cleanPlaceText(v)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\bst\b/g, "saint")
    .replace(/\bste\b/g, "sainte")
    .replace(/[^a-z]/g, "");

/**
 * Lieu de garde (lot RCH11, décision de Jérémie du 30/11/2026 : « si
 * l'annonce dit Marlhes, c'est Marlhes » ; remplace la règle du 10/10/2026
 * « la ville du proprio c'est la base »).
 *  - L'annonce nomme une autre commune que le profil du propriétaire : la
 *    commune de l'annonce, avec le pays de l'annonce (sinon celui du profil) ;
 *    département non repris, car sits.departement_code est recopié du profil
 *    par trg_sits_departement_code et désignerait le département du domicile.
 *  - Même commune écrite autrement (« Vabres l'abbaye », « Brassac 82 ») ou
 *    annonce sans ville : le profil du propriétaire (ville, pays, département
 *    ou code postal du même profil), écrit proprement.
 *  - Profil sans ville : repli entier sur l'annonce.
 * Jamais de pays FR déduit d'un pays absent.
 */
export function resolveSitPlace(s: SitPlaceInput): SitPlace {
  const o = s.owner ?? null;
  const oCity = cleanPlaceText(o?.city);
  const oCountry = cleanPlaceText(o?.country).toUpperCase() || null;
  const sCity = cleanPlaceText(s.city);
  const sCountry = cleanPlaceText(s.country).toUpperCase() || null;
  if (sCity && oCity && communeKey(sCity) && communeKey(sCity) !== communeKey(oCity)) {
    return { city: sCity, country: sCountry || oCountry, dept: null, source: "sit" };
  }
  if (oCity) {
    const country = oCountry || sCountry;
    const dept = isFranceCountry(country) ? normDept(o?.departement_code) ?? deptFromPostalStrict(o?.postal_code) : null;
    return { city: oCity, country, dept, source: "owner" };
  }
  if (sCity || sCountry) {
    const dept = isFranceCountry(sCountry) ? normDept(s.departement_code) : null;
    return { city: sCity || null, country: sCountry, dept, source: "sit" };
  }
  return { city: null, country: null, dept: null, source: "none" };
}

/** France stricte sur le lieu résolu (pays du propriétaire, sinon de l'annonce). */
export const isFrancePlace = (s: SitPlaceInput): boolean => isFranceCountry(resolveSitPlace(s).country);

/** Hors de France : pays connu et différent de la France (page internationale). */
export const isAbroadPlace = (s: SitPlaceInput): boolean => {
  const c = resolveSitPlace(s).country;
  return !!c && !isFranceCountry(c);
};
