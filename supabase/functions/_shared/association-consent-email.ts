// Texte unique de la demande d'accord envoyée aux associations.
//
// Source de vérité côté serveur. La copie côté application vit dans
// `src/lib/associationConsentEmail.ts` et un test vitest échoue si les deux
// textes divergent.

export const ASSOCIATION_CONSENT_SUBJECT = "Une page pour {name} sur Guardiens";

export interface AssociationConsentInput {
  name: string;
  ficheUrl: string;
}

export const buildAssociationConsentText = ({ name, ficheUrl }: AssociationConsentInput): string =>
  `Bonjour,

Je me permets de vous contacter car, avec ma femme Elisa, nous avons créé une plateforme qui a pour objectif de favoriser l'entraide de proximité : garde de maison et d'animaux, coups de main du quotidien, et une page dédiée à chaque association (protection animale, nature, chantiers participatifs, solidarité, randonnées). L'inscription et la mise en relation ne coûtent rien : nous cherchons avant tout à créer un réseau et du lien.

Nous sommes très contents du démarrage, puisque nous avons déjà plus de 1 300 inscrits en quelques mois. Nous aimerions en profiter pour donner de la visibilité à des associations comme la vôtre, afin que vous puissiez vous présenter et peut-être obtenir ce dont vous avez besoin : des dons, du bénévolat ou quoi que ce soit d'autre. On se dit simplement que pour nous, le coût est nul, et que cela peut aider.

Nous aimerions simplement avoir votre accord. Vous pouvez voir ce que nous avons fait pour ${name} ici : ${ficheUrl}
Et découvrir Guardiens ici : https://guardiens.fr

Et évidemment, si vous souhaitez nous donner des informations supplémentaires sur votre association (photos, présentation, logo, lien vers vos dons…), n'hésitez pas !

En attendant votre retour,
Merci à vous,

Jérémie et Elisa
guardiens.fr`;

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const linkStyle = "color:#1a4d8f;";

/** Lettre sobre : paragraphes, police système, 15 px, fond blanc, 600 px. */
const letterHtml = (text: string, subject: string, ficheUrl: string): string => {
  const safeFicheUrl = escapeHtml(ficheUrl);
  const safeGuardiensUrl = escapeHtml("https://guardiens.fr");

  const body = escapeHtml(text)
    .replace(new RegExp(safeFicheUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), "§FICHE_URL§")
    .replace(new RegExp(safeGuardiensUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), "§GUARDIENS_URL§")
    .replace(/guardiens\.fr/g, "§SIGNATURE_URL§")
    .replace(/§FICHE_URL§/g, `<a href="${safeFicheUrl}" style="${linkStyle}">${safeFicheUrl}</a>`)
    .replace(/§GUARDIENS_URL§/g, `<a href="${safeGuardiensUrl}" style="${linkStyle}">${safeGuardiensUrl}</a>`)
    .replace(/§SIGNATURE_URL§/g, `<a href="${safeGuardiensUrl}" style="${linkStyle}">guardiens.fr</a>`);

  const paragraphs = body
    .split("\n\n")
    .map(
      (block) =>
        `<p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#1f2937;">${block.replace(/\n/g, "<br />")}</p>`,
    )
    .join("");

  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${escapeHtml(subject)}</title></head><body style="margin:0;padding:24px;background-color:#ffffff;"><div style="max-width:600px;margin:0 auto;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">${paragraphs}</div></body></html>`;
};

export const buildAssociationConsentHtml = (input: AssociationConsentInput): string =>
  letterHtml(buildAssociationConsentText(input), ASSOCIATION_CONSENT_SUBJECT.replace("{name}", input.name), input.ficheUrl);

export const buildAssociationConsentEmail = (input: AssociationConsentInput): {
  subject: string;
  text: string;
  html: string;
} => ({
  subject: ASSOCIATION_CONSENT_SUBJECT.replace("{name}", input.name),
  text: buildAssociationConsentText(input),
  html: buildAssociationConsentHtml(input),
});

// Lot OUT4 (24/12/2026) : un seul rappel, daté de la première demande. L'admin affiche ce texte même avant l'envoi.
export const REMINDER_MIN_DAYS = 14;
export const ASSOCIATION_REMINDER_SUBJECT = "Votre page sur Guardiens, un petit rappel";

export const buildAssociationReminderText = ({ name, ficheUrl, requestedAt }: AssociationConsentInput & { requestedAt: string }): string => {
  const day = new Date(requestedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" }).replace(/^1 /, "1er ");
  return `Bonjour,

Je vous ai écrit le ${day} au sujet de la page que nous avons préparée pour ${name} sur Guardiens. Je me permets un rappel, un seul : les messages se perdent vite à cette période.

La page est ici : ${ficheUrl}
Elle est gratuite. Elle présente ce que vous faites et ce dont vous avez besoin : bénévoles, dons, matériel.

Si elle vous convient, un simple « oui » en réponse nous suffit. Si vous préférez corriger une phrase, ajouter une photo ou retirer la page, dites-le-moi et je m'en occupe.

Merci pour tout ce que vous faites,

Jérémie et Elisa
guardiens.fr`;
};

export const buildAssociationReminderEmail = (input: AssociationConsentInput & { requestedAt: string }): { subject: string; text: string; html: string } => {
  const text = buildAssociationReminderText(input);
  return { subject: ASSOCIATION_REMINDER_SUBJECT, text, html: letterHtml(text, ASSOCIATION_REMINDER_SUBJECT, input.ficheUrl) };
};

/** Pourquoi une association ne reçoit pas de rappel ; null quand il peut partir. */
export function reminderRefusal(a: { status: string; contact_email: string | null; consent_status: string; consent_requested_at: string | null; consent_reminded_at: string | null }, now = Date.now()): string | null {
  if (a.consent_status !== "requested" || !a.consent_requested_at) return "aucune demande en attente";
  if (a.status !== "published") return "fiche hors du site";
  if (!a.contact_email?.trim()) return "adresse absente";
  if (a.consent_reminded_at) return "rappel déjà envoyé";
  if (now - Date.parse(a.consent_requested_at) < REMINDER_MIN_DAYS * 86_400_000) return `demande de moins de ${REMINDER_MIN_DAYS} jours`;
  return null;
}
