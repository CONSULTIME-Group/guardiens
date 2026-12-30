/**
 * Lot OUT1 (23/12/2026) : tous les outils de l'admin, en un seul endroit.
 * La page /admin/outils les affiche avec leur état réel, le menu ne garde
 * qu'une entrée « Outils », et le titre d'onglet se lit ici.
 * Ajouter un outil : une ligne dans TOOL_GROUPS, avec le titre exact de sa page.
 */
import { PRICING_IS_ACTIVE } from "@/config/pricing";

/** label : titre exact de la page ; short : le même en plus court, sur la page Outils. */
export interface ToolLink { to: string; label: string; short?: string }

export const WAITING_KEYS = ["reports", "verifications", "reviewsModeration", "reviewDisputes", "experiences", "skills", "deletionRequests", "guideRequests"] as const;
export type WaitingKey = (typeof WAITING_KEYS)[number];

const COUNT_KEYS = ["reports_done", "verified", "reviews", "experiences", "skills", "deletions_done", "paused_campaigns", "journeys", "blocked_emails", "guides", "articles", "cities", "departments", "breeds", "associations", "faq"] as const;

export interface ToolsSummary extends Record<(typeof COUNT_KEYS)[number], number> {
  waiting: Record<WaitingKey, number>;
  paused_since: string | null;
  emails: { sent: number; failed: number };
  talks: { started: number; answered: number };
}

export interface ToolLine {
  links: ToolLink[];
  /** Files de l'équipe portées par la ligne. */
  waits?: WaitingKey[];
  /** Ce que dit la ligne quand rien n'attend. */
  state: (s: ToolsSummary) => string;
  /** Mots en plus pour la recherche. */
  words?: string;
}

export interface ToolGroup { title: string; intro?: (s: ToolsSummary) => string; lines: ToolLine[] }

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
export const fr = (n: number) => n.toLocaleString("fr-FR");
const s = (n: number) => (n > 1 ? "s" : "");

export function normalizeToolsSummary(raw: unknown): ToolsSummary {
  const r = (raw ?? {}) as Record<string, any>;
  const out = Object.fromEntries(COUNT_KEYS.map((k) => [k, num(r[k])])) as unknown as ToolsSummary;
  out.waiting = Object.fromEntries(WAITING_KEYS.map((k) => [k, num(r.waiting?.[k])])) as Record<WaitingKey, number>;
  out.paused_since = typeof r.paused_since === "string" ? r.paused_since : null;
  out.emails = { sent: num(r.emails?.sent), failed: num(r.emails?.failed) };
  out.talks = { started: num(r.talks?.started), answered: num(r.talks?.answered) };
  return out;
}

/** Ce qui attend l'équipe, dit en clair. */
export const WAITING_TEXT: Record<WaitingKey, (n: number) => string> = {
  reports: (n) => `${n} signalement${s(n)} à traiter`,
  verifications: (n) => `${n} pièce${s(n)} d'identité à relire`,
  reviewsModeration: (n) => `${n} avis à relire`,
  reviewDisputes: (n) => `${n} contestation${s(n)} à trancher`,
  experiences: (n) => `${n} expérience${s(n)} à vérifier`,
  skills: (n) => `${n} compétence${s(n)} proposée${s(n)}`,
  deletionRequests: (n) => `${n} demande${s(n)} RGPD à traiter`,
  guideRequests: (n) => `${n} guide${s(n)} demandé${s(n)}`,
};

/** « juillet », et « juillet 2025 » quand l'année a changé. */
export function sinceMonth(iso: string | null, now = new Date()): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const zone = { timeZone: "Europe/Paris" } as const;
  const year = (x: Date) => x.toLocaleDateString("fr-FR", { year: "numeric", ...zone });
  const month = d.toLocaleDateString("fr-FR", { month: "long", ...zone });
  return `depuis ${year(d) === year(now) ? month : `${month} ${year(d)}`}`;
}

export const TOOL_GROUPS: ToolGroup[] = [
  {
    title: "Membres à vérifier",
    lines: [
      {
        links: [{ to: "/admin/controles", label: "Contrôles des membres" }],
        waits: ["reports", "verifications", "reviewsModeration", "reviewDisputes", "experiences", "skills", "deletionRequests"],
        state: () => "tout est à jour",
        words: "signalements pièces d'identité avis contestations expériences compétences demandes rgpd suppression modération",
      },
    ],
  },
  {
    title: "Emails",
    intro: (x) => `${fr(x.emails.sent)} envoyé${s(x.emails.sent)} en 7 jours, ${x.emails.failed === 0 ? "aucun échec" : `${fr(x.emails.failed)} échec${s(x.emails.failed)}`}`,
    lines: [
      {
        links: [{ to: "/admin/emails", label: "Emails" }],
        state: (x) => `${fr(x.journeys)} parcours en cours, ${fr(x.blocked_emails)} adresse${s(x.blocked_emails)} bloquée${s(x.blocked_emails)}`,
        words: "campagnes newsletter nurturing relances modèles rebonds désabonnement santé email stats",
      },
      {
        links: [{ to: "/admin/envois-groupes", label: "Préparer un envoi" }],
        state: (x) => (x.paused_campaigns > 0 ? `${fr(x.paused_campaigns)} campagne${s(x.paused_campaigns)} en pause ${sinceMonth(x.paused_since)}`.trim() : "écrire à un groupe de membres"),
        words: "envois groupés campagnes newsletter",
      },
    ],
  },
  {
    title: "Écoute des membres",
    lines: [
      {
        links: [{ to: "/admin/envies", label: "Envies des membres" }],
        state: () => "ce qu'ils ont envie de faire, et où",
        words: "réponses lettre sorties coup de main projet garde villes",
      },
    ],
  },
  {
    title: "Contenu du site",
    lines: [
      {
        links: [{ to: "/admin/contenus", label: "Contenus" }],
        waits: ["guideRequests"],
        state: (x) => `${fr(x.articles + x.cities + x.departments + x.guides + x.breeds + x.associations)} pages en ligne`,
        words: "articles journal pages villes départements guides locaux fiches de race chiens chats associations refuges faq questions seo référencement textes",
      },
    ],
  },
  {
    title: "Réglages et technique",
    lines: [
      { links: [{ to: "/admin/settings", label: "Réglages" }], state: () => "ce qui est allumé, ce qui est éteint", words: "paramètres options interrupteur alertes rappels" },
      { links: [{ to: "/admin/diagnostics", label: "Vitesse" }], state: () => "ce que ressentent les visiteurs", words: "diagnostic performance version en ligne publication" },
      { links: [{ to: "/admin/affinity", label: "Score d'affinité" }], state: () => "quand il s'affiche, et ses deux seuils", words: "matching" },
      {
        links: [{ to: "/admin/messages", label: "Messagerie" }],
        state: (x) => (x.talks.started > 0 ? `${Math.round((x.talks.answered / x.talks.started) * 100)} % avec réponse, sur 30 jours` : "aucune conversation sur 30 jours"),
        words: "messages réponses statistiques conversations",
      },
      { links: [{ to: "/admin/audit", label: "Journal" }], state: () => "les gestes de l'équipe, jour par jour", words: "historique audit" },
      ...(PRICING_IS_ACTIVE ? [{ links: [{ to: "/admin/subscriptions", label: "Abonnements" }], state: () => "membres abonnés", words: "paiement stripe" }] : []),
    ],
  },
];

/** Lot OUT2 : les historiques ouverts depuis « Contrôles des membres », trouvés aussi par la recherche. */
export const CHECK_PAGES: (ToolLink & { words?: string })[] = [
  { to: "/admin/reports", label: "Signalements", words: "modération plainte" },
  { to: "/admin/verifications", label: "Pièces d'identité", words: "vérifications id carte selfie" },
  { to: "/admin/reviews", label: "Avis", words: "notes étoiles litige" },
  { to: "/admin/review-disputes", label: "Contestations", words: "avis litige" },
  { to: "/admin/experiences", label: "Expériences", words: "gardes ailleurs captures" },
  { to: "/admin/skills", label: "Compétences", words: "savoir-faire" },
  { to: "/admin/demandes-suppression", label: "Demandes RGPD", words: "suppression de compte données" },
];
export const isCheckPath = (pathname: string): boolean => CHECK_PAGES.some((t) => pathname.replace(/\/+$/, "") === t.to);

/** Lot OUT3 : les détails ouverts depuis « Emails », trouvés aussi par la recherche. */
export const EMAIL_PAGES: (ToolLink & { words?: string })[] = [
  { to: "/admin/envois-groupes/stats", label: "Résultats des envois", words: "campagnes stats clics" },
  { to: "/admin/nurturing", label: "Emails automatiques", words: "nurturing relances séquences parcours" },
  { to: "/admin/emails-transactionnels", label: "Modèles et tests", words: "emails transactionnels gabarits essais" },
  { to: "/admin/emails/impact", label: "Impact de mes envois", words: "ouvertures clics résultats candidatures annonces statistiques taux" },
  { to: "/admin/emails/etat", label: "État des envois", words: "santé email rebonds désabonnement adresses bloquées" },
];
export const isEmailPath = (pathname: string): boolean => ["/admin/envois-groupes", ...EMAIL_PAGES.map((t) => t.to)].includes(pathname.replace(/\/+$/, ""));

/** Lot OUT4 : les listes ouvertes depuis « Contenus », trouvées aussi par la recherche. */
export const CONTENT_PAGES: (ToolLink & { words?: string })[] = [
  { to: "/admin/articles", label: "Articles", words: "journal seo" },
  { to: "/admin/city-pages", label: "Pages villes", words: "seo référencement" },
  { to: "/admin/guides", label: "Guides locaux", words: "ville balades lieux" },
  { to: "/admin/departments", label: "Départements", words: "seo référencement" },
  { to: "/admin/associations", label: "Associations", words: "refuges bénévoles accord photos" },
  { to: "/admin/breeds", label: "Fiches de race", words: "chiens chats animaux" },
  { to: "/admin/faq", label: "FAQ", words: "questions aide" },
];
export const isContentPath = (pathname: string): boolean => CONTENT_PAGES.some((t) => { const p = pathname.replace(/\/+$/, ""); return p === t.to || p.startsWith(`${t.to}/`); });

/** Pages rares : trouvées par la recherche, sans ligne à l'écran. */
export const RARE_TOOLS: (ToolLink & { words?: string })[] = [
  { to: "/admin/legal", label: "Pages légales", words: "cgu cgs confidentialité mentions" },
  { to: "/admin/analysis-requests", label: "Demandes d'analyse" },
];

export const toolLinks = (): ToolLink[] => [...TOOL_GROUPS.flatMap((g) => g.lines).flatMap((l) => l.links), ...CHECK_PAGES, ...EMAIL_PAGES, ...CONTENT_PAGES, ...RARE_TOOLS];

/** La page courante est-elle un outil ? (allume « Outils » dans le menu, ajoute le lien de retour) */
export function isToolPath(pathname: string): boolean {
  const path = pathname.replace(/\/+$/, "");
  return toolLinks().some((t) => path === t.to || path.startsWith(`${t.to}/`));
}

export const toolLabel = (pathname: string): string | undefined => toolLinks().find((t) => t.to === pathname)?.label;

export const lineWaiting = (line: ToolLine, x: ToolsSummary): string =>
  (line.waits ?? []).filter((k) => x.waiting[k] > 0).map((k) => WAITING_TEXT[k](x.waiting[k])).join(", ");

const list = (parts: string[]) => (parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} et ${parts[parts.length - 1]}`);

export function toolsHeadline(x: ToolsSummary): { lead: string; detail: string } {
  const parts = WAITING_KEYS.filter((k) => x.waiting[k] > 0).map((k) => WAITING_TEXT[k](x.waiting[k]));
  const total = WAITING_KEYS.reduce((n, k) => n + x.waiting[k], 0);
  if (total === 0) return { lead: "Rien n'attend ici.", detail: "Ce qui devient urgent arrive dans la Vue d'ensemble." };
  return {
    lead: total === 1 ? "1 chose attend :" : `${total} choses attendent :`,
    detail: `${list(parts)}. Le reste tourne seul, et ce qui devient urgent arrive dans la Vue d'ensemble.`,
  };
}

const plain = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2019']/g, " ").toLowerCase();
const matches = (query: string, text: string) => plain(query).split(/\s+/).filter(Boolean).every((w) => {
  const root = w.length > 3 ? w.replace(/s$/, "") : w;
  return plain(text).includes(root);
});

/** Recherche sans accents ni casse, sur le nom, le groupe et quelques mots voisins. */
export function searchTools(query: string): { groups: ToolGroup[]; rare: ToolLink[] } {
  if (!query.trim()) return { groups: TOOL_GROUPS, rare: [] };
  return {
    groups: TOOL_GROUPS.map((g) => ({
      ...g, lines: g.lines.filter((l) => matches(query, [g.title, ...l.links.map((k) => k.label), l.words ?? ""].join(" "))),
    })).filter((g) => g.lines.length > 0),
    rare: [...CHECK_PAGES, ...EMAIL_PAGES, ...CONTENT_PAGES, ...RARE_TOOLS].filter((t) => matches(query, `${t.label} ${t.words ?? ""}`)),
  };
}
