/**
 * Lot VE-2 (15/11/2026) : messages prêts pour les lignes « Écrire à… » de la
 * vue d'ensemble. Module pur : trois versions par sujet, bâties sur ce que le
 * signal sait (prénom, phrase du membre, sujet du blocage, annonce), toutes
 * modifiables avant l'envoi.
 *
 * Le même texte part par la messagerie Guardiens ou par l'email signé
 * (admin-personal-message) : salutation et formule de fin sont dans le corps.
 * Règles de contenu : ton chaleureux, phrases affirmatives, aucune promesse de
 * chercher un gardien, ponctuation sans tiret cadratin ni demi-cadratin.
 */
import { cityAt } from "@/lib/cityGrammar";

export interface MemberDraft {
  subject: string;
  body: string;
}

export type MemberDraftTopic = "alma_help" | "alma_churn" | "no_applications" | "dormant_sitter" | "account_welcome" | "owner_waiting" | "owner_started" | "candidate_started" | "owner_started_alone" | "candidate_owner_away" | "owner_dates" | "draft_missing" | "draft_past" | "mission_to_sit" | "helper_offer" | "mission_no_answer" | "mission_waiting" | "responder_author_away" | "mission_kept_silent" | "mission_kept_waiting" | "review_missing" | "draft_waiting" | "outing_past_alone" | "outing_upcoming" | "member_publish" | "member_finish" | "mission_stopped";

export interface MemberDraftContext {
  /** Prénom du destinataire ; vide quand il est inconnu. */
  name?: string | null;
  /** Phrase écrite par le membre à Alma. */
  quote?: string | null;
  /** Sujet du blocage repéré par Alma (« bouton suppression annonce »). */
  subjectHint?: string | null;
  city?: string | null;
  /** « dans 8 jours », « demain » ; null sans date de départ. */
  startsWhen?: string | null;
  /** Gardiens à proximité de l'annonce. */
  sittersNearby?: number | null;
  daysPublished?: number | null;
  /** Jours depuis la dernière candidature d'un gardien. */
  daysQuiet?: number | null;
  /** Lot ANN-2 : candidatures qui attendent une réponse, et depuis combien de jours. */
  waitingCount?: number | null;
  waitingDays?: number | null;
  /** « le 1er novembre » : début d'une garde déjà commencée. */
  startedOn?: string | null;
  /** Prénom du propriétaire, pour écrire à un candidat. */
  ownerName?: string | null;
  /** Lot ANN-7 : mois nommé dans le titre (« mars ») et dates saisies (« du 6 au 19 décembre »). */
  titleMonth?: string | null;
  datesLabel?: string | null;
  /** Lot ENT-ADM1 : titre du besoin d'entraide. */
  missionTitle?: string | null;
  /** Lot GAR1 : prénom de l'autre partie de la garde, et rôle du destinataire. */
  otherName?: string | null;
  /** Lot ANN8 : « 6 décembre », dernière visite du propriétaire. */
  ownerAwaySince?: string | null;
  /** Lot ANN8 : ce qui manque au brouillon (« une photo », « les dates »). */
  missing?: string[] | null;
  reviewRole?: "owner" | "sitter" | null;
  /** Lot SORT15 : la première sortie publiée sur Guardiens. */
  firstOuting?: boolean;
  /** Lot UTI1 : « un chien et deux chats ». */
  petsLabel?: string | null;
}

const hello = (name?: string | null) => (name?.trim() ? `Bonjour ${name.trim()},` : "Bonjour,");
const CLOSING = "Belle journée à vous,";
const READ_YOU = "Une réponse à ce message me suffit, je vous lis.";
const clean = (s: string) => s.replace(/[\u2014\u2013]/g, ",").replace(/\s+/g, " ").trim();
const quoted = (q?: string | null) => (q?.trim() ? `« ${clean(q).slice(0, 200)} »` : "");
const about = (hint?: string | null) => (hint?.trim() ? ` à propos de « ${clean(hint)} »` : "");
const inCity = (city?: string | null) => (city?.trim() ? ` à ${city.trim()}` : "");
const join = (parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join("\n\n");

const almaHelp = (c: MemberDraftContext): MemberDraft[] => {
  const q = quoted(c.quote);
  return [
    {
      subject: "Je prends le relais d'Alma",
      body: join([
        hello(c.name),
        `J'ai lu votre échange avec Alma${about(c.subjectHint)}${q ? `, et votre message ${q} m'est bien parvenu` : ""}. Alma s'est trompée de chemin, je vous présente mes excuses pour ce moment agaçant.`,
        "Je prends le relais. Dites-moi en une phrase ce que vous cherchiez à faire, je m'en occupe avec vous.",
        READ_YOU,
        CLOSING,
      ]),
    },
    {
      subject: "Votre message à Alma m'est parvenu",
      body: join([
        hello(c.name),
        `Merci d'avoir insisté auprès d'Alma${about(c.subjectHint)}. ${q ? `Votre message ${q} est arrivé jusqu'à moi` : "Votre message est arrivé jusqu'à moi"}, et vous aviez raison : la réponse reçue était à côté.`,
        "Racontez-moi où vous en êtes, avec vos mots. Je regarde votre compte et je vous réponds personnellement.",
        CLOSING,
      ]),
    },
    {
      subject: "On règle ça ensemble",
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. Alma m'a signalé votre échange${about(c.subjectHint)} et je préfère vous écrire directement.`,
        "Expliquez-moi ce que vous souhaitiez faire : je le fais avec vous, ou pour vous si vous préférez. Votre retour nous sert aussi à améliorer l'écran concerné pour tous les membres.",
        READ_YOU,
        CLOSING,
      ]),
    },
  ];
};

const almaChurn = (c: MemberDraftContext): MemberDraft[] => {
  const q = quoted(c.quote);
  return [
    {
      subject: "Votre avis compte pour nous",
      body: join([
        hello(c.name),
        `Alma m'a transmis votre message${q ? ` ${q}` : ""}. Merci de l'avoir écrit franchement.`,
        "J'aimerais comprendre ce qui vous a manqué sur Guardiens : votre retour nous aide à améliorer le site pour toute la communauté. Deux lignes en réponse me suffisent, je vous lis.",
        "Et si votre décision est prise, je m'occupe de votre demande avec le même soin.",
        CLOSING,
      ]),
    },
    {
      subject: "Un mot avant votre départ",
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. J'ai lu votre message à Alma${q ? ` (${q})` : ""} et je tenais à vous répondre moi-même.`,
        "Dites-moi ce qui a coincé : une annonce restée sans suite, un écran confus, autre chose ? Chaque retour de ce genre devient une amélioration du site.",
        "Votre choix reste le vôtre, et je le respecte entièrement.",
        CLOSING,
      ]),
    },
    {
      subject: "Merci pour votre franchise",
      body: join([
        hello(c.name),
        `Votre message à Alma est arrivé jusqu'à moi${q ? ` : ${q}` : ""}. Je le prends au sérieux.`,
        "Guardiens grandit grâce aux membres qui nous disent ce qui leur convient moins. Si vous avez une minute, racontez-moi votre expérience : je vous lis et je vous réponds personnellement.",
        CLOSING,
      ]),
    },
  ];
};

const noApplications = (c: MemberDraftContext): MemberDraft[] => {
  const since = c.daysPublished && c.daysPublished > 1 ? `depuis ${c.daysPublished} jours` : "depuis peu";
  const nearby = c.sittersNearby && c.sittersNearby > 0
    ? ` ${c.sittersNearby > 1 ? `${c.sittersNearby} gardiens vivent` : "Un gardien vit"} à proximité.`
    : "";
  const starts = c.startsWhen ? ` Votre départ approche (${c.startsWhen}).` : "";
  const LINK = "Le lien ci-dessous ouvre votre annonce.";
  return [
    {
      subject: `Votre annonce${inCity(c.city)} : trois gestes qui aident`,
      body: join([
        hello(c.name),
        `Votre annonce${inCity(c.city)} est en ligne ${since} et attend sa première candidature.${nearby}${starts}`,
        "Trois gestes aident une annonce à trouver son gardien : des photos lumineuses de la maison et des pièces de vie, un mot sur le quotidien de vos animaux, et des dates précises.",
        `${LINK} Si vous souhaitez un regard sur votre texte, une réponse à ce message me suffit, je vous lis.`,
        CLOSING,
      ]),
    },
    {
      subject: `Un coup d'œil sur votre annonce${inCity(c.city)}`,
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. Je suis passé voir votre annonce${inCity(c.city)}, en ligne ${since}.${nearby}`,
        "Les gardiens se décident quand ils se projettent : ils aiment voir où ils vivront (salon, chambre, jardin) et savoir à quoi ressemble une journée avec vos animaux. Quelques photos et deux lignes de plus changent souvent tout.",
        `${LINK} ${READ_YOU}`,
        CLOSING,
      ]),
    },
    {
      subject: `Votre annonce${inCity(c.city)} est bien visible`,
      body: join([
        hello(c.name),
        `Votre annonce${inCity(c.city)} est en ligne ${since} et visible par tous les gardiens.${nearby}${starts}`,
        "Pour donner envie de candidater, mettez en avant ce qui rend le séjour agréable : le cadre, les balades, le caractère de vos animaux. Un titre qui cite le lieu et les animaux attire aussi davantage de lectures.",
        `${LINK} Je reste à votre écoute, une réponse à ce message me suffit.`,
        CLOSING,
      ]),
    },
  ];
};

const dormantSitter = (c: MemberDraftContext): MemberDraft[] => {
  const quiet = c.daysQuiet && c.daysQuiet > 30 ? `Votre dernière candidature date d'il y a ${c.daysQuiet} jours` : "Votre dernière candidature date d'il y a quelque temps";
  const LINK = "Le lien ci-dessous ouvre les annonces du moment.";
  return [
    {
      subject: "De nouvelles gardes vous attendent",
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. Les propriétaires ont beaucoup apprécié vos gardes, et je voulais vous le dire. ${quiet}, alors je prends de vos nouvelles.`,
        "De nouvelles annonces sont arrivées ces dernières semaines, en France et au-delà. Votre profil compte parmi ceux que les propriétaires aiment recevoir.",
        `${LINK} ${READ_YOU}`,
        CLOSING,
      ]),
    },
    {
      subject: "Un petit mot de Guardiens",
      body: join([
        hello(c.name),
        `${quiet}. Tout va bien de votre côté ?`,
        "Si vos disponibilités ont changé, mettez simplement à jour votre profil : les propriétaires voient ainsi quand vous êtes libre. Et si une région vous fait envie, dites-la-moi, je vous signale volontiers les annonces qui y paraissent.",
        `${LINK} ${READ_YOU}`,
        CLOSING,
      ]),
    },
    {
      subject: "Merci pour vos gardes",
      body: join([
        hello(c.name),
        "Vos gardes ont laissé d'excellents souvenirs aux propriétaires, merci pour le soin que vous y mettez.",
        `${quiet}. Si quelque chose vous a freiné sur le site, racontez-le-moi : votre retour nous aide à l'améliorer pour tous les gardiens.`,
        `${LINK} Je vous lis avec plaisir.`,
        CLOSING,
      ]),
    },
  ];
};

const accountWelcome = (c: MemberDraftContext): MemberDraft[] => [
  {
    subject: "Bienvenue sur Guardiens",
    body: join([
      hello(c.name),
      "Je suis Jérémie, l'un des deux fondateurs de Guardiens. Bienvenue parmi nous, et merci pour votre première candidature.",
      "Un profil complet met les propriétaires en confiance : une photo, quelques lignes sur vous et votre expérience avec les animaux, et la vérification d'identité. Ces trois éléments font souvent la différence.",
      READ_YOU,
      CLOSING,
    ]),
  },
  {
    subject: "Ravi de vous compter parmi nous",
    body: join([
      hello(c.name),
      "Bienvenue sur Guardiens. J'ai vu votre inscription et votre candidature, vous démarrez sur les chapeaux de roue.",
      "Pour mieux vous connaître, dites-moi en deux lignes ce qui vous amène : vos animaux préférés, les régions qui vous attirent, vos expériences de garde. Je vous lis avec plaisir.",
      CLOSING,
    ]),
  },
  {
    subject: "Un mot de bienvenue",
    body: join([
      hello(c.name),
      "Merci d'avoir rejoint Guardiens. Je suis Jérémie, je réponds personnellement aux nouveaux membres.",
      "Complétez votre profil quand vous avez un moment (photo, présentation, vérification d'identité) : les propriétaires répondent plus volontiers aux gardiens qu'ils peuvent découvrir. Une question sur le site ? Répondez simplement à ce message.",
      CLOSING,
    ]),
  },
];

const waitingLine = (c: MemberDraftContext) => {
  const n = Math.max(1, Number(c.waitingCount) || 1);
  const who = n > 1 ? `${n} gardiens attendent` : "Un gardien attend";
  const since = c.waitingDays && c.waitingDays > 1 ? ` depuis ${c.waitingDays} jours` : "";
  return `${who} une réponse de votre part${since}`;
};
const ANSWER_HOW = "Depuis votre messagerie, ouvrez la candidature qui vous inspire confiance : vous échangez, vous posez vos questions, et vous acceptez quand vous êtes prêt. Un appel en visio ou une rencontre avant la garde reste possible si vous le souhaitez.";
const CLOSE_HOW = "Si vos plans ont changé, dépubliez votre annonce : chaque gardien est prévenu et se tourne vers une autre garde.";

const ownerWaiting = (c: MemberDraftContext): MemberDraft[] => {
  const starts = c.startsWhen ? ` Votre garde${inCity(c.city)} démarre ${c.startsWhen}.` : "";
  return [
    {
      subject: `Votre annonce${inCity(c.city)} : des gardiens attendent votre réponse`,
      body: join([
        hello(c.name),
        `${waitingLine(c)}.${starts} Je vous écris pour savoir où vous en êtes.`,
        ANSWER_HOW,
        CLOSE_HOW,
        READ_YOU,
        CLOSING,
      ]),
    },
    {
      subject: `Des candidatures pour votre annonce${inCity(c.city)}`,
      body: join([
        hello(c.name),
        `Bonne nouvelle : votre annonce${inCity(c.city)} a trouvé preneurs. ${waitingLine(c)}.${starts}`,
        "Les gardiens apprécient une réponse, même courte : un mot pour dire que vous réfléchissez suffit à les rassurer. Quand votre choix est fait, acceptez la candidature retenue depuis votre messagerie, les autres gardiens sont prévenus.",
        `${CLOSE_HOW} ${READ_YOU}`,
        CLOSING,
      ]),
    },
    {
      subject: "Un coup de main pour choisir votre gardien ?",
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. ${waitingLine(c)} pour votre annonce${inCity(c.city)}.${starts}`,
        "Pour choisir sereinement, regardez leurs profils, leurs avis et leur présentation, puis échangez avec celles et ceux qui vous plaisent. Le score d'affinité vous aide à repérer les gardiens les plus proches de vos attentes.",
        `${CLOSE_HOW} ${READ_YOU}`,
        CLOSING,
      ]),
    },
  ];
};

const ownerStarted = (c: MemberDraftContext): MemberDraft[] => {
  const since = c.startedOn ? ` le ${c.startedOn}` : "";
  return [
    {
      subject: `Votre garde${inCity(c.city)} : où en êtes-vous ?`,
      body: join([
        hello(c.name),
        `Votre garde${inCity(c.city)} a commencé${since} et votre annonce est toujours en ligne. ${waitingLine(c)}.`,
        "Si un gardien est déjà chez vous, confirmez-le depuis votre messagerie : la garde apparaît alors dans votre tableau de bord et les autres candidats sont prévenus.",
        `${CLOSE_HOW} ${READ_YOU}`,
        CLOSING,
      ]),
    },
    {
      subject: "Un petit point sur votre annonce",
      body: join([
        hello(c.name),
        `Votre annonce${inCity(c.city)} est encore visible alors que la garde a démarré${since}. ${waitingLine(c)}, et je préfère vous l'écrire directement.`,
        "Deux gestes suffisent : accepter le gardien retenu, ou dépublier l'annonce si vous avez trouvé une autre solution. Dans les deux cas, chaque candidat reçoit une réponse.",
        `${READ_YOU}`,
        CLOSING,
      ]),
    },
    {
      subject: "Votre garde a commencé",
      body: join([
        hello(c.name),
        `J'espère que tout se passe bien depuis le début de votre garde${since}. ${waitingLine(c)} sur votre annonce${inCity(c.city)}.`,
        "Un mot de votre part les libère pour d'autres gardes : acceptez la personne retenue depuis votre messagerie, ou dépubliez l'annonce si vos plans ont changé.",
        READ_YOU,
        CLOSING,
      ]),
    },
  ];
};

const candidateStarted = (c: MemberDraftContext): MemberDraft[] => {
  const owner = c.ownerName?.trim() ? c.ownerName.trim() : "le propriétaire";
  const where = inCity(c.city);
  const when = c.startedOn ? `, qui devait commencer le ${c.startedOn}` : c.startsWhen ? ` (départ ${c.startsWhen})` : "";
  return [
    {
      subject: `Votre candidature${where}`,
      body: join([
        hello(c.name),
        `Vous avez proposé votre aide pour la garde${where}${when}. Merci pour cette belle candidature.`,
        `Nous avons relancé ${owner} de notre côté. La décision lui revient, et nous restons à vos côtés en attendant sa réponse.`,
        "D'autres gardes vous attendent sur Guardiens : jetez un œil aux annonces du moment, votre profil plaît aux propriétaires.",
        CLOSING,
      ]),
    },
    {
      subject: "Des nouvelles de votre candidature",
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. Votre candidature pour la garde${where}${when} attend toujours la réponse de ${owner}.`,
        "Nous l'avons relancé de notre côté. Le choix lui appartient, et je préférais vous tenir informé plutôt que de vous laisser sans nouvelles.",
        "En attendant, de nouvelles annonces arrivent chaque semaine sur Guardiens.",
        CLOSING,
      ]),
    },
    {
      subject: "Merci pour votre patience",
      body: join([
        hello(c.name),
        `Merci pour votre candidature à la garde${where}${when}.`,
        `${cap1(owner)} prend le temps de répondre. Nous lui avons écrit pour l'y inviter, et la réponse lui revient entièrement.`,
        `Votre disponibilité est précieuse : d'autres propriétaires cherchent un gardien en ce moment. ${READ_YOU}`,
        CLOSING,
      ]),
    },
  ];
};
/** Lot ANN8 : garde commencée, aucune candidature en attente. */
const ownerStartedAlone = (c: MemberDraftContext): MemberDraft[] => {
  const where = inCity(c.city);
  const since = c.startedOn ? ` le ${c.startedOn}` : "";
  const HOW = "Si quelqu'un est chez vous, vous pouvez dépublier l'annonce depuis votre espace. Si vos dates ont changé, une réponse avec les nouvelles me suffit.";
  return [
    {
      subject: `Votre garde${where} : où en êtes-vous ?`,
      body: join([hello(c.name), `Votre garde${where} commence${c.startedOn ? "" : " ces jours-ci"}${since} et votre annonce est toujours en ligne. Avez-vous trouvé quelqu'un ?`, HOW, READ_YOU, CLOSING]),
    },
    {
      subject: "Des nouvelles de votre départ",
      body: join([hello(c.name), `Je suis Jérémie, l'un des deux fondateurs de Guardiens. Je pense à votre garde${where}${since ? `, prévue${since}` : ""}, et je prends de vos nouvelles.`, HOW, CLOSING]),
    },
    {
      subject: "Un petit point sur votre annonce",
      body: join([hello(c.name), `Votre annonce${where} est encore visible${since ? `, avec un départ${since}` : ""}. Dites-moi si vous avez trouvé une solution, ou si vous cherchez encore.`, HOW, CLOSING]),
    },
  ];
};

/** Lot ANN8 : prévenir en une fois les candidats d'un propriétaire absent. */
const candidateOwnerAway = (c: MemberDraftContext): MemberDraft[] => {
  const owner = c.ownerName?.trim() ? c.ownerName.trim() : "le propriétaire";
  const Owner = cap1(owner);
  const where = inCity(c.city);
  const ofOwner = c.ownerName?.trim() ? `de ${c.ownerName.trim()}` : "du propriétaire";
  const away = c.ownerAwaySince ? `La dernière visite ${ofOwner} remonte au ${c.ownerAwaySince}` : `${Owner} tarde à revenir sur le site`;
  return [
    {
      subject: `Votre candidature${where}`,
      body: join([hello(c.name), `Votre candidature pour la garde${where} est bien arrivée chez ${owner}. ${away}, et sa réponse se fait attendre.`, "Nous préférons vous le dire dès maintenant, pour que vous restiez libre d'accepter une autre garde. Le choix du gardien lui revient, et votre candidature reste ouverte.", "Merci pour votre proposition,\nL'équipe Guardiens"]),
    },
    {
      subject: "Des nouvelles de votre candidature",
      body: join([hello(c.name), `Merci d'avoir proposé votre aide pour la garde${where}. Nous attendons nous aussi des nouvelles. ${away}.`, "Gardez vos dates ouvertes à d'autres propositions. Si la réponse arrive, vous la recevrez dans votre messagerie.", "À bientôt,\nL'équipe Guardiens"]),
    },
    {
      subject: "Votre candidature, où en est-on ?",
      body: join([hello(c.name), `Un mot sur votre candidature${where} : elle est toujours en attente. ${away}.`, "D'autres propriétaires cherchent un gardien en ce moment, et votre profil peut leur plaire. Votre candidature ici reste valable en parallèle.", "Merci pour votre patience,\nL'équipe Guardiens"]),
    },
  ];
};
const listed = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} et ${a[a.length - 1]}`);
/** Lot ANN8 : brouillon à compléter, ce qui manque est nommé. */
const draftMissing = (c: MemberDraftContext): MemberDraft[] => {
  const where = inCity(c.city);
  const what = c.missing?.length ? listed(c.missing) : "quelques informations";
  return [
    { subject: `Votre annonce${where} est presque prête`, body: join([hello(c.name), `Votre annonce de garde${where} est bien enregistrée. Il reste à ajouter ${what} pour la mettre en ligne.`, "Quelques minutes suffisent depuis votre espace, rubrique Annonces. Et si vous préférez, répondez-moi ici, je vous accompagne.", CLOSING]) },
    { subject: "Un coup de pouce pour votre annonce", body: join([hello(c.name), `Je suis Jérémie, l'un des deux fondateurs de Guardiens. J'ai vu votre brouillon${where} : pour le publier, il faut encore ${what}.`, `Avez-vous besoin d'aide pour terminer ? ${READ_YOU}`, CLOSING]) },
    { subject: "Votre garde, toujours d'actualité ?", body: join([hello(c.name), `Votre projet de garde${where} est-il toujours d'actualité ? Si oui, ajoutez ${what} et votre annonce part en ligne.`, READ_YOU, CLOSING]) },
  ];
};
/** Lot ANN8 : brouillon dont le départ est passé, on propose de nouvelles dates. */
const draftPast = (c: MemberDraftContext): MemberDraft[] => {
  const where = inCity(c.city);
  return [
    { subject: "De nouvelles dates pour votre annonce ?", body: join([hello(c.name), `Votre brouillon d'annonce${where} est toujours là, avec des dates passées. Si vous préparez un autre départ, changez les dates et tout le reste est déjà écrit.`, READ_YOU, CLOSING]) },
    { subject: "Votre prochain départ", body: join([hello(c.name), `J'espère que votre départ s'est bien passé. Votre annonce${where} est gardée en brouillon : de nouvelles dates suffisent pour la reprendre.`, "Avez-vous une prochaine absence en vue ?", CLOSING]) },
    { subject: "On garde votre annonce de côté", body: join([hello(c.name), `Votre annonce${where} vous attend dans votre espace. Le jour où vous repartez, choisissez vos dates et publiez-la.`, "Une question d'ici là ? Répondez simplement à ce message.", CLOSING]) },
  ];
};
const cap1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Lot ANN-7 : le titre et les dates de l'annonce disent deux périodes différentes. */
const ownerDates = (c: MemberDraftContext): MemberDraft[] => {
  const where = inCity(c.city);
  const titled = c.titleMonth?.trim() ? `parle de ${c.titleMonth.trim()}` : "parle d'une autre période";
  const dates = c.datesLabel?.trim() ? `, ${c.datesLabel.trim()}` : "";
  return [
    {
      subject: `Les dates de votre garde${where}`,
      body: join([
        hello(c.name),
        `Votre annonce de garde${where} est en ligne. Son titre ${titled}, et les dates enregistrées sont celles du calendrier${dates}.`,
        "Pouvez-vous me confirmer la bonne période ? Les gardiens proches de chez vous reçoivent l'annonce avec ces dates, et des dates justes leur permettent de vous répondre au bon moment.",
        `Vous pouvez corriger les dates depuis votre annonce, en un instant. ${READ_YOU}`,
        CLOSING,
      ]),
    },
    {
      subject: "Une question sur votre annonce",
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. En relisant votre annonce${where}, j'ai vu que son titre ${titled} alors que le calendrier indique d'autres dates${dates}.`,
        "Laquelle des deux périodes est la bonne ? Je préfère vous poser la question avant que l'annonce parte aux gardiens du coin.",
        CLOSING,
      ]),
    },
    {
      subject: "Votre garde, quelle période ?",
      body: join([
        hello(c.name),
        `Merci pour votre annonce${where}. Une petite vérification : le titre ${titled}, et les dates saisies${dates ? ` sont${dates.slice(1)}` : " en indiquent une autre"}.`,
        `Une correction des dates depuis l'annonce suffit, ou une réponse ici avec la bonne période. ${READ_YOU}`,
        CLOSING,
      ]),
    },
  ];
};

/** Lot ENT-ADM1 : besoin « quelqu'un s'installe chez moi » : c'est une garde, le membre publie lui-même. */
const titled = (t?: string | null) => (t?.trim() ? ` « ${clean(t).slice(0, 80)} »` : "");
const missionToSit = (c: MemberDraftContext): MemberDraft[] => {
  const where = inCity(c.city);
  const t = titled(c.missionTitle);
  return [
    {
      subject: `Votre demande${where}`,
      body: join([
        hello(c.name),
        `Merci pour votre demande${t}. Vous cherchez quelqu'un qui s'installe chez vous pendant votre absence : sur Guardiens, c'est une garde, et elle a sa propre annonce.`,
        "Une annonce de garde part par email aux gardiens proches de chez vous, qui candidatent directement. Vous choisissez ensuite la personne qui vous convient, et la rencontre se décide entre vous.",
        `Vous pouvez la publier depuis « Publier une annonce » : votre texte se reprend en un instant. ${READ_YOU}`,
        CLOSING,
      ]),
    },
    {
      subject: "Une annonce de garde pour votre départ",
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. J'ai lu votre demande${t}${where}.`,
        "Comme quelqu'un s'installe chez vous, une annonce de garde vous servira mieux : elle arrive chez les gardiens du coin, ceux qui cherchent justement ce type de séjour.",
        "Elle se publie depuis votre espace, en reprenant votre texte et vos dates.",
        CLOSING,
      ]),
    },
    {
      subject: "Votre garde, en annonce dédiée",
      body: join([
        hello(c.name),
        `Votre demande${t} ressemble à une garde : quelqu'un vient vivre chez vous et s'occupe de vos animaux.`,
        `Les annonces de garde reçoivent des candidatures de gardiens proches de chez vous, avec leur profil et leurs avis. Publiez la vôtre depuis « Publier une annonce », je reste disponible si vous avez une question. ${READ_YOU}`,
        CLOSING,
      ]),
    },
  ];
};

/** Lot ENT-ADM1 : une personne qui cherche des gardes, publiée comme un besoin. */
const helperOffer = (c: MemberDraftContext): MemberDraft[] => {
  const near = c.city?.trim() ? ` autour de ${c.city.trim()}` : " près de chez vous";
  return [
    {
      subject: "Les gardes près de chez vous",
      body: join([
        hello(c.name),
        "Merci pour votre message : vous proposez de garder des animaux, et c'est une belle envie pour la communauté.",
        `Les gardes ouvertes${near} se trouvent dans « Annonces » : vous y candidatez directement, et les propriétaires voient votre profil. Une alerte email vous prévient aussi des nouvelles gardes de votre secteur.`,
        `Un profil gardien complet, avec une photo et quelques mots sur vous, aide beaucoup les propriétaires à choisir. ${READ_YOU}`,
        CLOSING,
      ]),
    },
    {
      subject: "Votre place est côté gardiens",
      body: join([
        hello(c.name),
        "Je suis Jérémie, l'un des deux fondateurs de Guardiens. Votre publication propose votre aide pour des gardes : c'est le rôle de gardien, qui a sa propre page.",
        `Dans « Annonces », vous trouvez les gardes ouvertes${near} et vous candidatez en un clic. Votre profil gardien se règle depuis votre espace.`,
        CLOSING,
      ]),
    },
    {
      subject: "Trouver des gardes sur Guardiens",
      body: join([
        hello(c.name),
        `Bonne nouvelle : des propriétaires cherchent des gardiens${near}. Les gardes ouvertes sont dans « Annonces », triées par distance.`,
        `Candidater depuis l'annonce met votre profil sous les yeux du propriétaire, c'est le chemin le plus direct. ${READ_YOU}`,
        CLOSING,
      ]),
    },
  ];
};

/** Lot ENT-ADM1 : besoin resté sans réponse, l'auteur peut le rendre plus parlant. */
const missionNoAnswer = (c: MemberDraftContext): MemberDraft[] => {
  const t = titled(c.missionTitle);
  return [
    {
      subject: "Votre demande d'entraide",
      body: join([
        hello(c.name),
        `Votre demande${t} est en ligne et les membres de votre coin l'ont reçue.`,
        "Quelques détails aident souvent : le moment qui vous arrange, ce que vous proposez en retour si vous le souhaitez, une photo. La demande se modifie depuis sa fiche.",
        `De notre côté, nous la relançons auprès des membres du coin. ${READ_YOU}`,
        CLOSING,
      ]),
    },
    {
      subject: "Des nouvelles de votre demande",
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. Je suis de près votre demande${t}.`,
        "Un mot de plus sur le moment ou le lieu aide les personnes du coin à se proposer, et nous la relançons auprès des membres proches de chez vous.",
        CLOSING,
      ]),
    },
    {
      subject: "Votre coup de main, relancé",
      body: join([
        hello(c.name),
        `Petit point sur votre demande${t} : nous la relançons auprès des membres du coin.`,
        `Si vos dates ou votre besoin ont changé, mettez la fiche à jour, elle repart avec les bonnes informations. ${READ_YOU}`,
        CLOSING,
      ]),
    },
  ];
};

/** Lot ENT-ADM2 : des personnes ont répondu au besoin, l'auteur n'a pas encore choisi. */
const missionWaiting = (c: MemberDraftContext): MemberDraft[] => {
  const t = titled(c.missionTitle);
  return [
    {
      subject: "Des personnes ont répondu à votre demande",
      body: join([
        hello(c.name),
        `Votre demande${t} a reçu une réponse : des membres de votre coin proposent leur aide.`,
        "Un mot de votre part les rassure, même court. Quand votre choix est fait, retenez la personne qui vous convient depuis votre messagerie, les autres sont prévenues.",
        `Une rencontre avant le coup de main reste possible, si vous le souhaitez tous les deux. ${READ_YOU}`,
        CLOSING,
      ]),
    },
    {
      subject: "Votre demande d'entraide avance",
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. Des personnes ont répondu à votre demande${t} et attendent votre retour.`,
        "Si vous avez trouvé de l'aide ailleurs, vous pouvez clore la demande depuis sa fiche : les personnes en attente en sont prévenues.",
        CLOSING,
      ]),
    },
    {
      subject: "Un retour pour ceux qui vous ont répondu ?",
      body: join([
        hello(c.name),
        `Petit point sur votre demande${t} : des membres vous ont répondu.`,
        `Un message suffit pour dire que vous réfléchissez ou que c'est pourvu. ${READ_YOU}`,
        CLOSING,
      ]),
    },
  ];
};

/** Lot ENT-ADM1 : à une personne qui a répondu, quand l'auteur ne revient plus. */
const responderAuthorAway = (c: MemberDraftContext): MemberDraft[] => {
  const author = c.ownerName?.trim() ? c.ownerName.trim() : "l'auteur de la demande";
  const t = titled(c.missionTitle);
  return [
    {
      subject: "Votre réponse à une demande d'entraide",
      body: join([
        hello(c.name),
        `Vous avez proposé votre aide pour la demande${t}. Merci pour ce beau geste.`,
        `Nous avons écrit à ${author} de notre côté. La réponse lui revient, et nous restons à vos côtés en attendant.`,
        "D'autres demandes près de chez vous attendent un coup de main : elles sont dans « Entraide & sorties ».",
        CLOSING,
      ]),
    },
    {
      subject: "Des nouvelles de votre proposition",
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. Votre proposition pour la demande${t} attend toujours la réponse de ${author}.`,
        "Nous lui avons écrit, et je tenais à vous tenir au courant.",
        CLOSING,
      ]),
    },
    {
      subject: "Merci pour votre patience",
      body: join([
        hello(c.name),
        `Merci d'avoir répondu à la demande${t}.`,
        `${cap1(author)} prend le temps de revenir sur Guardiens. Nous lui avons écrit, et la suite se décide entre vous. ${READ_YOU}`,
        CLOSING,
      ]),
    },
  ];
};

/** Lot ENT8 : une personne est retenue et son dernier message se fait attendre ; mot à l'auteur. */
const missionKeptSilent = (c: MemberDraftContext): MemberDraft[] => {
  const helper = c.otherName?.trim() || "la personne que vous avez choisie";
  const soon = c.datesLabel?.trim() ? `Votre coup de main approche (${c.datesLabel.trim()})` : "Vous avez trouvé de l'aide sur Guardiens";
  const relaunch = `Sinon, un mot ici suffit : je vous aide à relancer votre demande${c.city?.trim() ? ` autour ${/^[aeiouyhàâéèêîôû]/i.test(c.city.trim()) ? `d'${c.city.trim()}` : `de ${c.city.trim()}`}` : ""}.`;
  return [
    {
      subject: "Votre coup de main approche",
      body: join([
        hello(c.name),
        `${soon}, et votre message à ${helper} attend encore sa réponse.`,
        "Vous êtes-vous parlé autrement ? Si oui, tout est en ordre.",
        relaunch,
        CLOSING,
      ]),
    },
    {
      subject: "Tout est calé de votre côté ?",
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. Je regardais votre demande${titled(c.missionTitle)} et je voulais m'assurer que tout est calé avec ${helper}.`,
        `Si vous êtes en contact par téléphone, c'est parfait. ${relaunch}`,
        CLOSING,
      ]),
    },
    {
      subject: "Un point sur votre demande",
      body: join([
        hello(c.name),
        `Petit point sur votre demande${titled(c.missionTitle)} : êtes-vous d'accord avec ${helper} sur le jour et l'heure ?`,
        relaunch,
        CLOSING,
      ]),
    },
  ];
};

/** Lot ENT8 : la personne retenue a écrit en dernier et attend l'auteur. */
const missionKeptWaiting = (c: MemberDraftContext): MemberDraft[] => {
  const helper = c.otherName?.trim() || "La personne que vous avez choisie";
  const t = titled(c.missionTitle);
  return [
    {
      subject: `${helper} attend votre réponse`,
      body: join([
        hello(c.name),
        `Vous avez trouvé de l'aide pour votre demande${t}. ${helper} vous a écrit et attend votre retour pour s'organiser.`,
        "Un message suffit pour caler le jour et l'heure, la conversation est dans votre messagerie.",
        `Si vos plans ont changé, dites-le simplement. ${READ_YOU}`,
        CLOSING,
      ]),
    },
    {
      subject: "Votre coup de main, à caler",
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. ${helper} a répondu à votre demande${t}, il reste à fixer le moment ensemble.`,
        "Sa dernière réponse vous attend dans votre messagerie.",
        CLOSING,
      ]),
    },
    {
      subject: "Un mot pour votre coup de main ?",
      body: join([
        hello(c.name),
        `Petit point sur votre demande${t} : ${helper} attend votre message.`,
        `Si c'est déjà réglé entre vous, un mot ici me suffit et je classe la demande.`,
        CLOSING,
      ]),
    },
  ];
};

/**
 * Lot GAR1 : avis de garde resté à déposer après les quatre relances
 * automatiques (J+1, J+5, J+10, J+20). Le lien de la fenêtre ouvre /review/:id.
 */
const reviewMissing = (c: MemberDraftContext): MemberDraft[] => {
  const other = c.otherName?.trim() || (c.reviewRole === "sitter" ? "votre hôte" : "votre gardien");
  const stay = c.reviewRole === "sitter" ? `votre séjour chez ${other}` : `votre garde avec ${other}`;
  const where = c.city?.trim() ? ` ${cityAt(c.city.trim())}` : "";
  const dates = c.datesLabel?.trim() ? ` ${c.datesLabel.trim()}` : "";
  const went = c.reviewRole === "sitter" ? "passé" : "passée";
  const forWho = c.reviewRole === "sitter" ? "les prochains gardiens et propriétaires" : "les prochains propriétaires";
  return [
    {
      subject: "Un mot sur votre garde",
      body: join([
        hello(c.name),
        `J'espère que ${stay}${where}${dates} s'est bien ${went}.`,
        `Votre avis aide ${forWho} à se décider, et il compte beaucoup pour ${other}. Le lien ci-dessous ouvre le formulaire, deux minutes suffisent.`,
        READ_YOU,
        CLOSING,
      ]),
    },
    {
      subject: "Votre avis après la garde",
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. Je reviens vers vous après ${stay}${where}.`,
        `Votre avis apparaît sur le profil de ${other} et donne confiance à toute la communauté. Le lien ci-dessous vous y mène.`,
        CLOSING,
      ]),
    },
    {
      subject: "Deux minutes pour votre avis",
      body: join([
        hello(c.name),
        `Petit message après ${stay}${where}${dates} : votre avis reste à déposer, et le lien ci-dessous l'ouvre en deux minutes.`,
        READ_YOU,
        CLOSING,
      ]),
    },
  ];
};

/**
 * Lot DRAFT3 (08/12/2026) : un brouillon d'annonce que la relance automatique
 * ne touche plus (relances déjà parties, propriétaire sans visite depuis
 * 30 jours). Le lien ouvre le brouillon (« Reprendre mon annonce »).
 */
const draftWaiting = (c: MemberDraftContext): MemberDraft[] => {
  const starts = c.startsWhen ? ` Votre départ approche (${c.startsWhen}) : les gardiens du coin aiment avoir un peu de temps pour se proposer.` : "";
  const LINK = "Le lien ci-dessous rouvre votre annonce là où vous l'avez laissée.";
  return [
    {
      subject: `Votre annonce${inCity(c.city)} vous attend`,
      body: join([
        hello(c.name),
        `Je suis Jérémie, l'un des deux fondateurs de Guardiens. Votre annonce${inCity(c.city)} est restée en brouillon, et je voulais simplement vous le dire.${starts}`,
        `${LINK} Quelques minutes suffisent pour la vérifier et la publier.`,
        READ_YOU,
        CLOSING,
      ]),
    },
    {
      subject: "Un mot sur votre brouillon",
      body: join([
        hello(c.name),
        `Votre annonce de garde${inCity(c.city)} est commencée, il lui reste peu pour partir.${starts}`,
        "Une fois publiée, elle part aux gardiens du coin, qui vous écrivent directement. Vous gardez la main sur chaque échange, et la rencontre avant la garde reste facultative.",
        `${LINK} ${READ_YOU}`,
        CLOSING,
      ]),
    },
    {
      subject: "Vos projets ont peut-être changé",
      body: join([
        hello(c.name),
        `Votre annonce${inCity(c.city)} attend en brouillon. Si votre projet tient toujours, le lien ci-dessous vous permet de la terminer en quelques minutes.`,
        "Si vos plans ont changé, une réponse en un mot me suffit, et je classe le brouillon.",
        CLOSING,
      ]),
    },
  ];
};

/** Lot SORT15 : une sortie passée sans inscrit ; otherName porte un retrait resté sans email. */
const outingPastAlone = (c: MemberDraftContext): MemberDraft[] => {
  const title = c.missionTitle?.trim() ? `« ${clean(c.missionTitle)} »` : "votre sortie";
  const thanks = c.firstOuting ? `Merci d'avoir proposé la toute première sortie de Guardiens, ${title}.` : `Merci d'avoir proposé ${title}.`;
  const left = c.otherName?.trim()
    ? `${c.otherName.trim()} avait pris une place${c.startedOn ? ` le ${c.startedOn}` : ""}, puis l'a libérée. Vous avez reçu l'email de son inscription, et celui de son retrait est resté chez nous. J'en suis désolé, et je tenais à vous le dire moi-même.`
    : `Elle est restée sans inscrit${c.datesLabel ? ` ce ${c.datesLabel}` : ""}, et je tenais à vous écrire moi-même.`;
  const again = "Si l'envie est toujours là, votre sortie est prête à repartir : tout est déjà rempli, il suffit de choisir une nouvelle date avec le lien ci-dessous.";
  return [
    { subject: "Votre sortie sur Guardiens", body: join([hello(c.name), thanks, left, again, CLOSING]) },
    { subject: "Et si on choisissait une autre date ?", body: join([hello(c.name), `${thanks} Les sorties démarrent tout juste, et la vôtre donne le ton.`, left, `${again} Une dizaine de jours d'avance laisse à chacun le temps de s'organiser.`, CLOSING]) },
    { subject: "Un mot sur votre sortie", body: join([hello(c.name), `Je suis Jérémie, l'un des deux fondateurs de Guardiens. ${thanks}`, left, "Dites-moi ce qui vous ferait plaisir : la reproposer, l'adapter, ou en imaginer une autre.", READ_YOU, CLOSING]) },
  ];
};

/** Lot SORT15 : prendre des nouvelles avant une sortie à venir. */
const outingUpcoming = (c: MemberDraftContext): MemberDraft[] => {
  const title = c.missionTitle?.trim() ? `« ${clean(c.missionTitle)} »` : "votre sortie";
  const when = c.datesLabel ? `, ${c.datesLabel}` : "";
  return [
    { subject: `Votre sortie${when}`, body: join([hello(c.name), `Votre sortie ${title}${when}, approche. Est-elle toujours d'actualité ?`, "Le lien ci-dessous ouvre votre fiche : vous y voyez les places, et vous pouvez l'envoyer à des proches ou dans un groupe du coin.", READ_YOU, CLOSING]) },
    { subject: "Un petit point sur votre sortie", body: join([hello(c.name), `Je suis Jérémie, l'un des deux fondateurs de Guardiens. Merci d'avoir proposé ${title}${when}.`, "Si vos plans ont changé, vous pouvez choisir une autre date ou annuler depuis votre fiche : chaque personne inscrite est prévenue.", CLOSING]) },
    { subject: "Tout est prêt pour votre sortie ?", body: join([hello(c.name), `Plus que quelques jours avant ${title}${when}. Un message aux personnes inscrites, avec le point de rendez-vous, les aide à s'organiser.`, READ_YOU, CLOSING]) },
  ];
};

/** Lot UTI1 : un propriétaire venu récemment, avec une première annonce à écrire. */
const memberPublish = (c: MemberDraftContext): MemberDraft[] => {
  const pets = c.petsLabel?.trim() ? ` Vous avez déjà présenté votre petit monde (${c.petsLabel.trim()}), le plus long est fait.` : "";
  const HOW = "Trois choses suffisent pour publier : vos dates, une photo de la maison et quelques mots sur vos animaux. Tout reste modifiable ensuite.";
  return [
    { subject: "Un départ en vue ?", body: join([hello(c.name), `Je suis Jérémie, l'un des deux fondateurs de Guardiens. J'ai vu votre passage récent sur le site, et je me demandais si un départ se préparait${inCity(c.city)}.${pets}`, HOW, `Le lien ci-dessous ouvre votre annonce. ${READ_YOU}`, CLOSING]) },
    { subject: "Je peux vous aider à écrire votre annonce", body: join([hello(c.name), "Si vous avez une date en tête, même approximative, répondez-moi simplement avec elle et deux mots sur vos animaux : je vous prépare un début d'annonce, et vous la relisez avant de la publier.", `Vous préférez la main ? Le lien ci-dessous l'ouvre directement. ${HOW}`, CLOSING]) },
    { subject: "Où en êtes-vous de votre projet ?", body: join([hello(c.name), "Merci d'avoir rejoint Guardiens. Je prends des nouvelles des propriétaires qui préparent leur première annonce.", "Une question sur les gardiens, sur le déroulé d'une garde, ou un écran peu clair ? Racontez-le-moi, votre retour nous sert à améliorer le site.", READ_YOU, CLOSING]) },
  ];
};

/** Lot UTI1 : email confirmé, prénom ou commune à compléter. */
const memberFinish = (c: MemberDraftContext): MemberDraft[] => [
  { subject: "Il reste une étape pour voir les annonces proches", body: join([hello(c.name), "Je suis Jérémie, l'un des deux fondateurs de Guardiens. Votre compte est ouvert, il attend votre prénom et votre commune : c'est elle qui fait apparaître les annonces et les gens du coin.", `Le lien ci-dessous ouvre votre profil, une minute suffit. ${READ_YOU}`, CLOSING]) },
  { subject: "Besoin d'un coup de main pour votre inscription ?", body: join([hello(c.name), "J'ai vu que votre inscription s'est arrêtée en chemin. Si un écran vous a compliqué la tâche, dites-le-moi en deux mots : je regarde et je vous réponds.", "Et si vous avez une minute, le lien ci-dessous reprend là où vous en étiez.", CLOSING]) },
];

/** Lot PIL1 : besoin d'entraide rempli jusqu'à la dernière étape, puis laissé là. */
const missionStopped = (c: MemberDraftContext): MemberDraft[] => [
  { subject: "Votre demande de coup de main", body: join([hello(c.name), `Je suis Jérémie, l'un des deux fondateurs de Guardiens. J'ai vu que vous aviez commencé à décrire un coup de main${inCity(c.city)}, et que la dernière étape vous attendait.`, "Une question, un écran peu clair ? Racontez-le-moi ici, en deux mots : je vous aide à terminer votre texte, et vous le relisez avant de le publier.", CLOSING]) },
  { subject: "Votre projet est toujours d'actualité ?", body: join([hello(c.name), `Vous étiez à une étape de publier votre demande de coup de main${inCity(c.city)}. Votre projet est-il toujours d'actualité ?`, `Si oui, dites-moi ce que vous imaginez et pour quand. Sinon, un mot sur ce qui vous a freiné nous aide à améliorer le site. ${READ_YOU}`, CLOSING]) },
];

const BUILDERS: Record<MemberDraftTopic, (c: MemberDraftContext) => MemberDraft[]> = {
  alma_help: almaHelp,
  alma_churn: almaChurn,
  no_applications: noApplications,
  dormant_sitter: dormantSitter,
  account_welcome: accountWelcome,
  owner_waiting: ownerWaiting,
  owner_started: ownerStarted,
  candidate_started: candidateStarted,
  owner_started_alone: ownerStartedAlone,
  draft_missing: draftMissing,
  draft_past: draftPast,
  candidate_owner_away: candidateOwnerAway,
  owner_dates: ownerDates,
  mission_to_sit: missionToSit,
  helper_offer: helperOffer,
  mission_no_answer: missionNoAnswer,
  mission_waiting: missionWaiting,
  responder_author_away: responderAuthorAway,
  mission_kept_silent: missionKeptSilent,
  mission_kept_waiting: missionKeptWaiting,
  review_missing: reviewMissing,
  draft_waiting: draftWaiting,
  outing_past_alone: outingPastAlone,
  outing_upcoming: outingUpcoming,
  member_publish: memberPublish,
  member_finish: memberFinish,
  mission_stopped: missionStopped,
};

/** Les trois versions d'un sujet, la première proposée à l'ouverture. */
export function memberMessageDrafts(topic: MemberDraftTopic, ctx: MemberDraftContext): MemberDraft[] {
  return BUILDERS[topic](ctx);
}
