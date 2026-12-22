/**
 * Lot ENQ1 (22/12/2026, cadrage claude/lots/enquete-premiers-membres-22-decembre-2026.md,
 * maquettes https://claude.ai/artifact/PJgvgMSozGRZ6yFbmtE6A9, « go » de Jérémie) :
 * « La grande enquête des premiers membres ». Sept questions, une réponse par
 * question, « Autre réponse » partout, questions 2, 3 et 5 dans la version du
 * rôle du compte (un double rôle reçoit les versions propriétaire).
 *
 * Les codes de question et de réponse sont ceux écrits en base
 * (member_survey_answers) : un code publié ne change plus de sens.
 */
export const SURVEY_ID = "premiers_membres_2026";

/** Clôture : le 10 janvier 2027 inclus, heure de Paris (même borne en base). */
export const SURVEY_CLOSES_AT = Date.parse("2027-01-10T23:00:00Z");
/** Création de Guardiens : l'âge du site se compte depuis ce jour. */
export const SITE_BIRTH = { year: 2026, month: 5, day: 13 } as const;
/** Du 26 décembre à la clôture, l'accroche passe aux vœux. */
export const WISHES_FROM = Date.parse("2026-12-25T23:00:00Z");
/** « Plus tard » : l'enquête revient à la prochaine connexion (clé de session). */
export const SURVEY_LATER_KEY = "guardiens_enquete_plus_tard";
export const OTHER_CHOICE = "autre";
export const OTHER_LABEL = "Autre réponse, avec vos mots";
export const OTHER_MAX = 300;
export const WORD_MAX = 1000;

export type SurveyRole = "owner" | "sitter" | "both";
export type SurveySide = "proprio" | "gardien";

export interface SurveyChoice { code: string; label: string }
export interface SurveyQuestion {
  /** Code écrit en base. */
  code: string;
  /** Surtitre après le prénom : « Christine, côté clés ». */
  theme: string;
  title: string;
  /** Petite ligne des fondateurs, sous la question. */
  note: string;
  art: string;
  choices: SurveyChoice[];
}

const ART = {
  arrivee: "/saison/hiver-arrivee.webp",
  calendrier: "/saison/vides/hiver-calendrier-384.webp",
  depart: "/saison/vides/hiver-depart-384.webp",
  balade: "/saison/vides/hiver-balade-384.webp",
  chat: "/saison/vides/hiver-chat-384.webp",
  chalet: "/saison/hiver-chalet.webp",
  skis: "/saison/hiver-skis.webp",
  boite: "/saison/vides/hiver-boite-384.webp",
} as const;

export function surveySide(role: SurveyRole | null | undefined): SurveySide {
  return role === "sitter" ? "gardien" : "proprio";
}

const MOTIF: SurveyQuestion = {
  code: "motif",
  theme: "pour commencer",
  title: "Qu'est-ce qui vous a amené sur Guardiens, avant tout ?",
  note: "Il y a autant de raisons que de membres.",
  art: ART.arrivee,
  choices: [
    { code: "garde_maison", label: "Faire garder ma maison et mes animaux" },
    { code: "voyager", label: "Voyager et découvrir d'autres régions" },
    { code: "garder_animaux", label: "Garder des animaux, par plaisir" },
    { code: "coup_de_main", label: "Donner ou recevoir un coup de main" },
    { code: "rencontrer", label: "Rencontrer du monde, sortir" },
  ],
};

const RYTHME: Record<SurveySide, SurveyQuestion> = {
  proprio: {
    code: "rythme_proprio",
    theme: "côté calendrier",
    title: "Dans une année, combien de fois partez-vous en laissant la maison ?",
    note: "Un ordre d'idée nous suffit.",
    art: ART.calendrier,
    choices: [
      { code: "tres_rarement", label: "Très rarement" },
      { code: "une_deux", label: "Une ou deux fois" },
      { code: "trois_cinq", label: "Trois à cinq fois" },
      { code: "six_plus", label: "Six fois ou plus" },
    ],
  },
  gardien: {
    code: "rythme_gardien",
    theme: "côté calendrier",
    title: "Dans une année, combien de gardes aimeriez-vous faire ?",
    note: "Un ordre d'idée nous suffit.",
    art: ART.calendrier,
    choices: [
      { code: "une_deux", label: "Une ou deux" },
      { code: "trois_cinq", label: "Trois à cinq" },
      { code: "six_plus", label: "Six ou plus" },
      { code: "selon_occasions", label: "Selon les occasions" },
    ],
  },
};

const FREIN: Record<SurveySide, SurveyQuestion> = {
  proprio: {
    code: "frein_proprio",
    theme: "côté clés",
    title: "Au moment de confier vos clés, qu'est-ce qui vous retient le plus ?",
    note: "En toute franchise, c'est ce qui nous aide le plus.",
    art: ART.depart,
    choices: [
      { code: "inconnu", label: "Laisser entrer quelqu'un que je connais peu" },
      { code: "animaux", label: "Le bien-être de mes animaux en mon absence" },
      { code: "desistement", label: "Un désistement à la dernière minute" },
      { code: "redaction", label: "Le temps de rédiger mon annonce" },
      { code: "rien", label: "Rien, je me lance déjà" },
    ],
  },
  gardien: {
    code: "frein_gardien",
    theme: "côté candidature",
    title: "Au moment de proposer votre candidature, qu'est-ce qui vous retient le plus ?",
    note: "En toute franchise, c'est ce qui nous aide le plus.",
    art: ART.balade,
    choices: [
      { code: "loin", label: "Les gardes sont loin de chez moi" },
      { code: "dates", label: "Les dates tombent mal" },
      { code: "ecrire_premier", label: "J'hésite à écrire en premier" },
      { code: "profil_leger", label: "Mon profil me semble trop léger" },
      { code: "rien", label: "Rien, je candidate déjà" },
    ],
  },
};

const RASSURE: SurveyQuestion = {
  code: "rassure",
  theme: "côté confiance",
  title: "Avant une première fois avec un membre, qu'est-ce qui vous rassure le plus ?",
  note: "Chacun a son petit rituel avant de dire oui.",
  art: ART.chat,
  choices: [
    { code: "avis", label: "Les avis des autres membres" },
    { code: "identite", label: "Son identité vérifiée" },
    { code: "visio", label: "Un appel en visio" },
    { code: "rencontre", label: "Une rencontre avant" },
    { code: "garantie", label: "Une garantie en cas de souci" },
  ],
};

/** Réponse du gardien qui vit sans logement fixe : la question de l'échange est sautée. */
export const ON_THE_ROAD = "sur_la_route";

const CHEMIN: Record<SurveySide, SurveyQuestion> = {
  gardien: {
    code: "pret_logement",
    theme: "côté maison",
    title: "Quand vous partez garder une maison, votre logement reste libre. Seriez-vous d'accord pour le prêter à un membre à ces dates ?",
    note: "Simple curiosité, rien ne vous engage.",
    art: ART.chalet,
    choices: [
      { code: "oui", label: "Oui, volontiers" },
      { code: "oui_choisi", label: "Oui, à un membre que j'ai choisi" },
      { code: "oui_bailleur", label: "Oui, si mon bailleur est d'accord" },
      { code: "ferme", label: "Je préfère le garder fermé" },
      { code: ON_THE_ROAD, label: "Je vis sur la route toute l'année" },
    ],
  },
  proprio: {
    code: "garder_ailleurs",
    theme: "côté voyage",
    title: "Et vous, garder la maison d'un autre membre pour découvrir sa région, ça vous dirait ?",
    note: "Simple curiosité, rien ne vous engage.",
    art: ART.chalet,
    choices: [
      { code: "oui", label: "Oui, volontiers" },
      { code: "selon_endroit", label: "Peut-être, selon l'endroit" },
      { code: "avec_animaux", label: "Oui, si mes animaux viennent avec moi" },
      { code: "rester", label: "Je préfère rester chez moi" },
    ],
  },
};

const ECHANGE: SurveyQuestion = {
  code: "echange",
  theme: "côté échange",
  title: "Et dans les deux sens : un membre séjourne chez vous pendant que vous séjournez chez lui. Ça vous tente ?",
  note: "L'idée nous trotte dans la tête.",
  art: ART.skis,
  choices: [
    { code: "tout_de_suite", label: "Oui, tout de suite" },
    { code: "apres_connaissance", label: "Oui, après avoir fait connaissance" },
    { code: "garde_simple", label: "Je préfère la garde simple" },
    { code: "passe", label: "Je passe mon tour" },
  ],
};

const SERVICE: SurveyQuestion = {
  code: "service_2027",
  theme: "le laboratoire",
  title: "Si on ouvrait un seul nouveau service en 2027, lequel choisiriez-vous ?",
  note: "C'est ici que le laboratoire commence.",
  art: ART.boite,
  choices: [
    { code: "echange", label: "L'échange de maisons entre membres" },
    { code: "maison_libre", label: "Proposer ma maison quand je pars, même sans animaux" },
    { code: "visites", label: "Des visites à domicile pour mes animaux" },
    { code: "assurance", label: "Une assurance incluse pendant la garde" },
  ],
};

export type SurveyAnswers = Record<string, { choice: string; other?: string | null }>;

/**
 * Questions du parcours pour un rôle. La question de l'échange sort du
 * parcours quand le gardien vit sur la route toute l'année : le compteur
 * suit (six questions au lieu de sept).
 */
export function surveyQuestions(role: SurveyRole | null | undefined, answers: SurveyAnswers = {}): SurveyQuestion[] {
  const side = surveySide(role);
  const list = [MOTIF, RYTHME[side], FREIN[side], RASSURE, CHEMIN[side], ECHANGE, SERVICE];
  const onTheRoad = side === "gardien" && answers[CHEMIN.gardien.code]?.choice === ON_THE_ROAD;
  return onTheRoad ? list.filter((q) => q !== ECHANGE) : list;
}

/** Première question sans réponse, ou le nombre de questions quand tout est répondu. */
export function firstUnanswered(questions: SurveyQuestion[], answers: SurveyAnswers): number {
  const i = questions.findIndex((q) => !answers[q.code]);
  return i === -1 ? questions.length : i;
}

export function surveyIsOpen(now: number = Date.now()): boolean {
  return now < SURVEY_CLOSES_AT;
}

const NUMBER_WORDS = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze"];

/** Âge de Guardiens en mois révolus depuis le 13 mai 2026, en toutes lettres. */
export function siteAgeMonths(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "numeric", day: "numeric" })
    .formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  let months = (get("year") - SITE_BIRTH.year) * 12 + (get("month") - SITE_BIRTH.month);
  if (get("day") < SITE_BIRTH.day) months -= 1;
  return Math.max(1, months);
}

export function siteAgeLabel(now: Date = new Date()): string {
  const m = siteAgeMonths(now);
  return `${NUMBER_WORDS[m] ?? String(m)} mois`;
}

export function formatCount(n: number): string {
  // Espace insécable classique : l'espace fine de Intl disparaît dans la police du site.
  return new Intl.NumberFormat("fr-FR").format(Math.max(0, Math.round(n))).replace(/[\u202F\u2009]/g, "\u00A0");
}

/** Accroche de l'accueil : Noël jusqu'au 25 décembre, les vœux ensuite. */
export function welcomeTitle(firstName: string, now: number = Date.now()): string {
  const name = firstName.trim();
  if (now >= WISHES_FROM) return name ? `${name}, un vœu pour Guardiens en 2027 ?` : "Un vœu pour Guardiens en 2027 ?";
  return name ? `${name}, pour Noël, on a un cadeau à vous demander.` : "Pour Noël, on a un cadeau à vous demander.";
}

export function welcomeChip(firstName: string, rank: number, total: number): string {
  const tail = `membre n° ${formatCount(rank)} sur ${formatCount(total)}`;
  return firstName.trim() ? `${firstName.trim()} · ${tail}` : tail;
}

export function welcomeLead(total: number, now: Date = new Date()): [string, string] {
  return [
    `Guardiens a ${siteAgeLabel(now)} et vous êtes déjà ${formatCount(total)}. On est très heureux que ça ait pris aussi vite, et il nous reste beaucoup à construire, avec vous.`,
    "Cette première année, c'est notre année laboratoire : plein d'idées autour de l'échange, des maisons, des animaux. Avant de choisir, on veut vous connaître, vous.",
  ];
}

export const SURVEY_COPY = {
  boxTitle: "La grande enquête des premiers membres, jusqu'au 10 janvier",
  boxLine: (n: number) => `${n === 7 ? "Sept" : "Six"} questions, quelques clics. Guardiens reste gratuit, et les résultats vous seront partagés.`,
  signature: "Jérémie et Elisa",
  start: "J'offre mon avis",
  resume: "Reprendre l'enquête",
  later: "Plus tard",
  previous: "Question précédente",
  close: "Fermer, vos réponses sont gardées",
  otherPlaceholder: "Votre réponse",
  otherSend: "Continuer",
  saveError: "Votre réponse attend le réseau. Touchez-la de nouveau dans un instant.",
  thanksTitle: (firstName: string) => (firstName.trim() ? `Merci ${firstName.trim()}. Votre avis est sous le sapin.` : "Merci. Votre avis est sous le sapin."),
  badgeName: "Membre de la première année",
  badgeLead: "Voici votre écusson,",
  badgeTail: "Résultats de l'enquête après le 10 janvier.",
  googleTitle: "Allez, une petite dernière ?",
  googleBody: "Un avis Google aiderait énormément la communauté : c'est lui qui donne confiance aux prochains membres.",
  googleCta: "Laisser un avis Google",
  back: "Retrouver mon espace",
  word: "Un mot pour nous ?",
  wordPlaceholder: "Une idée, une envie, une remarque",
  wordSend: "Envoyer mon mot",
  wordSent: "Bien reçu, merci.",
  bye: "Joyeuses fêtes, et à très vite.",
} as const;

export function progressLabel(index: number, count: number): string {
  return `${index + 1} sur ${count}`;
}

export function themeLine(firstName: string, theme: string): string {
  const name = firstName.trim();
  if (!name) return theme.charAt(0).toUpperCase() + theme.slice(1);
  return `${name}, ${theme}`;
}

/** L'enquête s'ouvre sur le tableau de bord, jamais par-dessus un autre écran. */
export function surveyRoute(pathname: string): boolean {
  return /^\/dashboard\/?$/.test(pathname);
}
