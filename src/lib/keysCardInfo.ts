/**
 * Lot INF1 (20/12/2026) : textes de la bulle d'une carte du profil public.
 * La condition vient du catalogue keys_cards (condition_text, lecture ouverte
 * aux visiteurs), jamais réécrite à la main.
 */
import { formatFirstName } from "@/lib/formatFirstName";

export interface PublicCard {
  code: string;
  titre: string;
  /** keys_cards.condition_text ; null tant que le catalogue n'est pas lu. */
  condition?: string | null;
}

/** La condition en phrase : majuscule au début, point à la fin. */
export function cardConditionSentence(condition: string | null | undefined): string | null {
  const c = (condition ?? "").trim();
  if (!c) return null;
  const capped = c.charAt(0).toUpperCase() + c.slice(1);
  return /[.!?]$/.test(capped) ? capped : `${capped}.`;
}

/** Ce que dit la bulle d'une carte, pour un visiteur du profil. */
export function cardInfoText(card: PublicCard, firstName?: string | null): { title: string; condition: string | null; line: string } {
  const name = formatFirstName(firstName ?? "").trim() || "Ce membre";
  return {
    title: card.titre,
    condition: cardConditionSentence(card.condition),
    line: `Les cartes racontent ce que ${name} a déjà fait sur Guardiens. ${name} a choisi de montrer celle-ci.`,
  };
}

/** Libellé lu par un lecteur d'écran sur une carte du profil. */
export function cardTriggerLabel(card: PublicCard): string {
  return `Carte « ${card.titre} », voir comment elle se gagne`;
}

/** Fusionne les cartes d'un profil et le catalogue (code vers condition). */
export function withCardConditions(cards: Array<{ code: string; titre: string }>, catalog: Record<string, string> | null | undefined): PublicCard[] {
  return cards.map((c) => ({ ...c, condition: catalog?.[c.code] ?? null }));
}
