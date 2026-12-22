/**
 * Lot ENT-ADM1 (29/11/2026) : ce qu'est un besoin d'entraide, pour l'admin.
 *
 * Doctrine : un besoin qui parle d'animaux devient une garde quand quelqu'un
 * s'installe chez l'auteur (sit_mode at_home) ; l'animal confié chez l'aidant
 * (at_helper) ou des passages (visits) restent un coup de main. Module pur ;
 * le groupe et le geste d'un besoin vivent dans missionBoard.ts (lot ENT8).
 */
export type MissionKind = "home_sit" | "helper_offer" | "pet_at_helper" | "pet_visits" | "help";

export const MISSION_KIND_LABEL: Record<MissionKind, string> = {
  home_sit: "C'est une garde",
  helper_offer: "Propose son aide",
  pet_at_helper: "Animal chez l'aidant",
  pet_visits: "Passages chez l'auteur",
  help: "Coup de main",
};

/** Une personne qui cherche des gardes ou propose ses services, publiée comme un besoin. */
const OFFER_RX =
  /\bje\s+(re)?cherche\s+des?\s+(opportunit\w*|gardes?|missions?)\b|\bje\s+propose\s+(mes\s+services|de\s+garder|mon\s+aide)\b|\bdisponible\s+pour\s+(garder|des\s+gardes)\b/i;

export interface MissionLike {
  status?: string | null;
  category?: string | null;
  sit_mode?: string | null;
  title?: string | null;
  description?: string | null;
  date_needed?: string | null;
  end_date?: string | null;
  created_at?: string | null;
}

export function missionKind(m: MissionLike): MissionKind {
  const text = `${m.title ?? ""} ${m.description ?? ""}`;
  if (OFFER_RX.test(text)) return "helper_offer";
  if (m.category === "animals") {
    if (m.sit_mode === "at_home") return "home_sit";
    if (m.sit_mode === "at_helper") return "pet_at_helper";
    if (m.sit_mode === "visits") return "pet_visits";
  }
  return "help";
}
