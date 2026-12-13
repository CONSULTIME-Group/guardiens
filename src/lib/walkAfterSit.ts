/**
 * Lot CLE11 (13/12/2026, maquette « La balade en fin de garde ») : après son
 * avis, le gardien d'une garde avec chien dit merci à une balade du guide ou
 * partage la sienne. Lecture par walk_sit_context, merci par
 * walk_thank_from_sit (le propriétaire est prévenu une fois).
 */
import { formatFirstName } from "@/lib/formatFirstName";

export interface WalkAfterSitItem {
  id: string;
  slug: string;
  guide_slug: string;
  name: string;
  city: string | null;
  duration_min: number | null;
  shape: string | null;
  water: boolean | null;
  shade: boolean | null;
  thanked: boolean;
  own: boolean;
}

export interface WalkSitContext {
  has_dog: boolean;
  dog_names: string[];
  owner_first_name: string | null;
  guide_slug: string | null;
  guide_city: string | null;
  walks: WalkAfterSitItem[];
}

/** « Où avez-vous promené Rio ? », « Où avez-vous promené Rio et Moka ? », « Où avez-vous promené le chien ? » */
export function walkAfterSitTitle(ctx: Pick<WalkSitContext, "dog_names">): string {
  const n = (ctx.dog_names ?? []).filter(Boolean).slice(0, 2);
  if (n.length === 0) return "Où avez-vous promené le chien ?";
  return `Où avez-vous promené ${n.join(" et ")} ?`;
}

/** Phrase sous le titre, selon qu'il existe des balades dans le guide. */
export function walkAfterSitIntro(ctx: Pick<WalkSitContext, "owner_first_name" | "guide_city" | "walks">): string {
  const owner = ctx.owner_first_name ? formatFirstName(ctx.owner_first_name) : null;
  const where = ctx.guide_city ? ` de ${ctx.guide_city}` : "";
  if (ctx.walks.length > 0) {
    return `Une balade du guide${where} vous a plu ? Dites merci : ${owner ?? "le propriétaire"} la retrouvera, et les prochains gardiens aussi.`;
  }
  return `La première balade du guide${where} peut venir de vous. ${owner ?? "Le propriétaire"} est prévenu quand elle est envoyée, puis quand elle est en ligne.`;
}

/** Repères d'une balade : « 1 h · boucle · eau ». */
export function walkAfterSitMeta(w: Pick<WalkAfterSitItem, "city" | "duration_min" | "shape" | "water" | "shade">): string {
  const parts: string[] = [];
  if (w.city) parts.push(w.city);
  if (w.duration_min) parts.push(w.duration_min >= 60 ? `${Math.floor(w.duration_min / 60)} h${w.duration_min % 60 ? ` ${w.duration_min % 60}` : ""}` : `${w.duration_min} min`);
  if (w.shape === "boucle") parts.push("boucle");
  if (w.shape === "aller_retour") parts.push("aller et retour");
  if (w.water) parts.push("eau");
  if (w.shade) parts.push("ombre");
  return parts.join(" · ");
}

export const WALK_THANK_ERRORS: Record<string, string> = {
  WALK_NOT_ACTIVE: "Le merci s'ouvre aux membres venus sur Guardiens ces 90 derniers jours.",
  WALK_THANKS_LIMIT: "Dix mercis par jour au plus : celui-ci pourra partir demain.",
  WALK_OWN_WALK: "C'est votre balade : elle compte déjà pour vous.",
};

export function walkThankError(message: string | null | undefined): string {
  const key = Object.keys(WALK_THANK_ERRORS).find((k) => (message ?? "").includes(k));
  return key ? WALK_THANK_ERRORS[key] : "Le merci attend encore : réessayez dans un instant.";
}
