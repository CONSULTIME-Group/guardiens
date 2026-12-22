/**
 * Lot ENQ4 (22/12/2026, maquettes https://claude.ai/artifact/LoYk7RFCnpEcSWJKWY7gPL,
 * « ok go enchaine » de Jérémie) : formulaire public de l'enquête, sans compte,
 * à partager hors du site (/enquete). Deux questions ouvrent le parcours
 * (rapport à Guardiens, situation), puis les sept questions des membres dans la
 * version de la situation choisie. Les réponses sont rangées à part
 * (public_survey_answers), avec leur source.
 *
 * Les codes de question et de réponse sont ceux écrits en base : un code
 * publié ne change plus de sens.
 */
import { WISHES_FROM, siteAgeLabel, surveyQuestions, type SurveyAnswers, type SurveyQuestion, type SurveyRole } from "@/lib/memberSurvey";

/**
 * Question sur le prix : codée, éteinte. Jérémie n'a pas tranché le 22/12/2026
 * (« Guardiens est gratuit » reste le message). `true` l'ajoute en fin de parcours.
 */
export const PUBLIC_PRICE_QUESTION = false;

export const PUBLIC_TOKEN_KEY = "guardiens_enquete_publique";
export const PUBLIC_DONE_KEY = "guardiens_enquete_publique_terminee";
/** Réponse « J'ai un compte Guardiens » : le visiteur passe par la connexion. */
export const HAS_ACCOUNT = "compte";
export const LOGIN_URL = "/connexion?redirect=%2Fdashboard";
export const SIGNUP_URL = "/inscription?utm_source=enquete&utm_medium=formulaire&utm_campaign=enquete_premiers_membres";

const RAPPORT: SurveyQuestion = {
  code: "rapport",
  theme: "pour commencer",
  title: "Guardiens et vous, où en êtes-vous ?",
  note: "Avec un compte, vos réponses rejoignent celles des membres.",
  art: "/saison/hiver-arrivee.webp",
  choices: [
    { code: "decouvre", label: "Je découvre Guardiens aujourd'hui" },
    { code: "connait", label: "Je connais de nom" },
    { code: HAS_ACCOUNT, label: "J'ai un compte Guardiens" },
  ],
};

const SITUATION: SurveyQuestion = {
  code: "situation",
  theme: "côté maison",
  title: "Dans quelle situation vous reconnaissez-vous le plus ?",
  note: "La suite des questions suit votre réponse.",
  art: "/saison/vides/hiver-chat-384.webp",
  choices: [
    { code: "pars", label: "Je pars, et je cherche quelqu'un pour la maison et les animaux" },
    { code: "garde", label: "J'aimerais garder des maisons et des animaux" },
    { code: "deux", label: "Les deux me parlent" },
  ],
};

const FORMULE: SurveyQuestion = {
  code: "formule",
  theme: "le laboratoire",
  title: "Pour le service que vous venez de choisir, quelle formule vous semblerait juste ?",
  note: "Guardiens est gratuit aujourd'hui. La suite se réfléchit avec vous.",
  art: "/saison/vides/hiver-boite-384.webp",
  choices: [
    { code: "adhesion", label: "Compris dans une adhésion à l'année" },
    { code: "usage", label: "Un paiement à chaque utilisation" },
    { code: "gratuit", label: "Je m'en servirais s'il reste gratuit" },
  ],
};

/** Les deux questions d'ouverture se répondent parmi les choix proposés. */
export const NO_OTHER = new Set([RAPPORT.code, SITUATION.code]);

export function publicRole(answers: SurveyAnswers): SurveyRole | null {
  const s = answers[SITUATION.code]?.choice;
  if (s === "pars") return "owner";
  if (s === "garde") return "sitter";
  if (s === "deux") return "both";
  return null;
}

/**
 * Parcours du visiteur. Tant que la situation manque, seules les deux
 * questions d'ouverture sont connues : le compteur annonce le parcours entier.
 */
export function publicQuestions(answers: SurveyAnswers, withPrice: boolean = PUBLIC_PRICE_QUESTION): SurveyQuestion[] {
  const role = publicRole(answers);
  const list = [RAPPORT, SITUATION, ...surveyQuestions(role ?? "owner", answers)];
  return withPrice ? [...list, FORMULE] : list;
}

/** Source du partage, lue dans l'adresse : utm_source, ou « direct ». */
export function publicSource(search: string): string {
  const raw = (new URLSearchParams(search).get("utm_source") ?? "").toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 40);
  return raw.replace(/^_+|_+$/g, "") || "direct";
}

export const PUBLIC_COPY = {
  chip: "Enquête ouverte à tous, jusqu'au 10 janvier",
  leadB: "2027 se prépare maintenant. Membre ou simple curieux, dites-nous ce qui vous ferait envie.",
  boxTitle: "Deux minutes, quelques clics",
  boxLine: "Guardiens est gratuit, et les résultats seront publiés sur le site en janvier.",
  start: "J'offre mon avis",
  resume: "Reprendre l'enquête",
  login: "J'ai déjà un compte",
  thanksTitle: "Merci. Votre avis est sous le sapin.",
  thanksLine: "Les résultats seront publiés sur guardiens.fr après le 10 janvier.",
  joinTitle: "Et si vous veniez voir ?",
  joinBody: "Des gardes de maison, des coups de main et des balades près de chez vous. L'inscription est gratuite.",
  joinCta: "Créer mon compte",
  discover: "Découvrir Guardiens d'abord",
  accountTitle: "Vos réponses comptent avec celles des membres.",
  accountBody: "Connectez-vous : l'enquête s'ouvre dans votre espace, à votre nom, et vous répondez une seule fois.",
  accountCta: "Me connecter",
  closedTitle: "L'enquête est close depuis le 10 janvier.",
  closedBody: "Merci à tous ceux qui ont répondu. Les résultats sont publiés sur le site.",
  metaTitle: "La grande enquête Guardiens : sept questions pour dessiner 2027",
  metaDescription: "Garde de maison, échange, visites aux animaux : dites-nous ce qui vous ferait envie. Deux minutes, sans compte, jusqu'au 10 janvier.",
} as const;

/** « Plus de 2 100 » : centaine inférieure du nombre de membres, jamais un chiffre gonflé. */
export function roundedMembers(total: number): string {
  const floor = Math.max(0, Math.floor(total / 100) * 100);
  return new Intl.NumberFormat("fr-FR").format(floor).replace(/[\u202F\u2009]/g, "\u00A0");
}

/** Accroche : Noël jusqu'au 25 décembre, les vœux ensuite (même bascule que l'enquête des membres). */
export function publicTitle(now: number = Date.now()): string {
  return now >= WISHES_FROM ? "Un vœu pour Guardiens en 2027 ? Le vôtre compte." : "Pour Noël, on a un cadeau à vous demander : votre avis.";
}

/** Présentation pour quelqu'un qui découvre le site. Sans compteur lu, la phrase se passe du chiffre. */
export function publicLead(total: number, now: Date = new Date()): string {
  const base = "Sur Guardiens, des propriétaires confient leur maison et leurs animaux à des gardiens, partout en France.";
  const age = siteAgeLabel(now);
  return total >= 100
    ? `${base} Le site a ${age} et réunit déjà plus de ${roundedMembers(total)} membres.`
    : `${base} Le site a ${age} et grandit vite.`;
}
