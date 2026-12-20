/**
 * Lot SLUG1 (20/12/2026) : une annonce dont le titre change reçoit une nouvelle adresse,
 * mais ses 6 derniers signes restent ceux du début de son identifiant (159 annonces sur 159
 * au 20/12/2026). Une ancienne adresse connue de Google retrouve ainsi l'annonce et
 * redirige en 301 vers l'adresse actuelle, au lieu d'une page introuvable.
 */
const SUFFIX_RE = /-([0-9a-f]{6})$/i;

/** Les 6 signes de fin d'une adresse d'annonce, en minuscules, ou null. */
export function sitSlugSuffix(param: string): string | null {
  const m = SUFFIX_RE.exec(param.trim());
  return m ? m[1].toLowerCase() : null;
}

/** Bornes d'identifiant pour un début de 6 signes (premier groupe de 8 de l'UUID). */
export function sitIdRange(prefix: string): [string, string] {
  return [`${prefix}00-0000-0000-0000-000000000000`, `${prefix}ff-ffff-ffff-ffff-ffffffffffff`];
}

/** Nouvelle adresse quand une seule annonce porte ce début d'identifiant et que son adresse a changé. */
export function movedSlug(param: string, rows: { slug: string | null }[] | null | undefined): string | null {
  if (!rows || rows.length !== 1) return null;
  const slug = rows[0].slug?.trim();
  if (!slug || slug === param) return null;
  return sitSlugSuffix(slug) === sitSlugSuffix(param) ? slug : null;
}
