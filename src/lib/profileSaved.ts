import { trackEvent } from "@/lib/analytics";

/**
 * Lot PRF1 (30/12/2026) : aucun enregistrement du profil n'était compté, on ne
 * savait pas quelles rubriques les membres remplissent. Les noms des champs
 * suffisent, leur contenu ne part jamais.
 */
export function trackProfileSaved(role: "owner" | "sitter", section: string, changed: object): void {
  void trackEvent("profile_section_saved", {
    source: "profile",
    metadata: { role, section, fields: Object.keys(changed).sort() },
  });
}
