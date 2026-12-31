/** Lot OUT5 : ce que disent les pages Réglages, Vitesse, Score d'affinité, Messagerie et Journal. Textes et calculs, sans lecture. */
import { adminLabel, AUDIT_ACTION_LABELS, auditEntityLabel, SETTING_LABELS } from "@/lib/admin/labels";

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const orNull = (v: unknown) => (v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v));
const obj = (v: unknown) => (v && typeof v === "object" ? v : {}) as Record<string, any>;
const arr = (v: unknown) => (Array.isArray(v) ? v : []) as Record<string, any>[];
export const fr = (n: number) => n.toLocaleString("fr-FR");
export const share = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 100) : 0);
const ZONE = { timeZone: "Europe/Paris" } as const;

/* Réglages : un interrupteur, un effet. */
export interface Setting { key: string; label: string; text: string; off: string }
export const SETTING_GROUPS: { title: string; settings: Setting[] }[] = [
  {
    title: "Emails et alertes",
    settings: [
      { key: "admin_signals_active", label: "Alertes de l'équipe", text: "Ce que la Vue d'ensemble vous demande de traiter.", off: "La Vue d'ensemble ne reçoit plus de nouvelle alerte. Les rappels aux membres continuent." },
      { key: "member_reminders_active", label: "Rappels aux membres", text: "Candidature sans réponse, garde à confirmer, affinité à compléter, longue absence.", off: "Les propriétaires ne sont plus relancés quand une candidature les attend. Les messages entre membres et les emails de garde continuent." },
      { key: "rel1_draft_almost_ready", label: "« Votre annonce est presque prête »", text: "Email envoyé quand un brouillon n'attend plus que la publication.", off: "Un brouillon presque prêt ne reçoit plus cet email." },
      { key: "rel1_owner_silent", label: "Second rappel au propriétaire", text: "S'il laisse une candidature sans réponse. Le candidat est prévenu aussi.", off: "Le propriétaire ne reçoit que le premier rappel, et le candidat n'est plus prévenu du silence." },
      { key: "close_orphan_emails", label: "Fin de candidature", text: "Prévient les candidats par email quand une annonce se ferme.", off: "Les candidats ne le voient plus que dans leur espace." },
    ],
  },
  {
    title: "Sorties",
    settings: [
      { key: "sorties", label: "La rubrique Sorties", text: "L'onglet, la publication et l'inscription.", off: "L'onglet Sorties, la publication et l'inscription disparaissent du site." },
      { key: "sorties_emails", label: "Emails des sorties", text: "Inscriptions, changements et rappel de la veille.", off: "Les inscrits ne sont plus prévenus d'un changement ou d'une annulation." },
      { key: "sorties_alertes", label: "Alertes près de chez soi", text: "Une nouvelle sortie prévient les membres du coin.", off: "Une nouvelle sortie n'est plus annoncée aux membres du coin." },
    ],
  },
  {
    title: "Arrivée et profil",
    settings: [
      { key: "mandatory_affinity_onboarding", label: "Questionnaire d'affinité obligatoire", text: "Demandé avant d'entrer dans son espace.", off: "Les nouveaux membres entrent sans répondre, et leur score d'affinité manque plus souvent." },
      { key: "arrival_v2", label: "Nouveau parcours d'arrivée", text: "L'arrivée guidée des nouveaux inscrits.", off: "Les nouveaux inscrits retrouvent l'ancienne arrivée." },
      { key: "keys_enabled", label: "Les clés", text: "Grades, quêtes et récompenses des membres.", off: "Les points, les grades et les récompenses disparaissent du site. Le compte continue." },
      { key: "alma_visiteurs", label: "Alma accueille les visiteurs", text: "Sa bulle en bas de l'accueil, montrée à un visiteur sur deux, et la page « Commencer ».", off: "La bulle disparaît de l'accueil, la page « Commencer » mène à l'inscription ordinaire." },
      { key: "alma_publie", label: "Alma aide à publier", text: "Dates, photo, relecture : elle pose une question à la fois, et revient le jour choisi par le membre.", off: "Le membre garde le formulaire à remplir d'un coup. Les rappels de brouillon continuent." },
      { key: "garde_mot", label: "Nouveaux écrans de la garde", text: "Publier une garde comme un mot laissé sur la table : la façon, les dates, qui reste, le portrait, la photo.", off: "Le membre retrouve l'annonce préparée par Alma, ou le formulaire en étapes." },
      { key: "alma_danger_ia", label: "Alma comprend le danger", text: "Elle reconnaît un message grave à son sens, donne le bon numéro et vous prévient par email.", off: "Alma ne repère plus que des mots prévus d'avance : un message grave écrit autrement peut lui échapper." },
    ],
  },
  {
    title: "Essais",
    settings: [
      { key: "species_filter_blocking", label: "Filtre d'espèces bloquant", text: "Une annonce n'est envoyée qu'aux gardiens qui ont déclaré ces animaux.", off: "Tous les gardiens du coin reçoivent de nouveau l'annonce." },
      { key: "admin_signal_city_seo_tension", label: "Alerte sur les villes très recherchées", text: "Signale une ville cherchée sur Google où les gardiens manquent.", off: "La Vue d'ensemble ne signale plus ces villes." },
    ],
  },
];
export const settingLabel = (key: string): string =>
  SETTING_GROUPS.flatMap((g) => g.settings).find((s) => s.key === key)?.label ?? adminLabel(key, SETTING_LABELS);

export interface FlagRow { key: string; enabled: boolean; applies_since: string | null }
const ESSAIS = SETTING_GROUPS[3].settings.map((s) => s.key);
export function settingsHeadline(rows: FlagRow[]): string {
  const known = SETTING_GROUPS.flatMap((g) => g.settings).filter((s) => !ESSAIS.includes(s.key));
  const off = known.filter((s) => rows.some((r) => r.key === s.key && !r.enabled));
  if (off.length === 0) return "Tout ce qui doit tourner est allumé.";
  return off.length === 1 ? `1 réglage est éteint : ${off[0].label}.` : `${off.length} réglages sont éteints : ${off.map((s) => s.label).join(", ")}.`;
}

/* Vitesse */
export interface Speed {
  days: { day: string; ms: number }[];
  metrics: Record<"TTFB" | "LCP" | "INP", { now: number | null; before: number | null }>;
  pages: { path: string; now: number; before: number | null }[];
}
export const SPEED_LIMITS = { TTFB: 800, LCP: 2500, INP: 200 } as const;
export const SPEED_LABELS = { TTFB: "Attente du serveur", LCP: "Page affichée", INP: "Réponse au toucher" } as const;
export function normalizeSpeed(raw: unknown): Speed {
  const r = obj(raw), m = obj(r.metrics);
  const one = (k: string) => ({ now: orNull(m[k]?.now), before: orNull(m[k]?.before) });
  return {
    days: arr(r.days).map((d) => ({ day: String(d.day), ms: num(d.ms) })),
    metrics: { TTFB: one("TTFB"), LCP: one("LCP"), INP: one("INP") },
    pages: arr(r.pages).map((p) => ({ path: String(p.path), now: num(p.now), before: orNull(p.before) })),
  };
}
/** 1 233 ms donne « 1,2 s » ; sous 0,3 s, deux décimales. */
export const seconds = (ms: number | null): string =>
  ms === null ? "·" : `${(ms / 1000).toLocaleString("fr-FR", ms < 295 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
export function speedHeadline(s: Speed): { lead: string; detail: string } {
  const { now, before } = s.metrics.TTFB;
  if (now === null) return { lead: "Pas encore assez de visites pour mesurer.", detail: "" };
  const from = before === null ? "" : `, contre ${seconds(before)} la semaine d'avant`;
  const detail = `Au téléphone, le serveur répond en ${seconds(now)}${from}.`;
  if (before !== null && now > before * 1.3 && now > SPEED_LIMITS.TTFB) return { lead: "Le site répond moins vite que la semaine d'avant.", detail };
  if (now > SPEED_LIMITS.TTFB) return { lead: before !== null && now < before * 0.8 ? "Le site va plus vite, il se fait encore attendre." : "Le site se fait attendre.", detail };
  return { lead: "Le site répond vite.", detail };
}
const PAGE_NAMES: Record<string, string> = {
  "/": "Accueil", "/annonces": "Liste des annonces", "/annonces/:id": "Une annonce", "/sits/:id": "La page d'une garde", "/actualites": "Le journal", "/actualites/:id": "Un article",
  "/dashboard": "Tableau de bord", "/login": "Connexion", "/guides/:id": "Un guide local", "/house-sitting/:id": "Une page ville", "/gardiens/:id": "Un profil", "/messages": "Messagerie",
  "/messages/:id": "Une conversation", "/petites-missions": "Entraide", "/petites-missions/:id": "Une demande d'entraide", "/races/:id": "Une fiche de race", "/auth/confirm": "Confirmation d'inscription",
  "/acces": "Accès par email", "/unsubscribe": "Réglage des emails", "/search": "Recherche", "/go": "Lien d'un email", "/sorties": "Sorties", "/profile": "Mon profil",
};
export const pageName = (path: string): string => PAGE_NAMES[path] ?? path;

/* Score d'affinité */
export interface Affinity { shown: number; hidden: number; reasons: { label: string; n: number }[]; tooFew: number; scores: Map<number, number>; minCriteria: number; minScore: number }
export function normalizeAffinity(raw: unknown): Affinity {
  const r = obj(raw), g = obj(r.reasons);
  const minCriteria = num(r.min_criteria) || 2, minScore = num(r.min_score) || 35;
  const known = ["no_hard_criterion", "too_few_criteria", "below_threshold", "disqualified", "sitter_children_not_accepted", "sitter_pets_not_accepted"];
  const other = Object.entries(g).filter(([k]) => !known.includes(k)).reduce((n, [, v]) => n + num(v), 0);
  const reasons = [
    { label: "Animaux, présence et véhicule non renseignés", n: num(g.no_hard_criterion) },
    { label: "Une incompatibilité est déclarée", n: num(g.disqualified) + num(g.sitter_children_not_accepted) + num(g.sitter_pets_not_accepted) },
    { label: `Moins de ${minCriteria} critère${minCriteria > 1 ? "s" : ""} en commun`, n: num(g.too_few_criteria) },
    { label: `Score sous ${minScore} %`, n: num(g.below_threshold) },
    { label: "Autre raison", n: other },
  ].filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  return {
    shown: num(r.shown), hidden: Object.values(g).reduce((n: number, v) => n + num(v), 0), reasons, tooFew: num(g.too_few_criteria),
    scores: new Map(Object.entries(obj(r.scores)).map(([k, v]) => [Number(k), num(v)])), minCriteria, minScore,
  };
}
export function affinityHeadline(a: Affinity): { lead: string; detail: string } {
  const total = a.shown + a.hidden;
  if (total === 0) return { lead: "Aucun score vu depuis 30 jours.", detail: "" };
  const top = a.reasons[0]?.label ?? "";
  return {
    lead: `Le score s'affiche dans ${share(a.shown, total)} % des cas.`,
    detail: top.startsWith("Animaux") ? "Quand il manque, c'est le plus souvent parce qu'un profil est incomplet." : top.startsWith("Une incompatibilité") ? "Quand il manque, c'est le plus souvent à cause d'une incompatibilité déclarée." : "",
  };
}
/** Ce que change un autre seuil, sur les 30 derniers jours. */
export function thresholdEffect(a: Affinity, next: number): string {
  if (!Number.isInteger(next) || next < 20 || next > 60) return "Un nombre de 20 à 60.";
  if (next === a.minScore) return "Seuil en place.";
  const [lo, hi] = next > a.minScore ? [a.minScore, next] : [next, a.minScore];
  const n = [...a.scores].filter(([score]) => score >= lo && score < hi).reduce((sum, [, c]) => sum + c, 0);
  const s = n > 1 ? "s" : "";
  const verb = next > a.minScore ? (n > 1 ? "seraient masqués" : "serait masqué") : n > 1 ? "s'afficheraient" : "s'afficherait";
  return n === 0 ? `À ${next} %, rien n'aurait changé en 30 jours.` : `À ${next} %, ${fr(n)} score${s} de plus ${verb} en 30 jours.`;
}

/* Messagerie */
export interface Messaging {
  started: number; answered: number; startedBefore: number; answeredBefore: number; medianHours: number | null; team: { started: number; answered: number };
  kinds: { label: string; started: number; answered: number }[];
  candidates: { sitId: string; title: string; ownerId: string; owner: string; n: number; since: string }[];
  contacts: { fromId: string; from: string; toId: string | null; to: string; since: string }[];
}
const KIND_LABELS = [["candidature", "Un gardien postule à une garde"], ["contact", "Un propriétaire écrit à un gardien"], ["entraide", "Entraide"], ["autre", "Autres"]] as const;
export function normalizeMessaging(raw: unknown): Messaging {
  const r = obj(raw), k = obj(r.kinds);
  return {
    started: num(r.started), answered: num(r.answered), startedBefore: num(r.started_before), answeredBefore: num(r.answered_before), medianHours: orNull(r.median_hours),
    team: { started: num(r.team?.started), answered: num(r.team?.answered) },
    kinds: KIND_LABELS.map(([key, label]) => ({ label, started: num(k[key]?.started), answered: num(k[key]?.answered) })).filter((x) => x.started > 0),
    candidates: arr(r.candidates).map((c) => ({ sitId: String(c.sit_id), title: c.title || "Annonce sans titre", ownerId: String(c.owner_id), owner: c.owner || "Un propriétaire", n: num(c.n), since: String(c.since) })),
    contacts: arr(r.contacts).map((c) => ({ fromId: String(c.from_id), from: c.from || "Un membre", toId: c.to_id ?? null, to: c.to || "un membre", since: String(c.since) })),
  };
}
export const delay = (hours: number): string => (hours < 48 ? `${Math.max(1, hours)} heure${hours > 1 ? "s" : ""}` : `${Math.round(hours / 24)} jours`);
export const daysAgo = (iso: string, now = Date.now()): string => { const d = Math.floor((now - new Date(iso).getTime()) / 86_400_000); return `depuis ${d} jour${d > 1 ? "s" : ""}`; };
export function messagingHeadline(m: Messaging): { lead: string; detail: string } {
  if (m.started === 0) return { lead: "Aucune conversation ouverte par un membre depuis 30 jours.", detail: "" };
  return {
    lead: `${share(m.answered, m.started)} % des premiers messages entre membres reçoivent une réponse.`,
    detail: [m.medianHours !== null ? `Une fois sur deux, elle vient en moins de ${delay(m.medianHours)}.` : "", m.startedBefore > 0 ? `Le mois d'avant : ${share(m.answeredBefore, m.startedBefore)} %.` : ""].filter(Boolean).join(" "),
  };
}

/* Journal */
export interface JournalRow { id: string; created_at: string; action: string; target_type: string; target_id: string | null; note: string | null; admin: string | null; name: string | null; old_value: unknown; new_value: unknown }
export interface JournalLine { key: string; text: string; detail: string; area: string; to: string | null }
/** Le pluriel de chaque geste fréquent ; le singulier vient du dictionnaire commun. */
const MANY: Record<string, string> = {
  contact_message_replied: "réponses à des messages de contact", contact_message_closed: "messages de contact réglés", content_alert_accept: "passages d'articles gardés tels quels",
  content_ai_image_repatriate: "recherches de photo pour les fiches de race", content_ai_generate: "textes préparés par l'IA", publish_on_behalf: "brouillons publiés à la place du propriétaire",
  view_conversation_thread: "conversations lues", experience_verified: "expériences validées", small_mission_delete: "demandes d'entraide supprimées", small_mission_hide: "demandes d'entraide masquées",
  member_set_aside: "membres mis de côté", member_back_in_list: "membres remis dans la liste", association_consent_requested: "accords photos demandés", association_consent_granted: "accords photos reçus",
  identity_approved: "identités validées", identity_rejected: "identités refusées", content_unpublish: "pages masquées", content_publish: "pages remises en ligne", feature_flag_update: "réglages changés",
  suspend_user: "comptes suspendus", walk_publiee: "balades publiées", walk_a_corriger: "balades à corriger", moderation_notice: "avertissements envoyés",
};
const AREAS: Record<string, [string, string | null]> = {
  profile: ["Utilisateurs", "/admin/users"], user: ["Utilisateurs", "/admin/users"], sit: ["Annonces", "/admin/listings"], application: ["Annonces", "/admin/listings"], contact_message: ["Messages contact", "/admin/contact-messages"],
  articles: ["Contenus", "/admin/contenus"], article: ["Contenus", "/admin/contenus"], breed: ["Contenus", "/admin/contenus"], guide: ["Contenus", "/admin/contenus"], city: ["Contenus", "/admin/contenus"], association: ["Associations", "/admin/associations"],
  walk: ["Balades", "/admin/small-missions?tab=balades"], small_mission: ["Entraide", "/admin/small-missions"], review: ["Avis", "/admin/reviews"], report: ["Signalements", "/admin/reports"], conversation: ["Messagerie", null], feature_flag: ["Réglages", "/admin/settings"],
};
const same = (day: string, now: Date) => day === new Intl.DateTimeFormat("fr-CA", ZONE).format(now);
export function dayTitle(day: string, now = new Date()): string {
  if (same(day, now)) return "Aujourd'hui";
  const d = new Date(`${day}T12:00:00Z`);
  const t = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", ...(day.slice(0, 4) === new Intl.DateTimeFormat("fr-CA", ZONE).format(now).slice(0, 4) ? {} : { year: "numeric" }), ...ZONE });
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function oneLine(r: JournalRow): string {
  if (r.action === "feature_flag_update" && r.name) {
    const label = settingLabel(r.name);
    if (typeof r.new_value === "boolean") return `« ${label} » ${r.new_value ? "allumé" : "éteint"}`;
    return `« ${label} » passé de ${r.old_value ?? "?"} à ${r.new_value ?? "?"}`;
  }
  const label = adminLabel(r.action, AUDIT_ACTION_LABELS);
  return r.name ? `${label} : ${r.name}` : label;
}
/** Un jour, puis une ligne par sorte de geste : huit réponses font une ligne. */
export function journalDays(rows: JournalRow[]): { day: string; lines: JournalLine[] }[] {
  const days = new Map<string, Map<string, JournalRow[]>>();
  for (const r of rows) {
    const day = new Intl.DateTimeFormat("fr-CA", ZONE).format(new Date(r.created_at));
    const g = days.get(day) ?? new Map<string, JournalRow[]>();
    g.set(r.action, [...(g.get(r.action) ?? []), r]);
    days.set(day, g);
  }
  const several = new Set(rows.map((r) => r.admin).filter(Boolean)).size > 1;
  return [...days].map(([day, groups]) => ({
    day,
    lines: [...groups].map(([action, list]) => {
      const names = [...new Set(list.map((r) => (action === "feature_flag_update" ? oneLine(r) : r.name)).filter((n): n is string => !!n))];
      const r = list[0];
      const [area, to] = AREAS[r.target_type] ?? [auditEntityLabel(r.target_type), null];
      const who = several ? [...new Set(list.map((x) => x.admin).filter(Boolean))].join(" et ") : "";
      const more = list.length > 1 ? `${names.slice(0, 4).join(", ")}${names.length > 4 ? ` et ${names.length - 4} autres` : ""}` : "";
      const notes = [...new Set(list.map((x) => x.note?.trim()).filter(Boolean))].slice(0, 2).join(" ");
      return {
        key: `${day}-${action}`, area,
        to: list.length === 1 && r.target_id && r.target_type === "profile" ? `/admin/users?id=${r.target_id}` : to,
        text: list.length === 1 ? oneLine(r) : MANY[action] ? `${list.length} ${MANY[action]}` : `${adminLabel(action, AUDIT_ACTION_LABELS)}, ${list.length} fois`,
        detail: [more, notes, who].filter(Boolean).join(" · "),
      };
    }),
  }));
}

/* Pages légales */
export interface LegalVersion { document: string; version: string; effective_on: string }
const dateFr = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
/** Lot OUT5 : la version en vigueur, et celle qui attend sa date. */
export function legalVersionText(document: string | null, rows: LegalVersion[] | undefined, today = new Date().toISOString().slice(0, 10)): string {
  if (!document) return "Page sans version numérotée.";
  if (!rows) return "Version : lecture en cours.";
  const mine = rows.filter((r) => r.document === document).sort((a, b) => b.effective_on.localeCompare(a.effective_on) || Number(b.version) - Number(a.version));
  const now = mine.find((r) => r.effective_on <= today);
  const next = mine.filter((r) => r.effective_on > today).pop();
  return [now ? `Version ${now.version}, en vigueur depuis le ${dateFr(now.effective_on)}.` : "Aucune version enregistrée.", next ? `Version ${next.version} à partir du ${dateFr(next.effective_on)}.` : ""].filter(Boolean).join(" ");
}
