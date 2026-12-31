/**
 * Lot SEO-OM (31/12/2026) : ce que les gens cherchent vraiment outre-mer, et avec quels mots.
 * Relevé Search Console (6 mois) et suggestions Google par territoire : « gardiennage maison » partout,
 * « home sitting » aux Antilles, « garde kaz » à La Réunion, « vétérinaire de garde » dans les cinq.
 * Une recherche par page (Jérémie, 31/12/2026) : « garde kaz » et « garde kaz 974 » appartiennent à l'article
 * garde-kaz-house-sitting-la-reunion, la page département vise le gardiennage et la garde d'animaux. L'article calédonien
 * est fusionné dans sa page département (301), d'où `prices`.
 * Tahiti appartient à la page ville, le territoire entier à la page département : une intention par adresse.
 * Prime sur les titres en base (seo_department_pages) pour ces cinq pages. Les numéros sont à relire chaque semestre.
 */
export interface VetRow { place: string; name: string; phone: string; /** Format international, pour l'appel. */ tel: string; note: string }
export interface PriceRow { solution: string; price: string; month: string; note: string }
export interface DepartmentPrices {
  title: string;
  intro: string;
  rows: PriceRow[];
  note: string;
  sources: { label: string; url: string }[];
}
export interface DepartmentLocal {
  /** Titre dans Google, 60 caractères au plus. */
  title: string;
  /** H1, quand il dit plus que le titre. */
  h1?: string;
  metaDescription: string;
  /** Ouverture de la page, à la place du texte en base. */
  lead: string;
  /** « Gardiennage de maison à Papeete » : le mot de la liste des villes. */
  cityTerm: string;
  /** Prix relevés sur place, dans la monnaie locale. */
  prices?: DepartmentPrices;
  vets: VetRow[];
  vetsNote: string;
  faq: { q: string; a: string }[];
  sources: { label: string; url: string }[];
}

const FR = (n: string) => `+262${n.replace(/\s/g, "").slice(1)}`;
const GP = (n: string) => `+590${n.replace(/\s/g, "").slice(1)}`;
const MQ = (n: string) => `+596${n.replace(/\s/g, "").slice(1)}`;
const PF = (n: string) => `+689${n.replace(/\s/g, "")}`;
const NC = (n: string) => `+687${n.replace(/\s/g, "")}`;

const CONCIERGE = "Une conciergerie passe à la maison, relève le courrier et facture ses visites. Sur Guardiens, le gardien loge chez vous : la maison est habitée jour et nuit, et vos animaux restent avec quelqu'un. L'échange se fait sans argent, un logement contre une présence.";

export const DEPARTMENT_LOCAL: Record<string, DepartmentLocal> = {
  "polynesie-francaise": {
    title: "Gardiennage de maison et de fare en Polynésie française",
    h1: "Gardiennage de maison en Polynésie française : faire garder son fare et ses animaux",
    metaDescription: "Faire garder son fare et ses animaux à Tahiti, à Moorea et dans les îles : des gardiens inscrits, les vétérinaires de garde, le retour d'un chien au fenua.",
    lead: "Au fenua, partir veut souvent dire partir plusieurs semaines. Avec Guardiens, une personne loge dans votre fare, à Tahiti, à Moorea ou dans les îles, et s'occupe de vos animaux et du jardin.",
    cityTerm: "Gardiennage de maison",
    vets: [
      { place: "Papeete et Mahina", name: "Clinique de Fariipiti", phone: "40 50 65 65", tel: PF("40 50 65 65"), note: "Hors des heures d'ouverture, le répondeur donne la garde." },
      { place: "Faa'a", name: "Clinique de Faa'a", phone: "89 36 51 58", tel: PF("89 36 51 58"), note: "Garde du soir et du week-end : laissez un message, un vétérinaire rappelle. En journée, 40 58 45 45." },
      { place: "Punaauia", name: "Clinique Maeva", phone: "40 42 41 12", tel: PF("40 42 41 12"), note: "La clinique Miri, au centre du Lotus, répond au 40 53 10 20." },
      { place: "Paea", name: "Clinique de Paea", phone: "40 58 47 58", tel: PF("40 58 47 58"), note: "La plus proche pour Papara, avec celle de Punaauia." },
      { place: "Presqu'île", name: "Clinique de Taravao", phone: "40 57 00 20", tel: PF("40 57 00 20"), note: "Au marché de Taravao." },
      { place: "Moorea", name: "Cabinet du Dr Antalovsky", phone: "40 56 55 00", tel: PF("40 56 55 00"), note: "À Temae. Prévoyez aussi le numéro d'une clinique de Tahiti." },
      { place: "Raiatea", name: "Cabinet d'Uturoa", phone: "40 66 41 42", tel: PF("40 66 41 42"), note: "Second cabinet à Uturoa : 40 66 28 99." },
      { place: "Bora Bora", name: "Clinique de Vaitape", phone: "40 67 51 37", tel: PF("40 67 51 37"), note: "Pour les îles sans vétérinaire, demandez avant le départ si un conseil par téléphone est possible." },
      { place: "Nuku Hiva", name: "Cabinet de Taiohae", phone: "40 92 06 87", tel: PF("40 92 06 87"), note: "Le seul des Marquises sur la liste officielle." },
    ],
    vetsNote: "La liste officielle des vétérinaires date d'octobre 2022. Appelez le vôtre avant de partir, et laissez deux numéros au gardien.",
    faq: [
      { q: "Quelle différence avec une conciergerie à Tahiti ?", a: CONCIERGE },
      { q: "Puis-je emmener mon chien en France et le ramener au fenua ?", a: "Le retour se prépare très tôt. Pour un chien qui arrive de France, le service de la biosécurité conseille de déposer la demande de permis environ sept mois avant, avec un titrage de la rage et un voyage en fret. Pour une absence de quelques semaines, le faire garder à la maison est bien plus simple." },
      { q: "Peut-on faire garder une maison à Moorea ou dans les îles ?", a: "Oui. Moorea compte 1 480 résidences secondaires, presque deux fois plus qu'en 2017. Précisez dans l'annonce le bateau ou l'avion, et qui paie la traversée." },
    ],
    sources: [
      { label: "Vétérinaires habilités, Polynésie française", url: "https://www.service-public.pf/biosecurite/wp-content/uploads/sites/43/2024/05/2022-10-03-maj-Annexe-I.pdf" },
      { label: "Horaires des cabinets, Polynésie pratique", url: "https://polynesiepratique.com/fr/component/content/article?id=182%3Aliste-des-cabinets-et-cliniques-veterinaires" },
      { label: "Urgences de la clinique de Faa'a", url: "https://www.veterinaireauae.com/urgences" },
      { label: "Importation de chiens, biosécurité de Polynésie française", url: "https://www.service-public.pf/biosecurite/accueil/particuliers/importation-de-chiens/" },
      { label: "Recensement 2022, ISPF", url: "https://www.ispf.pf/content/uploads/1396_Resultats_RP_2022_a874a14e47.pdf" },
    ],
  },
  "nouvelle-caledonie": {
    title: "Gardiennage de maison et d'animaux en Nouvelle-Calédonie",
    metaDescription: "Faire garder sa maison et ses animaux à Nouméa, en brousse ou dans les îles : des gardiens inscrits, le vétérinaire de garde, la quarantaine au retour.",
    lead: "Sur le Caillou, un voyage en métropole vide la maison pour des semaines. Avec Guardiens, une personne loge chez vous, de Nouméa à la brousse, et veille sur vos animaux, le jardin et la piscine.",
    cityTerm: "Gardiennage de maison",
    prices: {
      title: "Combien coûte une garde en Nouvelle-Calédonie ?",
      intro: "Trois professionnels du Grand Nouméa publient leurs tarifs. Voici ce qu'ils donnent pour un mois d'absence.",
      rows: [
        { solution: "Un gardien loge chez vous", price: "Sans échange d'argent", month: "0 F CFP", note: "Avec Guardiens. La maison est habitée et les animaux restent chez eux. La nourriture et le vétérinaire restent à votre charge." },
        { solution: "Une visite par jour à domicile", price: "2 500 F CFP la visite", month: "75 000 F CFP", note: "Pour un animal, dans le Grand Nouméa. 3 000 F CFP à partir de deux animaux." },
        { solution: "La pension pour un chien", price: "2 100 à 2 600 F CFP par jour", month: "63 000 à 78 000 F CFP", note: "Le prix change selon la pension et la nourriture, comprise ou apportée." },
        { solution: "La pension pour un chat", price: "1 200 à 1 400 F CFP par jour", month: "36 000 à 42 000 F CFP", note: "1 200 F CFP quand vous apportez la nourriture." },
      ],
      note: "Calcul sur 30 jours pour un seul animal, au tarif de longue durée. Demandez un devis pour vos dates.",
      sources: [
        { label: "Toutou et Grosminet, Dumbéa", url: "https://toutouetgrosminet.nc/tarif-pension-petit-chien-et-chat-a-partir-de-1200-cfp-par-jour/" },
        { label: "Gîte animalier du Caillou, Païta", url: "https://giteanimalierducaillou.nc/tarifs/" },
        { label: "Dog's House Family, Dumbéa", url: "https://beacons.ai/dogshousefamilync/nosservices" },
      ],
    },
    vets: [
      { place: "Nouméa et Grand Nouméa", name: "Clinique de l'Hippocampe", phone: "41 83 83", tel: NC("41 83 83"), note: "Le numéro à appeler la nuit et le dimanche." },
      { place: "Mont-Dore", name: "Clinique de Yahoué", phone: "79 65 70", tel: NC("79 65 70"), note: "Jour et nuit, tous les jours. Laissez un message, la clinique rappelle." },
      { place: "La Foa et Boulouparis", name: "Clinique de La Foa", phone: "44 32 22", tel: NC("44 32 22"), note: "Demandez avant le départ comment elle s'organise la nuit." },
      { place: "Bourail", name: "Clinique Les Cagous", phone: "44 17 44", tel: NC("44 17 44"), note: "Prévoyez aussi le numéro de Nouméa." },
      { place: "Koné et le Nord", name: "Nord Ouest Vétérinaires", phone: "47 17 37", tel: NC("47 17 37"), note: "Le seul cabinet que nous ayons trouvé en province Nord." },
    ],
    vetsNote: "Nous n'avons trouvé aucun cabinet sur la côte Est ni dans les îles Loyauté. Là-bas, convenez avec votre vétérinaire d'un conseil par téléphone avant de partir.",
    faq: [
      { q: "Quelle différence avec une conciergerie à Nouméa ?", a: CONCIERGE },
      { q: "Que préciser dans mon annonce ?", a: "La commune ou la tribu, l'accès, et si une voiture est nécessaire pour les courses et le vétérinaire. Si vous prêtez la vôtre, demandez d'abord à votre assureur. Pour une maison sur une île, dites comment on y arrive et quelle marge prévoir." },
      { q: "Puis-je emmener mon chien en métropole et le ramener ?", a: "Un chien qui arrive de France passe dix jours à la quarantaine de Païta, sans visite, après un permis, un titrage de la rage et des prises de sang. Le titrage se fait plus de trois mois avant le vol. Pour des vacances, le faire garder à la maison lui évite tout cela." },
      { q: "Que fait le gardien en alerte cyclonique ?", a: "En alerte 1, le cyclone est attendu dans moins de 18 heures : il rentre, met les animaux à l'abri et ferme la maison. En alerte 2, moins de 6 heures, plus personne ne circule. Montrez-lui les volets, les lampes et la réserve d'eau à son arrivée." },
    ],
    sources: [
      { label: "Clinique de l'Hippocampe, annuaire calédonien", url: "https://plan.nc/animaux/veterinaire/clinique-veterinaire-de-l-hippocampe" },
      { label: "Garde de nuit et du dimanche, Vétodom", url: "https://vetodom.nc/" },
      { label: "Urgences de la clinique de Yahoué", url: "https://veterinaire-grand-noumea.nc/urgence-veterinaire-grand-noumea/" },
      { label: "Vétérinaires, annuaire canin", url: "https://www.annuaire-canin-nc.com/les-veterinaires" },
      { label: "Certificat d'importation des chiens de France, gouvernement de la Nouvelle-Calédonie", url: "https://davar.gouv.nc/sites/default/files/atoms/files/chiens_icn.fr_.01_23.pdf" },
      { label: "Règles d'entrée et quarantaine", url: "https://www.anivetvoyage.com/formalites-pays/n/71-caledonie.html" },
      { label: "Consignes cycloniques, Ville de Nouméa", url: "https://www.noumea.nc/sites/default/files/publications-2022/08/flyer-a5-cyclone-2025.pdf" },
    ],
  },
  "la-reunion": {
    title: "Gardiennage de maison et d'animaux à La Réunion (974)",
    h1: "Gardiennage de maison et d'animaux à La Réunion",
    metaDescription: "Faire garder sa maison et ses animaux à La Réunion, des hauts à la côte : des gardiens inscrits dans toute l'île, le vétérinaire de garde par secteur.",
    lead: "À La Réunion, deux foyers sur trois vivent dans une maison (Insee, 2023). Avec Guardiens, une personne loge chez vous pendant votre absence, dans les hauts ou sur la côte, et s'occupe du chien et du jardin.",
    cityTerm: "Garde kaz",
    vets: [
      { place: "Nord", name: "Clinique de la Montagne", phone: "02 62 23 95 68", tel: FR("02 62 23 95 68"), note: "Ses urgences sont confiées à Urgences Vet'Nord 974, qui publie le vétérinaire de garde." },
      { place: "Ouest", name: "Clinique du Front de Mer, Saint-Paul", phone: "02 62 45 57 14", tel: FR("02 62 45 57 14"), note: "Ouverte jour et nuit, tous les jours." },
      { place: "Sud", name: "Clinique du Bon Port, Saint-Pierre", phone: "02 62 32 56 67", tel: FR("02 62 32 56 67"), note: "Six cliniques partagent la garde, tous les jours dès la fermeture. Le répondeur donne le vétérinaire." },
      { place: "Saint-Louis", name: "So Veto", phone: "02 62 26 02 05", tel: FR("02 62 26 02 05"), note: "Jour et nuit, sur appel, pour les clients du réseau et des cabinets partenaires." },
      { place: "Est", name: "Réseau Zotveto, Saint-André", phone: "02 62 41 40 40", tel: FR("02 62 41 40 40"), note: "Un vétérinaire joignable le soir et le week-end." },
    ],
    vetsNote: "Appelez toujours avant de prendre la route : la clinique de garde change selon le jour.",
    faq: [
      { q: "Garde kaz, gardiennage, home sitting : est-ce la même chose ?", a: "Sur l'île, on dit garde kaz. Sur Guardiens, c'est quelqu'un qui dort chez vous et s'occupe des animaux, sans argent entre vous. Une conciergerie, elle, passe à la maison et facture ses visites." },
      { q: "Quelles plages acceptent les chiens à La Réunion ?", a: "Dans l'Ouest, entre la ravine Trois-Bassins et le cap La Houssaye, le chien en laisse est admis de 18 h à 8 h. À Saint-Pierre, les zones de baignade surveillée et les plages attenantes lui sont fermées, même en laisse. Ailleurs, lisez le panneau." },
      { q: "Que fait le gardien en alerte cyclonique ?", a: "Il rentre les animaux dès l'alerte orange, qui annonce un danger dans les 24 heures. En alerte rouge, déclarée environ trois heures avant, il reste enfermé. Montrez-lui les volets, les lampes et la réserve d'eau à son arrivée." },
    ],
    sources: [
      { label: "Clinique de la Montagne", url: "https://clinique-veterinaire-lamontagne.fr/veterinaire/saint-denis" },
      { label: "Clinique du Front de Mer", url: "https://sevetys.fr/cliniques-veterinaires/clinique-veterinaire-du-front-de-mer-saint-paul-ru1/" },
      { label: "Clinique du Bon Port", url: "https://cliniquedubonport.fr/" },
      { label: "Urgences So Veto", url: "https://www.soveto.re/service-urgence.php" },
      { label: "Réseau Zotveto", url: "https://zotveto.re/services/" },
      { label: "Logements à La Réunion en 2023, Insee", url: "https://www.insee.fr/fr/statistiques/9001801?geo=DEP-974" },
      { label: "Phases d'alerte, Ville de Saint-Benoît", url: "https://www.saint-benoit.re/uploads/pages/cadre-de-vie/risque-majeurs/DICRIM%202023%20WEB.pdf" },
    ],
  },
  "guadeloupe": {
    title: "Gardiennage de maison et home sitting en Guadeloupe",
    metaDescription: "Faire garder sa maison et ses animaux en Guadeloupe, de Grande-Terre à Marie-Galante : des gardiens inscrits, le vétérinaire de garde, les plages et les chiens.",
    lead: "En Guadeloupe, trois foyers sur quatre vivent dans une maison (Insee, 2023). Pendant votre absence, un home sitter loge chez vous : le jardin est arrosé, la maison aérée, et vos animaux restent chez eux.",
    cityTerm: "Home sitting",
    vets: [
      { place: "Grande-Terre", name: "Clinique des Alizés, Les Abymes", phone: "05 90 82 80 30", tel: GP("05 90 82 80 30"), note: "Les urgences de nuit et de week-end sont reçues sur ce site, route du Vieux-Bourg. Appelez avant de venir." },
      { place: "Basse-Terre", name: "Clinique Les Orchidées, Baie-Mahault", phone: "05 90 26 99 99", tel: GP("05 90 26 99 99"), note: "Nuits, dimanches et jours fériés : le répondeur donne le vétérinaire de garde." },
    ],
    vetsNote: "Nous n'avons trouvé aucune garde publiée pour Marie-Galante, Les Saintes et La Désirade. Voyez avec votre vétérinaire avant de partir, et notez les horaires du bateau.",
    faq: [
      { q: "Quelle différence avec une conciergerie en Guadeloupe ?", a: CONCIERGE },
      { q: "Quelles plages acceptent les chiens en Guadeloupe ?", a: "Aucune à Sainte-Anne, où un arrêté de 2021 les interdit partout. La pointe des Châteaux, à Saint-François, leur est fermée aussi, même en laisse. Pour les autres communes, nous n'avons pas trouvé de règle publiée : lisez le panneau." },
      { q: "Peut-on faire garder une maison de famille toute l'année ?", a: "Oui, en publiant une annonce par période. Du Gosier à Saint-François, près d'un logement sur quatre est une résidence secondaire (Insee, 2020). Un gardien ouvre, aère et prévient si l'eau ou le courant manque." },
    ],
    sources: [
      { label: "Clinique des Alizés, site des Abymes", url: "https://cliniquevetalizes-guadeloupe.fr/nos-cliniques/les-abymes" },
      { label: "Clinique Les Orchidées", url: "https://www.cliniqueveterinairelesorchidees.fr/nos-services.php" },
      { label: "Logements en Guadeloupe en 2023, Insee", url: "https://www.insee.fr/fr/statistiques/9001801?geo=DEP-971" },
      { label: "Résidences secondaires en Guadeloupe, Insee", url: "https://www.insee.fr/fr/statistiques/7749867" },
      { label: "Chiens interdits sur les plages de Sainte-Anne, RCI", url: "https://rci.fm/guadeloupe/infos/Informations-pratiques/Sainte-Anne-des-parasites-detectes-sur-le-sable-des-plages-la-Ville" },
    ],
  },
  "martinique": {
    title: "Gardiennage de maison et home sitting en Martinique",
    metaDescription: "Faire garder sa maison et ses animaux en Martinique, de Fort-de-France au Marin : des gardiens inscrits, le vétérinaire de garde, le chien et la plage.",
    lead: "Un appartement à Fort-de-France, une villa au Marin, une maison de famille au Morne-Rouge : en Martinique, un home sitter loge chez vous pendant votre absence, avec vos animaux et vos plantes.",
    cityTerm: "Home sitting",
    vets: [
      { place: "Toute l'île", name: "Clinique Hoareau, Le Lamentin", phone: "05 96 61 12 79", tel: MQ("05 96 61 12 79"), note: "Du lundi au samedi de 7 h 30 à 19 h, le dimanche de 9 h à midi pour les urgences. Ensuite, le répondeur donne le cabinet de garde." },
      { place: "Le Lamentin", name: "Clinique Place d'Armes", phone: "05 96 51 80 90", tel: MQ("05 96 51 80 90"), note: "Urgences aux heures d'ouverture. En dehors, la clinique vous oriente." },
    ],
    vetsNote: "Plusieurs cabinets de l'île se partagent la garde. Notez le temps de route depuis chez vous : du Nord ou du Sud, il compte.",
    faq: [
      { q: "Quelle différence avec une conciergerie en Martinique ?", a: CONCIERGE },
      { q: "Quelles plages acceptent les chiens en Martinique ?", a: "Chaque commune décide, et nous n'avons trouvé aucun arrêté publié qui en autorise une. La réserve de la Caravelle, à La Trinité, leur est fermée. Lisez le panneau, et gardez la laisse le soir entre mars et octobre, quand les tortues pondent." },
      { q: "Peut-on faire garder une résidence secondaire en Martinique ?", a: "Oui. Au Marin, à Sainte-Anne, à Sainte-Luce, à Rivière-Pilote et au Robert, 15 % des logements étaient des résidences secondaires ou occasionnelles en 2019 (Insee). Une maison fermée s'abîme vite avec l'humidité : une présence la garde ouverte." },
    ],
    sources: [
      { label: "Urgences de la clinique Hoareau", url: "https://www.cliniqueveterinairehcvet.com/urgences-veterinaires.php" },
      { label: "Clinique Place d'Armes", url: "https://veterinaire-placedarmes.fr/lequipe/" },
      { label: "Logements en Martinique de 2010 à 2019, Insee", url: "https://www.insee.fr/fr/statistiques/8387103" },
    ],
  },
};
