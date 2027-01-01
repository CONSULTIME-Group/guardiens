/** Lot IMP1 : règles pures de « Impact de mes envois ». Les faits viennent d'admin_email_impact. */
import { adminLabel } from "@/lib/admin/labels";
import { familyOf, fr } from "@/lib/admin/emailsBoard";

export type Goal = "apply" | "publish" | "reply" | "help" | "visit" | "survey" | "inform";
/** Ce qu'on peut attendre d'un envoi à tous, dans l'ordre du choix. */
export const GOALS: { key: Goal; label: string; short: string }[] = [
  { key: "publish", label: "Qu'ils publient une annonce", short: "une annonce" },
  { key: "apply", label: "Qu'ils envoient une candidature", short: "une candidature" },
  { key: "help", label: "Qu'ils demandent ou proposent un coup de main", short: "un coup de main" },
  { key: "reply", label: "Qu'ils écrivent à un membre", short: "une réponse" },
  { key: "survey", label: "Qu'ils répondent au questionnaire", short: "un questionnaire" },
  { key: "visit", label: "Qu'ils reviennent sur le site", short: "une visite" },
  { key: "inform", label: "Rien de précis, je les informe", short: "une information lue" },
];
export const goalShort = (g: Goal): string => GOALS.find((x) => x.key === g)!.short;

export interface EmailFacts {
  name: string; sent: number; delivered: number; opened: number; clicked: number;
  apply: number; apply_people: number; publish: number; publish_people: number; reply: number; help: number; visit: number; survey: number;
}
export interface PeriodFacts { sent: number; delivered: number; opened: number; clicked: number; applications: number; applications_after: number; sits: number; sits_after: number }
export interface GroupSend { name: string; subject: string; segment: string; goal: Goal | null }
export interface EmailImpact { month: string; current: PeriodFacts & { emails: EmailFacts[] }; previous: PeriodFacts; groups: GroupSend[] }

const FACTS = ["sent", "delivered", "opened", "clicked", "apply", "apply_people", "publish", "publish_people", "reply", "help", "visit", "survey"] as const;
const PERIOD = ["sent", "delivered", "opened", "clicked", "applications", "applications_after", "sits", "sits_after"] as const;
const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const pick = <K extends string>(keys: readonly K[], raw: any) => Object.fromEntries(keys.map((k) => [k, num(raw?.[k])])) as Record<K, number>;
const list = (v: unknown): any[] => (Array.isArray(v) ? v : []);
const isGoal = (v: unknown): v is Goal => GOALS.some((g) => g.key === v);
export const normalizeEmail = (name: string, raw: unknown): EmailFacts => ({ name, ...pick(FACTS, raw) });

export function normalizeImpact(raw: unknown): EmailImpact {
  const r = (raw ?? {}) as Record<string, any>;
  if (typeof r.month !== "string" || !r.current) throw new Error("admin_email_impact : réponse illisible");
  return {
    month: r.month,
    current: { ...pick(PERIOD, r.current), emails: list(r.current.emails).map((e) => normalizeEmail(String(e.name), e)) },
    previous: pick(PERIOD, r.previous),
    groups: list(r.groups).map((g) => ({ name: String(g.name), subject: String(g.subject ?? ""), segment: String(g.segment ?? ""), goal: isGoal(g.goal) ? g.goal : null })),
  };
}
export interface WeekFacts { week: string; email: EmailFacts }
export const normalizeWeeks = (name: string, raw: unknown): WeekFacts[] => list(raw).map((w) => ({ week: String(w.week), email: normalizeEmail(name, w.email) }));

/** Nom lisible et geste attendu de chaque email automatique suivi. L'ordre est celui de la page. */
const FOLLOWED: Record<string, [string, Goal]> = {
  "sitter-daily-digest": ["Gardes du jour près de chez vous", "apply"],
  "nearby-sit-alert": ["Nouvelle garde près de chez vous", "apply"],
  "nearby-daily-digest": ["Autour de vous, le résumé", "apply"],
  "onboarding-j1": ["Bienvenue, le lendemain", "publish"],
  "owner-envies-j3": ["Lettre de Jérémie, 3 jours", "publish"],
  "owner-no-sit-j21": ["Propriétaire sans annonce, 21 jours", "publish"],
  "new-message": ["Nouveau message", "reply"],
  "new-application": ["Candidature reçue", "reply"],
  "mutual-aid-weekly-digest": ["L'entraide de la semaine", "help"],
  "reactivation-d60": ["Réveil après deux mois", "visit"],
};
const OTHERS: Record<string, [string, Goal]> = {
  "alert-digest": ["Alerte de recherche", "apply"],
  "weekly-nearby-digest": ["Autour de vous, la semaine", "apply"],
  "availability-nudge": ["Les annonces du moment", "apply"],
  "sitter-encourage-candidature": ["Premier message du gardien", "apply"],
  "dormant-sitter-nudge": ["Relance du lundi du gardien", "apply"],
  "sit-invitation": ["Invitation à candidater", "apply"],
  "application-declined": ["Candidature déclinée", "apply"],
  "application-closed-listing-withdrawn": ["Annonce retirée, candidature close", "apply"],
  "owner-no-sit-j3": ["Propriétaire sans annonce, 3 jours", "publish"],
  "owner-no-sit-j10": ["Propriétaire sans annonce, 10 jours", "publish"],
  "sit-draft-reminder": ["Rappel de brouillon", "publish"],
  "sit-draft-almost-ready": ["Brouillon presque prêt", "publish"],
  "listing-unpublished-feedback": ["Annonce dépubliée, votre avis", "visit"],
  "unread-messages-reminder": ["Message à lire, rappel", "reply"],
  "first-application-received": ["Première candidature reçue", "reply"],
  "application-owner-silent": ["Candidature en attente", "reply"],
  "discussion-stalled-nudge": ["Candidature à confirmer", "reply"],
  "owner-pending-application-nudge": ["Candidature à lire, relance", "reply"],
  "owner-pending-applications-second-nudge": ["Candidature à lire, seconde relance", "reply"],
  "discover-entraide": ["Découvrir l'entraide", "help"],
  "discover-sorties": ["Découvrir les sorties", "visit"],
  "mission-help-needed": ["Un besoin près de chez vous", "help"],
  "mission-invitation": ["Invitation à donner un coup de main", "help"],
  "helper-to-guard": ["De l'entraide à la garde", "visit"],
  "reactivation-d30": ["Réveil après un mois", "visit"],
  "nudge-sitter-gallery-photo": ["Photos du gardien", "visit"],
  "nudge-missing-photo": ["Photo de profil manquante", "visit"],
  "relance-cp-manquant": ["Code postal manquant", "visit"],
  "relance-profil-incomplet": ["Profil incomplet", "visit"],
  "application-accepted": ["Candidature acceptée", "visit"],
  "sit-confirmed": ["Garde confirmée", "visit"],
  "owner-sit-unconfirmed": ["Garde à confirmer", "visit"],
  "sit-reminder-j7": ["Rappel de garde, 7 jours avant", "visit"],
  "sit-reminder-j48": ["Rappel de garde, 2 jours avant", "visit"],
  "accord-ready-for-sitter": ["Accord de garde à signer", "visit"],
  "accord-signed-by-sitter": ["Accord de garde signé", "visit"],
  "review-reminder": ["Avis après la garde", "visit"],
  "review-received": ["Avis reçu, à votre tour", "visit"],
  "invitation-trustpilot": ["Avis Trustpilot, après une activité", "inform"],
  "outing-alert": ["Nouvelle sortie", "visit"],
  "founder-personal-notice": ["Note personnelle du fondateur", "inform"],
  "dispute-resolved": ["Contestation d'avis réglée", "inform"],
  "report-resolved": ["Signalement traité", "inform"],
  "moderation-decision": ["Décision de modération", "inform"],
  "review-refused": ["Avis refusé", "inform"],
  "application-under-review": ["Candidature vue", "inform"],
  "subscription-expires-30d": ["Abonnement, fin dans 30 jours", "visit"],
  "subscription-expires-7d": ["Abonnement, fin dans 7 jours", "visit"],
  "subscription-expired": ["Abonnement terminé", "visit"],
  "identity-rejected": ["Identité à revoir", "visit"],
  "mission-response": ["Réponse à un besoin", "reply"],
  "mission-response-received": ["Réponse reçue sur un besoin", "reply"],
  "mission-response-withdrawn": ["Réponse retirée sur un besoin", "inform"],
  "mission-choose-helper": ["Choisir la personne qui aide", "visit"],
  "mission-proposal-accepted": ["Proposition d'aide acceptée", "visit"],
  "mission-proposal-declined": ["Besoin déjà pourvu, merci", "inform"],
  "mission-meetup-confirm-owner": ["Fin d'un coup de main, côté demandeur", "visit"],
  "mission-meetup-confirm-helper": ["Fin d'un coup de main, côté aidant", "visit"],
  "mission-feedback-received": ["Retour reçu après un coup de main", "visit"],
  "mission-thanks-received": ["Merci reçu après un coup de main", "visit"],
  "mission-daily-digest": ["L'entraide du jour", "help"],
  "mission-nudge-feedback": ["Donner son retour, côté demandeur", "visit"],
  "mission-nudge-feedback-helper": ["Donner son retour, côté aidant", "visit"],
  "mission-nudge-close": ["Clore un besoin", "visit"],
  "mission-nudge-no-response": ["Besoin sans réponse après une semaine", "visit"],
  "sitter-mutual-aid-invite": ["Invitation à l'entraide, gardiens", "help"],
  "discover-mutual-aid-0": ["Découvrir l'entraide, présentation", "help"],
  "discover-mutual-aid-1": ["Découvrir l'entraide, invitation", "help"],
  "discover-mutual-aid-2": ["Découvrir l'entraide, proposer", "help"],
  "cancellation-by-owner": ["Garde annulée par le propriétaire", "visit"],
  "cancellation-by-sitter": ["Garde annulée par le gardien", "visit"],
  "cancellation-review-published": ["Avis d'annulation publié", "inform"],
  "cancellation-response-published": ["Réponse à un avis d'annulation", "inform"],
  "conseils-annonce-personnalises": ["Conseils pour son annonce", "visit"],
  "conseils-publication-annonce": ["Conseils après publication", "visit"],
  "relance-piece-identite": ["Pièce d'identité manquante", "visit"],
  "referral-boost-monthly": ["Appel au partage", "visit"],
  "summer-listing-reminder": ["Rappel d'été, propriétaires", "publish"],
  "seasonal-nurture": ["Message de saison", "visit"],
  "owner-activation-nudge": ["Réveil des propriétaires", "publish"],
  "analysis-requests-digest": ["Demandes d'analyse, pour l'équipe", "inform"],
  "member-check-update": ["Suivi d'un dossier", "inform"],
  "association-call": ["Appel d'une association", "visit"],
  "application-message-restored": ["Message de candidature rétabli", "inform"],
  "application-reopened": ["Candidature rouverte", "visit"],
  "help-during-sit": ["Aide pendant la garde", "inform"],
  "affinity-completion-sitter": ["Compléter son affinité, gardien", "visit"],
  "affinity-completion-owner": ["Compléter son affinité, propriétaire", "visit"],
  "affinity-onboarding-nudge": ["Affinité, parcours interrompu", "visit"],
  "question-answer-received": ["Réponse à sa question", "visit"],
  "unsubscribe-link": ["Lien de désinscription", "inform"],
  "owner-noel-v3-pret": ["Noël, annonce prête", "publish"],
  "owner-noel-v3-photo": ["Noël, il manque la photo", "publish"],
  "owner-noel-v3-logement": ["Noël, trois questions", "publish"],
  "group-update": ["Suivi d'un groupe de sortie", "visit"],
  "group-news": ["Nouvelles d'un groupe de sortie", "visit"],
  "outing-update": ["Suivi d'une sortie", "visit"],
  "mission-question-received": ["Question sur un besoin", "reply"],
  "mission-question-answered": ["Réponse à une question", "visit"],
  "mission-response-waiting": ["Personne à choisir", "visit"],
  "mission-wave-status": ["Suivi d'un besoin", "visit"],
  "mission-auto-closed": ["Besoin clos", "inform"],
  "signup": ["Confirmer son adresse", "inform"],
  "recovery": ["Mot de passe oublié", "inform"],
  "email_change": ["Changer d'adresse email", "inform"],
  "magiclink": ["Lien de connexion", "inform"],
  "invite": ["Invitation à créer son compte", "inform"],
  "reauthentication": ["Code de confirmation", "inform"],
  "identity-verified": ["Identité vérifiée", "inform"],
  "account-deleted": ["Compte supprimé", "inform"],
  "contact-reply": ["Réponse à un message de contact", "inform"],
  "admin-personal-message": ["Message personnel à un membre", "inform"],
  "admin-signals-digest": ["Le point du matin, pour l'équipe", "inform"],
  "admin-team-alert": ["Alerte, pour l'équipe", "inform"],
  "admin-delivery-alert": ["Alerte d'envoi, pour l'équipe", "inform"],
  "content-quality-digest": ["Qualité des contenus, pour l'équipe", "inform"],
};
/** Envois à tous dont le gabarit dit déjà ce qu'on attend. Un choix de l'équipe passe devant. */
const GROUP_KNOWN: Record<string, [string, Goal | null]> = {
  "enquete-premiers-membres": ["Enquête « Sept questions »", "survey"],
  "lancement-les-cles": ["Lancement des clés", null],
  "voeux-2027": ["Vœux 2027, avec le film", "publish"],
  "voeux-2027-actifs": ["Vœux 2027, membres actifs", "publish"],
  "voeux-2027-avis": ["Vœux 2027 et avis Trustpilot", null],
  "lettre-membres-novembre": ["Lettre des fondateurs, novembre", null],
  "entraide-ligne-relance": ["Votre ligne d'entraide, relance", "visit"],
  "entraide-ligne-helps-with": ["Votre ligne d'entraide", "visit"],
  "entraide-demander-coup-de-main": ["Demander un coup de main", "help"],
  "owner-departure-question": ["Vous partez quand ?", "publish"],
  "owner-noel-2026": ["Noël, aux propriétaires", "publish"],
  "owner-noel-v3": ["Noël, aux propriétaires", "publish"],
  "owner-noel-v3-relance": ["Noël, relance aux propriétaires", "publish"],
};
/** Objectif proposé quand un envoi préparé est repris. */
export const presetGoal = (template: string | undefined): Goal | null => (template ? GROUP_KNOWN[template]?.[1] ?? null : null);

export interface ImpactLine { email: EmailFacts; label: string; goal: Goal | null; group: boolean; main: boolean }
export function lineOf(email: EmailFacts, groups: GroupSend[]): ImpactLine {
  const g = groups.find((x) => x.name === email.name);
  if (g) {
    const label = GROUP_KNOWN[g.name]?.[0] ?? g.subject;
    const where = g.segment === "tous" ? ", à tous" : "";
    return { email, label: `${label}${where}`, goal: g.goal ?? GROUP_KNOWN[g.name]?.[1] ?? (g.segment === "proximity" ? "help" : null), group: true, main: true };
  }
  const known = FOLLOWED[email.name] ?? OTHERS[email.name];
  const goal = known?.[1] ?? (familyOf({ name: email.name, group: false }) === null ? "inform" : "visit");
  return { email, label: known?.[0] ?? adminLabel(email.name), goal, group: false, main: email.name in FOLLOWED };
}
/** Lot IMP1c : un message écrit à une seule personne n'est pas une campagne. Ils tiennent en une ligne, qui s'ouvre sur leur liste. */
export const PERSONAL = "messages-une-personne";
const isPersonal = (l: ImpactLine, groups: GroupSend[]) => l.email.name.startsWith("mass:") && l.email.sent === 1 && !["tous", "proximity"].includes(groups.find((g) => g.name === l.email.name)?.segment ?? "tous");
/** Sans objectif choisi, on dit ce qui s'est passé : une annonce, une candidature, sinon l'ouverture. */
const happened = (e: EmailFacts): Goal => (e.publish > 0 ? "publish" : e.apply > 0 ? "apply" : "inform");
export function personalLines(d: Pick<EmailImpact, "groups"> & { current: { emails: EmailFacts[] } }): ImpactLine[] {
  return d.current.emails.map((e) => lineOf(e, d.groups)).filter((l) => isPersonal(l, d.groups)).map((l) => ({ ...l, goal: l.goal ?? happened(l.email) }));
}
function personalTotal(parts: ImpactLine[]): ImpactLine {
  const email = normalizeEmail(PERSONAL, Object.fromEntries(FACTS.map((k) => [k, parts.reduce((n, l) => n + l.email[k], 0)])));
  return { email, label: "Messages à une seule personne", goal: happened(email), group: false, main: false };
}
/** Les emails suivis d'abord, dans l'ordre des gestes ; les envois à tous ; le reste replié. */
export function impactLines(d: Pick<EmailImpact, "groups"> & { current: { emails: EmailFacts[] } }): { main: ImpactLine[]; others: ImpactLine[] } {
  const personal = personalLines(d);
  const alone = new Set(personal.map((l) => l.email.name));
  const all = d.current.emails.filter((e) => !alone.has(e.name)).map((e) => lineOf(e, d.groups));
  if (personal.length > 0) all.push(personalTotal(personal));
  const order = Object.keys(FOLLOWED);
  const rank = (l: ImpactLine) => (l.group ? order.length : order.indexOf(l.email.name));
  return {
    main: all.filter((l) => l.main).sort((a, b) => rank(a) - rank(b) || b.email.sent - a.email.sent),
    others: all.filter((l) => !l.main).sort((a, b) => b.email.sent - a.email.sent),
  };
}

const s = (n: number) => (n > 1 ? "s" : "");
export const share = (n: number, of: number): string => (of > 0 ? `${Math.round((n / of) * 100)} %` : "non mesuré");

export function resultText(e: EmailFacts, goal: Goal | null): string {
  if (goal === "inform" && e.sent > 0 && e.delivered === 0) return "Non mesuré";
  switch (goal) {
    case null: return "Objectif à choisir";
    case "apply": return e.apply === 0 ? "Aucune candidature" : `${fr(e.apply)} candidature${s(e.apply)}`;
    case "publish": return e.publish === 0 ? "Aucune annonce" : `${fr(e.publish)} annonce${s(e.publish)} publiée${s(e.publish)}`;
    case "reply": return e.reply === 0 ? "Aucune réponse" : `${fr(e.reply)} membre${s(e.reply)} ${e.reply > 1 ? "ont" : "a"} écrit`;
    case "help": return e.help === 0 ? "Aucun coup de main" : `${fr(e.help)} membre${s(e.help)} dans l'entraide`;
    case "survey": return e.survey === 0 ? "Aucun questionnaire" : `${fr(e.survey)} questionnaire${s(e.survey)}`;
    case "visit": return e.visit === 0 ? "Aucune visite" : `${fr(e.visit)} membre${s(e.visit)} revenu${s(e.visit)}`;
    case "inform": return `${fr(e.opened)} ouverture${s(e.opened)}`;
  }
}
export const resultCount = (e: EmailFacts, goal: Goal | null): number => (goal === null ? 0 : goal === "inform" ? e.opened : e[goal]);

const COLUMN: Record<Goal, string> = { apply: "Candidatures", publish: "Annonces", reply: "Ont écrit", help: "Entraide", survey: "Questionnaires", visit: "Revenus", inform: "" };
export const resultColumn = (goal: Goal): string => COLUMN[goal];

export function detailSentence(e: EmailFacts, goal: Goal | null, month: string): string {
  const lead = `En ${monthName(month)}, `;
  const tail = " dans les sept jours après un clic.";
  const who = (n: number) => `${fr(n)} membre${s(n)} ${n > 1 ? "ont" : "a"}`;
  if (goal === null) return "Dites ce que vous attendiez de cet envoi : la page comptera ce que les membres ont fait ensuite.";
  if (goal === "inform" && e.delivered === 0) return "Les ouvertures de cet email ne sont pas mesurées.";
  if (goal === "inform") return `${lead}${share(e.opened, e.delivered)} des emails reçus ont été ouverts.`;
  if (goal === "visit") return e.visit === 0 ? `${lead}aucun membre n'est revenu sur le site par cet email.` : `${lead}${fr(e.visit)} membre${s(e.visit)} ${e.visit > 1 ? "sont revenus" : "est revenu"} sur le site par cet email.`;
  if (resultCount(e, goal) === 0) {
    const none = { apply: "aucune candidature n'est partie", publish: "aucune annonce n'a été publiée", reply: "aucun membre n'a écrit", help: "aucun coup de main n'a été demandé ni proposé", survey: "aucun questionnaire n'a été commencé" }[goal];
    return `${lead}${none}${tail}`;
  }
  if (goal === "apply") return `${lead}${who(e.apply_people)} envoyé ${fr(e.apply)} candidature${s(e.apply)}${tail}`;
  if (goal === "publish") return `${lead}${who(e.publish_people)} publié ${fr(e.publish)} annonce${s(e.publish)}${tail}`;
  if (goal === "reply") return `${lead}${who(e.reply)} écrit${tail}`;
  if (goal === "help") return `${lead}${who(e.help)} demandé ou proposé un coup de main${tail}`;
  return `${lead}${who(e.survey)} commencé le questionnaire${tail}`;
}

/** Une part dite en mots quand elle tombe juste, en nombres sinon. */
export function headline(p: PeriodFacts): string {
  const { applications: all, applications_after: after } = p;
  if (all === 0) return p.sent === 0 ? "Aucun email parti ce mois-ci" : "Aucune candidature ce mois-ci";
  if (after === 0) return "Aucune candidature n'a suivi un clic dans un email";
  if (all >= 20) {
    const r = after / all;
    const words: [number, string][] = [[1 / 4, "Une candidature sur quatre a"], [1 / 3, "Une candidature sur trois a"], [1 / 2, "Une candidature sur deux a"], [2 / 3, "Deux candidatures sur trois ont"], [3 / 4, "Trois candidatures sur quatre ont"]];
    const hit = words.find(([v]) => Math.abs(v - r) <= 0.03);
    if (hit) return `${hit[1]} suivi un clic dans un email`;
  }
  return `${fr(after)} candidature${s(after)} sur ${fr(all)} ${after > 1 ? "ont" : "a"} suivi un clic dans un email`;
}

// Un mois est une date « AAAA-MM-01 », sans heure : aucun fuseau ne peut la décaler.
const utc = (month: string) => new Date(`${month}T00:00:00Z`);
const say = (month: string, o: Intl.DateTimeFormatOptions) => utc(month).toLocaleDateString("fr-FR", { ...o, timeZone: "UTC" });
export const monthName = (month: string): string => say(month, { month: "long" });
export const inMonth = (month: string): string => (/^[aoé]/i.test(monthName(month)) ? `d'${monthName(month)}` : `de ${monthName(month)}`);
export function monthTitle(month: string): string { const t = say(month, { month: "long", year: "numeric" }); return t.charAt(0).toUpperCase() + t.slice(1); }
export function shiftMonth(month: string, by: number): string { const d = utc(month); d.setUTCMonth(d.getUTCMonth() + by); return d.toISOString().slice(0, 10); }
const parisDay = (now: Date) => now.toLocaleDateString("en-CA", { timeZone: "Europe/Paris" });
export const currentMonth = (now = new Date()): string => `${parisDay(now).slice(0, 7)}-01`;
/** Lot IMP1b : ouvertures et clics sont relevés depuis fin juillet 2026. Août est le premier mois entier : avant, un zéro voudrait dire « non mesuré ». */
export const FIRST_MEASURED_MONTH = "2026-08-01";
/** Le mois demandé dans l'adresse, ou celui en cours si elle est illisible, à venir ou d'avant la mesure. */
export function monthFrom(param: string | null, now = new Date()): string {
  const max = currentMonth(now);
  return param && /^20\d\d-(0[1-9]|1[0-2])$/.test(param) && `${param}-01` <= max && `${param}-01` >= FIRST_MEASURED_MONTH ? `${param}-01` : max;
}
export const measured = (month: string): boolean => month >= FIRST_MEASURED_MONTH;
/** Un envoi à tous part en un jour : ses semaines vides ne disent rien. */
export const usefulWeeks = (weeks: WeekFacts[], group: boolean): WeekFacts[] => (group ? weeks.filter((w) => w.email.sent > 0 || w.email.apply > 0 || w.email.publish > 0) : weeks);
export const weekLabel = (week: string): string => say(week, { day: "numeric", month: "long" }).replace(/^1 /, "1er ");
export const weekRunning = (week: string, now = new Date()): boolean => { const end = utc(week); end.setUTCDate(end.getUTCDate() + 7); return parisDay(now) < end.toISOString().slice(0, 10); };

export function volumeText(cur: PeriodFacts, prev: PeriodFacts, month: string): string {
  const part = (p: PeriodFacts) => `${share(p.opened, p.delivered)} ouverts, ${share(p.clicked, p.delivered)} cliqués`;
  if (cur.sent === 0) return "";
  const now = `${fr(cur.sent)} email${s(cur.sent)} envoyé${s(cur.sent)} en ${monthName(month)}, ${part(cur)}.`;
  return prev.sent === 0 || !measured(shiftMonth(month, -1)) ? now : `${now} En ${monthName(shiftMonth(month, -1))} : ${fr(prev.sent)} envoyés, ${part(prev)}.`;
}
