/**
 * Guides locaux refondus, liste fermée : lyon, annecy, rennes, clermont-ferrand
 * (lots SEO du 01/10/2026), puis nice, toulon, rouen, saint-etienne, villeurbanne,
 * pau, quimper, valence, colmar, thonon-les-bains (lot GFMT1, 07/12/2026, groupe
 * test ; témoins inchangés : aix-les-bains, roanne, echirolles, carpentras,
 * romans-sur-isere, saint-chamond, bourg-en-bresse, annemasse, frejus, begles),
 * puis paris, nantes, chambery (lot GFMT2, 12/12/2026, groupe à part),
 * puis marseille et huit grandes villes créées (lot GVIL1, 30/12/2026).
 *
 * Les lignes de city_guides et city_guide_places restent intactes en base.
 * Ce fichier ne fait que deux choses pour ces guides :
 * - remplacer les textes d'en-tête et la règle de laisse par une version
 *   sourcée (sources officielles citées) ;
 * - restreindre les lieux affichés à une sélection dédupliquée, avec des
 *   conseils corrigés. Un lieu absent de `places` n'est pas affiché : il n'est
 *   plus présenté comme une recommandation sans preuve.
 * Les autres guides gardent le rendu et les données historiques.
 */

export interface GuideSource {
  label: string;
  url: string;
}

export interface GuidePlaceOverride {
  tips?: string;
  description?: string;
  /** true seulement si une source dit que les chiens sont admis ; sinon inconnu, aucun badge. */
  dogs_welcome?: boolean;
  leash_required?: boolean | null;
}

export interface GuideOverride {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  idealFor: string;
  leashRule: string;
  leashRuleSource: string;
  sources: GuideSource[];
  /** Points concrets, lus tels quels, visibles en HTML. */
  keyPoints: string[];
  /** Lieux retenus par identifiant, avec corrections éventuelles. */
  places: Record<string, GuidePlaceOverride>;
}

const COMMERCIAL_TIP = "Établissement référencé dans OpenStreetMap. Appelez avant de vous déplacer : horaires et accueil non garantis.";

/** Commerces et cliniques : rien n'est affirmé au-delà du nom et de l'adresse. */
export const COMMERCIAL_CATEGORIES = new Set(["vet", "pet_shop", "dog_friendly_cafe", "dog_friendly_restaurant"]);
export const COMMERCIAL_DESCRIPTION: Record<string, string> = {
  vet: "Cabinet vétérinaire référencé dans OpenStreetMap, adresse indicative.",
  pet_shop: "Animalerie référencée dans OpenStreetMap, adresse indicative.",
  dog_friendly_cafe: "Établissement référencé dans OpenStreetMap, accueil des chiens non vérifié.",
  dog_friendly_restaurant: "Établissement référencé dans OpenStreetMap, accueil des chiens non vérifié.",
};
const C = { tips: COMMERCIAL_TIP };

export const GUIDE_OVERRIDES: Record<string, GuideOverride> = {
  lyon: {
    metaTitle: "Que faire à Lyon avec son chien : parcs, aires canines, règles",
    metaDescription: "Tête d'Or, Gerland et Blandan en laisse, les autres parcs selon leur panneau, espaces canins et TCL : les règles pour sortir avec un chien à Lyon.",
    h1: "Que faire à Lyon avec son chien : parcs, aires canines et règles",
    intro: "À Lyon, le parc de la Tête d'Or, le parc de Gerland et le parc Blandan accueillent votre chien en laisse, 1 mètre au plus à la Tête d'Or. Ailleurs, lisez le panneau d'entrée : la Ville écrit que la plupart de ses parcs et jardins sont en principe fermés aux chiens. Pour courir, des espaces canins l'attendent, dont celui du Clos Layat, 800 m² dans le 8e.",
    idealFor: "Utile pour un gardien qui découvre Lyon ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui en ville, y compris sur les berges du Rhône et dans les parcs qui accueillent les chiens. Le chien court sans laisse dans les espaces canins.",
    leashRuleSource: "Ville de Lyon et ONLYLYON Tourisme",
    sources: [
      { label: "Règlement du parc de Gerland, article 10, Ville de Lyon (lu le 30 décembre 2026)", url: "https://www.lyon.fr/sites/lyonfr/files/content/documents/2021-07/r%C3%A8glement_parc_gerland.pdf" },
      { label: "La place du chien en ville, enquête de la Ville de Lyon (lu le 30 décembre 2026)", url: "https://oye.participer.lyon.fr/processes/chiensenville" },
      { label: "Les aires d'ébats canins du 8e, Ville de Lyon (lu le 30 décembre 2026)", url: "https://mairie8.lyon.fr/vie-pratique/nature-en-ville/les-aires-debats-canins" },
      { label: "Règlement des transports, réseau TCL (novembre 2025)", url: "https://www.tcl.fr/sites/default/files/2025-11/REGLEMENT_TCL_v251107.pdf" },
      { label: "Lyon avec un chien, ONLYLYON Tourisme", url: "https://www.visiterlyon.com/lyon-pratique/bons-plans/lyon-avec-un-chien" },
      { label: "Les berges du Rhône, ONLYLYON Tourisme", url: "https://www.visiterlyon.com/sortir/parcs-jardins-et-lieux-de-balade/les-berges-du-rhone" },
      { label: "Le parc de la Tête d'Or, Ville de Lyon", url: "https://www.lyon.fr/sortir-et-decouvrir/profiter-de-la-nature-en-ville/le-parc-de-la-tete-dor" },
    ],
    keyPoints: [
      "Parcs ouverts en laisse : Tête d'Or (1 mètre au plus), Gerland et Blandan. Pour les autres, le panneau d'entrée donne la règle.",
      "Espaces canins : Tête d'Or près du vélodrome, Blandan, Gerland, Clos Layat (8e, 800 m²), stade Dargent (8e, 559 m²).",
      "Autour de Lyon : le parc de la Feyssine (Villeurbanne) et le Grand Parc de Miribel-Jonage accueillent les chiens tenus en laisse.",
      "Réseau TCL : moins de 6 kg dans un panier, un sac ou une cage fermés. Au-delà, attestation, laisse et muselière.",
    ],
    places: {
      "0a3581bd-8dc1-4f4b-b101-efec619346e4": {
        description: "Grand parc municipal. Une aire canine se trouve près du vélodrome ; ailleurs, chien en laisse et zones interdites signalées sur place.",
        tips: "Repérez l'aire canine avant la première sortie avec le chien.",
        dogs_welcome: true,
        leash_required: true,
      },
      "d1985e2e-3fc2-4eb0-b6f6-a77a7911c01b": {
        description: "Promenade aménagée qui relie le parc de la Tête d'Or au parc de Gerland, réservée aux modes doux. Chien en laisse, espaces canins de liberté sur les quais hauts.",
        tips: "Très fréquentée par les vélos et les trottinettes : laisse courte aux heures d'affluence.",
        dogs_welcome: true,
        leash_required: true,
      },
      "a0f5b3d5-1659-4d6c-b0c9-34718cb76d6b": { tips: COMMERCIAL_TIP },
      "c260a477-62b9-4cfb-8aff-676dfca72159": { tips: COMMERCIAL_TIP },
      "de087479-3081-4b74-96a7-92c65eaf8494": { tips: COMMERCIAL_TIP },
      "4436695e-202d-49a9-8233-86dc00dbab04": { tips: COMMERCIAL_TIP },
      "dfb21090-06df-42ea-b610-0363a6533752": { tips: COMMERCIAL_TIP },
      "5eb9907a-2282-491b-a68d-8d06d50e6570": { tips: COMMERCIAL_TIP },
    },
  },
  annecy: {
    metaTitle: "Où promener son chien à Annecy : lac, parcs, règles",
    metaDescription: "Laisse, plages du lac interdites aux chiens, sites sans laisse hors période du 15 avril au 30 juin, parcs fermés aux animaux : les règles à Annecy, sourcées.",
    h1: "Où promener son chien à Annecy : lac, parcs et règles locales",
    intro: "À Annecy, l'Office de tourisme demande de tenir les chiens en laisse en ville comme en balade, et les plages autour du lac n'acceptent pas les chiens. Un arrêté municipal autorise la promenade sans laisse sur quatre sites précis, sauf du 15 avril au 30 juin. Certains parcs, comme le parc du Haras, sont interdits aux animaux.",
    idealFor: "Utile pour un gardien qui découvre Annecy ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui en règle générale. Quatre sites listés par l'arrêté municipal CN-2025-281 admettent les chiens sans laisse, à portée de voix, sauf du 15 avril au 30 juin où la laisse est obligatoire en tout lieu.",
    leashRuleSource: "Ville d'Annecy, arrêté CN-2025-281",
    sources: [
      { label: "Que faire au lac d'Annecy avec un chien, Lac Annecy Tourisme", url: "https://www.lac-annecy.com/idees-de-sejour/que-faire-au-lac-d-annecy-avec-un-chien/" },
      { label: "Arrêté CN-2025-281 sur les espaces naturels, Ville d'Annecy", url: "https://www.annecy.fr/fileadmin/mediatheque_annecy/Actes_administratifs/Arretes-municipaux/2025/2025_juillet/CN_2025_281.pdf" },
      { label: "Règlement du parc du Haras CN-2026-564, Ville d'Annecy", url: "https://www.annecy.fr/api/fileadmin/mediatheque_annecy/Ma_ville/Grands_projets/CN_2026_564.pdf" },
    ],
    keyPoints: [
      "Sites sans laisse (hors 15 avril au 30 juin) : une portion du parcours gymnique des Glaisins, la prairie à côté du parking de Sainte-Catherine, une portion de la promenade du Thiou, une portion de la prairie Fier Erbe.",
      "Sur ces sites, le chien reste à moins de 100 mètres, à portée de regard et de voix, et revient à l'appel.",
      "Plages du lac : chiens non admis.",
      "Parc du Haras : animaux interdits, même en laisse, sauf chiens guides.",
      "Ramassage des déjections obligatoire dans les espaces naturels.",
    ],
    places: {
      "7a25ad21-3133-4847-a5ec-bd144836ed32": {
        description: "Balade citadine le long du Thiou. Une portion figure parmi les sites où les chiens peuvent être promenés sans laisse.",
        tips: "Sans laisse seulement sur la portion signalée et hors période du 15 avril au 30 juin.",
        dogs_welcome: true,
        leash_required: null,
      },
      "c20e304a-f01b-4b0e-93bc-0db9bfde975a": {
        description: "Massif cité par l'Office de tourisme comme idée de balade avec un chien. Les règles de laisse dépendent des communes et des espaces traversés : aucune autorisation générale sans laisse.",
        tips: "Suivez l'affichage sur place et gardez le chien près de vous, loin des troupeaux et de la faune.",
        leash_required: null,
      },
      "8b27289a-b792-43f5-a49e-c152985b9c1d": { tips: COMMERCIAL_TIP },
      "7594bb90-bc3d-418e-903b-d268f27caae9": { tips: COMMERCIAL_TIP },
      "623425b5-9848-4739-83fb-d61d59c52244": { tips: COMMERCIAL_TIP },
      "8ad7e157-1cc2-432a-bdce-9a61b074a221": { tips: COMMERCIAL_TIP },
      "d56e8e12-dd77-4b94-aa8f-54f205259b61": { tips: COMMERCIAL_TIP },
      "9ca58d24-0748-450d-a1f0-7def16121898": { tips: COMMERCIAL_TIP },
    },
  },

  rennes: {
    metaTitle: "Où promener son chien à Rennes : parcs, espaces canins",
    metaDescription: "Laisse dans les parcs, trois types d'espaces canins, espace partagé des Prairies Saint-Martin : les règles pour sortir avec un chien à Rennes, sourcées.",
    h1: "Où promener son chien à Rennes : parcs, espaces canins et règles",
    intro: "À Rennes, les chiens sont admis dans tous les parcs et jardins de la Ville, tenus en laisse. Ils peuvent être lâchés dans les espaces canins, dont la carte est publiée par Rennes Métropole. Les lieux ci-dessous sont des repères, pas une liste complète : l'affichage à l'entrée fait foi.",
    idealFor: "Utile pour un gardien qui découvre Rennes ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans les parcs et jardins, sauf dans les espaces canins où la laisse n'est pas obligatoire.",
    leashRuleSource: "Ville et Rennes Métropole",
    sources: [
      { label: "Animaux en ville : tout ce qu'il faut savoir, Rennes Métropole", url: "https://environnement-sante.metropole.rennes.fr/animaux-en-ville-tout-ce-qu-il-faut-savoir/" },
    ],
    keyPoints: [
      "Espaces canins : petits espaces surtout pour les besoins et les petits chiens, laisse non obligatoire.",
      "Espaces canins libres : grands espaces clos pour que le chien se dépense, laisse non obligatoire.",
      "Espace canin partagé : un seul pour l'instant, aux Prairies Saint-Martin, clôturé et ouvert aux autres usagers.",
      "Déjections ramassées partout ; la personne qui promène le chien en reste responsable.",
    ],
    places: {
      "6d89b356-78cc-4144-adbc-ac708665b4e0": { description: "Grand parc de la Ville au nord-est. Chiens admis en laisse, comme dans tous les parcs rennais, sauf dans les espaces canins signalés.", tips: "Repérez sur la carte de Rennes Métropole l'espace canin le plus proche.", dogs_welcome: true, leash_required: true },
      "691b44a3-694f-4a2a-b10b-f6385cf4f5dc": { description: "Parc de la Ville. Chiens admis en laisse, comme dans tous les parcs rennais.", tips: "L'affichage à l'entrée fait foi.", dogs_welcome: true, leash_required: true },
      "374e7050-f0f5-4771-a557-8c3d84e1d2ab": { description: "Parc de la Ville au sud-ouest. Chiens admis en laisse, comme dans tous les parcs rennais.", tips: "L'affichage à l'entrée fait foi.", dogs_welcome: true, leash_required: true },
      "e46c8dbd-bf30-4dd0-825f-6cfd3546f832": { description: "Parc de la Ville. Chiens admis en laisse, comme dans tous les parcs rennais.", tips: "L'affichage à l'entrée fait foi.", dogs_welcome: true, leash_required: true },
      "6440a244-a5be-4c05-9971-d35c40e79de6": { description: "Seul espace canin partagé de Rennes à ce jour : clôturé, mais ouvert aux autres usagers. Ailleurs dans le parc, laisse obligatoire.", tips: "Gardez le rappel sous contrôle : l'espace est partagé.", dogs_welcome: true, leash_required: null },
      "1edbd60b-b853-4d59-b6c9-49715a46d6c3": C, "80e8bbb1-f5cf-4abd-bcb3-fd5107a66a41": C, "5ed380cb-5938-450d-b4cc-d8a5e564d9c0": C, "b0fcbf8b-9aa2-4d4c-8f0e-8f7d657149a6": C,
      "eb46d472-8172-4a93-ae34-ffe4786caaa4": C, "1a84ee16-c73f-4fb8-a327-6360a42d8ed7": C, "2442f93d-eec8-4ce4-9ba7-da6a38858d5c": C,
    },
  },
  "clermont-ferrand": {
    metaTitle: "Où promener son chien à Clermont-Ferrand : volcans, laisse",
    metaDescription: "Chaîne des Puys en laisse, secteurs interdits, tour du lac d'Aydat, parcs en ville à vérifier sur place : les repères pour sortir avec un chien autour de Clermont.",
    h1: "Où promener son chien à Clermont-Ferrand : volcans, lacs et règles",
    intro: "Nous n'avons pas trouvé de règle officielle récente, parc par parc, pour les jardins de Clermont-Ferrand : en ville, l'affichage à l'entrée fait foi et nous ne présentons aucun parc comme ouvert aux chiens. Autour de la ville, l'Office de tourisme donne des règles claires pour la Chaîne des Puys et le lac d'Aydat.",
    idealFor: "Utile pour un gardien qui découvre Clermont-Ferrand ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui sur tout le périmètre Chaîne des Puys et faille de Limagne, avec des secteurs interdits même en laisse. En ville, suivez l'affichage de chaque parc.",
    leashRuleSource: "Clermont Auvergne Tourisme",
    sources: [
      { label: "Volcans d'Auvergne, Clermont Auvergne Tourisme", url: "https://www.clermontauvergnetourisme.com/volcan-auvergne/" },
      { label: "Lac d'Aydat, Clermont Auvergne Tourisme", url: "https://www.clermontauvergnetourisme.com/lac-aydat/" },
    ],
    keyPoints: [
      "Chaîne des Puys et faille de Limagne : chien tenu en laisse sur l'ensemble du périmètre.",
      "Certains secteurs, comme le puy de Combegrasse, sont interdits aux chiens même en laisse.",
      "Lac d'Aydat : animaux interdits sur la plage et ses abords, tour du lac possible avec un chien en laisse.",
      "Parcs de Clermont-Ferrand : règles à lire à l'entrée de chaque parc.",
    ],
    places: {
      "29f7ed5a-ab47-4651-af58-b188b6e37db5": { description: "Hors de la ville. Sur le périmètre Chaîne des Puys et faille de Limagne, le chien est tenu en laisse ; certains secteurs, comme le puy de Combegrasse, lui sont interdits.", tips: "Vérifiez l'affichage au départ de chaque sentier.", dogs_welcome: true, leash_required: true },
      "0b143663-61fd-43b2-8524-c68f3376851d": C, "e04b3a80-c3de-4771-a67d-c51b6f5dcc2d": C, "05cb6b30-af60-4778-b51c-e7c1c88f904a": C, "f36c1d2f-ee58-41e9-9c81-42cca3794b7a": C,
      "4c5fc130-fbc9-4211-97b2-ce514242a5f5": C, "c4a82b3e-4336-4f98-8b51-9dc9cd185a66": C, "e3867a03-aabb-4010-9e26-f44fddb29e11": C,
    },
  },

  // Lot GFMT1 (07/12/2026) : groupe test de dix grandes villes, règles officielles sourcées.
  nice: {
    metaTitle: "Où promener son chien à Nice : parcs à chiens, plages, règles",
    metaDescription: "14 parcs à chiens où le lâcher, 2 plages ouvertes toute l'année, laisse dans les parcs, tram et bus : les règles pour sortir avec un chien à Nice, sourcées.",
    h1: "Où promener son chien à Nice : parcs à chiens, plages et règles",
    intro: "À Nice, le chien se promène en laisse sur la voie publique et dans les parcs et jardins de la Ville, hors jardins d'enfants et parcs spéciaux. Il court librement dans les 14 aires d'ébats municipales, comme le jardin Joseph Pisano au Mont-Boron. Deux plages l'accueillent toute l'année : La Lanterne et Lenval, sur la Promenade des Anglais.",
    idealFor: "Utile pour un gardien qui découvre Nice ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui sur la voie publique en zone urbaine et dans les parcs et jardins de la Ville. Le chien peut être lâché dans les aires d'ébats et les canisites municipaux.",
    leashRuleSource: "Ville de Nice",
    sources: [
      { label: "Avoir un chien en ville, Ville de Nice", url: "https://www.nice.fr/avoir-un-chien-en-ville/" },
      { label: "Parcs et promenades pet friendly, Office de tourisme Nice Côte d'Azur", url: "https://www.explorenicecotedazur.com/sejourner/votre-sejour-pet-friendly/parcs-et-promenades-pet-friendly/" },
    ],
    keyPoints: [
      "Aires d'ébats ouvertes jour et nuit : jardin Paul Scoffier, batterie du Cimetière russe, avenue de la Pastorelle, jardin Joseph Kessel, Saint-Lambert, jardin Joseph Pisano, Cessole (123 boulevard de Cessole).",
      "Sept autres aires, dont le parc Carol de Roumanie, le parc du Ray et la villa Ratti, ouvrent de 8 h 30 à 18 h d'octobre à mars, et jusqu'à 20 h d'avril à septembre.",
      "Plages ouvertes aux chiens toute l'année : La Lanterne (400 Promenade des Anglais, derrière le port de Carras) et Lenval (n° 137 à 147 de la Promenade).",
      "Dans les parcs, y compris le monastère de Cimiez, la villa Masséna, le jardin botanique et le parc Phoenix, chien en laisse ; pelouses, massifs, bassins et aires de jeux lui sont fermés.",
      "Tram : tous les chiens voyagent gratuitement, en laisse et muselés. Bus : petits chiens seulement, gratuitement, dans un panier ou un sac de transport.",
      "Déjections ramassées sur tout le domaine public ; sacs gratuits aux distributeurs, notamment à l'entrée des aires d'ébats.",
    ],
    places: {
      "39635954-fa97-4ac9-b457-55741b6637b8": {
        description: "Aire d'ébats municipale de 191 m², 236 boulevard du Mont-Boron, ouverte 7 jours sur 7 et 24 heures sur 24.",
        tips: "Le chien court librement dans l'enclos ; sacs disponibles au distributeur de l'entrée.",
        dogs_welcome: true,
        leash_required: false,
      },
      "2493ef31-aec6-4a4f-96e8-739ff5c5c559": {
        description: "Jardin de la Ville. Chiens admis en laisse, comme dans tous les parcs et jardins municipaux, en dehors des pelouses, massifs et aires de jeux.",
        tips: "L'affichage à l'entrée fait foi.",
        dogs_welcome: true,
        leash_required: true,
      },
      "52531027-4f8c-40c7-bc8d-cfe8ab412bc4": {
        description: "Square de la Ville. Chiens admis en laisse, comme dans tous les parcs et jardins municipaux, en dehors des pelouses, massifs et aires de jeux.",
        tips: "L'affichage à l'entrée fait foi.",
        dogs_welcome: true,
        leash_required: true,
      },
      "7190da65-5b10-4d62-9700-3db4e0ea5705": {
        description: "Jardin de la Ville, 40 boulevard de Cessole. Chiens admis en laisse ; l'aire d'ébats de Cessole se trouve plus haut, au 123 du boulevard.",
        tips: "Pour une course sans laisse, rejoignez l'aire d'ébats du 123 boulevard de Cessole.",
        dogs_welcome: true,
        leash_required: true,
      },
      "d4d80aa8-49b4-4fde-8970-1b0f3582af10": {
        description: "Square de la Ville. Chiens admis en laisse, comme dans tous les parcs et jardins municipaux, en dehors des pelouses, massifs et aires de jeux.",
        tips: "L'affichage à l'entrée fait foi.",
        dogs_welcome: true,
        leash_required: true,
      },
      "164c2c9c-b703-49b6-b947-b866d5016479": C, "73b1a011-3c99-44e5-b2d4-a31b2b885b43": C, "af1de9fa-612f-4263-b65a-5bc5883a5fbf": C, "5f0130ab-83df-4246-be7a-b38f266d3bfb": C,
      "a502a05d-7222-480c-9abd-cff935b9de95": C, "badc052c-2c78-4552-b566-842f171c08a3": C,
    },
  },

  toulon: {
    metaTitle: "Où promener son chien à Toulon : parcs à chiens, plage, règles",
    metaDescription: "Deux zones de baignade pour chiens, Tabarly et Pipady, espaces canins et leurs adresses, sentier des douaniers l'hiver : les règles à Toulon.",
    h1: "Où promener son chien à Toulon : parcs à chiens, plage et règles",
    intro: "À Toulon, votre chien a deux zones de baignade : l'anse Tabarly, au Mourillon, et depuis juillet 2026 la caniplage de Pipady, 2 000 m² clos au pied de la Tour Royale. La laisse est obligatoire sur toute la commune, hors espaces canins, comme celui du parc des Lices et sa zone d'agility.",
    idealFor: "Utile pour un gardien qui découvre Toulon ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui sur l'ensemble de la commune. Dans les canisites et caniparcs, le chien peut courir ou se baigner sans laisse.",
    leashRuleSource: "Ville de Toulon",
    sources: [
      { label: "Une nouvelle plage réservée aux chiens à Pipady, Ville de Toulon (6 juillet 2026)", url: "https://toulon.fr/actualites/ouverture-dune-nouvelle-plage-reservee-aux-chiens-pipady" },
      { label: "Toulon, ville amie des chiens : lieux dédiés aux chiens, Ville de Toulon", url: "https://toulon.fr/sites/default/files/2025-11/Lieux%20d%C3%A9di%C3%A9s%20aux%20chiens.pdf" },
      { label: "Inauguration de la caniplage de Pipady, communiqué du 30 juillet 2026, Ville de Toulon", url: "https://toulon.fr/sites/default/files/2026-07/Communiqu%C3%A9-Presse-Inauguration-Caniplage-28072026.pdf" },
    ],
    keyPoints: [
      "Baignade : anse Tabarly (plages du Mourillon) et caniplage de Pipady, 2 000 m² clos à droite de la Tour Royale.",
      "Sentier des douaniers : chiens admis en laisse du 1er octobre au 30 avril, comme sur le chemin de la Mitre.",
      "Massif du Faron : chiens admis, téléphérique gratuit pour eux.",
      "Bus et bateaux Mistral : petits chiens gratuits en panier. Grands chiens en laisse, muselés, avec un titre de transport.",
      "Déjections : 135 € d'amende, 340 distributeurs de sacs dans la ville.",
    ],
    places: {
      "b84c94c8-a4fb-423f-ab4a-e4194a7264ac": C, "47df9d3f-3f51-4d59-90db-6adee6f79742": C, "a1b7b950-b0af-478b-8a0b-05415cb1466e": C,
    },
  },

  rouen: {
    metaTitle: "Où promener son chien à Rouen : parcs à chiens, jardins, règles",
    metaDescription: "Laisse dans les parcs, caniparcs de l'île Lacroix, de Verrazane et de Saint-Ouen, Jardin des Plantes fermé aux chiens : les règles à Rouen, sourcées.",
    h1: "Où promener son chien à Rouen : parcs à chiens, jardins et règles",
    intro: "À Rouen, les chiens entrent en laisse dans les parcs et jardins de la Ville, sauf six sites protégés, dont le Jardin des Plantes et le parc Grammont. Pour courir librement, la Ville a ouvert des caniparcs en accès libre et gratuit : île Lacroix, jardin Jean-de-Verrazane au pied de l'avenue Pasteur, et en centre-ville au pied de l'abbatiale Saint-Ouen.",
    idealFor: "Utile pour un gardien qui découvre Rouen ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans les parcs et jardins de la Ville. Dans les caniparcs, le chien court sans laisse.",
    leashRuleSource: "Ville de Rouen",
    sources: [
      { label: "Cinq parcs canins vont être aménagés dans la ville, communiqué du 9 avril 2024, Ville de Rouen", url: "https://rouen.fr/sites/default/files/communique/cinq_parcs_canins_vont_etre_amenages_dans_la_ville.pdf" },
      { label: "Rouen Magazine, hors-série bilan 2025, Ville de Rouen", url: "https://rouen.fr/sites/default/files/legacy/rm-hs-bilan-2025-web1.pdf" },
      { label: "Livret Les animaux en ville, Ville de Rouen", url: "https://rouen.fr/sites/default/files/2026-05/livret-animaux-ville_web1.pdf" },
    ],
    keyPoints: [
      "Caniparcs en accès libre : île Lacroix (avenue Jacques-Chastellain), jardin Jean-de-Verrazane (au pied de l'avenue Pasteur), centre-ville au pied de l'abbatiale Saint-Ouen.",
      "Jardin des Plantes et parc Grammont : chiens exclus, ces deux jardins portant le label écojardin. La Ville compte six sites protégés fermés aux chiens.",
      "Parcs et espaces verts : chien tenu en laisse, pour la sécurité de tous les promeneurs.",
      "Déjections à ramasser partout et tout le temps : contravention de 68 € au minimum ; distributeurs de sacs sur le domaine public.",
      "Transports en commun : conditions d'accès des chiens à vérifier auprès du réseau Astuce avant le trajet.",
    ],
    places: {
      "bbac7784-1e95-4885-b4fc-5434298deefe": C, "32972de6-49d8-4b55-9f1d-f1f00780e248": C, "10b59313-3f55-4b8a-8fc3-81c043e7cfb0": C,
      "1e4ea60f-dda9-4d5d-a7e0-6ac8b7c07d70": C, "354c8c3b-5c58-43fe-9d0c-055e2c7db55e": C, "f95c6a50-0863-47d2-a08c-78b3c7f1a362": C,
    },
  },

  "saint-etienne": {
    metaTitle: "Où promener son chien à Saint-Étienne : laisse, bus, tram",
    metaDescription: "Parc de Montaud, 55 hectares avec espace canin, laisse contrôlée, près de 300 distributeurs de sacs, bus et trams STAS : les règles à Saint-Étienne.",
    h1: "Où promener son chien à Saint-Étienne : laisse, parcs et transports",
    intro: "À Saint-Étienne, le parc de Montaud, 55 hectares de bois et de prairies au-dessus de la ville, accueille votre chien et dispose d'un espace canin. Le parc de l'Europe, en haut du cours Fauriel, l'accepte aussi. En ville, la police municipale contrôle la laisse et les déjections.",
    idealFor: "Utile pour un gardien qui découvre Saint-Étienne ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui sur la voie publique : la police municipale verbalise les chiens sans laisse. Dans les parcs, suivez l'affichage à l'entrée.",
    leashRuleSource: "Ville de Saint-Étienne, Guide du civisme",
    sources: [
      { label: "L'animal en ville, Ville de Saint-Étienne (lu le 30 décembre 2026)", url: "https://www.saint-etienne.fr/lanimal-en-ville" },
      { label: "Parc de Montaud, Saint-Étienne Hors-Cadre (lu le 30 décembre 2026)", url: "https://www.saint-etienne-hors-cadre.fr/patrimoine-culturel/parc-de-montaud-saint-etienne/" },
      { label: "Parc de l'Europe, Saint-Étienne Hors-Cadre (lu le 30 décembre 2026)", url: "https://www.saint-etienne-hors-cadre.fr/patrimoine-culturel/parc-de-leurope-saint-etienne/" },
      { label: "Engagés pour les animaux, Ville de Saint-Étienne (juillet 2026)", url: "https://www.saint-etienne.fr/actualites/engages-pour-les-animaux" },
      { label: "Guide du civisme, Ville de Saint-Étienne (2019)", url: "https://www.saint-etienne.fr/sites/default/files/media/downloads/guide_web.pdf" },
      { label: "Règles de transport : animaux dans le bus et le tram, réseau STAS", url: "https://www.reseau-stas.fr/en/questions/12?pageId=165" },
    ],
    keyPoints: [
      "Parcs ouverts aux chiens : Montaud (55 hectares, espace canin) et parc de l'Europe (11 hectares).",
      "Laisse : la police municipale verbalise les chiens non tenus en laisse sur la voie publique.",
      "Déjections : jusqu'à 180 € d'amende (guide de 2019). Près de 300 distributeurs de sacs dans la ville.",
      "Bus et tram STAS : chien muselé, en laisse, avec un titre de transport. Petit animal en panier fermé.",
      "Bientôt : la Ville annonce de nouveaux parcours d'agility pour les chiens (juillet 2026).",
    ],
    places: {
      "cb316418-0f3c-4f19-b8dc-e89b8b92163d": C, "3030a4ee-f0f4-45e9-9cfb-dd42b9e3f5c4": C, "13edf654-3498-49a8-afeb-f924a76b845c": C, "0659a1f8-0402-443c-8a33-c1ee61d146ff": C,
      "926f877c-7c5c-4ba8-bb97-df6ce9e7cb22": C, "68827904-980d-4c54-a5e2-efac5dbdb19a": C,
    },
  },

  villeurbanne: {
    metaTitle: "Où promener son chien à Villeurbanne : Feyssine, TCL, règles",
    metaDescription: "Deux espaces verts ouverts aux chiens en laisse, cinq espaces pour courir et leurs adresses, chiens dans le métro TCL : les règles à Villeurbanne.",
    h1: "Où promener son chien à Villeurbanne : Feyssine, Parilly et règles",
    intro: "À Villeurbanne, deux espaces verts accueillent votre chien en laisse : le parc de la Feyssine, au bord du Rhône, et le square Nathalie-Gautier. Les autres parcs et jardins lui sont fermés. Pour courir sans laisse, la Ville a ouvert cinq espaces équipés d'agrès, dont celui du square Félix-Lebossé, 570 m² en deux parties.",
    idealFor: "Utile pour un gardien qui découvre Villeurbanne ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui à la Feyssine et au square Nathalie-Gautier. Le chien court sans laisse dans les cinq espaces de la Ville.",
    leashRuleSource: "Ville de Villeurbanne",
    sources: [
      { label: "Mon chien en ville, Ville de Villeurbanne (lu le 30 décembre 2026)", url: "https://www.villeurbanne.fr/fiches-pratiques/cabinet-du-maire/mon-chien-en-ville" },
      { label: "Un square qui a du chien, Viva Villeurbanne (octobre 2025)", url: "https://viva.villeurbanne.fr/l-essentiel/2025/octobre/un-square-qui-a-du-chien" },
      { label: "Lyon with a dog, ONLYLYON Tourisme", url: "https://en.visiterlyon.com/practical-lyon/good-tips/lyon-with-a-dog" },
      { label: "Les chiens au parc de Parilly, Métropole de Lyon", url: "https://www.grandlyon.com/fileadmin/user_upload/media/pdf/environnement/parcs/20230502_parcparilly_chien.pdf" },
      { label: "Règlement des transports, réseau TCL (novembre 2025)", url: "https://www.tcl.fr/sites/default/files/2025-11/REGLEMENT_TCL_v251107.pdf" },
    ],
    keyPoints: [
      "Parcs ouverts en laisse : la Feyssine (12 avenue Monin) et le square Nathalie-Gautier (4 rue Galilée). Les autres sont fermés aux chiens.",
      "Sans laisse : square Félix-Lebossé, parc Gisèle-Halimi, square du Couchant, Tonkin et Luizet.",
      "Parc de Parilly : tout le parc accueille les chiens en laisse, avec deux parcs à chiens, côté Vénissieux et côté Bron.",
      "Réseau TCL : moins de 6 kg dans un panier, un sac ou une cage fermés. Au-delà, attestation, laisse et muselière.",
    ],
    places: {
      "c26fd358-0d30-4d68-8382-900061d7cc65": C, "a693abb2-c8bf-4be6-a613-9369e71b74b1": C, "0e1c1141-d6bd-4aff-b9b5-c9354d12ada1": C, "4dc0f51b-ddf2-4b9d-8de9-29f16151057b": C,
      "e99a0cf8-c0c4-45e8-b041-28573956c7bc": C,
    },
  },

  pau: {
    metaTitle: "Où promener son chien à Pau : laisse, lacs et balades",
    metaDescription: "Laisse en ville et dans les parcs, stade d'eaux-vives, lacs de Laroin et des Carolins, bus Idelis : les règles pour sortir avec un chien à Pau, sourcées.",
    h1: "Où promener son chien à Pau : laisse, lacs et règles locales",
    intro: "À Pau, l'Office de tourisme demande de tenir le chien en laisse en ville et dans les parcs. Pour le détacher, il cite le stade d'eaux-vives, en restant attentif aux vélos, puis le lac de Laroin, le lac des Carolins, la forêt de Bastard et un petit bois près de la plaine des sports de Lons. L'affichage sur place fait foi.",
    idealFor: "Utile pour un gardien qui découvre Pau ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui, en ville et dans les parcs de Pau. L'Office de tourisme cite le stade d'eaux-vives et quatre espaces naturels autour de Pau où le chien peut courir librement, sous la surveillance de son maître.",
    leashRuleSource: "Pau Pyrénées Tourisme",
    sources: [
      { label: "À Pau avec son chien, Pau Pyrénées Tourisme", url: "https://www.tourismepau.com/a-voir-a-faire/pau-selon-mes-envies/a-pau-avec-son-chien/" },
      { label: "Règlement public d'usage Idelis et Libertis, article 8.1 Animaux, Pau Béarn Pyrénées Mobilités", url: "https://www.idelis.fr/fileadmin/Fichiers_client/RPU/RPU2019_definitif_approuve_2023_janvier_2025_IDELISMEGUIDE.pdf" },
    ],
    keyPoints: [
      "Laisse obligatoire en ville et dans les parcs de Pau, selon l'Office de tourisme.",
      "Pour détacher le chien : le stade d'eaux-vives (voie verte cyclable juste à côté), le lac de Laroin, le lac des Carolins, la forêt de Bastard et le petit bois près de la plaine des sports de Lons.",
      "Bus Idelis : animaux interdits, sauf chiens guides ou d'assistance et petits animaux transportés gratuitement dans un panier, un sac ou une cage fermés.",
      "Funiculaire : chiens admis. Petit train : chien admis s'il tient sur les genoux. Halles de Pau : chiens interdits à l'intérieur.",
      "Gave de Pau : baignade trop dangereuse à cause des courants. Fontaines pour chiens près du funiculaire et au pied du kiosque du parc Beaumont.",
    ],
    places: {
      "0a1852c1-3648-4df2-af08-6878969034ee": {
        description: "Voie verte en ville, partagée avec les cyclistes. Chien tenu en laisse, comme partout en ville à Pau.",
        tips: "Laisse courte au passage des vélos.",
        leash_required: true,
      },
      "1333812d-596f-4830-9627-a6e3b20d7423": {
        description: "Voie verte en ville, partagée avec les cyclistes. Chien tenu en laisse, comme partout en ville à Pau.",
        tips: "Laisse courte au passage des vélos.",
        leash_required: true,
      },
      "0be9dd2a-d020-40b2-9627-824f781b0dd3": {
        description: "Sentier en ville, au nord-est du centre. Chien tenu en laisse, comme partout en ville à Pau.",
        tips: "L'affichage au départ du sentier fait foi.",
        leash_required: true,
      },
      "0516c58c-9a61-4d36-a680-5050425e0f99": C, "3b52a21b-9298-412c-9802-d683dfbfc676": C, "2279834e-b13f-4594-99d3-bb6e8d9672e5": C, "a12161d2-0698-4c4b-9cb5-f4574d0e5493": C,
      "94be7b5f-e87f-4113-8eea-337b0a3d7bf9": C, "f7d38b67-70d5-4102-a838-c8066447f9a2": C, "be0dbc19-6492-4ecb-bb82-4b3fa459cd57": C,
      "e85ba277-1036-45d6-9e2c-5e61d91d3260": C, "94083268-8e91-4344-97b3-91fcddbfcc99": C, "6e58e4c9-6ea7-4bc5-9b5d-25ae27491876": C,
    },
  },

  quimper: {
    metaTitle: "Où promener son chien à Quimper : laisse, coins à chiens",
    metaDescription: "Laisse obligatoire, canisites du centre-ville, sachets gratuits, ramassage : les règles pour promener un chien à Quimper, avec l'arrêté municipal cité.",
    h1: "Où promener son chien à Quimper : laisse, coins à chiens et règles",
    intro: "À Quimper, la laisse est obligatoire en ville : un arrêté municipal l'impose sur la voie publique et dans les lieux publics. Pour les besoins du chien, la Ville a installé des canisites, petits enclos sablés avec sachets gratuits, notamment au jardin du Théâtre, près de l'Office de tourisme et au square de l'Odet. Le ramassage des déjections reste obligatoire.",
    idealFor: "Utile pour un gardien qui découvre Quimper ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui. Les chiens sont tenus en laisse sur la voie publique et dans les lieux publics de Quimper ; les chiens de 1re et 2e catégories portent en plus une muselière.",
    leashRuleSource: "Ville de Quimper, arrêté n° 6.24.386 DPTP",
    sources: [
      { label: "Chiens, chats, Ville de Quimper", url: "https://www.quimper.bzh/703-chiens-chats.htm" },
      { label: "Arrêté n° 6.24.386 DPTP sur les animaux et l'espace public, Ville de Quimper", url: "https://www.quimper.bzh/cms_viewFile.php?idtf=55018&path=Arrete-chiens-laisse.pdf" },
    ],
    keyPoints: [
      "Chien en laisse sur la voie publique et dans les lieux publics ; muselière en plus pour les chiens de 1re et 2e catégories.",
      "Canisites, enclos sablés de 15 à 20 m² nettoyés chaque jour : près de l'Office de tourisme, jardin du boulevard Dupleix, jardin du Théâtre, rue Vis près du parking de La Tour d'Auvergne, square de l'Odet (Cap Horn), rue Amiral Ronarc'h, près du théâtre de Cornouaille.",
      "Sachets biodégradables gratuits à l'entrée des canisites, et en libre-service place des Acadiens et place du Stivel.",
      "Ramassage immédiat des déjections, y compris dans les canisites.",
      "Un chien hors de portée de voix ou à plus de 100 mètres de son maître est en divagation : il peut être conduit en fourrière.",
    ],
    places: {
      "a725f7f1-d410-4535-b3e7-f74cb6bddb33": {
        description: "Jardin du centre-ville équipé d'un canisite de la Ville, enclos sablé réservé aux besoins des chiens. Laisse obligatoire, comme dans tous les lieux publics de Quimper.",
        tips: "Sachets gratuits à l'entrée du canisite.",
        dogs_welcome: true,
        leash_required: true,
      },
      "654d432d-a19e-44ce-901b-3c57c09a32b3": {
        description: "Promenade sur le mont Frugy, au-dessus du centre-ville. Laisse obligatoire, comme dans tous les lieux publics de Quimper.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: true,
      },
      "24d9d0f0-1549-4c28-b2af-2c9d891c16ed": {
        description: "Promenade le long du Steïr. Laisse obligatoire, comme dans tous les lieux publics de Quimper.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: true,
      },
      "c09a188a-b4ad-49de-9c7f-cd95dc36de11": {
        description: "Voie verte partagée avec les cyclistes, au départ de Quimper. Laisse obligatoire sur la commune.",
        tips: "Laisse courte au passage des vélos.",
        leash_required: true,
      },
      "b047d840-c267-46ff-8038-e7faf183b23f": C, "c7c074d1-35ed-463f-8de1-7d19c62994ef": C, "07c88394-c731-4c81-b0bf-07d80a3662cc": C,
      "ce08c4e0-5357-4f2d-8369-450e3fdb8d18": C,
      "424a55a6-66d2-4565-a160-cf57b00a7df2": C, "38fe76ad-5102-4eba-a036-d82c055de6ff": C, "6987cafb-d10d-48fe-aed1-3e4b7b8a3b4a": C,
    },
  },

  valence: {
    metaTitle: "Où promener son chien à Valence : parcs, canaux, règles",
    metaDescription: "Parc Jouvet, balade des canaux de l'Épervière, caniparc de Bourg-lès-Valence, sacs gratuits : les repères pour promener un chien à Valence, sourcés.",
    h1: "Où promener son chien à Valence : parcs, canaux et règles",
    intro: "À Valence, la règle de laisse parc par parc n'est pas publiée par la Ville : l'affichage à l'entrée fait foi, et en ville le règlement sanitaire départemental prévoit en général la laisse. L'Office de tourisme indique que le parc Jouvet et la balade des canaux de l'Épervière accueillent les animaux. Le caniparc le plus proche se trouve à Bourg-lès-Valence, quai Maurice Barjon.",
    idealFor: "Utile pour un gardien qui découvre Valence ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "En ville, le règlement sanitaire départemental prévoit en général la laisse sur la voie publique. Dans les parcs de Valence, l'affichage à l'entrée fait foi : la Ville ne publie pas de règle parc par parc.",
    leashRuleSource: "Service-Public.fr, affichage sur place",
    sources: [
      { label: "Le parc Jouvet, Valence Romans Tourisme", url: "https://www.valence-romans-tourisme.com/en/catalog/detail/le-parc-jouvet-150032/" },
      { label: "Balade Les canaux de l'Épervière, Valence Romans Tourisme", url: "https://www.valence-romans-tourisme.com/en/catalog/detail/balade-les-canaux-de-l-eperviere-5604471/" },
      { label: "Guide de la propreté (juin 2022), Ville de Valence", url: "https://valence.fr/app/uploads/2023/06/guide-Proprete-mai-2022-BDEF.pdf" },
      { label: "Caniparc du vieux bourg, Ville de Bourg-lès-Valence", url: "https://www.bourg-les-valence.fr/un-caniparc-experimental-copy/" },
      { label: "Peut-on promener son chien sans laisse ?, Service-Public.fr", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F35062" },
    ],
    keyPoints: [
      "Parc Jouvet : animaux acceptés selon Valence Romans Tourisme, ouvert tous les jours avec des horaires saisonniers.",
      "Balade des canaux de l'Épervière : boucle au départ de l'Office de tourisme, par quatre parcs de la ville jusqu'au port de plaisance, retour par la ViaRhôna ; animaux acceptés.",
      "Caniparc à Bourg-lès-Valence : quai Maurice Barjon, au vieux bourg, entre le city stade et le centre musical ; sacs et poubelle sur place.",
      "Ramassage : sacs gratuits dans les 228 distributeurs canins de la ville ; un oubli coûte 435 € (135 € d'amende et 300 € de frais d'intervention).",
    ],
    places: {
      "a560d3d2-f1e0-4e6c-875b-295f3098a735": {
        description: "Parc du centre de Valence. Les règles pour les chiens figurent sur le panneau d'entrée.",
        tips: "Prévoyez un sac : distributeurs gratuits dans toute la ville.",
        leash_required: null,
      },
      "1b9c81bf-1903-4a5a-a49f-7f43641d1812": {
        description: "Parc du centre de Valence. Les règles pour les chiens figurent sur le panneau d'entrée.",
        tips: "Prévoyez un sac : distributeurs gratuits dans toute la ville.",
        leash_required: null,
      },
      "6b7ce8af-fd9f-4342-bf14-1ff9856a6fe6": {
        description: "Promenade le long des canaux de Valence. Pour une boucle ouverte aux animaux, l'Office de tourisme propose la balade des canaux de l'Épervière.",
        tips: "Suivez l'affichage sur place.",
        leash_required: null,
      },
      "820a81d9-ccb2-44d7-a1f9-f294235f30fb": C, "02c4996f-041d-4322-8a36-5e661c82b792": C, "1e2815da-13ed-4014-9401-37c15c144871": C,
      "6d0cb4b5-99ed-4a74-8bf4-da817f6f9149": C, "0a0fcc60-a188-40e6-8b97-1f45c807e34a": C, "c4c0e8b0-a7d8-49ac-ad48-bc0f2302c9e3": C,
      "5acf843c-c2a1-4088-ad28-3ccdccc77643": C, "3c2d3eec-fb0c-499e-9630-d7af718ee21f": C, "fccd1e74-4c7e-45ca-9faa-a339b27b5cdb": C,
    },
  },

  colmar: {
    metaTitle: "Où promener son chien à Colmar : laisse, coins à chiens",
    metaDescription: "Laisse obligatoire, 62 canisites, canipoches gratuites, cimetière interdit, bus TRACE : les règles pour promener un chien à Colmar, avec leurs sources.",
    h1: "Où promener son chien à Colmar : laisse, coins à chiens et règles",
    intro: "À Colmar, un arrêté municipal impose de tenir les chiens en laisse et de ramasser aussitôt leurs déjections. La Ville recense 62 canisites et distribue gratuitement des canipoches. L'Office de tourisme signale des espaces verts clos et des parcs ouverts, avec points d'eau, où le chien évolue sous la surveillance de son maître. Le cimetière communal est interdit aux chiens.",
    idealFor: "Utile pour un gardien qui découvre Colmar ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui. L'arrêté municipal n° 2007-86 interdit de laisser circuler un chien sans laisse à Colmar et impose le ramassage immédiat des déjections.",
    leashRuleSource: "Ville de Colmar, arrêté n° 2007-86",
    sources: [
      { label: "Arrêté n° 2007-86 du 16 janvier 2007, Ville de Colmar", url: "https://www.colmar.fr/sites/colmar.fr/files/vivre/avis_-_arretes/arrete-divagation-animaux-160107.pdf" },
      { label: "Le Toutourisme, Office de tourisme de Colmar", url: "https://www.tourisme-colmar.com/fr/pratique/sur-ce-site/toutourisme" },
      { label: "Emplacements des canisites à Colmar, Ville de Colmar sur data.gouv.fr", url: "https://data.gouv.fr/en/datasets/fr-246800726-1803-3" },
    ],
    keyPoints: [
      "Laisse obligatoire et ramassage immédiat des déjections (arrêté n° 2007-86).",
      "Cimetière communal : chiens interdits, même tenus en laisse.",
      "62 canisites recensés par la Ville et distributeurs de canipoches gratuites ; l'Office de tourisme en publie la carte.",
      "Bus TRACE : petits chiens en sac ou en panier et chiens guides. Petit train vert : petits chiens en panier et chiens d'assistance ; city train blanc selon la taille du chien et la place.",
      "Château du Hohlandsbourg : chiens admis en laisse, sauf dans l'espace muséographique.",
    ],
    places: {
      "28c4de20-18fe-4bb4-ac46-fdcf2cd02326": {
        description: "Parc du centre de Colmar. Laisse obligatoire, comme partout dans la commune ; règles du parc affichées à l'entrée.",
        tips: "Canipoches gratuites dans les distributeurs de la Ville.",
        leash_required: true,
      },
      "49c1d429-8959-4b83-96ef-02932169f2e4": {
        description: "Square du centre de Colmar. Laisse obligatoire, comme partout dans la commune ; règles du square affichées à l'entrée.",
        tips: "Canipoches gratuites dans les distributeurs de la Ville.",
        leash_required: true,
      },
      "f724d36d-4e30-4830-bc59-47d79a5fcbde": {
        description: "Square à l'ouest du centre de Colmar. Laisse obligatoire, comme partout dans la commune ; règles du square affichées à l'entrée.",
        tips: "Canipoches gratuites dans les distributeurs de la Ville.",
        leash_required: true,
      },
      "228991eb-75e0-4f25-a461-389cbc0bd7d4": {
        description: "Chemin de halage à l'est du centre. Laisse obligatoire, comme partout dans la commune.",
        tips: "Emportez une gourde : l'eau potable manque sur certains parcours.",
        leash_required: true,
      },
      "b1397e3f-4734-4ed2-9005-b266c4cb36a1": C, "90a77983-f360-4be4-abed-d3292103b61b": C, "3a9b880d-8995-4b51-ba0d-289a6ddd13a5": C,
    },
  },

  "thonon-les-bains": {
    metaTitle: "Où promener son chien à Thonon-les-Bains : lac, règles",
    metaDescription: "Plage de la Pinède et arboretum de Ripaille interdits, delta de la Dranse fermé aux chiens, laisse en ville : les repères pour promener un chien à Thonon.",
    h1: "Où promener son chien à Thonon-les-Bains : lac, parcs et règles",
    intro: "À Thonon-les-Bains, la règle de laisse parc par parc n'est pas publiée par la Ville : l'affichage fait foi, et en ville le règlement sanitaire départemental prévoit en général la laisse. Au bord du lac, la plage de la Pinède et l'arboretum de Ripaille sont interdits aux chiens, comme la réserve naturelle du delta de la Dranse, même en laisse.",
    idealFor: "Utile pour un gardien qui découvre Thonon-les-Bains ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "En ville, le règlement sanitaire départemental prévoit en général la laisse sur la voie publique. Dans les parcs de Thonon-les-Bains, l'affichage à l'entrée fait foi : la Ville ne publie pas de règle parc par parc.",
    leashRuleSource: "Service-Public.fr, affichage sur place",
    sources: [
      { label: "Plage de la Pinède, Haute-Savoie Mont Blanc Tourisme", url: "https://hautesavoiemontblanc-tourisme.com/offres/plage-de-la-pinede-thonon-les-bains-fr-5833787/" },
      { label: "Arboretum de Ripaille, Haute-Savoie Mont Blanc Tourisme", url: "https://hautesavoiemontblanc-tourisme.com/offres/arboretum-de-ripaille-thonon-les-bains-fr-5887597/" },
      { label: "Réserve naturelle du delta de la Dranse, Asters CEN Haute-Savoie", url: "https://www.cen-haute-savoie.org/wp-content/uploads/2025/11/depliant-delta-de-la-dranse.pdf" },
      { label: "Peut-on promener son chien sans laisse ?, Service-Public.fr", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F35062" },
    ],
    keyPoints: [
      "Plage de la Pinède (domaine de Ripaille) : animaux non acceptés.",
      "Arboretum de Ripaille : interdit aux chiens, même tenus en laisse.",
      "Réserve naturelle du delta de la Dranse, à Publier : chiens interdits, même tenus en laisse.",
      "En forêt, du 15 avril au 30 juin : chien en laisse hors des allées forestières (règle nationale).",
      "Parcs et jardins de la ville : règles à lire à l'entrée de chaque parc.",
    ],
    places: {
      "c70c9b2b-ea2a-4ebf-ad1c-f332336a08f7": {
        description: "Parc du centre-ville. Les règles pour les chiens figurent à l'entrée du parc.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: null,
      },
      "79635c0b-fa02-40e9-99a1-c85571d4d862": {
        description: "Parc du centre-ville. Les règles pour les chiens figurent à l'entrée du parc.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: null,
      },
      "49e454de-2eea-4eea-a728-89b8d70e58bc": {
        description: "Sentier au bord du lac, à l'ouest du centre. Les plages du secteur ont leurs propres règles, affichées sur place.",
        tips: "Gardez le chien près de vous : sentier partagé avec les promeneurs.",
        leash_required: null,
      },
      "a5e4d608-b1dd-43cd-aa78-e0fd5ecda4af": C, "beaf95cf-ed8e-4b37-8930-5f4b9c530b69": C,
      "c38bb720-3f41-4cb3-8c92-e8d516d8fb86": C, "1083e620-d47b-4890-979c-fd644eedf388": C, "00b3d8fe-e08b-47a8-aab5-15e2dd627232": C,
    },
  },

  // Lot GFMT2 (12/12/2026) : trois grandes villes au format sourcé, groupe à part de GFMT1.
  // Marseille attend la lecture de sa source officielle (pages marseille.fr en JavaScript).
  paris: {
    metaTitle: "Où promener son chien à Paris : jardins, parcs à chiens, règles",
    metaDescription: "165 espaces verts ouverts aux chiens en laisse, 45 espaces canins sans laisse, espaces de liberté des bois : les règles à Paris, sourcées.",
    h1: "Où promener son chien à Paris : jardins, parcs à chiens et règles",
    intro: "À Paris, votre chien entre tenu en laisse dans 165 espaces verts, où il circule dans les allées, hors pelouses et massifs. Pour courir sans laisse, la Ville recense 45 espaces canins, et des espaces de liberté de plus d'un hectare dans les bois de Boulogne et de Vincennes.",
    idealFor: "Utile pour un gardien qui découvre Paris ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans l'espace public et dans les espaces verts ouverts aux chiens, allées seulement. Sans laisse : les 45 espaces canins et les espaces de liberté des bois de Boulogne et de Vincennes.",
    leashRuleSource: "Ville de Paris",
    sources: [
      { label: "Les chiens à Paris, Ville de Paris (page mise à jour le 2 septembre 2026)", url: "https://www.paris.fr/pages/les-chiens-a-paris-33527" },
    ],
    keyPoints: [
      "Espaces verts : 165 jardins accueillent les chiens tenus en laisse, dans les allées, hors pelouses et massifs.",
      "Depuis décembre 2025 : parc Monceau (8e), square de la place Pasdeloup (11e) et parc de Bercy (12e) ouverts aux chiens.",
      "Sans laisse : 45 espaces canins, et des espaces de liberté de plus d'un hectare dans les bois de Boulogne et de Vincennes.",
      "Lieux fermés aux chiens : cimetières (chiens guides et d'assistance admis) et Petite Ceinture. Dans le métro et le RER, grands chiens en laisse et muselés.",
      "Déjections : 135 € d'amende quand elles restent sur la voie publique.",
    ],
    places: {
      "d1654735-6700-40b0-918c-fa226cf65ddd": {
        description: "Espace canin référencé dans OpenStreetMap. La Ville de Paris compte 45 espaces canins où le chien évolue sans laisse, horaires sur l'affichage à l'entrée.",
        tips: "L'affichage à l'entrée fait foi.",
        dogs_welcome: true,
        leash_required: false,
      },
      "b511eab4-efb2-4045-9703-adcc23ff7a5c": {
        description: "Espace canin référencé dans OpenStreetMap. La Ville de Paris compte 45 espaces canins où le chien évolue sans laisse, horaires sur l'affichage à l'entrée.",
        tips: "L'affichage à l'entrée fait foi.",
        dogs_welcome: true,
        leash_required: false,
      },
      "c81d4fdc-0240-4378-8ffd-a2a896bb858c": {
        description: "Espace canin référencé dans OpenStreetMap. La Ville de Paris compte 45 espaces canins où le chien évolue sans laisse, horaires sur l'affichage à l'entrée.",
        tips: "L'affichage à l'entrée fait foi.",
        dogs_welcome: true,
        leash_required: false,
      },
      "636dadfc-ce71-47f8-a237-5a17b71250c7": {
        description: "Jardin de la Ville de Paris. Le panneau d'entrée indique s'il fait partie des 165 espaces verts ouverts aux chiens tenus en laisse.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: null,
      },
      "e6077cbd-d526-41c9-9ee3-8b325182bfd6": {
        description: "Jardin de la Ville de Paris. Le panneau d'entrée indique s'il fait partie des 165 espaces verts ouverts aux chiens tenus en laisse.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: null,
      },
      "39afee2b-5a96-43d6-83fe-aeccdcdd8b63": {
        description: "Promenade en ville. La laisse est obligatoire dans l'espace public, selon la Ville de Paris.",
        tips: "Gardez le chien près de vous : passage partagé avec les promeneurs.",
        leash_required: true,
      },
      "6746bda4-cbad-4dd7-8d1c-0377f945cfe0": {
        description: "Promenade en ville. La laisse est obligatoire dans l'espace public, selon la Ville de Paris.",
        tips: "Gardez le chien près de vous : passage partagé avec les promeneurs.",
        leash_required: true,
      },
      "08c8dbe1-e3e4-40b2-8bf9-7c1c1c85bb85": {
        description: "Promenade en ville. La laisse est obligatoire dans l'espace public, selon la Ville de Paris.",
        tips: "Gardez le chien près de vous : passage partagé avec les promeneurs.",
        leash_required: true,
      },
      "5978f8c6-dbdb-490d-ae70-7f210525e21c": {
        description: "Promenade en ville. La laisse est obligatoire dans l'espace public, selon la Ville de Paris.",
        tips: "Gardez le chien près de vous : passage partagé avec les promeneurs.",
        leash_required: true,
      },
      "13c23254-2501-42d4-bca9-aa9d9983df0c": C, "7783cd9e-e992-498f-9e04-289c9dbc72b0": C, "e5b1b7b4-2af4-41ae-999b-8790a07436a0": C,
      "616c10fc-c371-4402-afd2-164cc9f9492f": C, "4aeeb2eb-7f46-4369-b16b-b3f359a79921": C, "32e16a38-9e8f-44fa-886a-646a328c1bb6": C,
      "88b1291d-b7c7-40de-9f69-9cc0ce62847c": C, "a481c81a-f2d7-4c05-864b-ad175e6e8309": C, "c91a3d65-f7a7-41c8-9f09-8e6328d21bb6": C,
      "ff7a14ae-89d4-4705-aaa4-13bebf81d73e": C, "89775ae8-6d0c-47c5-80dd-19e04cf5bfdb": C, "2bc68a7b-c4e6-4e24-b4f3-6a38066bd4f4": C,
    },
  },

  nantes: {
    metaTitle: "Où promener son chien à Nantes : parcs à chiens, jardins, règles",
    metaDescription: "88 parcs sur 131 ouverts aux chiens en laisse, 12 caniparcs sans laisse, laisse de 1,50 m, 43 parcs réservés : les règles à Nantes, sourcées.",
    h1: "Où promener son chien à Nantes : parcs à chiens, jardins et règles",
    intro: "À Nantes, 88 des 131 parcs, squares et jardins accueillent les chiens tenus en laisse, ainsi que 8 bois et 8 vallées. Pour courir librement, la Ville compte 12 caniparcs, dont deux au Grand-Blottereau et d'autres au parc du Croissant, à la Crapaudine, à Procé et à la Beaujoire.",
    idealFor: "Utile pour un gardien qui découvre Nantes ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans les parcs ouverts aux chiens : laisse de 1,50 m au plus dans les espaces verts clos et fréquentés, longe de 3 m et plus accrochée au harnais dans les espaces ouverts ou aux heures calmes. Sans laisse : les 12 caniparcs.",
    leashRuleSource: "Nantes Métropole",
    sources: [
      { label: "Promener son chien à Nantes, Nantes Métropole (page mise à jour le 19 novembre 2026)", url: "https://metropole.nantes.fr/mes-services-mon-quotidien/promener-son-chien-a-nantes" },
    ],
    keyPoints: [
      "Parcs ouverts aux chiens : 88 parcs, squares et jardins sur 131, plus 8 bois et 8 vallées, chien tenu en laisse.",
      "Sans laisse : 12 caniparcs, dont deux au Grand-Blottereau, et au parc du Croissant, à la Crapaudine, à Procé et à la Beaujoire.",
      "Parcs réservés aux promeneurs : 43, dont le Jardin extraordinaire, l'île de Versailles et l'Arboretum du Cimetière-Parc (chiens-guides admis).",
      "Aires de jeux : chiens à l'extérieur des espaces verts qui ont une aire de jeux non clôturée, un jardin d'enfants ou une pataugeoire.",
      "Déjections : 248 distributeurs de sacs, 35 € d'amende pour une déjection laissée sur place.",
    ],
    places: {
      "12eb14fe-ae44-4220-846a-d5a8394c9a1c": {
        description: "Espace canin référencé dans OpenStreetMap. Nantes compte 12 caniparcs où le chien court sans laisse, règles sur l'affichage à l'entrée.",
        tips: "L'affichage à l'entrée fait foi.",
        dogs_welcome: true,
        leash_required: false,
      },
      "ca2f5553-2631-4113-9615-62beb65ef8be": {
        description: "Espace canin référencé dans OpenStreetMap. Nantes compte 12 caniparcs où le chien court sans laisse, règles sur l'affichage à l'entrée.",
        tips: "L'affichage à l'entrée fait foi.",
        dogs_welcome: true,
        leash_required: false,
      },
      "fe4d262a-3c16-4ecb-a1f8-38559e659bed": {
        description: "Espace vert de Nantes. Le panneau d'entrée indique s'il fait partie des 88 parcs, squares et jardins ouverts aux chiens tenus en laisse.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: null,
      },
      "2e35343e-7d13-47ec-ab23-ea0fe4c66606": {
        description: "Espace vert de Nantes. Le panneau d'entrée indique s'il fait partie des 88 parcs, squares et jardins ouverts aux chiens tenus en laisse.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: null,
      },
      "d1a051b7-fca2-4b18-a0bc-75c5be8d4c99": {
        description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
        tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs et les vélos.",
        leash_required: null,
      },
      "e68aa670-35c4-46ab-86d4-21261380fd1d": {
        description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
        tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs et les vélos.",
        leash_required: null,
      },
      "bd05a694-a2ad-44fe-9c29-b412862331ab": {
        description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
        tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs et les vélos.",
        leash_required: null,
      },
      "37e1e9e4-63c2-40dc-8294-15b6f8f3e11b": {
        description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
        tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs et les vélos.",
        leash_required: null,
      },
      "b2023bd1-3ee1-455e-8397-a2360d7a10d5": C, "1da3cb5b-5168-4f08-b030-60389df51d53": C, "a36f5488-e7d3-4e1b-bef1-13899c1c9ee2": C,
      "a65acdfb-443f-40a4-bdb0-ae1e18bfeb36": C, "fa18ec83-17e9-4cef-a410-ad0ef2d48da1": C, "c6991b3b-49f0-40ab-9b5e-ca2998bbd9ff": C,
      "e2b97d2b-f67b-42e8-8068-d1256609795f": C, "392197c7-0a21-46a9-936e-1e40a69e83dc": C, "011a9b7d-423d-40f2-82a7-d800d3e827a3": C,
      "247a8136-5b09-4a49-a40e-ee7933d9e952": C, "fbad8d6f-cd88-4d19-9721-9e195f5d52a6": C, "362839c4-7d71-4452-b4f0-3ddbd7764365": C,
      "50260eef-cef0-4aff-bf1d-548452dca744": C,
    },
  },

  chambery: {
    metaTitle: "Où promener son chien à Chambéry : parcs, balades, règles",
    metaDescription: "Règles de chaque parc sur l'affichage à l'entrée, cadre national de la laisse, espace canin, chemins de promenade : sortir avec un chien à Chambéry.",
    h1: "Où promener son chien à Chambéry : parcs, balades et règles",
    intro: "À Chambéry, la règle de chaque parc se lit sur l'affichage à l'entrée. Partout, le cadre national s'applique : le chien reste sous la surveillance effective de son maître, à portée de voix, et le maire peut fermer certains lieux aux chiens, même tenus en laisse.",
    idealFor: "Utile pour un gardien qui découvre Chambéry ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Selon l'affichage de chaque parc et les arrêtés de la Ville. Partout, le chien reste sous la surveillance effective de son maître (cadre national).",
    leashRuleSource: "Service-Public.fr, fiche F35062",
    sources: [
      { label: "Peut-on promener son chien sans laisse ? Service-Public.fr (fiche F35062)", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F35062" },
      { label: "Sites de propreté canine, Ville de Chambéry (jeu de données mis à jour le 9 décembre 2022)", url: "https://www.data.gouv.fr/datasets/sites-de-proprete-canine-chambery" },
    ],
    keyPoints: [
      "Parcs de la ville : règles pour les chiens à lire sur l'affichage à l'entrée de chaque parc.",
      "Divagation : un chien hors de portée de voix, ou à plus de 100 mètres de son maître, est considéré comme divaguant (cadre national).",
      "Catégories : chiens de 1re et de 2e catégorie tenus en laisse par une personne majeure et muselés sur la voie publique (cadre national).",
      "Propreté : la Ville recense des canisites et des distributeurs de sacs (jeu de données de décembre 2022).",
    ],
    places: {
      "6a81429f-f55c-49eb-a8bd-d2403e26c745": {
        description: "Espace canin référencé dans OpenStreetMap, à 6,9 km du centre. Règles et horaires sur l'affichage à l'entrée.",
        tips: "L'affichage à l'entrée fait foi.",
        dogs_welcome: true,
        leash_required: null,
      },
      "aa7911be-5857-4003-a364-f32e9ef071c7": {
        description: "Parc de la ville. Les règles pour les chiens figurent à l'entrée du parc.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: null,
      },
      "e3448f40-17d3-4cac-87f6-b9d762a0e2b9": {
        description: "Parc de la ville. Les règles pour les chiens figurent à l'entrée du parc.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: null,
      },
      "e3ea6d73-cad0-4b3e-a1aa-00b4d52bfd0d": {
        description: "Parc de la ville. Les règles pour les chiens figurent à l'entrée du parc.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: null,
      },
      "1ae5a168-f030-4f06-8095-1f4f50e4494a": {
        description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
        tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs.",
        leash_required: null,
      },
      "764d6b08-0965-43b5-93e8-bf1b882c8117": {
        description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
        tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs.",
        leash_required: null,
      },
      "8ab393dd-ade8-42ef-91b1-7ba4a63ac407": {
        description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
        tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs.",
        leash_required: null,
      },
      "86819a1e-fb21-4756-afc6-d3a8a1038d55": {
        description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
        tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs.",
        leash_required: null,
      },
      "ed392922-9158-4750-b08e-9564264b3989": C, "3d7afdae-3aef-4107-9523-e8c8e66c2e01": C, "d0aea2e1-5c58-4f66-b49d-fb53fdda4566": C,
      "46eff119-062d-4aad-99da-e510b6727b4e": C, "f71c4052-66cf-4956-ba0b-8858339c41c3": C, "114e5c1e-2e88-43ff-807f-066a3c18e8a7": C,
      "3b0f69f6-b0fe-4cf8-b448-61681c62938f": C,
    },
  },

  // Lot GVIL1 (30/12/2026) : Marseille et huit grandes villes, au gabarit avec parcs (cityGuideFacts.ts).
  "marseille": {
    metaTitle: "Où promener son chien à Marseille : 65 parcs, leurs règles",
    metaDescription: "44 parcs de Marseille ouverts aux chiens, 21 fermés, 9 où le chien court sans laisse : la règle de chacun, avec les plages, les calanques et la RTM.",
    h1: "Où promener son chien à Marseille : 44 parcs ouverts, 21 fermés, la règle de chacun",
    intro: "La Ville de Marseille ouvre 44 parcs aux chiens. Dans 9 d'entre eux, votre chien court sans laisse sur tout ou partie du site, et 8 autres mènent à un espace canin. Le parc Borély et le parc du 26e centenaire leur sont fermés.",
    idealFor: "Utile pour un gardien qui découvre Marseille ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans les rues et dans les parcs ouverts aux chiens. Sans laisse : 9 parcs, sur tout ou partie du site, et les espaces canins.",
    leashRuleSource: "Ville de Marseille",
    sources: [
      { label: "Parcs et jardins du 8e arrondissement, Ville de Marseille (lu le 30 décembre 2026)", url: "https://www.marseille.fr/environnement/parcs-et-jardins-du-8e-arrondissement" },
      { label: "Parcs et jardins du 10e arrondissement, Ville de Marseille (lu le 30 décembre 2026)", url: "https://www.marseille.fr/environnement/parcs-et-jardins-du-10e-arrondissement" },
      { label: "Règlementation des plages, Ville de Marseille (lu le 30 décembre 2026)", url: "https://www.marseille.fr/index.php/mer/preservation-du-littoral/reglementation-des-plages" },
      { label: "Balades et randonnées, Parc national des Calanques (lu le 30 décembre 2026)", url: "https://www.calanques-parcnational.fr/fr/balades-et-randonnees-dans-les-calanques-de-marseille-cassis-la-ciotat" },
      { label: "Visiter Marseille avec un chien, Office de tourisme (lu le 30 décembre 2026)", url: "https://www.marseille-tourisme.com/organisez-votre-sejour/visiter-marseille-avec-un-chien/" },
    ],
    keyPoints: [
      "Dans les calanques : chien en laisse, sur les sentiers balisés. De juin à septembre, l'accès dépend du risque de feu du jour.",
      "À la plage : les plages de la Ville sont fermées aux chiens toute l'année.",
      "En métro, tram et bus : les petits chiens voyagent dans un sac, un panier ou une cage fermés, sur vos genoux.",
      "Chiens catégorisés : 2e catégorie en laisse et muselée, 1re catégorie interdite dans les parcs.",
    ],
    places: {},
  },

  "toulouse": {
    metaTitle: "Où promener son chien à Toulouse : parcs, laisse, métro",
    metaDescription: "50 espaces canins recensés par Toulouse, avec leur adresse et leur surface, 12 jardins et promenades en laisse, règles du métro et amende.",
    h1: "Où promener son chien à Toulouse : 50 espaces canins, leurs adresses et leurs surfaces",
    intro: "Toulouse recense 50 espaces canins, de quelques mètres carrés à plus de 900. Les deux plus grands, le parc de Bourrassol et le Jardin en Mouvement, datent de décembre 2025. En laisse, votre chien se promène aussi au Jardin Royal, à la Prairie des Filtres et au bord de la Garonne.",
    idealFor: "Utile pour un gardien qui découvre Toulouse ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui en ville, sous peine d'amende. Le chien court sans laisse dans les espaces canins clos.",
    leashRuleSource: "Toulouse Métropole",
    sources: [
      { label: "Caniparcs, données ouvertes de Toulouse Métropole, à jour du 27 décembre 2026 (lu le 30 décembre 2026)", url: "https://data.toulouse-metropole.fr/explore/dataset/caniparcs/" },
      { label: "Les animaux de compagnie, Toulouse Métropole (lu le 30 décembre 2026)", url: "https://metropole.toulouse.fr/mon-environnement/nature-et-climat/animal-dans-la-ville/les-animaux-de-compagnie" },
      { label: "Visiter Toulouse avec son chien, Toulouse Tourisme (lu le 30 décembre 2026)", url: "https://www.toulouse-tourisme.com/preparer-son-sejour/visiter-toulouse-avec-son-chien/" },
    ],
    keyPoints: [
      "En métro, tram et bus : seuls les petits chiens voyagent, portés dans les bras ou dans un sac.",
      "Déjections : 150 € d'amende pour un oubli.",
      "Chiens catégorisés : 1re catégorie exclue des jardins, 2e catégorie muselée.",
      "Apprendre : la mairie organise des cours d'éducation canine et des balades, gratuits, sur inscription.",
    ],
    places: {},
  },

  "montpellier": {
    metaTitle: "Où promener son chien à Montpellier : parcs, plages, tram",
    metaDescription: "6 000 m² pour courir au parc Méric, les autres parcs avec espace canin, les plages ouvertes aux chiens et leurs accès : les règles à Montpellier.",
    h1: "Où promener son chien à Montpellier : parcs avec espace canin, bords du Lez et plages",
    intro: "À Montpellier, le parc Méric offre 6 000 m² d'espace canin au bord du Lez, avec jeux, tables et bancs. Montcalm, Malbosc et le Mas Nouguier ont aussi le leur. Pour la mer, une portion de la plage de Carnon reçoit les chiens toute l'année.",
    idealFor: "Utile pour un gardien qui découvre Montpellier ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans la rue et dans les parcs. Le chien court sans laisse dans les espaces canins clos.",
    leashRuleSource: "Ville de Montpellier",
    sources: [
      { label: "Montpellier avec son chien, Office de tourisme (lu le 30 décembre 2026)", url: "https://www.montpellier-tourisme.fr/sejourner/nos-sejours/idees-sejours-et-week-ends/montpellier-dog-friendly-vacances-avec-mon-chien/" },
      { label: "Guide pratique Cœur animal, Ville de Montpellier (2023)", url: "https://www.montpellier.fr/sites/default/files/2024-12/Guide-pratique-coeur-animal-2023.pdf" },
      { label: "Cours collectifs gratuits d'éducation canine, Ville de Montpellier (lu le 30 décembre 2026)", url: "https://www.montpellier.fr/vie-quotidienne/vivre-ici/proteger-les-animaux/cours-collectifs-gratuits-d-education-canine" },
    ],
    keyPoints: [
      "À la plage : Carnon toute l'année entre les accès 66 et 67, Grand Travers entre les bornes 59 et 60, Aresquiers en laisse entre les accès 34 et 40.",
      "Plages fermées aux chiens : Palavas-les-Flots et Villeneuve-lès-Maguelone, même en laisse.",
      "En tram et bus : chien en laisse et muselé, petit animal dans un panier ou une cage fermés.",
      "Déjections : jusqu'à 135 € d'amende.",
      "Apprendre : 28 séances gratuites d'éducation canine à l'automne 2026, dans les parcs de la Ville.",
    ],
    places: {},
  },

  "strasbourg": {
    metaTitle: "Où promener son chien à Strasbourg : parcs, tram, règles",
    metaDescription: "17 espaces pour courir sans laisse à Strasbourg, avec leur surface, tram gratuit pour les chiens, bus fermés : les règles et les adresses.",
    h1: "Où promener son chien à Strasbourg : 17 espaces sans laisse et le tram gratuit",
    intro: "À Strasbourg, votre chien prend le tram gratuitement, en laisse et muselé s'il est trop grand pour un sac. La laisse est obligatoire dans toute la ville. Pour courir, 17 espaces clos l'attendent, dont un de 2 161 m² quai de la Bergerie.",
    idealFor: "Utile pour un gardien qui découvre Strasbourg ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui, dans toute la ville. Le chien court sans laisse dans les 17 espaces clos de la Ville.",
    leashRuleSource: "Ville et Eurométropole de Strasbourg",
    sources: [
      { label: "Les chiens, Ville et Eurométropole de Strasbourg (lu le 30 décembre 2026)", url: "https://www.strasbourg.eu/les-chiens" },
      { label: "Aires d'ébat, données ouvertes de Strasbourg, à jour du 19 octobre 2026 (lu le 30 décembre 2026)", url: "https://data.strasbourg.eu/explore/dataset/aires_ebat/" },
    ],
    keyPoints: [
      "En tram : gratuit pour les chiens depuis juillet 2023, hors 1re catégorie. Laisse et muselière si le chien dépasse d'un sac.",
      "En bus : les bus CTS sont fermés aux chiens.",
      "Déjections : 135 € d'amende. Sachets dans les toilettes publiques, les mairies de quartier et certains commerces.",
      "Épillets : inspectez le pelage après chaque balade, conseille la Ville. Les espaces clos sont entretenus.",
    ],
    places: {},
  },

  "bordeaux": {
    metaTitle: "Où promener son chien à Bordeaux : parcs, laisse, tram",
    metaDescription: "À Bordeaux, le chien en laisse entre dans tous les espaces verts. 19 espaces pour courir sans laisse, avec leurs surfaces, tram et amendes.",
    h1: "Où promener son chien à Bordeaux : tous les espaces verts en laisse, 19 parcs à chiens",
    intro: "À Bordeaux, votre chien en laisse entre dans tous les espaces verts, hors cimetières, aires de jeux et espaces réservés aux enfants. Il court sans laisse dans 19 parcs à chiens, 11 881 m² au total. Le plus grand se trouve au parc Rivière.",
    idealFor: "Utile pour un gardien qui découvre Bordeaux ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans tous les espaces verts, dans les allées. Le chien court sans laisse dans les parcs à chiens et les allées qui lui sont réservées.",
    leashRuleSource: "Ville de Bordeaux",
    sources: [
      { label: "Les chiens dans la vie urbaine, Ville de Bordeaux (lu le 30 décembre 2026)", url: "https://www.bordeaux.fr/le-mag/les-chiens-dans-la-vie-urbaine-comment-harmoniser-notre-cohabitation" },
      { label: "Espaces canins, données ouvertes de Bordeaux Métropole, à jour du 29 décembre 2026 (lu le 30 décembre 2026)", url: "https://datahub.bordeaux-metropole.fr/explore/dataset/ec_topo_surf_entretien_s/" },
      { label: "Les animaux autorisés sur le réseau, TBM (lu le 30 décembre 2026)", url: "https://aide.infotbm.com/?question=animaux-autorises-sur-reseau-tbm" },
    ],
    keyPoints: [
      "En tram et bus : chien admis en laisse, hors 1re et 2e catégories. Petit animal dans un panier, un sac ou une cage.",
      "Dans les parcs : allées ouvertes aux chiens, pelouses et massifs réservés.",
      "Lieux fermés aux chiens : cimetières, aires de jeux et espaces réservés aux enfants.",
      "Déjections : 35 € d'amende.",
    ],
    places: {},
  },

  "lille": {
    metaTitle: "Où promener son chien à Lille : parcs à chiens, métro",
    metaDescription: "10 parcs à chiens à Lille, Lomme et Hellemmes, quartier par quartier, règle de laisse dans les jardins, métro et amende : les réponses sourcées.",
    h1: "Où promener son chien à Lille : dix parcs à chiens, quartier par quartier",
    intro: "À Lille, dix parcs à chiens permettent de courir sans laisse, de la Citadelle aux Dondaines, avec deux adresses à Lomme et une à Hellemmes. Dans les parcs et jardins sans aire de jeux, votre chien est en général admis en laisse : le panneau d'entrée le confirme.",
    idealFor: "Utile pour un gardien qui découvre Lille ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans les parcs et jardins qui admettent les chiens. Le chien court sans laisse dans les dix parcs à chiens.",
    leashRuleSource: "Ville de Lille",
    sources: [
      { label: "Accueillir un chien en ville, Ville de Lille (lu le 30 décembre 2026)", url: "https://www.lille.fr/Nature-a-Lille/Bien-etre-animal/Accueillir-un-chien-en-ville" },
      { label: "Règlement du métro et du tramway, Ilévia (lu le 30 décembre 2026)", url: "https://media.ilevia.fr/prod-cms/docs-utiles/reglements/ru-tramway.pdf" },
    ],
    keyPoints: [
      "En métro, tram et bus : seuls les petits animaux voyagent, dans un panier, un sac ou une cage fermés.",
      "Dans les jardins : laisse, et panneau d'entrée à lire quand il y a une aire de jeux.",
      "Chiens de 2e catégorie : admis dans les parcs à chiens avec une muselière.",
      "Déjections : 135 € d'amende.",
    ],
    places: {},
  },

  "le-havre": {
    metaTitle: "Où promener son chien au Havre : plage, parcs, laisse",
    metaDescription: "Plage du Havre fermée aux chiens d'avril à septembre, 3 parcs à chiens et leurs horaires, forêt de Montgeon, Rouelles : les règles sourcées.",
    h1: "Où promener son chien au Havre : la plage selon la saison, les parcs toute l'année",
    intro: "Au Havre, votre chien se baigne à la plage d'octobre à mars. Du 1er avril au 30 septembre, elle lui est fermée et la digue-promenade lui reste ouverte, en laisse. Toute l'année, il court sans laisse dans trois parcs à chiens, dont un de 4 000 m² dans la forêt de Montgeon.",
    idealFor: "Utile pour un gardien qui découvre Le Havre ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui sur le domaine public. Le chien court sans laisse dans les trois parcs à chiens.",
    leashRuleSource: "Ville du Havre",
    sources: [
      { label: "Les animaux de compagnie, les activités à faire, Ville du Havre (lu le 30 décembre 2026)", url: "https://lehavre.fr/services-au-quotidien/cadre-de-vie/animal-en-ville/les-animaux-de-compagnie/les-activites-faire" },
    ],
    keyPoints: [
      "À la plage : baignade du 1er octobre au 31 mars. D'avril à septembre, galets, jardins et rivage sont fermés aux chiens.",
      "Parcs à chiens : ouverts de 9 h à 20 h d'avril à septembre, de 9 h à 17 h d'octobre à mars.",
      "En bus et tram : chien en laisse et muselé sur le réseau LiA.",
      "Chiens de 2e catégorie : en laisse et muselés dans les parcs, exclus des parcs à chiens.",
    ],
    places: {},
  },

  "dijon": {
    metaTitle: "Où promener son chien à Dijon : parcs, lac Kir, laisse",
    metaDescription: "Tous les parcs de Dijon en laisse, 13 enclos pour courir, un espace d'agility de 1 000 m², baignade au lac Kir : les règles et les adresses.",
    h1: "Où promener son chien à Dijon : tous les parcs en laisse, 13 enclos et le lac Kir",
    intro: "À Dijon, tous les parcs accueillent votre chien en laisse. La Ville entretient 13 enclos où il court librement, et un espace de 1 000 m² avec parcours d'agility au parc de la Toison d'Or. La coulée verte mène au lac Kir, où il peut se baigner.",
    idealFor: "Utile pour un gardien qui découvre Dijon ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui, sur la voie publique et dans tous les parcs. Le chien court sans laisse dans les 13 enclos et au parc de la Toison d'Or.",
    leashRuleSource: "Ville de Dijon",
    sources: [
      { label: "Dijon mère poule pour ses animaux, Ville de Dijon (lu le 30 décembre 2026)", url: "https://www.dijon.fr/dijon-a-votre-service/nature-et-animaux/dijon-mere-poule-pour-ses-animaux/" },
      { label: "Déjections canines, Ville de Dijon (lu le 30 décembre 2026)", url: "https://www.dijon.fr/dijon-a-votre-service/proprete/dejections-canines/" },
      { label: "Dijon avec son chien, Office de tourisme (lu le 30 décembre 2026)", url: "https://www.destinationdijon.com/sejourner/nos-idees-sejour/dijon-avec-son-chien/" },
      { label: "Règlement d'usage du réseau, Divia (lu le 30 décembre 2026)", url: "https://information.divia.fr/informations-legales/reglement-dusage" },
    ],
    keyPoints: [
      "En tram et bus : seuls les petits animaux voyagent, dans un sac, un panier, une poussette ou une cage fermés, sur vos genoux.",
      "Baignade : possible au lac Kir. Les bassins publics sont fermés aux chiens.",
      "Déjections : ramassage obligatoire partout, 144 totems de sacs dans la ville.",
      "Chiens catégorisés : muselière obligatoire pendant la sortie.",
    ],
    places: {},
  },

  "angers": {
    metaTitle: "Où promener son chien à Angers : parcs à chiens, laisse",
    metaDescription: "5 parcs à chiens à Angers, de 200 à 3 000 m², laisse de moins de 2 mètres dans les jardins, bus et tram : les règles et les adresses sourcées.",
    h1: "Où promener son chien à Angers : cinq parcs à chiens, de Balzac à Saint-Serge",
    intro: "À Angers, cinq parcs à chiens permettent de courir sans laisse. Le plus grand, 3 000 m², se trouve dans le nouveau parc Saint-Serge. Dans les autres parcs et jardins, votre chien se promène avec une laisse de moins de 2 mètres.",
    idealFor: "Utile pour un gardien qui découvre Angers ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui, laisse de moins de 2 mètres dans les parcs et jardins. Le chien court sans laisse dans les cinq espaces de la Ville.",
    leashRuleSource: "Ville d'Angers",
    sources: [
      { label: "Espaces canins de liberté, Ville d'Angers (lu le 30 décembre 2026)", url: "https://www.angers.fr/vivre-a-angers/la-nature-a-angers/les-parcs-et-jardins-publics/patrimoine/espaces-canins-de-liberte/index.html" },
      { label: "Règlement des parcs et jardins, arrêté 2013-24, Ville d'Angers (lu le 30 décembre 2026)", url: "https://www.angers.fr/vivre-a-angers/la-nature-a-angers/les-parcs-et-jardins-publics/reglement-des-parcs-et-jardins/index.html" },
      { label: "Règlement d'usage dans les transports 2026, Irigo", url: "https://files.irigo.fr/s3fs-public/fichiers/documents/R%C3%A8glement%20d'usage%20dans%20les%20transports%20-%202026.pdf?VersionId=P2unWfIFgZrzMXL97hHHWIfWShLTeCSI" },
    ],
    keyPoints: [
      "Dans les parcs à chiens : chiens vaccinés, vermifugés et sociables, dix au plus dans les grands espaces, jeux de balle interdits.",
      "Lieux fermés aux chiens : aires de jeux, plans d'eau de baignade et plans d'eau décoratifs.",
      "En tram et bus : seuls les petits animaux voyagent, dans un panier.",
      "Chiens catégorisés : exclus des parcs à chiens.",
    ],
    places: {},
  },
};
