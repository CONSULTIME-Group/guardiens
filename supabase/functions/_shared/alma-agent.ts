/**
 * Lot ALM6 (25/12/2026, « surtout à la transformer en agent » de Jérémie) :
 * Alma cherche et prépare avant de répondre.
 *
 * Un premier appel au modèle choisit, dans une liste fermée, les outils
 * utiles à la demande. Le serveur les exécute, rend le résultat au modèle,
 * qui peut enchaîner (trois tours au plus). La réponse écrite vient ensuite,
 * par le chemin habituel d'Alma, avec tous ses contrôles.
 *
 * Deux familles d'outils, rien d'autre :
 *  - lire : annonces ouvertes, sorties, coups de main, nom des conversations ;
 *  - préparer : une carte que le membre relit et touche. Aucun outil n'écrit
 *    en base, n'envoie de message ni ne publie.
 *
 * Lectures et appels au modèle sont injectés, testé par vitest.
 */
import { foldText } from "./alma-site-knowledge.ts";
import { haversineKm } from "./far-listing.ts";
import { almaModelOptions } from "./alma-integrity.ts";

export const AGENT_FLAG = "alma_agent";
export const AGENT_MAX_STEPS = 3;
export const AGENT_MAX_TASKS = 3;
export const AGENT_MAX_RESULTS = 4;
/** Un appel au plus long, et tout le travail de l'agent. */
export const AGENT_CALL_TIMEOUT_MS = 8_000;
export const AGENT_DEADLINE_MS = 14_000;

/* ------------------------------ Contrat ------------------------------ */

export interface AgentResult {
  kind: "garde" | "sortie" | "coup_de_main" | "conversation";
  title: string;
  detail: string | null;
  path: string;
}

/** Gestes déjà en place dans la conversation (lots ALM4 et ALM5). */
export type AgentGesture = "disponible" | "alertes" | "annonce" | "invitation";
export type AgentTaskKind = "sortie" | "coup_de_main" | "garde" | AgentGesture;

export interface AgentTask {
  kind: AgentTaskKind;
  title: string;
  /** Ce que la carte montre à relire, une ligne par point. */
  lines: string[];
  path: string;
}

export interface AgentOutcome {
  results: AgentResult[];
  tasks: AgentTask[];
  /** Compte rendu de chaque outil, donné au modèle qui écrit la réponse. */
  notes: string[];
  tools: string[];
  steps: number;
}

export const emptyOutcome = (): AgentOutcome => ({ results: [], tasks: [], notes: [], tools: [], steps: 0 });
export const agentActed = (o: AgentOutcome | null): o is AgentOutcome => !!o && o.tools.length > 0;

/* ------------------------------ Lectures ------------------------------ */

export interface AgentSit {
  id: string;
  slug: string | null;
  title: string | null;
  city: string | null;
  country: string | null;
  departement_code: string | null;
  start_date: string | null;
  end_date: string | null;
  species: string[];
  distance_km: number | null;
}
export interface AgentMoment { kind: "sortie" | "coup_de_main"; title: string; city: string | null; postal_code: string | null; when: string | null; path: string }
export interface AgentThread { id: string; first_name: string; last_message_at: string | null }
export interface Departement { code: string; nom: string; nom_region: string }

export interface AgentReaders {
  sits: () => Promise<AgentSit[]>;
  moments: () => Promise<AgentMoment[]>;
  threads: () => Promise<AgentThread[]>;
}

export interface AgentContext {
  today: string;
  activeRole: "owner" | "sitter";
  accountRole: "owner" | "sitter" | "both" | null;
  city: string | null;
  departement: string | null;
  departements: Departement[];
  /** Annonces en ligne du membre. */
  ownSits: Array<{ id: string; title: string | null }>;
  completion: number | null;
  /** Garde de l'invitation ouverte la plus récente. */
  openInvitationSitId: string | null;
}

/* ------------------------------- Outils ------------------------------- */

/** Activité, catégorie du formulaire et titre par défaut (src/lib/outings.ts). */
export const AGENT_ACTIVITIES: Record<string, { category: string; activity: string; title: string }> = {
  belote: { category: "jeux", activity: "belote", title: "Une belote au chaud" },
  tarot: { category: "jeux", activity: "tarot", title: "Une partie de tarot" },
  echecs: { category: "jeux", activity: "echecs", title: "Une partie d'échecs" },
  jeux_de_societe: { category: "jeux", activity: "jeux_societe", title: "Une soirée jeux de société" },
  petanque: { category: "jeux", activity: "petanque", title: "Une partie de pétanque" },
  randonnee: { category: "balades", activity: "randonnee", title: "Une randonnée à plusieurs" },
  balade: { category: "balades", activity: "marche", title: "Une balade à plusieurs" },
  balade_poussette: { category: "balades", activity: "marche", title: "Un tour en poussette entre parents" },
  balade_chiens: { category: "chiens", activity: "balade_chiens", title: "Une balade avec nos chiens" },
  velo: { category: "velo", activity: "velo", title: "Un tour à vélo" },
  course_a_pied: { category: "velo", activity: "course", title: "Un footing à plusieurs" },
  jardinage: { category: "jardin", activity: "jardinage", title: "Un moment au jardin" },
  repas_partage: { category: "repas", activity: "repas_partage", title: "Un repas partagé" },
  cuisine: { category: "repas", activity: "cuisine", title: "On cuisine ensemble" },
  cinema: { category: "culture", activity: "cinema", title: "Une séance de cinéma" },
  visite: { category: "culture", activity: "visite", title: "Une visite à plusieurs" },
  atelier: { category: "ateliers", activity: "bricolage", title: "Un atelier entre membres" },
  autre: { category: "autre", activity: "", title: "Une sortie à plusieurs" },
};
const SPECIES = ["chien", "chat", "cheval", "ferme", "nac"] as const;

const fn = (name: string, description: string, properties: Record<string, unknown>, required: string[] = []) => ({
  type: "function" as const,
  function: { name, description, parameters: { type: "object", properties, required, additionalProperties: false } },
});
const str = (description: string) => ({ type: "string", description });

/** Outils offerts selon l'espace actif : un gardien et un propriétaire ne préparent pas la même chose. */
export function agentTools(ctx: AgentContext) {
  const sitterSide = ctx.activeRole === "sitter";
  const tools = [
    fn("chercher_moments", "Cherche les sorties à venir et les demandes de coup de main ouvertes.", {
      type: { type: "string", enum: ["sortie", "coup_de_main", "tout"] },
      lieu: str("Ville, département ou région. Vide : partout."),
    }, ["type"]),
    fn("trouver_conversation", "Retrouve la conversation du membre avec une personne, par son prénom. Le contenu des messages reste privé.", {
      prenom: str("Prénom cité par le membre"),
    }, ["prenom"]),
    fn("preparer_sortie", "Prépare une sortie que le membre veut proposer. Il la relit et la publie lui-même.", {
      activite: { type: "string", enum: Object.keys(AGENT_ACTIVITIES) },
      titre: str("Titre court et concret, 60 caractères au plus"),
      description: str("Deux phrases chaleureuses à la première personne, avec les seuls faits donnés par le membre"),
      jour: str("AAAA-MM-JJ, seulement si le membre a donné un jour"),
      heure: str("HH:MM, seulement si le membre a donné une heure"),
      lieu: { type: "string", enum: ["chez_moi", "lieu_public", "en_ligne"], description: "Seulement si le membre l'a dit" },
      places: { type: "integer", description: "Nombre total de personnes, organisateur compris, si le membre l'a dit" },
    }, ["activite", "titre", "description"]),
    fn("preparer_coup_de_main", "Prépare une demande d'aide ponctuelle (courses, jardin, trajet, meuble). Il la relit et la publie lui-même.", {
      titre: str("Titre court, 60 caractères au plus"),
      description: str("Deux phrases à la première personne, avec les seuls faits donnés par le membre"),
    }, ["titre", "description"]),
    fn("preparer_garde", "Prépare l'annonce de garde du membre qui s'absente de chez lui, ou qui ouvre sa maison pendant qu'il garde ailleurs.", {
      debut: str("AAAA-MM-JJ, seulement si donné"),
      fin: str("AAAA-MM-JJ, seulement si donné"),
      titre: str("Titre court, 60 caractères au plus"),
    }),
  ];
  if (sitterSide) {
    tools.push(
      fn("chercher_gardes", "Cherche parmi toutes les annonces de garde ouvertes.", {
        lieu: str("Ville, département ou région. Vide : partout."),
        debut: str("AAAA-MM-JJ, début de la période où le membre est libre"),
        fin: str("AAAA-MM-JJ, fin de cette période"),
        animal: { type: "string", enum: [...SPECIES] },
        pres_de_chez_moi: { type: "boolean", description: "Vrai si le membre cherche autour de chez lui" },
      }),
      fn("regler_alerte", "Affiche le réglage de l'alerte qui prévient des nouvelles gardes.", {}),
      fn("se_rendre_disponible", "Affiche le bouton qui rend le gardien disponible.", {}),
    );
    if (ctx.openInvitationSitId) tools.push(fn("repondre_invitation", "Affiche un mot prêt pour décliner l'invitation reçue.", {}));
  }
  if (ctx.ownSits.length) {
    tools.push(fn("retirer_annonce", "Affiche le choix entre mettre son annonce en brouillon et la supprimer.", {
      annonce: { type: "string", enum: ctx.ownSits.map((s) => s.id), description: ctx.ownSits.map((s) => `${s.id} : ${s.title ?? "sans titre"}`).join(" ; ") },
    }));
  }
  return tools;
}

/** Consigne de l'étape agent : courte, elle ne parle jamais au membre. */
export function agentPrompt(ctx: AgentContext): string {
  const day = new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${ctx.today}T12:00:00Z`));
  return [
    "Tu prépares le travail d'Alma, l'assistante de Guardiens (garde de maison et d'animaux, sorties, coups de main entre membres). Tu ne parles pas au membre : tu choisis les outils utiles à sa demande.",
    `Aujourd'hui : ${day} (${ctx.today}). Le membre est dans son espace ${ctx.activeRole === "owner" ? "propriétaire" : "gardien"}${ctx.city ? `, il habite ${ctx.city}` : ""}.`,
    "Appelle un outil quand le membre veut trouver, organiser ou régler quelque chose. Plusieurs demandes dans un message : un outil pour chacune.",
    "Une question sur le fonctionnement du site, un bonjour, une confidence, une émotion ou une plainte n'appelle aucun outil : réponds seulement RIEN.",
    "Une envie dite clairement (« une belote samedi chez moi ») se prépare tout de suite. Une simple hésitation n'appelle aucun outil.",
    "Tu n'inventes ni date, ni heure, ni lieu, ni nombre : un renseignement absent reste absent.",
    "Une précision sur une préparation précédente (« plutôt dimanche ») : refais la préparation complète avec ce changement.",
    "Convertis les jours cités (« samedi ») en date à venir.",
    "Une recherche vide peut être élargie une fois : même demande, sans le lieu ou sans les dates.",
    "La garde d'enfants, la vente et le travail payé n'ont pas d'outil : RIEN.",
    "Quand tout est fait, réponds RIEN.",
  ].join("\n");
}

/* ------------------------------ Nettoyage ------------------------------ */

export function cleanText(raw: unknown, max: number): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/<[^>]*>/g, "").replace(/[<>]/g, "").replace(/[\u2014\u2013]/g, ",")
    // deno-lint-ignore no-control-regex
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/https?:\/\/\S+|\S+@\S+\.\S+|(?:\+33|0)\s?[1-9](?:[\s.-]?\d{2}){4}/gi, "")
    .replace(/\bvoisin(?:e|s|es)?\b/gi, "membre du coin")
    .replace(/\s+/g, " ").trim().slice(0, max).trim();
}

export function isoDay(raw: unknown, today: string): string | null {
  if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const d = new Date(`${raw}T12:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== raw || raw < today) return null;
  return raw > `${Number(today.slice(0, 4)) + 2}${today.slice(4)}` ? null : raw;
}

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export function dayFr(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${d === 1 ? "1er" : d} ${MONTHS[m - 1]} ${y}`;
}
export function weekdayFr(iso: string): string {
  const w = new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", weekday: "long" }).format(new Date(`${iso}T12:00:00Z`));
  return `${w.charAt(0).toUpperCase()}${w.slice(1)} ${dayFr(iso)}`;
}
/** « du 1er au 8 mars 2027 », « du 28 février au 3 mars 2027 ». */
function datesFr(a: string | null, b: string | null): string | null {
  if (!a) return b ? `jusqu'au ${dayFr(b)}` : null;
  if (!b) return `à partir du ${dayFr(a)}`;
  const from = dayFr(a).split(" ");
  const keep = a.slice(0, 7) === b.slice(0, 7) ? 1 : a.slice(0, 4) === b.slice(0, 4) ? 2 : 3;
  return `du ${from.slice(0, keep).join(" ")} au ${dayFr(b)}`;
}
/** « BIDART » se lit « Bidart ». */
const cityFr = (c: string | null) => (c && c === c.toUpperCase() ? c.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (m) => m.toUpperCase()) : c);

const query = (base: string, params: Record<string, string | number | null | undefined>): string => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== null && v !== undefined && v !== "") q.set(k, String(v));
  return `${base}?${q.toString()}`;
};

/* ------------------------------- Lieux ------------------------------- */

const compact = (s: string) => foldText(s).replace(/[^a-z0-9]+/g, " ").trim();
const PLACE_NOISE = /^(?:en|a|au|aux|dans|le|la|les|l|du|de|des|vers|pres|autour|cote|departement|region)\s+/;
export function normalizePlace(raw: unknown): string {
  let p = compact(typeof raw === "string" ? raw : "");
  while (PLACE_NOISE.test(p)) p = p.replace(PLACE_NOISE, "");
  return p;
}

/** Codes de département désignés par un nom de département ou de région, vide pour une ville. */
export function departementsNamed(place: string, all: Departement[]): string[] {
  if (/^(?:\d{2,3}|2a|2b)$/.test(place)) return [place.toUpperCase()];
  const byDep = all.filter((d) => compact(d.nom) === place);
  if (byDep.length) return byDep.map((d) => d.code);
  return all.filter((d) => compact(d.nom_region) === place).map((d) => d.code);
}

function placeMatches(place: string, codes: string[], row: { city: string | null; departement_code?: string | null; postal_code?: string | null }): boolean {
  if (codes.length) {
    const dep = row.departement_code ?? (row.postal_code ? (/^9[78]/.test(row.postal_code) ? row.postal_code.slice(0, 3) : row.postal_code.slice(0, 2)) : null);
    return !!dep && codes.includes(dep.toUpperCase());
  }
  const city = compact(row.city ?? "");
  return !!city && (city === place || city.startsWith(`${place} `));
}

/* ------------------------------ Exécution ------------------------------ */

const speciesGroup = (s: string): string => {
  const f = foldText(s);
  if (/chien|dog/.test(f)) return "chien";
  if (/chat|cat/.test(f)) return "chat";
  if (/cheva|horse|equid|poney|ane/.test(f)) return "cheval";
  if (/poule|ferme|farm|chevre|mouton|canard|oie|cochon/.test(f)) return "ferme";
  return "nac";
};

async function searchSits(args: Record<string, unknown>, ctx: AgentContext, read: AgentReaders): Promise<{ results: AgentResult[]; note: string }> {
  const place = normalizePlace(args.lieu);
  const codes = place ? departementsNamed(place, ctx.departements) : [];
  const from = isoDay(args.debut, ctx.today);
  const to = isoDay(args.fin, ctx.today);
  const animal = SPECIES.includes(args.animal as typeof SPECIES[number]) ? String(args.animal) : null;
  const near = args.pres_de_chez_moi === true;
  const all = await read.sits();
  let rows = all.filter((s) => (!place || placeMatches(place, codes, s))
    && (!animal || s.species.some((x) => speciesGroup(x) === animal))
    // La garde tient dans la période où le membre est libre.
    && (!from || (s.start_date ?? "") >= from) && (!to || (s.end_date ?? "9999") <= to));
  if (near && !place) rows = rows.filter((s) => s.distance_km !== null && s.distance_km <= 100);
  rows = [...rows].sort((a, b) => (near || !from ? (a.distance_km ?? 99999) - (b.distance_km ?? 99999) : 0) || (a.start_date ?? "").localeCompare(b.start_date ?? ""));
  const criteria = [place ? `lieu ${String(args.lieu).slice(0, 60)}` : near ? "à 100 km de chez lui" : "partout", datesFr(from, to), animal].filter(Boolean).join(", ");
  if (!rows.length) return { results: [], note: `Recherche de gardes (${criteria}) : aucune annonce ouverte. ${all.length} annonces ouvertes en tout.` };
  const results = rows.slice(0, AGENT_MAX_RESULTS).map((s): AgentResult => ({
    kind: "garde",
    title: cleanText(s.title, 90) || "Annonce de garde",
    detail: [cityFr(s.city), datesFr(s.start_date, s.end_date), s.distance_km !== null ? `à ${Math.max(1, Math.round(s.distance_km))} km environ` : null].filter(Boolean).join(", ") || null,
    path: `/sits/${s.id}`,
  }));
  return { results, note: `Recherche de gardes (${criteria}) : ${rows.length} trouvée${rows.length > 1 ? "s" : ""}. ${results.map((r) => `« ${r.title} », ${r.detail ?? ""}`).join(" ; ")}` };
}

async function searchMoments(args: Record<string, unknown>, ctx: AgentContext, read: AgentReaders): Promise<{ results: AgentResult[]; note: string }> {
  const type = args.type === "sortie" || args.type === "coup_de_main" ? args.type : null;
  const place = normalizePlace(args.lieu);
  const codes = place ? departementsNamed(place, ctx.departements) : [];
  const rows = (await read.moments()).filter((m) => (!type || m.kind === type) && (!place || placeMatches(place, codes, m)));
  const what = type === "sortie" ? "Sorties à venir" : type === "coup_de_main" ? "Coups de main demandés" : "Sorties et coups de main";
  if (!rows.length) return { results: [], note: `${what}${place ? ` (${String(args.lieu).slice(0, 60)})` : ""} : rien d'ouvert. Le membre peut proposer le premier.` };
  const results = rows.slice(0, AGENT_MAX_RESULTS).map((m): AgentResult => ({
    kind: m.kind, title: cleanText(m.title, 90), detail: [cityFr(m.city), m.when ? dayFr(m.when) : null].filter(Boolean).join(", ") || null, path: m.path,
  }));
  return { results, note: `${what} : ${rows.length}. ${results.map((r) => `« ${r.title} », ${r.detail ?? ""}`).join(" ; ")}` };
}

async function findThread(args: Record<string, unknown>, read: AgentReaders): Promise<{ results: AgentResult[]; note: string }> {
  const name = compact(cleanText(args.prenom, 40));
  if (name.length < 2) return { results: [], note: "Aucun prénom donné." };
  const rows = (await read.threads()).filter((t) => compact(t.first_name) === name);
  if (!rows.length) return { results: [], note: `Aucune conversation avec une personne prénommée ${cleanText(args.prenom, 40)}.` };
  const results = rows.slice(0, AGENT_MAX_RESULTS).map((t): AgentResult => ({
    kind: "conversation", title: `Votre conversation avec ${t.first_name}`, detail: t.last_message_at ? `Dernier message le ${dayFr(t.last_message_at)}` : null, path: `/messages?c=${t.id}`,
  }));
  return { results, note: `Conversation retrouvée avec ${rows[0].first_name}. Le contenu des messages reste privé, tu ne l'as pas lu.` };
}

const PLACE_LABEL: Record<string, { value: string; label: string }> = {
  chez_moi: { value: "home", label: "Chez vous" },
  lieu_public: { value: "public", label: "Dans un lieu public, à préciser" },
  en_ligne: { value: "online", label: "En ligne" },
};

function prepareOuting(args: Record<string, unknown>, ctx: AgentContext): AgentTask {
  const a = AGENT_ACTIVITIES[String(args.activite)] ?? AGENT_ACTIVITIES.autre;
  const title = cleanText(args.titre, 60) || a.title;
  const day = isoDay(args.jour, ctx.today);
  const time = typeof args.heure === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(args.heure) ? args.heure : null;
  const place = PLACE_LABEL[String(args.lieu)] ?? null;
  const seats = Number.isInteger(args.places) && Number(args.places) >= 2 && Number(args.places) <= 20 ? Number(args.places) : null;
  return {
    kind: "sortie",
    title,
    lines: [
      [day ? weekdayFr(day) : "Jour à choisir", time ? time.replace(":", " h ").replace(" h 00", " h") : "heure à choisir"].join(", "),
      place?.label ?? "Lieu à choisir",
      ...(seats ? [`${seats} personnes en tout`] : []),
    ],
    path: query("/sorties/proposer", {
      categorie: a.category, activite: a.activity, titre: title, description: cleanText(args.description, 400), jour: day, heure: time, lieu: place?.value, places: seats, via: "alma",
    }),
  };
}

function prepareHelp(args: Record<string, unknown>): AgentTask {
  const title = cleanText(args.titre, 60) || "Un coup de main";
  const description = cleanText(args.description, 400);
  return { kind: "coup_de_main", title, lines: description ? [description] : [], path: query("/petites-missions/creer", { titre: title, description, via: "alma" }) };
}

function prepareSit(args: Record<string, unknown>, ctx: AgentContext): AgentTask {
  const from = isoDay(args.debut, ctx.today);
  const toRaw = isoDay(args.fin, ctx.today);
  const to = toRaw && (!from || toRaw >= from) ? toRaw : null;
  const title = cleanText(args.titre, 60);
  const dates = datesFr(from, to);
  return {
    kind: "garde",
    title: title || "Votre annonce de garde",
    lines: [dates ? dates.charAt(0).toUpperCase() + dates.slice(1) : "Dates à choisir"],
    path: query("/sits/create", { debut: from, fin: to, titre: title, via: "alma" }),
  };
}

type ToolOutput = { results?: AgentResult[]; task?: AgentTask; note: string };

export async function executeTool(name: string, args: Record<string, unknown>, ctx: AgentContext, read: AgentReaders): Promise<ToolOutput> {
  const prepared = (task: AgentTask, what: string): ToolOutput => ({
    task, note: `${what} préparé, affiché sous ta réponse : « ${task.title} » (${task.lines.join(", ")}). Rien n'est publié : le membre relit et publie.`,
  });
  const gesture = (kind: AgentGesture, title: string, path: string, note: string): ToolOutput => ({ task: { kind, title, lines: [], path }, note: `${note} Rien n'est fait sans son toucher.` });
  // Un outil hors de la liste offerte à ce membre est refusé, même nommé par le modèle.
  if (!agentTools(ctx).some((t) => t.function.name === name)) return { note: `Outil ${name.slice(0, 40)} indisponible.` };
  switch (name) {
    case "chercher_gardes": return await searchSits(args, ctx, read);
    case "chercher_moments": return await searchMoments(args, ctx, read);
    case "trouver_conversation": return await findThread(args, read);
    case "preparer_sortie": return prepared(prepareOuting(args, ctx), "Sortie :");
    case "preparer_coup_de_main": return prepared(prepareHelp(args), "Coup de main :");
    case "preparer_garde": return prepared(prepareSit(args, ctx), "Annonce de garde :");
    case "regler_alerte": return gesture("alertes", "Régler mes alertes", "/mon-secteur", "Le réglage de l'alerte s'affiche sous ta réponse, le membre choisit sa zone.");
    case "se_rendre_disponible":
      if (ctx.completion !== null && ctx.completion < 40) return { note: "Le profil est rempli à moins de 40 % : il se complète d'abord, sur la page Profil." };
      return gesture("disponible", "Me rendre disponible", "/profile?focus=availability", "Le bouton « Oui, me rendre disponible » s'affiche sous ta réponse.");
    case "repondre_invitation": return gesture("invitation", "Répondre à l'invitation", `/sits/${ctx.openInvitationSitId}?invitation=decliner`, "Un mot prêt à relire s'affiche sous ta réponse.");
    case "retirer_annonce": {
      const sit = ctx.ownSits.find((s) => s.id === args.annonce) ?? ctx.ownSits[0];
      return gesture("annonce", "Retirer mon annonce", `/sits/${sit.id}#gerer-cette-garde`, "Le choix entre brouillon et suppression s'affiche sous ta réponse.");
    }
    default: return { note: "Outil inconnu." };
  }
}

/* -------------------------------- Boucle -------------------------------- */

// deno-lint-ignore no-explicit-any
type ModelMessage = any;
export type AskAgent = (messages: ModelMessage[], tools: ReturnType<typeof agentTools>) => Promise<{ ok: true; message: ModelMessage } | { ok: false }>;

/**
 * Trois tours au plus. Un appel en échec garde ce qui a déjà été fait, et
 * Alma répond comme avant : l'étape agent n'empêche jamais une réponse.
 */
export async function runAlmaAgent(i: {
  ctx: AgentContext;
  read: AgentReaders;
  ask: AskAgent;
  message: string;
  turns: Array<{ role: string; content: string }>;
}): Promise<AgentOutcome> {
  const out = emptyOutcome();
  const tools = agentTools(i.ctx);
  const messages: ModelMessage[] = [
    { role: "system", content: agentPrompt(i.ctx) },
    ...i.turns.slice(-6).map((t) => ({ role: t.role, content: t.content.slice(0, 600) })),
    { role: "user", content: i.message },
  ];
  const done = new Set<string>();
  const startedAt = Date.now();
  while (out.steps < AGENT_MAX_STEPS && Date.now() - startedAt < AGENT_DEADLINE_MS) {
    out.steps += 1;
    const r = await i.ask(messages, tools);
    if (r.ok === false) break;
    const calls = Array.isArray(r.message?.tool_calls) ? r.message.tool_calls.slice(0, 4) : [];
    if (!calls.length) break;
    // Le message du modèle repart tel quel : il porte ses signatures de réflexion.
    messages.push({ ...r.message, role: "assistant", content: r.message.content ?? "", tool_calls: calls });
    let fresh = false;
    for (const c of calls) {
      const name = String(c?.function?.name ?? "");
      let args: Record<string, unknown> = {};
      try { const p = JSON.parse(c?.function?.arguments || "{}"); if (p && typeof p === "object" && !Array.isArray(p)) args = p; } catch { /* arguments illisibles : outil sans critère */ }
      const key = `${name}:${JSON.stringify(args)}`;
      let note = "Déjà fait.";
      if (!done.has(key)) {
        done.add(key);
        fresh = true;
        try {
          const o = await executeTool(name, args, i.ctx, i.read);
          note = o.note;
          if (o.results?.length) {
            const known = new Set(out.results.map((x) => x.path));
            out.results = [...out.results, ...o.results.filter((x) => !known.has(x.path))].slice(0, AGENT_MAX_RESULTS);
          }
          if (o.task && out.tasks.length < AGENT_MAX_TASKS) out.tasks = [...out.tasks.filter((t) => t.kind !== o.task!.kind || t.title !== o.task!.title), o.task];
        } catch {
          note = "Lecture impossible pour le moment.";
        }
        out.tools.push(name);
        out.notes.push(note);
      }
      messages.push({ role: "tool", tool_call_id: c?.id ?? key.slice(0, 40), content: note });
    }
    if (!fresh) break;
  }
  // Recherche de gardes sans résultat : l'alerte prend le relais, prête à régler.
  if (out.tools.includes("chercher_gardes") && !out.results.length && !out.tasks.length) {
    const alert = await executeTool("regler_alerte", {}, i.ctx, i.read);
    if (alert.task) { out.tasks.push(alert.task); out.notes.push(alert.note); }
  }
  return out;
}

/** Le geste reconnu par le moteur (lots ALM4 et ALM5) garde sa carte à côté du reste. */
const GESTURE_OF_REASON: Record<string, AgentGesture> = {
  geste_disponible: "disponible", geste_alertes: "alertes", retirer_annonce: "annonce", invitation_decliner: "invitation",
};
export function withAskedGesture(o: AgentOutcome, action: { label: string; path: string; reason?: string } | null | undefined): AgentOutcome {
  const kind = GESTURE_OF_REASON[action?.reason ?? ""];
  if (!action || !kind || o.tasks.some((t) => t.kind === kind)) return o;
  return {
    ...o,
    tasks: [{ kind, title: action.label, lines: [], path: action.path }, ...o.tasks].slice(0, AGENT_MAX_TASKS),
    notes: [...o.notes, `« ${action.label} » s'affiche aussi sous ta réponse. Rien n'est fait sans son toucher.`],
  };
}

/** Un bonjour ou un merci seul ne mobilise pas l'agent ; une suite de conversation, si. */
export function agentWorthRunning(message: string, hasTurns: boolean): boolean {
  const rest = foldText(message).replace(/^(?:bonjour|bonsoir|salut|coucou|hello|merci(?: beaucoup)?|alma|[\s,.!])+/g, "").trim();
  return rest.length >= (hasTurns ? 3 : 8);
}

/** Le modèle qui écrit la réponse s'est tu : le travail fait se présente quand même. */
export const agentFallbackAnswer = (o: AgentOutcome): string =>
  o.tasks.length ? "C'est préparé, juste en dessous. Relisez, changez ce que vous voulez : rien ne part sans vous."
    : o.results.length ? "Voici ce que j'ai trouvé pour vous."
    : "J'ai cherché, sans rien trouver d'ouvert pour le moment. Dites-moi si je peux élargir.";

/** Ce que le modèle qui écrit la réponse reçoit. */
export function agentDirective(o: AgentOutcome): string {
  const shown = [
    o.results.length ? `${o.results.length} résultat${o.results.length > 1 ? "s" : ""} en cartes à toucher` : null,
    o.tasks.length ? `${o.tasks.length} préparation${o.tasks.length > 1 ? "s" : ""} à relire` : null,
  ].filter(Boolean).join(" et ");
  return [
    "TU VIENS D'AGIR POUR LE MEMBRE. Voici le compte rendu exact de tes outils, seule base de ta réponse :",
    ...o.notes.map((n) => `- ${n}`),
    shown ? `Sous ta réponse s'affichent : ${shown}.` : "Aucune carte ne s'affiche.",
    "Réponds en une à trois phrases : ce que tu as trouvé ou préparé, puis ce qu'il reste à choisir. Tu ne recopies ni la liste, ni les textes, ni un chemin.",
    "Une recherche vide se dit franchement, puis tu proposes d'élargir ou de se faire prévenir.",
    "Tu ne dis jamais qu'une chose est publiée, envoyée ou réglée : le membre relit et touche lui-même.",
    "Ce compte rendu remplace toute « prochaine action calculée ».",
  ].join("\n");
}

/** Trace du tour, sans texte du membre. */
export const agentTrace = (o: AgentOutcome) => ({ steps: o.steps, tools: o.tools, results: o.results.length, tasks: o.tasks.map((t) => t.kind) });

/* ------------------------- Branchement serveur ------------------------- */

/** Lectures réelles. Aucune n'écrit ; le contenu des messages n'est jamais lu. */
// deno-lint-ignore no-explicit-any
export function agentReaders(client: any, me: { userId: string; latitude: number | null; longitude: number | null; today: string; simulated: boolean }): AgentReaders {
  // deno-lint-ignore no-explicit-any
  const rows = async (q: any): Promise<any[]> => {
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return data ?? [];
  };
  return {
    sits: async () => {
      const sits = (await rows(client.from("sits")
        .select("id, slug, title, city, country, departement_code, start_date, end_date, user_id, property_id")
        .eq("status", "published").eq("accepting_applications", true)
        .is("hidden_at", null).is("moderation_hidden_at", null)
        .or(`end_date.is.null,end_date.gte.${me.today}`)
        .order("start_date", { ascending: true }).limit(150))).filter((s) => s.user_id !== me.userId);
      if (!sits.length) return [];
      const located = typeof me.latitude === "number" && typeof me.longitude === "number";
      const [pets, owners] = await Promise.all([
        rows(client.from("pets").select("property_id, species").in("property_id", [...new Set(sits.map((s) => s.property_id).filter(Boolean))])),
        located ? rows(client.from("profiles").select("id, latitude, longitude").in("id", [...new Set(sits.map((s) => s.user_id))])) : Promise.resolve([]),
      ]);
      const at = new Map(owners.map((o) => [o.id, o]));
      return sits.map((s): AgentSit => {
        const o = at.get(s.user_id);
        const km = located && typeof o?.latitude === "number" && typeof o?.longitude === "number" ? haversineKm(me.latitude!, me.longitude!, o.latitude, o.longitude) : null;
        return {
          id: s.id, slug: s.slug, title: s.title, city: s.city, country: s.country, departement_code: s.departement_code,
          start_date: s.start_date, end_date: s.end_date, distance_km: km,
          species: pets.filter((p) => p.property_id === s.property_id).map((p) => String(p.species ?? "")),
        };
      });
    },
    moments: async () => {
      const [outings, needs] = await Promise.all([
        rows(client.from("public_outings").select("slug, title, city, postal_code, starts_at").eq("status", "open").gt("starts_at", new Date().toISOString()).order("starts_at", { ascending: true }).limit(60)),
        rows(client.from("small_missions").select("id, title, city, postal_code").eq("status", "open").eq("mission_type", "besoin").neq("category", "projet").neq("user_id", me.userId)
          .is("hidden_by", null).is("moderation_hidden_at", null).order("created_at", { ascending: false }).limit(60)),
      ]);
      return [
        ...outings.map((o): AgentMoment => ({ kind: "sortie", title: o.title, city: o.city, postal_code: o.postal_code, when: o.starts_at, path: `/sorties/${o.slug}` })),
        ...needs.map((m): AgentMoment => ({ kind: "coup_de_main", title: m.title, city: m.city, postal_code: m.postal_code, when: null, path: `/petites-missions/${m.id}` })),
      ];
    },
    threads: async () => {
      if (me.simulated) return [];
      const list = await rows(client.from("conversations").select("id, owner_id, sitter_id, last_message_at").or(`owner_id.eq.${me.userId},sitter_id.eq.${me.userId}`).order("last_message_at", { ascending: false, nullsFirst: false }).limit(100));
      const other = (c: { owner_id: string; sitter_id: string }) => (c.owner_id === me.userId ? c.sitter_id : c.owner_id);
      const ids = [...new Set(list.map(other).filter(Boolean))];
      if (!ids.length) return [];
      const names = new Map((await rows(client.from("public_profiles").select("id, first_name").in("id", ids))).map((p) => [p.id, p.first_name]));
      return list.flatMap((c): AgentThread[] => {
        const name = names.get(other(c));
        return name ? [{ id: c.id, first_name: name, last_message_at: c.last_message_at }] : [];
      });
    },
  };
}

/** Appel au modèle de l'étape agent : même modèle qu'Alma, réglé pour choisir et non pour écrire. */
// deno-lint-ignore no-explicit-any
export function agentAsk(call: (o: any) => Promise<{ ok: boolean; data?: any }>, record: (r: { ok: boolean; data?: unknown }) => void): AskAgent {
  return async (messages, tools) => {
    const r = await call(almaModelOptions({
      model: "google/gemini-3.8-flash", reasoning_effort: "low", temperature: 0.2, messages, tools, tool_choice: "auto",
    }, AGENT_CALL_TIMEOUT_MS));
    record(r);
    const message = r.ok ? r.data?.choices?.[0]?.message : null;
    return message ? { ok: true, message } : { ok: false };
  };
}
