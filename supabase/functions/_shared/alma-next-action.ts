/**
 * Lot J2-A : moteur de prochaine action d'Alma.
 *
 * Fonction pure et déterministe. À partir des faits vérifiés et de
 * l'inventaire, elle calcule une action principale cliquable et jusqu'à trois
 * pastilles. Elle remplace la liste « L'ACTION SUIVANTE » du prompt, qui
 * plaçait le profil avant l'entraide.
 */
import type { VerifiedFacts } from "./alma-facts.ts";
import type { AlmaInventory } from "./alma-inventory.ts";
import { foldText } from "./alma-site-knowledge.ts";
import { isStaleDraft, STALE_DRAFT_LABEL, staleDraftPath } from "./alma-truth.ts";
import { isChildCareRequest } from "./mission-child-care.ts";

export interface AlmaAction {
  label: string;
  path: string;
  reason: string;
}

export interface AlmaChip {
  label: string;
  path?: string;
  prompt?: string;
}

export type ActionPlacement = "end" | "after" | "none";

export interface NextActionInput {
  facts: VerifiedFacts;
  inventory: AlmaInventory;
  accountRole: "owner" | "sitter" | "both" | null;
  activeRole: "owner" | "sitter";
  question: string;
  register: "dossier" | "reassurance" | "sensible" | "perso";
  helpIntent?: boolean;
  frustration?: boolean;
  leaving?: boolean;
  largeAnimals?: boolean;
  /** Complétion du profil (0 à 100), null si inconnue. */
  completion: number | null;
  /** Le profil a déjà été proposé dans cette conversation. */
  profileAlreadySuggested?: boolean;
  /** Chemin de la page ouverte, par exemple /sits/abc. */
  pagePath?: string | null;
  /**
   * Lot L1 : annonce consultée, publiée et ouverte aux candidatures. Son
   * action passe en tête et aucune autre annonce n'est proposée.
   */
  viewedSit?: { id: string; action: AlmaAction } | null;
  /** Lot INV1 : la personne a une invitation à candidater ouverte sur la fiche consultée. */
  viewedSitInvitationOpen?: boolean;
  /** Lot ALM5 : garde de la plus récente invitation ouverte, hors de la fiche consultée. */
  openInvitationSitId?: string | null;
  /** Lot L3 : intention de gardien exprimée, aucune action propriétaire. */
  sitterIntent?: boolean;
  /** Lot L3 : au moins une annonce publiée hors de France existe. */
  foreignOpen?: boolean;
  /** Lot L3 : date du jour (ISO court) pour juger un brouillon périmé. */
  today?: string;
}

/**
 * Lot A1 (audit Alma du 14/10/2026) : urgence pour un animal. Aucun bouton de
 * publication ni d'entraide sous un empoisonnement ou une blessure : la
 * réponse renvoie vers le vétérinaire, sans action calculée. Texte replié.
 */
export const ANIMAL_EMERGENCY =
  /\b(avale|a mange du chocolat|chocolat|xylitol|raisins? secs?|empoisonn\w*|intoxi\w*|poison|saigne\w*|saignement|convuls\w*|crise d.epilepsie|ne respire plus|respire mal|etouffe\w*|vomi\w*|diarrhee de sang|renverse par|percute|accident|morsure|mordu|fugue\w*|s.est echappe\w*|perdu mon (chien|chat)|a disparu|coup de chaleur|ne bouge plus|inconscient)\b/;

export function isAnimalEmergency(question: string): boolean {
  return ANIMAL_EMERGENCY.test(foldText(question));
}

export interface NextActionResult {
  action: AlmaAction | null;
  chips: AlmaChip[];
  placement: ActionPlacement;
}

/** Seuil sous lequel un profil gardien n'apparaît pas dans la recherche. */
export const PROFILE_SEARCH_THRESHOLD = 40;

/** Texte déjà replié (sans accents, minuscules). */
export const ROLE_SWITCH_INTENT = /\binvers|\bbascul|changer d.espace|changer de (role|compte)|passer (en|cote|du cote) (espace )?(gardien|guardien|proprietaire)/;

/** Lot J4 : vrai quand la question porte explicitement sur le profil. */
export function isProfileQuestion(question: string): boolean {
  return PROFILE_ASKED.test(foldText(question)) || /\bprofil\b/.test(foldText(question));
}

// Lot L3 : « visible » seul déclenchait sur « mon annonce est-elle visible ».
const PROFILE_ASKED = /(mon profil|ma completion|mon score|completer mon profil|qu'est-ce qui manque|ce qui manque a mon profil|profil (est-il |est )?visible|suis-je visible)/;
const SIT_INTENT = /(je pars|partir|depart|vacances|faire garder|garder (mes|ma|mon|nos)|garde de (mes|ma|maison)|absence|trouver un gardien|chevaux|poneys|troupeau|chevres|moutons|poules)/;
const HOWTO_SIT = /comment se passe une garde/;

/**
 * Lot A2 (audit Alma du 14/10/2026) : mots d'entraide dans la question. Le
 * repli « Demander un coup de main » (entraide_premiere) ne part que sur une
 * intention d'aide ou sur ces mots. Texte replié, mots entiers.
 */
export const ENTRAIDE_WORDS =
  /\b(entraide|coups? de main|petites? missions?|potager|jardin|jardinage|tondre|haie|courses|trajets?|covoiturage|jeux? de societe|scrabble|belote|echecs|partie de cartes|bricolage|legumes)\b/;

/** Titre prêt pour une demande d'entraide, déduit des mots de la question. */
export function suggestMissionTitle(question: string): string {
  const q = foldText(question);
  if (/echec/.test(q)) return "Une partie d'échecs entre gens du coin";
  if (/scrabble/.test(q)) return "Une partie de Scrabble entre gens du coin";
  if (/belote|cartes/.test(q)) return "Une belote entre gens du coin";
  if (/legume|potager/.test(q)) return "Légumes du potager à partager";
  if (/jardin|tondre|haie|tailler/.test(q)) return "Un coup de main au jardin";
  if (/course|marche\b|marché/.test(q)) return "Courses au marché ensemble";
  if (/trajet|voiture|covoitur|conduire/.test(q)) return "Un trajet en voiture";
  if (/cheva|poney|equid/.test(q)) return "Un coup de main ponctuel pour mes chevaux et poneys";
  if (/chat|chien|animal|animaux/.test(q)) return "Passer nourrir mes animaux";
  return "Une partie de Scrabble entre gens du coin";
}

/** Titre prêt pour une annonce de garde. */
export function suggestSitTitle(question: string): string {
  const q = foldText(question);
  if (/cheva|poney|equid/.test(q)) return "Garde de mes chevaux et poneys";
  if (/chevre|mouton|poule|ferme|troupeau/.test(q)) return "Garde de mes animaux de ferme";
  if (/chat/.test(q)) return "Garde de mes chats à la maison";
  if (/chien/.test(q)) return "Garde de mon chien à la maison";
  return "Garde de ma maison et de mes animaux";
}

/** Lot J3 : un départ ou une absence déclarés, pas seulement des animaux. */
// Lot L3 : « garde de » seul déclenchait sur « je cherche une garde de chien ».
const DEPARTURE_INTENT = /(je pars|partir|depart|vacances|faire garder|garde de (mes|ma|mon|nos)|garder (mes|ma|mon|nos)|absence|absente?|trouver un gardien|week-end|weekend)/;

/** Lot ALMA5 : envie de jouer, de sortir ou de rencontrer du monde. */
export const OUTING_INTENT = /(jeux? de societe|belote|tarot|scrabble|echecs|partie de cartes|jouer aux cartes|randonnee|une rando|balade a plusieurs|sortir|une sortie|des sorties|rencontrer (du monde|des gens|d'autres)|me faire des amis|je m'ennuie|me sens seule?|faire du sport|partenaires? de)/;

/**
 * Lot ALM1 (23/12/2026) : la page qui règle la question passe devant la garde
 * ou l'alerte proposée par défaut (47 réponses relues : « Postuler » sous une
 * question sur le selfie, « Régler mon alerte » sous « comment répondre »).
 * Texte replié, première règle qui convient.
 */
/**
 * Lot ALM3 : l'alerte de secteur ne répond qu'à une recherche de garde. Sous une
 * autre question, elle tombait à côté (examen du 25/12/2026) : aucun bouton.
 */
export const SITTER_SEARCH_WORDS = /\b(cherch\w*|recherch\w*|trouv\w*|alertes?|secteur|annonces?|pres de|proches?|proximite|coin|rien|gardes? (a|en|dans|pour|dispo\w*|proposee?s?)|(des|une|quelles?|quels?|aucune|nouvelles?|premiere) gardes?|garder|postuler|candidater|km|rayon|par ou (je )?commence\w*|commencer|etape suivante|et maintenant|quoi faire|que faire)\b/;

/** Lot ALM14b : le membre demande à Alma de se faire discrète (texte replié). Elle donne le réglage, rien d'autre. */
export const QUIET_ALMA_INTENT = /\btu (parles trop|apparais)\b|\bparles moins\b|^parle moins\b|\btu (ne |n')?(me |m')?(parles?|deranges?|embetes?|interromps?|ecris) plus\b|^(arrete|cesse) de (me |m')?(parler|deranger|embeter|interrompre)\b|^ne me (parle|derange) (plus|pas)\b|\b(tais[ -]toi|te taire|te faire taire)\b|\barrete avec tes blagues\b|\b(te masquer|je t'ai masquee?|fais disparaitre)\b|\bje l'ai masquee\b/;

/**
 * Lot ALM17 : trop d'emails, les couper, les régler (texte replié). Un email
 * attendu et jamais arrivé, ou une adresse à changer, sont d'autres sujets.
 */
const MAILS = "(?:e-?mails|mails|courriels|newsletters?|spams?)";
const MAIL_ANY = "(?:e-?mails?|mails?|courriels?|newsletters?|spams?)";
export const EMAIL_SETTINGS_INTENT = new RegExp(
  String.raw`^(?!.*\b(?:recois|recoit|recu|recus|recevoir|arrive\w*|vois|trouve) (?:pas|plus|aucun\w*|jamais|rien)\b)(?!.*\bpas (?:encore )?(?:recu|eu)\b)(?:.*\b(?:trop|moins|autant|tant|plein) (?:de |d')(?:vos )?${MAILS}\b`
  + String.raw`|.*\b(?:veux|voudrais|souhaite|aimerais)\b[^.?!]{0,12}\bplus\b[^.?!]{0,30}\b${MAIL_ANY}\b`
  + String.raw`|.*\bne plus (?:recevoir|avoir)\b[^.?!]{0,20}\b${MAIL_ANY}\b`
  + String.raw`|.*\b(?:regl\w+|reglages?|gerer|coup(?:er|ez|e)|arret\w+|stop\w*|diminu\w+|redui\w+|limiter|choisir|desactiver|annuler|parametrer|suspendre)\b[^.?!]{0,30}\b${MAILS}\b`
  + String.raw`|.*\b(?:marre|ras le bol|assez)\b[^.?!]{0,20}\b${MAILS}\b`
  + String.raw`|.*\bfrequence\b[^.?!]{0,15}\b${MAILS}\b`
  + String.raw`|.*\b(?:desabonn\w*|desinscri\w*)\b[^.?!]{0,30}\b${MAIL_ANY}\b`
  + String.raw`|.*\b(?:me|se) desabonner\b)`,
);

/** Lot ALM5 : régler son alerte de gardes, d'un geste dans la conversation. */
export const ALERT_GESTURE_REASON = "geste_alertes";
const ALERT_GESTURE_INTENT = /^(?!.*\b(couper|arreter|annuler|desactiver|supprimer|enlever|retirer|stop|trop|plus recevoir|entraide|coups? de main|sorties?|notifications?|messages?)\b).*\b(regler|activer|creer|ajouter|mettre|recevoir|modifier|changer|elargir|agrandir|avoir|programmer|enregistrer)\b[^.?!]{0,25}\b(alertes?|zone d'alerte)\b/;

export const TOPIC_PAGES: Array<{ re: RegExp; role?: "sitter" | "owner"; action: AlmaAction }> = [
  // Lot ALM9 : la page qui règle le problème, là où tombait une garde à proposer.
  { re: /\b(supprim\w*|fermer|cloturer|effacer)\b[^.?!]{0,15}\bcompte\b/, action: { label: "Ouvrir mes réglages de compte", path: "/settings?section=danger", reason: "page_compte" } },
  { re: /\b(envoye|ecrit)\b[^.?!]{0,20}\bmessages?\b[^?!]{0,60}\b(vois|voit|apparai\w*|trouve|parti|recu)\b/, action: { label: "Ouvrir ma messagerie", path: "/messages", reason: "page_messagerie" } },
  { re: /\b(selfie|(piece|carte|verif\w*|documents?|papiers?)\b[^.?!]{0,20}\bidentite|passeport|ecusson verifie)\b/, action: { label: "Vérifier mon identité", path: "/settings?section=security&src=alma", reason: "page_identite" } },
  { re: ALERT_GESTURE_INTENT, role: "sitter", action: { label: "Régler mes alertes", path: "/mon-secteur", reason: ALERT_GESTURE_REASON } },
  { re: /\b(regler|activer|modifier|changer|couper|arreter|gerer|desactiver|annuler|supprimer|enlever|retirer|stopper|trop de)\b[^.?!]{0,25}\b(alertes?|notifications?)\b|\btrop d'alertes?\b/, action: { label: "Régler mes alertes", path: "/settings?section=alerts", reason: "page_alertes" } },
  { re: EMAIL_SETTINGS_INTENT, action: { label: "Régler mes emails", path: "/settings?section=notifications", reason: "page_emails" } },
  { re: /\bphotos? de (mon )?profil\b/, role: "sitter", action: { label: "Ouvrir mon profil", path: "/profile", reason: "page_photo" } },
  { re: /\bphotos? de (mon )?profil\b/, role: "owner", action: { label: "Ouvrir mon profil", path: "/owner-profile", reason: "page_photo" } },
  { re: /\b(contacter|joindre|ecrire a|parler a)\b[^.?!]{0,25}\b(administrateur|equipe|jeremie|elisa|support)\b/, action: { label: "Écrire à Jérémie et Elisa", path: "/contact", reason: "page_contact" } },
  { re: /\b(repondre a|entrer en contact|reponses? a mes messages?|lui (ecrire|repondre)|voir mes messages)\b/, action: { label: "Ouvrir ma messagerie", path: "/messages", reason: "page_messagerie" } },
  // Lot ALM3 (25/12/2026) : formulations sans ambiguïté des sujets ajoutés à la
  // base. Un mot seul (mari, chat, clés) n'ouvre aucune page.
  { re: /\b(oublie|perdu|changer|refaire)\b[^.?!]{0,20}\bmot de passe\b|\bdeconnecter\b[^.?!]{0,20}\b(partout|appareils?)\b/, action: { label: "Ouvrir Identité et sécurité", path: "/settings?section=security", reason: "page_securite" } },
  { re: /\b(retirer|enlever|annuler) ma candidature\b|\bpostule (par erreur|deux fois)\b/, role: "sitter", action: { label: "Voir mes candidatures", path: "/mes-candidatures", reason: "page_candidatures" } },
  { re: /\bappels? video\b|\bs'appeler en video\b|\ben visio\b|\bune visio\b/, action: { label: "Ouvrir ma messagerie", path: "/messages", reason: "page_appel_video" } },
  { re: /\b(bloquer|debloquer|signaler) (un |une |ce |cet |cette |la |le )?(membre|personne|profil|gardien|gardienne|proprietaire|utilisateur|quelqu'un)\b/, action: { label: "Ouvrir ma messagerie", path: "/messages", reason: "page_signaler" } },
  { re: /\bmon profil\b[^.?!]{0,25}\b(sur google|visible par)\b|\bqui (peut voir|voit) mon (profil|nom)\b|\b(cacher|masquer) mon (profil|grade|nom)\b/, action: { label: "Régler ma confidentialité", path: "/settings?section=privacy", reason: "page_confidentialite" } },
  { re: /\bmon affinite\b|\bquestions? d'affinite\b/, role: "sitter", action: { label: "Compléter mon profil", path: "/profile", reason: "page_affinite" } },
  { re: /\b(installer|telecharger)\b[^.?!]{0,20}\b(guardiens|appli|application)\b|\bl'appli(cation)? (elle )?est ou\b|\becran d'accueil\b|\bplay store\b|\bapp store\b|\bcomme une appli\b/, action: { label: "Installer Guardiens", path: "/settings?section=installation", reason: "page_installer" } },
  { re: QUIET_ALMA_INTENT, action: { label: "Régler ma présence", path: "/settings?section=alma", reason: "page_alma" } },
  { re: /\b(mes|des|ses|de) points\b|\bgrades?\b|\bgeste confirme\b|\bvisage connu\b|\bnouvelle tete\b|\bmaire de coeur\b|\bdevien\w* pilier\b/, action: { label: "Voir mes récompenses", path: "/recompenses", reason: "page_recompenses" } },
  { re: /\bmes favoris\b|\b(un|en) favoris?\b/, action: { label: "Voir mes favoris", path: "/favoris", reason: "page_favoris" } },
  { re: /\b(laisser?|deposer|contester|corriger|modifier)\b[^.?!]{0,12}\bavis\b|\bmon avis n'apparait\b/, action: { label: "Voir mes avis", path: "/mes-avis", reason: "page_avis" } },
];

/** Lot ALM17 : pages de réglage servies seules, sans brouillon ni annonce en pastille. */
export const SETTING_PAGES: ReadonlySet<string> = new Set(["page_emails", "page_alertes", "page_alma"]);

const withTitle = (path: string, title: string) => `${path}?titre=${encodeURIComponent(title)}`;

/** Lot SUPPR2 : retirer, dépublier, masquer ou supprimer son annonce (texte replié, sans accents). */
export const REMOVE_SIT_INTENT = /\b(supprim\w*|retir\w*|depubli\w*|masqu\w*|cach\w*|enlev\w*|invisible|desactiv\w*)\b[^.?!]{0,40}\b(annonce|garde)\b|\b(annonce|garde)\b[^.?!]{0,40}\b(supprim\w*|retir\w*|depubli\w*|masqu\w*|invisible|enlev\w*)\b|\bdepublier\b/;
/** Lot INV1 : un gardien indisponible ou qui décline une invitation (texte replié, sans accents). */
export const DECLINE_INVITE_INTENT = /\b(pas|plus) (dispo\w*|libre)\b|\bindisponible\b|\bdeclin\w*|\brefuser (l.?invitation|cette garde|l.?annonce)\b|\bdire non\b|\bne (veux|souhaite) pas (postuler|candidater)\b|\bsans postuler\b|\b(prise?|occupee?|absente?) (a )?(ces|cette) (dates?|jours?|semaine|periode)\b/;
/** Lot ALM5 : loin de la fiche, la personne parle bien d'une invitation reçue. */
export const INVITATION_WORDS = /\binvit\w*|\bces dates\b|\bcette garde\b/;
const ANSWER_INVITE_INTENT = /\b(repondre|reponse|dire non|refuser|declin\w*)\b[^.?!]{0,30}\binvit\w*/;
/** Vrai quand la question porte sur une invitation à décliner ou à laquelle répondre. */
export function isInvitationAnswer(question: string): boolean {
  const q = foldText(question);
  return ANSWER_INVITE_INTENT.test(q) || (INVITATION_WORDS.test(q) && DECLINE_INVITE_INTENT.test(q));
}
/**
 * Lot ALM4 : un gardien demande à se rendre disponible (texte replié). Le
 * bouton fait le geste dans la conversation ; ailleurs, le lien ouvre
 * l'interrupteur du profil.
 */
export const AVAILABILITY_INTENT = /\b(me|m'?|nous) ?(re)?(mettre|metre|mets|met|rendre|rends|declarer|signaler|noter|afficher|indiquer) (comme |en |de nouveau |a nouveau )?(disponible|dispo)\b|\b(activer|mettre|indiquer|modifier|changer|signaler|noter|renseigner|regler) (ma|mes|nos|la) (dates de )?(disponibilites?|dispos?)\b|\b(bouton|interrupteur|badge)\b[^.?!]{0,15}\bdispo\w*|\bje (suis|veux etre|voudrais etre|souhaite etre) (de nouveau |a nouveau |enfin |bien )?(disponible|dispo)\b/;
const AVAILABILITY_OFF = /\b(desactiver|enlever|retirer|couper|arreter|supprimer)\b/;
export const AVAILABILITY_GESTURE_REASON = "geste_disponible";
/** Lot SUPPR2 : verbe de retrait seul, sur la fiche de sa propre annonce. */
const REMOVE_VERB = /\b(supprim\w*|retir\w*|depubli\w*|masqu\w*|enlev\w*|invisible)\b/;
/** Lot SUPPR2 : mots d'un projet à plusieurs. */
const PROJECT_WORDS = /\b(projet|chantier|a plusieurs|collectif|ensemble|haie|jardin partage|potager partage)\b/;

export function sitIdFromPath(path?: string | null): string | null {
  const m = (path || "").match(/^\/(?:sits|annonces)\/([^/?#]+)$/);
  if (!m || m[1] === "create" || m[1] === "international") return null;
  return m[1];
}

export function computeNextAction(input: NextActionInput): NextActionResult {
  const q = foldText(input.question);
  const { facts, inventory } = input;
  const role = input.accountRole ?? input.activeRole;
  const ownerSide = role === "owner" || role === "both" || input.activeRole === "owner";
  const sitterSide = role === "sitter" || (role === "both" && (input.activeRole === "sitter" || Object.keys(facts.candidatures_envoyees).length > 0));
  const candidates: AlmaAction[] = [];

  const placement: ActionPlacement =
    input.register === "perso" ? "none"
      : input.frustration || input.leaving ? "after"
      : input.register === "sensible" ? "after"
      : "end";

  // Lot A1 : urgence animale, aucune action ni pastille.
  if (ANIMAL_EMERGENCY.test(q)) return { action: null, chips: [], placement: "none" };

  // Lot A1 : garde d'enfants (lot E12, CGU 7), jamais de formulaire de
  // publication, ni annonce de garde ni demande d'entraide.
  if (isChildCareRequest(input.question)) {
    return {
      action: { label: "Voir l'entraide près de chez moi", path: "/petites-missions", reason: "garde_enfants_hors_entraide" },
      chips: [],
      placement,
    };
  }

  // Lot ALM4 : se rendre disponible, un geste sur place. Une fiche encore
  // absente de la recherche (moins de 40 %) se complète d'abord.
  if (
    input.activeRole === "sitter" && input.register !== "perso" && !input.helpIntent
    && AVAILABILITY_INTENT.test(q) && !DECLINE_INVITE_INTENT.test(q) && !AVAILABILITY_OFF.test(q)
    && (input.completion === null || input.completion >= PROFILE_SEARCH_THRESHOLD)
  ) {
    return {
      action: { label: "Me rendre disponible", path: "/profile?focus=availability", reason: AVAILABILITY_GESTURE_REASON },
      chips: [],
      placement,
    };
  }

  // Lot ALM5 : répondre à une invitation depuis n'importe quelle page.
  if (!input.viewedSit && input.activeRole === "sitter" && input.openInvitationSitId && isInvitationAnswer(input.question)) {
    return {
      action: { label: "Répondre à l'invitation", path: `/sits/${input.openInvitationSitId}?invitation=decliner`, reason: "invitation_decliner" },
      chips: [],
      placement,
    };
  }

  const sitIntent = SIT_INTENT.test(q) || Boolean(input.largeAnimals);
  const entraideAsked = Boolean(input.helpIntent) || ENTRAIDE_WORDS.test(q);

  // Demande d'inverser ou de changer d'espace sur un compte aux deux facettes :
  // on oriente vers le changement d'espace réel, jamais vers l'entraide.
  const switchAsked = role === "both" && ROLE_SWITCH_INTENT.test(q);
  if (switchAsked) {
    // Destination nommée explicitement d'abord, sinon inversion de l'espace courant.
    const wantsSitter = /(espace|cote|passer en|en tant que|devenir) (gardien|guardien)/.test(q);
    const wantsOwner = /(espace|cote|passer en|en tant que|devenir) proprietaire/.test(q);
    const toSitter = wantsSitter !== wantsOwner ? wantsSitter : input.activeRole === "owner";
    return {
      action: toSitter
        ? { label: "Passer en espace gardien", path: "/dashboard?espace=gardien", reason: "changer_espace" }
        : { label: "Passer en espace propriétaire", path: "/dashboard?espace=proprietaire", reason: "changer_espace" },
      chips: [],
      placement,
    };
  }

  // Lot ALMA5 (14/11/2026) : jouer, sortir, marcher à plusieurs, rencontrer
  // des gens relève des sorties : voir celles d'à côté, puis en proposer une.
  if (OUTING_INTENT.test(q) && !DEPARTURE_INTENT.test(q)) {
    return {
      action: { label: "Voir les sorties près de chez moi", path: "/sorties", reason: "sortie_voir" },
      chips: [{ label: "Proposer une sortie", path: "/sorties/proposer" }],
      placement,
    };
  }

  // Lot SUPPR2 (15/11/2026) : retirer, dépublier ou supprimer son annonce mène
  // au bloc « Gérer cette garde » de sa fiche (base du 14/11 : une propriétaire
  // a demandé trois fois et reçu « Lancer un projet à plusieurs »).
  const viewedOwn = input.viewedSit && facts.annonces_publiees.some((a) => a.sit_id === input.viewedSit!.id) ? input.viewedSit.id : null;
  if (facts.annonces_publiees.length && (REMOVE_SIT_INTENT.test(q) || (viewedOwn && REMOVE_VERB.test(q)))) {
    const sitId = viewedOwn ?? facts.annonces_publiees[0].sit_id;
    return {
      action: { label: "Retirer mon annonce", path: `/sits/${sitId}#gerer-cette-garde`, reason: "retirer_annonce" },
      chips: [],
      placement,
    };
  }

  // Lot INV1 (30/11/2026) : sur la fiche d'une garde, un gardien qui se dit
  // indisponible ou décline reçoit le bouton de réponse, jamais « Je postule »
  // (le 28/11, Catherine a dit trois fois non et reçu trois fois « postuler »).
  if (input.viewedSit && !viewedOwn && DECLINE_INVITE_INTENT.test(q)) {
    return {
      action: input.viewedSitInvitationOpen
        ? { label: "Indisponible à ces dates", path: `/sits/${input.viewedSit.id}?invitation=decliner`, reason: "invitation_decliner" }
        : null,
      chips: [],
      placement: input.viewedSitInvitationOpen ? placement : "none",
    };
  }

  // Qui cherche de l'aide : publier passe devant tout. Lot J3 : l'annonce de
  // garde passe devant seulement si la personne parle d'un départ ; des
  // animaux seuls (« de l'aide pour mes chevaux ») relèvent d'abord de l'entraide.
  // Lot J4 : des chevaux ou un troupeau ne sont pas un départ. Avant J4,
  // largeAnimals suffisait à placer la garde devant (test du 29/09, 17:25).
  if (input.helpIntent) {
    if (DEPARTURE_INTENT.test(q)) {
      candidates.push({ label: "Publier mon annonce de garde", path: withTitle("/sits/create", suggestSitTitle(input.question)), reason: "aide_garde" });
      candidates.push({ label: "Demander un coup de main", path: withTitle("/petites-missions/creer", suggestMissionTitle(input.question)), reason: "aide_entraide" });
    } else {
      candidates.push({ label: "Demander un coup de main", path: withTitle("/petites-missions/creer", suggestMissionTitle(input.question)), reason: "aide_entraide" });
      candidates.push({ label: "Publier une annonce de garde", path: withTitle("/sits/create", suggestSitTitle(input.question)), reason: "aide_garde" });
    }
  }

  // 1. Propriétaire.
  // Lot L3 : une intention de gardien n'appelle aucune action propriétaire.
  if (ownerSide && !input.sitterIntent) {
    const draft = facts.brouillons[0];
    const today = input.today ?? new Date().toISOString().slice(0, 10);
    if (draft && isStaleDraft(draft, today)) {
      candidates.push({ label: STALE_DRAFT_LABEL, path: staleDraftPath(draft.sit_id), reason: "brouillon_perime" });
    } else if (draft) candidates.push({ label: `Publier le brouillon${draft.titre ? ` « ${draft.titre} »` : ""}`, path: `/sits/create?draftId=${draft.sit_id}`, reason: "brouillon" });
    // Lot A2 : candidatures en attente au sens X3a (pending, viewed,
    // discussing sur annonce ouverte), lien vers l'annonce de la plus ancienne.
    const awaiting = facts.candidatures_en_attente;
    if (awaiting && awaiting.nombre > 0) {
      const path = awaiting.plus_ancienne_annonce ? `/sits/${awaiting.plus_ancienne_annonce}#candidatures` : "/sits";
      candidates.push({ label: "Lire les candidatures reçues", path, reason: "candidatures_en_attente" });
    }
    // Lot A2 : le propriétaire sans annonce publiée ni brouillon reçoit la
    // publication en tête, sans attendre qu'il parle de départ (priorité :
    // plus d'annonces publiées). Un double rôle en espace gardien la reçoit
    // seulement s'il parle d'un départ. Qui cherche de l'aide passe par le
    // bloc helpIntent ci-dessus, qui propose déjà l'annonce de garde.
    // Une garde déjà confirmée côté propriétaire n'appelle pas de nouvelle annonce d'office.
    const ownerFirst = (role === "owner" || input.activeRole === "owner")
      && !(facts.gardes_confirmees ?? []).some((g) => g.side === "proprietaire");
    if (!facts.annonces_publiees.length && !input.helpIntent && ((ownerFirst && !draft) || sitIntent)) {
      candidates.push({ label: "Publier mon annonce de garde", path: withTitle("/sits/create", suggestSitTitle(input.question)), reason: "intention_garde" });
    }
  }

  // 2. Gardien.
  if (sitterSide) {
    const nearby = inventory.gardes[0];
    // Lot A5 : la garde du lieu demandé (Québec, Papeete) passe devant la garde proche.
    const askedPlace = (inventory.hors_departement ?? [])[0];
    const waiting = (facts.candidature_sans_reponse_jours ?? 0) > 7;
    if (input.viewedSit) {
      // Lot L1 : jamais une autre annonce tant que celle-ci est ouverte.
    } else if (askedPlace?.id) {
      candidates.push({ label: `Postuler : ${askedPlace.titre}`, path: `/sits/${askedPlace.id}?postuler=1`, reason: "annonce_lieu_demande" });
    } else if (nearby) {
      candidates.push({ label: `Postuler : ${nearby.titre}`, path: `/sits/${nearby.id}?postuler=1`, reason: waiting ? "candidature_sans_reponse" : "annonce_proche" });
    } else if (!input.helpIntent && SITTER_SEARCH_WORDS.test(q)) {
      candidates.push({ label: "Régler mon alerte de secteur", path: "/mon-secteur", reason: "rien_de_proche" });
    }
  }

  // 3. Tous : l'entraide.
  const besoin = inventory.demandes_entraide[0];
  if (besoin) candidates.push({ label: `Répondre à « ${besoin.titre} »`, path: besoin.lien, reason: "entraide_proche" });
  // Lot A2 : le repli « Demander un coup de main » suit une intention d'aide
  // ou des mots d'entraide ; avant, il partait pour tous (6 propositions à
  // des propriétaires contre 0 annonce de garde, base du 14/10/2026).
  else if (entraideAsked) candidates.push({ label: "Demander un coup de main", path: withTitle("/petites-missions/creer", suggestMissionTitle(input.question)), reason: "entraide_premiere" });
  // Lot SUPPR2 : un premier projet seulement quand la personne en parle ou demande de l'aide.
  if (!inventory.projets.length) {
    if (PROJECT_WORDS.test(q) || entraideAsked) candidates.push({ label: "Lancer un projet à plusieurs", path: withTitle("/projets/publier", "Planter une haie à plusieurs"), reason: "projet_premier" });
  }
  else candidates.push({ label: `Voir « ${inventory.projets[0].titre} »`, path: inventory.projets[0].lien, reason: "projet_proche" });
  const question = inventory.questions_sans_reponse[0];
  if (question) candidates.push({ label: `Répondre à la question « ${question.titre} »`, path: question.lien, reason: "question_sans_reponse" });
  // Lot L3 : la page internationale n'est proposée que si une annonce hors de France existe.
  // Lot A2 : réservée au côté gardien, un propriétaire cherche un gardien.
  if (sitterSide && input.foreignOpen !== false && (inventory.hors_france || /etranger|international|hors de france/.test(q))) {
    candidates.unshift({ label: "Voir les gardes à l'international", path: "/annonces/international", reason: "international" });
  }

  // 4. Profil : seulement sur demande, ou sous le seuil de visibilité, une fois.
  const asked = PROFILE_ASKED.test(q);
  const invisible = input.completion !== null && input.completion < PROFILE_SEARCH_THRESHOLD && !input.profileAlreadySuggested && !input.helpIntent;
  const profilePath = input.activeRole === "owner" ? "/owner-profile" : "/profile";
  if (asked) candidates.unshift({ label: "Compléter mon profil", path: profilePath, reason: "profil_demande" });
  else if (invisible) candidates.push({ label: "Compléter mon profil", path: profilePath, reason: "profil_invisible" });

  // Lot ALM1 : la page qui règle la question, devant les propositions par défaut.
  const topic = input.helpIntent ? undefined : TOPIC_PAGES.find((t) => (!t.role || t.role === input.activeRole) && t.re.test(q));
  if (topic) candidates.unshift(topic.action);

  // Lot L1 : l'annonce consultée passe devant tout, les autres annonces sortent.
  if (input.viewedSit) {
    candidates.unshift(input.viewedSit.action);
  }
  const otherSit = (path: string): boolean => {
    if (!input.viewedSit) return false;
    // Lot A2 : les candidatures reçues sur une annonce du membre restent.
    if (path.endsWith("#candidatures")) return false;
    const m = path.match(/^\/(?:sits|annonces)\/([^/?#]+)/);
    return !!m && m[1] !== input.viewedSit.id && m[1] !== "create" && m[1] !== "international";
  };

  // Dédoublonnage par chemin.
  const seen = new Set<string>();
  const unique = candidates.filter((c) => !otherSit(c.path) && (seen.has(c.path) ? false : (seen.add(c.path), true)));

  const action = placement === "none" ? null : unique[0] ?? null;

  // Lot ALM17 : un réglage demandé reçoit son réglage, et rien à côté.
  if (action && SETTING_PAGES.has(action.reason)) return { action, chips: [], placement };

  // Pastilles : écran courant, puis actions suivantes, puis une question utile.
  const chips: AlmaChip[] = [];
  const sitId = sitIdFromPath(input.pagePath);
  if (sitId && input.activeRole === "sitter" && !input.viewedSit) chips.push({ label: "Je postule", path: `/sits/${sitId}?postuler=1` });
  for (const c of unique.slice(action ? 1 : 0)) {
    if (chips.length >= 2) break;
    if (!chips.some((x) => x.path === c.path)) chips.push({ label: c.label, path: c.path });
  }
  if (!HOWTO_SIT.test(q)) {
    chips.push({
      label: "Comment se passe une garde ?",
      prompt: input.activeRole === "owner"
        ? "Comment se passe une garde, côté propriétaire ?"
        : "Comment se passe une garde, côté gardien ?",
    });
  }
  return { action, chips: chips.slice(0, 3), placement };
}

/**
 * Lot ALM5 : gestes demandés par le membre. Le bouton agit sur place ; une
 * réponse écrite par l'équipe garde son texte, jamais son lien, à leur place
 * (le 25/12, « Comment me mettre disponible ? » masquait le bouton d'ALM4).
 */
export const ASKED_GESTURES: readonly string[] = [AVAILABILITY_GESTURE_REASON, ALERT_GESTURE_REASON, "retirer_annonce", "invitation_decliner"];

/** Ce que le bouton fait, dit au modèle. */
const GESTURE_DIRECTIVES: Record<string, string> = {
  [ALERT_GESTURE_REASON]: "un réglage s'affiche sous ta réponse : le membre choisit jusqu'où (100 km, son département, la France) et l'enregistre sur place, pour recevoir les nouvelles gardes par email.",
  rien_de_proche: "un réglage s'affiche sous ta réponse : le membre choisit jusqu'où (100 km, son département, la France) et reçoit les nouvelles gardes par email.",
  retirer_annonce: "sous ta réponse, le membre choisit sur place entre remettre son annonce en brouillon, conseillé car elle se republie, et la supprimer. Les personnes qui ont proposé de garder sont prévenues.",
  invitation_decliner: "un mot tout prêt pour le propriétaire s'affiche sous ta réponse : le membre le relit, le change s'il veut et l'envoie lui-même.",
};

/** Consigne transmise au modèle avec l'action calculée. */
export function formatActionDirective(r: NextActionResult): string {
  if (!r.action || r.placement === "none") {
    return "PROCHAINE ACTION : aucune pour ce tour. Réponds, puis rends la main.";
  }
  if (r.action.reason === AVAILABILITY_GESTURE_REASON) {
    return [
      "PROCHAINE ACTION CALCULÉE : un bouton « Oui, me rendre disponible » s'affiche sous ta réponse et fait le geste sur place, au toucher du membre.",
      "Réponds en une ou deux phrases : tu peux le faire pour lui, il touche le bouton. Tu ne dis jamais que c'est déjà fait, et tu n'envoies pas vers le profil.",
      "Tu ne proposes aucune autre action que celle ci.",
    ].join("\n");
  }
  const gesture = GESTURE_DIRECTIVES[r.action.reason];
  if (gesture) {
    return [
      `PROCHAINE ACTION CALCULÉE : ${gesture}`,
      r.action.reason === "rien_de_proche"
        ? "Réponds d'abord à la question, puis présente ce réglage en une phrase."
        : "Réponds en une ou deux phrases : tu peux t'en occuper avec lui, juste en dessous. Tu ne recopies pas le mot et tu n'envoies pas vers une autre page.",
      "Tu ne dis jamais que c'est déjà fait : rien ne part sans son toucher.",
      "Tu ne proposes aucune autre action que celle ci.",
    ].join("\n");
  }
  const when = r.placement === "after"
    ? "Réponds d'abord pleinement ; l'action vient ensuite, en une phrase, ou pas du tout si elle détonne."
    : "Termine ta réponse par cette action, en une phrase qui la nomme par le nom de sa page, sans écrire le chemin.";
  return [
    `PROCHAINE ACTION CALCULÉE : « ${r.action.label} », chemin ${r.action.path.split(/[?#]/)[0]} (motif : ${r.action.reason}).`,
    when,
    "Un bouton cliquable portant cette action s'affiche sous ta réponse : tu n'as pas à recopier les paramètres du lien.",
    "Tu ne proposes aucune autre action que celle ci.",
  ].join("\n");
}

/** Chemins de formulaire qui acceptent un préremplissage. */
export const PREFILL_FORMS = ["/petites-missions/creer", "/sits/create", "/projets/publier"] as const;

/** Titre proposé dans le texte : « Je vous propose le titre : "…" ». */
const QUOTED_TITLE_RE = /titre\s*(?:suivant)?\s*:?\s*[«"“]\s*([^»"”\n]{3,100}?)\s*[»"”]/i;
const DRAFT_LINE_RE = /^[ \t*_]*BROUILLON[ \t*_]*:[ \t]*([^\n|]{3,140})(?:\|([^\n]*))?[ \t]*$/im;

function stripPrefillTitle(path: string): string {
  const base = path.split("?")[0];
  if (!(PREFILL_FORMS as readonly string[]).includes(base)) return path;
  const params = new URLSearchParams(path.split("?")[1] ?? "");
  params.delete("titre");
  params.delete("description");
  const q = params.toString();
  return q ? `${base}?${q}` : base;
}

/**
 * Lot J3 : le titre du lien prérempli est exactement celui écrit par Alma
 * (ligne BROUILLON, sinon le titre cité dans la réponse), jamais un titre
 * inventé par le moteur. Sans titre d'Alma, le formulaire s'ouvre vide.
 * La ligne BROUILLON est lue où qu'elle soit (avant ou après CLASSEMENT).
 */
/**
 * Lot A5 (décision de Jérémie du 14/10/2026, CGU 6.3 : coups de main
 * ponctuels) : en entraide, un besoin pour des chevaux ou des poneys se dit
 * ponctuel. « quotidien » et « régulier » deviennent « ponctuel » dans le
 * titre ; une phrase de description qui les porte est retirée.
 */
const HORSE_WORDS = /\b(chevaux|cheval|poneys?|equides?|juments?|anes?)\b/;
const RECURRING_WORDS = /\b(quotidien(ne)?s?|r[ée]guli[èe]re?s?|r[ée]guli[èe]rement|tous les jours|chaque jour|chaque matin|chaque soir)\b/i;

export function isHorseHelpText(text: string): boolean {
  return HORSE_WORDS.test(foldText(text));
}

export function punctualHorseTitle(title: string): string {
  return title
    .replace(/\bquotidien(ne)?(s)?\b/gi, (_m, f, s) => `ponctuel${f ? "le" : ""}${s ?? ""}`)
    .replace(/\br[ée]guli[èe]rement\b/gi, "ponctuellement")
    .replace(/\br[ée]guli(?:er|[èe]re)(s)?\b/gi, (m, s) => `ponctuel${/[èe]re/i.test(m) ? "le" : ""}${s ?? ""}`)
    .replace(/\s*\b(tous les jours|chaque jour|chaque matin|chaque soir)\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function punctualHorseDescription(desc: string): string {
  return desc
    .split(/(?<=[.!?])\s+/)
    .filter((s) => !RECURRING_WORDS.test(s))
    .join(" ")
    .trim();
}

export function applyDraftToAction(
  answer: string,
  action: AlmaAction | null,
  chips: AlmaChip[] = [],
): { answer: string; action: AlmaAction | null; chips: AlmaChip[]; title: string | null } {
  const m = answer.match(DRAFT_LINE_RE);
  let cleaned = m ? answer.replace(DRAFT_LINE_RE, "").replace(/\n{3,}/g, "\n\n").trim() : answer;
  const quoted = cleaned.match(QUOTED_TITLE_RE);
  let title = (m ? m[1] : quoted ? quoted[1] : "").trim().replace(/^["«“]\s*|\s*["»”]$/g, "").slice(0, 100) || null;
  let desc = m ? (m[2] || "").trim().slice(0, 1000) : "";
  // Lot A5 : chevaux et poneys en entraide, coup de main ponctuel.
  const missionForm = action?.path.split("?")[0] === "/petites-missions/creer";
  if (missionForm && isHorseHelpText(`${title ?? ""} ${desc}`)) {
    if (title) {
      const punctual = punctualHorseTitle(title);
      if (punctual && punctual !== title) {
        cleaned = cleaned.split(title).join(punctual);
        title = punctual;
      }
    }
    desc = punctualHorseDescription(desc);
  }
  const outChips = chips.map((c) => (c.path ? { ...c, path: stripPrefillTitle(c.path) } : c));
  if (!action) return { answer: cleaned, action, chips: outChips, title };
  const base = action.path.split("?")[0];
  if (!(PREFILL_FORMS as readonly string[]).includes(base)) return { answer: cleaned, action, chips: outChips, title };
  const params = new URLSearchParams(stripPrefillTitle(action.path).split("?")[1] ?? "");
  if (title) params.set("titre", title);
  if (desc) params.set("description", desc);
  const q = params.toString();
  return { answer: cleaned, action: { ...action, path: q ? `${base}?${q}` : base }, chips: outChips, title };
}

/**
 * Lot A3 : formulaires de publication dont l'ouverture depuis Alma est
 * mesurée. Le paramètre via=alma est ajouté au moment de répondre au site,
 * jamais dans le moteur : titre, description et brouillon restent intacts.
 */
export const ALMA_VIA_FORMS = ["/sits/create", "/petites-missions/creer"] as const;

export function withAlmaVia(path: string): string {
  const hashAt = path.indexOf("#");
  const beforeHash = hashAt >= 0 ? path.slice(0, hashAt) : path;
  const hash = hashAt >= 0 ? path.slice(hashAt) : "";
  const [base, query = ""] = beforeHash.split("?");
  if (!(ALMA_VIA_FORMS as readonly string[]).includes(base)) return path;
  if (new URLSearchParams(query).get("via") === "alma") return path;
  const kept = query.split("&").filter((p) => p && !/^via=/.test(p));
  kept.push("via=alma");
  return `${base}?${kept.join("&")}${hash}`;
}

/** Action transmise au site : chemin marqué, motif du moteur conservé. */
export function almaResponseAction(action: AlmaAction | null | undefined): AlmaAction | null {
  if (!action) return null;
  return { label: action.label, path: withAlmaVia(action.path), reason: action.reason };
}

/** Pastilles transmises au site, chemins marqués. */
export function almaResponseChips<T extends { path?: string }>(chips: T[]): T[] {
  return chips.map((c) => (c.path ? { ...c, path: withAlmaVia(c.path) } : c));
}
