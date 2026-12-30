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
  /** Le coin en deux phrases : à quoi ressemblent les maisons, comment on s'y déplace. */
  intro: string;
  dogTitle: string;
  /** Où va le chien : [statut, lieux]. Un lieu peut porter un lien interne : [Arles](/guides/arles). */
  dog: [string, string][];
  /** [nom, une phrase]. */
  see: [string, string][];
  table: [string, string][];
  tip: string;
  /** À dire dans l'annonce, trois points. */
  write: string[];
  /** Exemple à reprendre dans une annonce. */
  example: string;
  /** Guides, pages ville et articles publiés du coin, contrôlés en base le 30/12/2026. */
  links: { label: string; to: string }[];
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
        intro: "Des immeubles de la Croix-Rousse aux maisons de l'Ouest lyonnais, on passe en vingt minutes des quais du Rhône aux premiers bois. Votre gardien vivra surtout à pied et en métro.",
        dogTitle: "Où promener son chien à Lyon ?",
        dog: [
          ["En laisse", "Le parc de la Tête d'Or (1 mètre au plus), Gerland, Blandan et les berges du Rhône. Le parc de Parilly, à [Bron](/guides/bron) et [Vénissieux](/guides/venissieux). La Feyssine, restée sauvage, à [Villeurbanne](/guides/villeurbanne). Le Grand Parc Miribel Jonage, à [Vaulx-en-Velin](/guides/vaulx-en-velin), avec plus de 50 kilomètres de sentiers."],
          ["Sans laisse", "Les aires canines de la Tête d'Or, près du vélodrome, et de Gerland. Le Clos Layat, dans le 8e, 800 m². Les deux parcs canins de Parilly, et cinq espaces à Villeurbanne."],
          ["Fermé", "La plupart des autres parcs de Lyon, en principe, et presque tous ceux de Villeurbanne. Le panneau d'entrée le précise."],
        ],
        see: [
          ["Le Vieux-Lyon et ses traboules", "Des passages cachés d'une rue à l'autre, puis un café place Saint-Jean."],
          ["La vue depuis Fourvière", "La ville d'un seul regard, et les Alpes au fond quand le ciel est clair."],
          ["Le marché de la Croix-Rousse", "Le matin sur le boulevard, du mardi au dimanche. Le plus grand jour : le week-end."],
        ],
        table: [
          ["La quenelle, sauce Nantua", "Un brochet tout en légèreté, servi gratiné dans les bouchons."],
          ["La cervelle de canut, fromage frais aux herbes", "Du fromage blanc, de l'ail, de la ciboulette et du persil, sur du pain grillé."],
          ["La tarte à la praline et les bugnes", "Rose vif, dans toutes les vitrines. Les bugnes arrivent pour Mardi gras."],
        ],
        tip: "Dans les transports, un chien de moins de 6 kg voyage dans un panier fermé. Au-delà, il lui faut un ticket Waf, une laisse et une muselière.",
        write: ["L'étage et le code", "Où se garer", "Le parc préféré de votre chien"],
        example: "L'appartement est à la Croix-Rousse, au troisième étage, avec une chatte qui dort sur le radiateur. Le métro est à cinq minutes, la boulangerie en bas.",
        links: [{ label: "Sortir avec un chien à Lyon", to: "/guides/lyon" }, { label: "Les parcs à chiens de Lyon, un par un", to: "/actualites/parcs-chiens-lyon-guide-complet" }, { label: "Home sitting à Lyon", to: "/house-sitting/lyon" }, { label: "Home sitting à Villeurbanne", to: "/house-sitting/villeurbanne" }, { label: "Faire garder son chat à Lyon", to: "/actualites/garde-chat-domicile-lyon" }],
      },
      {
        id: "beaujolais", name: "Le Beaujolais et les pierres dorées", image: beaujolais, alt: "Un chat, du raisin et du fromage sur une nappe, dans les vignes",
        near: { of: "de Belleville", lat: 46.108, lng: 4.748 },
        intro: "Des villages en pierre dorée au sud, des collines de vignes au nord, et la Saône d'un côté. On y vit en maison, souvent avec un jardin et un poêle.",
        dogTitle: "Où promener son chien dans le Beaujolais ?",
        dog: [
          ["En laisse", "La voie verte, 15 kilomètres de Belleville à Beaujeu sur une ancienne voie ferrée, au milieu des vignes. Vélos et rollers y passent aussi."],
          ["Sans laisse", "Les 21 parcs à chiens de [Villefranche-sur-Saône](/guides/villefranche-sur-saone)."],
          ["Fermé", "Les autres parcs de Villefranche, même en laisse."],
        ],
        see: [
          ["Oingt, village aux murs ocre", "Le seul village du Rhône parmi les Plus Beaux Villages de France. On y va pour la lumière du soir."],
          ["Le mont Brouilly et sa vue", "Une colline de vignes, une chapelle au sommet et tous les crus autour."],
          ["Le cloître roman de Salles-Arbuissonnas", "Un cloître du 12e siècle, au calme, dans un ancien prieuré."],
        ],
        table: [
          ["Les crus du Beaujolais, chez le vigneron", "Dix crus, de Brouilly à Saint-Amour, à goûter chez ceux qui les font."],
          ["Le saucisson au gène, cuit au marc de raisin", "Une recette de vignerons, à l'automne, quand les alambics tournent."],
          ["Les huiles pressées à Beaujeu", "Noix, noisette, colza grillé : un moulin de village, connu des chefs."],
        ],
        tip: "Pendant les vendanges, les tracteurs occupent les petites routes. Prévenez votre gardien si votre maison est au milieu des vignes.",
        write: ["S'il faut une voiture", "Les commerces proches", "Le poêle et le bois"],
        example: "La maison est près d'Oingt, avec deux chats et un poêle à bois. Le boulanger est à dix minutes en voiture. En octobre, la vigne passe au rouge juste devant la terrasse.",
        links: [{ label: "Balades avec un chien dans le Beaujolais", to: "/guides/beaujolais" }, { label: "Se promener à Cogny", to: "/guides/cogny" }, { label: "Home sitting dans le Beaujolais", to: "/house-sitting/beaujolais" }],
      },
      {
        id: "monts", name: "Les monts du Lyonnais", image: montsLyonnais, alt: "Un chemin de campagne entre deux murs de pierre",
        near: { of: "d'Yzeron, Lyon compris", lat: 45.707, lng: 4.59 },
        intro: "À l'ouest de Lyon, des prés, des fermes et des bourgs perchés. L'air y est plus frais l'été, et la route demande un peu d'attention l'hiver.",
        dogTitle: "Où promener son chien dans les monts du Lyonnais ?",
        dog: [
          ["En laisse", "Le tour du lac du Ronzey, à Yzeron, puis les sentiers qui montent vers les crêtes."],
          ["En forêt", "Du 15 avril au 30 juin, la laisse est obligatoire dès que l'on quitte les allées."],
        ],
        see: [
          ["Saint-Symphorien-sur-Coise, bourg médiéval perché", "Ses ruelles montent vers une grande église fortifiée. Un Plus Beau Détour de France."],
          ["Les Alpes depuis Yzeron, par temps clair", "Un village à 700 mètres d'altitude, avec des sentiers balisés au départ de la place."],
          ["Le signal de Saint-André, à plus de 900 mètres", "À 934 mètres, un grand panorama sur les monts et jusqu'aux Alpes."],
        ],
        table: [
          ["Le saucisson sec de Saint-Symphorien", "Le bourg vit de la salaison depuis des générations. On en trouve au marché."],
          ["Le patchi, fourré aux fruits ou à la crème", "La pâtisserie du pays, à demander chez le boulanger."],
          ["Les vins des coteaux du Lyonnais", "Rouges, blancs et rosés, une AOP aux portes de Lyon."],
        ],
        tip: "Le marché de Saint-Symphorien-sur-Coise se tient le mercredi matin.",
        write: ["Le temps pour rejoindre Lyon", "Si le téléphone passe bien", "La route en hiver"],
        example: "La ferme est à Yzeron, avec un chien, trois poules et un potager. Lyon est à quarante-cinq minutes. Le mercredi, prenez votre panier : le marché de Saint-Symphorien vaut le détour.",
        links: [{ label: "Balades dans les monts du Lyonnais", to: "/guides/monts-du-lyonnais" }, { label: "Faire garder une ferme dans les monts du Lyonnais", to: "/actualites/garde-ferme-animaux-monts-du-lyonnais" }, { label: "Home sitting dans les monts du Lyonnais", to: "/house-sitting/monts-du-lyonnais" }],
      },
      {
        id: "sud", name: "Le sud, de Givors à Condrieu", image: givors, alt: "Un pont de pierre et des maisons au bord de l'eau",
        near: { of: "de Condrieu", lat: 45.464, lng: 4.768 },
        intro: "Le Rhône se resserre entre des vignes si pentues qu'on les travaille à la main. Des maisons de village, des jardins, et le train pour Lyon à Givors.",
        dogTitle: "Où promener son chien entre Givors et Condrieu ?",
        dog: [
          ["En laisse", "À [Givors](/guides/givors) : les berges du Gier, le parc Normandie-Niemen et celui de la Maison du fleuve Rhône."],
          ["Sans laisse", "Le parc du Moulin, que la Ville de Givors classe en accès libre."],
          ["Fermé", "Cinq espaces de Givors, dont le parc des Sports et le quai de la navigation."],
        ],
        see: [
          ["Les vignes en terrasses d'Ampuis", "Des murets de pierre sèche, à flanc de coteau, au-dessus du fleuve."],
          ["Les sentiers du Pilat, au-dessus de Condrieu", "On quitte les vignes pour les bois, avec toute la vallée derrière soi."],
          ["La ViaRhôna, à vélo le long du fleuve", "La véloroute du Rhône, à plat, vers Vienne ou vers le sud."],
        ],
        table: [
          ["La rigotte de Condrieu, petit fromage de chèvre", "AOP, crémeux puis sec selon l'âge. Celui du producteur, au marché."],
          ["Le condrieu, un blanc", "Un seul cépage, le viognier, qui sent l'abricot et la violette."],
          ["La côte-rôtie, un rouge", "De la syrah, juste au nord, autour d'Ampuis. Un vin à garder pour une belle table."],
        ],
        tip: "En forêt, du 15 avril au 30 juin, le chien reste en laisse dès que l'on quitte les allées.",
        write: ["Le portail et les clés", "Le potager à arroser", "La gare la plus proche"],
        example: "La maison est à Ampuis, avec un jardin, un potager et une chienne de six ans. Les vignes commencent au bout de la rue, et la ViaRhôna passe en bas.",
        links: [{ label: "Balades avec un chien à Givors", to: "/guides/givors" }],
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
        intro: "Des échoppes en pierre avec une cour, des appartements près des quais, puis des maisons à jardin dès la rocade. Le tram relie presque tout.",
        dogTitle: "Où promener son chien à Bordeaux ?",
        dog: [
          ["En laisse", "Tous les espaces verts de la Ville, en restant dans les allées."],
          ["Sans laisse", "Dix-neuf parcs à chiens. Le plus grand est au parc Rivière, d'autres se trouvent au Jardin public et au parc Bordelais."],
          ["Fermé", "Les cimetières, les aires de jeux, les pelouses et les massifs."],
        ],
        see: [
          ["Les quais et le miroir d'eau", "Quatre kilomètres de promenade au bord de la Garonne, et le reflet de la Bourse au petit matin."],
          ["Le marché des Capucins, le samedi matin", "Le ventre de Bordeaux, à faire le ventre vide : huîtres, fromages, tripes."],
          ["La Cité du Vin", "Un parcours sur le vin dans le monde, et la vue sur le fleuve à la fin."],
        ],
        table: [
          ["Le canelé, encore tiède", "Croustillant dehors, moelleux dedans, au rhum et à la vanille."],
          ["L'entrecôte à la bordelaise", "Grillée aux sarments de vigne, avec des échalotes et une sauce au vin."],
          ["Le grenier médocain, chez le charcutier", "De la panse de porc très poivrée, en tranches fines, à l'apéritif."],
        ],
        tip: "Dans le tram et le bus, le chien voyage en laisse. Un petit animal reste dans son sac.",
        write: ["Le tram le plus proche", "Où se garer", "La cour ou le balcon à arroser"],
        example: "L'échoppe est à deux rues du tram, avec une petite cour et un vieux chat. Le marché des Capucins est à dix minutes à pied. Prenez des huîtres le samedi.",
        links: [{ label: "Sortir avec un chien à Bordeaux", to: "/guides/bordeaux" }, { label: "Se promener à Bègles", to: "/guides/begles" }, { label: "Home sitting à Bordeaux", to: "/house-sitting/bordeaux" }, { label: "À Mérignac", to: "/house-sitting/merignac" }, { label: "À Pessac", to: "/house-sitting/pessac" }, { label: "À Talence", to: "/house-sitting/talence" }],
      },
      {
        id: "bassin", name: "Le bassin d'Arcachon", image: bassin, alt: "Un petit port, des maisons et des voiliers à quai",
        near: { of: "d'Audenge", lat: 44.684, lng: -1.013 },
        intro: "Des villas sous les pins, des ports ostréicoles et une marée qui change le paysage deux fois par jour. Le vélo sert plus que la voiture.",
        dogTitle: "Où promener son chien au bassin d'Arcachon ?",
        dog: [
          ["En laisse", "Le domaine de Certes et Graveyron, à Audenge, entre digues et oiseaux. Le sentier du littoral, à Lanton et Gujan-Mestras. Les bords de Leyre, à Mios, pour l'ombre et l'eau douce."],
          ["Selon la plage", "À Arcachon, du 1er octobre au 30 avril. À La Teste-de-Buch, La Salie Sud, toute l'année."],
          ["Fermé", "Les plages de Lège-Cap-Ferret, le banc d'Arguin, la réserve du Teich et les prés salés d'Arès, même en laisse."],
        ],
        see: [
          ["La dune du Pilat, au lever du jour", "La plus haute d'Europe, entre la forêt et l'océan. Tôt le matin, elle est presque vide."],
          ["Les villas de la Ville d'Hiver, à Arcachon", "Des maisons du 19e siècle, toutes différentes, dans un parc sur la hauteur."],
          ["Le tour du bassin à vélo", "Une piste d'un port à l'autre, presque sans côte."],
        ],
        table: [
          ["Les huîtres, dans une cabane d'ostréiculteur", "Avec du pain, du beurre et un verre de blanc, les pieds dans le sable."],
          ["Les bars et les soles de la criée", "Pêchés à deux pas, sur les étals du marché couvert d'Arcachon."],
          ["Les moules à la braise d'aiguilles de pin", "On les couvre d'aiguilles sèches et on y met le feu. Une odeur qu'on garde."],
        ],
        tip: "L'été, la route du Cap-Ferret se charge vite. Donnez à votre gardien les heures calmes.",
        write: ["Où ranger les vélos", "La plage où va votre chien", "Les heures calmes sur la route"],
        example: "La maison est à Audenge, sous les pins, avec une chienne qui adore l'eau. Le domaine de Certes est à dix minutes, en laisse. Vous aurez les vélos et l'adresse de notre ostréiculteur.",
        links: [{ label: "Balades avec un chien à Andernos-les-Bains", to: "/guides/andernos-les-bains" }],
      },
      {
        id: "medoc", name: "Le Médoc et l'océan", image: medoc, alt: "Des rangs de vigne et des collines au soleil",
        near: { of: "de Lacanau", lat: 44.977, lng: -1.077 },
        intro: "L'océan d'un côté, l'estuaire de l'autre, et entre les deux des pins, des lacs et des châteaux. Les maisons y sont calmes, les commerces parfois loin.",
        dogTitle: "Où promener son chien dans le Médoc ?",
        dog: [
          ["Hors saison", "Les plages océanes de Lacanau, en laisse, du 1er octobre au 30 avril."],
          ["En forêt", "Du 15 avril au 30 juin, la laisse est obligatoire dès que l'on quitte les allées."],
          ["Fermé", "Les plages de Lacanau-Océan, du 1er mai au 30 septembre, même en laisse. Au lac, celles du Moutchic et de la Grande Escoure, du 1er avril au 30 novembre."],
        ],
        see: [
          ["La route des châteaux, de Margaux à Saint-Estèphe", "Environ 80 kilomètres de vignes et de façades, jusqu'à la pointe de Grave."],
          ["Les lacs de Lacanau et d'Hourtin", "De l'eau douce et peu profonde, des pistes cyclables tout autour."],
          ["Le phare de Cordouan, au large du Verdon", "Le roi des phares, en mer depuis 1611. On y va en bateau, d'avril à l'automne."],
        ],
        table: [
          ["L'agneau de Pauillac", "IGP, un agneau de lait, au printemps."],
          ["Les noisettines du Médoc", "Des noisettes grillées et caramélisées, à glisser dans une valise."],
          ["Les vins de Margaux et de Pauillac", "Margaux, Pauillac, Saint-Estèphe : beaucoup de châteaux ouvrent leur chai sur rendez-vous."],
        ],
        tip: "Quand le risque de feu est élevé, l'accès aux forêts peut être limité. La préfecture l'annonce.",
        write: ["Le premier commerce", "Le bois pour le poêle", "Que faire en cas d'alerte incendie"],
        example: "La maison est à dix minutes de l'océan, dans les pins, avec un chien et un poêle. En octobre, la plage est à vous. Le premier supermarché est à quinze minutes.",
        links: [],
      },
      {
        id: "est", name: "L'est, de Blaye à Langon", image: estGironde, alt: "Un pont de pierre au-dessus d'une rivière, à l'automne",
        near: { of: "de Libourne", lat: 44.915, lng: -0.244 },
        intro: "Des vignes, des bastides et deux rivières. De Blaye à Langon, on habite des maisons de pierre, un peu à l'écart, avec un chemin et souvent un chai.",
        dogTitle: "Où promener son chien autour de Libourne ?",
        dog: [
          ["En laisse", "Les rues et les abords de Saint-Émilion, avec des points d'eau et des distributeurs de sacs."],
          ["Toute l'année", "La plaine des Dagueys, à Libourne, au bord d'un lac."],
        ],
        see: [
          ["Saint-Émilion, hors saison", "Une cité médiévale au patrimoine mondial. Un matin de semaine, on l'a pour soi."],
          ["La citadelle de Blaye, face à l'estuaire", "Une place forte de Vauban, au patrimoine mondial elle aussi."],
          ["Les bastides de l'Entre-deux-Mers et Saint-Macaire", "Places à arcades, moulins, et un bourg médiéval au bord de la Garonne."],
        ],
        table: [
          ["Les macarons de Saint-Émilion", "Des amandes, du sucre et des blancs d'œufs, une recette gardée depuis des siècles."],
          ["Les asperges du Blayais, au printemps", "IGP, blanches et fondantes, d'avril à juin."],
          ["Un verre de sauternes", "Doré et sucré, à essayer avec un fromage bleu."],
        ],
        tip: "Pendant les vendanges, les tracteurs occupent les petites routes. Prévenez votre gardien si votre maison touche les vignes.",
        write: ["Le chemin d'accès", "Les commerces ouverts le lundi", "La gare la plus proche"],
        example: "La maison est au milieu des vignes, près de Libourne, avec deux chats et un grand chien calme. La gare est à quinze minutes. En septembre, vous verrez passer les vendangeurs.",
        links: [{ label: "Balades avec un chien à Saillans", to: "/guides/saillans" }, { label: "À Baigneaux", to: "/guides/baigneaux" }, { label: "À Cézac", to: "/guides/cezac" }, { label: "Au Tuzan, vers les Landes", to: "/guides/le-tuzan" }],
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
      { label: "Canitourisme Gironde, arrêté de Lacanau sur les chiens", url: "https://www.canitourismegironde.com/lacanau-plage-chien/" },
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
        intro: "Cent onze quartiers, des appartements avec vue, des cabanons et des jardins sur les hauteurs. Dites à votre gardien lequel est le vôtre, ça change tout.",
        dogTitle: "Où promener son chien à Marseille ?",
        dog: [
          ["En laisse", "Une quarantaine de parcs, dont Valmer et Font Obscure, et les sentiers balisés des calanques."],
          ["Sans laisse", "Une partie des parcs Pastré et Henri-Fabre. Longchamp et le Pharo ont leur espace canin."],
          ["Fermé", "Vingt et un parcs, dont Borély et le 26e Centenaire. Les plages, toute l'année."],
        ],
        see: [
          ["Le Panier et ses ruelles", "Des escaliers, des ateliers et du linge aux fenêtres, au-dessus du port."],
          ["Le Vieux-Port, au retour des pêcheurs", "Quelques étals de poisson, le matin, au bout de la Canebière."],
          ["Le fort Saint-Jean et le Mucem", "Une passerelle entre deux époques, et la mer tout autour."],
        ],
        table: [
          ["La bouillabaisse", "La soupe de poissons des pêcheurs, servie avec sa rouille et ses croûtons."],
          ["Les panisses, à la farine de pois chiche", "Frites, en rouelles, à manger chaudes avec les doigts."],
          ["Les navettes à la fleur d'oranger", "Des biscuits en forme de barque, qui se gardent des semaines."],
        ],
        tip: "Dans le métro, le tram et le bus, un petit chien voyage dans un sac fermé, sur les genoux.",
        write: ["Le métro ou le tram proche", "Où se garer", "Ce qu'il faut rentrer par mistral"],
        example: "L'appartement est au-dessus d'Endoume, avec une petite terrasse et un chat curieux. Fermez la fenêtre les jours de mistral. Le bus passe au coin.",
        links: [{ label: "Sortir avec un chien à Marseille", to: "/guides/marseille" }, { label: "Home sitting à Marseille", to: "/house-sitting/marseille" }, { label: "Home sitting à Aubagne", to: "/house-sitting/aubagne" }],
      },
      {
        id: "aix", name: "Aix et la Sainte-Victoire", image: aix, alt: "Une place de village avec sa fontaine",
        near: { of: "d'Aix-en-Provence", lat: 43.529, lng: 5.447 },
        intro: "Une ville de fontaines et de platanes, puis des bastides et des mas dès les premiers villages. Jardin, piscine, arrosage : la maison demande des gestes simples et réguliers.",
        dogTitle: "Où promener son chien à Aix-en-Provence ?",
        dog: [
          ["En laisse", "Les rues et les parcs d'Aix, et la réserve naturelle de Sainte-Victoire."],
          ["Sans laisse", "Un parc canin, près du centre d'Aix."],
        ],
        see: [
          ["Le cours Mirabeau et ses fontaines", "Des platanes, des terrasses et de vieux hôtels particuliers."],
          ["L'atelier de Cézanne", "La pièce où il a peint ses dernières toiles, avec ses objets."],
          ["La Sainte-Victoire, au petit matin", "Celle que le peintre a reprise des dizaines de fois. La lumière y est douce au lever."],
        ],
        table: [
          ["Les calissons", "Amande et melon confit, sous un glaçage blanc."],
          ["Les fruits et légumes de la place Richelme", "Un marché tous les matins, sous les arbres."],
          ["Les vins des coteaux d'Aix", "Des rosés surtout, et des rouges qui vieillissent bien."],
        ],
        tip: "Le grand marché d'Aix se tient le mardi, le jeudi et le samedi matin.",
        write: ["L'entretien de la piscine", "L'arrosage du jardin", "Le chemin le plus à l'ombre"],
        example: "La maison est au Tholonet, avec un chien, une piscine et des lavandes. Dix minutes suffisent pour le robot et l'arrosage. Aix est à un quart d'heure.",
        links: [{ label: "Sortir avec un chien à Aix-en-Provence", to: "/guides/aix-en-provence" }, { label: "Home sitting à Aix-en-Provence", to: "/house-sitting/aix-en-provence" }],
      },
      {
        id: "alpilles", name: "Les Alpilles et le pays de Salon", image: alpilles, alt: "Des oliviers derrière un muret de pierre",
        near: { of: "de Salon-de-Provence", lat: 43.64, lng: 5.097 },
        intro: "Des oliviers, des mas et des villages de pierre blanche, puis la plaine de Salon. Beaucoup de maisons avec piscine, et un vent qu'il faut connaître.",
        dogTitle: "Où promener son chien dans les Alpilles et près de Salon ?",
        dog: [
          ["En balade", "Neuf itinéraires à faire avec un chien dans le massif des Costes, entre Alleins, Aurons, La Barben, Pélissanne et Vernègues."],
          ["En forêt", "Du 15 avril au 30 juin, la laisse est obligatoire dès que l'on quitte les allées."],
        ],
        see: [
          ["Les Baux-de-Provence", "Un village de pierre au-dessus des oliviers, parmi les Plus Beaux Villages de France."],
          ["Les ruelles de Saint-Rémy", "Des places à l'ombre, des ateliers, et Van Gogh qui a peint tout près."],
          ["Le château de l'Empéri, à Salon", "Une forteresse au milieu de la ville, parmi les plus anciennes de Provence."],
        ],
        table: [
          ["L'huile d'olive de la vallée des Baux", "AOP, à acheter au moulin. La récolte se fait à l'automne."],
          ["Les olives cassées, au fenouil", "Vertes, à croquer dès la fin de l'été."],
          ["Les vins des Baux", "Une petite appellation, des rouges et des rosés au pied des rochers."],
        ],
        tip: "Le mistral souffle fort ici. Montrez les volets et les parasols à fermer.",
        write: ["Le portail et les volets", "Le numéro du pisciniste", "Que faire en cas d'alerte incendie"],
        example: "La maison est à Pélissanne, avec un chien de quatre ans et trois poules. Les balades partent du village. Vous aurez les œufs du matin et l'huile d'olive d'un ami.",
        links: [{ label: "Home sitting à Salon-de-Provence", to: "/house-sitting/salon-de-provence" }],
      },
      {
        id: "arles", name: "Arles et la Camargue", image: camargue, alt: "Un cheval dans un champ doré, devant deux mas",
        near: { of: "d'Arles", lat: 43.677, lng: 4.628 },
        intro: "Une ville romaine, puis des rizières et des étangs jusqu'à la mer. Au mas ou au village, votre gardien vivra avec les chevaux, les oiseaux et quelques moustiques.",
        dogTitle: "Où promener son chien à Arles et en Camargue ?",
        dog: [
          ["En laisse", "Les rues d'[Arles](/guides/arles)."],
          ["En balade", "La draille des Cinq Gorges, aux Saintes-Maries-de-la-Mer, à plat dans la Camargue."],
        ],
        see: [
          ["Les arènes et le théâtre antique", "Deux monuments romains encore vivants : on y joue et on y chante l'été."],
          ["Les flamants roses des étangs", "Ils se laissent voir toute l'année, surtout au lever du jour."],
          ["Les Saintes-Maries-de-la-Mer", "Un village blanc, une église forte et la mer au bout de la rue."],
        ],
        table: [
          ["Le riz de Camargue", "IGP, blanc, rouge ou noir."],
          ["La gardiane de taureau", "Mijotée longtemps au vin rouge, avec du riz."],
          ["Les tellines, à l'ail et au persil", "De tout petits coquillages, à manger avec les doigts."],
        ],
        tip: "Le grand marché d'Arles se tient le samedi matin.",
        write: ["Les moustiquaires, et quand les fermer", "L'eau fraîche des animaux", "Le chemin après la pluie"],
        example: "Le mas est à dix minutes d'Arles, avec un vieux chien et deux chevaux soignés par un ami. Fermez les moustiquaires dès le coucher du soleil. Le samedi, allez au marché.",
        links: [{ label: "Sortir avec un chien à Arles", to: "/guides/arles" }, { label: "Home sitting à Arles", to: "/house-sitting/arles" }],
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
      { label: "Service-Public, chiens en forêt", url: "https://www.service-public.gouv.fr/particuliers/actualites/A17343" },
      METEO("Cassis"),
      VACANCES,
    ],
  },
};
