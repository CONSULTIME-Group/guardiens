/**
 * Lot TRF-7 (22/12/2026) : /admin/traffic, lu par admin_traffic_board
 * (migration 0251). Règles pures : ce qui a changé, ce qu'il y a à faire.
 */
import { signupChannelLabel } from "@/lib/admin/signupSources";
import { SHORT_LINK_BY_CHANNEL } from "@/lib/admin/seoActionLog";

export interface TrafficChannel {
  channel: string; signups: number; prev_signups: number; visits: number; prev_visits: number;
  last_visit: string | null; tracked_signups: number; owners: number; published: number; paused_at: string | null;
}
export interface TrafficPeople { created: number; confirmed: number; acted: number; owners: number; started: number; published: number }
export interface TrafficArrivals { visits: number; signups: number; from: { name: string; visits: number }[]; pages: { path: string; visits: number; signups: number }[] }
export interface TrafficBoard {
  days: number | null; readAt: string; compareSources: boolean; signups: number; prevSignups: number | null;
  channels: TrafficChannel[]; weeks: { monday: string; signups: number }[]; people: TrafficPeople; leftSits: number;
  arrivals: { ia: TrafficArrivals; google: TrafficArrivals };
}

const num = (v: unknown): number => (Number.isFinite(Number(v)) ? Number(v) : 0);
const list = (v: unknown): any[] => (Array.isArray(v) ? v : []);
const text = (v: unknown): string | null => (typeof v === "string" && v ? v : null);

function arrivals(raw: any): TrafficArrivals {
  return {
    visits: num(raw?.visits), signups: num(raw?.signups),
    from: list(raw?.from).map((f) => ({ name: String(f?.name ?? ""), visits: num(f?.visits) })),
    pages: list(raw?.pages).map((p) => ({ path: String(p?.path || "/"), visits: num(p?.visits), signups: num(p?.signups) })),
  };
}

export function normalizeTrafficBoard(raw: any): TrafficBoard {
  const p = raw?.people;
  return {
    days: raw?.days == null ? null : num(raw.days), readAt: text(raw?.read_at) ?? new Date().toISOString(),
    compareSources: raw?.compare_sources === true, signups: num(raw?.signups), prevSignups: raw?.prev_signups == null ? null : num(raw.prev_signups),
    channels: list(raw?.channels).map((c) => ({
      channel: String(c?.channel ?? "inconnu"), signups: num(c?.signups), prev_signups: num(c?.prev_signups), visits: num(c?.visits), prev_visits: num(c?.prev_visits),
      last_visit: text(c?.last_visit), tracked_signups: num(c?.tracked_signups), owners: num(c?.owners), published: num(c?.published), paused_at: text(c?.paused_at),
    })),
    weeks: list(raw?.weeks).map((w) => ({ monday: String(w?.monday ?? ""), signups: num(w?.signups) })),
    people: { created: num(p?.created), confirmed: num(p?.confirmed), acted: num(p?.acted), owners: num(p?.owners), started: num(p?.started), published: num(p?.published) },
    leftSits: num(raw?.left_sits),
    arrivals: { ia: arrivals(raw?.arrivals?.ia), google: arrivals(raw?.arrivals?.recherche_naturelle) },
  };
}

export const fmt = (n: number): string => new Intl.NumberFormat("fr-FR").format(n);
export const some = (n: number, one: string, many: string): string => `${fmt(n)} ${n > 1 ? many : one}`;
export const share = (n: number, of: number): number => (of > 0 ? Math.round((n / of) * 100) : 0);
export const sourceLabel = (channel: string): string => (channel === "recherche_naturelle" ? "Google et moteurs" : channel === "inconnu" ? "Source non enregistrée" : signupChannelLabel(channel));
const and = (names: string[]): string => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`);

/** La phrase du haut : combien, contre combien, et d'où vient l'écart. */
export function trafficHeadline(b: TrafficBoard): { title: string; text: string } {
  const n = some(b.signups, "inscrit", "inscrits");
  const title = b.days === null ? `${n} depuis le 12 novembre`
    : b.prevSignups === null ? `${n} en ${b.days} jours` : `${n} en ${b.days} jours, contre ${fmt(b.prevSignups)} les ${b.days} jours d'avant`;
  const known = b.channels.filter((c) => c.channel !== "inconnu" && c.channel !== "retour_membre");
  const out: string[] = [];
  if (b.compareSources && b.prevSignups !== null && b.signups !== b.prevSignups) {
    const sign = b.signups < b.prevSignups ? -1 : 1;
    const moved = known.map((c) => ({ label: sourceLabel(c.channel), gap: (c.signups - c.prev_signups) * sign })).filter((c) => c.gap >= 3).sort((x, y) => y.gap - x.gap).slice(0, 2);
    if (moved.length > 0) out.push(`${and(moved.map((m) => m.label))} : ${fmt(moved.reduce((s, m) => s + m.gap, 0))} inscrits de ${sign < 0 ? "moins" : "plus"}.`);
  }
  const top = [...known].sort((x, y) => y.signups - x.signups)[0];
  if (top && top.signups > 0) out.push(`Première source : ${sourceLabel(top.channel)}, ${some(top.signups, "inscrit", "inscrits")}.`);
  return { title, text: out.join(" ") };
}

const PAID = ["google_ads", "facebook_ads"];
const DAY = 86_400_000;
/** Une source payante est arrêtée quand sa dernière visite a plus de 7 jours. */
export const isStopped = (c: TrafficChannel, now = Date.now()): boolean => PAID.includes(c.channel) && !!c.last_visit && now - Date.parse(c.last_visit) > 7 * DAY;
/** Arrêt voulu, tant qu'aucune visite n'est arrivée depuis. */
export const isPaused = (c: TrafficChannel): boolean => !!c.paused_at && (!c.last_visit || Date.parse(c.last_visit) <= Date.parse(c.paused_at));
export const isDown = (c: Pick<TrafficChannel, "signups" | "prev_signups">): boolean => c.prev_signups >= 10 && c.signups <= c.prev_signups * 0.6;

export interface TrafficTodo { key: string; kind: "publication" | "search" | "stopped" | "best"; channel: string; title: string; text: string }

export function trafficTodos(b: TrafficBoard, now = Date.now()): TrafficTodo[] {
  const out: TrafficTodo[] = [];
  const day = (iso: string) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long" }).format(new Date(iso));
  for (const c of b.channels) {
    const label = sourceLabel(c.channel);
    if (isStopped(c, now)) {
      if (!isPaused(c) && c.tracked_signups > 0) out.push({ key: `stop-${c.channel}`, kind: "stopped", channel: c.channel, title: `${label} : dernière visite le ${day(c.last_visit!)}`, text: `Avant l'arrêt : ${some(c.tracked_signups, "inscrit", "inscrits")}, ${some(c.published, "propriétaire a publié", "propriétaires ont publié")}. Relancer, ou confirmer l'arrêt.` });
      continue;
    }
    // Moitié moins d'inscrits, sur un volume qui se lit.
    const social = c.channel in SHORT_LINK_BY_CHANNEL;
    if (b.compareSources && c.prev_signups >= 10 && c.signups <= c.prev_signups / 2 && (social || c.channel === "recherche_naturelle" || c.channel === "ia")) {
      out.push({ key: `down-${c.channel}`, kind: social ? "publication" : "search", channel: c.channel, title: `${label} : ${some(c.signups, "inscrit", "inscrits")}, contre ${fmt(c.prev_signups)}`,
        text: `Visites : ${fmt(c.visits)}, contre ${fmt(c.prev_visits)}.${social ? " Une publication avec son lien se suit ici dès le premier clic." : ""}` });
    }
  }
  const best = b.channels.filter((c) => c.owners >= 10 && c.published >= 3 && !isStopped(c, now) && c.channel !== "inconnu").sort((x, y) => y.published / y.owners - x.published / x.owners)[0];
  if (best) out.push({ key: "best", kind: "best", channel: best.channel, title: `${sourceLabel(best.channel)} : ${fmt(best.published)} propriétaires sur ${fmt(best.owners)} ont publié`, text: "La plus forte part de propriétaires qui vont jusqu'à l'annonce en ligne." });
  return out;
}

export interface SourceRow { key: string; label: string; signups: number; prev: number; visits: number; owners: number; published: number; stopped: boolean }
const SOCIAL = ["instagram", "youtube", "tiktok"];
const ALONE = ["ia", "direct", "recherche_naturelle", "facebook", "google_ads", "facebook_ads"];

/** Une ligne par source qui compte ; les petites se regroupent. Les retours de membres se lisent à part. */
export function sourceRows(b: TrafficBoard, now = Date.now()): SourceRow[] {
  const group = (key: string, label: string, cs: TrafficChannel[]): SourceRow => ({
    key, label, signups: cs.reduce((s, c) => s + c.signups, 0), prev: cs.reduce((s, c) => s + c.prev_signups, 0), visits: cs.reduce((s, c) => s + c.visits, 0),
    owners: cs.reduce((s, c) => s + c.owners, 0), published: cs.reduce((s, c) => s + c.published, 0), stopped: cs.length === 1 && isStopped(cs[0], now),
  });
  const at = (names: string[]) => b.channels.filter((c) => names.includes(c.channel));
  const rest = b.channels.filter((c) => ![...ALONE, ...SOCIAL, "retour_membre", "inconnu"].includes(c.channel));
  const rows = [...at(ALONE).map((c) => group(c.channel, sourceLabel(c.channel), [c])), ...(rest.length ? [group("autres", "Autres sites, emails, parrainage", rest)] : [])]
    .sort((x, y) => y.signups - x.signups || y.prev - x.prev || y.visits - x.visits);
  rows.push(group("reseaux", "Instagram, YouTube, TikTok", at(SOCIAL)));
  const unknown = at(["inconnu"]);
  if (unknown.some((c) => c.signups > 0 || c.prev_signups > 0 || c.owners > 0)) rows.push(group("inconnu", "Source non enregistrée", unknown));
  return rows;
}

/** « 7 » visites pour un inscrit ; sous 3 inscrits, le nombre de visites se lit seul. */
export function visitsPerSignup(r: SourceRow): string {
  if (r.stopped && r.visits === 0) return "à l'arrêt";
  if (r.signups >= 3 && r.visits > 0) return fmt(Math.max(1, Math.round(r.visits / r.signups)));
  return some(r.visits, "visite", "visites");
}

const ENGINES: [RegExp, string][] = [[/chatgpt|openai/, "ChatGPT"], [/perplexity/, "Perplexity"], [/gemini/, "Gemini"], [/claude/, "Claude"], [/copilot/, "Copilot"]];
export function enginesLine(a: TrafficArrivals): string {
  const by = new Map<string, number>();
  for (const f of a.from) { const name = ENGINES.find(([re]) => re.test(f.name))?.[1] ?? f.name; by.set(name, (by.get(name) ?? 0) + f.visits); }
  const rows = [...by].sort((x, y) => y[1] - x[1]);
  if (rows.length === 0) return "";
  return rows.length === 1 ? `Toutes viennent de ${rows[0][0]}.` : `${rows.slice(0, 3).map(([n, v]) => `${n} ${fmt(v)}`).join(", ")}.`;
}
export const pageName = (path: string): string => (path === "/" ? "l'accueil" : path === "/annonces" ? "les annonces" : path);
export const pagesLine = (a: TrafficArrivals): string => a.pages.map((p) => `${pageName(p.path)} (${fmt(p.visits)})`).join(", ");
