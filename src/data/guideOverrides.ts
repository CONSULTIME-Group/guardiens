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
    metaTitle: "Que faire à Lyon avec son chien : cinq sorties, les règles",
    metaDescription: "Cinq sorties avec son chien à Lyon et dans les monts d'Or : départ, durée, règle de laisse. Où il court, où il n'entre pas, le ticket TCL.",
    h1: "Que faire à Lyon avec son chien",
    intro: "Cinq sorties, du parc canin de Fourvière aux sentiers des monts d'Or.",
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
      { label: "Le parc canin de la Visitation à Fourvière, Le Bonbon (5 octobre 2026)", url: "https://www.lebonbon.fr/lyon/good-news/immense-parc-chiens-3000-m%C2%B2-vue-lyon-fourviere/" },
      { label: "Tour du parc de la Tête d'Or, 3,6 km, fiche Decathlon Outdoor (lue le 1er janvier 2027)", url: "https://www.decathlon-outdoor.com/fr-fr/explore/france/parc-de-la-tete-d-or-et-ses-allees-magiques-5fb3b14388937" },
      { label: "Cinq randonnées dans les monts d'Or, ONLYLYON Tourisme (lu le 1er janvier 2027)", url: "https://www.visiterlyon.com/decouvrir/la-metropole/5-randonnees-dans-les-monts-d-or" },
      { label: "Ruisseau du Ribes, carte de randonnée, Grand Lyon", url: "https://www.grandlyon.com/fileadmin/user_upload/media/pdf/environnement/rando/carte-rando-1/marcy_rando_ruisseau-ribes.pdf" },
      { label: "Plan du domaine de Lacroix-Laval, Grand Lyon", url: "https://www.grandlyon.com/fileadmin/user_upload/media/pdf/environnement/parcs/2020_domainelacroixlaval_plan.pdf" },
      { label: "Mont Thou et mont Cindre, carte de randonnée, Grand Lyon", url: "https://www.grandlyon.com/fileadmin/user_upload/media/pdf/environnement/rando/carte-rando-2/saint-cyr_rando_mont-thou-mont-cindre.pdf" },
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
  // Lot GVIL13 (01/01/2027) : passé au gabarit des grandes villes, arrêtés de la Ville relus.
  annecy: {
    metaTitle: "Où promener son chien à Annecy : cinq sorties, les règles",
    metaDescription: "Cinq sorties avec son chien autour du lac d'Annecy, avec le départ, la durée et la règle de laisse. Où il peut courir, nager, et les lieux fermés.",
    h1: "Où promener son chien à Annecy",
    intro: "Cinq sorties, de la pause de vingt minutes à la demi-journée en forêt.",
    idealFor: "Utile pour un gardien qui découvre Annecy ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui en ville et sur les rives du lac, toute l'année. Dans les espaces naturels de la commune, la laisse, de 2 mètres au plus, est obligatoire hors des chemins ; du 15 avril au 30 juin, elle l'est partout, chemins compris. Le chien court sans laisse au caniparc du Colovry.",
    leashRuleSource: "Ville d'Annecy, arrêtés CN-2025-281 et CN-2024-1562",
    sources: [
      { label: "Arrêté CN-2025-281 sur les espaces naturels, article 8 et cartes, Ville d'Annecy (lu le 1er janvier 2027)", url: "https://www.annecy.fr/fileadmin/mediatheque_annecy/Actes_administratifs/Arretes-municipaux/2025/2025_juillet/CN_2025_281.pdf" },
      { label: "Arrêté CN-2024-1562 sur les rives du lac, article 12, Ville d'Annecy (lu le 1er janvier 2027)", url: "https://www.annecy.fr/api/fileadmin/mediatheque_annecy/Mon_quotidien/Tranquilit%C3%A9_et_s%C3%A9curit%C3%A9/Arr%C3%AAt%C3%A9_municipal_rives_du_lac.pdf" },
      { label: "Vivre en ville avec les animaux, Ville d'Annecy (page du 5 août 2024)", url: "https://www.annecy.fr/quotidien/environnement/vivre-en-ville-avec-les-animaux" },
      { label: "Règlement du parc du Haras CN-2026-564, Ville d'Annecy", url: "https://www.annecy.fr/api/fileadmin/mediatheque_annecy/Ma_ville/Grands_projets/CN_2026_564.pdf" },
      { label: "Troupeaux du Semnoz, dossier des écogardes, Grand Annecy", url: "https://www.grandannecy.fr/fileadmin/mediatheque/kiosque/Espace_presse/DP_ecogardes_Semnoz.pdf" },
      { label: "Règlement des bus et cars Sibra (juillet 2026)", url: "https://www.sibra.fr/app/uploads/2026/07/Reglement_BUS_CARS_CGV_01072026_3.pdf" },
      { label: "Que faire au lac d'Annecy avec un chien, Lac Annecy Tourisme (28 juillet 2026)", url: "https://www.lac-annecy.com/idees-de-sejour/que-faire-au-lac-d-annecy-avec-un-chien/" },
      { label: "Dépliant du Roc de Chère, Conservatoire d'espaces naturels", url: "https://www.cen-haute-savoie.org/wp-content/uploads/2025/11/depliant-roc-de-chere.pdf" },
      { label: "Réserve naturelle du Bout du Lac (lu le 17 octobre 2026)", url: "https://rando.nature-haute-savoie.fr/trek/1037-La-reserve-naturelle-du-Bout-du-Lac-d-Annecy" },
      { label: "Plages de Doussard, office des Sources du lac d'Annecy", url: "https://www.sources-lac-annecy.com/decouvrir/la-destination/doussard/plages/" },
      { label: "Roc de Chère, boucle de 5,7 km, Conservatoire d'espaces naturels de Haute-Savoie (lu le 1er janvier 2027)", url: "https://rando.nature-haute-savoie.fr/trek/1034-Roc-de-Chere-%3A-une-foret-pleine-de-vie" },
      { label: "Promenade du Thiou, fiche de randonnée Visorando (lue le 1er janvier 2027)", url: "https://www.visorando.com/randonnee-promenade-du-thiou/" },
      { label: "Vallon de Sainte-Catherine par Vovray, fiche Altitude Rando (mise à jour le 6 octobre 2026)", url: "https://www.altituderando.com/Le-vallon-de-Sainte-Catherine-par-Vovray" },
    ],
    keyPoints: [
      "Au printemps : du 15 avril au 30 juin, laisse partout, chemins de forêt compris, le temps des naissances et des nids.",
      "Le reste de l'année : sans laisse sur les chemins de la forêt communale et sur quatre prairies, à moins de 100 mètres de vous et au rappel.",
      "Baignade : interdite aux chiens sur les rives d'Annecy. À Doussard, au bout du lac, la plage de Glière les accepte.",
      "Bus Sibra : petit chien en panier fermé. Les autres en laisse et muselés, selon l'affluence, avec l'accord du conducteur.",
      "Propreté : ramassage obligatoire, 225 distributeurs de sacs gratuits et 28 canisites en ville.",
    ],
    places: {
      "8b27289a-b792-43f5-a49e-c152985b9c1d": { tips: COMMERCIAL_TIP },
      "7594bb90-bc3d-418e-903b-d268f27caae9": { tips: COMMERCIAL_TIP },
      "623425b5-9848-4739-83fb-d61d59c52244": { tips: COMMERCIAL_TIP },
      "8ad7e157-1cc2-432a-bdce-9a61b074a221": { tips: COMMERCIAL_TIP },
      "d56e8e12-dd77-4b94-aa8f-54f205259b61": { tips: COMMERCIAL_TIP },
      "9ca58d24-0748-450d-a1f0-7def16121898": { tips: COMMERCIAL_TIP },
    },
  },

  rennes: {
    metaTitle: "Où promener son chien à Rennes : cinq sorties, les règles",
    metaDescription: "Cinq sorties avec son chien à Rennes, du Thabor à la baie du Mont-Saint-Michel : départ, durée, règle de laisse, et les lieux fermés.",
    h1: "Où promener son chien à Rennes",
    intro: "Cinq sorties, entre prairies, étangs et grande plage de sable.",
    idealFor: "Utile pour un gardien qui découvre Rennes ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans les parcs et jardins, sauf dans les espaces canins où la laisse n'est pas obligatoire.",
    leashRuleSource: "Ville et Rennes Métropole",
    sources: [
      { label: "Animaux en ville : tout ce qu'il faut savoir, Rennes Métropole (lu le 30 décembre 2026)", url: "https://environnement-sante.metropole.rennes.fr/animaux-en-ville-tout-ce-qu-il-faut-savoir/" },
      { label: "Carte des espaces canins, Rennes Métropole (lu le 30 décembre 2026)", url: "https://mviewer.sig.rennesmetropole.fr/?config=apps/site_internet/canisite.xml&mode=u" },
      { label: "Prairies Saint-Martin et parc des Tanneurs, fiche Decathlon Outdoor (lu le 1er janvier 2027)", url: "https://www.decathlon-outdoor.com/fr-fr/explore/france/prairies-desaint-martin-et-parc-des-tanneurs-66128a0261efb" },
      { label: "Étangs des Maffrais, fiche Visorando (lu le 1er janvier 2027)", url: "https://www.visorando.com/en/walk-au-nord-des-etangs-des-maffrais-dans-la-/" },
      { label: "Chiens en forêt, Service-Public (lu le 1er janvier 2027)", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F35062" },
      { label: "Étangs d'Apigné et bords de Vilaine, fiche Visorando (lu le 1er janvier 2027)", url: "https://www.visorando.com/randonnee-etangs-d-apigne-et-bords-de-vilaine/" },
      { label: "Tour du grand étang d'Apigné, Ille-et-Vilaine (lu le 1er janvier 2027)", url: "https://cdt35.media.tourinsoft.eu/upload/BR-2---Le-Tour-du-Grand-Etang-d-Apigne---Rennes.pdf" },
      { label: "Plage de Cherrueix, Tourisme Bretagne (lu le 1er janvier 2027)", url: "https://www.tourismebretagne.com/preparer-mon-sejour/bouger-visiter/toutes-les-activites/plage-de-cherrueix-cherrueix-fr-1994124/" },
      { label: "Plage de la Grève à Hirel, Tourisme Bretagne (lu le 1er janvier 2027)", url: "https://www.tourismebretagne.com/offres/plage-de-la-greve-hirel-fr-1994498/" },
      { label: "Plages de Saint-Malo et chiens, TVR, septembre 2026 (lu le 1er janvier 2027)", url: "https://www.tvr.bzh/article/d5dd265-plages-interdites-laisse-obligatoire" },
      { label: "Conditions et horaires, V2TU Rennes (lu le 1er janvier 2027)", url: "https://veterinaires2touteurgence.com/wp-content/uploads/2025/07/CGF-V2TU-RENNES.pdf" },
    ],
    keyPoints: [
      "Espaces canins libres : grands et clos, pour courir et jouer, laisse facultative.",
      "Petits espaces canins : jusqu'à 100 m², surtout pour les besoins et les petits chiens.",
      "Déjections : à ramasser partout, espaces canins compris.",
      "Apprendre : séances gratuites d'éducation canine sur inscription, prochaine date le 6 mars 2027.",
    ],
    places: {},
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
    intro: "À Nice, deux plages accueillent les chiens toute l'année, La Lanterne et Lenval, et 14 aires d'ébats leur permettent de courir sans laisse. Sept sont ouvertes jour et nuit. En laisse, votre chien entre dans les parcs de la Ville, sauf quelques jardins comme le parc Phœnix.",
    idealFor: "Utile pour un gardien qui découvre Nice ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui sur la voie publique et dans les parcs, sur les cheminements. Sans laisse : les 14 aires d'ébats.",
    leashRuleSource: "Ville de Nice",
    sources: [
      { label: "Avoir un chien en ville, Ville de Nice (page mise à jour le 5 octobre 2026)", url: "https://www.nice.fr/avoir-un-chien-en-ville/" },
      { label: "Parc Phœnix, Office de tourisme Nice Côte d'Azur (lu le 30 décembre 2026)", url: "https://www.explorenicecotedazur.com/culture/parc-phoenix/" },
    ],
    keyPoints: [
      "À la plage : La Lanterne (400 promenade des Anglais, derrière le port de Carras) et Lenval (n° 137 à 147), toute l'année.",
      "En tram : tous les chiens voyagent gratuitement, en laisse et muselés.",
      "En bus : petits chiens seulement, gratuitement, dans un panier ou un sac.",
      "Dans les parcs : pelouses, massifs, bassins et aires de jeux fermés aux chiens. 1re catégorie exclue, 2e catégorie muselée.",
      "Déjections : sacs gratuits aux distributeurs, dans les parcs et à l'entrée des aires d'ébats.",
    ],
    places: {},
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
    intro: "À Thonon-les-Bains, un chien tenu en laisse est accepté dans les parcs et jardins, selon le guide 2024 de l'office de tourisme. Au bord du lac, la plage de la Pinède et l'arboretum de Ripaille sont interdits aux chiens, comme la réserve naturelle du delta de la Dranse, même en laisse.",
    idealFor: "Utile pour un gardien qui découvre Thonon-les-Bains ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Dans les parcs et jardins de Thonon-les-Bains, le chien est accepté en laisse, selon le guide 2024 de l'office de tourisme. L'affichage à l'entrée fait foi, car une règle peut changer. En ville, le règlement sanitaire départemental prévoit en général la laisse sur la voie publique.",
    leashRuleSource: "Office de tourisme de Thonon, guide 2024, et affichage sur place",
    sources: [
      { label: "Le Léman avec son chien, Thonon Léman Tourisme", url: "https://www.thonon-leman-tourisme.com/organiser-son-sejour/informations-utiles/avec-mon-chien/" },
      { label: "Plage de la Pinède, Haute-Savoie Mont Blanc Tourisme", url: "https://hautesavoiemontblanc-tourisme.com/offres/plage-de-la-pinede-thonon-les-bains-fr-5833787/" },
      { label: "Arboretum de Ripaille, Haute-Savoie Mont Blanc Tourisme", url: "https://hautesavoiemontblanc-tourisme.com/offres/arboretum-de-ripaille-thonon-les-bains-fr-5887597/" },
      { label: "Réserve naturelle du delta de la Dranse, Asters CEN Haute-Savoie", url: "https://www.cen-haute-savoie.org/wp-content/uploads/2025/11/depliant-delta-de-la-dranse.pdf" },
      { label: "Peut-on promener son chien sans laisse ?, Service-Public.fr", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F35062" },
    ],
    keyPoints: [
      "Parcs et jardins de la ville : chien accepté en laisse, selon le guide 2024 de l'office de tourisme.",
      "Se baigner avec son chien : à Sciez toute l'année, dans l'espace réservé ; à Messery, site de la pointe, de 19 h à 8 h, du 1er mai au 30 septembre ; à Chens-sur-Léman, plage de Beauregard, de 20 h à 9 h.",
      "Fermés aux chiens : la plage de la Pinède, l'arboretum de Ripaille et la réserve du delta de la Dranse, à Publier, même en laisse.",
      "Marcher en forêt : les Bois de Ville, au-dessus de Thonon, conseillés par l'office de tourisme.",
      "En forêt, du 15 avril au 30 juin : chien en laisse hors des allées forestières (règle nationale).",
    ],
    places: {
      "c70c9b2b-ea2a-4ebf-ad1c-f332336a08f7": {
        description: "Parc du centre-ville, ouvert aux chiens en laisse selon le guide 2024 de l'office de tourisme.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: null,
      },
      "79635c0b-fa02-40e9-99a1-c85571d4d862": {
        description: "Parc du centre-ville, ouvert aux chiens en laisse selon le guide 2024 de l'office de tourisme.",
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
    metaTitle: "Où promener son chien à Paris : cinq sorties, les règles",
    metaDescription: "Cinq sorties avec son chien à Paris, de l'espace canin de quartier au tour des lacs de Vincennes : départ, durée, laisse, et les lieux fermés.",
    h1: "Où promener son chien à Paris",
    intro: "Cinq sorties, du jardin de quartier aux grands bois.",
    idealFor: "Utile pour un gardien qui découvre Paris ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans l'espace public et dans les espaces verts ouverts aux chiens, allées seulement. Sans laisse : les 45 espaces canins et les espaces de liberté des bois de Boulogne et de Vincennes.",
    leashRuleSource: "Ville de Paris",
    sources: [
      { label: "Les chiens à Paris, Ville de Paris (page mise à jour le 2 septembre 2026)", url: "https://www.paris.fr/pages/les-chiens-a-paris-33527" },
      { label: "Carte des espaces canins, Ville de Paris (lu le 30 décembre 2026)", url: "https://experience.arcgis.com/experience/b97f6ff57f3c4d8b99db4b60c49461df" },
      { label: "Règlement des bois de Boulogne et de Vincennes, Ville de Paris (2024)", url: "https://cdn.paris.fr/paris/2024/02/01/reglement_bois-nzcF.pdf" },
      { label: "La Coulée verte René-Dumont, Ville de Paris (lu le 1er janvier 2027)", url: "https://www.paris.fr/pages/la-coulee-verte-rene-dumont-l-endroit-ideal-pour-une-rando-urbaine-36101" },
      { label: "Un tour au bois de Boulogne, fiche Visorando (lue le 1er janvier 2027)", url: "https://www.visorando.com/randonnee-un-tour-au-bois-de-boulogne/" },
      { label: "Lacs et ruisseaux au bois de Vincennes, fiche Visorando (lue le 1er janvier 2027)", url: "https://www.visorando.com/randonnee-lacs-et-ruisseaux-au-bois-de-vincennes/" },
      { label: "Urgences de l'hôpital des animaux de compagnie, École vétérinaire d'Alfort (lu le 1er janvier 2027)", url: "https://www.vet-alfort.fr" },
    ],
    keyPoints: [
      "En métro et RER : petits chiens gratuits dans un sac, grands chiens en laisse et muselés.",
      "En Transilien : grand chien avec un billet à tarif réduit.",
      "Lieux fermés aux chiens : Petite Ceinture et cimetières, où seuls les chiens guides et d'assistance entrent.",
      "Déjections : 135 € d'amende quand elles restent sur la voie publique.",
      "Maison de l'animal en ville : au parc de Bercy, la première semaine de chaque mois.",
    ],
    places: {},
  },

  nantes: {
    metaTitle: "Où promener son chien à Nantes : cinq sorties, les règles",
    metaDescription: "Cinq sorties avec son chien à Nantes, du parc de Procé aux plages de Saint-Nazaire : départ, durée, règle de laisse, et les lieux fermés.",
    h1: "Où promener son chien à Nantes",
    intro: "Cinq sorties, au fil des rivières, en forêt et à la mer.",
    idealFor: "Utile pour un gardien qui découvre Nantes ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans les parcs ouverts aux chiens : laisse de 1,50 m au plus dans les espaces verts clos et fréquentés, longe de 3 m et plus accrochée au harnais dans les espaces ouverts ou aux heures calmes. Sans laisse : les 12 caniparcs.",
    leashRuleSource: "Nantes Métropole",
    sources: [
      { label: "Promener son chien à Nantes, Nantes Métropole (page mise à jour le 19 novembre 2026)", url: "https://metropole.nantes.fr/mes-services-mon-quotidien/promener-son-chien-a-nantes" },
      { label: "Où promener son chien à Nantes, carte 2026, Ville de Nantes (lu le 30 décembre 2026)", url: "https://medias-metropole.nantes.fr/s3fs-public/documents/2025-11/Carte-ou-promener-son-chien-dans-les-parcs.pdf" },
      { label: "La place des chiens dans les transports, Nantes Métropole (juin 2024)", url: "https://metropole.nantes.fr/actualites/la-place-des-chiens-dans-les-transports-debattue-au-conseil-municipal" },
      { label: "Parc de Procé, Nantes Métropole (lu le 1er janvier 2027)", url: "https://metropole.nantes.fr/lieu/parc-de-proce" },
      { label: "La forêt de Touffou, Département de Loire-Atlantique (lu le 1er janvier 2027)", url: "https://www.loire-atlantique.fr/44/nature-balades/la-foret-de-touffou/c_1387104" },
      { label: "Forêt de Touffou, fiche Decathlon Outdoor (lu le 1er janvier 2027)", url: "https://www.decathlon-outdoor.com/fr-fr/explore/france/foret-de-touffou-651847cf33b8f" },
      { label: "Cens, Erdre et Gesvres, fiche Visorando (lu le 1er janvier 2027)", url: "https://www.visorando.com/en/walk-cens-erdre-and-gesvres-three-streams-of-/" },
      { label: "La Sèvre, ses coteaux et moulins, fiche Visorando (lu le 1er janvier 2027)", url: "https://www.visorando.com/randonnee-la-sevre-ses-coteaux-et-moulins-entre-ve/" },
      { label: "Chiens sur les plages, Saint-Nazaire Tourisme (lu le 1er janvier 2027)", url: "https://www.saint-nazaire-tourisme.uk/plan-my-stay/plan-your-trip/dog-friendly-holidays/" },
      { label: "Urgences, centre vétérinaire Oniris (lu le 1er janvier 2027)", url: "https://chuv.oniris-nantes.fr/animaux-de-compagnie/urgences" },
    ],
    keyPoints: [
      "En tram et bus : seuls les petits chiens voyagent, dans un sac, un panier ou une cage fermés, sur vos genoux.",
      "Longueur de laisse : 1,50 m au plus dans les parcs clos et fréquentés, longe de 3 m et plus ailleurs ou aux heures calmes.",
      "Aires de jeux : chiens à l'extérieur des espaces verts qui ont une aire de jeux non clôturée, un jardin d'enfants ou une pataugeoire.",
      "Déjections : 248 distributeurs de sacs, 35 € d'amende pour un oubli.",
    ],
    places: {},
  },

  chambery: {
    metaTitle: "Où promener son chien à Chambéry : parcs, balades, règles",
    metaDescription: "Laisse obligatoire dans les parcs de la Ville, Verney et Buisson-Rond compris, espace canin, chemins de promenade : sortir avec un chien à Chambéry.",
    h1: "Où promener son chien à Chambéry : parcs, balades et règles",
    intro: "À Chambéry, le chien se tient en laisse dans tous les parcs et jardins de la Ville, et certaines zones lui sont fermées. Le Verney, Buisson-Rond, le parc des Monts ou le Clos Savoiroux suivent la même règle. Ailleurs, le chien reste sous la surveillance de son maître, à portée de voix.",
    idealFor: "Utile pour un gardien qui découvre Chambéry ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Laisse obligatoire dans les parcs et jardins de la Ville, où certaines zones sont interdites aux chiens. Ailleurs, le chien reste sous la surveillance effective de son maître (cadre national).",
    leashRuleSource: "Ville de Chambéry, page Parcs et jardins",
    sources: [
      { label: "Parcs et jardins, Ville de Chambéry (page lue le 30 décembre 2026)", url: "https://www.chambery.fr/382-parcs-et-jardins-chamberiens.htm" },
      { label: "Peut-on promener son chien sans laisse ? Service-Public.fr (fiche F35062)", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F35062" },
      { label: "Sites de propreté canine, Ville de Chambéry (jeu de données mis à jour le 9 décembre 2022)", url: "https://www.data.gouv.fr/datasets/sites-de-proprete-canine-chambery" },
    ],
    keyPoints: [
      "Parcs et jardins de la Ville : laisse obligatoire, et certaines zones interdites aux chiens, signalées sur place.",
      "Divagation : un chien hors de portée de voix, ou à plus de 100 mètres de son maître, est considéré comme divaguant (cadre national).",
      "Catégories : chiens de 1re et de 2e catégorie tenus en laisse par une personne majeure et muselés sur la voie publique (cadre national).",
      "Propreté : la Ville recense des canisites et des distributeurs de sacs (jeu de données de décembre 2022).",
    ],
    places: {
      "6a81429f-f55c-49eb-a8bd-d2403e26c745": {
        description: "Espace canin référencé dans OpenStreetMap. Règles et horaires sur l'affichage à l'entrée.",
        tips: "L'affichage à l'entrée fait foi.",
        dogs_welcome: true,
        leash_required: null,
      },
      "aa7911be-5857-4003-a364-f32e9ef071c7": {
        description: "Parc de la ville. Laisse obligatoire dans les parcs de Chambéry, zones interdites signalées sur place.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: null,
      },
      "e3448f40-17d3-4cac-87f6-b9d762a0e2b9": {
        description: "Parc de la ville. Laisse obligatoire dans les parcs de Chambéry, zones interdites signalées sur place.",
        tips: "L'affichage à l'entrée fait foi.",
        leash_required: null,
      },
      "e3ea6d73-cad0-4b3e-a1aa-00b4d52bfd0d": {
        description: "Parc de la ville. Laisse obligatoire dans les parcs de Chambéry, zones interdites signalées sur place.",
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
    metaTitle: "Où promener son chien à Marseille : cinq sorties, les règles",
    metaDescription: "Cinq sorties avec son chien à Marseille, du parc Pastré au Frioul et aux Calanques : départ, durée, règle de laisse, et les lieux fermés.",
    h1: "Où promener son chien à Marseille",
    intro: "Cinq sorties, entre les pins, les îles et les Calanques.",
    idealFor: "Utile pour un gardien qui découvre Marseille ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans les rues et dans les parcs ouverts aux chiens. Sans laisse : 9 parcs, sur tout ou partie du site, et les espaces canins.",
    leashRuleSource: "Ville de Marseille",
    sources: [
      { label: "Parcs et jardins du 8e arrondissement, Ville de Marseille (lu le 30 décembre 2026)", url: "https://www.marseille.fr/environnement/parcs-et-jardins-du-8e-arrondissement" },
      { label: "Parcs et jardins du 10e arrondissement, Ville de Marseille (lu le 30 décembre 2026)", url: "https://www.marseille.fr/environnement/parcs-et-jardins-du-10e-arrondissement" },
      { label: "Règlementation des plages, Ville de Marseille (lu le 30 décembre 2026)", url: "https://www.marseille.fr/index.php/mer/preservation-du-littoral/reglementation-des-plages" },
      { label: "Balades et randonnées, Parc national des Calanques (lu le 30 décembre 2026)", url: "https://www.calanques-parcnational.fr/fr/balades-et-randonnees-dans-les-calanques-de-marseille-cassis-la-ciotat" },
      { label: "Visiter Marseille avec un chien, Office de tourisme (lu le 30 décembre 2026)", url: "https://www.marseille-tourisme.com/organisez-votre-sejour/visiter-marseille-avec-un-chien/" },
      { label: "Pomègues, sentier du Frioul, Office de tourisme (lu le 1er janvier 2027)", url: "https://www.marseille-tourisme.com/decouvrez-marseille/calanques-plages-et-nature/randonnees/randonnee-au-frioul-sur-lile-de-pomegues-marseille-7eme-fr-3617685/" },
      { label: "Bateau Frioul If, animaux acceptés, Office de tourisme (lu le 1er janvier 2027)", url: "https://www.marseille-tourisme.com/offres/rtm-le-bateau-frioul-if-marseille-1er-fr-3381842/" },
      { label: "De la Madrague de Montredon à Callelongue, fiche Visorando (lue le 1er janvier 2027)", url: "https://www.visorando.com/randonnee-de-la-madrague-de-montredon-a-la-calanqu/" },
      { label: "Pastré, sommet de Marseilleveyre et Samena, Office de tourisme (lu le 1er janvier 2027)", url: "https://www.marseille-tourisme.com/decouvrez-marseille/calanques-plages-et-nature/randonnees/randonnee-campagne-pastre-sommet-de-marseilleveyre-et-samena-marseille-8eme-fr-3503540/" },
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
    metaTitle: "Où promener son chien à Toulouse : cinq sorties, les règles",
    metaDescription: "Cinq sorties avec son chien à Toulouse, de la Prairie des Filtres à la forêt de Bouconne : départ, durée, règle de laisse, et les lieux fermés.",
    h1: "Où promener son chien à Toulouse",
    intro: "Cinq sorties, au bord de la Garonne, sur les coteaux et en forêt.",
    idealFor: "Utile pour un gardien qui découvre Toulouse ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui en ville, sous peine d'amende. Le chien court sans laisse dans les espaces canins clos.",
    leashRuleSource: "Toulouse Métropole",
    sources: [
      { label: "Caniparcs, données ouvertes de Toulouse Métropole, à jour du 27 décembre 2026 (lu le 30 décembre 2026)", url: "https://data.toulouse-metropole.fr/explore/dataset/caniparcs/" },
      { label: "Les animaux de compagnie, Toulouse Métropole (lu le 30 décembre 2026)", url: "https://metropole.toulouse.fr/mon-environnement/nature-et-climat/animal-dans-la-ville/les-animaux-de-compagnie" },
      { label: "Visiter Toulouse avec son chien, Toulouse Tourisme (lu le 30 décembre 2026)", url: "https://www.toulouse-tourisme.com/preparer-son-sejour/visiter-toulouse-avec-son-chien/" },
      { label: "Boucle de Pech David, Toulouse Métropole (lu le 1er janvier 2027)", url: "https://metropole.toulouse.fr/balades-nature/boucle-de-pech-david" },
      { label: "Balade sur les hauts de Pech David, fiche Decathlon Outdoor (lue le 1er janvier 2027)", url: "https://www.decathlon-outdoor.com/fr-fr/explore/france/balade-sur-les-hauts-de-pech-david-679a26f0311f7" },
      { label: "Base de loisirs de la Ramée, Toulouse Métropole", url: "https://metropole.toulouse.fr/annuaire/la-ramee" },
      { label: "Garonne et canal de Brienne, fiche Visorando (lue le 1er janvier 2027)", url: "https://www.visorando.com/en/walk-balade-toulousaine-au-bord-de-l-eau/" },
      { label: "Circuit du chien dans la forêt de Bouconne, fiche Visorando (lue le 1er janvier 2027)", url: "https://www.visorando.com/randonnee-circuit-du-chien-dans-la-foret-domaniale/" },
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
    metaTitle: "Où promener son chien à Montpellier : cinq sorties, règles",
    metaDescription: "Cinq sorties avec son chien à Montpellier, du parc Méric à la plage de Carnon : départ, durée, règle de laisse, et les lieux fermés.",
    h1: "Où promener son chien à Montpellier",
    intro: "Cinq sorties, au bord du Lez, dans la garrigue et sur le sable.",
    idealFor: "Utile pour un gardien qui découvre Montpellier ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans la rue et dans les parcs. Le chien court sans laisse dans les espaces canins clos.",
    leashRuleSource: "Ville de Montpellier",
    sources: [
      { label: "Montpellier avec son chien, Office de tourisme (lu le 30 décembre 2026)", url: "https://www.montpellier-tourisme.fr/sejourner/nos-sejours/idees-sejours-et-week-ends/montpellier-dog-friendly-vacances-avec-mon-chien/" },
      { label: "Guide pratique Cœur animal, Ville de Montpellier (2023)", url: "https://www.montpellier.fr/sites/default/files/2024-12/Guide-pratique-coeur-animal-2023.pdf" },
      { label: "Cours collectifs gratuits d'éducation canine, Ville de Montpellier (lu le 30 décembre 2026)", url: "https://www.montpellier.fr/vie-quotidienne/vivre-ici/proteger-les-animaux/cours-collectifs-gratuits-d-education-canine" },
      { label: "Balade au bord du Lez, fiche Decathlon Outdoor (lu le 1er janvier 2027)", url: "https://www.decathlon-outdoor.com/fr-fr/explore/france/balade-au-bord-du-lez-68c41f890a853" },
      { label: "Lac du Crès, Hérault Tourisme (lu le 1er janvier 2027)", url: "https://www.herault-tourisme.com/fr/fiche/patrimoine-naturel/lac-du-cres-jean-marie-rouche-le-cres_TFOPNALAR034V511PZK/" },
      { label: "Randonnée du château de Restinclières, Hérault Tourisme (lu le 1er janvier 2027)", url: "https://www.herault-tourisme.com/fr/fiche/itineraires-touristiques/randonnee-du-chateau-de-restinclieres-prades-le-lez_TFOITILAR034V508QUK/" },
      { label: "Urgences vétérinaires, Languedocia (lu le 1er janvier 2027)", url: "https://www.veterinaire-languedocia.com/urgences-veterinaire" },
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
    metaTitle: "Où promener son chien à Strasbourg : cinq sorties, règles",
    metaDescription: "Cinq sorties avec son chien à Strasbourg, de l'Orangerie à la cascade du Nideck : départ, durée, règle de laisse, et les lieux fermés.",
    h1: "Où promener son chien à Strasbourg",
    intro: "Cinq sorties, entre canal, Rhin et Vosges.",
    idealFor: "Utile pour un gardien qui découvre Strasbourg ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui, dans toute la ville. Le chien court sans laisse dans les 17 espaces clos de la Ville.",
    leashRuleSource: "Ville et Eurométropole de Strasbourg",
    sources: [
      { label: "Les chiens, Ville et Eurométropole de Strasbourg (lu le 30 décembre 2026)", url: "https://www.strasbourg.eu/les-chiens" },
      { label: "Aires d'ébat, données ouvertes de Strasbourg, à jour du 19 octobre 2026 (lu le 30 décembre 2026)", url: "https://data.strasbourg.eu/explore/dataset/aires_ebat/" },
      { label: "D'un parc à l'autre le long du canal, fiche Decathlon Outdoor (lu le 1er janvier 2027)", url: "https://www.decathlon-outdoor.com/fr-fr/explore/france/balade-d-un-parc-a-l-autre-le-long-du-canal-626e9f3836440" },
      { label: "Jardin des Deux Rives et Kehl, fiche ich-geh-wandern.de, en allemand (lu le 1er janvier 2027)", url: "https://www.ich-geh-wandern.de/garten-der-zwei-ufer-aussichtsreicher-stadtspaziergang-in-kehl-und-strassburg" },
      { label: "Voyager avec son animal dans l'Union européenne, Service-Public (lu le 1er janvier 2027)", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F36479" },
      { label: "Circuit de la forêt de la Robertsau, réserves naturelles de Strasbourg (lu le 1er janvier 2027)", url: "https://reserves-naturelles.strasbourg.eu/en/foret-de-la-robertsau/come-and-explore/robertsau-walking-circuit/" },
      { label: "Décret de création de la réserve de la Robertsau, 2020 (lu le 1er janvier 2027)", url: "https://aida.ineris.fr/node/37680" },
      { label: "Cascade et château du Nideck, fiche Visorando (lu le 1er janvier 2027)", url: "https://www.visorando.com/randonnee-cascade-et-chateau-du-nideck-3/" },
      { label: "Urgences vétérinaires du Bas-Rhin (lu le 1er janvier 2027)", url: "https://www.urgence-veterinaire-67.fr/" },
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
    metaTitle: "Où promener son chien à Bordeaux : cinq sorties, les règles",
    metaDescription: "Cinq sorties avec son chien à Bordeaux, du centre à l'océan : durée, laisse, lieux fermés, et 18 lieux avec leur surface pour courir.",
    h1: "Où promener son chien à Bordeaux",
    intro: "Cinq sorties, sur les quais, les coteaux et jusqu'à l'océan.",
    idealFor: "Utile pour un gardien qui découvre Bordeaux ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans tous les espaces verts, dans les allées. Le chien court sans laisse dans les parcs à chiens et les allées qui lui sont réservées.",
    leashRuleSource: "Ville de Bordeaux",
    sources: [
      { label: "Les chiens dans la vie urbaine, Ville de Bordeaux (lu le 30 décembre 2026)", url: "https://www.bordeaux.fr/le-mag/les-chiens-dans-la-vie-urbaine-comment-harmoniser-notre-cohabitation" },
      { label: "Espaces canins, données ouvertes de Bordeaux Métropole, à jour du 29 décembre 2026 (lu le 30 décembre 2026)", url: "https://datahub.bordeaux-metropole.fr/explore/dataset/ec_topo_surf_entretien_s/" },
      { label: "Les animaux autorisés sur le réseau, TBM (lu le 30 décembre 2026)", url: "https://aide.infotbm.com/?question=animaux-autorises-sur-reseau-tbm" },
      { label: "Boucle du parc du Cypressat, fiche Visorando (lu le 1er janvier 2027)", url: "https://www.visorando.com/randonnee-boucle-du-parc-du-cypressat-a-cenon/" },
      { label: "Règlement du parc des Coteaux, rive droite (lu le 1er janvier 2027)", url: "https://www.gpvrivedroite.fr/rive-droite-bordeaux-metropole/parc-des-coteaux/reglement-du-parc-des-coteaux/" },
      { label: "Balade des deux ponts, fiche Visorando (lu le 1er janvier 2027)", url: "https://www.visorando.com/en/walk-bordeaux-balade-des-deux-ponts/" },
      { label: "Réserve écologique des Barails, Ville de Bordeaux (lu le 1er janvier 2027)", url: "https://www.bordeaux.fr/parc-jardin/reserve-ecologique-des-barails" },
      { label: "Plages autorisées aux chiens, office de tourisme Médoc plein Sud (lu le 1er janvier 2027)", url: "https://medocpleinsud.com/decouvrir/plage-et-ocean/plages-chiens-autorises/" },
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
    metaTitle: "Où promener son chien à Lille : cinq sorties, les règles",
    metaDescription: "Cinq sorties avec son chien à Lille, des Dondaines à la mer du Nord : départ, durée, règle de laisse, et les lieux fermés aux chiens.",
    h1: "Où promener son chien à Lille",
    intro: "Cinq sorties, autour de la Citadelle, en forêt et jusqu'à la mer du Nord.",
    idealFor: "Utile pour un gardien qui découvre Lille ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui dans les parcs et jardins qui admettent les chiens. Le chien court sans laisse dans les dix parcs à chiens.",
    leashRuleSource: "Ville de Lille",
    sources: [
      { label: "Accueillir un chien en ville, Ville de Lille (lu le 30 décembre 2026)", url: "https://www.lille.fr/Nature-a-Lille/Bien-etre-animal/Accueillir-un-chien-en-ville" },
      { label: "Règlement du métro et du tramway, Ilévia (lu le 30 décembre 2026)", url: "https://media.ilevia.fr/prod-cms/docs-utiles/reglements/ru-tramway.pdf" },
      { label: "Boucle à Phalempin, fiche Visorando (lu le 1er janvier 2027)", url: "https://www.visorando.com/randonnee-boucle-familiale-a-phalempin-foret-et-ch/" },
      { label: "Chiens en forêt, Service-Public (lu le 1er janvier 2027)", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F35062" },
      { label: "Autour de la Citadelle, fiche Decathlon Outdoor (lu le 1er janvier 2027)", url: "https://www.decathlon-outdoor.com/fr-fr/explore/france/autour-de-la-citadelle-6881fbbbf0ed7" },
      { label: "Réserve naturelle du Héron, fiche Visorando (lu le 1er janvier 2027)", url: "https://www.visorando.com/en/walk-reserve-naturelle-regionale-du-heron-a-v/" },
      { label: "Carte de la Chaîne des lacs, Ville de Villeneuve-d'Ascq (lu le 1er janvier 2027)", url: "https://www.villeneuvedascq.fr/sites/default/files/2026-05/Refonte%20maquette%20presta%20-%20Carte%20Cha%C3%AEne%20des%20lacs-60x40cm%202025-R-V.pdf" },
      { label: "Carte du littoral avec un chien, office de tourisme de Dunkerque, 2022 (lu le 1er janvier 2027)", url: "https://www.dunkerque-tourisme.fr/app/uploads/dunkerque/2022/11/SPIRIT_OF_DUNKERQUE_CARTE_LITTORAL_CHIENS.pdf" },
      { label: "Urgences vétérinaires, Nordvet (lu le 1er janvier 2027)", url: "https://www.anicura.fr/cliniques/chv-nordvet/nos-services/urgences-veterinaires/" },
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
    metaTitle: "Où promener son chien au Havre : cinq sorties, les règles",
    metaDescription: "Cinq sorties avec son chien au Havre, de la digue au cap de la Hève : départ, durée, laisse, et la plage selon la saison.",
    h1: "Où promener son chien au Havre",
    intro: "Cinq sorties, sur la digue, en forêt et en haut des falaises.",
    idealFor: "Utile pour un gardien qui découvre Le Havre ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui sur le domaine public. Le chien court sans laisse dans les trois parcs à chiens.",
    leashRuleSource: "Ville du Havre",
    sources: [
      { label: "Les animaux de compagnie, les activités à faire, Ville du Havre (lu le 30 décembre 2026)", url: "https://lehavre.fr/services-au-quotidien/cadre-de-vie/animal-en-ville/les-animaux-de-compagnie/les-activites-faire" },
      { label: "Réglementation et obligations, Ville du Havre (lu le 1er janvier 2027)", url: "https://lehavre.fr/services-au-quotidien/cadre-de-vie/animal-en-ville/reglementations-et-obligations-des-5" },
      { label: "Balade en forêt de Montgeon, fiche Decathlon Outdoor (lu le 1er janvier 2027)", url: "https://www.decathlon-outdoor.com/fr-fr/explore/france/balade-en-foret-de-montgeon-687fbd8da9830" },
      { label: "Circuit 22, autour du cap, Le Havre Seine Métropole (lu le 1er janvier 2027)", url: "https://www.lehavreseinemetropole.fr/sites/default/files/media/downloads/circuit-22-autour-du-cap_0.pdf" },
      { label: "Parc de Rouelles, fiche Decathlon Outdoor (lu le 1er janvier 2027)", url: "https://www.decathlon-outdoor.com/fr-fr/explore/france/parc-de-rouelles-pigeons-amphibiens-et-autres-pepites-60925ce52faab" },
      { label: "Plages autorisées aux chiens, saison 2024, office de tourisme (lu le 1er janvier 2027)", url: "https://lehavre-etretat-tourisme.com/uploads/2024/07/Plages-autorisees-aux-chiens-saison-2024.pdf" },
      { label: "Urgences vétérinaires, Synervet (lu le 1er janvier 2027)", url: "https://sevetys.fr/cliniques-veterinaires/clinique-veterinaire-synervet-le-havre-lhv/" },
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

  "grenoble": {
    metaTitle: "Que faire à Grenoble avec son chien : parcs et règles",
    metaDescription: "Huit parcs avec une zone sans laisse, sept parcs fermés, deux sacs sur soi, tram gratuit : les règles pour sortir avec un chien à Grenoble, sourcées.",
    h1: "Que faire à Grenoble avec son chien : huit parcs avec zone sans laisse, sept fermés",
    intro: "Grenoble a ouvert huit parcs avec une zone sans laisse, dont le parc Paul-Mistral et les berges de l'Isère, près de 7 hectares en tout. En laisse, votre chien entre dans 90 % des parcs et jardins. Sept lui restent fermés, dont le Jardin des Plantes.",
    idealFor: "Utile pour un gardien qui découvre Grenoble ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui, laisse ou longe de 5 mètres au plus, sauf dans les zones de liberté signalées et les caniparcs.",
    leashRuleSource: "Ville de Grenoble",
    sources: [
      { label: "Le chien dans la ville, Ville de Grenoble (lu le 30 décembre 2026)", url: "https://www.grenoble.fr/804-le-chien-dans-la-ville.htm" },
      { label: "Zonage des parcs, Ville de Grenoble (lu le 30 décembre 2026)", url: "https://www.grenoble.fr/1039-zonage-des-parcs.htm" },
      { label: "Règlement des espaces verts, Ville de Grenoble (lu le 30 décembre 2026)", url: "https://www.grenoble.fr/803-reglement-des-espaces-verts.htm" },
      { label: "Bonnes pratiques en montagne, Ville de Grenoble (lu le 30 décembre 2026)", url: "https://www.grenoble.fr/381-bonnes-pratiques.htm" },
    ],
    keyPoints: [
      "En tram et bus : gratuit, chien porté, ou en laisse et muselé.",
      "Déjections : deux sacs sur soi, 150 € d'amende sans eux, jusqu'à 750 € pour un oubli.",
      "Chiens catégorisés : 1re catégorie exclue des espaces verts, 2e catégorie en laisse et muselée.",
      "En montagne : chien en laisse dans les parcs du Vercors et de Chartreuse, réserves naturelles fermées.",
      "Apprendre : ateliers d'éducation canine gratuits, animés par la Ville.",
    ],
    places: {},
  },

  "reims": {
    metaTitle: "Où promener son chien à Reims : cinq sorties, les règles",
    metaDescription: "Cinq sorties avec son chien à Reims, du parc de Champagne au lac du Der : départ, durée, règle de laisse, et les lieux fermés.",
    h1: "Où promener son chien à Reims",
    intro: "Cinq sorties, au fil du canal, dans les vignes et au bord d'un lac.",
    idealFor: "Utile pour un gardien qui découvre Reims ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui, en ville et dans tous les parcs.",
    leashRuleSource: "Ville de Reims",
    sources: [
      { label: "Propreté canine, Ville de Reims (lu le 30 décembre 2026)", url: "https://www.reims.fr/qualite-de-vie-environnement/autres-services-et-informations/proprete-et-gestion-des-dechets/proprete-canine-9900.html" },
      { label: "Parc Pierre-Mendès-France, Ville de Reims (lu le 30 décembre 2026)", url: "https://www.reims.fr/qualite-de-vie-environnement/parcs-et-jardins-de-la-ville-de-reims/les-parcs-et-jardins-de-la-ville/les-jardins-au-coeurs-des-quartiers/parc-pierre-mendes-france" },
      { label: "Les jardins au cœur des quartiers, Ville de Reims (lu le 30 décembre 2026)", url: "https://www.reims.fr/qualite-de-vie-environnement/parcs-et-jardins-de-la-ville-de-reims/les-parcs-et-jardins-de-la-ville/les-jardins-au-coeurs-des-quartiers" },
      { label: "Carte des sentiers des Faux de Verzy, Parc de la Montagne de Reims (lu le 1er janvier 2027)", url: "https://www.parc-montagnedereims.fr/app/uploads/2023/08/carte-sentiers-web-1.pdf" },
      { label: "Les Faux de Verzy, fiche Visorando (lu le 1er janvier 2027)", url: "https://www.visorando.com/randonnee-les-faux-de-verzy/" },
      { label: "Coulée verte du canal à Reims, AF3V (lu le 1er janvier 2027)", url: "https://af3v.org/les-voies-vertes/voies/271-v30-de-reims-a-conde-sur-marne-coulee-verte-du-canal-a-reims" },
      { label: "Panoramas près de Reims, fiche Visorando (lu le 1er janvier 2027)", url: "https://www.visorando.com/randonnee-panoramas-pres-de-reims-en-foret-et-dans/" },
      { label: "Avec mon chien au lac du Der, office de tourisme (lu le 1er janvier 2027)", url: "https://lacduder.com/en/practicalities/with-my-dog" },
      { label: "Règles à respecter, Grand Reims Mobilités (lu le 1er janvier 2027)", url: "https://grandreims-mobilites.fr/fr/QX9-Quelques-regles-a-respecter.html" },
      { label: "Urgences vétérinaires, Pommery (lu le 1er janvier 2027)", url: "https://www.anicura.fr/cliniques/chv-pommery/nos-services/urgences-veterinaires/" },
    ],
    keyPoints: [
      "Aires canines : parc de Champagne et parc Pierre-Mendès-France.",
      "Propreté : sacs gratuits dans les mairies de quartier et chez des professionnels du chien.",
      "Chiens catégorisés : 1re catégorie exclue des parcs, 2e catégorie muselée et en laisse, tenue par un majeur.",
      "Autour de la ville : le parc naturel régional de la Montagne de Reims commence à moins de 12 km.",
    ],
    places: {},
  },

  "saint-denis-reunion": {
    metaTitle: "Où promener son chien à Saint-Denis, La Réunion : les règles",
    metaDescription: "Jardin de l'État avec une laisse de 1,50 m, parc de la Trinité fermé aux chiens, sentiers de la Roche Écrite : les règles à Saint-Denis de La Réunion.",
    h1: "Où promener son chien à Saint-Denis de La Réunion : jardin, sentiers et parc fermé",
    intro: "À Saint-Denis, le Jardin de l'État accueille les chiens dans ses allées, avec une laisse de 1,50 m au plus. Le parc de la Trinité leur est fermé. Au-dessus de la ville, les sentiers de la Roche Écrite se parcourent en laisse, pour protéger le tuit-tuit.",
    idealFor: "Utile pour un gardien qui découvre Saint-Denis ou un propriétaire qui prépare les consignes de sortie de son chien.",
    leashRule: "Oui sur les sentiers de l'île et au Jardin de l'État, où la laisse mesure 1,50 m au plus.",
    leashRuleSource: "Département de La Réunion",
    sources: [
      { label: "Règlement intérieur du Jardin de l'État, arrêté du 8 janvier 2026, Département de La Réunion (lu le 30 décembre 2026)", url: "https://www.departement974.fr/actualite/reglement-interieur-jardin-de-letat-2026" },
      { label: "Conseils aux randonneurs, Département de La Réunion (lu le 30 décembre 2026)", url: "https://www.departement974.fr/sites/default/files/guide_conseils_aux_randonneurs.pdf" },
      { label: "Chiens interdits au parc de la Trinité, Ville de Saint-Denis (lu le 30 décembre 2026)", url: "https://www.saintdenis.re/Dionycite-Actu-Seniors-en-Action-Chiens-interdits-au-parc-de-la-Trinite" },
    ],
    keyPoints: [
      "Au Jardin de l'État : allées ouvertes, pelouses et zone des jeux d'eau fermées aux chiens. Fermé le lundi.",
      "Chiens catégorisés : 1re et 2e catégories exclues du Jardin de l'État, même muselées.",
      "En randonnée : chien en laisse sur tous les sentiers de l'île, déjections ramassées.",
      "À la Roche Écrite : la laisse protège le tuit-tuit, oiseau en danger critique d'extinction.",
    ],
    places: {},
  },
  "noumea": {
    metaTitle: "Où promener son chien à Nouméa, et véto de garde",
    metaDescription: "Espace canin clôturé du parc Georges-Brunelet, laisse dans les autres parcs, plages, Rivière Bleue fermée aux chiens, et le vétérinaire de garde à Nouméa.",
    h1: "Où promener son chien à Nouméa : espace canin, promenades et plages",
    intro: "À Nouméa, un chien peut courir sans laisse dans l'espace clôturé du parc Georges-Brunelet, à Receiving. Dans les autres parcs et sur les promenades du bord de mer, la laisse est la règle. Pour une journée en forêt, vérifiez d'abord : plusieurs parcs provinciaux refusent les animaux.",
    idealFor: "Utile à qui garde un chien à Nouméa pour la première fois, et au propriétaire qui écrit ses consignes avant un long départ.",
    leashRule: "Oui, dans les squares, les jardins, les promenades et sur les plages. Elle se retire dans l'espace canin du parc Georges-Brunelet.",
    leashRuleSource: "Ville de Nouméa, arrêté 2020/1941",
    sources: [
      { label: "Garde de nuit et du dimanche, Vétodom (lu le 31 décembre 2026)", url: "https://vetodom.nc/" },
      { label: "Urgences, clinique de Yahoué (lu le 31 décembre 2026)", url: "https://veterinaire-grand-noumea.nc/urgence-veterinaire-grand-noumea/" },
      { label: "Parcs et espaces verts municipaux, Ville de Nouméa (lu le 31 décembre 2026)", url: "https://www.noumea.nc/noumea-dynamique/parcs-jardins/parcs-espaces-verts-municipaux" },
      { label: "Règlement du parc de la Rivière Bleue, province Sud (lu le 31 décembre 2026)", url: "https://www.province-sud.nc/decouvrir-et-visiter/pprb/reglementation/" },
      { label: "Règlement du parc des Grandes Fougères, province Sud (lu le 31 décembre 2026)", url: "https://www.province-sud.nc/decouvrir-et-visiter/ppgf/reglementation/" },
      { label: "Calendrier scolaire 2027, Nouvelle-Calédonie (lu le 31 décembre 2026)", url: "https://denc.gouv.nc/calendrier-scolaire" },
    ],
    keyPoints: [
      "Sans laisse : au parc Georges-Brunelet, à Receiving, dans l'espace canin clôturé, à gauche de l'entrée principale.",
      "En laisse : dans tous les autres parcs, squares et promenades de la Ville.",
      "Sur les plages : l'arrêté municipal demande la laisse, mais l'office de tourisme annonce les animaux refusés à la baie des Citrons et à l'Anse Vata. Suivez le panneau.",
      "Hors de la ville : la Rivière Bleue et les Grandes Fougères sont fermées aux chiens.",
    ],
    places: {},
  },
  "papeete": {
    metaTitle: "Où promener son chien à Papeete, et véto de garde",
    metaDescription: "Jardins de Paofai ouverts aux animaux, vallée de la Fautaua en laisse avec un ticket, et le vétérinaire de garde la nuit et le week-end à Papeete.",
    h1: "Où promener son chien à Papeete : bord de mer, vallée et vétérinaires",
    intro: "Au bord du lagon, les jardins de Paofai acceptent les animaux : cinq hectares, tout près du centre. Pour marcher plus longtemps, la vallée de la Fautaua ouvre de 6 h à 17 h, avec un ticket, une autorisation signée et un chien tenu en laisse.",
    idealFor: "Pour un gardien qui s'installe en ville, et pour un propriétaire dont le chien sort plusieurs fois par jour.",
    leashRule: "Oui dans la vallée de la Fautaua. Aux jardins de Paofai, les animaux sont acceptés : gardez la laisse.",
    leashRuleSource: "Ville de Papeete et Tahiti Tourisme",
    sources: [
      { label: "Horaires et garde des cabinets, Polynésie pratique (lu le 31 décembre 2026)", url: "https://polynesiepratique.com/fr/component/content/article?id=182%3Aliste-des-cabinets-et-cliniques-veterinaires" },
      { label: "Urgences, clinique de Faa'a (lu le 31 décembre 2026)", url: "https://www.veterinaireauae.com/urgences" },
      { label: "Accès à la vallée de la Fautaua, Ville de Papeete (lu le 31 décembre 2026)", url: "https://www.papeete.pf/cms/wp-content/uploads/2026/08/autorisation-dacces-a-la-vallee-de-la-Fautaua-maj12082026.pdf" },
      { label: "Jardins de Paofai, Tahiti Tourisme (lu le 31 décembre 2026)", url: "https://www.tahititourisme.fr/patrimoine-culturel/jardins-de-paofai/" },
      { label: "Vétérinaires habilités, Polynésie française (lu le 31 décembre 2026)", url: "https://www.service-public.pf/biosecurite/wp-content/uploads/sites/43/2024/05/2022-10-03-maj-Annexe-I.pdf" },
      { label: "Calendrier scolaire polynésien (lu le 31 décembre 2026)", url: "https://eps.education.pf/calendrier-scolaire/cal-scolaire/" },
      { label: "Fiche climatologique, station Papeete 2, Météo-France (lu le 31 décembre 2026)", url: "https://donneespubliques.meteofrance.fr/FichesClim/FICHECLIM_98735002.pdf" },
    ],
    keyPoints: [
      "Aux jardins de Paofai : animaux acceptés, sur cinq hectares au bord du lagon.",
      "Vallée de la Fautaua : chien en laisse, de 6 h à 17 h, fermée quand il pleut.",
      "Avant d'aller à la Fautaua : prenez le ticket (600 F par adulte) et l'autorisation auprès de la Ville.",
      "Contre la chaleur : sortez avant 8 heures ou après 17 heures, toute l'année.",
    ],
    places: {},
  },
  "pirae": {
    metaTitle: "Où promener son chien à Pirae : parc Aorai Tini Hau",
    metaDescription: "Au parc Aorai Tini Hau, à Pirae, le chien reste en laisse et les pelouses lui sont fermées. Les règles, les vétérinaires proches et les heures fraîches.",
    h1: "Où promener son chien à Pirae : le parc Aorai Tini Hau et ses règles",
    intro: "La grande sortie de Pirae se fait au parc Aorai Tini Hau, face à la mer. Le règlement est précis : laisse en permanence, et interdiction de laisser le chien entrer sur les pelouses, l'aire de jeux ou la zone de musculation.",
    idealFor: "Pour les habitants des hauteurs de Pirae et la personne qui garde leur chien pendant les grandes vacances.",
    leashRule: "Oui, en permanence, au parc Aorai Tini Hau.",
    leashRuleSource: "Polynésie française, arrêté 13491 MEJ du 14 décembre 2018",
    sources: [
      { label: "Cabinets vétérinaires, Polynésie pratique (lu le 31 décembre 2026)", url: "https://polynesiepratique.com/fr/component/content/article?id=182%3Aliste-des-cabinets-et-cliniques-veterinaires" },
      { label: "Parc Aorai Tini Hau, Polynésie française (lu le 31 décembre 2026)", url: "https://www.service-public.pf/spjp/parcs-et-jardins/parc-aorai-tini-hau/" },
      { label: "Règlement du parc, arrêté 13491 MEJ du 14 décembre 2018 (lu le 31 décembre 2026)", url: "https://www.service-public.pf/spjp/wp-content/uploads/sites/10/2021/11/Arrete-n%C2%B0-13491-MEJ-du-14_12_2018.pdf" },
      { label: "Vétérinaires habilités, Polynésie française (lu le 31 décembre 2026)", url: "https://www.service-public.pf/biosecurite/wp-content/uploads/sites/43/2024/05/2022-10-03-maj-Annexe-I.pdf" },
      { label: "Jardins de Paofai, à Papeete, Tahiti Tourisme (lu le 31 décembre 2026)", url: "https://www.tahititourisme.fr/patrimoine-culturel/jardins-de-paofai/" },
      { label: "Calendrier scolaire polynésien (lu le 31 décembre 2026)", url: "https://eps.education.pf/calendrier-scolaire/cal-scolaire/" },
    ],
    keyPoints: [
      "Au parc Aorai Tini Hau : laisse obligatoire du début à la fin de la promenade.",
      "Fermés aux chiens : les pelouses du parc, l'aire de jeux et la zone de musculation.",
      "À deux pas, à Papeete : les jardins de Paofai acceptent aussi les animaux.",
      "Sur les hauteurs : aucune règle publiée trouvée pour les sentiers, demandez à la commune.",
    ],
    places: {},
  },
  "punaauia": {
    metaTitle: "Chien à Punaauia : vétérinaires, parcs et plages",
    metaDescription: "Parc Vairai ouvert aux animaux, plages de Vaiava et de Mahana Park interdites, identification obligatoire : les règles pour un chien à Punaauia.",
    h1: "Où promener son chien à Punaauia : parc Vairai, plages et identification",
    intro: "Punaauia a écrit ses règles en 2021 : un chien sort tenu en laisse, ou à portée de voix s'il est dressé, et il doit être identifié. Le parc Vairai l'accueille tous les jours. Les plages aménagées de Vaiava et de Mahana Park le refusent.",
    idealFor: "Utile avant de confier un chien qui a l'habitude du lagon : toutes les plages de la commune n'ont pas la même règle.",
    leashRule: "Oui dans les lieux publics, ou à portée de voix si le chien est dressé.",
    leashRuleSource: "Commune de Punaauia, arrêté 345/2021",
    sources: [
      { label: "Cabinets vétérinaires, Polynésie pratique (lu le 31 décembre 2026)", url: "https://polynesiepratique.com/fr/component/content/article?id=182%3Aliste-des-cabinets-et-cliniques-veterinaires" },
      { label: "Urgences, clinique de Faa'a (lu le 31 décembre 2026)", url: "https://www.veterinaireauae.com/urgences" },
      { label: "Parc Vairai, Tahiti Tourisme (lu le 31 décembre 2026)", url: "https://www.tahititourisme.fr/patrimoine-culturel/parc-vairai/" },
      { label: "Arrêté 981 CM du 27 juin 2014, sites de Vaiava et de Mahana Park (lu le 31 décembre 2026)", url: "https://www.service-public.pf/sdt/wp-content/uploads/sites/40/2018/06/Arre%CC%82te%CC%81-n%C2%B0-981-CM-du-27_06_2014.pdf" },
      { label: "Vétérinaires habilités, Polynésie française (lu le 31 décembre 2026)", url: "https://www.service-public.pf/biosecurite/wp-content/uploads/sites/43/2024/05/2022-10-03-maj-Annexe-I.pdf" },
      { label: "Calendrier scolaire polynésien (lu le 31 décembre 2026)", url: "https://eps.education.pf/calendrier-scolaire/cal-scolaire/" },
    ],
    keyPoints: [
      "Au parc Vairai : animaux acceptés, ouvert tous les jours.",
      "Plages interdites : Vaiava et Mahana Park refusent tous les animaux, même tenus.",
      "Identification : puce ou tatouage obligatoire. Laissez le numéro au gardien.",
      "En cas de fugue : la fourrière garde un chien huit jours ouvrés, à 3 500 F par jour.",
    ],
    places: {},
  },
  "taravao": {
    metaTitle: "Vétérinaire et promenade de chien à Taravao : le guide",
    metaDescription: "Une clinique vétérinaire à Taravao même, au marché, les jardins de Vaipahi fermés aux chiens, le belvédère : l'essentiel pour garder un chien à la presqu'île.",
    h1: "Où promener son chien à Taravao, et où trouver un vétérinaire",
    intro: "Bonne nouvelle pour les habitants de la presqu'île : il y a une clinique vétérinaire à Taravao, au marché. Côté promenade, deux sites très visités refusent tous les animaux, les jardins d'eau de Vaipahi et Atioropaa. Pour le belvédère et les plages, le panneau sur place décide.",
    idealFor: "Pour garder un chien à la presqu'île sans faire la route jusqu'à Papeete à la première inquiétude.",
    leashRule: "Aucune règle propre à Taravao n'a été trouvée en ligne. Gardez la laisse, et lisez le panneau de chaque site.",
    leashRuleSource: "",
    sources: [
      { label: "Horaires des cabinets, Polynésie pratique (lu le 31 décembre 2026)", url: "https://polynesiepratique.com/fr/component/content/article?id=182%3Aliste-des-cabinets-et-cliniques-veterinaires" },
      { label: "Vétérinaires habilités, Polynésie française (lu le 31 décembre 2026)", url: "https://www.service-public.pf/biosecurite/wp-content/uploads/sites/43/2024/05/2022-10-03-maj-Annexe-I.pdf" },
      { label: "Règlement des jardins d'eau de Vaipahi, arrêté 1824 CM (lu le 31 décembre 2026)", url: "https://www.service-public.pf/sdt/wp-content/uploads/sites/40/2018/07/Arr%C3%AAt%C3%A9-n%C2%B0-1824-CM-du-11_12_2013-1.pdf" },
      { label: "Arrêté 981 CM du 27 juin 2014, site d'Atioropaa (lu le 31 décembre 2026)", url: "https://www.service-public.pf/sdt/wp-content/uploads/sites/40/2018/06/Arre%CC%82te%CC%81-n%C2%B0-981-CM-du-27_06_2014.pdf" },
      { label: "Calendrier scolaire polynésien (lu le 31 décembre 2026)", url: "https://eps.education.pf/calendrier-scolaire/cal-scolaire/" },
    ],
    keyPoints: [
      "Vétérinaire : clinique de Taravao, au marché, 40 57 00 20.",
      "Jardins d'eau de Vaipahi : à Mataiea, tous les animaux sont interdits.",
      "Site d'Atioropaa : à Hitia'a, même interdiction.",
      "Autres sites : pour le belvédère, Tautira et le Trou du Souffleur, aucune règle trouvée en ligne. Fiez-vous au panneau.",
    ],
    places: {},
  },
  "saint-pierre": {
    metaTitle: "Où promener son chien à Saint-Pierre (974), véto de garde",
    metaDescription: "Plages surveillées fermées aux chiens, sentiers en laisse, chaleur de décembre à avril, vétérinaires : les règles pour un chien à Saint-Pierre de La Réunion.",
    h1: "Où promener son chien à Saint-Pierre de La Réunion : plages, sentiers et hauts",
    intro: "Dans le Sud de l'île, le front de mer ne convient pas à tous les chiens : les zones de baignade surveillée de Saint-Pierre et les plages qui les touchent leur sont interdites, même tenus. Les sentiers restent ouverts, en laisse, et les hauts offrent un peu de fraîcheur.",
    idealFor: "Pour un gardien venu de métropole, qui découvre la chaleur du Sud et les règles du littoral.",
    leashRule: "Les zones de baignade surveillée et les plages attenantes sont fermées aux chiens, même en laisse. Sur les sentiers de l'île, la laisse est demandée.",
    leashRuleSource: "Ville de Saint-Pierre, arrêté sur le littoral de 2014, et Département de La Réunion",
    sources: [
      { label: "Urgences So Veto, Saint-Louis (lu le 31 décembre 2026)", url: "https://www.soveto.re/service-urgence.php" },
      { label: "Conseils aux randonneurs, Département de La Réunion (lu le 31 décembre 2026)", url: "https://www.departement974.fr/sites/default/files/guide_conseils_aux_randonneurs.pdf" },
      { label: "Parcs et jardins, Ville de Saint-Pierre (lu le 31 décembre 2026)", url: "https://www.saintpierre.re/decouvrez-saint-pierre/le-cadre-de-vie/parcs-jardins-et-aires-de-jeux" },
      { label: "Clinique vétérinaire du Bon Port (lu le 31 décembre 2026)", url: "https://cliniquedubonport.fr/" },
      { label: "Fiche climatologique, station Pierrefonds-Aéroport, Météo-France (lu le 31 décembre 2026)", url: "https://donneespubliques.meteofrance.fr/FichesClim/FICHECLIM_97416463.pdf" },
    ],
    keyPoints: [
      "Zones de baignade : interdites aux chiens, avec les plages attenantes, même en laisse.",
      "En randonnée : laisse sur tous les sentiers de l'île.",
      "Dans les hauts : le domaine Vidot, à Montvert-les-Hauts, figure parmi les espaces verts de la Ville. Lisez le panneau.",
      "Urgence : la clinique du Bon Port, à Terre-Sainte, annonce une permanence jour et nuit.",
    ],
    places: {},
  },
};
