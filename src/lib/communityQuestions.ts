/**
 * Lot QDC1 (08/12/2026, maquette Claude Design « Questions du coin », GO de
 * Jérémie) : règles et textes de la page /questions.
 *
 * - Une question sans réponse visible reste hors de Google (noindex).
 * - La page /questions reste hors de Google tant que moins de 10 questions
 *   ont une réponse.
 * - Recherche : 2 signes au moins, faite en base (questions et réponses).
 */

export const QUESTIONS_PATH = "/questions";
export const QUESTIONS_INDEX_MIN_ANSWERED = 10;
export const QUESTION_TITLE_MAX = 120;
export const QUESTION_BODY_MAX = 4000;
export const SEARCH_MIN_CHARS = 2;

export const QUESTIONS_COPY = {
  tab: "Questions",
  title: "Questions du coin",
  intro: "Un animal, un potager, une garde : posez votre question, les membres qui savent répondent.",
  introShort: "Posez votre question, les membres qui savent répondent.",
  ask: "Poser une question",
  searchLabel: "Rechercher",
  searchFailed: "Recherche impossible pour le moment. Réessayez dans un instant.",
  searchPlaceholder: "Rechercher une question ou une réponse",
  recent: "Questions récentes",
  firstAnswer: "Soyez la première personne à répondre",
  mostUseful: "La plus utile",
  openAlone: "Ouvrir la question seule (lien à partager)",
  howTitle: "Comment ça marche",
  how: [
    "Vous posez votre question, avec votre prénom et votre ville.",
    "Les membres qui savent répondent. Vous êtes prévenu à chaque réponse.",
    "Les réponses jugées utiles remontent en tête.",
  ],
  report: "Signaler",
  reportTitle: "Signaler ce contenu ?",
  reportText: "L'équipe relit chaque signalement. Au troisième, le contenu est masqué en attendant.",
  reportReasonLabel: "Un mot pour l'équipe (facultatif)",
  reportConfirm: "Signaler",
  reportDone: "Merci, l'équipe regarde ce signalement.",
  reportAlready: "Vous avez déjà signalé ce contenu, merci.",
  sheetTitle: "Poser une question",
  questionLabel: "Votre question",
  questionPlaceholder: "Comment… ?",
  detailsLabel: "Quelques précisions",
  detailsHint: "(facultatif)",
  subjectLegend: "Sujet",
  publish: "Publier ma question",
  published: "Votre question est en ligne.",
  loginToAsk: "Connectez-vous pour poser une question.",
  loginToAnswer: "Se connecter pour répondre",
  fromNeedForm: "Une simple question ? Posez-la aux membres.",
} as const;

/** « Annecy · Garde de maison · 2 réponses ». */
export function questionMeta(q: { city?: string | null; answers_count?: number | null }, categoryLabel: string): string {
  const n = Math.max(0, Number(q.answers_count ?? 0));
  const answers = n === 0 ? QUESTIONS_COPY.firstAnswer : `${n} réponse${n > 1 ? "s" : ""}`;
  return [q.city?.trim() || null, categoryLabel, answers].filter(Boolean).join(" · ");
}

/** Ligne de signature : « Votre prénom et votre ville (Caluire) s'affichent avec la question. » */
export function askIdentityLine(city?: string | null): string {
  const c = (city ?? "").trim();
  return c
    ? `Votre prénom et votre ville (${c}) s'affichent avec la question. Vous êtes prévenu à chaque réponse.`
    : "Votre prénom s'affiche avec la question. Vous êtes prévenu à chaque réponse.";
}

/** « 1 question parle de « potager » » ; sans résultat, une invitation à poser la première. */
export function searchResultLine(n: number, term: string): string {
  if (n === 0) return `« ${term.trim()} » : la première question peut venir de vous`;
  return `${n} question${n > 1 ? "s" : ""} ${n > 1 ? "parlent" : "parle"} de « ${term.trim()} »`;
}

/** Proposition après une recherche : « Une autre question sur le potager ? » */
export function searchAskTitle(term: string): string {
  return `Une autre question sur « ${term.trim()} » ?`;
}

export function isSearchActive(term: string): boolean {
  return term.trim().length >= SEARCH_MIN_CHARS;
}

/** Question servie hors de Google tant qu'aucune réponse visible n'existe. */
export function questionNoindex(visibleAnswers: number): boolean {
  return visibleAnswers < 1;
}

/** Page /questions hors de Google tant que moins de 10 questions ont une réponse. */
export function questionsHubNoindex(items: Array<{ answers_count?: number | null }>): boolean {
  return items.filter((q) => Number(q.answers_count ?? 0) > 0).length < QUESTIONS_INDEX_MIN_ANSWERED;
}

/** Description d'une question pour les métadonnées : le texte, sinon le titre. */
export function questionDescription(q: { title: string; body?: string | null }): string {
  const body = (q.body ?? "").trim();
  return (body || q.title).slice(0, 160);
}
