/** Lot ALM16 : les échanges du membre avec Alma, rangés en conversations. Lecture et effacement par la base (`my_alma_exchanges`, `erase_my_alma_exchanges`). */
import { supabase } from "@/integrations/supabase/client";
import { parisDate } from "@/lib/calendarDate";
import { readAlmaAction, type AlmaChatAction } from "@/lib/alma/conversation-store";

export interface AlmaExchange { id: string; created_at: string; question: string; answer: string; action?: AlmaChatAction }
export interface AlmaThread { id: string; title: string; lastAt: string; exchanges: AlmaExchange[] }

/** Deux heures sans rien se dire : la suite est une autre conversation. */
const GAP_MS = 2 * 3_600_000;

export function threadTitle(question: string): string {
  const line = question.replace(/\s+/g, " ").trim();
  if (line.length <= 64) return line;
  const cut = line.slice(0, 64);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), 40)).replace(/[\s,;:.]+$/, "")}…`;
}

/** Du plus récent au plus ancien ; dans une conversation, du premier mot au dernier. */
export function groupThreads(rows: AlmaExchange[]): AlmaThread[] {
  const sorted = [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const threads: AlmaThread[] = [];
  for (const row of sorted) {
    const last = threads[threads.length - 1];
    if (last && Date.parse(row.created_at) - Date.parse(last.lastAt) < GAP_MS) {
      last.exchanges.push(row);
      last.lastAt = row.created_at;
    } else threads.push({ id: row.id, title: threadTitle(row.question), lastAt: row.created_at, exchanges: [row] });
  }
  return threads.reverse();
}

/** « Aujourd'hui », « Hier », « Mardi », puis « Le 19 décembre ». */
export function threadDay(iso: string, now: Date = new Date()): string {
  const day = parisDate(iso);
  const today = parisDate(now);
  const days = Math.round((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())) / 86_400_000);
  if (days <= 0) return "Aujourd'hui";
  if (days === 1) return "Hier";
  if (days < 7) {
    const name = day.toLocaleDateString("fr-FR", { weekday: "long" });
    return name.charAt(0).toUpperCase() + name.slice(1);
  }
  const sameYear = day.getFullYear() === today.getFullYear();
  return `Le ${day.toLocaleDateString("fr-FR", { day: "numeric", month: "long", ...(sameYear ? {} : { year: "numeric" }) }).replace(/^1 /, "1er ")}`;
}

export async function readMyExchanges(): Promise<AlmaExchange[]> {
  const { data, error } = await supabase.rpc("my_alma_exchanges" as never);
  if (error) throw error;
  return ((data ?? []) as unknown as Array<Omit<AlmaExchange, "action"> & { action: unknown }>).map((r) => ({
    id: r.id, created_at: r.created_at, question: r.question, answer: r.answer, action: readAlmaAction(r.action),
  }));
}

/** Sans liste : tout. Lève en cas d'échec, l'écran le dit. */
export async function eraseMyExchanges(ids?: string[]): Promise<void> {
  const { error } = await supabase.rpc("erase_my_alma_exchanges" as never, (ids ? { _ids: ids } : {}) as never);
  if (error) throw error;
}
