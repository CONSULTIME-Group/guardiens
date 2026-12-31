/**
 * Lot ALM5 (25/12/2026, maquette https://claude.ai/artifact/7LH4aAreztrc1QiUf91EBD) :
 * trois gestes faits dans la conversation avec Alma. Alma propose, le membre
 * touche, l'écriture part avec ses propres droits, par les mêmes chemins que
 * les écrans du site. Aucun texte ni envoi décidé par le modèle.
 */
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { saveOrWarn } from "@/lib/checkedWrite";
import { declineOpenApplications } from "@/lib/declineOpenApplications";
import { logger } from "@/lib/logger";
import { isDeletedByOwner, loadOpenCandidates, loadSitApplications, type SitApplicationsSnapshot } from "@/lib/removeSit";
import { UNKNOWN_FIRST_NAME, type PlatformCandidate } from "@/lib/platformCandidates";
import { sendTransactionalEmail } from "@/lib/sendTransactionalEmail";
import { alertZoneRpcArgs, type AlertZoneChoice, type AlertZoneData } from "@/lib/alertZoneOptions";
import { AVAILABILITY_GESTURE_REASON } from "@/lib/availabilityGesture";

/** Motifs posés par alma-chat (computeNextAction) qui affichent un geste au lieu d'un lien. */
export type AlmaGestureKind = "disponible" | "alertes" | "annonce" | "invitation";
const GESTURE_BY_REASON: Record<string, AlmaGestureKind> = {
  [AVAILABILITY_GESTURE_REASON]: "disponible",
  geste_alertes: "alertes",
  rien_de_proche: "alertes",
  retirer_annonce: "annonce",
  invitation_decliner: "invitation",
};
export const almaGestureKind = (reason: string | null | undefined): AlmaGestureKind | null => GESTURE_BY_REASON[reason ?? ""] ?? null;

export const sitIdOfPath = (path: string): string | null => path.match(/^\/sits\/([^/?#]+)/)?.[1] ?? null;

type GestureStep = "shown" | "later" | "done";
export function trackGesture(step: GestureStep, gesture: AlmaGestureKind, extra: Record<string, unknown> = {}): void {
  void trackEvent(`alma_gesture_${step}`, { source: "alma_conversation", metadata: { gesture, ...extra } });
}

/** « Emma », « Emma et Paul », « Emma, Paul et Lou ». */
export function joinNames(names: string[]): string {
  return names.length < 2 ? names[0] ?? "" : `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`;
}

/* ------------------------------ Alertes ------------------------------ */

export async function loadAlertZones(): Promise<AlertZoneData | null> {
  const { data, error } = await supabase.rpc("get_alert_zone_options");
  return error || !data || typeof data !== "object" ? null : (data as unknown as AlertZoneData);
}

export type SaveAlertOutcome = { ok: true; id: string } | { ok: false; full: boolean };

export async function saveAlertZone(userId: string, choice: AlertZoneChoice, data: AlertZoneData, source = "alma_conversation"): Promise<SaveAlertOutcome> {
  try {
    const { data: id, error } = await supabase.rpc("create_alert_preference", alertZoneRpcArgs(choice.kind, data) as never);
    if (error || !id) return { ok: false, full: /Maximum/i.test(error?.message ?? "") };
    await saveOrWarn(
      supabase.from("email_preferences").upsert({ user_id: userId, new_sit_digest: true }, { onConflict: "user_id" }),
      "recap-annonces",
      "Alerte créée. Le récapitulatif par email reste à activer dans vos paramètres.",
    );
    void trackEvent("sitter_alert_subscribed", { source, metadata: { type: choice.kind, open_count: choice.count } });
    return { ok: true, id: String(id) };
  } catch {
    return { ok: false, full: false };
  }
}

/** « Annuler » : retire l'alerte créée à l'instant, et elle seule. */
export async function undoAlertZone(userId: string, alertId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase.from("alert_preferences").delete().eq("id", alertId).eq("user_id", userId).select("id");
    return !error && !!data?.length;
  } catch {
    return false;
  }
}

/* ------------------------------ Annonce ------------------------------ */

export interface OwnSit { id: string; title: string | null; start_date: string | null; end_date: string | null }
export interface SitCandidates extends SitApplicationsSnapshot { names: string[]; people: PlatformCandidate[] }
export type OwnSitsState =
  | { kind: "choose"; sits: OwnSit[] }
  | { kind: "draft" | "removed" }
  /** Garde confirmée, terminée, lecture en échec : le lien vers la fiche reste. */
  | { kind: "link" };

/** Les annonces en ligne du membre, et l'état réel de celle dont on parlait. */
export async function loadOwnSits(userId: string, sitId: string, today: string): Promise<OwnSitsState> {
  const { data, error } = await supabase
    .from("sits")
    .select("id, title, status, start_date, end_date, cancellation_reason")
    .eq("user_id", userId)
    .or(`status.eq.published,id.eq.${sitId}`)
    .order("start_date", { ascending: true });
  if (error) return { kind: "link" };
  const rows = (data ?? []) as Array<OwnSit & { status: string; cancellation_reason: string | null }>;
  const named = rows.find((r) => r.id === sitId);
  if (!named || isDeletedByOwner(named)) return { kind: "removed" };
  if (named.status === "draft") return { kind: "draft" };
  const open = (r: (typeof rows)[number]) => r.status === "published" && (!r.end_date || r.end_date >= today);
  if (!open(named)) return { kind: "link" };
  return { kind: "choose", sits: [named, ...rows.filter((r) => r.id !== sitId && open(r))] };
}

export async function loadCandidates(sitId: string): Promise<SitCandidates> {
  const apps = await loadSitApplications(sitId);
  try {
    const people = await loadOpenCandidates(apps.open);
    return { ...apps, people, names: people.map((p) => p.firstName).filter((n) => n !== UNKNOWN_FIRST_NAME) };
  } catch (e) {
    // Sans les prénoms, la phrase donne le nombre de personnes.
    logger.warn("[almaGestures] names unavailable", { error: String((e as Error)?.message ?? e) });
    return { ...apps, people: [], names: [] };
  }
}

/** Phrase sur les personnes prévenues, vide sans candidature ouverte. */
export function candidatesLine(c: Pick<SitCandidates, "open" | "names">): string {
  const n = c.open.length;
  if (!n) return "";
  if (c.names.length !== n || n > 3) return n === 1 ? "Une personne a proposé de garder : un message lui sera envoyé." : `${n} personnes ont proposé de garder : un message leur sera envoyé.`;
  return n === 1 ? `${c.names[0]} a proposé de garder : un message lui sera envoyé.` : `${joinNames(c.names)} ont proposé de garder : un message leur sera envoyé.`;
}

export type UnpublishOutcome = { ok: true; notified: number; failed: number } | { ok: false };

/**
 * Remise en brouillon, même ordre que la fiche (OwnerSitView) : prévenir les
 * candidats, puis dépublier. Relit les candidatures au dernier moment et
 * s'arrête si une garde vient d'être acceptée.
 */
export async function unpublishFromAlma(sit: OwnSit, ownerId: string): Promise<UnpublishOutcome> {
  try {
    const apps = await loadSitApplications(sit.id);
    if (apps.hasAccepted) return { ok: false };
    const result = apps.open.length
      ? await declineOpenApplications({ applications: apps.open, sitId: sit.id, sitTitle: sit.title ?? "", ownerId })
      : { declined: 0, failed: 0, skipped: 0 };
    const { error } = await supabase.rpc("unpublish_sit", { p_sit_id: sit.id });
    if (error) {
      logger.error("[almaGestures] unpublish failed", { sitId: sit.id, error: error.message });
      return { ok: false };
    }
    void trackEvent("sit_unpublished", { source: "alma_conversation", metadata: { reason: null, open_applications: apps.open.length, declined_first: apps.open.length > 0 } });
    void sendTransactionalEmail({
      templateName: "listing-unpublished-feedback",
      recipientUserId: ownerId,
      idempotencyKey: `unpublished-feedback-${sit.id}-${new Date().toISOString().slice(0, 10)}`,
      templateData: { sitTitle: sit.title ?? "", sitUrl: `https://guardiens.fr/sits/${sit.id}` },
    }).catch(() => undefined);
    return { ok: true, notified: result.declined, failed: result.failed };
  } catch (e) {
    logger.error("[almaGestures] unpublish failed", { sitId: sit.id, error: String(e) });
    return { ok: false };
  }
}

/* ----------------------------- Invitation ----------------------------- */

export interface OpenInvitation {
  id: string;
  sitId: string;
  ownerName: string;
  city: string | null;
  start: string | null;
  end: string | null;
}
export type InvitationsState = { kind: "open"; items: OpenInvitation[] } | { kind: "answered" } | { kind: "link" };

/** Invitations encore ouvertes, celle dont on parlait en tête. */
export async function loadOpenInvitations(userId: string, sitId: string, today: string): Promise<InvitationsState> {
  const { data, error } = await supabase
    .from("sit_invitations")
    .select("id, sit_id, owner_id, status, created_at, sits!inner(status, city, start_date, end_date)")
    .eq("sitter_id", userId)
    .eq("kind", "invite")
    .in("status", ["sent", "viewed", "declined"])
    .order("created_at", { ascending: false });
  if (error) return { kind: "link" };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- jointure
  const rows = (data ?? []) as any[];
  const named = rows.find((r) => r.sit_id === sitId);
  if (named?.status === "declined") return { kind: "answered" };
  const open = rows.filter((r) => r.status !== "declined" && r.sits?.status === "published" && (!r.sits.end_date || r.sits.end_date >= today));
  if (!open.length) return { kind: "link" };
  const { data: owners, error: ownersError } = await supabase.from("public_profiles").select("id, first_name").in("id", [...new Set(open.map((r) => r.owner_id))]);
  if (ownersError) logger.warn("[almaGestures] names unavailable", { error: ownersError.message });
  const nameOf = new Map(((owners ?? []) as Array<{ id: string; first_name: string | null }>).map((o) => [o.id, (o.first_name ?? "").trim()]));
  const items = open.map((r) => ({
    id: r.id, sitId: r.sit_id, ownerName: nameOf.get(r.owner_id) ?? "",
    city: r.sits.city ?? null, start: r.sits.start_date ?? null, end: r.sits.end_date ?? null,
  }));
  return { kind: "open", items: [...items.filter((i) => i.sitId === sitId), ...items.filter((i) => i.sitId !== sitId)] };
}
