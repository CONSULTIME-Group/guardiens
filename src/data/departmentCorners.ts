/**
 * Lot DEP10 : « Où se trouve votre maison dans le X ? », la fiche par coin des pages département.
 * Écrit pour un propriétaire. Une information, une seule place : les saisons sont dans `year`, nulle part ailleurs.
 * Une règle pour les chiens vient d'une mairie, d'un département, d'un parc ou d'un office de tourisme,
 * et dit la même chose que nos guides de ville.
 * Le nombre de gardiens n'est jamais écrit ici : il est lu en base (src/hooks/useCornerSitters.ts).
 * Les dates de vacances se renouvellent chaque année scolaire.
 */
import lyon from "@/assets/corners/lyon.webp";
import beaujolais from "@/assets/corners/beaujolais.webp";
import montsLyonnais from "@/assets/corners/monts-lyonnais.webp";
import givors from "@/assets/corners/givors.webp";
import bordeaux from "@/assets/corners/bordeaux.webp";
import bassin from "@/assets/corners/bassin.webp";
import medoc from "@/assets/corners/medoc.webp";
import estGironde from "@/assets/corners/est-gironde.webp";
import marseille from "@/assets/corners/marseille.webp";
import aix from "@/assets/corners/aix.webp";
import alpilles from "@/assets/corners/alpilles.webp";
import camargue from "@/assets/corners/camargue.webp";

export interface Corner {
  /** Le même nom que la zone de la carte (src/data/departmentMaps.ts). */
  id: string;
  name: string;
  image: string;
  alt: string;
  /** Point de comptage : « gardiens inscrits à moins de 30 km de ... ». */
  near: { of: string; lat: number; lng: number };
  /** Où va le chien : [statut, lieux]. */
  dog: [string, string][];
  see: string[];
  table: string[];
  tip: string;
  /** À dire dans l'annonce, trois points. */
  write: string[];
  guide: { label: string; slug: string } | null;
}
export interface YearItem { color: "gold" | "blue" | "terra"; title: string; text: string; row: number; /** Début et fin, MM-JJ. */ bars: [string, string][] }
export interface Holiday { from: string; to: string; text: string }
export interface DepartmentCorners { corners: Corner[]; station: string; holidays: Holiday[]; year: YearItem[]; sources: { label: string; url: string }[] }

const VACANCES = { label: "Calendrier scolaire, Éducation nationale", url: "https://www.education.gouv.fr/calendrier-scolaire-100148" };
const METEO = (station: string) => ({ label: `Météo-France, moyennes 1991-2020, ${station}`, url: "https://meteo.data.gouv.fr" });

export const DEPARTMENT_CORNERS: Record<string, DepartmentCorners> = {
  "rhone": {
    corners: [
      {
        id: "lyon", name: "Lyon et sa couronne", image: lyon, alt: "Des toits et un clocher au soleil couchant",
        near: { of: "de Lyon", lat: 45.757, lng: 4.832 },
        dog: [
          ["En laisse", "Tête d'Or (1 mètre au plus), Gerland, Blandan, les berges du Rhône, Parilly et la Feyssine."],
          ["Sans laisse", "Les aires de la Tête d'Or et de Gerland, le Clos Layat (8e, 800 m²), les deux parcs canins de Parilly, cinq espaces à Villeurbanne."],
          ["Fermé", "La plupart des autres parcs de Lyon, en principe, et presque tous ceux de Villeurbanne. Le panneau d'entrée le précise."],
        ],
        see: ["Le Vieux-Lyon et ses traboules", "La vue depuis Fourvière", "Le marché de la Croix-Rousse"],
        table: ["La quenelle, sauce Nantua", "La cervelle de canut, fromage frais aux herbes", "La tarte à la praline, et les bugnes en février"],
        tip: "Dans les transports, un chien de moins de 6 kg voyage dans un panier fermé. Au-delà, il lui faut un ticket Waf, une laisse et une muselière.",
        write: ["L'étage et le code", "Où se garer", "Le parc préféré de votre chien"],
        guide: { label: "Toutes les adresses pour sortir un chien à Lyon", slug: "lyon" },
      },
      {
        id: "beaujolais", name: "Le Beaujolais et les pierres dorées", image: beaujolais, alt: "Un chat, du raisin et du fromage sur une nappe, dans les vignes",
        near: { of: "de Belleville", lat: 46.108, lng: 4.748 },
        dog: [
          ["En laisse", "La voie verte, 15 kilomètres de Belleville à Beaujeu, au milieu des vignes. Vélos et rollers y passent aussi."],
          ["Sans laisse", "Les 21 parcs à chiens de Villefranche."],
          ["Fermé", "Les autres parcs de Villefranche, même en laisse."],
        ],
        see: ["Oingt, village aux murs ocre", "Le mont Brouilly et sa vue", "Le cloître roman de Salles-Arbuissonnas"],
        table: ["Les crus du Beaujolais, chez le vigneron", "Le saucisson au gène, cuit au marc de raisin", "Les huiles pressées à Beaujeu"],
        tip: "Pendant les vendanges, les tracteurs occupent les petites routes. Prévenez votre gardien si votre maison est au milieu des vignes.",
        write: ["S'il faut une voiture", "Les commerces proches", "Le poêle et le bois"],
        guide: { label: "Toutes les balades dans le Beaujolais", slug: "beaujolais" },
      },
      {
        id: "monts", name: "Les monts du Lyonnais", image: montsLyonnais, alt: "Un chemin de campagne entre deux murs de pierre",
        near: { of: "d'Yzeron, Lyon compris", lat: 45.707, lng: 4.59 },
        dog: [
          ["En laisse", "Le lac du Ronzey, à Yzeron, et les sentiers qui montent vers les crêtes."],
          ["En forêt", "Du 15 avril au 30 juin, la laisse est obligatoire dès que l'on quitte les allées."],
        ],
        see: ["Saint-Symphorien-sur-Coise, bourg médiéval perché", "Les Alpes depuis Yzeron, par temps clair", "Le signal de Saint-André, à plus de 900 mètres"],
        table: ["Le saucisson sec de Saint-Symphorien", "Le patchi, fourré aux fruits ou à la crème", "Les vins des coteaux du Lyonnais"],
        tip: "Le marché de Saint-Symphorien-sur-Coise se tient le mercredi matin.",
        write: ["Le temps pour rejoindre Lyon", "Si le téléphone passe bien", "La route en hiver"],
        guide: { label: "Toutes les balades dans les monts du Lyonnais", slug: "monts-du-lyonnais" },
      },
      {
        id: "sud", name: "Le sud, de Givors à Condrieu", image: givors, alt: "Un pont de pierre et des maisons au bord de l'eau",
        near: { of: "de Condrieu", lat: 45.464, lng: 4.768 },
        dog: [
          ["En laisse", "À Givors : les berges du Gier, le parc Normandie-Niemen et celui de la Maison du fleuve Rhône."],
          ["Sans laisse", "Le parc du Moulin, que la Ville de Givors classe en accès libre."],
          ["Fermé", "Cinq espaces de Givors, dont le parc des Sports et le quai de la navigation."],
        ],
        see: ["Les vignes en terrasses d'Ampuis", "Les sentiers du Pilat, au-dessus de Condrieu", "La ViaRhôna, à vélo le long du fleuve"],
        table: ["La rigotte de Condrieu, petit fromage de chèvre", "Le condrieu, un blanc", "La côte-rôtie, un rouge"],
        tip: "En forêt, du 15 avril au 30 juin, le chien reste en laisse dès que l'on quitte les allées.",
        write: ["Le portail et les clés", "Le potager à arroser", "La gare la plus proche"],
        guide: { label: "Toutes les balades à Givors", slug: "givors" },
      },
    ],
    station: "près de Lyon",
    holidays: [{ from: "2027-02-13", to: "2027-03-01", text: "13 février au 1er mars" }, { from: "2027-04-10", to: "2027-04-26", text: "10 au 26 avril" }],
    year: [
      { color: "gold", title: "Le 8 décembre", text: "La Fête des Lumières : plusieurs soirs de foule dans le centre de Lyon.", row: 0, bars: [["12-05", "12-12"]] },
      { color: "blue", title: "44 jours de gel", text: "De novembre à mars surtout. Le réglage du chauffage, et le robinet d'eau du jardin à fermer.", row: 1, bars: [["01-01", "03-20"], ["11-15", "12-31"]] },
      { color: "terra", title: "33 jours à 30 °C et plus", text: "L'heure des volets, la pièce la plus fraîche, et la sortie du chien, tôt le matin.", row: 1, bars: [["06-01", "08-31"]] },
    ],
    sources: [
      { label: "Ville de Lyon, la place du chien en ville", url: "https://oye.participer.lyon.fr/processes/chiensenville" },
      { label: "Ville de Villeurbanne, mon chien en ville", url: "https://www.villeurbanne.fr/fiches-pratiques/cabinet-du-maire/mon-chien-en-ville" },
      { label: "Métropole de Lyon, données Parcs et jardins", url: "https://data.grandlyon.com/portail/fr/jeux-de-donnees/parcs-et-jardins-de-la-metropole-de-lyon/info" },
      { label: "AF3V, voie verte du Beaujolais", url: "https://www.af3v.org/les-voies-vertes/voies/127-voie-verte-du-beaujolais/" },
      { label: "Offices de tourisme des monts du Lyonnais, lac du Ronzey", url: "https://www.montsdulyonnaistourisme.fr/content/uploads/2020/08/article-spots-piquenique-mdl2020.pdf" },
      { label: "Ville de Lyon, aires canines du 8e", url: "https://mairie8.lyon.fr/vie-pratique/nature-en-ville/les-aires-debats-canins" },
      { label: "Office de tourisme de Lyon, avec un chien", url: "https://www.visiterlyon.com/lyon-pratique/bons-plans/lyon-avec-un-chien" },
      { label: "Métropole de Lyon, chiens au parc de Parilly", url: "https://www.grandlyon.com/fileadmin/user_upload/media/pdf/environnement/parcs/20230502_parcparilly_chien.pdf" },
      { label: "Service-Public, chiens en forêt", url: "https://www.service-public.gouv.fr/particuliers/actualites/A17343" },
      METEO("Saint-Genis-Laval"),
      VACANCES,
    ],
  },
  "gironde": {
    corners: [
      {
        id: "bordeaux", name: "Bordeaux et sa métropole", image: bordeaux, alt: "Une rue bordée de maisons claires, un arbre d'automne et un vélo",
        near: { of: "de Bordeaux", lat: 44.838, lng: -0.579 },
        dog: [
          ["En laisse", "Tous les espaces verts de la Ville, en restant dans les allées."],
          ["Sans laisse", "Dix-neuf parcs à chiens, dont ceux du parc Rivière, le plus grand, du Jardin public et du parc Bordelais."],
          ["Fermé", "Les cimetières, les aires de jeux, les pelouses et les massifs."],
        ],
        see: ["Les quais et le miroir d'eau", "Le marché des Capucins, le samedi matin", "La Cité du Vin"],
        table: ["Le canelé, encore tiède", "L'entrecôte à la bordelaise", "Le grenier médocain, chez le charcutier"],
        tip: "Dans le tram et le bus, le chien voyage en laisse. Un petit animal reste dans son sac.",
        write: ["Le tram le plus proche", "Où se garer", "La cour ou le balcon à arroser"],
        guide: { label: "Toutes les adresses pour sortir un chien à Bordeaux", slug: "bordeaux" },
      },
      {
        id: "bassin", name: "Le bassin d'Arcachon", image: bassin, alt: "Un petit port, des maisons et des voiliers à quai",
        near: { of: "d'Audenge", lat: 44.684, lng: -1.013 },
        dog: [
          ["En laisse", "Le domaine de Certes et Graveyron, à Audenge, entre digues et oiseaux."],
          ["Selon la plage", "Les plages d'Arcachon, du 1er octobre au 30 avril. À La Teste, celle de La Salie Sud, toute l'année."],
          ["Fermé", "Les plages de Lège-Cap-Ferret."],
        ],
        see: ["La dune du Pilat, au lever du jour", "Les villas de la Ville d'Hiver, à Arcachon", "Le tour du bassin à vélo"],
        table: ["Les huîtres, dans une cabane d'ostréiculteur", "Les bars et les soles de la criée", "Les moules à la braise d'aiguilles de pin"],
        tip: "L'été, la route du Cap-Ferret se charge vite. Donnez à votre gardien les heures calmes.",
        write: ["Où ranger les vélos", "La plage où va votre chien", "Les heures calmes sur la route"],
        guide: { label: "Toutes les balades autour d'Andernos-les-Bains", slug: "andernos-les-bains" },
      },
      {
        id: "medoc", name: "Le Médoc et l'océan", image: medoc, alt: "Des rangs de vigne et des collines au soleil",
        near: { of: "de Lacanau", lat: 44.977, lng: -1.077 },
        dog: [
          ["Hors saison", "Les plages océanes de Lacanau, en laisse, d'octobre à avril."],
          ["En forêt", "Du 15 avril au 30 juin, la laisse est obligatoire dès que l'on quitte les allées."],
          ["Fermé", "Ces mêmes plages, du 1er mai au 30 septembre."],
        ],
        see: ["La route des châteaux, de Margaux à Saint-Estèphe", "Les lacs de Lacanau et d'Hourtin", "Le phare de Cordouan, au large du Verdon"],
        table: ["L'agneau de Pauillac", "Les noisettines du Médoc", "Les vins de Margaux et de Pauillac"],
        tip: "Quand le risque de feu est élevé, l'accès aux forêts peut être limité. La préfecture l'annonce.",
        write: ["Le premier commerce", "Le bois pour le poêle", "Que faire en cas d'alerte incendie"],
        guide: null,
      },
      {
        id: "est", name: "L'est, de Blaye à Langon", image: estGironde, alt: "Un pont de pierre au-dessus d'une rivière, à l'automne",
        near: { of: "de Libourne", lat: 44.915, lng: -0.244 },
        dog: [
          ["En laisse", "Les rues et les abords de Saint-Émilion, avec des points d'eau et des distributeurs de sacs."],
          ["Toute l'année", "La plaine des Dagueys, à Libourne, au bord d'un lac."],
        ],
        see: ["Saint-Émilion, hors saison", "La citadelle de Blaye, face à l'estuaire", "Les bastides de l'Entre-deux-Mers et Saint-Macaire"],
        table: ["Les macarons de Saint-Émilion", "Les asperges du Blayais, au printemps", "Un verre de sauternes"],
        tip: "Pendant les vendanges, les tracteurs occupent les petites routes. Prévenez votre gardien si votre maison touche les vignes.",
        write: ["Le chemin d'accès", "Les commerces ouverts le lundi", "La gare la plus proche"],
        guide: { label: "Toutes les balades à Saillans", slug: "saillans" },
      },
    ],
    station: "près de Bordeaux",
    holidays: [{ from: "2027-02-13", to: "2027-03-01", text: "13 février au 1er mars" }, { from: "2027-04-10", to: "2027-04-26", text: "10 au 26 avril" }],
    year: [
      { color: "gold", title: "Septembre et octobre", text: "Les vendanges, une mer encore douce, des plages plus calmes : une belle période pour partir longtemps.", row: 0, bars: [["09-01", "10-31"]] },
      { color: "blue", title: "26 jours de gel", text: "L'air est humide : le chauffage, l'aération et le poêle, expliqués simplement.", row: 1, bars: [["01-01", "03-15"], ["11-20", "12-31"]] },
      { color: "terra", title: "31 jours à 30 °C et plus", text: "Les volets, l'eau des animaux, et les consignes si la maison touche la forêt.", row: 1, bars: [["06-01", "08-31"]] },
    ],
    sources: [
      { label: "Ville de Bordeaux, les chiens dans la vie urbaine", url: "https://www.bordeaux.fr/le-mag/les-chiens-dans-la-vie-urbaine-comment-harmoniser-notre-cohabitation" },
      { label: "Office de tourisme d'Arcachon, le bassin avec un animal (2023)", url: "https://www.arcachon.com/app/uploads/arcachon/2023/06/Vacances-BA-animaux-domestiques-1.pdf" },
      { label: "emmenetonchien.com, plages de Lacanau (juin 2026)", url: "https://emmenetonchien.com/fiches/plage-chien-autorise/plage-sud-de-lacanau-ocean/" },
      { label: "Service-Public, chiens en forêt", url: "https://www.service-public.gouv.fr/particuliers/actualites/A17343" },
      { label: "Office de tourisme de Saint-Émilion, avec son chien", url: "https://www.saint-emilion-tourisme.com/uploads/brochure/fr-compresse-le-toutourisme-dans-le-grand-saint-emilionnais-6a1e8d651a822918637845.pdf" },
      METEO("Talence"),
      VACANCES,
    ],
  },
  "bouches-du-rhone": {
    corners: [
      {
        id: "marseille", name: "Marseille et les calanques", image: marseille, alt: "Une ruelle de façades claires et un bougainvillier en fleur",
        near: { of: "de Marseille", lat: 43.296, lng: 5.37 },
        dog: [
          ["En laisse", "Une quarantaine de parcs, dont Valmer et Font Obscure, et les sentiers balisés des calanques."],
          ["Sans laisse", "Une partie des parcs Pastré et Henri-Fabre. Longchamp et le Pharo ont leur espace canin."],
          ["Fermé", "Vingt et un parcs, dont Borély et le 26e Centenaire. Les plages, toute l'année."],
        ],
        see: ["Le Panier et ses ruelles", "Le Vieux-Port, au retour des pêcheurs", "Le fort Saint-Jean et le Mucem"],
        table: ["La bouillabaisse", "Les panisses, à la farine de pois chiche", "Les navettes à la fleur d'oranger"],
        tip: "Dans le métro, le tram et le bus, un petit chien voyage dans un sac fermé, sur les genoux.",
        write: ["Le métro ou le tram proche", "Où se garer", "Ce qu'il faut rentrer par mistral"],
        guide: { label: "Toutes les adresses pour sortir un chien à Marseille", slug: "marseille" },
      },
      {
        id: "aix", name: "Aix et la Sainte-Victoire", image: aix, alt: "Une place de village avec sa fontaine",
        near: { of: "d'Aix-en-Provence", lat: 43.529, lng: 5.447 },
        dog: [
          ["En laisse", "Les rues et les parcs d'Aix, et la réserve naturelle de Sainte-Victoire."],
          ["Sans laisse", "Un parc canin, près du centre d'Aix."],
        ],
        see: ["Le cours Mirabeau et ses fontaines", "L'atelier de Cézanne", "La Sainte-Victoire, au petit matin"],
        table: ["Les calissons", "Les fruits et légumes de la place Richelme", "Les vins des coteaux d'Aix"],
        tip: "Le grand marché d'Aix se tient le mardi, le jeudi et le samedi matin.",
        write: ["L'entretien de la piscine", "L'arrosage du jardin", "Le chemin le plus à l'ombre"],
        guide: { label: "Toutes les adresses pour sortir un chien à Aix-en-Provence", slug: "aix-en-provence" },
      },
      {
        id: "alpilles", name: "Les Alpilles et le pays de Salon", image: alpilles, alt: "Des oliviers derrière un muret de pierre",
        near: { of: "de Salon-de-Provence", lat: 43.64, lng: 5.097 },
        dog: [
          ["En balade", "Neuf itinéraires à faire avec un chien dans le massif des Costes, entre Alleins, Aurons, La Barben, Pélissanne et Vernègues."],
          ["En forêt", "Du 15 avril au 30 juin, la laisse est obligatoire dès que l'on quitte les allées."],
        ],
        see: ["Les Baux-de-Provence", "Les ruelles de Saint-Rémy", "Le château de l'Empéri, à Salon"],
        table: ["L'huile d'olive de la vallée des Baux", "Les olives cassées, au fenouil", "Les vins des Baux"],
        tip: "Le mistral souffle fort ici. Montrez les volets et les parasols à fermer.",
        write: ["Le portail et les volets", "Le numéro du pisciniste", "Que faire en cas d'alerte incendie"],
        guide: null,
      },
      {
        id: "arles", name: "Arles et la Camargue", image: camargue, alt: "Un cheval dans un champ doré, devant deux mas",
        near: { of: "d'Arles", lat: 43.677, lng: 4.628 },
        dog: [
          ["En laisse", "Les rues d'Arles."],
          ["À la plage", "La plage Napoléon, à Port-Saint-Louis-du-Rhône, hors de la zone surveillée."],
          ["En balade", "La draille des Cinq Gorges, aux Saintes-Maries-de-la-Mer, à plat dans la Camargue."],
        ],
        see: ["Les arènes et le théâtre antique", "Les flamants roses des étangs", "Les Saintes-Maries-de-la-Mer"],
        table: ["Le riz de Camargue", "La gardiane de taureau", "Les tellines, à l'ail et au persil"],
        tip: "Le grand marché d'Arles se tient le samedi matin.",
        write: ["Les moustiquaires, et quand les fermer", "L'eau fraîche des animaux", "Le chemin après la pluie"],
        guide: { label: "Toutes les adresses pour sortir un chien à Arles", slug: "arles" },
      },
    ],
    station: "près de Cassis",
    holidays: [{ from: "2027-02-20", to: "2027-03-08", text: "20 février au 8 mars" }, { from: "2027-04-17", to: "2027-05-03", text: "17 avril au 3 mai" }],
    year: [
      { color: "gold", title: "En juillet", text: "Le Festival d'Aix et les Rencontres d'Arles remplissent les rues et les parkings.", row: 0, bars: [["07-01", "07-31"]] },
      { color: "blue", title: "Du 1er juin au 30 septembre", text: "L'accès aux massifs dépend du risque de feu et se vérifie la veille. Prévoyez deux autres idées de sortie.", row: 1, bars: [["06-01", "09-30"]] },
      { color: "terra", title: "28 jours à 30 °C et plus", text: "L'heure des volets, la pièce la plus fraîche, et la sortie du chien, tôt le matin.", row: 2, bars: [["06-10", "08-31"]] },
    ],
    sources: [
      { label: "Ville de Marseille, parcs du 8e", url: "https://www.marseille.fr/environnement/parcs-et-jardins-du-8e-arrondissement" },
      { label: "Ville de Marseille, règlement des plages", url: "https://www.marseille.fr/index.php/mer/preservation-du-littoral/reglementation-des-plages" },
      { label: "Parc national des Calanques, réglementation", url: "https://calanques-parcnational.fr/fr/reglementations-terre-calanques-de-marseille-cassis-la-ciotat-iles-frioul" },
      { label: "Décret du 23 juillet 2026, réserve de Sainte-Victoire", url: "https://aida.ineris.fr/reglementation/decret-ndeg-2026-659-230726-redefinissant-perimetre-reglementation-reserve-naturelle" },
      { label: "My Provence, balades avec son chien", url: "https://www.myprovence.fr/ca-s-agite-dans-le-local/au-grand-air/top/bouches-du-rhone/partir-en-balade-avec-son-chien" },
      { label: "Plages.tv, Port-Saint-Louis-du-Rhône", url: "https://www.plages.tv/chiens/liste-bouches-du-rhone" },
      { label: "Service-Public, chiens en forêt", url: "https://www.service-public.gouv.fr/particuliers/actualites/A17343" },
      METEO("Cassis"),
      VACANCES,
    ],
  },
};
