/**
 * Lot GVIL14 (01/01/2027) : guides de ville bâtis autour de vraies sorties,
 * maquette « Guide d'Annecy, nouvelle maquette » validée par Jérémie le 01/01.
 *
 * Une ville entre ici avec des sorties lues une par une : un départ, une durée
 * ou une taille, et la règle de laisse de chaque lieu. Une durée, un dénivelé
 * ou une règle sans source ne s'écrit pas. Les sources vont dans
 * `GUIDE_OVERRIDES[ville].sources`. Verrou : src/__tests__/gvil14/.
 */
export type OutingTone = "libre" | "laisse";

export interface Outing {
  /** Temps ou envie, au-dessus du titre : « Deux heures, sans voiture ». */
  when: string;
  title: string;
  /** Longueur, durée, montée ou adresse, en une ligne. */
  facts: string;
  text: string;
  rule: string;
  tone: OutingTone;
  /** Arrivée de l'itinéraire : « latitude,longitude » ou un nom avec la commune. */
  to: string;
  photo?: { src: string; alt: string; caption: string };
  /** Position du numéro sur la carte dessinée. */
  at?: [number, number];
}

export interface OutingsMap {
  viewBox: string;
  label: string;
  /** Surfaces d'eau, en points SVG. */
  water: string[];
  /** Surfaces boisées, en tracés SVG. */
  woods: string[];
  names: { x: number; y: number; text: string; strong?: boolean }[];
  /** Lieux fermés aux chiens. */
  closed: [number, number][];
}

/** Période de l'année où la laisse devient obligatoire partout. Jours au format mois × 100 + jour. */
export interface LeashSeason {
  from: number;
  to: number;
  title: string;
  text: string;
  freeNow: string;
  freeNowText: string;
  leashNow: string;
  leashNowText: string;
  freeKey: string;
  leashKey: string;
}

export interface CityOutings {
  hero: { src: string; mobile: string; alt: string };
  /** Accès directs, `target` est le rang de la sortie, à partir de 1. */
  chips: { label: string; target: number }[];
  season?: LeashSeason;
  listTitle: string;
  listNote: string;
  map?: OutingsMap;
  outings: Outing[];
  closed: { name: string; text: string }[];
  practical: { title: string; text: string }[];
  vets: { name: string; address: string; phone: string }[];
  ownerTitle: string;
  credits: { text: string; url?: string }[];
}

const IMG = "/images/guides/";

export const CITY_OUTINGS: Record<string, CityOutings> = {
  annecy: {
    hero: { src: `${IMG}annecy-lac-1536.webp`, mobile: `${IMG}annecy-lac-mobile-800.webp`, alt: "Annecy vue du mont Veyrier : la vieille ville, le Pâquier et le lac" },
    chips: [
      { label: "Une courte pause", target: 1 },
      { label: "Deux heures", target: 2 },
      { label: "Une demi-journée", target: 4 },
      { label: "Nager", target: 5 },
    ],
    season: {
      from: 415,
      to: 630,
      title: "Du 1er juillet au 14 avril, il peut courir en forêt",
      text: "Au printemps, la laisse est obligatoire partout dans les espaces naturels d'Annecy, chemins compris : c'est le temps des naissances et des nids.",
      freeNow: "En ce moment, il peut courir en forêt",
      freeNowText: "Jusqu'au 14 avril, sur les chemins de la forêt communale. Du 15 avril au 30 juin, la laisse devient obligatoire partout dans les espaces naturels d'Annecy : c'est le temps des naissances et des nids.",
      leashNow: "En ce moment, la laisse est obligatoire en forêt",
      leashNowText: "Jusqu'au 30 juin, c'est le temps des naissances et des nids. Le caniparc du Colovry reste ouvert sans laisse.",
      freeKey: "Sans laisse sur les chemins de la forêt communale et sur quatre prairies",
      leashKey: "En laisse dans tous les espaces naturels, du 15 avril au 30 juin",
    },
    listTitle: "Cinq sorties autour du lac",
    listNote: "Les numéros renvoient aux sorties. Les croix marquent les lieux fermés aux chiens.",
    map: {
      viewBox: "-130 190 1270 1330",
      label: "Carte du lac d'Annecy avec les cinq sorties et les lieux fermés aux chiens",
      water: ["262,340 266,348 293,351 297,359 288,369 301,373 317,392 307,394 313,407 319,407 353,441 373,450 375,470 366,497 364,525 369,532 371,604 378,635 370,660 380,677 377,699 377,711 381,713 371,745 377,751 388,746 385,750 388,752 378,755 377,766 394,781 396,808 416,813 425,826 438,827 445,844 444,874 465,892 485,888 484,902 510,906 517,896 528,911 576,910 587,905 596,928 594,940 607,948 626,988 653,1008 671,1038 682,1046 700,1045 702,1051 724,1068 753,1070 769,1064 779,1069 810,1046 805,1030 810,1030 817,1080 824,1088 829,1114 815,1148 826,1195 842,1220 839,1231 854,1322 859,1392 864,1409 871,1411 873,1421 906,1419 916,1403 931,1403 944,1381 958,1381 977,1370 979,1362 969,1348 968,1337 991,1292 990,1277 980,1211 967,1190 970,1172 965,1153 953,1135 954,1121 919,1118 905,1110 893,1070 905,1043 903,1031 886,1014 883,987 865,983 838,962 836,954 841,953 844,940 841,934 810,929 766,946 718,933 689,915 686,894 691,864 679,821 687,792 678,770 666,761 661,746 671,706 591,566 588,558 591,539 567,458 533,430 531,409 499,358 481,302 459,291 431,297 428,306 423,309 421,303 396,308 384,327 374,324 374,335 356,317 353,305 321,317 310,332 291,347 269,346"],
      woods: [
        "M-60 560Q60 470 190 520Q300 700 260 900Q330 1150 240 1420Q60 1500 -70 1380Z",
        "M560 330Q720 260 830 420Q900 600 800 760Q720 700 640 560Z",
        "M716 800Q820 760 850 850Q850 930 770 945Q700 900 716 800Z",
      ],
      names: [
        { x: 120, y: 430, text: "Annecy", strong: true },
        { x: 40, y: 800, text: "Semnoz" },
        { x: 640, y: 430, text: "Mont Veyrier" },
        { x: 240, y: 740, text: "Sévrier" },
        { x: 890, y: 930, text: "Talloires" },
        { x: 640, y: 1465, text: "Doussard" },
      ],
      closed: [[352, 352], [300, 440], [205, 290], [905, 1462]],
    },
    outings: [
      {
        when: "Une courte pause",
        title: "Le caniparc du Colovry",
        facts: "1 700 m², avenue du Petit-Port, à 1,9 km du centre",
        text: "Le bon endroit quand on a vingt minutes et un chien à défouler. Il se trouve face à la plage d'Albigny, où les chiens n'entrent pas.",
        rule: "Sans laisse, toute l'année.",
        tone: "libre",
        to: "45.905407,6.1490921",
        photo: { src: `${IMG}annecy-albigny-960.webp`, alt: "La plage d'Albigny et le lac, face au mont Veyrier", caption: "La plage d'Albigny, en face" },
        at: [412, 262],
      },
      {
        when: "Deux heures, sans voiture",
        title: "Le long du Thiou",
        facts: "7 km aller et retour, 2 h 10, à plat",
        text: "On part des Jardins de l'Europe, on traverse la vieille ville, puis on suit la rivière sous les arbres, entre lavoirs et moulins. Le dernier bout longe une route sur 500 mètres.",
        rule: "En laisse. L'arrêté réserve aussi deux parties sans laisse de chaque côté de la voie rapide, du 1er juillet au 14 avril.",
        tone: "laisse",
        to: "45.8990,6.1290",
        photo: { src: `${IMG}annecy-thiou-960.webp`, alt: "Le Thiou et ses façades colorées dans la vieille ville d'Annecy", caption: "Le Thiou dans la vieille ville, au départ" },
        at: [215, 360],
      },
      {
        when: "Deux heures, avec vue",
        title: "Le Roc de Chère",
        facts: "5,7 km, 2 h, 197 m de montée, facile",
        text: "Une boucle en forêt au-dessus du lac, avec un belvédère à mi-parcours. Départ du parking du Bouverat, à Menthon-Saint-Bernard, à 15 minutes d'Annecy. La ligne 60 s'arrête au village.",
        rule: "Laisse obligatoire du 15 avril au 30 juin, conseillée le reste de l'année.",
        tone: "laisse",
        to: "45.8572,6.1917",
        photo: { src: `${IMG}annecy-roc-de-chere-960.webp`, alt: "Le Roc de Chère, falaise boisée au-dessus du lac d'Annecy", caption: "Le Roc de Chère vu du lac" },
        at: [740, 795],
      },
      {
        when: "Une demi-journée en forêt",
        title: "Le vallon de Sainte-Catherine",
        facts: "3 h, 320 m de montée, facile",
        text: "Depuis le parking de Vovray, on monte dans la forêt du Semnoz jusqu'à l'ancien couvent. Dix minutes de plus mènent à la croix, d'où l'on voit le sud d'Annecy. Une prairie de 2 200 m² jouxte le parking de Sainte-Catherine.",
        rule: "Sans laisse sur les chemins de la commune d'Annecy et sur la prairie, du 1er juillet au 14 avril.",
        tone: "libre",
        to: "45.8780,6.1156",
        photo: { src: `${IMG}annecy-foret-semnoz-960.webp`, alt: "Un sentier dans la forêt du Semnoz", caption: "La forêt du Semnoz" },
        at: [150, 590],
      },
      {
        when: "Pour nager",
        title: "La plage de Glière",
        facts: "Doussard, à la sortie du village vers Talloires",
        text: "Une bande d'herbe au bord de l'eau, plus calme que la grande plage, avec vue sur les Bauges. Le soir, la lumière est belle pour un pique-nique. Le parking est payant de mai à septembre.",
        rule: "Baignade avec son chien permise, selon l'office de tourisme. Lisez le panneau en arrivant.",
        tone: "libre",
        to: "Plage de Glière, Doussard",
        at: [1010, 1385],
      },
    ],
    closed: [
      { name: "Les plages d'Annecy", text: "Albigny, Impérial, Marquisats. Fermées même en laisse, et la baignade des chiens est interdite sur les rives de la ville." },
      { name: "Le parc du Haras", text: "En centre-ville. Seuls les chiens guides y entrent." },
      { name: "La réserve du Bout du Lac", text: "À Doussard. Fermée même en laisse, pour la faune." },
      { name: "Douss'plage", text: "À Doussard aussi. Pour nager, allez à la plage de Glière." },
    ],
    practical: [
      { title: "De l'eau en ville", text: "La Ville a posé des abreuvoirs pour chiens, dont un rue de l'Évêché." },
      { title: "Des sacs", text: "225 distributeurs gratuits et 28 canisites. Le ramassage est obligatoire." },
      { title: "En bus", text: "Petit chien dans un panier fermé. Les autres en laisse et muselés, si le bus a de la place et que le conducteur est d'accord." },
      { title: "En bateau", text: "La Compagnie des Bateaux accepte les chiens en laisse." },
      { title: "L'été", text: "17 jours par an dépassent 30 degrés. Sortez tôt et touchez le sol de la main avant de partir." },
      { title: "En alpage", text: "Plus de 500 bêtes montent au Semnoz dès juin. Laisse courte près des troupeaux, et passez au large des chiens qui les gardent." },
    ],
    vets: [
      { name: "Clinique Lafayette", address: "9 rue Thomas Ruphy, à 900 m du centre", phone: "04 50 23 36 95" },
      { name: "Dr Alsina", address: "24 avenue de Genève, à 1,2 km", phone: "04 50 67 57 97" },
      { name: "Clinique République", address: "36 avenue de la République, à 1,5 km", phone: "04 50 46 53 33" },
    ],
    ownerTitle: "Vous partez ? Il garde ses balades d'Annecy.",
    credits: [
      { text: "Photos recadrées. Annecy, Albigny et Semnoz : Guilhem Vellut. Vieille ville : Daniel Jolivet.", url: undefined },
      { text: "Licence CC BY 2.0.", url: "https://creativecommons.org/licenses/by/2.0/deed.fr" },
      { text: "Roc de Chère : William Crochot, Wikimedia Commons,", url: "https://commons.wikimedia.org/wiki/File:Roc_de_Ch%C3%A8re_-_227.jpg" },
      { text: "licence CC BY-SA 4.0.", url: "https://creativecommons.org/licenses/by-sa/4.0/deed.fr" },
      { text: "Contour du lac : contributeurs d'OpenStreetMap.", url: "https://www.openstreetmap.org/copyright" },
    ],
  },
};
