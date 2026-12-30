/**
 * Lot PRF1 (30/12/2026) : /profile ouvre le formulaire du rôle actif. Un lien
 * d'email vers une rubrique du gardien ouvrait donc, en mode « Je fais garder »,
 * la première rubrique du propriétaire. Ces adresses n'existent que côté gardien.
 */
const SITTER_SECTIONS: ReadonlySet<string> = new Set([
  "profil", "sitter", "experience", "experiences", "mobilite", "mobility", "galerie",
]);
const SITTER_FOCUS: ReadonlySet<string> = new Set(["availability", "trips", "presence"]);

export function asksForSitterSpace(params: URLSearchParams): boolean {
  return SITTER_SECTIONS.has(params.get("section") ?? "") || SITTER_FOCUS.has(params.get("focus") ?? "");
}
