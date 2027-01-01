/**
 * Lot J2-A : base de connaissance du site pour Alma.
 *
 * Une entrée par fonctionnalité, écrite d'après le code réel de chaque page.
 * Remplace l'ancienne liste de chemins (`ALMA_CARTE`), qui disait où aller
 * sans dire à quoi sert la page, pour qui, ni quand la proposer.
 *
 * Le prompt ne reçoit que les entrées pertinentes du tour (`selectKnowledge`).
 * Le test `src/__tests__/alma-site-knowledge.test.ts` vérifie que chaque
 * chemin existe dans `src/App.tsx`, et que chaque route publique ou membre y
 * figure, ou dans `ALMA_KNOWLEDGE_EXCLUDED_ROUTES`.
 */

export type AlmaAudience = "owner" | "sitter" | "all";

export interface AlmaKnowledgeEntry {
  /** Identifiant stable. */
  key: string;
  /** Chemin réel du site (route de App.tsx, paramètres au format :id). */
  path: string;
  /** Autres routes décrites par cette entrée. */
  aliases?: string[];
  /** Nom court affiché dans la carte. */
  label: string;
  /** À quoi sert la page, une phrase. */
  purpose: string;
  audience: AlmaAudience;
  /** Mots qui déclenchent la proposition (minuscules, sans accents). */
  triggers: string[];
  /** Phrase d'amorce type, dans la voix d'Alma. */
  opener: string;
  /** Remonte en premier quand rien d'autre ne correspond. */
  core?: boolean;
}

export const ALMA_SITE_KNOWLEDGE: AlmaKnowledgeEntry[] = [
  {
    key: "annonces",
    path: "/annonces",
    label: "Annonces de garde",
    purpose: "Liste des gardes publiées par les propriétaires, avec carte, dates et ville ; un gardien y choisit une garde et envoie sa candidature.",
    audience: "sitter",
    triggers: ["annonce", "garde", "postuler", "candidater", "trouver une garde", "chercher une garde"],
    opener: "Les gardes ouvertes près de chez vous sont réunies dans Les annonces de garde.",
    core: true,
  },
  {
    key: "annonce_fiche",
    path: "/annonces/:id",
    aliases: ["/sits/:id", "/annonces/demo/:slug"],
    label: "Fiche d'une annonce",
    purpose: "Détail d'une garde : logement, animaux, dates, attentes du propriétaire ; le bouton de candidature ouvre le formulaire, profil à 30 % minimum. Un gardien invité par le propriétaire lit sur la fiche le bandeau « {prénom} vous invite à candidater » : pour postuler, le bouton « Postuler pour cette garde » juste en dessous ; quand les dates tombent mal, le bouton « Indisponible à ces dates » du bandeau ouvre un mot tout prêt qui part au propriétaire dans la messagerie. L'invitation arrive en notification et par mail ; la conversation avec le propriétaire s'ouvre au premier message du gardien.",
    audience: "sitter",
    triggers: ["je postule", "candidature", "cette garde", "cette annonce", "invitation", "invite a candidater", "m'invite", "pas disponible", "indisponible", "decliner", "refuser l'invitation", "dire non"],
    opener: "Le bouton de candidature est sur la fiche de l'annonce.",
  },
  {
    key: "annonce_creer",
    path: "/sits/create",
    aliases: ["/sits/:id/edit"],
    label: "Publier une annonce de garde",
    purpose: "Formulaire de création d'une garde : dates, logement, animaux, message d'accueil, photo ; le brouillon s'enregistre tout seul et la publication est immédiate.",
    audience: "owner",
    triggers: ["publier une annonce", "je pars", "partir", "vacances", "faire garder", "garder mes animaux", "garder ma maison", "trouver un gardien", "garde de maison", "chevaux", "poneys", "troupeau"],
    opener: "Votre annonce se publie depuis la page Créer une annonce de garde, je vous propose le titre.",
    core: true,
  },
  {
    key: "mes_annonces",
    path: "/sits",
    // Lot L6 : la page d'une candidature reçue, ouverte depuis la notification.
    aliases: ["/candidatures/:id"],
    label: "Mes annonces et candidatures reçues",
    purpose: "Les annonces du propriétaire, leurs brouillons, les candidatures reçues à ouvrir, accepter ou décliner, puis l'accord de garde signé des deux côtés. Pour retirer une annonce : dans Mes annonces, bouton « Gérer » (trois points) de la carte de l'annonce, choix « Modifier », « Dépublier » (retour en brouillon, plus visible des gardiens) et « Supprimer » ; les mêmes boutons sont dans le bloc « Gérer cette garde » en bas de la fiche, et le formulaire de modification y renvoie par un lien en bas de page. Supprimer prévient les candidats, s'il y en a.",
    audience: "owner",
    triggers: ["mes annonces", "candidatures recues", "brouillon", "accepter", "accord de garde", "accord", "supprimer mon annonce", "supprimer l'annonce", "supprimer une annonce", "retirer mon annonce", "depublier", "rendre invisible", "masquer mon annonce", "cacher mon annonce"],
    opener: "Vos annonces et les candidatures reçues sont dans Mes annonces.",
  },
  {
    key: "recherche_gardiens",
    path: "/recherche-gardiens",
    label: "Recherche de gardiens",
    purpose: "Carte et liste des gardiens autour d'une ville, triés par affinité avec vos animaux, filtres zone, animaux, disponibilité et identité vérifiée. La recherche se fait par ville, sans recherche par prénom : un membre déjà contacté se retrouve dans la Messagerie.",
    audience: "owner",
    triggers: ["chercher un gardien", "trouver un gardien", "gardiens pres", "qui peut garder"],
    opener: "Les gardiens à proximité de chez vous sont dans Rechercher un gardien.",
  },
  {
    key: "recherche_gardes",
    path: "/recherche",
    aliases: ["/search"],
    label: "Recherche de gardes",
    purpose: "Recherche des gardes par ville, rayon, dates et animaux, avec carte.",
    audience: "sitter",
    triggers: ["rechercher", "rayon", "autour de", "pres de"],
    opener: "La recherche par ville et par rayon est dans Rechercher une garde.",
  },
  {
    key: "international",
    path: "/annonces/international",
    label: "Annonces à l'international",
    purpose: "Gardes publiées hors de France, carte mondiale et pays affiché sur chaque carte.",
    audience: "all",
    triggers: ["etranger", "international", "belgique", "suisse", "espagne", "italie", "canada", "portugal", "allemagne", "hors de france", "pays"],
    opener: "Les gardes hors de France sont réunies dans Les gardes à l'international.",
  },
  {
    key: "candidatures",
    path: "/mes-candidatures",
    label: "Mes candidatures",
    purpose: "Suivi des candidatures envoyées par le gardien : en attente, vue, en discussion, acceptée, déclinée.",
    audience: "sitter",
    triggers: ["mes candidatures", "reponse", "sans reponse", "relancer"],
    opener: "Où en sont vos candidatures : la page Mes candidatures le dit.",
  },
  {
    key: "entraide",
    path: "/petites-missions",
    aliases: ["/petites-missions/:id", "/entraide/je-peux", "/entraide/choisir"],
    label: "Entraide près de chez vous",
    purpose: "Les demandes de coup de main des gens du coin (besoin) et les offres de savoir-faire (offre), catégories animaux, jardin, maison, compétences, courses, trajets, compagnie ; un « je peux » suffit pour répondre, profil à 30 % minimum ; il ouvre une conversation avec l'auteur, qui y lit la proposition, répond, puis choisit la personne depuis la conversation, la fiche ou l'email (« Choisir {prénom} »).",
    audience: "all",
    triggers: ["entraide", "coup de main", "aider", "rendre service", "petite mission", "jardin", "potager", "courses", "marche", "trajet", "voiture", "compagnie"],
    opener: "Les coups de main demandés autour de vous sont dans L'entraide près de chez vous.",
    core: true,
  },
  {
    key: "entraide_creer",
    path: "/petites-missions/creer",
    label: "Demander un coup de main",
    purpose: "Formulaire d'une demande d'entraide : un titre (100 caractères), une description, le lieu et la date ; publication ouverte à tout profil. Exemples de la page Entraide : arroser le potager, faire les courses, monter un meuble, promener le chien, un trajet, ramasser les fruits.",
    audience: "all",
    triggers: ["j'ai besoin", "besoin d'aide", "je cherche de l'aide", "demander", "publier une demande", "quelqu'un pour"],
    opener: "Je vous propose le titre, la demande se publie depuis la page Demander un coup de main.",
    core: true,
  },
  // Lot ALMA5 (14/11/2026) : la rubrique Sorties, ouverte le 13/11.
  {
    key: "sorties",
    path: "/sorties",
    aliases: ["/sorties/:slug", "/sorties/:slug/:activity", "/perron/:slug"],
    label: "Sorties près de chez vous",
    purpose: "Des moments à quelques-uns entre membres, avec des places comptées (2 à 20) : jeux de société, balades et randonnées, sorties avec les chiens, sport, jardin et potager, repas et cuisine, culture, ateliers. On s'inscrit d'un geste avec « Je viens », l'organisateur donne le rendez-vous par message. Une participation aux frais réels peut être indiquée, personne ne gagne d'argent à organiser.",
    audience: "all",
    triggers: ["sortie", "sorties", "jeux de societe", "belote", "tarot", "scrabble", "echecs", "partie de cartes", "randonnee", "rando", "balade", "sport", "velo", "course a pied", "rencontrer du monde", "rencontrer des gens", "sortir", "activite", "atelier", "repas partage", "se sentir seul", "je m'ennuie"],
    opener: "Les sorties proposées autour de vous sont dans Sorties près de chez vous, avec le nombre de places restantes.",
    core: true,
  },
  {
    key: "sorties_proposer",
    path: "/sorties/proposer",
    label: "Proposer une sortie",
    purpose: "Formulaire d'une sortie : l'activité, un titre, le jour et l'heure, le lieu (public, chez soi ou en ligne), le nombre de places et une participation aux frais facultative ; les membres proches sont prévenus à la publication.",
    audience: "all",
    triggers: ["proposer une sortie", "organiser une sortie", "organiser", "trouver des joueurs", "partenaires de jeu", "partenaire de belote", "faire une rando a plusieurs", "cherche des gens pour"],
    opener: "Je vous propose le titre, la sortie se publie depuis la page Proposer une sortie.",
    core: true,
  },
  {
    key: "sorties_alertes",
    path: "/sorties/alertes",
    label: "Alertes sorties",
    purpose: "Régler l'email qui prévient d'une nouvelle sortie près de chez soi : le rayon (mon quartier, 5 km, 15 km) ou l'arrêt de ces seules alertes.",
    audience: "all",
    triggers: ["alerte sortie", "alertes sorties", "ne plus recevoir les sorties", "rayon des sorties"],
    opener: "Les alertes des sorties se règlent dans Alertes sorties.",
  },
  {
    key: "questions",
    path: "/questions",
    aliases: ["/questions/:id", "/questions/nouvelle"],
    label: "Questions du coin",
    purpose: "Quatrième onglet d'Entraide & sorties : une recherche, les questions des membres repliées (animaux, jardin, maison, garde), les réponses en dessous avec la plus utile en tête. « Poser une question » ouvre une feuille : la question en une ligne, des précisions facultatives, un sujet ; le prénom et la ville s'affichent, l'auteur est prévenu à chaque réponse. Chacun peut répondre, voter « Utile » et signaler un contenu (masqué au troisième signalement).",
    audience: "all",
    triggers: ["question", "conseil", "quelqu'un sait", "avis", "poser une question", "questions du coin"],
    opener: "Les questions du coin se posent et se lisent dans l'onglet Questions d'Entraide & sorties.",
  },
  {
    key: "projets",
    path: "/projets",
    aliases: ["/projets/:slug"],
    label: "Projets participatifs",
    purpose: "Chantiers à plusieurs : jardin et potager, construction et bricolage, low tech et récupération, rénovation écologique, abris pour animaux, événement. Charte : participation libre, lieu associatif ou privé, porteur présent, l'échange se fait en temps et en savoir-faire : on donne du temps et on transmet un savoir-faire (permaculture, pierre sèche, charpente, réparation, poulailler, cuisine et conserves).",
    audience: "all",
    triggers: ["projet", "chantier", "a plusieurs", "haie", "abri", "poulailler", "potager", "construire", "renovation", "permaculture"],
    opener: "Les chantiers à plusieurs sont réunis dans Les projets.",
  },
  {
    key: "projets_publier",
    path: "/projets/publier",
    label: "Lancer un projet",
    purpose: "Formulaire en trois étapes : titre (10 caractères minimum), description (150 minimum), nature du chantier, période, savoir-faire attendus et transmis, hébergement ; les déclarations de la charte se cochent par le porteur.",
    audience: "all",
    triggers: ["lancer un projet", "publier un projet", "organiser un chantier"],
    opener: "Un projet se lance depuis la page Lancer un projet, je vous propose le titre.",
  },
  {
    key: "associations",
    path: "/associations",
    aliases: ["/associations/:slug"],
    label: "Associations à soutenir",
    purpose: "Associations (protection animale, chantiers participatifs, nature, jardins partagés, solidarité, randonnées) qui cherchent des bénévoles ou des participants, avec ville et besoins.",
    audience: "all",
    triggers: ["association", "refuge", "benevole", "benevolat", "spa"],
    opener: "Les associations qui cherchent des bras sont réunies dans Les associations.",
  },
  {
    key: "ressources",
    path: "/ressources",
    label: "Modèles à télécharger",
    purpose: "Modèles Word à remplir et PDF à imprimer, sans inscription : accord de garde, livret de la maison, fiche santé de l'animal, checklist de départ, carnet du gardien, affichette d'entraide, charte de chantier et feuilles de score de jeux, chacun relié au guide qui l'explique.",
    audience: "all",
    triggers: ["modele", "modèle", "telecharger", "télécharger", "imprimer", "feuille de score", "accord de garde a imprimer", "livret maison"],
    opener: "Les modèles à remplir et à imprimer sont réunis dans Modèles à télécharger.",
  },
  {
    key: "urgence",
    path: "/gardien-urgence",
    label: "Gardien d'urgence",
    purpose: "Le réseau des gardiens d'urgence arrive bientôt : la page présente le projet et les conditions prévues pour y entrer. Les alertes partiront à son lancement.",
    audience: "all",
    triggers: ["gardien d'urgence", "gardiens d'urgence", "reseau d'urgence", "remplacant"],
    opener: "Le réseau des gardiens d'urgence arrive, son projet est présenté sur la page Gardien d'urgence.",
  },
  {
    key: "guide_maison",
    path: "/house-guide/:propertyId",
    label: "Guide de la maison",
    purpose: "Consignes du logement en cinq volets (accès, animaux, maison, contacts, alentours), lisibles par le gardien retenu dès 7 jours avant le début de la garde et jusqu'à son dernier jour. Avant ces 7 jours, l'adresse exacte se demande au propriétaire dans la messagerie, et les codes attendent l'ouverture du guide. Chaque volet se remplit librement.",
    audience: "all",
    triggers: ["guide de la maison", "consignes", "cles", "wifi", "routine", "le guide", "codes d'alarme", "code d'alarme", "adresse exacte", "croquettes"],
    opener: "Les consignes se rangent dans le guide de la maison.",
  },
  {
    key: "avis",
    path: "/mes-avis",
    aliases: ["/review/:sitId"],
    label: "Avis",
    purpose: "Avis croisés après chaque garde, publiés quand les deux côtés ont écrit ou après le délai.",
    audience: "all",
    triggers: ["avis", "laisser un avis", "note", "evaluation"],
    opener: "Vos avis sont réunis dans Mes avis.",
  },
  {
    key: "ecussons",
    path: "/planche-badges",
    label: "Écussons",
    purpose: "Planche des écussons qui se gagnent par les gardes, l'entraide et les avis.",
    audience: "all",
    triggers: ["ecusson", "badge", "recompense"],
    opener: "Les écussons se découvrent sur la planche des écussons.",
  },
  {
    key: "affinite",
    path: "/onboarding/affinity",
    label: "Affinité",
    purpose: "Questions sur vos animaux, votre rythme et votre maison, qui servent à trier les gardiens et les gardes par compatibilité.",
    audience: "all",
    triggers: ["affinite", "compatibilite", "score d'affinite"],
    opener: "Les questions d'affinité vous attendent sur la page Affinité.",
  },
  {
    key: "secteur",
    path: "/mon-secteur",
    label: "Mon secteur et alertes",
    purpose: "Code postal et rayon de déplacement ; enregistre la zone des alertes et affiche aussitôt les gardes ouvertes dans ce rayon.",
    audience: "all",
    triggers: ["alerte", "secteur", "rayon", "prevenir", "code postal", "rien pres"],
    opener: "Votre secteur et vos alertes se règlent dans Mon secteur.",
  },
  {
    key: "ma_periode",
    path: "/ma-periode",
    aliases: ["/ma-periode/:token"],
    label: "Ma période de départ",
    purpose: "Le propriétaire indique quand il part (Noël, hiver, printemps, été, plus tard) pour préparer son annonce au bon moment.",
    audience: "owner",
    triggers: ["quand je pars", "periode", "noel", "ete", "hiver", "printemps"],
    opener: "Dites nous quand vous partez sur la page Ma période de départ.",
  },
  {
    key: "parrainage",
    path: "/parrainage",
    label: "Parrainage",
    purpose: "Lien personnel pour inviter des proches et des gens du coin à rejoindre Guardiens. Le parrain gagne 10 points quand la personne invitée a bien rempli son profil, puis 25 points à sa première annonce ou à sa première garde, pour 5 personnes par an. Le suivi est sur la même page.",
    audience: "all",
    triggers: ["parrainage", "inviter", "parrain", "filleul", "ami"],
    opener: "Votre lien d'invitation est sur la page Parrainage.",
  },
  {
    key: "identite",
    path: "/settings",
    label: "Réglages et vérification d'identité",
    purpose: "Réglages du compte, préférences d'email et vérification d'identité, qui ajoute l'écusson Identité vérifiée sur le profil.",
    audience: "all",
    triggers: ["identite", "verification", "piece d'identite", "reglages", "parametres", "email", "mot de passe"],
    opener: "La vérification d'identité se fait dans vos Réglages.",
  },
  {
    key: "suppression",
    path: "/settings",
    label: "Suppression du compte",
    purpose: "Dans les réglages, la suppression du compte est immédiate et irréversible : le profil est anonymisé sur-le-champ, avis et messages restent sous forme anonyme.",
    audience: "all",
    triggers: ["supprimer mon compte", "suppression", "desinscrire", "effacer"],
    opener: "La suppression du compte se demande dans vos Réglages.",
  },
  {
    key: "messagerie",
    path: "/messages",
    aliases: ["/messages/:conversationId"],
    label: "Messagerie",
    purpose: "Conversations avec les propriétaires, les gardiens et les gens du coin qui répondent à une demande.",
    audience: "all",
    triggers: ["message", "messagerie", "ecrire", "repondre", "conversation"],
    opener: "Vos échanges sont dans la Messagerie.",
  },
  {
    key: "favoris",
    path: "/favoris",
    label: "Favoris",
    purpose: "Gardiens et annonces mis de côté, en deux onglets.",
    audience: "all",
    triggers: ["favori", "mettre de cote", "sauvegarder"],
    opener: "Ce que vous avez mis de côté est dans Mes favoris.",
  },
  {
    key: "notifications",
    path: "/notifications",
    label: "Notifications",
    purpose: "Toutes les alertes du compte : candidatures, messages, gardes proches, réponses d'entraide.",
    audience: "all",
    triggers: ["notification", "alerte recue"],
    opener: "Vos notifications sont réunies dans Mes notifications.",
  },
  // Lot A2 (audit Alma du 14/10/2026) : réponses fausses du 09/10 (« retirer
  // un espace est impossible ») et du 12/10 (alertes mail placées dans Mon
  // secteur), savoir-faire absent de la carte. Chemins vérifiés dans
  // src/pages/Settings.tsx (sections spaces, alerts, notifications) et
  // src/pages/SitterProfile.tsx, OwnerProfile.tsx (section savoir-faire).
  {
    key: "mes_espaces",
    path: "/settings?section=spaces",
    label: "Mes espaces",
    purpose: "Dans les réglages, rubrique Mes espaces : chaque membre ajoute ou retire son espace gardien ou son espace propriétaire, et garde son compte et son historique. Un espace se retire une fois terminées ou retirées ses annonces, gardes et candidatures en cours ; au moins un espace reste actif. Un compte aux deux espaces passe de l'un à l'autre avec le choix Propriétaire ou Gardien : sur téléphone dans le menu Plus en bas de l'écran (Profil actif), sur ordinateur en haut du menu de gauche. La rubrique Mes espaces fixe aussi l'espace affiché par défaut.",
    audience: "all",
    triggers: ["mes espaces", "espace gardien", "espace proprietaire", "retirer mon espace", "retirer l'espace", "desactiver mon espace", "desactiver l'espace", "ajouter un espace", "ajouter l'espace", "activer l'espace", "double role", "deux espaces", "deux roles", "changer d'espace", "changer d espace", "passer en gardien", "passer en proprietaire", "profil actif"],
    opener: "Vos espaces s'ajoutent et se retirent dans vos Réglages, rubrique Mes espaces, et le choix Propriétaire ou Gardien du menu vous fait passer de l'un à l'autre.",
  },
  {
    key: "emails_alertes",
    path: "/settings?section=alerts",
    aliases: ["/settings?section=notifications"],
    label: "Emails et alertes",
    purpose: "Dans les Paramètres, la rubrique Emails et alertes réunit tous les emails : messages (et leur rythme), candidatures, rappels de garde, gardes près de chez vous (dès la parution, un seul email le mercredi, ou jamais), coups de main, sorties, conseils. Les lieux suivis s'y ajoutent, se modifient ou se mettent en pause, trois au plus. Le bouton « Garder seulement mes échanges » coupe tout le reste en une fois.",
    audience: "all",
    triggers: ["alertes mail", "alerte mail", "alertes email", "alerte email", "alertes par mail", "alertes par email", "mail", "emails", "courriel", "newsletter", "annuler les alertes", "arreter les alertes", "couper les alertes", "desactiver les alertes", "supprimer les alertes", "couper les emails", "arreter les emails", "trop d'emails", "trop de mails", "me desabonner", "desabonner", "notifications par email", "notifications par mail", "frequence des emails"],
    opener: "Vos emails et vos alertes se règlent dans vos Paramètres, rubrique Emails et alertes.",
  },
  {
    key: "savoir_faire",
    path: "/profile?section=savoir-faire",
    label: "Mes savoir-faire",
    purpose: "Rubrique du profil, la même pour les deux espaces : jusqu'à 10 savoir-faire (animaux, jardin et potager, maison, et d'autres) qui disent aux gens du coin pour quoi vous pouvez aider ; un savoir-faire rempli vous rend disponible pour l'entraide.",
    audience: "all",
    triggers: ["savoir-faire", "savoir faire", "mes competences", "competence", "ce que je sais faire", "mes talents", "proposer mon aide", "je peux aider"],
    opener: "Vos savoir-faire se remplissent dans votre profil, rubrique Mes savoir-faire.",
  },
  // Lot ALM3 (25/12/2026) : dix sujets absents de la base (examen des 500
  // questions d'usage). Libellés relus dans les écrans et les CGU v10.
  {
    key: "candidature_retirer",
    path: "/mes-candidatures",
    label: "Retirer sa candidature",
    purpose: "Dans Mes candidatures, le bouton « Retirer » de la carte retire une candidature en cours sur une annonce encore en ligne ; le propriétaire le lit dans la conversation, un mot de votre part est apprécié. Une garde déjà confirmée s'annule autrement, depuis sa fiche.",
    audience: "sitter",
    triggers: ["retirer ma candidature", "retire ma candidature", "me retire", "enlever ma candidature", "annuler ma candidature", "change d'avis", "plus y aller", "repostuler", "postule deux fois", "postule par erreur"],
    opener: "Votre candidature se retire dans Mes candidatures, avec le bouton « Retirer ».",
  },
  {
    key: "garde_annuler",
    path: "/sits",
    label: "Annuler une garde confirmée",
    purpose: "Sur la fiche de la garde confirmée. Propriétaire : bouton « Annuler la garde » du bloc « Gérer cette garde » (« Mettre fin à la garde » si elle a commencé). Gardien : bouton « Annuler ma participation » en bas de la fiche. Prévenez d'abord l'autre personne par message. Le motif est demandé, 20 caractères minimum ; il reste entre les deux personnes et l'équipe, hors du profil public. L'autre personne est prévenue aussitôt. Un propriétaire dont le gardien annule peut rouvrir son annonce et inviter les gardiens à proximité.",
    audience: "all",
    triggers: ["annuler la garde", "annule la garde", "annuler une garde", "j'annule", "il annule", "vient d'annuler", "a annule", "voyage est annule", "annulation", "peux plus garder", "reporter la garde", "mettre fin a la garde", "motif d'annulation"],
    opener: "Une garde confirmée s'annule depuis sa fiche, après un mot à l'autre personne.",
  },
  {
    key: "venir_accompagne",
    path: "/annonces",
    label: "Venir accompagné : conjoint, famille, animal",
    purpose: "Le gardien nomme au propriétaire chaque personne qui l'accompagne, avant de confirmer. Des mineurs du foyer du gardien viennent si l'annonce les accepte et si le propriétaire l'a confirmé par écrit, avec leur nombre et leur âge. L'animal du gardien demande aussi l'accord du propriétaire. Si l'annonce indique le contraire, on peut quand même candidater pour en parler. Un membre a 18 ans ou plus : un mineur vient toujours avec un adulte membre.",
    audience: "all",
    triggers: ["en couple", "mon mari", "ma femme", "mes enfants", "mon enfant", "un bebe", "mon bebe", "mon ado", "avec mon chien", "mon propre chien", "mon chat", "amener son chien", "venir a deux", "une copine", "ma copine", "sa femme", "accompagne", "fille du gardien"],
    opener: "Dites au propriétaire qui vient avec vous dès votre premier message.",
  },
  {
    key: "appel_video",
    path: "/messages",
    label: "Appel vidéo",
    purpose: "Dans une conversation, le bouton « Proposer un appel » : vous choisissez un moment, vous ajoutez un mot, l'autre personne accepte ou propose un autre moment. L'appel s'ouvre dans le navigateur, par un lien réservé à vous deux, 10 minutes avant l'heure et jusqu'à une heure après le créneau. Il reste facultatif, comme une rencontre. Le navigateur demande l'accès à la caméra et au micro.",
    audience: "all",
    triggers: ["appel video", "appel", "visio", "video", "camera", "s'appeler", "telephoner"],
    opener: "L'appel vidéo se propose depuis votre conversation, avec le bouton « Proposer un appel ».",
  },
  {
    key: "bloquer_signaler",
    path: "/messages",
    label: "Bloquer ou signaler un membre",
    purpose: "En haut de la conversation (sur téléphone, dans le menu « Plus d'actions ») : « Signaler » transmet à l'équipe, qui examine chaque signalement ; « Bloquer » arrête ses messages, et vous ne vous voyez plus dans la recherche, les annonces, l'entraide et les sorties (pendant une garde acceptée, vos messages restent ouverts jusqu'à sa fin). Les deux liens existent aussi en bas d'une fiche de membre. Un membre se débloque dans les Paramètres, liste des membres bloqués. Une demande de paiement se signale.",
    audience: "all",
    triggers: ["bloquer", "bloque", "debloquer", "signaler", "signale", "messages lourds", "insultant", "insulte", "harcele", "arnaque", "virement", "faux profil", "se fait passer", "annonce bizarre"],
    opener: "Vous pouvez signaler ou bloquer cette personne depuis la conversation.",
  },
  {
    key: "confidentialite",
    path: "/settings?section=privacy",
    label: "Confidentialité du profil",
    purpose: "Paramètres, rubrique Confidentialité et données : le profil est visible par tous (moteurs de recherche compris), par les membres connectés, ou par les membres vérifiés seulement. Le profil public montre le prénom et la commune ; le nom de famille, l'email et l'adresse exacte restent privés. Un visiteur sans compte lit une période à la place des dates exactes d'une annonce. La même rubrique permet de télécharger une copie de ses données et de revoir ses membres bloqués.",
    audience: "all",
    triggers: ["confidentialite", "visible sur google", "sort sur google", "google", "qui voit", "qui peut voir", "nom de famille", "mes donnees", "vendez mes donnees", "cacher mon profil", "voie plus mon profil", "adresse visible", "cambrioleurs", "maison est vide", "gens inscrits"],
    opener: "La visibilité de votre profil se règle dans vos Paramètres, rubrique Confidentialité et données.",
  },
  {
    key: "connexion",
    path: "/settings?section=security",
    label: "Connexion et mot de passe",
    purpose: "Sur la page de connexion, le lien du mot de passe oublié envoie un email pour en choisir un nouveau : regardez aussi les indésirables. La connexion avec Google est possible. Une fois connecté, Paramètres, rubrique Identité et sécurité : changer le mot de passe et déconnecter ses autres appareils. Si l'email n'arrive toujours pas ou si l'adresse a changé, écrire à l'équipe depuis la page Contact.",
    audience: "all",
    triggers: ["mot de passe", "me connecter", "connexion", "deconnecte", "deconnecter", "compte existe deja", "lien recu est expire", "mail de confirmation", "email de confirmation", "ancienne boite mail", "acces a mon compte", "se connecter avec"],
    opener: "Votre mot de passe et vos appareils se gèrent dans vos Paramètres, rubrique Identité et sécurité.",
  },
  {
    key: "installer",
    path: "/settings?section=installation",
    label: "Installer Guardiens sur son téléphone",
    purpose: "Paramètres, rubrique Application, affichage et Alma : le site s'ajoute à l'écran d'accueil et s'ouvre comme une application. iPhone : dans Safari, menu de partage, puis « Sur l'écran d'accueil ». Android : menu du navigateur, « Installer l'application » ou « Ajouter à l'écran d'accueil ». Une connexion internet reste nécessaire. Les notifications s'activent à part, dans la rubrique Emails et alertes, avec un bouton de test. Tout passe par le navigateur, sans passer par une boutique d'applications.",
    audience: "all",
    triggers: ["application", "appli", "l'application", "installer", "ecran d'accueil", "iphone", "android", "play store", "app store", "icone", "tablette", "notifications sur mon telephone", "notifications par erreur", "sur mon portable"],
    opener: "Guardiens s'installe sur votre écran d'accueil depuis les Paramètres, rubrique Application, affichage et Alma.",
  },
  {
    key: "regler_alma",
    path: "/settings?section=alma",
    label: "Régler la présence d'Alma",
    purpose: "Paramètres, rubrique Application, affichage et Alma : quand elle a quelque chose pour vous, un point apparaît sur son portrait, et on l'ouvre en le touchant ; ou bien elle attend qu'on vienne la voir. Sur sa page (/alma), on relit nos conversations, on les reprend, on en efface une ou toutes ; elles sont gardées 12 mois. Le choix des sujets (animaux, maison et saison, entraide, humour) est au même endroit. On lui parle depuis son portrait en haut de l'écran au téléphone, ou « Demander à Alma » dans le menu à l'ordinateur. Une réponse fausse se signale depuis la page Contact.",
    audience: "all",
    triggers: ["petit chien", "effacer nos conversations", "effacer mes echanges", "relire nos conversations", "ancienne conversation", "tu parles trop", "parles moins", "te masquer", "masquee", "faire revenir alma", "enleve alma", "enlever alma", "disparaitre de l'ecran", "arreter les blagues", "arrete avec tes blagues", "laisse moi tranquille", "tu apparais", "reponse etait fausse", "conseils sur les chats", "conseils sur les chiens"],
    opener: "Ma présence se règle dans vos Paramètres, rubrique Application, affichage et Alma.",
  },
  {
    key: "recompenses",
    path: "/recompenses",
    aliases: ["/grades"],
    label: "Récompenses, points et grades",
    purpose: "Le centre de récompenses montre vos points, votre grade et la suite. Une clé demande des points et des gestes confirmés (garde notée par l'autre membre, coup de main réalisé, sortie tenue, balade publiée après relecture). Six grades : Nouvelle tête, Visage connu (50 points et 1 geste), Figure du quartier, Pilier, Légende, Maire de cœur. Le grade s'affiche sur le profil public dès Visage connu et peut se masquer dans la rubrique Confidentialité et données. Aujourd'hui les points et les grades montrent votre engagement, sans avantage. Repères : garde réalisée 30 points, coup de main réalisé 15, balade publiée 10, avis laissé 10.",
    audience: "all",
    triggers: ["mes points", "des points", "points", "grade", "grades", "les cles", "cles du jeu", "visage connu", "nouvelle tete", "pilier", "maire de coeur", "geste confirme", "timbre", "timbres", "menagerie", "recompense", "recompenses", "cadeaux a gagner"],
    opener: "Vos points et votre grade sont dans le centre de récompenses.",
  },
  {
    key: "galerie",
    path: "/profile",
    aliases: ["/owner-profile"],
    label: "Photos du logement et galerie du gardien",
    purpose: "Propriétaire : la galerie du logement, dans le profil propriétaire, tient 30 photos ; on les déplace pour changer leur ordre, et la photo de couverture se choisit dans l'annonce. Gardien : la galerie du profil gardien tient 50 photos, visibles des membres connectés ; on y montre les animaux déjà gardés. Avant d'envoyer une photo : cacher les visages, la plaque de la voiture et ce qui permet de reconnaître la rue. Les photos d'iPhone sont converties à l'envoi.",
    audience: "all",
    triggers: ["photo", "photos", "galerie", "video de la maison"],
    opener: "Vos photos se rangent dans la galerie de votre profil.",
  },
  {
    key: "accord_garde",
    path: "/sits",
    label: "Accord de garde",
    purpose: "Modèle facultatif, proposé sur la fiche d'une garde confirmée : il met par écrit les dates, ce que chacun prévoit et les contacts utiles. Le propriétaire signe en premier, le gardien le lit et signe à son tour s'il le souhaite, puis chacun le relit depuis la fiche de la garde. Sans accord signé, la garde reste confirmée. Guardiens fournit le modèle, le contenu engage les deux membres. Une caution entre membres est interdite.",
    audience: "all",
    triggers: ["accord de garde", "l'accord", "signer", "signe", "clause", "caution", "contrat", "qui garde une copie", "refuserait de partir"],
    opener: "L'accord de garde se lit et se signe depuis la fiche de la garde.",
  },
  {
    key: "tableau_de_bord",
    path: "/dashboard",
    label: "Tableau de bord",
    purpose: "Point de départ du membre : prochaine action, gardes, candidatures, entraide autour de chez soi.",
    audience: "all",
    triggers: ["tableau de bord", "accueil", "par ou commencer"],
    opener: "Tout part de votre Tableau de bord.",
  },
  {
    key: "profil_gardien",
    path: "/profile",
    label: "Profil gardien",
    purpose: "Profil publié par défaut : présentation, expérience, animaux, photo ; l'interrupteur « Je suis disponible » s'y active, il ajoute un badge vert dans la recherche et permet aux propriétaires d'inviter le gardien ; 30 % de complétion pour apparaître dans la recherche et pour postuler.",
    audience: "sitter",
    triggers: ["mon profil", "profil", "completion", "presentation", "photo de profil", "disponible", "me rendre disponible", "disponibilite"],
    opener: "Votre profil gardien se complète dans Mon profil gardien.",
  },
  {
    key: "profil_proprietaire",
    path: "/owner-profile",
    label: "Profil propriétaire",
    purpose: "Présentation du propriétaire, de sa maison et de ses animaux, lue par les gardiens avant de postuler.",
    audience: "owner",
    triggers: ["profil proprietaire", "mes animaux", "ma maison"],
    opener: "Votre maison et vos animaux se présentent dans Mon profil propriétaire.",
  },
  {
    key: "fiche_gardien",
    path: "/gardiens/:id",
    aliases: ["/profil/:id", "/proprietaires/:id"],
    label: "Fiche publique d'un membre",
    purpose: "Profil public d'un gardien : présentation, avis, écussons, galerie pour les membres connectés.",
    audience: "owner",
    triggers: ["ce gardien", "fiche du gardien", "profil public"],
    opener: "La fiche du gardien montre ses avis et ses écussons.",
  },
  {
    key: "conseils",
    path: "/conseils",
    aliases: ["/actualites/:slug", "/actualites/inventaire-guardiens-france", "/auteurs/:slug"],
    label: "Conseils",
    purpose: "Conseils d'Alma et articles pratiques sur la garde, les animaux et l'entraide.",
    audience: "all",
    triggers: ["conseil", "astuce", "comment faire", "preparer"],
    opener: "Les conseils pratiques sont réunis dans Les conseils d'Alma.",
  },
  {
    key: "journal",
    path: "/actualites",
    aliases: ["/actualites/page/:page"],
    label: "Le journal",
    purpose: "Articles et nouvelles de Guardiens.",
    audience: "all",
    triggers: ["article", "journal", "actualite"],
    opener: "Les articles de Guardiens sont réunis dans Le journal.",
  },
  {
    key: "guides_locaux",
    path: "/guides",
    aliases: ["/guides/:slug"],
    label: "Guides locaux",
    purpose: "Balades, parcs, vétérinaires et lieux qui acceptent les chiens, ville par ville.",
    audience: "all",
    triggers: ["balade", "parc", "veterinaire", "promenade", "guide local", "marcher avec un chien", "accepte les chiens", "acceptent les chiens", "guide pour ma ville", "tracer le chemin", "plage pour chiens", "adresses du guide"],
    opener: "Les bons coins pour les chiens sont dans Les guides locaux.",
  },
  {
    key: "villes",
    path: "/house-sitting",
    aliases: ["/house-sitting/:slug", "/departement", "/departement/:slug", "/petites-missions/lyon"],
    label: "Villes et départements",
    purpose: "Pages de ville et de département : gardes, gardiens et entraide du secteur.",
    audience: "all",
    triggers: ["ville", "departement", "region", "ma commune"],
    opener: "Votre ville a sa page dans Villes et départements.",
  },
  {
    key: "races",
    path: "/races",
    aliases: ["/races/:slug"],
    label: "Fiches de race",
    purpose: "Caractère, besoins et conseils de garde par race.",
    audience: "all",
    triggers: ["race", "berger", "labrador", "chat de race"],
    opener: "Les fiches de race sont réunies dans Les fiches de race.",
  },
  {
    key: "faq",
    path: "/faq",
    label: "Questions fréquentes",
    purpose: "Réponses sur le fonctionnement, la confiance, l'entraide et les gardes.",
    audience: "all",
    triggers: ["comment ca marche", "fonctionnement", "faq", "confiance"],
    opener: "Le fonctionnement est détaillé dans la FAQ.",
  },
  {
    key: "contact",
    path: "/contact",
    label: "Contact",
    purpose: "Écrire directement à Jérémie et Elisa, qui répondent à chaque message.",
    audience: "all",
    triggers: ["contact", "parler a quelqu'un", "humain", "jeremie", "elisa", "probleme", "bug"],
    opener: "Jérémie et Elisa vous répondent depuis la page Écrire à Jérémie et Elisa.",
  },
  {
    key: "alma",
    path: "/alma",
    label: "Le parcours d'Alma",
    purpose: "Qui est Alma, son histoire et comment elle accompagne sur le site.",
    audience: "all",
    triggers: ["alma", "qui es tu", "ton histoire"],
    opener: "Mon histoire est racontée sur la page Mon parcours avec Alma.",
  },
  {
    key: "devenir_gardien",
    // Lot DHS1 : l'adresse redirige en 301 vers l'article « Devenir home sitter en France ».
    path: "/devenir-home-sitter",
    label: "Devenir home sitter",
    purpose: "Les 6 étapes pour devenir gardien, l'échange logement contre garde, l'assurance et la première garde.",
    audience: "sitter",
    triggers: ["devenir gardien", "home sitter", "comment commencer"],
    opener: "Les étapes pour devenir gardien sont réunies dans le guide Devenir home sitter en France.",
  },
  {
    key: "gardiennage_quebec",
    path: "/gardiennage-maison-quebec",
    label: "Gardiennage de maison au Québec",
    purpose: "Faire garder sa maison au Québec, devenir gardien au Québec, garder une maison au Québec depuis la France.",
    audience: "all",
    triggers: ["quebec", "quebecois", "quebecoise", "canada", "montreal", "gatineau", "sherbrooke", "trois-rivieres"],
    opener: "Tout ce qui concerne le Québec est réuni sur la page Gardiennage de maison au Québec.",
  },
  {
    key: "observatoire",
    path: "/observatoire-garde-animaux",
    label: "Observatoire",
    purpose: "Données publiques sur la garde d'animaux en France.",
    audience: "all",
    triggers: ["observatoire", "statistiques", "etude"],
    opener: "Les données publiques sont réunies dans L'observatoire de la garde d'animaux.",
  },
  {
    key: "abonnement",
    path: "/mon-abonnement",
    aliases: ["/tarifs"],
    label: "Mon accès",
    purpose: "Guardiens est gratuit, pour tous les membres : annonces, candidatures, messagerie et entraide. La page Mon accès le rappelle depuis le compte, la page Guardiens est gratuit le présente à tous.",
    audience: "all",
    triggers: ["abonnement", "mon acces", "acces gardien", "payant", "tarif", "tarifs", "prix", "combien ca coute", "cout"],
    opener: "Guardiens est gratuit, la page Mon accès le rappelle.",
  },
  {
    key: "ma_ligne",
    path: "/ma-ligne",
    aliases: ["/ma-ligne/:token"],
    label: "Ma carte d'entraide",
    purpose: "Ce que la personne peut offrir aux gens du coin, en une ligne, pour être sollicitée sur ce qu'elle aime faire.",
    audience: "all",
    triggers: ["ce que je peux offrir", "ma ligne", "ma carte"],
    opener: "Ce que vous aimez faire pour les autres tient en une ligne sur la page Ma carte d'entraide.",
  },
  {
    key: "a_propos",
    path: "/a-propos",
    label: "À propos",
    purpose: "Pourquoi Guardiens existe et qui le fait.",
    audience: "all",
    triggers: ["qui etes vous", "pourquoi guardiens", "a propos"],
    opener: "L'histoire de Guardiens est sur la page À propos.",
  },
];

/**
 * Routes de App.tsx volontairement absentes de la base : pages légales,
 * authentification, liens à jeton d'email, accueil, écrans de service.
 * Toute nouvelle route doit être décrite ci dessus ou rangée ici.
 */
export const ALMA_KNOWLEDGE_EXCLUDED_ROUTES: string[] = [
  "/", // accueil, Alma y est déjà
  "/search/annonces", // lot RCH17 : même liste que /search côté gardien, décrite par recherche_gardes
  "/publier", // lot SORT9 : écran de choix, sans contenu propre
  "/balades/partager", // lot CLE5b2a : formulaire ouvert depuis un guide ou après une garde, décrit avec les balades
  "/sits/:id/raconter", // lot DEP4 : écran qui suit la publication, ouvert seulement par le formulaire d'annonce
  "/appel/:callId", // lot VID1 : écran d'avant-appel, ouvert depuis une conversation ou le rappel d'un appel vidéo
  "/commencer", // lot ALM11 : Alma prépare l'annonce, la demande ou la sortie d'un visiteur, avant son inscription
  "/enquete", // lot ENQ4 : formulaire public de l'enquête, ouvert par un lien partagé hors du site, clos le 10 janvier 2027
  "/guides/:slug/balades/:walkSlug", // lot CLE5b2a : fiche d'une balade publiée, décrite avec les guides
  "*", // page introuvable
  // Légal
  "/cgu", "/cgs", "/confidentialite", "/mentions-legales", "/cookies",
  // Authentification
  "/inscription", "/register", "/auth", "/login", "/auth/confirm", "/forgot-password", "/reset-password",
  // Parcours d'arrivée v2 (lot 1) : écrans d'une seule visite, sans Alma
  "/bienvenue", "/arrivee/*",
  // Liens à jeton ou de service ouverts depuis un email
  "/go", "/acces", "/unsubscribe", "/associations/alertes", "/email-preferences", "/candidature/reponse", "/brouillon/reponse", "/envies",
  // Email de Noël v3 (lot V1) : page à jeton, sans connexion
  "/annonce-noel/:token",
  // Proposition de garde privée (lot I2), ouverte depuis la notification ou l'email
  "/propositions/:id",
  // Pages de ville entraide, décrites par l'entrée villes
  "/petites-missions/annecy", "/petites-missions/bordeaux", "/petites-missions/grenoble",
  "/petites-missions/lille", "/petites-missions/marseille", "/petites-missions/montpellier",
  "/petites-missions/nantes", "/petites-missions/nice", "/petites-missions/paris",
  "/petites-missions/rennes", "/petites-missions/saint-etienne", "/petites-missions/strasbourg",
  "/petites-missions/toulouse",
];

/** Minuscules sans accents, pour comparer des mots. */
export function foldText(s: string): string {
  return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’]/g, "'");
}

export interface KnowledgeSelectInput {
  question: string;
  role: "owner" | "sitter";
  /** Membre polyvalent : les deux publics comptent. */
  both?: boolean;
  register?: string;
  max?: number;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Déclencheur trouvé comme mot ou groupe de mots entiers dans le texte replié,
 * pluriel en s ou x accepté (« association » trouve « associations ») ; « spa »
 * ne trouve plus « espace », ni « cles » « articles » (audit Alma du 14/10/2026).
 */
export function triggerMatches(foldedQuestion: string, trigger: string): boolean {
  const t = foldText(trigger).trim();
  if (!t) return false;
  return new RegExp(`(^|[^a-z0-9])${escapeRegExp(t)}(s|x)?(?=$|[^a-z0-9])`).test(foldedQuestion);
}

/** Entrées pertinentes du tour : mots de la question, puis public, puis socle. */
export function selectKnowledge(input: KnowledgeSelectInput): AlmaKnowledgeEntry[] {
  const q = foldText(input.question);
  const max = input.max ?? 6;
  const fits = (e: AlmaKnowledgeEntry) =>
    e.audience === "all" || input.both || e.audience === input.role;
  const scored = ALMA_SITE_KNOWLEDGE.map((e, i) => {
    const hits = e.triggers.filter((t) => triggerMatches(q, t)).length;
    return { e, i, score: hits * 10 + (fits(e) ? 2 : 0) + (e.core ? 1 : 0) };
  });
  const matched = scored.filter((s) => s.score >= 10).sort((a, b) => b.score - a.score || a.i - b.i);
  const out: AlmaKnowledgeEntry[] = [];
  const seen = new Set<string>();
  for (const s of matched) {
    if (out.length >= max) break;
    out.push(s.e);
    seen.add(s.e.key);
  }
  for (const s of scored.filter((x) => x.e.core && fits(x.e))) {
    if (out.length >= max) break;
    if (!seen.has(s.e.key)) {
      out.push(s.e);
      seen.add(s.e.key);
    }
  }
  return out;
}

const AUDIENCE_LABEL: Record<AlmaAudience, string> = {
  owner: "propriétaire",
  sitter: "gardien",
  all: "tous",
};

/** Bloc envoyé au modèle pour ce tour. */
export function formatKnowledge(entries: AlmaKnowledgeEntry[]): string {
  return [
    "PAGES DU SITE UTILES POUR CE TOUR (chemin, à quoi ça sert, pour qui, phrase d'amorce)",
    ...entries.map(
      (e) => `${e.path} : ${e.purpose} Pour : ${AUDIENCE_LABEL[e.audience]}. Amorce : « ${e.opener} »`,
    ),
  ].join("\n");
}

/** Carte compacte de toutes les pages, pour le socle. */
export function compactSiteMap(): string {
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const e of ALMA_SITE_KNOWLEDGE) {
    const id = `${e.label}|${e.path}`;
    if (seen.has(id)) continue;
    seen.add(id);
    parts.push(`${e.label} (${e.path})`);
  }
  return parts.join(", ");
}
