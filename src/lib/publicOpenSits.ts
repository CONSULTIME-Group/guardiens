/**
 * Lot RGPD2 (08/12/2026) : lecture publique des annonces ouvertes.
 *
 * Un visiteur lit les annonces dans la vue public_open_sits (migration 0211),
 * jamais dans la table sits : la vue rend une période à la place des dates
 * exactes. period_start est le dernier jour de la tranche du début (10, 20 ou
 * fin du mois), period_end y ajoute la durée réelle ; visitorPeriodFromDates
 * donne donc le même libellé (« Fin décembre 2026 · environ 2 semaines »).
 *
 * Règle : une date lue ici s'affiche par visitorPeriodFromDates, jamais en
 * date exacte. Les membres connectés gardent les dates exactes là où ils
 * lisent la table sits (recherche, fiche, tableau de bord).
 */
import { visitorPeriodFromDates } from "@/lib/sitPeriod";

export const PUBLIC_OPEN_SITS = "public_open_sits" as const;

/** Colonnes de date renommées : la forme des lignes reste celle de sits. */
export const PERIOD_AS_DATES = "start_date:period_start, end_date:period_end";

/** Colonnes de la liste des annonces (SearchSitter, préchargement HTML) lues par un visiteur. */
export const VISITOR_OPEN_SIT_COLUMNS =
  `id, user_id, property_id, title, slug, status, city, country, departement_code, ${PERIOD_AS_DATES}, created_at, published_at, unpublished_at, environments, is_urgent, cover_photo_url, accepting_applications, max_applications, property`;

/**
 * Annonce ouverte, même règle qu'applyOpenSitFilter : candidatures acceptées
 * et fin à venir, lue sur la vraie date de fin (has_ended, jour de Paris).
 */
export function applyOpenPublicSitFilter<Q extends { eq: any; not: any }>(q: Q): Q {
  return q.not("accepting_applications", "is", false).eq("has_ended", false) as Q;
}

/** Libellé d'une annonce lue dans la vue publique. */
export function publicSitPeriod(start: string | null | undefined, end: string | null | undefined): string | null {
  return visitorPeriodFromDates(start, end);
}
