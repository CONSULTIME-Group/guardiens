/**
 * Lot J2b (14/10/2026) : versions des textes légaux et calendrier.
 *
 * Source unique côté site, alignée sur la table legal_document_versions
 * (supabase/prepared-migrations/20261014150000_j2b_versions_legales.sql,
 * verrou src/__tests__/j2b/). Une version qui touche aux droits des membres
 * est publiée 30 jours avant son entrée en vigueur (CGU v8, article 15) et
 * l'email de préavis part le jour de la publication.
 */
export type LegalDocument = "cgu" | "cgs" | "privacy";

export interface LegalVersion {
  document: LegalDocument;
  version: string;
  /** Jour de mise en ligne du texte (AAAA-MM-JJ, heure de Paris). */
  publishedOn: string;
  /** Jour d'entrée en vigueur (AAAA-MM-JJ, heure de Paris). */
  effectiveOn: string;
  /** Vrai si la version exige une acceptation expresse à la connexion. */
  requiresReaccept: boolean;
}

/** Écriture courte : ce calendrier part au démarrage du site. Sans date d'effet, effet immédiat ; sans précision, pas de réacceptation. */
const v = (document: LegalDocument, version: string, publishedOn: string, effectiveOn = publishedOn, requiresReaccept = false): LegalVersion =>
  ({ document, version, publishedOn, effectiveOn, requiresReaccept });

export const LEGAL_VERSIONS: readonly LegalVersion[] = [
  v("cgu", "8", "2026-10-14"),
  v("cgs", "2", "2026-10-14"),
  v("privacy", "5", "2026-10-14"),
  v("cgu", "9", "2026-10-16", "2026-11-16", true),
  v("cgs", "3", "2026-10-16", "2026-11-16", true),
  // Information alignée sur les CGU v9 (identité, mineurs, contrôle automatisé), effet immédiat.
  v("privacy", "6", "2026-10-16"),
  // Lot CGU10 (14/11/2026) : article 7 bis Sorties, préavis de 30 jours (article 15.2).
  v("cgu", "10", "2026-11-14", "2026-12-14", true),
  // Lot RGPD1 (08/12/2026) : article 3 bis « Ce qui est visible publiquement »,
  // information et protection renforcée (dates exactes réservées aux membres), effet immédiat.
  v("privacy", "7", "2026-12-08"),
  // Lot IDN1 (23/12/2026) : nom de la pièce comparé à celui du compte, plus aucun refus automatique, effet immédiat.
  v("privacy", "8", "2026-12-23"),
  // Lot RGPD4 (24/12/2026) : preuve d'une demande de suppression gardée un an, effet immédiat.
  v("privacy", "9", "2026-12-24"),
  // CGU11 et RGPD6 (29/12/2026) : article 12 bis Mise en avant des contenus, mesure interne et Matomo.
  // Effet immédiat, à titre exceptionnel (décision de Jérémie du 29/12/2026, 11 h 28) : sans préavis, la version 11
  // engage un membre déjà inscrit par son accord exprès (case de LegalReacceptGate). Même date en base : cgu11-effet-immediat.sql.
  v("cgu", "11", "2026-12-29", "2026-12-29", true),
  v("privacy", "10", "2026-12-29"),
  // Lot CONF11 (30/12/2026) : réponses à la lettre « Qu'est-ce qui vous ferait envie ? », article 3.11, effet immédiat.
  v("privacy", "11", "2026-12-30"),
  // Lot CONF12 (31/12/2026) : réponses de l'accueil (articles 3.12 et 3 bis) et parrainage (3.13), effet immédiat.
  v("privacy", "12", "2026-12-31"),
  // Lot CONF13 (01/01/2027) : photos du foyer et photos de gardien sur la page publique (article 3 bis), effet immédiat.
  v("privacy", "13", "2027-01-01"),
  // Lot ASSO-5b (02/01/2027) : aider une association, réponses et emails sur accord (article 3.14), effet immédiat.
  v("privacy", "14", "2027-01-02"),
  // Lot CGU12 (30/12/2026) : groupes de sortie, CGU 7 ter et politique 3.15. Effet immédiat, sur accord exprès
  // (décision de Jérémie du 30/12/2026 après 15 h 35). La politique 15 reprend les textes 12 à 14, datés d'avance.
  v("cgu", "12", "2026-12-30", "2026-12-30", true),
  v("privacy", "15", "2026-12-30"),
  // Lot ALM16 (03/01/2027) : échanges avec Alma gardés 12 mois et effaçables par le membre (articles 3.10 et 5), effet immédiat.
  v("privacy", "16", "2027-01-03"),
];

/** Jour courant à Paris, AAAA-MM-JJ. */
export function parisToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Du plus grand numéro au plus petit : à une date donnée, le plus grand numéro en vigueur l'emporte. */
export const newestFirst = (a: LegalVersion, b: LegalVersion): number => Number(b.version) - Number(a.version);

/** Version en vigueur d'un document à une date donnée. */
export function versionInForce(document: LegalDocument, today: string = parisToday()): LegalVersion {
  const candidates = LEGAL_VERSIONS.filter((v) => v.document === document && v.effectiveOn <= today);
  return candidates.sort(newestFirst)[0];
}

/** Version publiée mais pas encore en vigueur, s'il y en a une. */
export function upcomingVersion(document: LegalDocument, today: string = parisToday()): LegalVersion | null {
  return LEGAL_VERSIONS.find((v) => v.document === document && v.publishedOn <= today && v.effectiveOn > today) ?? null;
}

/** Date lisible en français (16 novembre 2026). */
export function frenchDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d))).replace(/^1 /, "1er ");
}

/**
 * Lot J2b : plus proche date d'effet d'une version qui exige une acceptation
 * expresse, ou null. Avant ce jour, la porte de réacceptation reste inerte
 * (aucun fichier chargé, aucun appel réseau).
 */
export function firstReacceptEffectiveOn(): string | null {
  const dates = LEGAL_VERSIONS.filter((v) => v.requiresReaccept).map((v) => v.effectiveOn).sort();
  return dates[0] ?? null;
}

/** Vrai si une version à réaccepter est entrée en vigueur (calcul local). */
export function reacceptCheckDue(today: string = parisToday()): boolean {
  const first = firstReacceptEffectiveOn();
  return first !== null && first <= today;
}
