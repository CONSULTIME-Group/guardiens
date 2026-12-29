/**
 * Règle unique d'indexabilité d'une page département (lot SEO1, 19/10/2026).
 *
 * Partagée par :
 *  - supabase/functions/_shared/sitemap-data.js (sitemap du build et sitemap en direct)
 *  - src/pages/DepartmentPage.tsx (meta robots)
 *
 * Une page département entre dans l'index dès sa première ville publiée, ou
 * quand elle figure dans OPENED_DEPARTMENT_SLUGS (lot DEP2).
 * Sinon, elle reste consultable et suivie en liens (noindex, follow).
 * « Ville publiée » suit la liste affichée sur la page : seo_city_pages
 * publiée, même département, slug hors pages de test (test-*).
 */

/**
 * Lot DEP2 (29/12/2026) : départements sans ville publiée ouverts à Google,
 * parce qu'ils comptent au moins cinq membres (relevé en base du 29/12/2026) et
 * que leur page montre désormais ces membres (lot DEP1). Liste écrite, pour
 * qu'une page ne sorte pas de l'index au départ d'un seul membre. À relire
 * chaque trimestre.
 */
export const OPENED_DEPARTMENT_SLUGS = Object.freeze([
  "ain", "allier", "alpes-de-haute-provence", "ardeche", "ariege", "aveyron",
  "charente", "creuse", "dordogne", "eure-et-loir", "gers", "guadeloupe",
  "haute-marne", "jura", "landes", "lot", "lot-et-garonne", "nievre",
  "saone-et-loire", "tarn-et-garonne", "vendee", "yonne",
]);

/** @param {string | null | undefined} slug */
export function isOpenedDepartment(slug) {
  return typeof slug === "string" && OPENED_DEPARTMENT_SLUGS.includes(slug);
}

/** Une ligne seo_city_pages compte comme ville publiée de son département. */
export function isPublishedCityRow(row) {
  if (!row || row.published === false) return false;
  const slug = typeof row.slug === "string" ? row.slug : "";
  return slug.length > 0 && !slug.startsWith("test-");
}

/**
 * Ensemble des noms de département qui portent au moins une ville publiée.
 * @param {Array<{ department?: string | null, slug?: string | null, published?: boolean | null }>} cityRows
 * @returns {Set<string>}
 */
export function departmentsWithPublishedCity(cityRows) {
  const out = new Set();
  for (const row of cityRows || []) {
    if (isPublishedCityRow(row) && typeof row.department === "string" && row.department.length > 0) {
      out.add(row.department);
    }
  }
  return out;
}

/**
 * @param {{ slug?: string | null, noindex?: boolean | null } | null | undefined} page
 * @param {number} publishedCityCount
 * @returns {boolean}
 */
export function isDepartmentIndexable(page, publishedCityCount) {
  if (!page || page.noindex === true) return false;
  return Number(publishedCityCount) > 0 || isOpenedDepartment(page.slug);
}
