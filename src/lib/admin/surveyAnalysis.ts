/**
 * Lot ENQ4 (22/12/2026, maquettes https://claude.ai/artifact/LoYk7RFCnpEcSWJKWY7gPL) :
 * lecture des réponses de l'enquête pour la page /admin/enquete. Règles pures :
 * la page lit admin_survey_rows (une ligne par répondant, membres et public)
 * et tout le reste se calcule ici.
 *
 * Deux garde-fous de lecture, décidés avec Jérémie :
 *  - sous MIN_READ réponses, on compte sans pourcentage et les cartes de
 *    décision attendent ;
 *  - une ligne de croisement sous MIN_READ réponses est marquée « trop peu
 *    pour conclure ».
 */
import { OTHER_CHOICE, surveyQuestions, type SurveyAnswers, type SurveyQuestion } from "@/lib/memberSurvey";

export const MIN_READ = 30;
export const READ_TARGET = 150;

export type Side = "proprio" | "gardien";
export type Source = "membres" | "public" | "tous";
export type Segment = "tous" | Side;

export interface SurveyRow {
  id: string;
  kind: "membre" | "public";
  side: Side | null;
  team: boolean;
  source: string;
  startedAt: string;
  completedAt: string | null;
  word: string | null;
  hasPublished: boolean;
  hasSat: boolean;
  answers: SurveyAnswers;
}

interface RawMember { id: string; role: string | null; team: boolean; started_at: string; completed_at: string | null; word: string | null; has_published: boolean; has_sat: boolean; answers: SurveyAnswers | null }
interface RawPublic { id: string; source: string; started_at: string; completed_at: string | null; word: string | null; answers: SurveyAnswers | null }
export interface SurveyPayload { members?: RawMember[]; public?: RawPublic[]; invited?: number }

/** Un double rôle répond aux versions propriétaire, comme dans l'enquête. */
export function sideOfRole(role: string | null | undefined): Side | null {
  if (role === "sitter") return "gardien";
  if (role === "owner" || role === "both") return "proprio";
  return null;
}

function sideOfSituation(answers: SurveyAnswers): Side | null {
  const s = answers.situation?.choice;
  if (s === "garde") return "gardien";
  if (s === "pars" || s === "deux") return "proprio";
  return null;
}

export function normalizeRows(payload: SurveyPayload | null | undefined): SurveyRow[] {
  const members = (payload?.members ?? []).map((m): SurveyRow => ({
    id: m.id, kind: "membre", side: sideOfRole(m.role), team: !!m.team, source: "membre",
    startedAt: m.started_at, completedAt: m.completed_at, word: m.word, hasPublished: !!m.has_published, hasSat: !!m.has_sat, answers: m.answers ?? {},
  }));
  const visitors = (payload?.public ?? []).map((p): SurveyRow => ({
    id: p.id, kind: "public", side: sideOfSituation(p.answers ?? {}), team: false, source: p.source || "direct",
    startedAt: p.started_at, completedAt: p.completed_at, word: p.word, hasPublished: false, hasSat: false, answers: p.answers ?? {},
  }));
  return [...members, ...visitors];
}

export interface RowFilter { source: Source; segment: Segment; withoutTeam: boolean }

export function filterRows(rows: SurveyRow[], f: RowFilter): SurveyRow[] {
  return rows.filter((r) => {
    if (f.withoutTeam && r.team) return false;
    if (f.source === "membres" && r.kind !== "membre") return false;
    if (f.source === "public" && r.kind !== "public") return false;
    if (f.segment !== "tous" && r.side !== f.segment) return false;
    return true;
  });
}

export const completedRows = (rows: SurveyRow[]): SurveyRow[] => rows.filter((r) => !!r.completedAt);

export function pct(n: number, total: number): number {
  return total > 0 ? Math.round((n * 100) / total) : 0;
}

/** « 18,2 % » : une décimale, virgule française. */
export function frPercent(n: number, total: number): string {
  if (total <= 0) return "0 %";
  return `${((n * 100) / total).toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
}

export interface Kpis { completed: number; unfinished: number; owners: number; sitters: number; invited: number; target: number; targetWidth: number; missing: number; readable: boolean }

export function kpis(rows: SurveyRow[], invited: number): Kpis {
  const done = completedRows(rows);
  return {
    completed: done.length,
    unfinished: rows.length - done.length,
    owners: done.filter((r) => r.side === "proprio").length,
    sitters: done.filter((r) => r.side === "gardien").length,
    invited,
    target: READ_TARGET,
    targetWidth: Math.min(100, pct(done.length, READ_TARGET)),
    missing: Math.max(0, READ_TARGET - done.length),
    readable: done.length >= MIN_READ,
  };
}

const PARIS_DAY = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" });

/** Réponses complètes par jour (heure de Paris), du premier au dernier jour, jours creux compris. */
export function perDay(rows: SurveyRow[]): Array<{ day: string; n: number }> {
  const counts = new Map<string, number>();
  for (const r of completedRows(rows)) {
    const day = PARIS_DAY.format(new Date(r.completedAt as string));
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  const days = [...counts.keys()].sort();
  if (days.length === 0) return [];
  const out: Array<{ day: string; n: number }> = [];
  const end = new Date(`${days[days.length - 1]}T12:00:00Z`).getTime();
  for (let t = new Date(`${days[0]}T12:00:00Z`).getTime(); t <= end; t += 86_400_000) {
    const day = new Date(t).toISOString().slice(0, 10);
    out.push({ day, n: counts.get(day) ?? 0 });
  }
  return out;
}

export interface CatalogQuestion extends SurveyQuestion { who: Segment }

/** Toutes les questions de l'enquête, une fois chacune, dans l'ordre du parcours. */
export function questionCatalog(): CatalogQuestion[] {
  const owner = surveyQuestions("owner");
  const sitter = surveyQuestions("sitter");
  const ownerCodes = new Set(owner.map((q) => q.code));
  const sitterCodes = new Set(sitter.map((q) => q.code));
  const out: CatalogQuestion[] = [];
  owner.forEach((q, i) => {
    out.push({ ...q, who: sitterCodes.has(q.code) ? "tous" : "proprio" });
    const twin = sitter[i];
    if (twin && !ownerCodes.has(twin.code)) out.push({ ...twin, who: "gardien" });
  });
  return out;
}

export interface ChoiceStat { code: string; label: string; n: number; pct: number; width: number; other: boolean; top: boolean }
export interface QuestionStat { code: string; title: string; who: Segment; total: number; showPct: boolean; rows: ChoiceStat[]; others: string[] }

export function questionStat(rows: SurveyRow[], q: CatalogQuestion): QuestionStat {
  const answered = rows.map((r) => r.answers[q.code]).filter((a): a is { choice: string; other?: string | null } => !!a);
  const total = answered.length;
  const count = (code: string) => answered.filter((a) => a.choice === code).length;
  const known = q.choices.map((c) => ({ code: c.code, label: c.label, n: count(c.code) })).sort((a, b) => b.n - a.n);
  const otherN = count(OTHER_CHOICE);
  const max = Math.max(1, otherN, ...known.map((k) => k.n));
  const showPct = total >= MIN_READ;
  const stats: ChoiceStat[] = known.map((k, i) => ({ ...k, pct: pct(k.n, total), width: pct(k.n, max), other: false, top: showPct && i === 0 && k.n > 0 }));
  if (otherN > 0) stats.push({ code: OTHER_CHOICE, label: "Autre réponse", n: otherN, pct: pct(otherN, total), width: pct(otherN, max), other: true, top: false });
  return {
    code: q.code, title: q.title, who: q.who, total, showPct, rows: stats,
    others: answered.filter((a) => a.choice === OTHER_CHOICE && a.other).map((a) => a.other as string),
  };
}

const answeredWith = (rows: SurveyRow[], code: string, choices: string[]): number =>
  rows.filter((r) => choices.includes(r.answers[code]?.choice ?? "")).length;
const answeredAny = (rows: SurveyRow[], code: string): number => rows.filter((r) => !!r.answers[code]).length;

function topChoice(rows: SurveyRow[], q: CatalogQuestion | undefined): { label: string; pct: number } | null {
  if (!q) return null;
  const stat = questionStat(rows, q);
  const first = stat.rows.find((r) => !r.other);
  return first && first.n > 0 ? { label: first.label, pct: first.pct } : null;
}

export interface DecisionCard { tag: string; head: string; body: string; src: string; ready: boolean }

/** Les trois décisions de la revue du site du 22/12/2026 que l'enquête doit éclairer. */
export function decisions(rows: SurveyRow[]): DecisionCard[] {
  const done = completedRows(rows);
  const cat = questionCatalog();
  const byCode = (code: string) => cat.find((q) => q.code === code);
  const waiting = (tag: string, body: string, src: string): DecisionCard => ({ tag, head: `Lecture à ${MIN_READ} réponses`, body, src, ready: false });

  const exTotal = answeredAny(done, "echange");
  const exYes = answeredWith(done, "echange", ["tout_de_suite", "apres_connaissance"]);
  const exNow = answeredWith(done, "echange", ["tout_de_suite"]);
  const svTotal = answeredAny(done, "service_2027");
  const services = offerDemand(done);
  const rankOf = (code: string) => services.findIndex((s) => s.code === code) + 1;
  const ordinal = ["premier", "deuxième", "troisième", "quatrième"];

  const sitters = done.filter((r) => r.side === "gardien");
  const lendTotal = answeredAny(sitters, "pret_logement");
  const lendYes = answeredWith(sitters, "pret_logement", ["oui", "oui_choisi", "oui_bailleur"]);

  const owners = done.filter((r) => r.side === "proprio");
  const ownerBrake = topChoice(owners, byCode("frein_proprio"));
  const sitterBrake = topChoice(sitters, byCode("frein_gardien"));

  return [
    exTotal >= MIN_READ
      ? { tag: "ÉCHANGE DE MAISONS", head: `${pct(exYes, exTotal)} % sont tentés`, body: `${exYes} répondants sur ${exTotal}, dont ${exNow} « tout de suite ». Service de 2027 : ${ordinal[rankOf("echange") - 1] ?? "non classé"} choix (${pct(services.find((s) => s.code === "echange")?.n ?? 0, svTotal)} %).`, src: "Questions « échange » et « service 2027 »", ready: true }
      : waiting("ÉCHANGE DE MAISONS", "La page affichera la part des répondants tentés par l'échange et son rang parmi les services de 2027.", "Questions « échange » et « service 2027 »"),
    lendTotal >= MIN_READ
      ? { tag: "MAISON LIBRE PENDANT UN DÉPART", head: `${pct(lendYes, lendTotal)} % des gardiens prêteraient leur logement`, body: `${lendYes} gardiens sur ${lendTotal}. Service de 2027 : ${ordinal[rankOf("maison_libre") - 1] ?? "non classé"} choix (${pct(services.find((s) => s.code === "maison_libre")?.n ?? 0, svTotal)} %).`, src: "Questions « prêt du logement » et « service 2027 »", ready: true }
      : waiting("MAISON LIBRE PENDANT UN DÉPART", "La page affichera la part des gardiens prêts à prêter leur logement et le rang du service « maison libre ».", "Questions « prêt du logement » et « service 2027 »"),
    owners.length >= MIN_READ && sitters.length >= MIN_READ && ownerBrake && sitterBrake
      ? { tag: "PREMIER FREIN À LEVER", head: "Le frein cité en premier, par rôle", body: `Propriétaires : ${ownerBrake.label.toLowerCase()} (${ownerBrake.pct} %). Gardiens : ${sitterBrake.label.toLowerCase()} (${sitterBrake.pct} %).`, src: "Questions « frein », deux versions", ready: true }
      : waiting("PREMIER FREIN À LEVER", "La page affichera le frein cité en premier par les propriétaires, puis par les gardiens.", "Questions « frein », deux versions"),
  ];
}

export const OFFERS: Array<{ code: string; name: string; short: string }> = [
  { code: "echange", name: "Échange de maisons entre membres", short: "Échange" },
  { code: "assurance", name: "Assurance incluse pendant la garde", short: "Assurance" },
  { code: "visites", name: "Visites à domicile pour les animaux", short: "Visites" },
  { code: "maison_libre", name: "Maison libre pendant un départ, même sans animaux", short: "Maison libre" },
];

/** Les quatre services classés par nombre de choix à la question « service 2027 ». */
export function offerDemand(rows: SurveyRow[]): Array<{ code: string; name: string; short: string; n: number }> {
  return OFFERS.map((o) => ({ ...o, n: answeredWith(rows, "service_2027", [o.code]) })).sort((a, b) => b.n - a.n);
}

const MOTIF_LABEL: Record<string, string> = {
  garde_maison: "faire garder leur maison",
  voyager: "voyager",
  garder_animaux: "garder des animaux",
  coup_de_main: "un coup de main",
  rencontrer: "rencontrer du monde",
};
const FORMULE_LABEL: Record<string, string> = { adhesion: "Adhésion à l'année", usage: "Paiement à chaque utilisation", gratuit: "Gratuit" };

export interface OfferCard { rank: number; code: string; name: string; pct: number; width: number; lines: Array<{ k: string; v: string }> }

/**
 * Une fiche par offre candidate : demande, profil, frein levé, offre en face,
 * taille projetée sur les membres invités, formule préférée quand la question
 * sur le prix a des réponses. `rows` : réponses complètes de la source lue.
 */
export function offerCards(rows: SurveyRow[], invited: number): OfferCard[] {
  const total = answeredAny(rows, "service_2027");
  const ranked = offerDemand(rows);
  const max = Math.max(1, ...ranked.map((r) => r.n));
  const owners = rows.filter((r) => r.side === "proprio");
  const sitters = rows.filter((r) => r.side === "gardien");
  const share = (group: SurveyRow[], code: string, choices: string[]) => {
    const t = answeredAny(group, code);
    return { n: answeredWith(group, code, choices), t, p: pct(answeredWith(group, code, choices), t) };
  };
  const facing: Record<string, () => string> = {
    echange: () => {
      const lend = share(sitters, "pret_logement", ["oui", "oui_choisi", "oui_bailleur"]);
      const keep = share(owners, "garder_ailleurs", ["oui"]);
      return `${lend.n} gardiens sur ${lend.t} prêteraient leur logement, ${keep.n} propriétaires garderaient ailleurs volontiers.`;
    },
    assurance: () => "Dépend d'un assureur partenaire : hors du champ de l'enquête.",
    visites: () => `${answeredWith(rows, "motif", ["garder_animaux"])} répondants inscrits pour garder des animaux par plaisir.`,
    maison_libre: () => `${owners.length} propriétaires répondants, dont ${owners.filter((r) => r.hasPublished).length} ont déjà publié une annonce.`,
  };
  const brake: Record<string, () => string> = {
    echange: () => { const s = share(sitters, "frein_gardien", ["loin"]); return `« Les gardes sont loin de chez moi » (${s.p} % des gardiens).`; },
    assurance: () => { const s = share(owners, "frein_proprio", ["inconnu"]); return `« Laisser entrer quelqu'un que je connais peu » (${s.p} % des propriétaires).`; },
    visites: () => { const s = share(owners, "frein_proprio", ["animaux"]); return `« Le bien-être de mes animaux en mon absence » (${s.p} % des propriétaires).`; },
    maison_libre: () => { const s = share(sitters, "frein_gardien", ["dates"]); return `« Les dates tombent mal » (${s.p} % des gardiens) : plus de maisons, plus de dates.`; },
  };
  return ranked.map((o, i) => {
    const choosers = rows.filter((r) => r.answers.service_2027?.choice === o.code);
    // Profil : la raison d'inscription dont les répondants choisissent le plus cette offre.
    const motifs = Object.keys(MOTIF_LABEL)
      .map((m) => { const group = rows.filter((r) => r.answers.motif?.choice === m && r.answers.service_2027); return { m, t: group.length, p: pct(group.filter((r) => r.answers.service_2027?.choice === o.code).length, group.length) }; })
      .filter((x) => x.t >= MIN_READ)
      .sort((a, b) => b.p - a.p);
    const lines: Array<{ k: string; v: string }> = [
      { k: "DEMANDE", v: `${o.n} répondants sur ${total}.` },
      { k: "QUI", v: motifs[0] ? `Venus pour ${MOTIF_LABEL[motifs[0].m]} : ${motifs[0].p} % d'entre eux la choisissent.` : `Profil lisible à partir de ${MIN_READ} réponses par raison d'inscription.` },
      { k: "FREIN LEVÉ", v: brake[o.code]() },
      { k: "OFFRE EN FACE", v: facing[o.code]() },
      { k: "TAILLE", v: invited > 0 ? `Environ ${Math.round((o.n / Math.max(1, total)) * invited / 5) * 5} membres sur les ${invited.toLocaleString("fr-FR")} invités, par projection.` : "Projection disponible après un envoi aux membres." },
    ];
    const priced = choosers.filter((r) => r.answers.formule);
    if (priced.length >= MIN_READ) {
      const best = Object.keys(FORMULE_LABEL).map((f) => ({ f, n: priced.filter((r) => r.answers.formule?.choice === f).length })).sort((a, b) => b.n - a.n)[0];
      lines.push({ k: "FORMULE PRÉFÉRÉE", v: `${FORMULE_LABEL[best.f]} pour ${pct(best.n, priced.length)} % (${priced.length} réponses à la question sur le prix).` });
    }
    return { rank: i + 1, code: o.code, name: o.name, pct: pct(o.n, total), width: pct(o.n, max), lines };
  });
}

export interface CrossRow { label: string; n: number; thin: boolean; cells: Array<{ pct: number; top: boolean }> }
export interface CrossTable { columns: string[]; rows: CrossRow[] }

function cross(groups: Array<{ label: string; rows: SurveyRow[] }>, code: string, cols: Array<{ code: string; label: string }>): CrossTable {
  return {
    columns: cols.map((c) => c.label),
    rows: groups.map((g) => {
      const answered = g.rows.filter((r) => cols.some((c) => c.code === r.answers[code]?.choice));
      const counts = cols.map((c) => answered.filter((r) => r.answers[code]?.choice === c.code).length);
      const max = Math.max(...counts);
      return { label: g.label, n: answered.length, thin: answered.length < MIN_READ, cells: counts.map((n) => ({ pct: pct(n, answered.length), top: n > 0 && n === max })) };
    }),
  };
}

/** Service choisi selon la raison de l'inscription. */
export function crossMotifService(rows: SurveyRow[]): CrossTable {
  const labels: Record<string, string> = { garde_maison: "Faire garder ma maison", voyager: "Voyager", garder_animaux: "Garder des animaux", coup_de_main: "Coup de main", rencontrer: "Rencontrer du monde" };
  return cross(Object.keys(labels).map((m) => ({ label: labels[m], rows: rows.filter((r) => r.answers.motif?.choice === m) })), "service_2027", OFFERS.map((o) => ({ code: o.code, label: o.short })));
}

/** Envie d'échange selon ce que le membre a déjà fait sur le site (profil lu en base). */
export function crossBehaviourExchange(rows: SurveyRow[]): CrossTable {
  const members = rows.filter((r) => r.kind === "membre");
  const owners = members.filter((r) => r.side === "proprio");
  const sitters = members.filter((r) => r.side === "gardien");
  return cross([
    { label: "A publié une annonce", rows: owners.filter((r) => r.hasPublished) },
    { label: "Propriétaire sans annonce", rows: owners.filter((r) => !r.hasPublished) },
    { label: "A déjà gardé", rows: sitters.filter((r) => r.hasSat) },
    { label: "Gardien sans garde", rows: sitters.filter((r) => !r.hasSat) },
  ], "echange", [
    { code: "tout_de_suite", label: "Tout de suite" },
    { code: "apres_connaissance", label: "Après connaissance" },
    { code: "garde_simple", label: "Garde simple" },
    { code: "passe", label: "Passe" },
  ]);
}

export interface CompareRow { name: string; members: number; visitors: number; gap: string }

/** Membres et public, service par service. Lisible quand les deux côtés atteignent MIN_READ. */
export function compareSources(members: SurveyRow[], visitors: SurveyRow[]): { ready: boolean; membersTotal: number; visitorsTotal: number; rows: CompareRow[] } {
  const mt = answeredAny(members, "service_2027");
  const vt = answeredAny(visitors, "service_2027");
  return {
    ready: mt >= MIN_READ && vt >= MIN_READ,
    membersTotal: mt,
    visitorsTotal: vt,
    rows: OFFERS.map((o) => {
      const m = pct(answeredWith(members, "service_2027", [o.code]), mt);
      const v = pct(answeredWith(visitors, "service_2027", [o.code]), vt);
      const d = m - v;
      return { name: o.short, members: m, visitors: v, gap: d === 0 ? "Même part des deux côtés" : `${Math.abs(d)} point${Math.abs(d) > 1 ? "s" : ""} de plus ${d > 0 ? "chez les membres" : "dans le public"}` };
    }),
  };
}

/** Lecture en phrases, calculée : chaque phrase cite ses chiffres. */
export function readingSentences(members: SurveyRow[], visitors: SurveyRow[]): string[] {
  const out: string[] = [];
  const total = answeredAny(members, "service_2027");
  if (total < MIN_READ) return out;
  const ranked = offerDemand(members);
  out.push(`« ${ranked[0].name} » arrive en tête chez les membres (${pct(ranked[0].n, total)} %), devant « ${ranked[1].name} » (${pct(ranked[1].n, total)} %).`);
  const sitters = members.filter((r) => r.side === "gardien");
  const lendT = answeredAny(sitters, "pret_logement");
  if (lendT >= MIN_READ) out.push(`${answeredWith(sitters, "pret_logement", ["oui", "oui_choisi", "oui_bailleur"])} gardiens sur ${lendT} prêteraient leur logement pendant une garde.`);
  const cmp = compareSources(members, visitors);
  if (cmp.ready) {
    const publicTop = offerDemand(visitors)[0];
    out.push(publicTop.code === ranked[0].code
      ? `Le public place le même service en tête (${pct(publicTop.n, cmp.visitorsTotal)} %).`
      : `Dans le public, l'ordre change : « ${publicTop.name} » passe en tête (${pct(publicTop.n, cmp.visitorsTotal)} %).`);
  }
  return out;
}

const csvCell = (v: string): string => (/[";\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** Export : une ligne par répondant, une colonne par question, sans nom ni email. */
export function toCsv(rows: SurveyRow[]): string {
  const cat = questionCatalog();
  const extra = ["rapport", "situation", "formule"];
  const codes = [...extra.slice(0, 2), ...cat.map((q) => q.code), extra[2]];
  const label = (code: string, choice: string) => cat.find((q) => q.code === code)?.choices.find((c) => c.code === choice)?.label ?? choice;
  const header = ["repondant", "origine", "source", "role", "equipe", "a_publie", "a_garde", "commence_le", "termine_le", ...codes, "mot"];
  const lines = rows.map((r) => [
    r.id.slice(0, 8), r.kind, r.source, r.side ?? "", r.team ? "oui" : "non", r.hasPublished ? "oui" : "non", r.hasSat ? "oui" : "non",
    r.startedAt, r.completedAt ?? "",
    ...codes.map((c) => { const a = r.answers[c]; return a ? (a.choice === OTHER_CHOICE ? `Autre : ${a.other ?? ""}` : label(c, a.choice)) : ""; }),
    r.word ?? "",
  ].map((v) => csvCell(String(v))).join(";"));
  return `\uFEFF${[header.join(";"), ...lines].join("\r\n")}`;
}
