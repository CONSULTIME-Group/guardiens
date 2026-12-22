/**
 * Lot ERR3 (22/12/2026) : Erreurs, qui a été gêné et quoi faire.
 * Module pur : lit public.admin_error_board (drizzle 0250).
 */
import { errorFamilyKey, fixRequestState, presentError, type ErrorRecord, type PresentedError, type PriorResolution } from "./errorPresentation";
import { dayMonth, properName } from "./gestures";
import { ROLE_WORDS, whenLabel } from "./memberJourney";

export type ErrorAudience = "member" | "visitor" | "service" | "team" | "robot" | "test" | "outside";
export interface ErrorMember { id: string; first_name: string | null; role: string | null; city: string | null; avatar_url: string | null }
export type BoardError = PresentedError & {
  audience: ErrorAudience; people_count: number; last_person_at: string | null; member: ErrorMember | null; pages_after: number | null;
};
export interface ErrorMonth { members: number; errors: number; peak: { day: string; errors: number } | null }
export interface ErrorBoard { rows: BoardError[]; closedTotal: number; month: ErrorMonth }

export function normalizeErrorBoard(raw: any): ErrorBoard {
  const rows = (Array.isArray(raw?.rows) ? raw.rows : []).filter((r: any) => r && typeof r.id === "string").map((r: any) => ({
    ...presentError(r as ErrorRecord),
    audience: (r.audience ?? "visitor") as ErrorAudience, people_count: Number(r.people_count ?? 0), last_person_at: r.last_person_at ?? null,
    member: r.member ?? null, pages_after: typeof r.pages_after === "number" ? r.pages_after : null,
  }));
  return { rows, closedTotal: Number(raw?.closed_total ?? 0), month: { members: Number(raw?.month?.members ?? 0), errors: Number(raw?.month?.errors ?? 0), peak: raw?.month?.peak ?? null } };
}

export type ErrorTab = "regarder" | "confiees" | "calme" | "closes";
export const ERROR_TABS: { key: ErrorTab; label: string }[] = [
  { key: "regarder", label: "À regarder" }, { key: "confiees", label: "Confiées à Claude" }, { key: "calme", label: "Robots et essais" }, { key: "closes", label: "Closes" },
];
/** Une personne ou le service d'abord ; un dossier examiné sans correctif revient à sa place. */
export function errorTab(e: BoardError): ErrorTab {
  if (e.resolved_at) return "closes";
  const fix = fixRequestState(e);
  if (fix === "requested" || fix === "pr_opened") return "confiees";
  if (e.refusalReason || e.hostingReason) return "calme";
  return e.audience === "member" || e.audience === "visitor" || e.audience === "service" ? "regarder" : "calme";
}

// ── La page, en français ──────────────────────────────────────────
type Page = { name: string; fem: boolean };
const PAGES: [RegExp, string, boolean][] = [
  [/^\/$/, "la page d'accueil", true],
  [/^\/gardiens\/./, "le profil d'un gardien", false],
  [/^\/(sits|gardes|annonces)\/(create|publier)/, "le formulaire d'annonce", false],
  [/^\/publier/, "le formulaire de publication", false],
  [/^\/annonces\/?$/, "la liste des annonces", true],
  [/^\/(annonces|sits)\/./, "la fiche d'une annonce", true],
  [/^\/messages/, "la messagerie", true],
  [/^\/dashboard/, "le tableau de bord", false],
  [/^\/search/, "la recherche", true],
  [/^\/(petites-missions|entraide)/, "l'entraide", true],
  [/^\/(sorties|sortie)/, "les sorties", true],
  [/^\/balades/, "les balades", true],
  [/^\/(profile|mon-profil|owner-profile|settings|parametres)/, "l'espace personnel", false],
  [/^\/(inscription|register|arrivee|bienvenue|onboarding)/, "l'inscription", true],
  [/^\/(login|connexion|auth|forgot-password|mot-de-passe-oublie|reset-password)/, "la connexion", true],
  [/^\/house-sitting\/./, "la page d'une ville", true],
  [/^\/house-sitting/, "la page des villes", true],
  [/^\/guides\/./, "le guide d'une ville", false],
  [/^\/actualites\/./, "un article du journal", false],
  [/^\/actualites/, "le journal", false],
  [/^\/races\/./, "la fiche d'une race", true],
  [/^\/associations\/./, "la page d'une association", true],
  [/^\/enquete/, "l'enquête", true],
  [/^\/(tarifs|mon-abonnement)/, "la page des tarifs", true],
  [/^\/contact/, "la page Contact", true],
  [/^\/admin/, "l'espace admin", false],
];
const pathOf = (e: Pick<BoardError, "url" | "context">): string | null => {
  try { return new URL(e.url ?? "").pathname; } catch { /* adresse absente */ }
  return typeof e.context?.pathname === "string" ? e.context.pathname : typeof e.context?.route === "string" ? e.context.route : null;
};
export function errorPage(e: Pick<BoardError, "url" | "context">): Page {
  const path = pathOf(e);
  if (!path) return { name: "le site", fem: false };
  const hit = PAGES.find(([re]) => re.test(path));
  return hit ? { name: hit[1], fem: hit[2] } : { name: `la page ${decodeURI(path).slice(0, 60)}`, fem: true };
}

const cap = (t: string) => (t ? t[0].toUpperCase() + t.slice(1) : t);
/** React refait la page : écart entre le HTML reçu et le premier affichage. */
const isRedraw = (e: Pick<BoardError, "message">) => /React error #(418|419|420|421|422|423|425|520)\b|hydrat/i.test(e.message ?? "");
const plural = (name: string) => name.startsWith("les ");

export function whatHappened(e: BoardError): string {
  const p = errorPage(e);
  if (e.audience === "service") return cap((e.message ?? "").replace(/^\[[^\]]*\]\s*/, "").replace(/\s*[\u2013\u2014]\s*/g, " : ").slice(0, 160)) || "Alerte du service";
  if (e.refusalReason) return e.refusalReason;
  if (e.hostingReason) return e.hostingReason;
  const status = typeof e.context?.status === "number" ? e.context.status : null;
  if (status === 504 || status === 408) return cap(`${p.name} ${plural(p.name) ? "ont" : "a"} attendu le serveur trop longtemps`);
  if (status && status >= 500) return `Le serveur a répondu en panne sur ${p.name}`;
  if (status && status >= 400) return `Une demande a été refusée sur ${p.name}`;
  if (isRedraw(e)) return cap(`${p.name} ${plural(p.name) ? "se sont réaffichées" : `s'est réaffiché${p.fem ? "e" : ""}`} d'un coup`);
  return `Un élément s'est arrêté sur ${p.name}`;
}

export const errorAt = (e: BoardError) => e.last_person_at ?? e.last_seen_at;
export const errorWhen = (e: BoardError, now?: number) => {
  const at = errorAt(e);
  const hour = new Intl.DateTimeFormat("fr-FR", { hour: "numeric", minute: "2-digit", timeZone: "Europe/Paris" }).format(new Date(at)).replace(":", " h ");
  return `${whenLabel(at, now)} à ${hour}`;
};

export function deviceLabel(ua: string | null): string | null {
  if (!ua) return null;
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua)) return "iPad";
  if (/Android/.test(ua)) return "Android";
  return /Windows|Macintosh|Linux|CrOS/.test(ua) ? "ordinateur" : null;
}

const AUDIENCE: Record<ErrorAudience, string> = {
  member: "Membre", visitor: "Visiteur sans compte", service: "Service Guardiens", team: "Notre équipe", robot: "Robot", test: "Essai local", outside: "Hors du site",
};
const ROBOTS: [RegExp, string][] = [[/bingbot/i, "Bing"], [/googlebot|google-/i, "Google"], [/baidu/i, "Baidu"], [/yandex/i, "Yandex"], [/applebot/i, "Apple"], [/gptbot|chatgpt|oai-/i, "OpenAI"], [/claude/i, "Claude"], [/facebook|meta-/i, "Facebook"]];
export function errorWho(e: BoardError): string {
  if (e.member?.first_name) return properName(e.member.first_name);
  if (e.audience === "robot") { const r = ROBOTS.find(([re]) => re.test(e.user_agent ?? "")); return r ? `Robot ${r[1]}` : "Robot"; }
  return AUDIENCE[e.audience];
}
export function errorWhoLine(e: BoardError): string {
  const m = e.member;
  return [m ? ROLE_WORDS[m.role ?? ""] ?? "Membre" : null, m?.city ? properName(m.city) : null, e.audience === "robot" ? null : deviceLabel(e.user_agent)].filter(Boolean).join(" · ");
}

export interface AfterVisit { text: string; calm: boolean }
/** Ce que la personne a fait ensuite, dans l'heure. */
export function afterVisit(e: BoardError, now = Date.now()): AfterVisit | null {
  if (e.audience !== "member" || e.pages_after === null) return null;
  if (e.pages_after > 0) return { text: `A continué sa visite, ${e.pages_after} page${e.pages_after > 1 ? "s" : ""} ensuite`, calm: true };
  return now - new Date(errorAt(e)).getTime() < 10 * 60_000 ? { text: "Vient d'arriver, visite en cours", calm: true } : { text: "Dernière page de sa visite", calm: false };
}

export interface History { prior: Map<string, PriorResolution>; redrawFixedAt: string | null }
export function errorHistory(rows: BoardError[], prior: Map<string, PriorResolution>): History {
  const fixed = rows.filter((r) => r.resolved_at && r.admin_notes && isRedraw(r) && /corrig/i.test(r.admin_notes)).map((r) => r.resolved_at!).sort();
  return { prior, redrawFixedAt: fixed[fixed.length - 1] ?? null };
}
export function repeatLine(e: BoardError, h: History): string | null {
  const p = h.prior.get(e.id);
  if (p) return `Déjà close le ${dayMonth(p.resolved_at)}, elle revient.`;
  if (isRedraw(e) && !e.resolved_at && h.redrawFixedAt) return `Une erreur voisine a été corrigée le ${dayMonth(h.redrawFixedAt)}.`;
  return null;
}

/** Une phrase sous le titre de la ligne : d'où venait la personne, combien d'autres. */
export function contextLine(e: BoardError): string | null {
  const parts: string[] = [];
  const ref = typeof e.context?.referrer === "string" ? e.context.referrer : "";
  if (/\/messages\/./.test(ref) && !/^\/messages/.test(pathOf(e) ?? "")) parts.push("Page ouverte depuis une conversation.");
  if (e.context?.translated) parts.push("Page traduite par le navigateur.");
  if (e.people_count > 1) parts.push(`${e.people_count} membres touchés.`);
  else if (e.occurrences > 1) parts.push(`Vue ${e.occurrences} fois.`);
  return parts.join(" ") || null;
}

export function headline(b: ErrorBoard, now?: number): string {
  const open = b.rows.filter((r) => errorTab(r) === "regarder");
  if (open.length === 0) return "Personne n'est gêné en ce moment.";
  const members = new Set(open.filter((r) => r.audience === "member").map((r) => r.user_id)).size;
  const last = whenLabel(open.map(errorAt).sort().at(-1)!, now);
  if (members > 0) return `${members} membre${members > 1 ? "s ont" : " a"} rencontré une erreur, la dernière ${last}.`;
  return `${open.length} erreur${open.length > 1 ? "s" : ""} à regarder, la dernière ${last}.`;
}

export function quietSummary(rows: BoardError[]): { robots: number; ours: number; outside: number } {
  const q = rows.filter((r) => errorTab(r) === "calme");
  const robots = q.filter((r) => r.audience === "robot").length;
  const ours = q.filter((r) => r.audience === "team" || r.audience === "test").length;
  return { robots, ours, outside: q.length - robots - ours };
}

const plain = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const matchesError = (e: BoardError, q: string) => {
  const hay = plain([errorWho(e), whatHappened(e), e.user_email, e.message, e.url, e.admin_notes].filter(Boolean).join(" "));
  return plain(q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
};

/** Le conseil affiché dans la fiche. */
export function advice(e: BoardError): string {
  if (e.resolved_at) return "Ce dossier est clos. S'il revient, un nouveau dossier s'ouvre et le signale.";
  const fix = fixRequestState(e);
  if (fix === "requested") return "Confiée à Claude, reprise chaque matin vers 7 h. La mise en ligne reste à valider.";
  if (fix === "pr_opened") return "La correction est prête : elle attend votre accord pour partir en ligne.";
  if (e.refusalReason || e.hostingReason) return "Rien à corriger de notre côté : à clore.";
  if (e.audience === "test") return "Un de nos essais, à clore.";
  if (e.audience === "robot") return "Seul un robot l'a vue. Elle se ferme seule après 14 jours sans retour.";
  if (fix === "attempted") return "Claude l'a examinée, sa note est plus bas. À clore, ou à confier de nouveau si elle revient.";
  return "La confier : Claude cherche la cause demain vers 7 h et prépare une correction. La mise en ligne reste à valider.";
}

export { errorFamilyKey };

/** Motif d'un dossier né hors du code du site (src/lib/errorLogger.ts, detectThirdPartySource). */
export const THIRD_PARTY_LABELS: Record<string, string> = {
  in_app_webview: "Navigateur intégré d'une application (Facebook, Instagram, TikTok)",
  webview_bridge: "Script ajouté par une application (Facebook, Instagram, TikTok)",
  extension: "Extension du navigateur",
  tracking_pixel: "Script de mesure d'audience",
  cross_origin_script: "Script d'un autre site",
  anonymous_inline: "Script sans origine connue",
  browser_injected: "Script du navigateur (Chrome sur iPhone)",
  empty_source: "Origine masquée par le navigateur",
};
