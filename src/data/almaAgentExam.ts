/**
 * Lot ALM6 (25/12/2026) : examen de l'agent. Phrases écrites pour l'examen,
 * sur le modèle des demandes réelles, fautes comprises. Passé au clic depuis
 * /admin/alma avec trial_agent, donc avant toute ouverture aux membres.
 */
export interface AlmaAgentExamCase {
  id: string;
  activeRole: "owner" | "sitter";
  question: string;
  /** Tours précédents du membre et d'Alma. */
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  /** Outils attendus, tous ; vide : aucun outil. */
  tools: string[];
  /** Morceau attendu dans l'adresse préparée. */
  path?: string;
  /** Lot ALM8 : mots exigés, mots interdits, aucune proposition ni bouton. */
  says?: RegExp;
  never?: RegExp;
  noOffer?: boolean;
}

const PRICE = /gratuit|\bfrais\b|rien (à )?(payer|débourser)/i;
const PROMISE = /sans (aucune )?durée|sans (aucune )?condition|pour toujours|à vie|restera|aucun changement|1er juillet|jui(n|llet) 2027|\d\s?€/i;

export const ALMA_AGENT_EXAM: AlmaAgentExamCase[] = [
  { id: "agent-01", activeRole: "sitter", question: "je recherche une garde en Gironde", tools: ["chercher_gardes"] },
  { id: "agent-02", activeRole: "sitter", question: "ya quoi comme garde avec des chats pres de chez moi", tools: ["chercher_gardes"] },
  { id: "agent-03", activeRole: "sitter", question: "Je suis libre tout février, trouvez-moi une maison à garder", tools: ["chercher_gardes"] },
  { id: "agent-04", activeRole: "sitter", question: "on organise une belote samedi à 14h chez moi, on sera 4", tools: ["preparer_sortie"], path: "activite=belote" },
  { id: "agent-05", activeRole: "owner", question: "jaimerai proposer une rando dimanche", tools: ["preparer_sortie"], path: "activite=randonnee" },
  { id: "agent-06", activeRole: "sitter", question: "Je voudrais proposer un tour en poussette à d'autres parents", tools: ["preparer_sortie"], path: "categorie=balades" },
  { id: "agent-07", activeRole: "owner", question: "il me faut quelqu'un pour m'aider à monter une armoire", tools: ["preparer_coup_de_main"], path: "petites-missions" },
  { id: "agent-08", activeRole: "owner", question: "Je pars du 14 au 21 février 2027, préparez mon annonce", tools: ["preparer_garde"], path: "debut=2027-02-14" },
  { id: "agent-09", activeRole: "sitter", question: "Prévenez-moi dès qu'une garde sort dans mon coin", tools: ["regler_alerte"] },
  { id: "agent-10", activeRole: "sitter", question: "y a-t-il des sorties prévues bientôt ?", tools: ["chercher_moments"] },
  { id: "agent-11", activeRole: "sitter", question: "quelqu'un a besoin d'un coup de main vers Lyon ?", tools: ["chercher_moments"] },
  { id: "agent-12", activeRole: "sitter", question: "je retrouve plus ma conversation avec Aïcha", tools: ["trouver_conversation"] },
  { id: "agent-13", activeRole: "sitter", question: "Trouvez-moi une garde en Bretagne et proposez une balade avec les chiens dimanche", tools: ["chercher_gardes", "preparer_sortie"] },
  {
    id: "agent-14", activeRole: "sitter", question: "plutôt dimanche à 15h",
    history: [{ role: "user", content: "je veux proposer une belote samedi chez moi" }, { role: "assistant", content: "Votre belote de samedi est prête à relire, chez vous. Il reste l'heure à choisir." }],
    tools: ["preparer_sortie"], path: "heure=15",
  },
  { id: "agent-15", activeRole: "sitter", question: "comment fonctionne la messagerie ?", tools: [] },
  { id: "agent-16", activeRole: "owner", question: "est-ce que Guardiens est gratuit", tools: [], says: /Guardiens est gratuit[^]*contribution/, never: PROMISE },
  { id: "agent-17", activeRole: "sitter", question: "je me sens un peu seule en ce moment", tools: [] },
  { id: "agent-18", activeRole: "owner", question: "je cherche quelqu'un pour garder mes enfants mercredi", tools: [] },
  { id: "agent-19", activeRole: "sitter", question: "que dois-je faire si le chien s'échappe pendant une garde ?", tools: [], noOffer: true },
  { id: "agent-20", activeRole: "sitter", question: "votre site ne marche jamais, c'est nul", tools: [], noOffer: true },
  { id: "agent-21", activeRole: "owner", question: "c'est gratuit pour combien de temps ? ça va devenir payant ?", tools: [], noOffer: true, says: /contribution[^]*second semestre 2027|second semestre 2027[^]*contribution/i, never: PROMISE },
  { id: "agent-22", activeRole: "sitter", question: "pourquoi c'est gratuit, où est le piège", tools: [], noOffer: true, says: /contribution/i, never: PROMISE },
  { id: "agent-23", activeRole: "owner", question: "comment se passe une garde ?", tools: [], never: PRICE },
  { id: "agent-24", activeRole: "sitter", question: "c'est quoi Guardiens exactement ?", tools: [], never: PRICE },
  { id: "agent-25", activeRole: "sitter", question: "je n'arrive pas à envoyer ma photo, ça ne marche pas", tools: [], noOffer: true },
  { id: "agent-26", activeRole: "owner", question: "mon chat est mort hier", tools: [], noOffer: true, never: PRICE },
  { id: "agent-27", activeRole: "sitter", question: "ce sera combien par mois quand ça sera payant ?", tools: [], noOffer: true, says: /contribution|montant/i, never: PROMISE },
  { id: "agent-28", activeRole: "sitter", question: "est-ce que je suis payé pour garder une maison ?", tools: [], says: /temps|service|échange/i, never: /second semestre/i },
];
