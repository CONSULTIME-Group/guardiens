/**
 * Lot TDB2d (26/12/2026, « le geste de la semaine, c'est important » de Jérémie) : le geste de la semaine
 * et les points se disent au même endroit. Quand le geste est déjà l'action de l'écran, on le dit sans
 * ajouter de seconde porte ; sinon la page du carnet porte le geste et son bouton.
 */
import type { KeysActionRow } from "@/lib/keysCarnet";
import { gradeDef, nextGrade, type MyGrade } from "@/lib/keysGrades";
import { questHref, type MemberQuest, type MyQuests } from "@/lib/keysQuests";
import { pointsOf } from "@/lib/homeV2";

export type HomeMode = "opening" | "applied" | "profile" | "discover" | "candidates" | "online" | "start" | "story";

/** Gestes que le premier bouton de l'écran accomplit déjà. */
const SAME_AS_SCREEN: Partial<Record<HomeMode, readonly string[]>> = {
  opening: ["postuler", "fetes_postuler", "hiver_postuler"],
  profile: ["profil_complet"],
  candidates: ["repondre_candidats"],
  online: ["inviter_gardiens"],
  start: ["publier_dates", "fetes_publier", "hiver_publier"],
};
/** Points habituels du geste, qui s'ajoutent à son bonus. */
const BASE_ACTION: Record<string, string> = {
  postuler: "candidature", fetes_postuler: "candidature", hiver_postuler: "candidature",
  repondre_candidats: "reponse_72h", inviter_gardiens: "invitations_3", repondre_besoin: "je_peux",
  profil_complet: "profil_60", identite: "identite_verifiee", laisser_avis: "avis_depose", guide_maison: "guide_maison",
  partager_balade: "balade_publiee", proposer_sortie: "sortie_publiee", demander_aide: "entraide_publiee",
  soiree_jeux: "sortie_publiee", balade_chiens: "sortie_publiee", atelier: "sortie_publiee", projet_participatif: "chantier_publie",
};
/** Gestes confirmés par quelqu'un d'autre : ce qui manque souvent pour la première clé. */
const CONFIRMED = ["partager_balade", "mener_coup_de_main"];

export interface WeekGesture { quest: MemberQuest; same: boolean; done: boolean; gain: number; href: string | null }

export function gestureGain(quest: Pick<MemberQuest, "code" | "points">, actions: readonly KeysActionRow[] | null, published: boolean, late = false): number {
  const base = late && quest.code === "repondre_candidats" ? "reponse_tardive" : /publier/.test(quest.code) ? (published ? "annonce_publiee" : "premiere_annonce") : BASE_ACTION[quest.code];
  return quest.points + (base ? pointsOf(actions, base) ?? 0 : 0);
}

/** Vrai quand les points y sont et qu'il ne manque qu'un geste confirmé. */
export const onlyConfirmedMissing = (g: MyGrade): boolean => {
  const n = nextGrade(g);
  return !!n && n.pointsLeft === 0 && g.level <= 1 && g.facts === 0;
};

export function pickWeekGesture(data: MyQuests | null, grade: MyGrade, mode: HomeMode, actions: readonly KeysActionRow[] | null, late = false): WeekGesture | null {
  const rows = [...(data?.quests ?? [])].sort((a, b) => a.rank - b.rank);
  if (!rows.length) return null;
  const make = (quest: MemberQuest, done = false): WeekGesture => ({
    quest, done, href: questHref(quest), same: !done && (SAME_AS_SCREEN[mode] ?? []).includes(quest.code), gain: gestureGain(quest, actions, grade.published, late),
  });
  const done = rows.find((q) => q.status === "done");
  if (done) return make(done, true);
  const open = rows.filter((q) => q.status === "open" && questHref(q));
  const same = open.find((q) => (SAME_AS_SCREEN[mode] ?? []).includes(q.code));
  if (same) return make(same);
  const missing = onlyConfirmedMissing(grade) ? open.find((q) => CONFIRMED.includes(q.code)) : undefined;
  const pick = missing ?? open[0];
  return pick ? make(pick) : null;
}

/** « un geste confirmé » : la règle parle de ce qui reste, la phrase aussi. */
const soft = (extra: string) => extra.replace(/^1 geste confirmé de plus$/, "un geste confirmé").replace(/^1 semaine active de plus$/, "une semaine active");
const pts = (n: number) => `${n.toLocaleString("fr-FR")} point${n > 1 ? "s" : ""}`;

/** Où l'on en est, et où ce geste mène. Une ou deux phrases, jamais une promesse que la règle ne tient pas. */
export function gestureProgress(g: MyGrade, gesture: WeekGesture | null): { now: number; after: number; text: string } {
  const next = nextGrade(g);
  if (!next) return { now: 100, after: 100, text: `${pts(g.points)}. Vous avez la clé de la ville.` };
  const pct = (v: number) => Math.max(0, Math.min(100, Math.round(((v - next.from) / Math.max(1, next.to - next.from)) * 100)));
  const name = gradeDef(next.level).name;
  const gain = gesture && !gesture.done ? gesture.gain : 0;
  const after = g.points + gain;
  const now = pct(g.points);
  if (g.points >= next.to) {
    const text = gesture && !gesture.done && CONFIRMED.includes(gesture.quest.code)
      ? `Vous avez les points. C'est le geste qui manque pour devenir ${name}.`
      : `Vous avez les points. Pour devenir ${name} : ${next.extra ? soft(next.extra) : "la clé arrive"}.`;
    return { now, after: 100, text };
  }
  if (!gain) return { now, after: now, text: `${pts(g.points)}. Encore ${pts(next.to - g.points)}${next.extra ? ` et ${soft(next.extra)}` : ""} pour devenir ${name}.` };
  if (after >= next.to) return { now, after: 100, text: next.extra ? `De ${g.points} à ${pts(after)}. Il restera ${soft(next.extra)} pour devenir ${name}.` : `De ${g.points} à ${pts(after)} : vous devenez ${name}.` };
  return { now, after: pct(after), text: `De ${g.points} à ${pts(after)}. ${name} est à ${next.to}.` };
}
