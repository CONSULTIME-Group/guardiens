/**
 * Lot GVIL14 (01/01/2027) : guides de ville bâtis autour de vraies sorties,
 * troisième maquette d'Annecy validée par Jérémie le 01/01 (« okgo », 8 h 35).
 *
 * Une ville entre ici avec des sorties lues une par une : un départ, une durée
 * ou une taille, et la règle de laisse de chaque lieu. Une durée, un dénivelé
 * ou une règle sans source ne s'écrit pas. Les sources vont dans
 * `GUIDE_OVERRIDES[ville].sources`. Chaque photo montre un chien ou le lieu
 * même, et sa légende dit où elle a été prise. Verrou : src/__tests__/gvil14/.
 */
export interface Outing {
  /** Temps disponible, en deux mots : « 20 min », « 2 heures », « L'été ». */
  time: string;
  title: string;
  /** La règle ou l'atout qui fait choisir, sous le titre. */
  hint: string;
  /** Longueur, montée, taille ou accès, en une ligne. */
  facts: string;
  text: string;
  /** Précision sur la laisse, quand `hint` ne suffit pas. */
  rule?: string;
  /** Arrivée de l'itinéraire : « latitude,longitude » ou un nom avec la commune. */
  to: string;
  /** Suite de « Itinéraire vers ». */
  goal: string;
  /** `position` : point gardé au recadrage, en CSS. */
  photo: { src: string; alt: string; caption: string; position?: string };
}

type SeasonText = { title: string; text: string };

/** Période de l'année où la laisse devient obligatoire partout. Jours au format mois × 100 + jour. */
export interface LeashSeason {
  from: number;
  to: number;
  /** Vrai toute l'année : servi avant que le navigateur connaisse le jour. */
  always: SeasonText;
  free: SeasonText;
  leash: SeasonText;
}

export interface CityOutings {
  /** Code du département, pour ne montrer que les gardiens du bon endroit. */
  departmentCode: string;
  /** `position` : point gardé au recadrage, le même sur les deux fichiers. */
  hero: { src: string; mobile: string; alt: string; position: string };
  season?: LeashSeason;
  outings: Outing[];
  /** Vrai : la liste complète des parcs de `CITY_FACTS`, repliée avant les sources. */
  parksList?: boolean;
  closed: { name: string; text: string }[];
  practical: { title: string; text: string; phone?: string }[];
  ownerPhoto: { src: string; alt: string };
  credits: { text: string; url?: string }[];
}

const IMG = "/images/guides/";
const COMMONS = "https://commons.wikimedia.org/wiki/File:";
const FLICKR = "https://www.flickr.com/photos/";
const CC = "https://creativecommons.org/licenses/";

export const CITY_OUTINGS: Record<string, CityOutings> = {
  annecy: {
    departmentCode: "74",
    hero: {
      src: `${IMG}annecy-chien-chemin-1536.webp`,
      mobile: `${IMG}annecy-chien-chemin-mobile-881.webp`,
      alt: "Un chien roux attend sur un chemin bordé d'arbres, à Quintal, au pied du Semnoz",
      position: "69% 50%",
    },
    season: {
      from: 415,
      to: 630,
      always: {
        title: "Du 1er juillet au 14 avril, il peut courir en forêt.",
        text: "Sans laisse sur les chemins de la forêt communale. Au printemps, laisse partout dans la nature, le temps des naissances.",
      },
      free: {
        title: "En ce moment, il peut courir en forêt.",
        text: "Jusqu'au 14 avril, sans laisse sur les chemins de la forêt communale. Ensuite, laisse partout dans la nature jusqu'au 30 juin, le temps des naissances.",
      },
      leash: {
        title: "En ce moment, la laisse est obligatoire en forêt.",
        text: "Jusqu'au 30 juin, c'est le temps des naissances et des nids. Le caniparc du Colovry reste ouvert sans laisse.",
      },
    },
    outings: [
      {
        time: "20 min",
        title: "Le caniparc du Colovry",
        hint: "Sans laisse, toute l'année",
        facts: "1 700 m², à 1,9 km du centre",
        text: "Le bon endroit quand il faut le défouler avant de partir travailler. Avenue du Petit-Port, face à la plage d'Albigny, où les chiens n'entrent pas.",
        to: "45.905407,6.1490921",
        goal: "le caniparc",
        photo: { src: `${IMG}annecy-chien-baton-960.webp`, alt: "Un border collie porte un gros bâton dans la gueule", caption: "Un habitué des bâtons, à La Clusaz" },
      },
      {
        time: "2 heures",
        title: "La vieille ville et le Thiou",
        hint: "En laisse, sans voiture",
        facts: "7 km aller et retour, à plat",
        text: "On part des Jardins de l'Europe, on traverse la vieille ville, puis on suit la rivière sous les arbres, entre lavoirs et moulins. Les 500 derniers mètres longent une route.",
        to: "45.8990,6.1290",
        goal: "le départ",
        photo: { src: `${IMG}annecy-chien-vieille-ville-960.webp`, alt: "Un grand chien blanc se fait caresser dans une rue pavée de la vieille ville d'Annecy", caption: "Dans la vieille ville", position: "30% 30%" },
      },
      {
        time: "2 heures",
        title: "Le Roc de Chère",
        hint: "Vue sur le lac, laisse au printemps",
        facts: "5,7 km en boucle, 197 m de montée",
        text: "Une boucle en forêt, avec un belvédère à mi-parcours. Départ du parking du Bouverat, à Menthon-Saint-Bernard, à 15 minutes d'Annecy. Le bus 60 s'arrête au village.",
        rule: "Laisse obligatoire du 15 avril au 30 juin, conseillée le reste de l'année.",
        to: "45.8572,6.1917",
        goal: "le parking",
        photo: { src: `${IMG}annecy-roc-de-chere-960.webp`, alt: "Le Roc de Chère, colline boisée au-dessus du lac d'Annecy", caption: "Le Roc de Chère vu du lac" },
      },
      {
        time: "3 heures",
        title: "Le vallon de Sainte-Catherine",
        hint: "Sans laisse du 1er juillet au 14 avril",
        facts: "320 m de montée, facile",
        text: "Depuis le parking de Vovray, on monte dans la forêt du Semnoz jusqu'à l'ancien couvent. Dix minutes de plus mènent à la croix, d'où l'on voit le sud d'Annecy.",
        rule: "Il peut alors courir sur les chemins de la commune et sur une prairie de 2 200 m², près du parking de Sainte-Catherine.",
        to: "45.8780,6.1156",
        goal: "le parking",
        photo: { src: `${IMG}annecy-foret-semnoz-960.webp`, alt: "Un sentier dans la forêt du Semnoz", caption: "La forêt du Semnoz" },
      },
      {
        time: "L'été",
        title: "Nager à la plage de Glière",
        hint: "À Doussard, au bout du lac",
        facts: "À la sortie de Doussard, vers Talloires",
        text: "Une bande d'herbe au bord de l'eau, avec vue sur les Bauges. L'office de tourisme y autorise la baignade des chiens, interdite sur les rives d'Annecy. Le parking est payant de mai à septembre.",
        to: "Plage de Glière, Doussard",
        goal: "la plage",
        photo: { src: `${IMG}annecy-chien-paddle-960.webp`, alt: "Un chien en gilet jaune debout à l'avant d'un paddle, sur l'eau turquoise du lac d'Annecy", caption: "Sur le lac, au large de Saint-Jorioz" },
      },
    ],
    closed: [
      { name: "Plages d'Annecy", text: "Albigny, Impérial, Marquisats, même en laisse." },
      { name: "Parc du Haras", text: "Chiens guides seulement." },
      { name: "Réserve du Bout du Lac et Douss'plage", text: "À Doussard. La plage de Glière est à côté." },
    ],
    practical: [
      { title: "Un vétérinaire près du centre", text: "Clinique Lafayette, 9 rue Thomas Ruphy,", phone: "04 50 23 36 95" },
      { title: "En bus", text: "En laisse et muselé, s'il y a de la place. Petit chien dans un panier fermé." },
      { title: "En bateau", text: "Accepté en laisse par la Compagnie des Bateaux." },
    ],
    ownerPhoto: { src: `${IMG}annecy-chiens-riviere-1280.webp`, alt: "Deux chiens jouent dans l'eau d'une rivière, près d'Annecy" },
    credits: [
      { text: "Photos recadrées. Guilhem Vellut, Wikimedia Commons :" },
      { text: "chemin de Quintal,", url: `${COMMONS}Chien_@_Chemin_des_Seigneurs_@_Quintal_(51133185762).jpg` },
      { text: "border collie,", url: `${COMMONS}Chien_@_La_Clusaz_(51199918006).jpg` },
      { text: "vieille ville,", url: `${COMMONS}Big_dog_@_Old_City_of_Annecy_(15227500997).jpg` },
      { text: "paddle,", url: `${COMMONS}Paddleboarding_with_a_dog_@_Lake_Annecy_@_Saint-Jorioz_(50488297171).jpg` },
      { text: "rivière", url: `${COMMONS}Chiens_dans_le_Viéran_@_Vallon_du_Fier_(51028946442).jpg` },
      { text: "et forêt du Semnoz," },
      { text: "licence CC BY 2.0.", url: "https://creativecommons.org/licenses/by/2.0/deed.fr" },
      { text: "Roc de Chère : William Crochot,", url: `${COMMONS}Roc_de_Chère_-_227.jpg` },
      { text: "licence CC BY-SA 4.0.", url: "https://creativecommons.org/licenses/by-sa/4.0/deed.fr" },
    ],
  },  // Lyon, Marseille, Toulouse, Paris : lot GVIL15 (01/01/2027), sources relues le jour même.
  lyon: {
    departmentCode: "69",
    parksList: true,
    hero: {
      src: `${IMG}lyon-chien-passerelle-1536.webp`,
      mobile: `${IMG}lyon-chien-passerelle-mobile-881.webp`,
      alt: "Un akita roux traverse une passerelle au-dessus de la Saône, à Lyon",
      position: "72% 50%",
    },
    outings: [
      {
        time: "20 min",
        title: "Le parc canin de la Visitation",
        hint: "Sans laisse, à Fourvière",
        facts: "3 000 m² clôturés, avec bancs et fontaine",
        text: "Ouvert à l'été 2026 sur la colline de Fourvière, avec un tunnel et des jeux. On y entre par la rue Roger-Radisson ou par le chemin de la Visitation.",
        to: "Chemin de la Visitation, 69005 Lyon",
        goal: "le parc canin",
        photo: { src: `${IMG}lyon-chien-rue-960.webp`, alt: "Un petit chien noir en laisse descend une rue de Lyon", caption: "Rue de la Charité, dans la Presqu'île" },
      },
      {
        time: "1 heure",
        title: "Le tour du parc de la Tête d'Or",
        hint: "En laisse courte, à plat",
        facts: "3,6 km en boucle, 1 h 10",
        text: "On part du quai Charles-de-Gaulle, on longe le lac et on revient par les grandes allées. Près du vélodrome, un espace canin permet de finir sans laisse.",
        rule: "Dans le parc, la laisse mesure 1 mètre au plus.",
        to: "34 quai Charles-de-Gaulle, 69006 Lyon",
        goal: "le départ",
        photo: { src: `${IMG}lyon-tete-d-or-960.webp`, alt: "Une allée du parc de la Tête d'Or en automne, sous de grands arbres", caption: "L'allée du Grand Camp, au parc de la Tête d'Or" },
      },
      {
        time: "1 h 45",
        title: "L'aqueduc de Saint-Romain",
        hint: "Un village, un vallon, une fontaine",
        facts: "4,5 km en boucle, 218 m de montée, balisage jaune",
        text: "Du village de Saint-Romain-au-Mont-d'Or, on rejoint la fontaine de la Coquille, le hameau de Salagon et le vallon d'Arche, puis les restes de l'aqueduc. Quelques passages sont raides et pierreux. Le bus 43 s'arrête à Saint-Romain Centre.",
        to: "45.83618,4.82263",
        goal: "le départ",
        photo: { src: `${IMG}lyon-aqueduc-monts-d-or-960.webp`, alt: "Un tronçon de l'aqueduc romain des monts d'Or, couvert de mousse et de lierre", caption: "L'aqueduc romain, à Saint-Romain-au-Mont-d'Or" },
      },
      {
        time: "2 heures",
        title: "Lacroix-Laval et le ruisseau du Ribes",
        hint: "En laisse, avec un parc canin à l'entrée",
        facts: "8 km en boucle, 71 m de montée",
        text: "Une boucle facile entre le domaine de Lacroix-Laval, 115 hectares de prés et de bois, et le ruisseau du Ribes. Le départ est au Buissonnier. Les bus 72, 98 et GE6 s'arrêtent au parc.",
        rule: "Pour courir sans laisse : le parc canin, à l'entrée Varennes.",
        to: "1542 route de Sain-Bel, 69280 Marcy-l'Étoile",
        goal: "l'entrée du parc canin",
        photo: { src: `${IMG}lyon-lacroix-laval-960.webp`, alt: "Des arbres en fleurs au bord d'un chemin du parc de Lacroix-Laval", caption: "Le parc de Lacroix-Laval au printemps" },
      },
      {
        time: "3 heures",
        title: "Le mont Thou et le mont Cindre",
        hint: "La grande vue sur Lyon",
        facts: "8,6 km en boucle, 261 m de montée",
        text: "On part de la place de la République, à Saint-Cyr-au-Mont-d'Or, pour passer d'un sommet à l'autre, entre bois et prés. Les bus 20 et S7 s'arrêtent à Saint-Cyr.",
        rule: "Du 15 avril au 30 juin, laisse obligatoire hors des allées forestières.",
        to: "Place de la République, 69450 Saint-Cyr-au-Mont-d'Or",
        goal: "le départ",
        photo: { src: `${IMG}lyon-mont-thou-960.webp`, alt: "La plaine et Rillieux-la-Pape vues depuis le mont Thou", caption: "La vue depuis le mont Thou" },
      },
    ],
    closed: [
      { name: "La plupart des parcs et jardins de la Ville", text: "Même en laisse. Tête d'Or, Gerland et Blandan l'accueillent. Ailleurs, lisez le panneau d'entrée." },
      { name: "Plages de Miribel-Jonage", text: "Le reste du Grand Parc se parcourt en laisse." },
      { name: "Aires de jeux et plaine des sports de Parilly", text: "Le parc a deux espaces canins." },
    ],
    practical: [
      { title: "Un vétérinaire de garde, jour et nuit", text: "Le numéro de garde de Lyon :", phone: "04 72 30 40 40" },
      { title: "En métro, tram et bus", text: "Moins de 6 kg : panier, sac ou cage fermés. Au-delà : ticket Waf, attestation, laisse et muselière." },
      { title: "Pour boire", text: "La plupart des parcs ont une fontaine." },
    ],
    ownerPhoto: { src: `${IMG}lyon-chien-fontaine-1280.webp`, alt: "Un chien noir saute hors du bassin d'une fontaine, à Lyon" },
    credits: [
      { text: "Photos recadrées. Jeanne Menjoulet, Flickr :" },
      { text: "passerelle.", url: `${FLICKR}96925387@N00/49909431583/` },
      { text: "FaceMePLS, Flickr :" },
      { text: "rue de la Charité", url: `${FLICKR}38891071@N00/5142751064/` },
      { text: "et" },
      { text: "fontaine des Jacobins (arrière-plan flouté).", url: `${FLICKR}38891071@N00/5113633251/` },
      { text: "Licence CC BY 2.0.", url: `${CC}by/2.0/deed.fr` },
      { text: "Wikimedia Commons :" },
      { text: "Tête d'Or, Flexikon ;", url: `${COMMONS}Parc_de_la_Tête_d'Or_de_Lyon_-_Allée_du_Grand_Camp.jpg` },
      { text: "aqueduc, Otourly ;", url: `${COMMONS}Aqueduc_des_Monts-d'Or_sectionné_à_coté_de_la_route_du_Mont-Thou._003.JPG` },
      { text: "Lacroix-Laval, Michiel1972 ;", url: `${COMMONS}Parc_de_Lacroix-Laval_1.jpg` },
      { text: "mont Thou, Xavier Caré.", url: `${COMMONS}Mont_Thou_-_Vue_sur_Rillieux-la-Pape.jpg` },
      { text: "Licence CC BY-SA 3.0.", url: `${CC}by-sa/3.0/deed.fr` },
    ],
  },
  marseille: {
    departmentCode: "13",
    parksList: true,
    hero: {
      src: `${IMG}marseille-chien-mer-1536.webp`,
      mobile: `${IMG}marseille-chien-mer-mobile-881.webp`,
      alt: "Un chien-loup debout sur les rochers, devant la mer agitée, à Marseille",
      position: "78% 50%",
    },
    outings: [
      {
        time: "20 min",
        title: "L'espace canin de la Moline",
        hint: "Sans laisse, dans le 12e",
        facts: "3 000 m² pour courir",
        text: "Un vrai terrain pour se défouler, dans le parc de la Moline. On le rejoint en laisse par la piste cyclable.",
        to: "Parc de la Moline, 13012 Marseille",
        goal: "le parc",
        photo: { src: `${IMG}marseille-chien-golden-960.webp`, alt: "Portrait d'un golden retriever au soleil", caption: "Un golden, à Marseille", position: "50% 30%" },
      },
      {
        time: "1 heure",
        title: "Le parc Pastré",
        hint: "Sans laisse sur la pelouse du haut",
        facts: "155 avenue de Montredon, bus 19",
        text: "De grandes allées ombragées au pied des collines de Marseilleveyre. En laisse en bas du parc, il court au-dessus de la Villa provençale, une fois le canal passé.",
        to: "155 avenue de Montredon, 13008 Marseille",
        goal: "le parc",
        photo: { src: `${IMG}marseille-pastre-960.webp`, alt: "La pelouse du parc Pastré, avec le massif de Marseilleveyre derrière les pins", caption: "Le parc Pastré, au pied du massif" },
      },
      {
        time: "2 h 30",
        title: "L'île de Pomègues, au Frioul",
        hint: "En bateau depuis le Vieux-Port",
        facts: "5,2 km aller et retour, 135 m de montée",
        text: "Le bateau du Vieux-Port accepte les animaux. Sur l'île, un chemin suit les criques jusqu'au bout de Pomègues. Il n'y a ni ombre ni point d'eau : emportez la gourde et la gamelle.",
        rule: "Laisse obligatoire sur tout l'archipel. De mars à juillet, les goélands nichent : restez sur le chemin.",
        to: "1 quai de la Fraternité, 13001 Marseille",
        goal: "l'embarcadère",
        photo: { src: `${IMG}marseille-pomegues-960.webp`, alt: "Les rochers de l'île de Pomègues et la mer au soleil couchant", caption: "L'île de Pomègues, au Frioul" },
      },
      {
        time: "3 heures",
        title: "De la Madrague à Callelongue",
        hint: "En laisse, sans reprendre la voiture",
        facts: "6,15 km, 457 m de montée",
        text: "On part du terminus du bus 19, à la Madrague de Montredon, et on marche au-dessus de la mer jusqu'à la calanque de Callelongue, puis aux Goudes. Le bus 20 ramène. Pas d'eau avant les Goudes.",
        to: "43.231021,5.354702",
        goal: "le départ",
        photo: { src: `${IMG}marseille-callelongue-960.webp`, alt: "Le petit port de la calanque de Callelongue, entouré de collines", caption: "La calanque de Callelongue" },
      },
      {
        time: "4 heures",
        title: "Le sommet de Marseilleveyre",
        hint: "En laisse, pour chien bien entraîné",
        facts: "7,8 km en boucle, 514 m de montée, assez difficile",
        text: "On monte depuis le parc Pastré et on revient par Samena, avec la ville d'un côté et les îles de l'autre. Aucun point d'eau en route. À éviter par forte chaleur.",
        rule: "Du 1er juin au 30 septembre, l'accès au massif dépend du risque de feu du jour. Consultez la carte avant de partir.",
        to: "155 avenue de Montredon, 13008 Marseille",
        goal: "le départ",
        photo: { src: `${IMG}marseille-marseilleveyre-960.webp`, alt: "Les crêtes calcaires des Calanques, avec le massif de Marseilleveyre au fond", caption: "Le massif de Marseilleveyre, au fond" },
      },
    ],
    closed: [
      { name: "Les plages de la Ville", text: "Toute l'année, même en laisse." },
      { name: "Parcs Borély, Bagatelle et du 26e centenaire", text: "Dans le 8e, les parcs Henri Fabre et Pastré l'accueillent." },
      { name: "Hors des sentiers balisés des Calanques", text: "Sur les sentiers, la laisse est obligatoire." },
    ],
    practical: [
      { title: "Une urgence vétérinaire, jour et nuit", text: "162 avenue des Peintres-Roux, 11e,", phone: "04 91 13 44 44" },
      { title: "En métro, tram et bus", text: "Les petits chiens seulement, dans un panier ou un sac fermé, sur vos genoux." },
      { title: "Pour boire", text: "Une fontaine coule devant l'office de tourisme, 11 La Canebière." },
    ],
    ownerPhoto: { src: `${IMG}marseille-chien-longchamp-1280.webp`, alt: "Un chien noir se lèche le museau au milieu des statues du palais Longchamp, à Marseille" },
    credits: [
      { text: "Photos recadrées." },
      { text: "Chien-loup, image retournée : Jordan Bracco ;", url: `${FLICKR}7414143@N02/51323599352/` },
      { text: "golden : Xavier Häpe ;", url: `${FLICKR}85641110@N00/202829293/` },
      { text: "Pomègues : Jeanne Menjoulet.", url: `${COMMONS}Ile_de_Pomègues,_Frioul_(9219898473).jpg` },
      { text: "Licence CC BY 2.0.", url: `${CC}by/2.0/deed.fr` },
      { text: "Palais Longchamp : Images by Ophelia,", url: `${FLICKR}14142826@N08/5509285077/` },
      { text: "licence CC BY-SA 2.0.", url: `${CC}by-sa/2.0/deed.fr` },
      { text: "Parc Pastré : Robert Valette,", url: `${COMMONS}Campagne_Pastré_à_Marseille.JPG` },
      { text: "licence CC BY-SA 3.0.", url: `${CC}by-sa/3.0/deed.fr` },
      { text: "Callelongue : kallerna ;", url: `${COMMONS}Callelongue_calanque.jpg` },
      { text: "Marseilleveyre : Lu-xin.", url: `${COMMONS}Massif-de-Marseilleveyre.jpg` },
      { text: "Licence CC BY-SA 4.0.", url: `${CC}by-sa/4.0/deed.fr` },
    ],
  },
  toulouse: {
    departmentCode: "31",
    parksList: true,
    hero: {
      src: `${IMG}toulouse-chien-regard-1536.webp`,
      mobile: `${IMG}toulouse-chien-regard-mobile-881.webp`,
      alt: "Un épagneul noir et blanc lève les yeux vers l'objectif, à Toulouse",
      position: "50% 50%",
    },
    outings: [
      {
        time: "20 min",
        title: "La Prairie des Filtres",
        hint: "Un espace sans laisse face à la Garonne",
        facts: "Environ 480 m² clos, cours Dillon",
        text: "La pause la plus simple depuis le centre : la Garonne, les arbres, les façades de brique en face. En laisse sur la prairie, sans laisse dans l'espace canin.",
        rule: "Pour plus de place : le parc de Bourrassol, impasse Pouvillon, environ 920 m².",
        to: "Prairie des Filtres, cours Dillon, 31300 Toulouse",
        goal: "la prairie",
        photo: { src: `${IMG}toulouse-prairie-des-filtres-960.webp`, alt: "La Garonne et les façades de brique vues depuis la Prairie des Filtres", caption: "La Prairie des Filtres en automne" },
      },
      {
        time: "4 km",
        title: "Le tour du lac de la Ramée",
        hint: "À plat, au bord de l'eau",
        facts: "Environ 4 km, à Tournefeuille",
        text: "Un lac de 44 hectares à l'ouest de la ville, avec un chemin tout autour. Le bus 48 s'arrête à La Ramée. Depuis Les Pradettes, une boucle plus longue fait 9,7 km, en 2 h 50.",
        rule: "Gardez-le en laisse. La plage est fermée aux chiens.",
        to: "95 chemin de Larramet, 31170 Tournefeuille",
        goal: "le lac",
        photo: { src: `${IMG}toulouse-la-ramee-960.webp`, alt: "Un sentier au bord du lac de la Ramée, sous les peupliers", caption: "Le lac de la Ramée, à Tournefeuille" },
      },
      {
        time: "1 h 50",
        title: "Les coteaux de Pech David",
        hint: "La vue sur la ville et les Pyrénées",
        facts: "5 km en boucle, 138 m de montée",
        text: "Au sud de Toulouse, une crête d'herbe au-dessus de la Garonne. Par temps clair, on voit les Pyrénées. Le terrain est boueux par endroits après la pluie.",
        rule: "Plus court : la boucle balisée par la Métropole fait 3 km.",
        to: "85 chemin des Côtes-de-Pech-David, 31400 Toulouse",
        goal: "le départ",
        photo: { src: `${IMG}toulouse-pech-david-960.webp`, alt: "Les Pyrénées enneigées vues depuis les coteaux de Pech David", caption: "Les Pyrénées depuis Pech David" },
      },
      {
        time: "2 h 20",
        title: "La Garonne et le canal de Brienne",
        hint: "En laisse, sous les platanes",
        facts: "8 km en boucle, presque à plat",
        text: "Du port de l'Embouchure, on suit le canal de Brienne jusqu'au Bazacle, puis la Garonne par le Pont-Neuf, la Prairie des Filtres et le jardin Raymond VI.",
        to: "43.610328,1.415461",
        goal: "le départ",
        photo: { src: `${IMG}toulouse-canal-de-brienne-960.webp`, alt: "Le canal de Brienne bordé de platanes, avec un pont de brique au fond", caption: "Le canal de Brienne" },
      },
      {
        time: "2 h 30",
        title: "La forêt de Bouconne",
        hint: "Un tracé qui dessine un chien assis",
        facts: "7,9 km en boucle, 63 m de montée",
        text: "Sur la carte, les allées de ce circuit forment un chien assis. Départ de la maison forestière Saint-Louis, à Pujaudran. Emportez de l'eau, il n'y en a pas en forêt.",
        rule: "Du 15 avril au 30 juin, laisse obligatoire hors des allées forestières.",
        to: "43.59824,1.18673",
        goal: "le parking",
        photo: { src: `${IMG}toulouse-foret-de-bouconne-960.webp`, alt: "Deux chemins se séparent dans la forêt de Bouconne, au printemps", caption: "La forêt de Bouconne au printemps" },
      },
    ],
    closed: [
      { name: "Jardins du Muséum", text: "Le parc de la Maourine, à côté, a trois espaces canins." },
      { name: "Plage de la Ramée", text: "Le chemin autour du lac lui reste ouvert." },
      { name: "Jardins de la Ville, pour la 1re catégorie", text: "La 2e catégorie y entre muselée." },
    ],
    practical: [
      { title: "Une urgence vétérinaire, jour et nuit", text: "École vétérinaire, 23 chemin des Capelles. Appelez avant de venir,", phone: "05 61 19 38 62" },
      { title: "En métro, tram et bus", text: "Les petits chiens seulement, dans les bras ou dans un sac." },
      { title: "Ramassage", text: "Un oubli coûte 150 € d'amende." },
    ],
    ownerPhoto: { src: `${IMG}toulouse-chien-harnais-1280.webp`, alt: "Un chien au harnais jaune attend dans une rue de Toulouse" },
    credits: [
      { text: "Photos recadrées." },
      { text: "Épagneul : Céline Nadeau ;", url: `${FLICKR}celinet/5896344434/` },
      { text: "Bouconne : simonsterg.", url: `${FLICKR}simonsterg/125291276/` },
      { text: "Licence CC BY-SA 2.0.", url: `${CC}by-sa/2.0/deed.fr` },
      { text: "Harnais jaune : Jamiecat,", url: `${FLICKR}jamiecat/10798320533/` },
      { text: "licence CC BY 2.0.", url: `${CC}by/2.0/deed.fr` },
      { text: "Prairie des Filtres : Pistolero,", url: `${COMMONS}Toulouse_Prairie_des_filtres_02.jpg` },
      { text: "licence CC BY 3.0.", url: `${CC}by/3.0/deed.fr` },
      { text: "Pech David : gerard_de_f,", url: `${COMMONS}Pyrénéestoulouse.jpg` },
      { text: "licence CC BY 2.5.", url: `${CC}by/2.5/deed.fr` },
      { text: "La Ramée : Olybrius,", url: `${COMMONS}Tournefeuille_-_La_Ramée_-_20110906_(2).jpg` },
      { text: "licence CC BY-SA 3.0.", url: `${CC}by-sa/3.0/deed.fr` },
      { text: "Canal de Brienne : Kuremu Sakura,", url: `${COMMONS}Canal_de_Brienne_5.jpg` },
      { text: "licence CC BY-SA 4.0.", url: `${CC}by-sa/4.0/deed.fr` },
    ],
  },
  paris: {
    departmentCode: "75",
    parksList: true,
    hero: {
      src: `${IMG}paris-chien-tuileries-1536.webp`,
      mobile: `${IMG}paris-chien-tuileries-mobile-881.webp`,
      alt: "Un braque roux dans une allée des Tuileries, devant le Louvre, au soleil couchant",
      position: "54% 50%",
    },
    outings: [
      {
        time: "20 min",
        title: "L'espace canin de Georges-Brassens",
        hint: "Sans laisse, dans le 15e",
        facts: "2 place Jacques-Marette",
        text: "Un enclos pour se défouler, au bord d'un grand parc avec bassin et vignes. La Ville compte 45 espaces canins : sa carte donne le plus proche de chez vous.",
        to: "2 place Jacques-Marette, 75015 Paris",
        goal: "l'espace canin",
        photo: { src: `${IMG}paris-georges-brassens-960.webp`, alt: "Le bassin et le beffroi du parc Georges-Brassens", caption: "Le parc Georges-Brassens" },
      },
      {
        time: "1 heure",
        title: "Courir au bois de Vincennes",
        hint: "Sans laisse, plus d'un hectare",
        facts: "Route de la Pyramide, au nord de l'hippodrome",
        text: "Deux enclos côte à côte, de la place pour lancer une balle. Partout ailleurs dans le bois, la laisse reste obligatoire.",
        to: "48.82795,2.45130",
        goal: "les enclos",
        photo: { src: `${IMG}paris-bouledogue-pelouse-960.webp`, alt: "Un bouledogue anglais blanc et bringé sur une pelouse", caption: "Un bouledogue, à Paris" },
      },
      {
        time: "4,5 km",
        title: "La Coulée verte René-Dumont",
        hint: "En laisse, loin des voitures",
        facts: "De Bastille à Vincennes",
        text: "Une ancienne voie ferrée devenue jardin, d'abord en hauteur, puis au niveau de la rue. Un espace canin attend au 2 avenue Émile-Laurent. Début 2027, l'ascenseur du 34 rue de Lyon est en panne : prenez celui de la rue Hector-Malot.",
        to: "Coulée verte René-Dumont, 75012 Paris",
        goal: "la promenade",
        photo: { src: `${IMG}paris-coulee-verte-960.webp`, alt: "Une allée de la Coulée verte René-Dumont, entre les arbres et les immeubles", caption: "La Coulée verte, dans le 12e" },
      },
      {
        time: "2 h 40",
        title: "La boucle du bois de Boulogne",
        hint: "Le lac, la cascade, une pause sans laisse",
        facts: "9,2 km en boucle, à plat",
        text: "Depuis le métro Boulogne-Jean-Jaurès, on passe par la Grande Cascade et le lac Inférieur. La pelouse de l'Espérance et celle de Longchamp ont un espace où le chien court sans laisse.",
        to: "48.842234,2.24004",
        goal: "le départ",
        photo: { src: `${IMG}paris-bois-de-boulogne-960.webp`, alt: "Le lac Inférieur du bois de Boulogne, entouré d'arbres", caption: "Le lac Inférieur" },
      },
      {
        time: "3 h 30",
        title: "Les lacs du bois de Vincennes",
        hint: "La plus longue, en laisse",
        facts: "11,7 km en boucle, à plat",
        text: "Du lac Daumesnil, on rejoint les autres lacs du bois par les ruisseaux et les sous-bois. Départ avenue de Saint-Maurice.",
        rule: "Baignade interdite. Les îles des lacs des Minimes et de Saint-Mandé lui sont fermées.",
        to: "48.827894,2.419478",
        goal: "le départ",
        photo: { src: `${IMG}paris-lac-daumesnil-960.webp`, alt: "Des bernaches nagent sur le lac Daumesnil, au bois de Vincennes", caption: "Le lac Daumesnil" },
      },
    ],
    closed: [
      { name: "Petite Ceinture et cimetières", text: "Chiens guides et d'assistance seulement." },
      { name: "Enclos forestiers des deux bois", text: "Le règlement des bois les lui interdit, même en laisse." },
      { name: "Pelouses des jardins", text: "Dans les 165 espaces verts ouverts, il reste dans les allées." },
    ],
    practical: [
      { title: "Une urgence vétérinaire, jour et nuit", text: "École vétérinaire d'Alfort, 7 avenue du Général-de-Gaulle, à Maisons-Alfort. Appelez avant de venir,", phone: "01 43 96 72 72" },
      { title: "En métro et RER", text: "Petit chien gratuit, dans un sac. Grand chien en laisse et muselé." },
      { title: "Ramassage", text: "Un oubli coûte 135 € d'amende." },
    ],
    ownerPhoto: { src: `${IMG}paris-bouledogue-jouet-1280.webp`, alt: "Un bouledogue anglais mâchonne son jouet sur son coussin, à la maison" },
    credits: [
      { text: "Photos recadrées." },
      { text: "Tuileries : sporkist ;", url: `${FLICKR}sporkist/2100311011/` },
      { text: "Georges-Brassens : besopha ;", url: `${COMMONS}Parc_Georges_Brassens,_Paris_2015.jpg` },
      { text: "lac Daumesnil : Guilhem Vellut.", url: `${COMMONS}Lac_Daumesnil_@_Bois_de_Vincennes_@_Paris_(23890016696).jpg` },
      { text: "Licence CC BY 2.0.", url: `${CC}by/2.0/deed.fr` },
      { text: "Bouledogue : Philippe Roos,", url: `${FLICKR}elisaphi/3754361395/` },
      { text: "au parc et à la maison,", url: `${FLICKR}elisaphi/3747371052/` },
      { text: "licence CC BY-SA 2.0.", url: `${CC}by-sa/2.0/deed.fr` },
      { text: "Bois de Boulogne : Polymagou,", url: `${COMMONS}Lac_inférieur_du_bois_de_Boulogne,_Paris_12.jpg` },
      { text: "licence CC BY-SA 4.0.", url: `${CC}by-sa/4.0/deed.fr` },
      { text: "Coulée verte : André Alliot, licence CC0, visages floutés.", url: `${COMMONS}Coulée_verte_René-Dumont_-_Paris.jpg` },
    ],
  },
};
