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

export const LEGAL_VERSIONS: readonly LegalVersion[] = [
  { document: "cgu", version: "8", publishedOn: "2026-10-14", effectiveOn: "2026-10-14", requiresReaccept: false },
  { document: "cgs", version: "2", publishedOn: "2026-10-14", effectiveOn: "2026-10-14", requiresReaccept: false },
  { document: "privacy", version: "5", publishedOn: "2026-10-14", effectiveOn: "2026-10-14", requiresReaccept: false },
  { document: "cgu", version: "9", publishedOn: "2026-10-16", effectiveOn: "2026-11-16", requiresReaccept: true },
  { document: "cgs", version: "3", publishedOn: "2026-10-16", effectiveOn: "2026-11-16", requiresReaccept: true },
  // Information alignée sur les CGU v9 (identité, mineurs, contrôle automatisé), effet immédiat.
  { document: "privacy", version: "6", publishedOn: "2026-10-16", effectiveOn: "2026-10-16", requiresReaccept: false },
  // Lot CGU10 (14/11/2026) : article 7 bis Sorties, préavis de 30 jours (article 15.2).
  { document: "cgu", version: "10", publishedOn: "2026-11-14", effectiveOn: "2026-12-14", requiresReaccept: true },
  // Lot RGPD1 (08/12/2026) : article 3 bis « Ce qui est visible publiquement »,
  // information et protection renforcée (dates exactes réservées aux membres), effet immédiat.
  { document: "privacy", version: "7", publishedOn: "2026-12-08", effectiveOn: "2026-12-08", requiresReaccept: false },
  // Lot IDN1 (23/12/2026) : nom de la pièce comparé à celui du compte, plus aucun refus automatique, effet immédiat.
  { document: "privacy", version: "8", publishedOn: "2026-12-23", effectiveOn: "2026-12-23", requiresReaccept: false },
  // Lot RGPD4 (24/12/2026) : preuve d'une demande de suppression gardée un an, effet immédiat.
  { document: "privacy", version: "9", publishedOn: "2026-12-24", effectiveOn: "2026-12-24", requiresReaccept: false },
  // CGU11 et RGPD6 (29/12/2026) : article 12 bis Mise en avant des contenus, mesure interne et Matomo.
  // Effet immédiat, à titre exceptionnel (décision de Jérémie du 29/12/2026, 11 h 28) : sans préavis, la version 11
  // engage un membre déjà inscrit par son accord exprès (case de LegalReacceptGate). Même date en base : cgu11-effet-immediat.sql.
  { document: "cgu", version: "11", publishedOn: "2026-12-29", effectiveOn: "2026-12-29", requiresReaccept: true },
  { document: "privacy", version: "10", publishedOn: "2026-12-29", effectiveOn: "2026-12-29", requiresReaccept: false },
  // Lot CONF11 (30/12/2026) : réponses à la lettre « Qu'est-ce qui vous ferait envie ? », article 3.11, effet immédiat.
  { document: "privacy", version: "11", publishedOn: "2026-12-30", effectiveOn: "2026-12-30", requiresReaccept: false },
  // Lot CONF12 (31/12/2026) : réponses de l'accueil (articles 3.12 et 3 bis) et parrainage (3.13), effet immédiat.
  { document: "privacy", version: "12", publishedOn: "2026-12-31", effectiveOn: "2026-12-31", requiresReaccept: false },
  // Lot CONF13 (01/01/2027) : photos du foyer et photos de gardien sur la page publique (article 3 bis), effet immédiat.
  { document: "privacy", version: "13", publishedOn: "2027-01-01", effectiveOn: "2027-01-01", requiresReaccept: false },
  // Lot ASSO-5b (02/01/2027) : aider une association, réponses et emails sur accord (article 3.14), effet immédiat.
  { document: "privacy", version: "14", publishedOn: "2027-01-02", effectiveOn: "2027-01-02", requiresReaccept: false },
];

/** Jour courant à Paris, AAAA-MM-JJ. */
export function parisToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Version en vigueur d'un document à une date donnée. */
export function versionInForce(document: LegalDocument, today: string = parisToday()): LegalVersion {
  const candidates = LEGAL_VERSIONS.filter((v) => v.document === document && v.effectiveOn <= today);
  return candidates.sort((a, b) => b.effectiveOn.localeCompare(a.effectiveOn))[0];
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
