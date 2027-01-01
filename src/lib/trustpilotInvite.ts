/**
 * Lot TRU3 (01/01/2027, maquette validée par Jérémie, « oui prio trustpilot ») :
 * une ligne « Votre avis sur Trustpilot » sur l'accueil des membres actifs, mise
 * en lumière une fois à la connexion, puis une seule fois 15 jours après un
 * « Plus tard ». Remplace la fenêtre qui demandait un avis Google (lots GR1).
 *
 * Actif : critère d'usage (annonce, candidature, réponse, message), jamais de
 * satisfaction. Trustpilot interdit de choisir les clients contents.
 *
 * Le suivi reste dans google_review_prompts (une ligne par membre, lue et écrite
 * par lui seul). Ce que l'ancienne fenêtre Google y a noté est antérieur à
 * TRUSTPILOT_SINCE et ne compte pas ici.
 */
import { supabase } from "@/integrations/supabase/client";

/** Depuis le 1er janvier, 14 h à Paris, ce qui est noté vaut pour Trustpilot (lots TRU2 et TRU3). */
export const TRUSTPILOT_SINCE = Date.parse("2027-01-01T13:00:00Z");
export const TRUSTPILOT_GAP_MS = 15 * 24 * 60 * 60 * 1000;
/** /dashboard?avis=1 : l'équipe voit la ligne et le message, rien n'est écrit. */
export const TRUSTPILOT_PREVIEW_PARAM = "avis";

export const TRUSTPILOT_ROW = { title: "Votre avis sur Trustpilot", sub: "Ce qui vous plaît, ce qui pourrait être mieux.", cta: "Donner" } as const;
export const TRUSTPILOT_MESSAGE = {
  hello: (firstName: string) => (firstName ? `Salut ${firstName},` : "Salut,"),
  title: "Guardiens est gratuit, et votre avis nous aide beaucoup",
  text: "Dites sur Trustpilot ce qui vous plaît et ce qui pourrait être mieux. Merci à vous, et bonnes gardes, bons échanges, belles rencontres.",
  cta: "Laisser un avis",
  later: "Plus tard",
} as const;

export interface PromptRow { action: string | null; shown_at: string | null; acted_at: string | null }
export interface InviteState { row: boolean; message: "first" | "reminder" | null }
export const INVITE_OFF: InviteState = { row: false, message: null };

const at = (v: string | null | undefined) => (v ? Date.parse(v) : NaN);

/** Ce que voit un membre actif, d'après sa ligne de suivi et la fin de son enquête. */
export function inviteState(row: PromptRow | null, surveyDoneAt: string | null, now: number = Date.now()): InviteState {
  const acted = at(row?.acted_at);
  const shown = at(row?.shown_at);
  if (row?.action === "review" && acted >= TRUSTPILOT_SINCE) return INVITE_OFF;
  if (!(shown >= TRUSTPILOT_SINCE)) {
    return now - at(surveyDoneAt) < TRUSTPILOT_GAP_MS ? INVITE_OFF : { row: true, message: "first" };
  }
  // Au rappel, seul shown_at avance : il dépasse acted_at, donc pas de troisième fois.
  if (row?.action === "later" && acted >= shown && now - acted >= TRUSTPILOT_GAP_MS) return { row: true, message: "reminder" };
  return { row: now - shown < TRUSTPILOT_GAP_MS, message: null };
}

/**
 * A publié une annonce ou un coup de main, postulé, répondu ou écrit à un membre.
 * Une seule requête, une ligne au plus par table (budget de lectures de l'accueil, lots P1b et P3).
 */
export async function isActiveMember(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, applications!applications_sitter_id_fkey(id), sits!sits_user_id_fkey(id), small_missions!small_missions_user_id_fkey(id), small_mission_responses!small_mission_responses_responder_id_fkey(id), messages!messages_sender_id_fkey(id)")
    .eq("id", userId)
    .neq("sits.status", "draft")
    .limit(1, { referencedTable: "applications" })
    .limit(1, { referencedTable: "sits" })
    .limit(1, { referencedTable: "small_missions" })
    .limit(1, { referencedTable: "small_mission_responses" })
    .limit(1, { referencedTable: "messages" })
    .maybeSingle();
  if (error) throw error;
  return [data?.applications, data?.sits, data?.small_missions, data?.small_mission_responses, data?.messages].some((l) => !!l?.length);
}

export interface Invite extends InviteState { shownAt: string | null }

/** Lectures en cascade : la plupart des membres s'arrêtent à la première. */
export async function readInvite(userId: string): Promise<Invite> {
  const off: Invite = { ...INVITE_OFF, shownAt: null };
  if (!(await isActiveMember(userId))) return off;
  const prompt = await supabase.from("google_review_prompts").select("action, shown_at, acted_at").eq("user_id", userId).maybeSingle();
  if (prompt.error) throw prompt.error;
  const shownAt = prompt.data?.shown_at ?? null;
  const state = inviteState(prompt.data, null);
  if (state.message !== "first") return { ...state, shownAt };
  const runs = await supabase.from("member_survey_runs").select("completed_at").eq("user_id", userId).not("completed_at", "is", null).order("completed_at", { ascending: false }).limit(1);
  if (runs.error) throw runs.error;
  return { ...inviteState(prompt.data, runs.data?.[0]?.completed_at ?? null), shownAt };
}

/** Réserve l'affichage avant d'ouvrir : un autre appareil ne peut pas l'ouvrir aussi. */
export async function claimInvite(userId: string, shownAt: string | null): Promise<boolean> {
  const now = new Date().toISOString();
  if (!shownAt) {
    const { error } = await supabase.from("google_review_prompts").insert({ user_id: userId, shown_at: now });
    return !error;
  }
  const { data, error } = await supabase.from("google_review_prompts").update({ shown_at: now }).eq("user_id", userId).eq("shown_at", shownAt).select("user_id");
  return !error && data?.length === 1;
}

/** Second « Plus tard » : acted_at reste celui du premier, ce qui clôt les rappels. */
export async function saveInviteAnswer(userId: string, action: "review" | "later", reminder: boolean): Promise<void> {
  const patch = action === "later" && reminder ? { action } : { action, acted_at: new Date().toISOString() };
  // Le lien de la ligne peut être ouvert avant le message : la ligne de suivi est alors créée.
  const { error } = await supabase.from("google_review_prompts").upsert({ user_id: userId, ...patch }, { onConflict: "user_id" });
  if (error) console.warn("[trustpilot] réponse non enregistrée", error.message);
}
