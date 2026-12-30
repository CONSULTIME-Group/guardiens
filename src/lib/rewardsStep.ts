/**
 * Lot CLE16 (27/12/2026, maquettes « PROPOSITION CLE16 » et « CLE16, suite » validées par Jérémie) :
 * le centre de récompenses montre où en est la clé du membre, puis un seul prochain pas.
 *
 * Relevé en base du 27/12/2026 : les gardes concentrent les gestes de la semaine faits (24 sur 42), l'identité
 * a été proposée 2 014 fois et faite une fois, la balade 223 fois sans suite. Le bouton mène donc à la garde,
 * qui suffit à obtenir la clé ; le reste passe en lien secondaire.
 */
import { identityCtaHref } from "@/lib/identityCta";
import { deName } from "@/lib/dashboardStory";
import { RIBBON_COMPLETION, reviewTitle, type HomeReview, type RibbonProfile } from "@/lib/firstKey";
import { pointsOf } from "@/lib/homeV2";
import type { KeysActionRow } from "@/lib/keysCarnet";
import { gradeDef, nextGrade, type MyGrade } from "@/lib/keysGrades";
import { questHref, questWhy, weekdayDayMonth, type MemberQuest, type MyQuests } from "@/lib/keysQuests";
import { gestureGain, onlyConfirmedMissing } from "@/lib/weekGesture";

export type Space = "owner" | "sitter";
export interface StepLink { to: string; label: string; key: string }
export interface RewardsStep {
  key: string;
  eyebrow: string;
  title: string;
  text: string;
  cta: StepLink;
  second: StepLink | null;
  /** Geste de la semaine repris par ce pas, pour la mesure. */
  quest: MemberQuest | null;
  /** « Geste de la semaine fait. Le prochain arrive lundi 4 janvier. » */
  weekDone: string | null;
}

const APPLY = ["postuler", "fetes_postuler", "hiver_postuler"];
const PUBLISH = ["publier_dates", "fetes_publier", "hiver_publier"];
/** Gestes de la semaine que la page reprend : ceux qui mènent à une garde, à un avis ou à un coup de main réalisé. */
export const STEP_QUESTS: Record<Space, readonly string[]> = {
  sitter: ["laisser_avis", "mener_coup_de_main", "repondre_invitation", ...APPLY],
  owner: ["laisser_avis", "mener_coup_de_main", "repondre_candidats", "inviter_gardiens", ...PUBLISH],
};

const plus = (label: string, gain: number | null | undefined) => (gain ? `${label}, +${gain} points` : label);

/** Ce que ce geste apporte à la clé en cours. */
function keyLine(grade: MyGrade, space: Space): string {
  const next = nextGrade(grade);
  if (!next) return "Chaque garde ajoute un timbre à votre carte de France et des animaux à votre ménagerie.";
  if ((grade.level || 1) > 1) return `Une garde notée compte pour ${gradeDef(next.level).name}, votre prochaine clé.`;
  return space === "owner"
    ? "La garde se fait, votre gardien laisse son avis, et votre nom s'écrit sur la clé."
    : "La garde se fait, votre hôte laisse son avis, et votre nom s'écrit sur la clé.";
}

export interface StepInput {
  grade: MyGrade;
  space: Space;
  quests: MyQuests | null;
  actions: readonly KeysActionRow[] | null;
  profile: RibbonProfile | null | undefined;
  review: HomeReview | null;
  /** Annonce en ligne du propriétaire, s'il en a une. */
  liveSitId: string | null;
  profileHref: string;
}

function secondLink(i: StepInput, main: string): StepLink | null {
  if ((i.grade.level || 1) > 1) return { to: i.profileHref, label: "Voir mon profil public", key: "profil_public" };
  // L'avis attendu se demande seul.
  if (main === "avis") return null;
  const p = i.profile;
  if (p && main !== "profil" && (p.profile_completion ?? 0) < RIBBON_COMPLETION) return { to: "/profile", label: plus("Compléter mon profil", pointsOf(i.actions, "profil_60")), key: "profil" };
  if (p && !p.identity_verified && p.identity_verification_status !== "pending") {
    return { to: identityCtaHref("rewards_center"), label: plus("Vérifier mon identité", pointsOf(i.actions, "identite_verifiee")), key: "identite" };
  }
  return { to: "/balades/partager", label: i.space === "owner" ? "Ou partager la balade de votre animal" : "Ou partager une balade", key: "balade" };
}

export function rewardsStep(i: StepInput): RewardsStep {
  const { grade, space, review, actions, profile } = i;
  const first = (grade.level || 1) === 1;
  const rows = [...(i.quests?.quests ?? [])].sort((a, b) => a.rank - b.rank);
  const done = rows.some((q) => q.status === "done");
  const next = weekdayDayMonth(i.quests?.next_week);
  const weekDone = done ? `Geste de la semaine fait.${next ? ` Le prochain arrive ${next}.` : ""}` : null;
  const open = rows.filter((q) => q.status === "open" && questHref(q));
  const week = (codes: readonly string[]) => open.find((q) => codes.includes(q.code)) ?? null;
  const make = (key: string, title: string, text: string, to: string, label: string, quest: MemberQuest | null, gain: number | null, eyebrow?: string): RewardsStep => ({
    key, title, text, quest, weekDone,
    eyebrow: plus(eyebrow ?? (quest ? "Votre geste de la semaine" : "Votre prochain pas"), quest ? gestureGain(quest, actions, grade.published) : gain),
    cta: { to, label, key }, second: secondLink(i, key),
  });

  if (review) {
    const pair = review.name ? `Votre avis et celui ${deName(review.name)}` : "Votre avis et le sien";
    const text = first ? `${pair} inscrivent votre nom sur la clé.` : `${pair} font compter cette garde.`;
    return make("avis", reviewTitle(review, space), text, `/review/${review.sitId}`, "Laisser mon avis", week(["laisser_avis"]), pointsOf(actions, "avis_depose"), "Votre garde est finie");
  }
  // Le seuil de profil ouvre la candidature : il passe avant pour un gardien.
  if (space === "sitter" && profile && (profile.profile_completion ?? 0) < RIBBON_COMPLETION) {
    return make("profil", "Complétez votre profil", "Votre profil complété ouvre les candidatures. Votre première garde peut alors commencer.", "/profile", "Compléter mon profil", week(["profil_complet"]), pointsOf(actions, "profil_60"));
  }
  const q = week(STEP_QUESTS[space]);
  if (q && !APPLY.includes(q.code) && !PUBLISH.includes(q.code)) {
    return make(q.code, q.title, questWhy(q), questHref(q)!, q.cta_label, q, null);
  }
  if (space === "sitter") {
    return make("garde", "Postulez à une garde", keyLine(grade, space), q ? questHref(q)! : "/search", q?.code === "postuler" ? "Voir la garde" : "Voir les gardes", q, null);
  }
  if (i.liveSitId) {
    return make("invitation", "Proposez votre garde à trois gardiens", keyLine(grade, space), `/sits/${i.liveSitId}`, "Voir mon annonce", null, pointsOf(actions, "invitations_3"));
  }
  return make("annonce", "Publiez vos dates", keyLine(grade, space), "/sits/create", "Publier mon annonce", q, pointsOf(actions, grade.published ? "annonce_publiee" : "premiere_annonce"));
}

/** Points d'une garde réalisée : avec eux, la première clé tient en une seule garde. */
const GARDE_POINTS = 30;

/** Titre du haut vert tant que la première clé se gagne. */
export function firstKeyTitle(grade: MyGrade, review: HomeReview | null, actions: readonly KeysActionRow[] | null): string {
  const missing = nextGrade(grade)?.pointsLeft ?? 0;
  const reach = missing <= (pointsOf(actions, "garde_realisee") ?? GARDE_POINTS);
  if (review && reach) return "Vos deux avis, et la clé est à votre nom";
  if (onlyConfirmedMissing(grade)) return "Plus qu'un geste et la clé est à votre nom";
  if ((grade.facts ?? 0) > 0) return `Encore ${missing} point${missing > 1 ? "s" : ""} et la clé est à votre nom`;
  return reach ? "Une garde notée et la clé est à votre nom" : "Votre première clé vous attend";
}

/** Quatre cartes d'abord : trois gagnées au plus, puis les plus proches pour ce rôle. */
const NEAR: Record<Space, readonly string[]> = {
  sitter: ["gamelle_a_son_nom", "cle_confiee", "chien_garde", "laisse_et_chemin", "chat_garde", "trois_clochers", "maison_retrouvee"],
  owner: ["retour_maison", "lettre_de_reponse", "guide_de_la_maison", "laisse_et_chemin", "boite_a_outils"],
};
export function nearCards<T extends { code: string; earned: boolean; shown: boolean }>(cards: readonly T[], space: Space): T[] {
  const rank = (c: T) => { const n = NEAR[space].indexOf(c.code); return n < 0 ? 99 : n; };
  const earned = cards.filter((c) => c.earned).sort((a, b) => Number(b.shown) - Number(a.shown));
  const left = cards.filter((c) => !c.earned).sort((a, b) => rank(a) - rank(b));
  const kept = earned.slice(0, left.length ? 3 : 4);
  return [...kept, ...left.slice(0, 4 - kept.length)];
}
