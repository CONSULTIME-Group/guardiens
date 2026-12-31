/**
 * Source unique de vérité pour toutes les pages publiques indexables.
 * Utilisé par : sitemap generator, PageMeta, navigation SEO.
 */

export const SITE_URL = "https://guardiens.fr";
export const SITEMAP_URL = "https://guardiens.fr/sitemap.xml";

/**
 * Image OG par défaut utilisée sur toutes les pages sans image dédiée.
 * Référence unique : doit rester synchronisée avec index.html et PageMeta.tsx.
 * Copie légère dans siteConstants.ts (parité testée, lot P2).
 */
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.jpg`;

/**
 * Paragraphe de description du site, injecté dans le <noscript> d'index.html
 * par scripts/sync-index-html.mjs. Il décrit le service, jamais le tarif :
 * la baseline tarifaire vit dans src/lib/pricing.ts (getPricingBaseline).
 */
export const SITE_DESCRIPTION_LONG =
  "Guardiens est un site français et gratuit où des particuliers se gardent la maison et les animaux, se donnent des coups de main et sortent ensemble. On y trouve aussi des chantiers participatifs, des associations à aider et des guides pour promener son chien, ville par ville. Alma, l'assistante du site, répond aux membres et les aide à préparer une annonce ou une sortie. Pour une garde, vous publiez vos dates, les gardiens à proximité vous écrivent et vous choisissez. Pour un coup de main, vous décrivez votre besoin et les membres proches répondent « Je peux ». Pour une sortie, vous proposez un jour et un lieu, ou vous dites ce qui vous tente et quel mois : à partir de deux, un groupe se forme et choisit le jour.";

export interface SiteRoute {
 path: string;
 title: string;
 metaDescription: string;
 h1: string;
 sitemapPriority: string;
 changeFreq: "daily" | "weekly" | "monthly" | "yearly";
 /** URL absolue de l'image OG. Si omise, DEFAULT_OG_IMAGE est utilisée. */
 ogImage?: string;
 /**
 * `true` (défaut) : page publique indexable (Allow + présente dans sitemap).
 * `false` : page publique mais NON indexable (Disallow dans robots.txt
 * + exclue du sitemap + meta robots noindex côté composant).
 * Sert pour les routes outils (`/recherche`) ou auth (`/login`).
 *
 * IMPORTANT : la cohérence triple (robots / sitemap / <meta>) est assurée
 * par les générateurs (`generate-robots.mjs`, `generate-sitemap.mjs`) qui
 * lisent ce flag. Toute exception côté composant doit être justifiée.
 */
 index?: boolean;
}

/**
 * Chemins privés, espace authentifié et endpoints système. Source de vérité
 * unique consommée par `scripts/generate-robots.mjs` pour générer les règles
 * `Disallow:`. Ne PAS dupliquer dans `public/robots.txt` (qui est généré).
 *
 * Règles d'inclusion :
 * - Toute route derrière auth (`/dashboard`, `/messages`, `/profile`…)
 * - Toute route avec donnée sensible (`/sits`, `/annonces/`, `/review/`…)
 * - Tout endpoint d'auth interne (`/auth/`, `/forgot-password`…)
 *
 * Les routes publiques marquées `index: false` dans staticRoutes (ex. `/login`,
 * `/recherche`) ne doivent JAMAIS figurer ici : elles restent explorables pour
 * que leur noindex soit lu. Le générateur refuse ces chemins. robots.txt règle
 * l'exploration seulement, il ne protège aucune page.
 */
export const privateDisallowPaths: string[] = [
 "/admin",
 "/dashboard",
 "/messages",
 "/mon-abonnement",
 "/notifications",
  "/sits",
  // NB : `/annonces/` NE doit PAS être bloqué. Les annonces individuelles
  // (`/annonces/:id`) sont publiques et indexables conditionnellement
  // (filtre qualité dans PublicSitDetail via <meta robots>). Bloquer le
  // préfixe ici empêcherait Google de crawler une page pourtant publique.
 "/review/",
 "/house-guide/",
 "/profile",
 "/owner-profile",
 "/favoris",
 "/mes-avis",
 "/settings",
 "/forgot-password",
 "/reset-password",
 "/unsubscribe",
 "/test-accord",
 "/auth/",
];

/**
 * Configuration d'un groupe de routes dynamiques (mêmes patterns de title/description).
 * Utilisé par le script `validate-og-tags.mjs` pour valider en masse les pages
 * générées à partir d'un template (articles, villes, profils…).
 *
 * - `pathPattern` : pattern avec paramètres nommés, ex. "/actualites/:slug".
 * - `source` : d'où tirer les instances concrètes.
 * - "sitemap" : lit `sitemap.xml` et filtre les URLs dont le path correspond au pattern.
 * - "inline" : liste explicite `instances` (ex. [{ slug: "foo" }]).
 * - `title` / `metaDescription` : templates avec placeholders `{param}` (params du pattern).
 * Par défaut, seuls le titre et la description sont interpolés ; si une page
 * a réellement un titre unique (ex. titre d'article), mettez `dynamicTitle: true`
 * pour indiquer au script de ne vérifier que la présence d'OG (pas la valeur exacte).
 */
export interface DynamicRouteConfig {
 pathPattern: string;
 source: "sitemap" | "inline";
 instances?: Record<string, string>[];
 title: string;
 metaDescription: string;
 ogImage?: string;
 sitemapPriority: string;
 changeFreq: "daily" | "weekly" | "monthly" | "yearly";
 /** Si true, le script vérifie la présence des balises OG sans comparer la valeur exacte. */
 dynamicTitle?: boolean;
 /** Idem pour la description (ex. extraite du corps de l'article). */
 dynamicDescription?: boolean;
 /**
 * Exemple de paramètres (slug/id/city…) pour valider strictement le rendu d'une
 * instance représentative. Le script construit la page correspondante, interpole
 * `title` et `metaDescription` avec ces valeurs et compare exactement, même si
 * `dynamicTitle` / `dynamicDescription` sont à true pour le reste du groupe.
 * Ex: { slug: "nouveaux-tarifs-2026" } pour /actualites/:slug.
 */
 sampleParams?: Record<string, string>;
 /**
 * Titre attendu précis pour l'instance `sampleParams`. Si absent, le script
 * interpole `title` avec `sampleParams`. Utile quand le titre réel diffère du
 * pattern générique (ex. titre d'article éditorial).
 */
 sampleTitle?: string;
 /** Description attendue précise pour l'instance `sampleParams`. */
 sampleDescription?: string;
}

export const staticRoutes: SiteRoute[] = [
 {
 path: "/",
		title: "Garde de maison et d'animaux, entraide et sorties | Guardiens",
		metaDescription: "Faites garder maison et animaux par un gardien proche, rendez-vous service, sortez ensemble, partout en France. Guardiens est gratuit.",
 h1: "Garde de maison et d'animaux, entraide et sorties",
 sitemapPriority: "1.0",
 changeFreq: "daily",
 ogImage: DEFAULT_OG_IMAGE,
 },
 {
 path: "/tarifs",
		title: "Tarifs : Guardiens est gratuit | Guardiens",
		metaDescription: "Guardiens est gratuit, pour les propriétaires comme pour les gardiens : publier une annonce, postuler, échanger et s'entraider.",
		h1: "Guardiens est gratuit",
 sitemapPriority: "0.8",
 changeFreq: "weekly",
 },
 {
 path: "/faq",
 title: "FAQ, questions fréquentes | Guardiens",
 metaDescription: "FAQ Guardiens : toutes vos questions sur le house-sitting, l'entraide entre gens du coin, le parrainage, les gardiens d'urgence et la plateforme.",
 h1: "Questions fréquentes",
 sitemapPriority: "0.8",
 changeFreq: "weekly",
 },
 {
 // Lot LANC1 (13/12/2026) : déclarée à l'ouverture du jeu « Les clés ».
 path: "/grades",
 title: "Les grades Guardiens : des points et des gestes confirmés",
 metaDescription: "Un grade Guardiens montre ce qu'un membre a déjà fait sur le site. Chaque clé demande des points et des gestes confirmés. Six grades, de Nouvelle tête à Maire de cœur.",
 h1: "Les grades Guardiens",
 sitemapPriority: "0.6",
 changeFreq: "monthly",
 },
 {
 path: "/gardiennage-maison-quebec",
 title: "Gardiennage de maison au Québec, gardiens de confiance | Guardiens",
 metaDescription: "Faites garder votre maison et vos animaux au Québec par un gardien de confiance, ou gardez une maison au Québec. Guardiens est gratuit, pour les propriétaires comme pour les gardiens.",
 h1: "Gardiennage de maison et d'animaux au Québec",
 sitemapPriority: "0.8",
 changeFreq: "weekly",
 },
 {
 path: "/actualites",
 title: "Articles | Guardiens",
 metaDescription: "Conseils house-sitting, guides pratiques, témoignages et actualités de la communauté Guardiens. Tout pour bien préparer une garde.",
 h1: "Le journal",
 sitemapPriority: "0.8",
 changeFreq: "daily",
 },
 {
 path: "/petites-missions",
 title: "Entraide entre particuliers : coups de main près de chez vous | Guardiens",
 metaDescription: "Jardinage, courses, trajets, une partie de belote : demandez ou proposez un coup de main près de chez vous. Guardiens est gratuit.",
 h1: "Entraide près de chez vous",
 sitemapPriority: "0.8",
 changeFreq: "weekly",
 ogImage: "https://guardiens.fr/og/og-entraide.jpg",
 },
 {
 path: "/sorties",
 title: "Sorties et parties près de chez vous | Guardiens",
 metaDescription: "Belote, balade, vélo, atelier : des moments à quelques-uns entre membres Guardiens, avec des places comptées. Guardiens est gratuit.",
 h1: "Sorties près de chez vous",
 sitemapPriority: "0.7",
 changeFreq: "daily",
 },
 {
 path: "/projets",
 title: "Chantiers participatifs et projets à réaliser ensemble | Guardiens",
 metaDescription: "Planter une haie, construire un abri : rejoignez un chantier participatif près de chez vous ou publiez votre projet. Guardiens est gratuit.",
 h1: "Chantiers près de chez vous",
 sitemapPriority: "0.7",
 changeFreq: "weekly",
 ogImage: "https://guardiens.fr/og/og-projets.jpg",
 },
 {
 path: "/petites-missions/lyon",
 title: "Recréer du lien à Lyon : coups de main | Guardiens",
 metaDescription: "À Lyon, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
 h1: "Recréer du lien à Lyon, un coup de main à la fois",
 sitemapPriority: "0.7",
 changeFreq: "weekly",
 },
 {
 path: "/petites-missions/marseille",
 title: "Recréer du lien à Marseille : coups de main | Guardiens",
 metaDescription: "À Marseille, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
 h1: "Recréer du lien à Marseille, un coup de main à la fois",
 sitemapPriority: "0.7",
 changeFreq: "weekly",
 },
 {
 path: "/petites-missions/strasbourg",
 title: "Recréer du lien à Strasbourg : coups de main | Guardiens",
 metaDescription: "À Strasbourg, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
 h1: "Recréer du lien à Strasbourg, un coup de main à la fois",
 sitemapPriority: "0.7",
 changeFreq: "weekly",
 },
   {
  path: "/petites-missions/paris",
  title: "Recréer du lien à Paris : coups de main | Guardiens",
  metaDescription: "À Paris, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
  h1: "Recréer du lien à Paris, un coup de main à la fois",
  sitemapPriority: "0.7",
  changeFreq: "weekly",
  },
  {
  path: "/petites-missions/toulouse",
  title: "Recréer du lien à Toulouse : coups de main | Guardiens",
  metaDescription: "À Toulouse, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
  h1: "Recréer du lien à Toulouse, un coup de main à la fois",
  sitemapPriority: "0.7",
  changeFreq: "weekly",
  },
  {
  path: "/petites-missions/lille",
  title: "Recréer du lien à Lille : coups de main | Guardiens",
  metaDescription: "À Lille, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
  h1: "Recréer du lien à Lille, un coup de main à la fois",
  sitemapPriority: "0.7",
  changeFreq: "weekly",
  },
  {
  path: "/petites-missions/annecy",
  title: "Recréer du lien à Annecy : coups de main | Guardiens",
  metaDescription: "À Annecy, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
  h1: "Recréer du lien à Annecy, un coup de main à la fois",
  sitemapPriority: "0.7",
  changeFreq: "weekly",
  },
  {
  path: "/petites-missions/nice",
  title: "Recréer du lien à Nice : coups de main | Guardiens",
  metaDescription: "À Nice, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
  h1: "Recréer du lien à Nice, un coup de main à la fois",
  sitemapPriority: "0.7",
  changeFreq: "weekly",
  },
  {
  path: "/petites-missions/nantes",
  title: "Recréer du lien à Nantes : coups de main | Guardiens",
  metaDescription: "À Nantes, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
  h1: "Recréer du lien à Nantes, un coup de main à la fois",
  sitemapPriority: "0.7",
  changeFreq: "weekly",
  },
  {
  path: "/petites-missions/saint-etienne",
  title: "Recréer du lien à Saint-Étienne : coups de main | Guardiens",
  metaDescription: "À Saint-Étienne, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
  h1: "Recréer du lien à Saint-Étienne, un coup de main à la fois",
  sitemapPriority: "0.7",
  changeFreq: "weekly",
  },
  {
  path: "/petites-missions/rennes",
  title: "Recréer du lien à Rennes : coups de main | Guardiens",
  metaDescription: "À Rennes, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
  h1: "Recréer du lien à Rennes, un coup de main à la fois",
  sitemapPriority: "0.7",
  changeFreq: "weekly",
  },
  {
  path: "/petites-missions/montpellier",
  title: "Recréer du lien à Montpellier : coups de main | Guardiens",
  metaDescription: "À Montpellier, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
  h1: "Recréer du lien à Montpellier, un coup de main à la fois",
  sitemapPriority: "0.7",
  changeFreq: "weekly",
  },
  {
  path: "/petites-missions/grenoble",
  title: "Recréer du lien à Grenoble : coups de main | Guardiens",
  metaDescription: "À Grenoble, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
  h1: "Recréer du lien à Grenoble, un coup de main à la fois",
  sitemapPriority: "0.7",
  changeFreq: "weekly",
  },
  {
  path: "/petites-missions/bordeaux",
  title: "Recréer du lien à Bordeaux : coups de main | Guardiens",
  metaDescription: "À Bordeaux, découvrez les besoins ouverts et les personnes disponibles pour un coup de main. Une façon concrète de rencontrer les gens du coin.",
  h1: "Recréer du lien à Bordeaux, un coup de main à la fois",
  sitemapPriority: "0.7",
  changeFreq: "weekly",
  },
{
 path: "/gardien-urgence",
 title: "Gardien d'urgence, garde d'animaux à domicile | Guardiens",
 metaDescription: "Besoin d'un gardien en urgence pour vos animaux ? Le réseau des gardiens d'urgence Guardiens arrive bientôt : des gens du coin alertés en priorité, près de chez vous.",
 h1: "Gardien d'urgence",
 sitemapPriority: "0.8",
 changeFreq: "weekly",
 },
 {
 path: "/associations",
 title: "Devenir bénévole près de chez vous | Guardiens",
 metaDescription: "Donner de son temps près de chez soi : des associations qui accueillent des bénévoles, rangées selon le rythme qui vous va, de temps en temps ou chaque semaine.",
 h1: "Donner de son temps à une association près de chez vous",
 sitemapPriority: "0.8",
 changeFreq: "weekly",
 ogImage: "https://guardiens.fr/og/og-associations.jpg",
 },
 {
 path: "/guides",
 title: "Où promener son chien : nos guides de ville | Guardiens",
 metaDescription: "Les parcs, les sentiers, les règles pour les chiens et les adresses utiles, ville par ville. Des guides à lire avant une balade ou avant une garde.",
 h1: "Guides locaux",
 sitemapPriority: "0.8",
 changeFreq: "weekly",
 },
  {
   path: "/annonces",
   title: "Annonces de garde d'animaux à domicile en France | Guardiens",
   metaDescription: "Toutes les annonces de garde de chats, chiens et NAC à domicile, partout en France. Filtres par ville, département et critères. Consultation libre, Guardiens est gratuit.",
   h1: "Annonces de garde de maison et d'animaux",
   sitemapPriority: "0.9",
   changeFreq: "daily",
   // Hub canonique des annonces de garde (modèle public, sans sidebar).
  },
  {
   path: "/recherche",
   title: "Annonces de garde d'animaux à domicile près de chez vous | Guardiens",
   metaDescription: "Découvrez les gardes d'animaux à domicile près de chez vous : chats, chiens, NAC. Consultez les annonces en libre accès, postulez après inscription. Guardiens est gratuit.",
   h1: "Annonces de garde d'animaux à domicile",
   sitemapPriority: "0.4",
   changeFreq: "daily",
   // Alias outil pour membres connectés (rendu dans AppLayout avec sidebar).
   // Canonical pointe vers /annonces côté Helmet pour éviter la duplication.
   index: false,
  },
 {
 path: "/contact",
 title: "Contact, nous écrire ou poser une question | Guardiens",
 metaDescription: "Contactez l'équipe Guardiens. Une question, une suggestion, un problème technique ou un partenariat ? Écrivez-nous, nous vous répondons par email.",
 h1: "Contactez-nous",
 sitemapPriority: "0.8",
 changeFreq: "weekly",
 },
 {
 path: "/ressources",
 title: "Modèles gratuits à télécharger : garde, entraide, jeux | Guardiens",
 metaDescription: "Accord de garde, livret de la maison, fiche animal, carnet du gardien, affichette d'entraide, charte de chantier et feuilles de score : des modèles Word et PDF gratuits, sans inscription.",
 h1: "Modèles et documents gratuits à télécharger",
 sitemapPriority: "0.7",
 changeFreq: "weekly",
 },
 {
 path: "/a-propos",
 title: "Notre histoire et ce qu'on y fait | Guardiens",
 metaDescription: "Jérémie et Elisa ont gardé 37 maisons avant de créer Guardiens : garde de maison, coups de main, sorties et balades entre particuliers.",
 h1: "À propos de Guardiens",
 sitemapPriority: "0.6",
 changeFreq: "monthly",
 },
 {
 path: "/login",
 title: "Connexion, accéder à votre compte | Guardiens",
 metaDescription: "Connectez-vous à votre compte Guardiens pour gérer vos gardes, votre profil, vos messages et suivre vos animaux ou propriétaires de confiance.",
 h1: "Connexion",
 sitemapPriority: "0.4",
 changeFreq: "monthly",
 // Page d'auth : pas de valeur SEO + risque de duplication. noindex + hors sitemap, explorable (pas de Disallow).
 index: false,
 },
 {
 path: "/inscription",
 title: "Inscription, créer un compte | Guardiens",
 metaDescription: "Rejoignez la communauté Guardiens. Guardiens est gratuit.",
 h1: "Créer un compte",
 sitemapPriority: "0.6",
 changeFreq: "monthly",
 // Anti-cannibalisation brand : on laisse remonter / et /tarifs sur la marque.
 index: false,
 },
 {
 path: "/cgu",
 title: "Conditions générales d'utilisation | Guardiens",
 metaDescription: "Consultez les conditions générales d'utilisation de la plateforme Guardiens : engagements, responsabilités, droits et obligations des membres.",
 h1: "Conditions générales d'utilisation",
 sitemapPriority: "0.3",
 changeFreq: "yearly",
 },
 {
 path: "/cgs",
 title: "Conditions générales de services | Guardiens",
 metaDescription: "Conditions générales de services Guardiens : tarifs, paiement, résiliation simplifiée et droit de rétractation.",
 h1: "Conditions générales de services",
 sitemapPriority: "0.3",
 changeFreq: "yearly",
 },
 {
 path: "/confidentialite",
 title: "Politique de confidentialité | Guardiens",
 metaDescription: "Comment Guardiens protège vos données personnelles : collecte, conservation, partage, cookies et exercice de vos droits RGPD en France.",
 h1: "Politique de confidentialité",
 sitemapPriority: "0.3",
 changeFreq: "yearly",
 },
 {
 path: "/mentions-legales",
 title: "Mentions légales, éditeur et hébergeur | Guardiens",
 metaDescription: "Mentions légales de la plateforme Guardiens : éditeur, hébergeur, directeur de publication, propriété intellectuelle et coordonnées de contact.",
  h1: "Mentions légales",
  sitemapPriority: "0.3",
  changeFreq: "yearly",
 },
 {
  path: "/auteurs/jeremie",
  title: "Jérémie, auteur Guardiens",
  metaDescription: "Jérémie, co-fondateur de Guardiens. 5 ans de house-sitting, 37 maisons gardées, 234 animaux accompagnés. Articles écrits depuis le terrain.",
  h1: "Jérémie",
  sitemapPriority: "0.5",
  changeFreq: "monthly",
 },
 {
  path: "/auteurs/elisa",
  title: "Elisa, auteure Guardiens",
  metaDescription: "Elisa, co-fondatrice de Guardiens. 5 ans de house-sitting à deux. Sensibilité particulière à l'expérience humaine et à l'attention portée aux animaux.",
  h1: "Elisa",
  sitemapPriority: "0.5",
  changeFreq: "monthly",
 },
 {
  path: "/observatoire-garde-animaux",
  title: "Garde d'animaux en France : chiffres et statistiques 2026",
  metaDescription: "Qui garde les animaux, combien de temps un chien ou un chat reste seul, combien coûte une garde : chiffres 2025 et 2026, études et données Guardiens.",
  h1: "La garde d'animaux et de maison en France, en chiffres",
  sitemapPriority: "0.9",
  changeFreq: "monthly",
 },
 {
  path: "/house-sitting",
  title: "Home sitter, garde et gardiennage de maison | Guardiens",
  metaDescription: "Trouvez un home sitter près de chez vous : il habite votre maison pendant votre absence et s'occupe de vos animaux. Prix, étapes, villes. C'est gratuit.",
  h1: "Trouver un home sitter pour garder sa maison et ses animaux",
  sitemapPriority: "0.9",
  changeFreq: "weekly",
 },
 {
  path: "/departement",
  title: "Garde d'animaux à domicile, maison et jardin, house-sitting par département | Guardiens",
  metaDescription: "Les 101 départements français couverts par Guardiens. Trouvez un gardien pour votre maison, vos animaux et votre jardin dans votre département, ou proposez vos services près de chez vous.",
  h1: "La garde d'animaux département par département",
  sitemapPriority: "0.9",
  changeFreq: "weekly",
 },
 {
  path: "/conseils",
  title: "Les conseils d'Alma : garde, balades, jeux | Guardiens",
  metaDescription: "Confier sa maison, garder, marcher, jouer aux cartes, s'entraider : les conseils pratiques d'Alma et les guides qui vont avec.",
  h1: "Les conseils d'Alma",
  sitemapPriority: "0.7",
  changeFreq: "monthly",
 },
 {
  path: "/races",
  title: "Races d'animaux : guides de garde à domicile | Guardiens",
  metaDescription: "Garder un chien, un chat, un cheval ou des poules selon sa race : tempérament, besoins, santé et conseils pratiques pour gardiens et propriétaires.",
  h1: "Guides de garde par race",
  sitemapPriority: "0.8",
  changeFreq: "weekly",
 },
];

/**
 * Routes dynamiques, patterns utilisés par `validate-og-tags.mjs` pour valider
 * en masse les pages générées (articles de blog, silos géo…).
 *
 * Les instances concrètes sont découvertes automatiquement via le sitemap.xml
 * servi sur l'origine cible, ce qui évite la duplication et reste aligné avec
 * ce que Google voit effectivement.
 */
export const dynamicRoutes: DynamicRouteConfig[] = [
 {
 pathPattern: "/actualites/:slug",
 source: "sitemap",
 title: "Article", // titre unique par article, non vérifié exactement
 metaDescription: "Article",
 sitemapPriority: "0.6",
 changeFreq: "monthly",
 dynamicTitle: true,
 dynamicDescription: true,
		// Instance représentative : l'article "c-est-quoi-le-house-sitting" (publié, indexable, stable)
		sampleParams: { slug: "c-est-quoi-le-house-sitting" },
		// Titre et description réels servis par la page (vérifiés strictement)
		sampleTitle: "House sitting : comment ça marche en France (guide 2026) | Guardiens",
		sampleDescription: "Le house sitting, c'est faire garder sa maison et ses animaux par un particulier qui loge sur place. Fonctionnement, coûts réels, cadre légal : le guide 2026.",
 },
 {
 pathPattern: "/house-sitting/:city",
 source: "sitemap",
 title: "House-sitting à {city}, garde d'animaux, de maison et de jardin | Guardiens",
 metaDescription: "Trouvez un gardien à {city} pour votre maison, vos animaux et votre jardin. House-sitting local entre propriétaires et gardiens du coin.",
 sitemapPriority: "0.8",
 changeFreq: "weekly",
 dynamicTitle: true, // les pages géo ont un titre SEO précis, non strict
 dynamicDescription: true,
 // Instance représentative : Lyon (silo géo phare)
 sampleParams: { city: "lyon" },
 },
];
