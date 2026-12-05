/**
 * Lot INV1 (30/11/2026) : l'invitation à candidater vue par le gardien invité.
 *
 * Une invitation publique (sit_invitations.kind = 'invite') n'ouvre aucune
 * conversation. Le gardien invité lit un bandeau sur la fiche de la garde
 * (InvitationBanner) : « Postuler » reste le bouton plein de la page, et
 * « Indisponible à ces dates » envoie son mot au propriétaire par
 * respond_sit_invitation (migration 0192), qui l'écrit dans la conversation
 * de la garde et passe l'invitation à declined.
 *
 * Les propositions privées (kind = 'private', /propositions/:id) gardent leur
 * propre parcours (src/lib/sitProposal.ts).
 */
import { supabase } from "@/integrations/supabase/client";

export type SitInvitationStatus = "sent" | "viewed" | "applied" | "declined" | "closed";

export interface MySitInvitation {
  id: string;
  owner_id: string;
  message: string | null;
  status: SitInvitationStatus;
  created_at: string;
  viewed_at: string | null;
  responded_at: string | null;
}

/** Libellé du geste, affirmatif (règle éditoriale : jamais de tournure négative). */
export const DECLINE_LABEL = "Indisponible à ces dates";

/** Paramètre d'adresse du lien du mail : la fenêtre de réponse s'ouvre seule. */
export const DECLINE_PARAM = "invitation";
export const DECLINE_PARAM_VALUE = "decliner";

// Lot INV2 (05/12/2026) : l'appel reste lié au client. Détaché
// (« const rpc = supabase.rpc »), il levait « Cannot read properties of
// undefined (reading 'rest') » avant tout envoi : 8 ouvertures, 0 déclin,
// aucune requête partie, donc aucune trace.
const rpc = supabase.rpc.bind(supabase) as unknown as (
  fn: string,
  args: Record<string, unknown>,
) => Promise<{ data: unknown; error: { message: string } | null }>;

/** L'invitation publique du membre connecté sur cette garde, ou null. */
export async function fetchMySitInvitation(sitId: string, userId: string): Promise<MySitInvitation | null> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- table absente des types générés
  const { data, error } = await (supabase as any)
    .from("sit_invitations")
    .select("id, owner_id, message, status, created_at, viewed_at, responded_at")
    .eq("sit_id", sitId)
    .eq("sitter_id", userId)
    .eq("kind", "invite")
    .maybeSingle();
  if (error || !data) return null;
  return data as MySitInvitation;
}

/** Première lecture de la fiche par le gardien invité : l'invitation passe à « vue ». */
export async function markSitInvitationViewed(invitationId: string): Promise<string | null> {
  const viewedAt = new Date().toISOString();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- table absente des types générés
  const { error } = await (supabase as any)
    .from("sit_invitations")
    .update({ status: "viewed", viewed_at: viewedAt })
    .eq("id", invitationId)
    .eq("status", "sent");
  return error ? null : viewedAt;
}

export async function respondSitInvitation(
  invitationId: string,
  message: string,
): Promise<{ result: "declined"; conversation_id: string; sit_id: string }> {
  const { data, error } = await rpc("respond_sit_invitation", {
    p_invitation_id: invitationId,
    p_message: message.trim() || null,
  });
  if (error) throw error;
  return data as { result: "declined"; conversation_id: string; sit_id: string };
}

/** Le bandeau s'affiche tant que l'invitation est ouverte, ou juste déclinée. */
export function invitationBannerState(
  invitation: Pick<MySitInvitation, "status"> | null,
  opts: { sitStatus: string; hasApplied: boolean },
): "open" | "declined" | null {
  if (!invitation || opts.hasApplied || opts.sitStatus !== "published") return null;
  if (invitation.status === "sent" || invitation.status === "viewed") return "open";
  if (invitation.status === "declined") return "declined";
  return null;
}

/**
 * Message de l'invitation lu dans le bandeau : une seule ligne de texte, sans
 * la formule d'appel du modèle (« Bonjour Catherine, »), déjà dite par le titre.
 */
export function invitationQuote(message: string | null | undefined): string {
  const flat = (message ?? "").replace(/\s+/g, " ").trim();
  return flat.replace(/^(bonjour|bonsoir|hello|salut|coucou)\b[^,.!?]{0,40}[,.!]\s*/i, "").trim();
}

/** Mot proposé dans la fenêtre, modifiable. Même texte que le repli serveur. */
export function defaultDeclineMessage(ownerFirstName?: string | null): string {
  const name = (ownerFirstName ?? "").trim();
  return `Bonjour${name ? ` ${name}` : ""}, merci pour votre invitation. Ces dates tombent mal pour moi, au plaisir pour une prochaine garde.`;
}

/** Motif d'un échec, sans donnée personnelle (120 signes au plus). */
export function invitationFailureReason(error: unknown): string {
  const raw = String((error as { message?: string } | null)?.message ?? error ?? "unknown");
  return raw.replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, "<id>").replace(/\s+/g, " ").trim().slice(0, 120);
}

export function invitationErrorMessage(error: unknown): string {
  const msg = String((error as { message?: string } | null)?.message ?? error ?? "");
  if (msg.includes("invitation_closed")) return "Cette invitation est close : la garde a trouvé son gardien ou a été retirée.";
  if (msg.includes("invitation_not_found")) return "Cette invitation est introuvable.";
  return "L'envoi a échoué. Réessayez dans un instant.";
}

/** « aujourd'hui », « hier » ou « le 28 novembre », jour de Paris. */
export function respondedDayLabel(iso: string | null | undefined, now: Date = new Date()): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = (x: Date) =>
    new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(x);
  if (day(d) === day(now)) return "aujourd'hui";
  if (day(d) === day(new Date(now.getTime() - 86_400_000))) return "hier";
  return `le ${new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long" }).format(d)}`;
}
