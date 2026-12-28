/**
 * Lot ANN10 (26/12/2026, maquette https://claude.ai/artifact/3stLq9EeecbLXcxQtN1B7m,
 * section 4, validée par Jérémie) : quand un email à un membre n'arrive pas.
 *
 * Lecture seule sur suppressed_emails (adresse coupée) et email_send_log
 * (emails personnels) et admin_message_logs (messagerie), lisibles par les admins.
 */
import { supabase } from "@/integrations/supabase/client";
import { shortDay } from "@/lib/admin/listingBoard";

/** Emails écrits à la main à une personne. `founder-personal-notice` part en nombre : il ne compte pas. */
const PERSONAL_TEMPLATE = "admin-personal-message";
/** Au-delà d'un message sur cette durée, la fenêtre « Écrire » le rappelle. */
const RECENT_CONTACT_DAYS = 7;
const DAY = 86_400_000;
const NOT_SENT = new Set(["suppressed", "failed", "cancelled", "abandoned", "dlq", "unsubscribed_category"]);

export interface MemberMail {
  cut: { at: string; reason: string } | null;
  /** Emails personnels partis, du plus récent au plus ancien. */
  personal: Array<{ at: string; refusedAt: string | null }>;
  /** Messages de l'équipe dans la messagerie du site, du plus récent au plus ancien. */
  messages: string[];
}
export interface MailProblem { kind: "cut" | "refused"; at: string; label: string; detail: string }

const CUT_WHY: Record<string, (who: string) => string> = {
  complaint: (who) => `${who} a classé nos emails en indésirables.`,
  bounce: () => "Nos emails lui revenaient.",
  unsubscribe: (who) => `${who} a choisi de ne plus recevoir nos emails.`,
};

/** Ce qui empêche un email d'arriver, ou null. Une visite après un refus lève l'alerte. */
export function mailProblem(m: MemberMail | null | undefined, who: string, lastSeenAt?: string | null): MailProblem | null {
  if (!m) return null;
  const name = who || "Ce membre";
  const last = m.messages[0];
  const waiting = last && !(lastSeenAt && lastSeenAt > last) ? `Le message du ${shortDay(last)} l'attend dans sa messagerie.` : null;
  if (m.cut) {
    return {
      kind: "cut", at: m.cut.at, label: `Adresse coupée depuis le ${shortDay(m.cut.at)}`,
      detail: `${CUT_WHY[m.cut.reason]?.(name) ?? "Nos emails ne partent plus vers cette adresse."} ${waiting ?? "Reste la messagerie du site."}`,
    };
  }
  const refusedAt = m.personal[0]?.refusedAt;
  if (!refusedAt || (lastSeenAt && lastSeenAt > refusedAt)) return null;
  return { kind: "refused", at: refusedAt, label: `Email refusé le ${shortDay(refusedAt)}`, detail: waiting && last > refusedAt ? waiting : `${name} reste à prévenir.` };
}

const chunks = <T,>(list: T[], n: number) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, (i + 1) * n));

/** État des emails de plusieurs membres. Lève en cas de lecture refusée. */
export async function fetchMemberMail(userIds: string[], now: number = Date.now()): Promise<Map<string, MemberMail>> {
  const out = new Map<string, MemberMail>();
  for (const ids of chunks([...new Set(userIds.filter(Boolean))], 50)) {
    const { data: people, error } = await supabase.from("profiles").select("id, email").in("id", ids);
    if (error) throw error;
    const byEmail = new Map<string, string>();
    for (const p of (people as Array<{ id: string; email: string | null }> | null) ?? []) {
      out.set(p.id, { cut: null, personal: [], messages: [] });
      if (p.email) byEmail.set(p.email.trim().toLowerCase(), p.id);
    }
    const since = new Date(now - 90 * DAY).toISOString();
    const site = await supabase.from("admin_message_logs").select("recipient_id, sent_at, status").in("recipient_id", ids).gte("sent_at", since).order("sent_at", { ascending: false });
    if (site.error) throw site.error;
    for (const m of (site.data as any[]) ?? []) if (m.status !== "failed") out.get(m.recipient_id)?.messages.push(m.sent_at);
    const emails = [...byEmail.keys()];
    if (!emails.length) continue;
    const [cut, sent] = await Promise.all([
      supabase.from("suppressed_emails").select("email, reason, created_at").in("email", emails),
      supabase.from("email_send_log").select("recipient_email, status, created_at, bounced_at").in("recipient_email", emails)
        .eq("template_name", PERSONAL_TEMPLATE).gte("created_at", since).order("created_at", { ascending: false }),
    ]);
    if (cut.error) throw cut.error;
    if (sent.error) throw sent.error;
    for (const c of (cut.data as any[]) ?? []) {
      const m = out.get(byEmail.get(String(c.email).toLowerCase()) ?? "");
      if (m) m.cut = { at: c.created_at, reason: c.reason };
    }
    for (const s of (sent.data as any[]) ?? []) {
      if (NOT_SENT.has(s.status)) continue;
      out.get(byEmail.get(String(s.recipient_email).toLowerCase()) ?? "")?.personal.push({ at: s.created_at, refusedAt: s.bounced_at ?? null });
    }
  }
  return out;
}

/** Jour de Paris, pour dire « hier » d'après le calendrier. */
const parisDay = (t: number) => Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date(t)));

/** « Vous lui avez déjà écrit hier. », ou null sans contact sur 7 jours. */
export function recentContactNote(dates: string[], now: number = Date.now()): string | null {
  const recent = dates.filter((d) => now - Date.parse(d) < RECENT_CONTACT_DAYS * DAY).sort().reverse();
  if (!recent.length) return null;
  const days = Math.round((parisDay(now) - parisDay(Date.parse(recent[0]))) / DAY);
  const when = days <= 0 ? "aujourd'hui" : days === 1 ? "hier" : `il y a ${days} jours`;
  return recent.length > 1
    ? `L'équipe lui a déjà écrit ${recent.length} fois en 7 jours, la dernière ${when}. Un message de plus peut finir en indésirable.`
    : `L'équipe lui a déjà écrit ${when}.`;
}
