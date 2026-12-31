import { sanitizeBioForPublic } from "./bio-text.js";

/**
 * Règle unique d'indexabilité d'une fiche gardien `/gardiens/:id`.
 *
 * Politique posée le 20/07/2026, confirmée le 12/08/2026 : rouvrir le canal
 * SEO des profils sans exposer les fiches vides. Une fiche est indexable si
 * elle a une bio substantielle (au moins 80 caractères de texte libre) ET au
 * moins un signal de confiance (identité vérifiée OU au moins une photo de
 * galerie).
 *
 * Motif de la confirmation : sur 972 profils, 832 ont une motivation vide et
 * la longueur moyenne du texte libre est de 49 caractères. Seules les fiches
 * substantielles méritent l'index.
 *
 * Source de vérité unique, utilisée des deux côtés :
 *  - src/pages/PublicSitterProfile.tsx (meta robots via PageMeta) ;
 *  - scripts/generate-sitemap.mjs (inclusion dans public/sitemap.xml).
 *
 * Les deux consommateurs mesurent le meme texte public, contacts masques.
 *
 * Aucun `Disallow` ne doit être posé sur `/gardiens` : il empêcherait Google
 * de voir le `noindex` des fiches non éligibles, donc bloquerait leur
 * désindexation.
 */

/**
 * Lot FIC1 (31/12/2026, accord de Jérémie) : aucune fiche gardien dans Google. Elle reste
 * lisible sans compte, par lien. Avant de la rouvrir, relire docs/decisions/2026-12.md.
 */
export const SITTER_PROFILES_IN_SEARCH = false;

/** Longueur minimale du texte libre (bio, à défaut motivation). */
export const MIN_SITTER_BIO_LENGTH = 80;

/**
 * @param {{ bio?: string | null, motivation?: string | null, identityVerified?: boolean | null, galleryCount?: number | null }} input
 * @returns {boolean}
 */
export function hasSubstantialSitterBio(input) {
  if (!input) return false;
  const text = sanitizeBioForPublic(input.bio) || sanitizeBioForPublic(input.motivation);
  return text.length >= MIN_SITTER_BIO_LENGTH;
}

/**
 * @param {{ identityVerified?: boolean | null, galleryCount?: number | null }} input
 * @returns {boolean}
 */
export function hasSitterTrustSignal(input) {
  if (!input) return false;
  return !!input.identityVerified || (input.galleryCount || 0) >= 1;
}

/**
 * Fiche substantielle : bio substantielle ET signal de confiance.
 * Les lectures publiques passent aussi le role, comme le filtre du sitemap.
 * @param {{ role?: string | null, bio?: string | null, motivation?: string | null, identityVerified?: boolean | null, galleryCount?: number | null }} input
 * @returns {boolean}
 */
export function isSitterProfileSubstantial(input) {
  if (input && "role" in input && input.role !== "sitter" && input.role !== "both") return false;
  return hasSubstantialSitterBio(input) && hasSitterTrustSignal(input);
}

/**
 * Règle lue par la fiche, le plan du site, les liens et la file de réindexation.
 * @param {{ role?: string | null, bio?: string | null, motivation?: string | null, identityVerified?: boolean | null, galleryCount?: number | null }} input
 * @returns {boolean}
 */
export function isSitterProfileIndexable(input) {
  return SITTER_PROFILES_IN_SEARCH && isSitterProfileSubstantial(input);
}
