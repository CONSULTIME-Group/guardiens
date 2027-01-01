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
  closed: { name: string; text: string }[];
  practical: { title: string; text: string; phone?: string }[];
  ownerPhoto: { src: string; alt: string };
  credits: { text: string; url?: string }[];
}

const IMG = "/images/guides/";
const COMMONS = "https://commons.wikimedia.org/wiki/File:";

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
  },
};
