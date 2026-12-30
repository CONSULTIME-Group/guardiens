/**
 * Lot CLE15 (26/12/2026, maquette validée par Jérémie à 17 h 05) : la clé de Visage connu se complète
 * sous les yeux du membre. La clé est là dès l'inscription, le ruban vient avec le profil et l'identité
 * vérifiée, le nom avec le premier geste confirmé. La règle du grade (50 points et un geste confirmé,
 * décision du 13/12) reste celle de GRADE_LADDER : ce module montre le chemin, il ne donne aucun grade.
 */
import { identityCtaHref } from "@/lib/identityCta";
import { deName } from "@/lib/dashboardStory";
import type { MyGrade } from "@/lib/keysGrades";

/** Même seuil que la quête « Complétez votre profil » (keys_quest_profile_done). */
export const RIBBON_COMPLETION = 60;
export interface RibbonProfile { profile_completion?: number | null; identity_verified?: boolean | null; identity_verification_status?: string | null }
/** Garde finie dont le membre doit encore donner son avis ; leads = l'écran le demande déjà en tête. */
export interface HomeReview { name: string | null; sitId: string; leads: boolean }

export interface FirstKey {
  ribbon: boolean;
  /** Image : 1 clé seule, 2 avec le ruban. */
  image: 1 | 2;
  /** Étape en cours : le ruban ou le nom. */
  current: "ribbon" | "name";
  text: string;
  link: { to: string; label: string } | null;
}

/** Null dès qu'un geste est confirmé ou que le grade est atteint : le bloc habituel reprend. */
export function firstKey(grade: MyGrade, profile: RibbonProfile | null | undefined, space: "owner" | "sitter", review: HomeReview | null): FirstKey | null {
  if ((grade.level || 1) > 1 || (grade.facts ?? 0) > 0 || !profile) return null;
  const complete = (profile.profile_completion ?? 0) >= RIBBON_COMPLETION;
  const verified = !!profile.identity_verified;
  const ribbon = complete && verified;
  const image = ribbon ? 2 : 1;
  if (review) {
    const text = review.name
      ? `Votre avis et celui ${deName(review.name)} inscrivent votre nom sur la clé.`
      : "Votre avis et le sien inscrivent votre nom sur la clé.";
    return { ribbon, image, current: "name", text, link: review.leads ? null : { to: `/review/${review.sitId}`, label: "Laisser mon avis" } };
  }
  if (ribbon) return { ribbon, image, current: "name", link: null, text: space === "owner" ? "Le ruban est à vous. L'avis de votre premier gardien inscrira votre nom." : "Le ruban est à vous. L'avis de votre premier hôte inscrira votre nom." };
  if (!complete) return { ribbon, image, current: "ribbon", text: verified ? "Votre profil complété ajoute le ruban." : "Votre profil complété et votre identité vérifiée ajoutent le ruban.", link: { to: "/profile", label: "Compléter mon profil" } };
  if (profile.identity_verification_status === "pending") return { ribbon, image, current: "ribbon", text: "Votre identité est en cours de vérification. Le ruban arrive avec elle.", link: null };
  return { ribbon, image, current: "ribbon", text: "Votre identité vérifiée ajoute le ruban.", link: { to: identityCtaHref("first_key"), label: "Vérifier mon identité" } };
}

/** Balade ou coup de main au programme : c'est ce geste qui inscrit le nom, et la phrase le dit. */
export function withConfirmedGesture(k: FirstKey, code: string): FirstKey {
  if (!k.ribbon) return k;
  if (code === "partager_balade") return { ...k, text: "Le ruban est à vous. Votre balade, une fois publiée, inscrira votre nom." };
  if (code === "mener_coup_de_main") return { ...k, text: "Le ruban est à vous. Ce coup de main, une fois réalisé, inscrira votre nom." };
  return k;
}

export function reviewTitle(review: HomeReview, space: "owner" | "sitter"): string {
  if (!review.name) return "Racontez votre garde";
  return space === "owner" ? `Racontez la garde avec ${review.name}` : `Racontez votre garde chez ${review.name}`;
}

const SEEN = "guardiens_key2_seen";
/** La clé complète se fête le jour où le membre la découvre, une fois par appareil. */
export function celebrateKey(level: number, userId: string, today: string): boolean {
  if (level !== 2) return false;
  try {
    const key = `${SEEN}:${userId}`;
    const seen = localStorage.getItem(key);
    if (!seen) localStorage.setItem(key, today);
    return !seen || seen === today;
  } catch {
    return false;
  }
}
