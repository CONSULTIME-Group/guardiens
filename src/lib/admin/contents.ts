/** Lot OUT4 : règles et textes de la page « Contenus » et des listes de contenus. */
import { normalizeSearch } from "@/components/admin/ui";

export const CONTENT_KINDS = ["articles", "cities", "guides", "departments", "associations", "breeds", "faq"] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];
export type ContentState = "online" | "noindex" | "hidden" | "redirected";

export interface ContentRow {
  kind: ContentKind; id: string; path: string; label: string; detail: string; state: ContentState; extra: number | null;
  visits: number; google: number; ai: number;
}
export interface KindConfig {
  title: string; to: string; table: string; one: string; many: string;
  /** Accord des filtres : « Les plus vues », « Masqués ». */
  fem: boolean;
  /** Colonne propre à ce contenu. */
  extra?: string;
}
export const KINDS: Record<ContentKind, KindConfig> = {
  articles: { title: "Articles", to: "/admin/articles", table: "articles", one: "article", many: "articles", fem: false },
  cities: { title: "Pages villes", to: "/admin/city-pages", table: "seo_city_pages", one: "page", many: "pages", fem: true, extra: "Gardiens sur place" },
  guides: { title: "Guides locaux", to: "/admin/guides", table: "city_guides", one: "guide", many: "guides", fem: false, extra: "Lieux" },
  departments: { title: "Départements", to: "/admin/departments", table: "seo_department_pages", one: "page", many: "pages", fem: true, extra: "Gardiens sur place" },
  associations: { title: "Associations", to: "/admin/associations", table: "animal_associations", one: "fiche", many: "fiches", fem: true },
  breeds: { title: "Fiches de race", to: "/admin/breeds", table: "breed_profiles", one: "fiche", many: "fiches", fem: true },
  faq: { title: "FAQ", to: "/admin/faq", table: "faq_entries", one: "réponse", many: "réponses", fem: true },
};

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
export const fr = (n: number) => n.toLocaleString("fr-FR");
const s = (n: number) => (n > 1 ? "s" : "");
export const capital = (t: string) => t.charAt(0).toLocaleUpperCase("fr-FR") + t.slice(1);

export function normalizeRows(raw: unknown): ContentRow[] {
  return (Array.isArray(raw) ? raw : []).filter((r) => r?.id && CONTENT_KINDS.includes(r.kind)).map((r) => ({
    kind: r.kind, id: String(r.id), path: String(r.path ?? ""), label: capital(String(r.label ?? "")), detail: String(r.detail ?? ""),
    state: r.state, extra: r.extra == null ? null : num(r.extra), visits: num(r.visits), google: num(r.google), ai: num(r.ai),
  }));
}

export interface ContentAlert { id: number; table: string; rowId: string | null; slug: string; rule: string; excerpt: string }
export interface GuideRequest { id: string; city: string; country: string; sits: number; creating: boolean }
export interface ContentsBoard {
  kinds: { kind: ContentKind; online: number; visits: number; google: number; ai: number }[];
  guides: GuideRequest[];
  consents: { waiting: number; first: string | null; last: string | null };
  alerts: ContentAlert[];
  checkedAt: string | null;
}
export function normalizeBoard(raw: unknown): ContentsBoard {
  const r = (raw ?? {}) as Record<string, any>;
  return {
    kinds: (Array.isArray(r.kinds) ? r.kinds : []).filter((k: any) => CONTENT_KINDS.includes(k?.kind))
      .map((k: any) => ({ kind: k.kind, online: num(k.online), visits: num(k.visits), google: num(k.google), ai: num(k.ai) }))
      .sort((a: any, b: any) => b.visits - a.visits),
    guides: (Array.isArray(r.guides) ? r.guides : []).map((g: any) => ({ id: String(g.id), city: String(g.city ?? ""), country: String(g.country || "FR").toUpperCase(), sits: num(g.sits), creating: g.creating === true })),
    consents: { waiting: num(r.consents?.waiting), first: r.consents?.first ?? null, last: r.consents?.last ?? null },
    alerts: (Array.isArray(r.alerts) ? r.alerts : []).map((a: any) => ({ id: num(a.id), table: String(a.table ?? ""), rowId: a.row_id ?? null, slug: String(a.slug ?? ""), rule: String(a.rule ?? ""), excerpt: String(a.excerpt ?? "") })),
    checkedAt: r.checked_at ?? null,
  };
}

/** « 3 décisions vous attendent. Une page d'association amène trois fois plus de visites qu'une page ville. » */
export function boardHeadline(b: ContentsBoard, decisions: number): { lead: string; detail: string } {
  const lead = decisions === 0 ? "Aucune décision en attente." : decisions === 1 ? "1 décision vous attend." : `${decisions} décisions vous attendent.`;
  const per = (k: ContentKind) => { const x = b.kinds.find((y) => y.kind === k); return x && x.online > 0 ? x.visits / x.online : 0; };
  const ratio = per("cities") > 0 ? per("associations") / per("cities") : 0;
  const times: Record<number, string> = { 2: "deux", 3: "trois", 4: "quatre", 5: "cinq" };
  const t = times[Math.round(ratio)];
  return { lead, detail: t ? `Une page d'association amène ${t} fois plus de visites qu'une page ville.` : "" };
}

export const countryName = (code: string): string => {
  try { return new Intl.DisplayNames(["fr"], { type: "region" }).of(code) ?? code; } catch { return code; }
};
export const guideTitle = (g: GuideRequest) => `Guide demandé : ${g.city}${g.country === "FR" ? "" : `, ${countryName(g.country)}`}`;

const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" }).replace(/^1 /, "1er ");
export const dayLabel = (iso: string | null): string => (iso && !Number.isNaN(Date.parse(iso)) ? day(iso) : "");
export function consentText(c: ContentsBoard["consents"]): string {
  const a = dayLabel(c.first), b = dayLabel(c.last);
  if (!a) return "Leur accord est demandé.";
  return a === b || !b ? `Leur accord est demandé depuis le ${a}.` : `Leur accord est demandé depuis le ${a} pour la première, le ${b} pour la dernière.`;
}

/** Ce que le contrôle du lundi signale, en clair. */
const RULES: Record<string, string> = {
  stat_non_sourcee: "Un chiffre sans source",
  mot_double: "Un mot écrit deux fois",
  apostrophe_doublee: "Une apostrophe en double",
  texte_desaccentue: "Un passage sans accents",
  artefact_substitution: "Une tournure abîmée",
  ponctuation_interdite: "Un tiret long",
  vocabulaire_proscrit: "Un mot que nous évitons",
  concurrent_cite: "Un autre site cité",
  promesse_hors_baseline: "Une promesse de gratuité trop large",
  prix_guardiens: "Un prix ou un abonnement cité",
  date_bascule: "Une ancienne date de tarif",
  verification_revendiquee: "Une vérification promise",
  rencontre_obligatoire: "Une rencontre présentée comme obligatoire",
  lien_interne_mort: "Un lien qui ne mène nulle part",
};
export const RULE_LABELS = RULES;
export const ruleLabel = (code: string) => RULES[code] ?? "Un passage à relire";
/** Où corriger : l'éditeur pour un article, sa liste pour le reste. */
export function alertTarget(a: ContentAlert): string {
  if (a.table === "articles" && a.rowId) return `/admin/articles/${a.rowId}`;
  return Object.values(KINDS).find((k) => k.table === a.table)?.to ?? "/admin/contenus";
}
export const excerptText = (t: string) => { const x = t.replace(/\]\([^)]*\)/g, "]").replace(/[#*|[\]]/g, " ").replace(/\s+/g, " ").trim(); return x.length > 170 ? `${x.slice(0, 170).trimEnd()}…` : x; };

export const STATE_TEXT: Record<ContentState, string> = { online: "", noindex: "hors de Google", hidden: "hors du site", redirected: "redirigé" };
export interface ContentFilter { key: string; label: string; test: (r: ContentRow) => boolean }
const live = (r: ContentRow) => r.state === "online" || r.state === "noindex";

/** Filtres communs. Un filtre vide ne s'affiche pas. */
export function contentFilters(kind: ContentKind, rows: ContentRow[], more: ContentFilter[] = []): (ContentFilter & { count: number })[] {
  const e = KINDS[kind].fem ? "e" : "";
  const base: ContentFilter[] = [
    { key: "top", label: `Les plus vu${e}s`, test: live },
    ...more,
    { key: "none", label: "Sans visite", test: (r) => live(r) && r.visits === 0 },
    { key: "noindex", label: "Hors de Google", test: (r) => r.state === "noindex" },
    { key: "hidden", label: `Masqué${e}s`, test: (r) => r.state === "hidden" },
    { key: "redirected", label: `Redirigé${e}s`, test: (r) => r.state === "redirected" },
  ];
  return base.map((f) => ({ ...f, count: rows.filter(f.test).length })).filter((f) => f.key === "top" || f.count > 0);
}
export function listHeadline(kind: ContentKind, rows: ContentRow[]): { lead: string; detail: string } {
  const on = rows.filter(live), k = KINDS[kind], visits = on.reduce((n, r) => n + r.visits, 0), none = on.filter((r) => r.visits === 0).length;
  return {
    lead: `${fr(on.length)} ${on.length > 1 ? k.many : k.one} en ligne, ${fr(visits)} visite${s(visits)} en 28 jours.`,
    detail: none === 0 ? "" : none === 1 ? `1 ${k.one} est sans visite sur la période.` : `${fr(none)} sont sans visite sur la période.`,
  };
}
export const searchRows = (rows: ContentRow[], query: string) => {
  const words = normalizeSearch(query.trim()).split(/[\s-]+/).filter(Boolean);
  return words.length ? rows.filter((r) => { const t = normalizeSearch(`${r.label} ${r.detail} ${r.path}`); return words.every((w) => t.includes(w)); }) : rows;
};

export interface ContentVersion { id: string; savedAt: string; by: string | null; snapshot: Record<string, unknown> }
export const normalizeVersions = (raw: unknown): ContentVersion[] =>
  (Array.isArray(raw) ? raw : []).map((v) => ({ id: String(v.id), savedAt: String(v.saved_at), by: v.by ?? null, snapshot: v.snapshot ?? {} }));
/** Le texte principal d'une version, pour la relire avant de la remettre. */
export function versionText(v: ContentVersion): string {
  const x = v.snapshot;
  return ["title", "question", "h1_title", "intro", "intro_text", "content", "rich_content", "answer", "highlights", "temperament"]
    .map((k) => (typeof x[k] === "string" ? (x[k] as string).trim() : "")).filter(Boolean).join("\n\n") || "Texte vide.";
}
export const versionDate = (v: ContentVersion) =>
  new Date(v.savedAt).toLocaleString("fr-FR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" }).replace(":", " h ");
