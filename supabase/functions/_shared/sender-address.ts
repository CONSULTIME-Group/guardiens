// Adresse d'expédition unique des campagnes et emails signés Guardiens.
//
// Vérifié le 07/08/2026 : `bonjour@guardiens.fr` n'a jamais reçu le moindre
// message (aucune ligne dans email_send_log depuis la création du projet),
// rien ne prouve qu'une boîte existe derrière. `contact@guardiens.fr` reçoit
// et délivre (15 emails reçus entre le 28/05 et le 06/08, zéro rebond).
//
// Les campagnes demandent des réponses : l'expéditeur doit donc être une
// adresse réellement relevée, jamais une adresse non répondable.
//
// Toute fonction d'envoi consomme ces constantes. Aucune adresse d'expédition
// en dur ailleurs : un test de non-régression le vérifie.

export const SENDER_ADDRESS = "contact@guardiens.fr";
export const SENDER_NAME = "Guardiens";
export const SENDER_FROM = `${SENDER_NAME} <${SENDER_ADDRESS}>`;
export const REPLY_TO_ADDRESS = SENDER_ADDRESS;

// Expéditeur des messages écrits à la première personne, adressés à des
// organisations et non à des membres (demandes d'accord aux associations).
export const PERSONAL_SENDER_NAME = "Jérémie et Elisa de Guardiens";
export const PERSONAL_SENDER_FROM = `${PERSONAL_SENDER_NAME} <${SENDER_ADDRESS}>`;

// Adresse de réponse de contact-reply, réutilisée par les campagnes signées
// des fondateurs (famille entraide) pour que chaque réponse aboutisse.
export const CONTACT_REPLY_ADDRESS = "contact.guardiens@gmail.com";

// Gabarits de campagne signés par les fondateurs.
export const FOUNDER_CAMPAIGN_TEMPLATES: readonly string[] = [
  "entraide-ligne-relance",
  "entraide-ligne-helps-with",
  "entraide-demander-coup-de-main",
  "owner-noel-2026",
  "owner-noel-v3-pret",
  "owner-noel-v3-photo",
  "owner-noel-v3-logement",
  "owner-noel-v3-relance",
  "owner-departure-question",
  "lettre-membres-novembre",
  // Lot NUR3 : emails signés « Elisa et Jérémie », réponse lue par les fondateurs.
  "discover-entraide",
  "discover-sorties",
  "reactivation-d60",
  // Lot CLE7b : annonce de « Les clés », une fois, signée Elisa et Jérémie.
  "lancement-les-cles",
  // Lot ENQ2 : annonce de l'enquête des premiers membres, signée Elisa et Jérémie.
  "enquete-premiers-membres",
  // Lot VOEUX1 : vœux 2027, signés Elisa et Jérémie.
  "voeux-2027",
  // Lot TRU1 : avis Trustpilot après une activité, signé Elisa et Jérémie.
  "invitation-trustpilot",
  "voeux-2027-actifs",
  "voeux-2027-avis",
  // Lot REL2 : relance de brouillon signée Elisa et Jérémie, réponse lue par les fondateurs.
  "sit-draft-reminder",
  // Lot REL3 : J+3 et brouillon presque prêt, signés Elisa et Jérémie.
  "owner-no-sit-j3",
  "sit-draft-almost-ready",
  // Lot REL4 (22/12/2026) : emails gardien refondus, signés des fondateurs.
  "onboarding-j1",
  "availability-nudge",
  "sitter-encourage-candidature",
  "dormant-sitter-nudge",
  "reactivation-d30",
  // Lot REL5 (22/12/2026) : relances de profil, signées des fondateurs.
  "relance-profil-incomplet",
  "nudge-missing-photo",
  "nudge-sitter-gallery-photo",
  "relance-cp-manquant",
];
export const FOUNDER_SENDER_NAME = "Elisa et Jérémie, Guardiens";

// Gabarits signés par un fondateur hors campagne : l'expéditeur par défaut
// est conservé, seule l'adresse de réponse est ajoutée pour que la réponse
// d'un membre aboutisse dans une boîte relevée.
export const FOUNDER_SIGNED_TEMPLATES: readonly string[] = [
  "admin-personal-message",
  "founder-personal-notice",
  "application-message-restored",
  "availability-nudge",
  "dormant-sitter-nudge",
  "owner-activation-nudge",
  "owner-no-sit-j3",
  "sitter-encourage-candidature",
];

/**
 * Lot NUR2 (30/11/2026) : un email écrit et signé par Jérémie seul
 * (« Qu'est-ce qui vous ferait envie ? », « je lis tout ») part à
 * son nom. Avant : expéditeur « Guardiens ».
 */
export const JEREMIE_SENDER_NAME = "Jérémie, Guardiens";
export const JEREMIE_SIGNED_TEMPLATES: readonly string[] = ["owner-envies-j3"];

/** Nom affiché et adresse de réponse selon le gabarit. */
export function transactionalSender(templateName: string, siteName: string, fromDomain: string): { from: string; reply_to?: string } {
  if (FOUNDER_CAMPAIGN_TEMPLATES.includes(templateName)) {
    // Nom entre guillemets : la virgule séparerait sinon deux adresses (RFC 5322).
    return { from: `"${FOUNDER_SENDER_NAME}" <noreply@${fromDomain}>`, reply_to: REPLY_TO_ADDRESS };
  }
  if (JEREMIE_SIGNED_TEMPLATES.includes(templateName)) {
    return { from: `"${JEREMIE_SENDER_NAME}" <noreply@${fromDomain}>`, reply_to: REPLY_TO_ADDRESS };
  }
  if (templateName === "contact-reply") {
    return { from: `${siteName} <noreply@${fromDomain}>`, reply_to: CONTACT_REPLY_ADDRESS };
  }
  if (FOUNDER_SIGNED_TEMPLATES.includes(templateName)) {
    return { from: `${siteName} <noreply@${fromDomain}>`, reply_to: REPLY_TO_ADDRESS };
  }
  return { from: `${siteName} <noreply@${fromDomain}>` };
}

/**
 * Lot EML1 (14/11/2026) : un email qui annonce le geste d'une personne
 * (« Maria Elisa vient à votre sortie ») porte son prénom dans l'expéditeur,
 * « Maria Elisa via Guardiens ». L'adresse et la réponse restent celles de
 * Guardiens : l'adresse email du membre n'est jamais exposée.
 */
export function personSenderFrom(firstName: unknown, fromDomain: string): string | null {
  if (typeof firstName !== "string") return null;
  const clean = firstName.replace(/["<>\\\r\n,;:@]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
  if (clean.length < 2) return null;
  return `"${clean} via Guardiens" <noreply@${fromDomain}>`;
}
