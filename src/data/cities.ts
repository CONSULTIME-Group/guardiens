export type ZoneProfile = "montagne" | "urbain" | "périurbain";

export interface CityData {
 slug: string;
 name: string;
 department: string;
 departmentCode: string;
 coordinates: { lat: number; lng: number };
 zoneProfile: ZoneProfile;
 keywordPrimary: string;
 keywordSecondary: string[];
 h1: string;
 metaDescription: string;
 riskProfile: string[];
 expertiseTips: string[];
 heroImageAlt: string;
}

export const CITIES: CityData[] = [
 {
 slug: "annecy",
 name: "Annecy",
 department: "Haute-Savoie",
 departmentCode: "74",
 coordinates: { lat: 45.8992, lng: 6.1294 },
 zoneProfile: "montagne",
 keywordPrimary: "house-sitting Annecy",
 keywordSecondary: [
 "garde maison Annecy",
 "pet sitting Haute-Savoie",
 "gardien de maison Annecy",
 "home sitter Annecy",
 ],
 h1: "Garde de maison, de chien et de chat à Annecy : un gardien chez vous",
 metaDescription:
    "Home sitting à Annecy : un home sitter loge chez vous et veille sur votre maison et vos animaux. Règles chiens et lac, gardiens à proximité, inscription gratuite.",
 riskProfile: [
 "Hiver : gel et neige possibles, consignes de chauffage et d'accès à prévoir",
 "Été : forte affluence autour du lac, sorties à décaler tôt le matin",
 ],
 expertiseTips: [
 "Précisez par écrit le réglage du chauffage et la mise hors gel si vous partez en hiver.",
 "Indiquez les lieux de promenade habituels de votre chien et les règles de laisse.",
 ],
 heroImageAlt:
 "Le lac d'Annecy et les montagnes qui l'entourent",
 },
 {
 slug: "lyon",
 name: "Lyon",
 department: "Rhône",
 departmentCode: "69",
 coordinates: { lat: 45.764, lng: 4.8357 },
 zoneProfile: "urbain",
  keywordPrimary: "home sitter Lyon",
  keywordSecondary: [
  "pet sitter Lyon",
  "home sitting Lyon",
  "home sitter Lyon",
  "garde animaux Lyon",
  "gardien maison Lyon",
  "house-sitting Lyon",
  "garde chien Lyon",
  ],
  h1: "Garde de maison, de chien et de chat à Lyon : un gardien chez vous",
  metaDescription:
    "Home sitting à Lyon : un home sitter loge chez vous et veille sur votre chien, votre chat et votre logement. Gardiens à proximité, inscription gratuite.",
 riskProfile: [
 "Été : fortes chaleurs en ville, sorties tôt le matin et tard le soir",
 "Logements en étage : ascenseur, interphone et règles de copropriété à expliquer",
 ],
 expertiseTips: [
 "Laissez les badges de résidence et une liste des contacts de l'immeuble.",
 "Précisez les horaires de sortie souhaités en cas de forte chaleur.",
 ],
 heroImageAlt:
 "Vue de Lyon depuis la colline de Fourvière",
 },
 {
 slug: "grenoble",
 name: "Grenoble",
 department: "Isère",
 departmentCode: "38",
 coordinates: { lat: 45.1885, lng: 5.7245 },
 zoneProfile: "urbain",
 keywordPrimary: "house-sitting Grenoble",
 keywordSecondary: [
 "garde maison Grenoble",
 "pet sitting Isère",
 "house sitter Grenoble",
 "home sitter Grenoble",
 "home sitting Grenoble",
 ],
 h1: "Home sitting à Grenoble : faire garder sa maison et ses animaux",
 metaDescription:
    "Home sitting à Grenoble : un home sitter loge chez vous et veille sur votre maison et vos animaux. Zones chiens des parcs, gardiens à proximité, inscription gratuite.",
 riskProfile: [
 "Hiver : épisodes de pollution possibles, durée des sorties à convenir",
 "Maisons en pente : accès par temps de neige à anticiper",
 ],
 expertiseTips: [
 "Indiquez quelle durée de sortie vous souhaitez en cas d'épisode de pollution.",
 "Expliquez l'accès au logement et le stationnement.",
 ],
 heroImageAlt:
 "Grenoble et les massifs qui l'entourent",
 },
 {
 slug: "caluire-et-cuire",
 name: "Caluire-et-Cuire",
 department: "Rhône",
 departmentCode: "69",
 coordinates: { lat: 45.796, lng: 4.851 },
 zoneProfile: "périurbain",
 keywordPrimary: "house-sitting Caluire-et-Cuire",
 keywordSecondary: [
 "garde maison Caluire",
 "pet sitting nord Lyon",
 "gardien maison Caluire",
 ],
 h1: "Garde de maison, de chien et de chat à Caluire-et-Cuire : un gardien chez vous",
 metaDescription:
    "Home sitting à Caluire-et-Cuire : un home sitter loge chez vous et veille sur votre maison et vos animaux. Gardiens à proximité, inscription gratuite.",
 riskProfile: [
 "Inondations Saône : quais bas inondables décembre à mars, logements proches à surveiller",
 "Jardins avec piscine : fermeture sécurisée à vérifier avant chaque mission",
 ],
 expertiseTips: [
 "Indiquez dans le guide de la maison les accès à utiliser en période de crue.",
 "Notez les consignes de sécurité de la piscine dans l'accord de garde.",
 ],
 heroImageAlt:
 "Garde de maison à Caluire-et-Cuire, au nord de Lyon",
 },
 {
 slug: "chambery",
 name: "Chambéry",
 department: "Savoie",
 departmentCode: "73",
 coordinates: { lat: 45.5646, lng: 5.9178 },
 zoneProfile: "montagne",
 keywordPrimary: "house-sitting Chambéry",
 keywordSecondary: [
 "garde maison Chambéry",
 "pet sitting Savoie",
 "gardien maison Chambéry",
 "home sitter Chambéry",
 "home sitting Chambéry",
 ],
 h1: "Garde de maison, de chien et de chat à Chambéry : un gardien chez vous",
 metaDescription:
    "Home sitting à Chambéry : un home sitter loge chez vous et veille sur votre maison et vos animaux en Savoie. Gardiens à proximité, inscription gratuite.",
 riskProfile: [
 "Verglas fréquent novembre à mars, notamment sur les hauteurs de Jacob-Bellecombette",
 "Brouillard matinal automnal persistent : vigilance pour les sorties tôt le matin",
 ],
 expertiseTips: [
 "Précisez les horaires de sortie des animaux à privilégier les jours de verglas.",
 "Signalez la pompe de relevage de la cave et son fonctionnement en hiver.",
 ],
 heroImageAlt:
 "Garde de maison à Chambéry, Savoie",
 },
];
