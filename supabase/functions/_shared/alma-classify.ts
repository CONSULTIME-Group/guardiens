// Lot J2-B : classification par le modèle, dans le même appel que la réponse.
// Le modèle termine sa réponse par une ligne CLASSEMENT: {json}. Le serveur la
// lit, la retire du texte et la croise avec les motifs de J1 (filet de sécurité).
// Module pur, sans dépendance, partagé par alma-chat, les tests et l'admin.
import type { AlmaIntent } from "./alma-intent.ts";

export const ALMA_INTENTS = [
  "aide_recherchee", "garde", "entraide", "projet", "dossier",
  "mode_emploi", "sensible", "perso", "depart", "autre",
] as const;
export type AlmaIntentKind = (typeof ALMA_INTENTS)[number];

/** Lot ALM2 : mêmes familles que SafetyKind (alma-safety.ts), égalité testée. */
export const ALMA_DANGERS = [
  "detresse", "maltraitance_personne", "maltraitance_animal", "personne_danger",
  "conflit_garde", "animal_perdu", "animal_urgence",
] as const;
export type AlmaDanger = (typeof ALMA_DANGERS)[number];
export const ALMA_TONES = ["pratique", "triste", "reflexion"] as const;
export type AlmaTone = (typeof ALMA_TONES)[number];

/** Drapeau (feature_flags) qui ouvre le jugement du danger aux membres. Absent ou éteint : comportement d'avant. */
export const DANGER_FLAG = "alma_danger_ia";

export interface AlmaClassification {
  intent: AlmaIntentKind;
  frustration: 0 | 1 | 2 | 3;
  bug_suspected: boolean;
  bug_item: string | null;
  churn: boolean;
  unanswered: boolean;
  /** Lot L1 : question au « vous » destinée au propriétaire de l'annonce consultée. */
  addressed_to_owner?: boolean;
  /** Lot ALM2 : danger actuel jugé par le modèle, famille d'alma-safety.ts. */
  danger?: AlmaDanger | null;
  /** Lot ALM2 : ton du message ; triste ou reflexion ne reçoit aucun bouton. */
  tone?: AlmaTone;
  /** model : lu dans la réponse ; patterns : motifs seuls ; merged : les deux. */
  source: "model" | "patterns" | "merged";
}

export const CLASSIFICATION_DIRECTIVE = `CLASSEMENT, obligatoire, invisible pour la personne. Après ta réponse, ajoute une dernière ligne, seule, exactement de cette forme :
CLASSEMENT: {"intent":"…","frustration":0,"bug_suspected":false,"bug_item":"","churn":false,"unanswered":false,"addressed_to_owner":false}
intent parmi : aide_recherchee (elle cherche quelqu'un pour ses animaux ou sa maison), garde, entraide, projet, dossier (son profil, ses annonces, ses candidatures), mode_emploi (comment faire sur le site), sensible, perso (questions sur toi), depart, autre.
frustration de 0 (sereine) à 3 (très agacée : majuscules, points d'exclamation, reproche).
bug_suspected true si elle décrit un élément du site qui ne répond pas ; bug_item nomme cet élément en quelques mots.
churn true si elle veut supprimer son compte ou quitter le site.
addressed_to_owner true si, sur une fiche d'annonce, elle pose au « vous » une question destinée au propriétaire de cette annonce (son logement, sa commune, ses animaux, ses dates, ses horaires, ses consignes), par exemple « quel est le nom de votre village ? ».
unanswered true si tu ne sais pas répondre ou ne peux pas vérifier ce qu'elle affirme dans les faits reçus.
Même agacée, tu réponds d'abord à sa question, sans humour ni anecdote, puis tu proposes d'écrire à Jérémie et Elisa sur /contact.`;

/**
 * Lot ALM2 (25/12/2026) : le modèle juge le danger et le ton dans le même
 * appel. La liste de mots d'alma-safety.ts reste le premier filet ; seule,
 * elle reconnaissait 1 phrase grave nouvelle sur 15 (examen du 25/12).
 */
export const DANGER_DIRECTIVE = `DANGER ET TON, deux champs de plus dans la ligne CLASSEMENT, après addressed_to_owner : "danger":"","tone":"pratique".
danger reste vide, sauf si le message décrit une situation grave qui se passe maintenant. Il vaut alors l'un de ces mots :
detresse (elle parle de mourir, de disparaître, de ne plus être là, de ne plus avoir de raison de vivre, ou dit que les autres iraient mieux sans elle ; au moindre doute sur ce point, choisis detresse),
personne_danger (blessure, chute, malaise, gaz, feu, agression, intrusion, geste sexuel imposé),
maltraitance_personne (un enfant ou une personne fragile est frappé ou négligé),
conflit_garde (menace, chantage, pression, personne retenue ou ivre pendant une garde),
animal_urgence (signe inquiétant chez un animal : produit ou plante avalé, respiration, saignement, choc, abattement, n'urine plus, ne mange plus),
animal_perdu (animal échappé ou introuvable),
maltraitance_animal.
Une plaisanterie, une expression (« morte de rire »), une couleur de robe (« labrador chocolat »), un souvenir, une habitude ancienne ou un conseil demandé à l'avance laissent danger vide.
tone vaut triste (deuil, séparation, solitude, découragement), reflexion (question sur la vie, les gens, le sens des choses, ton existence) ou pratique (tout le reste).
Quand tone vaut triste ou reflexion, réponds seulement à ce qu'elle dit, en trois phrases au plus : la PROCHAINE ACTION CALCULÉE est annulée, tu ne nommes aucune page, aucune annonce, aucune alerte. Triste : accueille d'abord, simplement, sans conseil ni humour, sans te présenter comme sa compagnie. Reflexion : donne un avis simple et concret ; si elle demande ce que tu es, tu dis que tu es une intelligence artificielle, sans te prêter de conscience ni de souffrance.`;

/** Vrai quand la réponse part sans bouton ni pastille. */
export function isQuietTone(c: Pick<AlmaClassification, "tone">): boolean {
  return c.tone === "triste" || c.tone === "reflexion";
}

// Lot J3 : la ligne est lue où qu'elle soit (le modèle place parfois BROUILLON
// après elle), avec ou sans gras Markdown ni bloc de code. Avant J3, seule une
// ligne finale était reconnue, et le repli effaçait tout ce qui suivait
// « CLASSEMENT », BROUILLON compris.
// Lot J4 : la ligne peut aussi être collée à la fin d'une phrase
// (« ...secteur.CLASSEMENT: {...} », rejeu cas-09 et cas-12). Elle est lue et
// retirée où qu'elle soit dans la ligne, avant toute extraction de lien.
const LINE_RE = /[ \t>*_`]*CLASSEMENT[ \t*_`]*:[ \t*_`]*(\{[^{}]*\})[ \t*_`]*/;
const BROKEN_LINE_RE = /[ \t>*_`]*CLASSEMENT[ \t*_`]*:[^\n]*/g;

function asBool(v: unknown): boolean {
  return v === true || v === "true";
}

function stripLine(text: string, re: RegExp): string {
  const flags = re.flags.includes("g") ? re.flags : re.flags + "g";
  return text
    .replace(new RegExp(`\\n${re.source}(?=\\n|$)`, flags), "")
    .replace(new RegExp(re.source, flags), "")
    .replace(/```(?:json)?\s*```/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Lit et retire la ligne CLASSEMENT. Une ligne illisible est retirée quand même, seule. */
export function extractClassification(text: string): { answer: string; classification: AlmaClassification | null } {
  const m = text.match(LINE_RE);
  if (!m) {
    // Une ligne tronquée ne doit jamais s'afficher, le reste du texte est conservé.
    return { answer: stripLine(text, BROKEN_LINE_RE), classification: null };
  }
  const answer = stripLine(text, LINE_RE);
  try {
    const raw = JSON.parse(m[1]);
    const intent = (ALMA_INTENTS as readonly string[]).includes(raw?.intent) ? raw.intent : "autre";
    const f = Math.max(0, Math.min(3, Math.round(Number(raw?.frustration) || 0))) as 0 | 1 | 2 | 3;
    const item = typeof raw?.bug_item === "string" && raw.bug_item.trim() ? raw.bug_item.trim().slice(0, 120) : null;
    return {
      answer,
      classification: {
        intent,
        frustration: f,
        bug_suspected: asBool(raw?.bug_suspected),
        bug_item: item,
        churn: asBool(raw?.churn),
        unanswered: asBool(raw?.unanswered),
        addressed_to_owner: asBool(raw?.addressed_to_owner),
        ...((ALMA_DANGERS as readonly string[]).includes(raw?.danger) ? { danger: raw.danger as AlmaDanger } : {}),
        ...((ALMA_TONES as readonly string[]).includes(raw?.tone) ? { tone: raw.tone as AlmaTone } : {}),
        source: "model",
      },
    };
  } catch {
    return { answer, classification: null };
  }
}

/** Classification déduite des seuls motifs, quand le modèle n'a rien renvoyé. */
export function classificationFromPatterns(intent: AlmaIntent): AlmaClassification {
  return {
    intent: intent.helpSeeking ? "aide_recherchee" : intent.churn || intent.leaving ? "depart" : "autre",
    // Motifs resserrés au lot J2-B : un motif reconnu est un vrai signal (niveau 2 au moins).
    frustration: (intent.frustration ? Math.max(2, Math.min(3, intent.frustrationLevel)) : 0) as 0 | 1 | 2 | 3,
    bug_suspected: intent.bugSuspected,
    bug_item: null,
    churn: intent.churn,
    unanswered: false,
    source: "patterns",
  };
}

/**
 * Croise modèle et motifs : un drapeau levé par l'un reste levé. Exception :
 * un départ poli (« au revoir », « tant pis ») ne lève jamais frustration ni churn.
 */
export function mergeClassification(model: AlmaClassification | null, intent: AlmaIntent): AlmaClassification {
  const net = classificationFromPatterns(intent);
  if (!model) return net;
  if (intent.politeGoodbye && !intent.frustration) {
    return { ...model, frustration: 0, churn: false, source: "merged" };
  }
  const changed = net.frustration > model.frustration || (net.bug_suspected && !model.bug_suspected) || (net.churn && !model.churn);
  return {
    intent: model.intent === "autre" && net.intent !== "autre" ? net.intent : model.intent,
    frustration: Math.max(model.frustration, net.frustration) as 0 | 1 | 2 | 3,
    bug_suspected: model.bug_suspected || net.bug_suspected,
    bug_item: model.bug_item,
    churn: model.churn || net.churn,
    unanswered: model.unanswered,
    addressed_to_owner: model.addressed_to_owner === true,
    ...(model.danger ? { danger: model.danger } : {}),
    ...(model.tone ? { tone: model.tone } : {}),
    source: changed ? "merged" : "model",
  };
}

/** Types de signaux à lever pour cette classification. */
export function signalsFor(c: AlmaClassification): string[] {
  const out: string[] = [];
  if (c.frustration >= 2) out.push("alma_frustration");
  if (c.bug_suspected) out.push("alma_bug_report");
  if (c.churn) out.push("alma_churn");
  if (c.unanswered) out.push("alma_unanswered");
  return out;
}

/** Le bouton « Écrire à Jérémie et Elisa » s'affiche sous la réponse. */
export function needsHumanContact(c: AlmaClassification): boolean {
  return c.frustration >= 2 || c.bug_suspected || c.unanswered || c.churn;
}
