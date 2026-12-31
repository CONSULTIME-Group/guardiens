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
import annecy from "@/assets/corners/annecy.webp";
import aravis from "@/assets/corners/aravis.webp";
import montBlanc from "@/assets/corners/mont-blanc.webp";
import leman from "@/assets/corners/leman.webp";
import genevois from "@/assets/corners/genevois.webp";
import chambery from "@/assets/corners/chambery.webp";
import bourget from "@/assets/corners/bourget.webp";
import beaufortain from "@/assets/corners/beaufortain.webp";
import tarentaise from "@/assets/corners/tarentaise.webp";
import maurienne from "@/assets/corners/maurienne.webp";
import perigueux from "@/assets/corners/perigueux.webp";
import perigordVert from "@/assets/corners/perigord-vert.webp";
import vezere from "@/assets/corners/vezere.webp";
import sarlat from "@/assets/corners/sarlat.webp";
import bergerac from "@/assets/corners/bergerac.webp";
import camargue from "@/assets/corners/camargue.webp";
import reunionNord from "@/assets/corners/reunion-nord.webp";
import reunionEst from "@/assets/corners/reunion-est.webp";
import reunionOuest from "@/assets/corners/reunion-ouest.webp";
import reunionSud from "@/assets/corners/reunion-sud.webp";
import grandeTerre from "@/assets/corners/grande-terre.webp";
import basseTerre from "@/assets/corners/basse-terre.webp";
import marieGalante from "@/assets/corners/marie-galante.webp";
import martiniqueCentre from "@/assets/corners/martinique-centre.webp";
import martiniqueNord from "@/assets/corners/martinique-nord.webp";
import martiniqueSud from "@/assets/corners/martinique-sud.webp";
import noumea from "@/assets/corners/noumea.webp";
import caledonieOuest from "@/assets/corners/caledonie-ouest.webp";
import caledonieEst from "@/assets/corners/caledonie-est.webp";
import loyaute from "@/assets/corners/loyaute.webp";
import papeete from "@/assets/corners/papeete.webp";
import tahitiOuest from "@/assets/corners/tahiti-ouest.webp";
import taravao from "@/assets/corners/taravao.webp";
import moorea from "@/assets/corners/moorea.webp";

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
export interface DepartmentCorners { corners: Corner[]; /** Date de lecture des sources, « 30 décembre 2026 » par défaut. */ read?: string; station: string; holidays: Holiday[]; year: YearItem[]; sources: { label: string; url: string }[] }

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
  "haute-savoie": {
    corners: [
      {
        id: "annecy", name: "Annecy et son lac", image: annecy, alt: "Un vélo et ses paniers remplis de pain et de fleurs",
        near: { of: "d'Annecy", lat: 45.899, lng: 6.129 },
        intro: "Des appartements près des canaux, des maisons sur les hauteurs du lac, puis l'Albanais et ses fermes vers Rumilly. L'été, tout le monde veut venir. L'hiver, la maison a surtout besoin de chaleur et de lumière.",
        dogTitle: "Où promener son chien à Annecy ?",
        dog: [
          ["En laisse", "La ville et les balades autour du lac. Le Semnoz, pour une journée en forêt."],
          ["Sans laisse", "Quatre endroits, sauf du 15 avril au 30 juin : une partie du parcours des Glaisins, la prairie de Sainte-Catherine, une partie de la promenade du Thiou et de la prairie Fier Erbe."],
          ["Fermé", "Les plages du lac et le parc du Haras."],
        ],
        see: [
          ["La vieille ville et ses canaux", "À parcourir tôt, avant les groupes, quand les volets s'ouvrent."],
          ["La voie verte du lac", "À plat sur la rive ouest, à vélo ou à pied, avec les montagnes en face."],
          ["Le château de Menthon", "Des tours de conte au-dessus de l'eau, dans la même famille depuis des siècles."],
        ],
        table: [
          ["Les poissons du lac", "Féra et omble chevalier, chez les pêcheurs et dans les petites auberges."],
          ["La tomme de Savoie", "IGP, une croûte grise et un cœur souple. Chaque ferme a la sienne."],
          ["Le roseau du lac", "Un bâtonnet de chocolat au café, créé à Annecy en 1924."],
        ],
        tip: "Le marché de la vieille ville se tient le mardi, le vendredi et le dimanche matin.",
        write: ["L'étage, le code et l'ascenseur", "Où laisser la voiture", "Où sont les vélos"],
        example: "L'appartement est à dix minutes à pied du lac, avec un chat et beaucoup de plantes. La voiture dort au garage, les vélos sont à vous. Le mardi matin, allez au marché rue Sainte-Claire.",
        links: [{ label: "Sortir avec un chien à Annecy", to: "/guides/annecy" }, { label: "Où promener son chien à Annecy, balade par balade", to: "/actualites/parcs-balades-chiens-annecy-guide" }, { label: "Faire arroser ses plantes à Annecy", to: "/actualites/arroser-plantes-pendant-vacances-guide" }, { label: "Home sitting à Annecy", to: "/house-sitting/annecy" }],
      },
      {
        id: "aravis", name: "Les Aravis", image: aravis, alt: "Un chalet de bois, une réserve de bûches et deux chiens",
        near: { of: "de Thônes, Annecy compris", lat: 45.882, lng: 6.324 },
        intro: "La Clusaz, Le Grand-Bornand, Manigod, Saint-Jean-de-Sixt, Thônes. Des chalets habités à l'année, et des habitants qui partent parfois quand les skieurs arrivent. La maison demande alors une présence : un poêle, une allée, des volets.",
        dogTitle: "Où promener son chien dans les Aravis ?",
        dog: [
          ["En laisse", "À La Clusaz, les chemins piétons et les itinéraires raquettes des Confins. Au Grand-Bornand, les sentiers et les chemins de raquettes."],
          ["En forêt", "Du 15 avril au 30 juin, la laisse est obligatoire dès que l'on quitte les allées."],
          ["Fermé", "Les pistes de ski alpin et de ski de fond."],
        ],
        see: [
          ["Le col des Aravis", "Une chapelle, des vaches l'été, et le mont Blanc juste en face."],
          ["Le plateau de Beauregard", "Une balade douce au-dessus de La Clusaz, à pied ou en raquettes."],
          ["La vallée du Bouchet", "Au Grand-Bornand, des fermes anciennes et la chaîne des Aravis au fond."],
        ],
        table: [
          ["Le reblochon", "AOP, né dans ces vallées. À acheter à la ferme, à cœur."],
          ["La péla", "Pommes de terre, oignons et reblochon : la grand-mère de la tartiflette."],
          ["Le chevrotin", "AOP, un petit fromage fermier au lait cru de chèvre."],
        ],
        tip: "Les marchés du matin : lundi à La Clusaz, mercredi au Grand-Bornand, samedi à Thônes.",
        write: ["Le chauffage et le bois", "L'accès, et la pelle à neige", "Qui appeler en cas de panne"],
        example: "Nous vivons au Grand-Bornand à l'année et nous partons la deuxième semaine de février. Le chalet a un poêle à granulés et un chat. S'il neige, dix minutes de pelle suffisent pour l'allée. Le bus pour les pistes passe en bas.",
        links: [{ label: "Faire garder son chalet en hiver", to: "/actualites/house-sitting-hiver-montagne-savoie" }, { label: "Faire garder sa maison ou son chalet pendant les vacances", to: "/actualites/house-sitting-haute-savoie-annecy-megeve" }, { label: "Quelle température laisser dans une maison vide", to: "/actualites/maison-inoccupee-hiver-temperature-hors-gel" }],
      },
      {
        id: "montblanc", name: "Le pays du Mont-Blanc", image: montBlanc, alt: "Deux fauteuils et des plaids devant un feu de cheminée",
        near: { of: "de Megève", lat: 45.857, lng: 6.618 },
        intro: "Chamonix, Megève, Combloux, Saint-Gervais, Sallanches, Les Contamines. Des chalets en station et des maisons de vallée, à l'année ou pour les vacances. Ici, le froid dure : une présence évite bien des soucis de chauffage et d'eau.",
        dogTitle: "Où promener son chien au pays du Mont-Blanc ?",
        dog: [
          ["En laisse", "À [Chamonix](/house-sitting/chamonix), les Petits Balcons, en forêt. Aux Houches, le hameau de Charousse. À Combloux, la balade qui part de l'office de tourisme."],
          ["Fermé", "Les réserves des Aiguilles Rouges, lac Blanc compris, et de Passy, même en laisse. Le plan d'eau de Combloux."],
          ["Baignade", "Aux Contamines, la laisse est obligatoire dans la réserve, et les lacs sont interdits aux chiens."],
        ],
        see: [
          ["Le Montenvers et la mer de Glace", "Un train rouge à crémaillère monte de Chamonix jusqu'au glacier."],
          ["Le tramway du Mont-Blanc", "Au départ de Saint-Gervais ou du Fayet, le train le plus haut de France."],
          ["Megève, au petit matin", "Une place, une église, des calèches, et le village pour soi avant dix heures."],
        ],
        table: [
          ["Le farcement", "Un gâteau de pommes de terre, lard et pruneaux, cuit des heures. Le plat du dimanche."],
          ["La fondue", "Trois fromages, un vin blanc de Savoie, et personne n'est pressé."],
          ["Les rissoles", "De petits chaussons à la poire ou à la pomme, à emporter en balade."],
        ],
        tip: "Dans les trains et les bus de la vallée de Chamonix, le chien voyage en laisse, avec un billet pour le train.",
        write: ["Le chauffage, et la température à garder", "Le déneigement et les pneus neige", "Le robinet d'arrêt d'eau"],
        example: "Nous partons une semaine pendant les vacances de février. La maison est à Combloux, face au mont Blanc, avec un chat qui vit au coin du poêle. L'allée est à déneiger s'il tombe beaucoup, la pelle est dans l'entrée. Les départs de raquettes sont à cinq minutes.",
        links: [{ label: "Faire garder sa résidence secondaire à la montagne", to: "/actualites/faire-garder-residence-secondaire-montagne" }, { label: "Home sitting à Chamonix", to: "/house-sitting/chamonix" }, { label: "Home sitting à Megève", to: "/house-sitting/megeve" }, { label: "Sortir avec un chien à Megève", to: "/guides/megeve" }],
      },
      {
        id: "leman", name: "Le Léman et le Chablais", image: leman, alt: "Des canards sur un lac, entre les roseaux",
        near: { of: "de Thonon-les-Bains", lat: 46.371, lng: 6.479 },
        intro: "Des villas et des maisons de pêcheurs au bord de l'eau, puis, plus haut dans les vallées, Morzine, Les Gets, Châtel et Abondance. Le même département, deux climats : dites bien de quel côté vous êtes.",
        dogTitle: "Où promener son chien au bord du Léman ?",
        dog: [
          ["En laisse", "À [Thonon-les-Bains](/guides/thonon-les-bains), les parcs et jardins de la ville. À Excenevex, le domaine de Rovorée. Pour marcher en forêt, les Bois de Ville, au-dessus de Thonon."],
          ["Selon la plage", "À Sciez, un coin réservé aux chiens, toute l'année. À Messery, de 19 h à 8 h, du 1er mai au 30 septembre. À Chens-sur-Léman, de 20 h à 9 h."],
          ["Fermé", "Le delta de la Dranse et l'arboretum de Ripaille, même en laisse."],
        ],
        see: [
          ["Yvoire", "Une cité médiévale fleurie, parmi les Plus Beaux Villages de France."],
          ["La plage d'Excenevex", "Du vrai sable, des dunes et des pins, au bord d'un lac."],
          ["L'abbaye d'Abondance", "Un cloître peint au 15e siècle, au bout d'une vallée d'alpages."],
        ],
        table: [
          ["Les filets de perche", "Dorés au beurre, avec des frites, face à l'eau."],
          ["Le berthoud", "De l'abondance fondu avec de l'ail et du vin blanc, dans un petit ramequin."],
          ["Les vins de Ripaille et de Crépy", "Des blancs de chasselas, légers, nés au bord du lac."],
        ],
        tip: "À Thonon, un funiculaire relie le centre-ville au port des pêcheurs.",
        write: ["Le bateau ou les vélos, s'il y en a", "L'arrosage du jardin", "La route jusqu'à la station"],
        example: "La maison est à Sciez, à cinq minutes du lac, avec une chienne qui adore l'eau et un potager. Morzine est à une petite heure. L'été, arrosez le soir, puis descendez voir le coucher du soleil.",
        links: [{ label: "Sortir avec un chien à Thonon-les-Bains", to: "/guides/thonon-les-bains" }, { label: "Faire garder son chien ou son chat en Haute-Savoie", to: "/actualites/garde-animaux-haute-savoie-guide" }],
      },
      {
        id: "genevois", name: "Le Genevois, l'Arve et le Giffre", image: genevois, alt: "Un chien court dans l'herbe, près d'un pommier",
        near: { of: "d'Annemasse", lat: 46.193, lng: 6.236 },
        intro: "D'Annemasse et Saint-Julien, tournées vers Genève, jusqu'à Cluses, Samoëns, Les Carroz et Flaine. Des maisons récentes près de la frontière, des fermes et des chalets au fond des vallées.",
        dogTitle: "Où promener son chien près d'Annemasse et de Samoëns ?",
        dog: [
          ["Sans laisse", "À [Annemasse](/guides/annemasse), le parc de la Gambade, 1 500 m² réservés aux chiens."],
          ["En laisse", "Les rues d'Annemasse, et les sentiers de Samoëns en été comme en hiver."],
          ["Fermé", "La réserve de Sixt-Passy, même en laisse, et le lac Bleu de Morillon."],
        ],
        see: [
          ["Le Salève", "Le balcon de Genève : un téléphérique, et la vue du Léman au mont Blanc."],
          ["Samoëns", "Un village de tailleurs de pierre, un vieux tilleul et un jardin alpin."],
          ["Le cirque du Fer-à-Cheval", "Des falaises en demi-cercle et des dizaines de cascades au printemps."],
        ],
        table: [
          ["La longeole", "Une saucisse au fenouil, longuement pochée. Une spécialité partagée avec Genève."],
          ["La soupe châtrée", "À Samoëns, du pain, des oignons et de la tomme, gratinés au four."],
          ["La roussette de Frangy", "AOP, un blanc sec de l'ouest du département."],
        ],
        tip: "En alpage, des chiens de protection gardent les troupeaux. On les contourne au large, son propre chien en laisse.",
        write: ["Le train ou le bus pour Genève", "L'alarme et le portail", "L'état de la route en hiver"],
        example: "La maison est à Collonges-sous-Salève, avec deux chats et un jardin. Genève est à vingt minutes. Le samedi, montez au Salève : par temps clair, on voit le lac et le mont Blanc.",
        links: [{ label: "Sortir avec un chien à Annemasse", to: "/guides/annemasse" }, { label: "Se promener à Collonges-sous-Salève", to: "/guides/collonges-sous-saleve" }],
      },
    ],
    station: "à Annecy et à Megève",
    holidays: [{ from: "2027-02-13", to: "2027-03-01", text: "13 février au 1er mars" }, { from: "2027-04-10", to: "2027-04-26", text: "10 au 26 avril" }],
    year: [
      { color: "gold", title: "Début octobre", text: "Le deuxième samedi, le Retour des Alpages remplit la vieille ville d'Annecy de troupeaux et de monde.", row: 0, bars: [["10-08", "10-12"]] },
      { color: "blue", title: "74 jours de gel à Annecy", text: "Et 141 à Megève, d'octobre à mai. Le réglage du chauffage, l'eau du jardin à couper, et le numéro de la déneigeuse.", row: 1, bars: [["01-01", "05-05"], ["10-10", "12-31"]] },
      { color: "terra", title: "17 jours à 30 °C et plus", text: "À Annecy, contre 3 à Megève. Au bord des lacs : les volets, l'arrosage, et la sortie du chien, tôt le matin.", row: 1, bars: [["06-10", "08-31"]] },
    ],
    sources: [
      { label: "Sallanches Mont-Blanc, brochure chiens", url: "https://sallanchesmontblanc.com/sites/default/files/Brochure%20Chiens_web.pdf" },
      { label: "Lac Annecy Tourisme, les chocolatiers", url: "https://en.lac-annecy.com/webzine/a-chocolaty-year" },
      { label: "Les marchés de Haute-Savoie", url: "https://www.tourisme-haute-savoie.com/les-marches-en-haute-savoie/" },
      { label: "Routard, cuisine des Alpes", url: "https://www.routard.com/guide/alpes/1061/cuisine_et_boissons.htm" },
      { label: "Lac Annecy Tourisme, avec un chien", url: "https://www.lac-annecy.com/idees-de-sejour/que-faire-au-lac-d-annecy-avec-un-chien/" },
      { label: "Ville d'Annecy, arrêté CN-2025-281", url: "https://www.annecy.fr/fileadmin/mediatheque_annecy/Actes_administratifs/Arretes-municipaux/2025/2025_juillet/CN_2025_281.pdf" },
      { label: "La Clusaz, espace nordique des Confins", url: "https://www.laclusaz-nordic.com/reglementation/" },
      { label: "Le Grand-Bornand, questions fréquentes", url: "https://ski.legrandbornand.com/hiver/faq/" },
      { label: "Office de tourisme de Chamonix, randonner avec son chien", url: "https://www.chamonix.com/infos-et-services/espace-presse/idees-de-randonees-avec-son-chien" },
      { label: "Conservatoire d'espaces naturels, Aiguilles Rouges", url: "https://www.cen-haute-savoie.org/reserves-naturelles/aiguilles-rouges/" },
      { label: "Conservatoire d'espaces naturels, delta de la Dranse", url: "https://www.cen-haute-savoie.org/reserves-naturelles/delta-de-la-dranse/" },
      { label: "Préfecture de Haute-Savoie, baignade dans les réserves", url: "https://www.haute-savoie.gouv.fr/actions-de-letat/vos-loisirs/pour-que-la-montagne-reste-un-plaisir-lete/bivouac-et-baignade-reglementes-dans-les-reserves-naturelles-nationales-des-contamines-montjoie" },
      { label: "Office de tourisme de Combloux, plan d'eau", url: "https://www.combloux.com/profiter/eau/se-baigner/plan-eau-biotope-combloux/" },
      { label: "Thonon Léman Tourisme, avec son chien", url: "https://www.thonon-leman-tourisme.com/organiser-son-sejour/informations-utiles/avec-mon-chien/" },
      { label: "Ville d'Annemasse, propreté canine", url: "https://www.annemasse.fr/au-quotidien/proprete/proprete-canine" },
      { label: "Office de tourisme de Samoëns, avec son chien", url: "https://www.samoens.com/vacances-ete-avec-son-chien/" },
      { label: "Service-Public, chiens en forêt", url: "https://www.service-public.gouv.fr/particuliers/actualites/A17343" },
      METEO("Meythet et Megève"),
      VACANCES,
    ],
  },
  "savoie": {
    corners: [
      {
        id: "chambery", name: "Chambéry, entre Bauges et Chartreuse", image: chambery, alt: "Un parc de ville, ses grands arbres et un banc",
        near: { of: "de Chambéry", lat: 45.566, lng: 5.921 },
        intro: "Des appartements dans la vieille ville, des maisons sur les coteaux et des fermes à vingt minutes, dans les Bauges, en Chartreuse ou au bord du lac d'Aiguebelette. Votre gardien peut venir en train, et repartir marcher dès le premier matin.",
        dogTitle: "Où promener son chien à Chambéry ?",
        dog: [
          ["En laisse", "Les parcs et jardins de la Ville : le Verney en plein centre, Buisson-Rond et sa roseraie, le parc des Monts. La même règle vaut dans tous les parcs de [Chambéry](/guides/chambery)."],
          ["En forêt", "Dans les Bauges et en Chartreuse, la laisse est obligatoire hors des allées forestières, du 15 avril au 30 juin."],
          ["Fermé", "Certaines zones des parcs de la Ville, signalées sur place."],
        ],
        see: [
          ["La fontaine des Éléphants", "Le rendez-vous de toute la ville, à deux pas des rues couvertes du centre ancien."],
          ["Le château des ducs de Savoie", "Au-dessus de la vieille ville, avec sa Sainte-Chapelle."],
          ["Le lac d'Aiguebelette", "Une eau verte et calme, sans moteur thermique, à une vingtaine de minutes."],
        ],
        table: [
          ["La tome des Bauges", "AOP, une croûte grise et épaisse, une pâte souple."],
          ["Apremont et Chignin", "Deux vins de Savoie dont les vignes poussent au pied de la Chartreuse et des Bauges."],
          ["Le gâteau de Savoie", "Un biscuit haut et très léger, à servir avec des fruits."],
        ],
        tip: "Le grand marché se tient le samedi matin, autour des halles, place de Genève.",
        write: ["Le quartier et l'étage", "La gare, le bus ou le vélo", "Le chauffage, du poêle au thermostat"],
        example: "La maison est à dix minutes de Chambéry, sur le coteau, avec deux chats et un petit potager. Le bus passe au bout de la rue. Le samedi, descendez au marché, puis montez voir la ville depuis la Croix du Nivolet.",
        links: [{ label: "Sortir avec un chien à Chambéry", to: "/guides/chambery" }, { label: "Home sitting à Chambéry", to: "/house-sitting/chambery" }, { label: "Faire garder son chien ou son chat en Savoie", to: "/actualites/garde-animaux-savoie-guide" }, { label: "Se promener à Sonnaz", to: "/guides/sonnaz" }],
      },
      {
        id: "bourget", name: "Aix-les-Bains et le lac du Bourget", image: bourget, alt: "Un chat sur une nappe de pique-nique, au bord de l'eau",
        near: { of: "d'Aix-les-Bains", lat: 45.689, lng: 5.915 },
        intro: "Des villas de ville d'eaux, des maisons avec vue sur le lac, et de l'autre côté, vers Yenne et Chanaz, des vignes et des villages. L'été, le jardin et le bateau demandent autant d'attention que la maison.",
        dogTitle: "Où promener son chien au lac du Bourget ?",
        dog: [
          ["En laisse", "L'hippodrome d'[Aix-les-Bains](/guides/aix-les-bains), un tour de deux kilomètres sur l'herbe. La voie verte jusqu'au Bourget-du-Lac, huit kilomètres partagés avec les vélos."],
          ["Fermé", "L'été, même en laisse : les plages de l'Ardre, de Mémard, du Rowing, du Lido, des Mottets, du Bourget-du-Lac, de Châtillon et de Chatière."],
        ],
        see: [
          ["L'abbaye de Hautecombe", "Posée au bord de l'eau, elle abrite les tombeaux de la maison de Savoie."],
          ["Le belvédère du Revard", "Le lac tout entier sous les pieds, et le mont Blanc derrière soi."],
          ["Chanaz", "Un village au bord du canal de Savières, avec ses terrasses et son moulin à huile."],
        ],
        table: [
          ["Le lavaret", "Un poisson fin du lac, simplement poêlé."],
          ["Le marestel", "Un cru de roussette, né sur les pentes de Jongieux."],
          ["L'huile de noix", "Pressée au moulin, à Chanaz. Sur une salade, avec un morceau de tomme."],
        ],
        tip: "Des bateaux partent du grand port d'Aix pour faire le tour du lac.",
        write: ["L'arrosage et la tondeuse", "Le bateau, le ponton ou les vélos", "L'heure de sortie du chien en été"],
        example: "La maison est à Tresserve, avec un vieux labrador et des tomates à arroser. Le lac est au bout du chemin. En juillet, sortez le chien avant neuf heures, il préfère la fraîcheur, et gardez la terrasse pour le soir.",
        links: [{ label: "Sortir avec un chien à Aix-les-Bains", to: "/guides/aix-les-bains" }, { label: "Faire garder sa maison à Aix-les-Bains", to: "/actualites/house-sitting-aix-les-bains" }],
      },
      {
        id: "beaufortain", name: "Albertville, le Beaufortain et le Val d'Arly", image: beaufortain, alt: "Un chien de berger couché dans l'herbe d'un alpage",
        near: { of: "d'Albertville", lat: 45.676, lng: 6.393 },
        intro: "Albertville et Ugine dans la vallée, puis Beaufort, Arêches, Hauteluce, Les Saisies, Crest-Voland, Notre-Dame-de-Bellecombe et Flumet. Des villages qui vivent toute l'année, avec des habitants qui prennent leurs vacances quand les autres arrivent.",
        dogTitle: "Où promener son chien dans le Beaufortain ?",
        dog: [
          ["En laisse", "Aux Saisies, les sentiers aménagés de la tourbière, à la belle saison, sans quitter le tracé."],
          ["Remontées", "Aux Saisies l'hiver, la télécabine des Rosières accepte les chiens, selon l'avis de l'agent sur place."],
          ["En alpage", "Près d'un troupeau gardé par un patou : on contourne largement, chien en laisse et au sol."],
        ],
        see: [
          ["Conflans", "La cité médiévale au-dessus d'Albertville, ses portes et ses ateliers."],
          ["Le lac de Roselend", "Un grand lac bleu de montagne et sa petite chapelle, sur la route du Cormet."],
          ["Le signal de Bisanne", "Un sommet tout rond, face au mont Blanc et au Beaufortain."],
        ],
        table: [
          ["Le beaufort", "AOP. La coopérative laitière de Beaufort montre ses caves aux visiteurs."],
          ["Les diots", "Des saucisses mijotées aux oignons et au vin blanc."],
          ["Le sérac", "Un fromage frais et doux, tiré du petit-lait."],
        ],
        tip: "La route du Cormet de Roselend ferme l'hiver : l'accès à la Tarentaise se fait alors par Albertville.",
        write: ["Le déneigement, et qui s'en charge", "Le poêle et la réserve de bois", "Les clés de l'abri et du garage"],
        example: "Nous habitons Hauteluce toute l'année et nous partons quinze jours à Pâques. La maison a un chat, six poules et un poêle à bois. La route est dégagée tôt le matin. Le pain se prend au village, à cinq minutes à pied.",
        links: [{ label: "Le bon réglage du chauffage dans une maison vide", to: "/actualites/maison-inoccupee-hiver-temperature-hors-gel" }, { label: "Se promener à Verrens-Arvey", to: "/guides/verrens-arvey" }],
      },
      {
        id: "tarentaise", name: "La Tarentaise", image: tarentaise, alt: "Une gare, une horloge et des valises sur le quai",
        near: { of: "de Moûtiers", lat: 45.485, lng: 6.531 },
        intro: "Moûtiers, Bourg-Saint-Maurice et Bozel dans la vallée. Plus haut, Courchevel, Méribel, Les Menuires, Val Thorens, La Plagne, Les Arcs, La Rosière, Tignes, Val d'Isère, Valmorel et Pralognan. Ceux qui y travaillent partent souvent entre deux saisons, au printemps et à l'automne.",
        dogTitle: "Où promener son chien en Tarentaise ?",
        dog: [
          ["En laisse", "À Méribel, le tour du lac de Tuéda et le chemin de l'Altiport. À Bourg-Saint-Maurice et aux Arcs, toutes les balades balisées, laisse conseillée."],
          ["Remontées", "Le funiculaire des Arcs est ouvert aux chiens. À Méribel l'hiver, plusieurs télécabines aussi, à l'appréciation de l'agent."],
          ["Fermé", "Le cœur du parc national de la Vanoise et la réserve de Tuéda, même en laisse. Les pistes de ski."],
        ],
        see: [
          ["Saint-Martin-de-Belleville", "Un village de pierre et de lauzes, à l'écart des grandes stations."],
          ["Le col du Petit-Saint-Bernard", "L'Italie de l'autre côté, un cercle de pierres antique sur la route. En été."],
          ["Les églises baroques", "Des façades sobres, et des retables dorés dès que l'on pousse la porte."],
        ],
        table: [
          ["Les crozets", "De petites pâtes carrées, gratinées au fromage."],
          ["Le persillé de Tignes", "Un fromage de chèvre rare, friable et corsé."],
          ["Le génépi", "Une liqueur d'herbe de montagne, servie en fin de repas."],
        ],
        tip: "Moûtiers et Bourg-Saint-Maurice ont une gare : un gardien peut venir sans voiture, si le logement est près d'un arrêt de bus.",
        write: ["La gare et le dernier bus", "Les pneus neige ou les chaînes", "Le local à skis et la place de parking"],
        example: "Nous travaillons en station et nous partons en mai, quand tout ferme. L'appartement est à Bourg-Saint-Maurice, à dix minutes à pied de la gare, avec un chat très bavard. Nous laissons un beaufort au frais pour votre arrivée.",
        links: [{ label: "Home sitting à Bourg-Saint-Maurice", to: "/house-sitting/bourg-saint-maurice" }, { label: "Confier sa résidence secondaire en station", to: "/actualites/faire-garder-residence-secondaire-montagne" }, { label: "Confier son chalet pendant l'hiver", to: "/actualites/house-sitting-hiver-montagne-savoie" }],
      },
      {
        id: "maurienne", name: "La Maurienne", image: maurienne, alt: "Une maison de pierre, sa porte en bois et des fleurs",
        near: { of: "de Saint-Jean-de-Maurienne", lat: 45.277, lng: 6.345 },
        intro: "Saint-Jean-de-Maurienne et Modane au fond de la vallée. Au-dessus, Valloire, Les Sybelles, Saint-François-Longchamp, Aussois, Val-Cenis, Bessans et Bonneval-sur-Arc. Des maisons de pierre, des hivers longs, et beaucoup de place pour marcher.",
        dogTitle: "Où promener son chien en Maurienne ?",
        dog: [
          ["En laisse", "À Val-Cenis, le chemin des Gardes, sept kilomètres, et le chemin de la Ramasse, de juin à mi-octobre."],
          ["Hors du parc", "Le parc de la Vanoise propose plus de 130 balades ouvertes aux chiens en dehors de son cœur, à choisir sur rando.vanoise.com."],
          ["Fermé", "Le cœur du parc, au nord de la vallée, même en laisse. Lisez le tracé avant de partir."],
        ],
        see: [
          ["Bonneval-sur-Arc", "Un village de pierre au pied de l'Iseran, dans le silence de la Haute-Maurienne."],
          ["Les forts de l'Esseillon", "Cinq ouvrages du 19e siècle, suspendus au-dessus des gorges."],
          ["Le musée Opinel", "Le couteau de poche est né dans la vallée, son histoire se visite à Saint-Jean-de-Maurienne."],
        ],
        table: [
          ["Le bleu de Termignon", "Un fromage d'alpage que très peu de fermes savent faire."],
          ["Les rioutes", "Des anneaux croquants parfumés à l'anis, à tremper dans le café."],
          ["La polenta", "Venue du Piémont, avec une viande en sauce."],
        ],
        tip: "Les cols de l'Iseran et du Galibier ferment l'hiver. Modane et Saint-Jean-de-Maurienne ont une gare.",
        write: ["L'eau à couper, et où", "La route, et le temps qu'il faut par neige", "Les commerces ouverts hors saison"],
        example: "La maison est à Aussois, avec une chienne qui connaît tous les sentiers. Hors saison, l'épicerie ouvre le matin seulement. Le robinet d'arrêt est à la cave, et tout est noté juste à côté.",
        links: [{ label: "Faire garder ses animaux pendant les vacances d'hiver", to: "/actualites/garde-animaux-vacances-hiver" }, { label: "Confier sa maison ou son chalet, massif par massif", to: "/actualites/house-sitting-haute-savoie-annecy-megeve" }],
      },
    ],
    station: "à Chambéry, à Bourg-Saint-Maurice et à Pralognan",
    holidays: [{ from: "2027-02-13", to: "2027-03-01", text: "13 février au 1er mars" }, { from: "2027-04-10", to: "2027-04-26", text: "10 au 26 avril" }],
    year: [
      { color: "gold", title: "Les samedis de février", text: "La route des stations est la plus chargée. Proposez à votre gardien d'arriver la veille ou le dimanche.", row: 1, bars: [["02-06", "03-06"]] },
      { color: "blue", title: "66 jours de gel à Chambéry", text: "99 à Bourg-Saint-Maurice et 163 à Pralognan, surtout d'octobre à mai. Le chauffage, l'eau et l'accès s'écrivent dans l'annonce.", row: 2, bars: [["01-01", "05-05"], ["10-10", "12-31"]] },
      { color: "terra", title: "25 jours à 30 °C et plus", text: "À Chambéry, et encore 22 à Bourg-Saint-Maurice : les vallées chauffent aussi. Volets fermés l'après-midi, promenade tôt le matin.", row: 2, bars: [["06-10", "08-31"]] },
    ],
    sources: [
      { label: "Ville de Chambéry, parcs et jardins", url: "https://www.chambery.fr/382-parcs-et-jardins-chamberiens.htm" },
      { label: "Grand Lac, règles des plages", url: "https://grand-lac.fr/au-quotidien/services-a-la-population/plages" },
      { label: "Hippodrome d'Aix-les-Bains, avec un chien", url: "https://wawaf.fr/c/activites-chien/hippodrome-daix-les-bains-73100/" },
      { label: "Lac du Bourget, voie verte avec un chien", url: "https://emmenetonchien.com/fiches/balade-rando-avec-un-chien/lac-du-bourget/" },
      { label: "Les Saisies, venir avec son chien", url: "https://www.lessaisies.com/a-la-carte/je-viens-avec-mon-chien/" },
      { label: "Méribel, venir avec un chien", url: "https://www.meribel.net/venir-a-meribel-avec-un-chien/" },
      { label: "Les Arcs, venir avec son chien", url: "https://en.lesarcs.com/les-arcs-with-your-dog" },
      { label: "Val-Cenis, le chemin des Gardes", url: "https://www.valcenis.com/equipement/le-chemin-des-gardes-a-pied-val-cenis/" },
      { label: "Val-Cenis, le chemin de la Ramasse", url: "https://www.valcenis.com/equipement/chemin-de-la-ramasse-a-pied-val-cenis/" },
      { label: "FFRandonnée, chiens et parc de la Vanoise", url: "https://www.ffrandonnee.fr/s-informer/actualites/randonner-avec-son-chien-dans-le-parc-de-la-vanoise" },
      { label: "Service-Public, chiens en forêt", url: "https://www.service-public.gouv.fr/particuliers/actualites/A17343" },
      { label: "Les marchés de Chambéry", url: "https://tasteofsavoie.com/2026/08/20/chambery-weekly-markets-guide/" },
      { label: "INAO, fromages de Savoie", url: "https://www.inao.gouv.fr/node/39490/printable/pdf" },
      METEO("Chambéry-Aix, Bourg-Saint-Maurice et Pralognan"),
      VACANCES,
    ],
  },
  "dordogne": {
    corners: [
      {
        id: "perigueux", name: "Périgueux et la vallée de l'Isle", image: perigueux, alt: "Un étal de marché, ses courges, ses pommes et ses raisins",
        near: { of: "de Périgueux", lat: 45.184, lng: 0.721 },
        intro: "Des appartements et des maisons de ville à Périgueux, puis des bourgs le long de la rivière : Saint-Astier, Neuvic, Mussidan, Montpon. Le train de Bordeaux s'y arrête, et un gardien sans voiture peut y vivre une garde entière.",
        dogTitle: "Où promener son chien à Périgueux ?",
        dog: [
          ["En laisse", "Tout le centre ancien de Périgueux, les abords de la tour de Vésone et la voie verte au bord de l'Isle. La même voie continue par [Saint-Astier](/guides/saint-astier) et Mussidan, au plat, sur une centaine de kilomètres."],
          ["Au château", "À Hautefort, le parc et les jardins accueillent les chiens, avec de l'eau à l'entrée. À l'intérieur, seuls les chiens guides entrent."],
          ["Fermé", "Les musées de Périgueux et la cathédrale Saint-Front."],
        ],
        see: [
          ["La cathédrale Saint-Front", "Cinq coupoles blanches au-dessus de la rivière, et les ruelles du Moyen Âge tout autour."],
          ["Vesunna", "Une grande maison romaine à visiter sous une verrière, à côté de la tour de Vésone."],
          ["Le château de Hautefort", "Des jardins à la française sur un éperon, et un parc à l'anglaise pour marcher à l'ombre."],
        ],
        table: [
          ["La truffe noire", "À Sorges, le marché se tient le dimanche matin en décembre et en janvier. À Périgueux, le samedi."],
          ["La fraise du Périgord", "IGP, née sur les coteaux de Vergt. Sur les étals d'avril à octobre."],
          ["Le pâté de Périgueux", "Une farce de porc avec, au centre, du foie gras et de la truffe."],
        ],
        tip: "À Périgueux, le marché a lieu le mercredi et le samedi matin, place de la Clautre et place du Coderc.",
        write: ["La gare la plus proche, et à combien de minutes", "Le vélo que vous pouvez prêter", "Le jour du marché, et votre étal préféré"],
        example: "La maison est à Saint-Astier, à dix minutes à pied de la gare, avec une chienne de six ans et deux poules. La voie verte passe en bas du jardin. Le jeudi, c'est jour de marché : la chienne connaît le chemin.",
        links: [{ label: "Sortir avec un chien à Saint-Astier", to: "/guides/saint-astier" }, { label: "Partir deux semaines ou plus, avec des animaux", to: "/actualites/vacances-longues-garde-animal-2-semaines" }],
      },
      {
        id: "vert", name: "Le Périgord vert", image: perigordVert, alt: "Un potager en carrés, une cabane et une brouette",
        near: { of: "de Brantôme", lat: 45.364, lng: 0.648 },
        intro: "Brantôme, Nontron, Ribérac, Thiviers et les forêts de la Double. Des fermes, des longères et des hameaux loin des grands axes : ici, la voiture fait partie de la garde, et le silence aussi.",
        dogTitle: "Où promener son chien en Périgord vert ?",
        dog: [
          ["En laisse", "Le tour du grand étang de Saint-Estèphe et le Roc Branlant, tout proche. Le Saut du Chalard, à Champs-Romain. À Brantôme, le cloître de l'abbaye et le jardin des Moines."],
          ["À l'eau", "La Dronne, autour de Ribérac et de Brantôme, en dehors des plages surveillées."],
          ["Fermé", "La plage de Saint-Estèphe et la zone de baignade du grand étang de la Jemaye."],
        ],
        see: [
          ["Brantôme", "Une abbaye adossée à la falaise, et une petite ville entourée par la rivière."],
          ["Saint-Jean-de-Côle", "Une place, une église ronde, un château et des toits de tuiles brunes."],
          ["Bourdeilles", "Deux châteaux côte à côte, l'un médiéval, l'autre Renaissance, au-dessus de la Dronne."],
        ],
        table: [
          ["Le fromage d'Échourgnac", "Affiné à la liqueur de noix par les sœurs de l'abbaye, dans la Double."],
          ["La châtaigne", "Grillée dans la cheminée ou en confiture, dès les premiers jours d'octobre."],
          ["Les cèpes", "En persillade ou en omelette. Dites à votre gardien si vos bois sont à vous."],
        ],
        tip: "Le vendredi matin, deux marchés au choix : Brantôme, au bord de l'eau, et Ribérac, plus grand.",
        write: ["La distance jusqu'au premier commerce", "La connexion et le réseau du téléphone", "Le potager, le verger et les bêtes"],
        example: "La ferme est à un quart d'heure de Nontron, au bout d'un chemin. Il y a un chien, trois chèvres et un grand potager. Prenez ce qui est mûr, c'est fait pour ça. Le réseau passe mieux près du tilleul.",
        links: [{ label: "Organiser le relais au jardin", to: "/actualites/entretenir-jardin-pendant-absence" }, { label: "Préparer la maison et les consignes", to: "/actualites/preparer-maison-avant-garde" }],
      },
      {
        id: "vezere", name: "La vallée de la Vézère", image: vezere, alt: "Un chien court dans les feuilles, sous un grand chêne",
        near: { of: "de Montignac", lat: 45.066, lng: 1.161 },
        intro: "De Terrasson au Bugue, par Montignac et Les Eyzies : des maisons de pierre blonde sous les falaises, et des villages très visités l'été, très calmes le reste de l'année.",
        dogTitle: "Où promener son chien dans la vallée de la Vézère ?",
        dog: [
          ["En laisse", "La Roque Saint-Christophe, ses terrasses et son kilomètre de falaise. Le château de Commarque, au bout d'un chemin en forêt."],
          ["Fermé", "Lascaux IV, où seuls les chiens guides entrent. Pour les autres grottes, la règle change d'un site à l'autre : appelez avant."],
        ],
        see: [
          ["Lascaux IV", "La réplique complète de la grotte, à Montignac. En saison, on réserve."],
          ["Saint-Léon-sur-Vézère", "Un village dans une boucle de la rivière, avec son église romane au bord de l'eau."],
          ["La côte de Jor", "Un belvédère sur toute la vallée, face à la Roque Saint-Christophe."],
        ],
        table: [
          ["La noix du Périgord", "AOP, fraîche en septembre, puis sèche ou en cerneaux tout l'hiver."],
          ["Le cabécou du Périgord", "Un petit chèvre rond, tiède sur une salade."],
          ["La mique", "Une grosse boule de pâte levée, cuite dans le bouillon avec du petit salé."],
        ],
        tip: "Le Bugue, Les Eyzies et Terrasson ont une gare. À Montignac, le marché se tient le mercredi et le samedi.",
        write: ["La réserve de bois et le poêle", "Le site à voir hors saison", "Les noix à ramasser, si vous en avez"],
        example: "Nous partons trois semaines en octobre. La maison est au-dessus de Montignac, avec un vieux setter et un chat d'intérieur. Les noix tombent à ce moment-là : ramassez-les, et gardez-en un panier pour vous.",
        links: [{ label: "Confier sa maison à des retraités", to: "/actualites/faire-garder-maison-animaux-retraites" }, { label: "Faire garder une maison sans animaux", to: "/actualites/garder-une-maison-ce-n-est-pas-garder-un-animal" }],
      },
      {
        id: "sarlat", name: "Sarlat et la vallée de la Dordogne", image: sarlat, alt: "Une porte en bois, un rosier grimpant et des pots de fleurs",
        near: { of: "de Sarlat", lat: 44.89, lng: 1.217 },
        intro: "Sarlat, Domme, Beynac, La Roque-Gageac, puis Belvès et Villefranche vers le sud. Beaucoup de maisons d'été, et des habitants qui partent souffler quand la saison se termine.",
        dogTitle: "Où promener son chien autour de Sarlat ?",
        dog: [
          ["En laisse", "La voie verte de Sarlat vers Cazoulès, vingt-trois kilomètres souvent à l'ombre. Les jardins de Marqueyssac, plus de six kilomètres d'allées, et ceux d'Eyrignac."],
          ["À l'eau", "Les accès à la Dordogne, près de Vitrac et de La Roque-Gageac."],
          ["Au château", "Castelnaud se découvre dehors avec un chien. Pour l'intérieur, il doit être petit et porté."],
        ],
        see: [
          ["Le vieux Sarlat", "Des façades ocre et des cours cachées, à voir tôt le matin ou à la tombée du jour."],
          ["Domme", "Une bastide perchée, avec toute la vallée au pied de ses remparts."],
          ["Beynac et La Roque-Gageac", "Deux villages serrés entre la falaise et la rivière, à quelques minutes l'un de l'autre."],
        ],
        table: [
          ["Le foie gras", "IGP Périgord. L'hiver, Sarlat a son marché au gras le samedi."],
          ["Les pommes sarladaises", "Sautées à la graisse d'oie, avec de l'ail et du persil."],
          ["Le gâteau aux noix", "Dense et moelleux, meilleur encore le lendemain."],
        ],
        tip: "Le grand marché du samedi remplit la vieille ville : faites arriver votre gardien le vendredi ou le dimanche.",
        write: ["La piscine, et qui s'en occupe", "Où se garer les jours de marché", "Les visites prévues : artisan, facteur, famille"],
        example: "Nous partons dix jours en mai. La maison est au calme, à un quart d'heure de Sarlat, avec un chien de huit ans et un potager à arroser le soir. Nous vous laissons nos deux boucles de balade préférées, et la clé du portail du bas.",
        links: [{ label: "Faire garder sa maison en France depuis l'étranger", to: "/actualites/francais-etranger-garde-maison-france" }, { label: "Préparer une garde en été", to: "/actualites/house-sitting-ete-aura-guide" }],
      },
      {
        id: "bergerac", name: "Bergerac, ses vignes et ses bastides", image: bergerac, alt: "Une grande table en bois dressée sous une treille",
        near: { of: "de Bergerac", lat: 44.853, lng: 0.483 },
        intro: "Des maisons de ville près du vieux port, des domaines dans les vignes, et vers le sud les bastides d'Eymet, d'Issigeac et de Monpazier. Un pays de grandes tables, de jardins et de portes ouvertes.",
        dogTitle: "Où promener son chien à Bergerac ?",
        dog: [
          ["En laisse", "Toute la ville, et le parc de Pombonne, soixante hectares de prairies et de bois. Plus à l'ouest, les chemins de [Montcaret](/guides/montcaret)."],
          ["En poche", "Deux sacs à déjections par sortie : à Bergerac, un arrêté municipal demande de les avoir sur soi."],
          ["Fermé", "L'eau et la zone de baignade du lac de Pombonne."],
        ],
        see: [
          ["Le vieux port de Bergerac", "Des maisons à colombages et des places tranquilles, à deux pas de la Dordogne."],
          ["Le château de Monbazillac", "Une demeure du 16e siècle au milieu de ses vignes, avec la vallée pour horizon."],
          ["Monpazier", "Une bastide au plan carré, ses arcades et sa halle en bois."],
        ],
        table: [
          ["Le monbazillac", "Un blanc doux et doré, servi frais avec un bleu ou un dessert."],
          ["Le pécharmant", "Le rouge des coteaux au nord de la ville, à ouvrir une heure avant."],
          ["Le tourin", "Une soupe à l'ail liée au jaune d'œuf, avec du pain au fond de l'assiette."],
        ],
        tip: "Marché le mercredi et le samedi à Bergerac, le jeudi à Eymet, le dimanche à Issigeac.",
        write: ["Les vignes ou le verger autour de la maison", "Les outils que le gardien peut utiliser", "L'heure des repas du chien et du chat"],
        example: "Nous habitons entre Eymet et Bergerac, avec un épagneul et deux chattes. Le soir, on dîne sous la treille. Le dimanche, montez à Issigeac pour le marché, et prenez un pain aux noix pour le lendemain.",
        links: [{ label: "Sortir avec un chien à Montcaret", to: "/guides/montcaret" }, { label: "Organiser l'arrosage pendant une absence", to: "/actualites/arroser-plantes-pendant-vacances-guide" }, { label: "Protéger sa maison pendant une longue absence", to: "/actualites/securiser-maison-absence-prolongee" }],
      },
    ],
    station: "à Bergerac et à Coulounieix, sur les hauteurs de Périgueux",
    holidays: [{ from: "2027-02-13", to: "2027-03-01", text: "13 février au 1er mars" }, { from: "2027-04-10", to: "2027-04-26", text: "10 au 26 avril" }],
    year: [
      { color: "gold", title: "L'eau, de juin à octobre", text: "En 2026, dans les secteurs les plus secs, l'arrosage du potager était permis de 20 h à 8 h, et le remplissage des piscines interdit. La règle du moment est sur le site de la préfecture.", row: 1, bars: [["06-01", "10-31"]] },
      { color: "blue", title: "50 jours de gel à Bergerac", text: "Et 32 à Coulounieix, surtout de novembre à mars. Montrez le chauffage, le bois et l'arrivée d'eau du jardin.", row: 2, bars: [["01-01", "03-31"], ["11-01", "12-31"]] },
      { color: "terra", title: "29 jours à 30 °C et plus", text: "À Bergerac, et 22 à Coulounieix. Volets fermés l'après-midi, eau fraîche dans deux gamelles, promenade tôt le matin.", row: 2, bars: [["06-10", "09-10"]] },
    ],
    sources: [
      { label: "Périgueux avec un chien, office de tourisme", url: "https://www.destination-perigueux.fr/la-destination-perigueux/visiter-perigueux/decouvrir-perigueux-avec-vos-compagnons-a-quatre-pattes/" },
      { label: "Hautefort, accueil des chiens", url: "https://www.dordogne-perigord-tourisme.fr/chateaux-en-fete/tous-les-chateaux-participants/chateau-de-hautefort/" },
      { label: "La Dordogne avec un chien, Dordogne Périgord Tourisme", url: "https://www.dordogne-perigord-tourisme.fr/preparer-son-sejour/top-13-lieux-dog-friendly-perigord-ou-partir-avec-votre-compagnon-a-quatre-pattes-en-dordogne/" },
      { label: "Le Périgord vert avec un chien, 2026", url: "https://perigord-dronne-belle.fr/wp-content/uploads/2026/01/Sejour-destination-perigord-vert-avec-son-chien.pdf" },
      { label: "Grand étang de Saint-Estèphe", url: "https://www.dordogne-perigord-tourisme.fr/offres/site-departemental-du-grand-etang-de-saint-estephe-saint-estephe-saint-estephe-fr-2941864/" },
      { label: "Grand étang de la Jemaye, baignade et chiens", url: "https://bienendordogne.fr/lieu/etang-de-la-jemaye/" },
      { label: "La Roque Saint-Christophe", url: "https://www.dordogne-perigord-tourisme.fr/sinspirer/les-incontournables/les-sites-les-plus-visites/la-roque-saint-christophe/" },
      { label: "Lascaux, questions fréquentes", url: "https://lascaux.fr/fr/foire-aux-questions/" },
      { label: "Châteaux ouverts aux chiens", url: "https://www.lanouvellecroze.com/visiter-avec-son-chien-chateaux-dordogne/" },
      { label: "Le Périgord noir avec un chien, office de tourisme de Sarlat", url: "https://www.sarlat-tourisme.com/je-decouvre-sarlat-et-le-perigord/que-faire-avec-son-chien-en-perigord-noir/" },
      { label: "Ville de Bergerac, parc de Pombonne", url: "https://www.bergerac.fr/directory/pombonne/" },
      { label: "Ville de Bergerac, arrêté sur les déjections", url: "https://www.bergerac.fr/documents/arrete-dejection-canine-sur-le-domaine-public/" },
      { label: "Marchés aux truffes 2026-2027", url: "https://www.dordogne-perigord-tourisme.fr/preparer-son-sejour/agenda-des-animations/a-ne-pas-manquer/marches-aux-truffes/" },
      { label: "Jours de marché", url: "https://bienendordogne.fr/meilleurs-marches-perigord/" },
      { label: "INAO, fraise du Périgord", url: "https://www.inao.gouv.fr/node/5776/printable/pdf" },
      { label: "Restrictions d'eau en Dordogne, juin 2026", url: "https://info.fr/dordogne-restrictions-eau-26-cours-d-eau-20/" },
      { label: "Météo-France, moyennes 1991-2020 à Bergerac, 2004-2020 à Coulounieix", url: "https://meteo.data.gouv.fr" },
      VACANCES,
    ],
  },
  "la-reunion": {
    corners: [
      {
        id: "nord", name: "Saint-Denis et le Nord", image: reunionNord, alt: "Un chien endormi sous une varangue pleine de fougères",
        near: { of: "de Saint-Denis", lat: -20.879, lng: 55.448 },
        intro: "Des appartements en ville, des cases avec jardin dans les hauts, puis Sainte-Marie et La Possession. Beaucoup de familles partent plusieurs semaines d'un coup, le temps d'un voyage en métropole.",
        dogTitle: "Où promener son chien à Saint-Denis de La Réunion ?",
        dog: [
          ["En laisse", "À [Saint-Denis](/guides/saint-denis-reunion), le Jardin de l'État, dans les allées, avec une laisse de 1,50 m au plus. Les sentiers de la Roche Écrite."],
          ["Fermé", "Le parc de la Trinité, et les pelouses du Jardin de l'État."],
        ],
        see: [
          ["La rue de Paris", "Les grandes cases créoles de Saint-Denis, leurs lambrequins et leurs jardins."],
          ["Le cirque de Mafate", "Aucune route n'y mène. On y entre à pied, notamment par la rivière des Galets."],
          ["Le Barachois", "La promenade du front de mer, à la fraîche, quand la ville rentre du travail."],
        ],
        table: [
          ["Le rougail saucisses", "Des saucisses fumées, de la tomate, du piment, avec du riz et des grains."],
          ["Les samoussas", "De petits triangles croustillants, à acheter chauds et à manger tout de suite."],
          ["Le bonbon piment", "Un beignet salé de pois du Cap, relevé, que l'on glisse aussi dans le pain."],
        ],
        tip: "Au Chaudron, à Saint-Denis, le marché forain se tient le mercredi et le dimanche matin.",
        write: ["Case ou appartement, et l'étage", "Le bus ou la voiture à disposition", "Le groupe électrogène ou la réserve d'eau, s'il y en a"],
        example: "Nous partons cinq semaines en métropole. La case est à Sainte-Clotilde, avec une cour, un manguier et deux chiens habitués aux visites. Le marché du Chaudron est à dix minutes, allez-y tôt.",
        links: [{ label: "Sortir avec un chien à Saint-Denis de La Réunion", to: "/guides/saint-denis-reunion" }, { label: "Garde kaz : faire garder sa maison à La Réunion", to: "/actualites/garde-kaz-house-sitting-la-reunion" }, { label: "Gardiennage de maison à Saint-Denis de La Réunion", to: "/house-sitting/saint-denis-reunion" }],
      },
      {
        id: "ouest", name: "La côte Ouest", image: reunionOuest, alt: "Un fauteuil en rotin sur une varangue, sous des plantes suspendues",
        near: { of: "de Saint-Paul", lat: -21.01, lng: 55.27 },
        intro: "Saint-Paul, Saint-Gilles, Trois-Bassins, Saint-Leu : le côté sec de l'île, ses villas avec piscine et ses cases dans les hauts. Un jardin y demande de l'eau presque toute l'année.",
        dogTitle: "Où promener son chien dans l'Ouest de La Réunion ?",
        dog: [
          ["En laisse", "Les plages entre la ravine Trois-Bassins et le cap La Houssaye, de 18 h à 8 h seulement."],
          ["Fermé", "Ces mêmes plages de 8 h à 18 h."],
          ["Sur le sable", "Le lagon est une réserve marine : lisez le panneau avant de laisser un chien approcher de l'eau."],
        ],
        see: [
          ["Le Maïdo", "Un balcon au-dessus de Mafate. On y monte avant le lever du jour, avant les nuages."],
          ["Le lagon de l'Ermitage", "Une eau calme derrière la barrière de corail, sous les filaos."],
          ["Le front de mer de Saint-Leu", "Les surfeurs, les parapentes qui se posent, et l'heure du coucher du soleil."],
        ],
        table: [
          ["L'ananas Victoria", "Petit, très parfumé, vendu épluché sur les marchés et au bord des routes."],
          ["Le rhum arrangé", "Des fruits, des épices, et la patience du maître de maison."],
          ["Le cari poisson", "Curcuma, thym, combava, et le poisson pêché du matin."],
        ],
        tip: "Le marché de Saint-Paul occupe le front de mer le vendredi, puis le samedi matin.",
        write: ["La piscine, et qui s'en occupe", "L'arrosage du jardin", "La distance à la plage"],
        example: "La maison est à La Saline, à cinq minutes du lagon, avec une piscine, un potager et une chienne âgée. Un pisciniste passe chaque semaine. Le soir, elle aime marcher sur la plage, en laisse, après 18 h.",
        links: [{ label: "Gardiennage de maison à Saint-Paul", to: "/house-sitting/saint-paul" }, { label: "Préparer une garde de maison à La Réunion", to: "/actualites/garde-kaz-house-sitting-la-reunion" }],
      },
      {
        id: "sud", name: "Saint-Pierre et le Sud", image: reunionSud, alt: "Un chat noir assis au milieu de pots de fleurs rouges",
        near: { of: "de Saint-Pierre", lat: -21.342, lng: 55.478 },
        intro: "Saint-Pierre et son port, Le Tampon plus haut, puis Saint-Joseph et le Sud sauvage. En une demi-heure de route, on passe d'une case au bord de l'eau à une maison où l'on allume un feu.",
        dogTitle: "Où promener son chien dans le Sud de La Réunion ?",
        dog: [
          ["En laisse", "Les sentiers, partout dans l'île. Pour la ville, lisez notre guide de [Saint-Pierre](/guides/saint-pierre)."],
          ["Fermé", "À Saint-Pierre, les zones de baignade surveillée et les plages attenantes, même en laisse."],
        ],
        see: [
          ["Le piton de la Fournaise", "La route monte par Bourg-Murat, traverse un paysage de scories et s'arrête face au volcan."],
          ["Cilaos", "Un village au fond d'un cirque, au bout d'une route aux centaines de virages."],
          ["Le cap Méchant", "À Saint-Philippe, des falaises de lave noire, des vacoas et l'océan qui tape."],
        ],
        table: [
          ["Les lentilles de Cilaos", "Petites, fines, cultivées en terrasses dans le cirque."],
          ["Le curcuma de la Plaine-des-Grègues", "Ici, on l'appelle safran péi. Il colore presque tous les caris."],
          ["Le vacoa", "À Saint-Philippe, on tresse ses feuilles et on cuisine son fruit, le pimpin."],
        ],
        tip: "Le grand marché de Saint-Pierre s'installe sur le front de mer le samedi matin.",
        write: ["L'altitude, et une couverture en plus", "L'état de la route d'accès", "Les fruits du jardin à cueillir"],
        example: "Nous habitons Le Tampon, à 600 mètres d'altitude, avec un chat, des poules et un jardin de letchis. Les soirées sont fraîches en juillet. Servez-vous dans le verger, il y en a pour tout le quartier.",
        links: [{ label: "Où promener son chien à Saint-Pierre, La Réunion", to: "/guides/saint-pierre" }, { label: "Gardiennage de maison à Saint-Pierre", to: "/house-sitting/saint-pierre" }, { label: "Gardiennage de maison au Tampon", to: "/house-sitting/le-tampon" }, { label: "Gardiennage de maison à Saint-Louis", to: "/house-sitting/saint-louis" }],
      },
      {
        id: "est", name: "L'Est et Salazie", image: reunionEst, alt: "Un chat caché dans une serre pleine de plantes en pot",
        near: { of: "de Saint-André", lat: -20.963, lng: 55.65 },
        intro: "Saint-André, Bras-Panon, Saint-Benoît, puis la Plaine-des-Palmistes et Salazie. C'est le côté vert de l'île : le jardin pousse seul, la maison a surtout besoin d'être aérée.",
        dogTitle: "Où promener son chien dans l'Est de La Réunion ?",
        dog: [
          ["En laisse", "À Saint-André, le parc du Colosse et les allées des espaces verts signalés."],
          ["Fermé", "Les aires de jeux du parc du Colosse, même en laisse. Les chiens de 1re catégorie n'entrent pas dans le parc."],
        ],
        see: [
          ["Le Voile de la Mariée", "À Salazie, des filets d'eau qui descendent le rempart, visibles depuis la route."],
          ["Notre-Dame-des-Laves", "À Sainte-Rose, en 1977, la coulée s'est arrêtée autour de l'église."],
          ["Hell-Bourg", "Des cases créoles colorées, des jardins, et la montagne tout autour."],
        ],
        table: [
          ["La vanille de Bras-Panon", "Des gousses fécondées à la main, une fleur après l'autre."],
          ["Le chouchou de Salazie", "En gratin, en daube ou en gâteau. Les treilles couvrent les pentes du cirque."],
          ["Le palmiste", "Un cœur de palmier frais, en salade, que l'on trouve aussi à la Plaine-des-Palmistes."],
        ],
        tip: "Les marchés du matin : jeudi à Bras-Panon, vendredi à Saint-André, samedi à Saint-Benoît.",
        write: ["Les pièces à aérer chaque jour", "Le linge, et où il sèche", "La route en cas de forte pluie"],
        example: "La case est à Bras-Panon, entre les champs de canne et la rivière, avec un vieux chien et un potager. Il pleut souvent, par averses. Le linge sèche sous la varangue et tout sent la terre mouillée.",
        links: [{ label: "Gardiennage de maison à Saint-André", to: "/house-sitting/saint-andre" }],
      },
    ],
    read: "31 décembre 2026",
    station: "à Saint-Pierre et à Saint-Denis",
    holidays: [{ from: "2027-03-16", to: "2027-03-30", text: "16 au 30 mars" }, { from: "2027-05-05", to: "2027-05-19", text: "5 au 19 mai" }],
    year: [
      { color: "gold", title: "Le 20 décembre", text: "La fête de l'abolition de l'esclavage, jour férié dans l'île. Concerts et défilés, dans presque toutes les communes.", row: 0, bars: [["12-18", "12-21"]] },
      { color: "blue", title: "Saison cyclonique, de novembre à avril", text: "Laissez l'emplacement des volets, des lampes et de la réserve d'eau, et le numéro d'un proche dans l'île.", row: 1, bars: [["01-01", "04-30"], ["11-01", "12-31"]] },
      { color: "terra", title: "114 jours à 30 °C et plus", text: "À Saint-Pierre, contre 75 à Saint-Denis, surtout de décembre à avril. À la Plaine des Cafres, aucun : le chien y marche à toute heure.", row: 2, bars: [["01-01", "04-20"], ["11-25", "12-31"]] },
    ],
    sources: [
      { label: "Jardin de l'État, règlement intérieur 2026", url: "https://www.departement974.fr/actualite/reglement-interieur-jardin-de-letat-2026" },
      { label: "Département de La Réunion, conseils aux randonneurs", url: "https://www.departement974.fr/sites/default/files/guide_conseils_aux_randonneurs.pdf" },
      { label: "Ville de Saint-Denis, parc de la Trinité", url: "https://www.saintdenis.re/Dionycite-Actu-Seniors-en-Action-Chiens-interdits-au-parc-de-la-Trinite" },
      { label: "Office de tourisme de l'Ouest, les plages", url: "https://www.ouest-lareunion.com/sur-la-cote/les-plages" },
      { label: "Ville de Saint-André, parc du Colosse", url: "https://www.saint-andre.re/wp-content/uploads/2022/07/AR-Affaire-20-Annexe-1-Ra%CC%88glement-intC%CC%A7rieur-Parc-du-Colosse.pdf" },
      { label: "Marchés forains de La Réunion", url: "https://allonslareunion.fr/marches-forains-de-la-reunion-jours-horaires-et-conseils-mise-a-jour-2025/" },
      { label: "Préfecture de La Réunion, saison cyclonique", url: "https://www.reunion.gouv.fr/Actions-de-l-Etat/Crise/La-saison-cyclonique-a-La-Reunion" },
      METEO("Pierrefonds, Gillot et Plaine des Cafres"),
      { label: "Académie de La Réunion, calendrier scolaire", url: "https://www.ac-reunion.fr/le-calendrier-scolaire" },
    ],
  },
  "guadeloupe": {
    corners: [
      {
        id: "grandeterre", name: "La Grande-Terre", image: grandeTerre, alt: "Un chat allongé dans un fauteuil vert, entre deux plantes",
        near: { of: "de Pointe-à-Pitre", lat: 16.241, lng: -61.533 },
        intro: "Pointe-à-Pitre, Le Gosier, Sainte-Anne, Saint-François, Le Moule. Des villas près des plages, des maisons de famille dans les Grands Fonds, et une terre plus sèche que de l'autre côté du pont.",
        dogTitle: "Où promener son chien en Grande-Terre ?",
        dog: [
          ["Fermé", "Toutes les plages de Sainte-Anne. La pointe des Châteaux, à Saint-François, même en laisse."],
          ["À vérifier", "Les plages du Gosier, du Moule, de Port-Louis et d'Anse-Bertrand : nous n'avons pas trouvé de règle publiée, le panneau fait foi."],
        ],
        see: [
          ["La pointe de la Grande Vigie", "Des falaises blanches, à l'extrême nord. Par temps clair, on distingue d'autres îles."],
          ["Le Mémorial ACTe", "À Pointe-à-Pitre, l'histoire de l'esclavage racontée face à la rade."],
          ["Le marché aux épices", "La halle Saint-Antoine, à Pointe-à-Pitre, avec sa vanille et ses punchs."],
        ],
        table: [
          ["Le bokit", "Un pain frit, garni de poulet, de morue ou de lambi, à manger au camion."],
          ["Le sorbet coco", "Tourné à la main, au bord de la plage, dans une sorbetière en bois."],
          ["Le court-bouillon de poisson", "Tomate, citron vert, piment, et le poisson rouge du jour."],
        ],
        tip: "À Sainte-Anne, un marché du soir s'installe le jeudi près de la plage.",
        write: ["La citerne, et comment elle fonctionne", "Le jardin et l'arrosage", "La voiture prêtée ou non"],
        example: "La maison est dans les hauteurs du Gosier, avec une terrasse, un chat et un jardin de fleurs. Il y a parfois des coupures d'eau : la citerne prend le relais, tout est expliqué dans le cahier.",
        links: [{ label: "Prix d'une garde d'animaux et de maison", to: "/actualites/prix-garde-animaux-maison" }],
      },
      {
        id: "basseterre", name: "La Basse-Terre", image: basseTerre, alt: "Un chat siamois assis sur des livres, entre des orchidées",
        near: { of: "de Basse-Terre", lat: 16.0, lng: -61.73 },
        intro: "Baie-Mahault et ses lotissements, Petit-Bourg, Deshaies, Bouillante, jusqu'à la ville de Basse-Terre. La montagne, les rivières et la forêt : ici, tout pousse, et la maison doit respirer.",
        dogTitle: "Où promener son chien en Basse-Terre ?",
        dog: [
          ["Fermé", "Le cœur du parc national, même en laisse : la Soufrière, les chutes du Carbet, le Grand Étang, la cascade aux Écrevisses, la route de la Traversée et les îlets Pigeon."],
          ["À vérifier", "Les plages de Deshaies, de Sainte-Rose et de Bouillante. Demandez à la mairie, ou lisez le panneau."],
        ],
        see: [
          ["La Soufrière", "Le volcan, à 1 467 mètres. L'accès au sommet dépend d'un arrêté : renseignez-vous le jour même."],
          ["Le jardin botanique de Deshaies", "Une propriété fleurie sur les hauteurs, avec des aras et des flamants."],
          ["Malendure", "Une plage de sable sombre, face aux îlets Pigeon et à la réserve Cousteau."],
        ],
        table: [
          ["Les ouassous", "De grosses écrevisses de rivière, en sauce ou grillées."],
          ["Le café de la Côte-sous-le-Vent", "Cultivé à l'ombre, sur les pentes de Vieux-Habitants et de Saint-Claude."],
          ["La banane", "À Capesterre-Belle-Eau, les bananeraies descendent jusqu'à la mer."],
        ],
        tip: "Les marchés sont mieux garnis en fin de semaine, surtout le vendredi et le samedi matin.",
        write: ["Les ventilateurs ou la climatisation", "Ce qui craint l'humidité", "Le chemin d'accès, et la rivière quand elle monte"],
        example: "Nous vivons à Petit-Bourg, au bord de la forêt, avec deux chattes et une chienne. Les grenouilles chantent toute la nuit, on s'y fait vite. La plage de Viard est à dix minutes.",
        links: [{ label: "Préparer le départ, la liste avant de partir", to: "/actualites/checklist-partir-vacances-animaux" }],
      },
      {
        id: "iles", name: "Marie-Galante, Les Saintes, La Désirade", image: marieGalante, alt: "Un phare sur une falaise, des voiliers au loin",
        near: { of: "de Grand-Bourg", lat: 15.883, lng: -61.316 },
        intro: "On y arrive en bateau, et le gardien aussi. Des maisons de famille, souvent fermées une partie de l'année, dans des bourgs où tout le monde se connaît.",
        dogTitle: "Où promener son chien à Marie-Galante et dans les îles ?",
        dog: [
          ["À vérifier", "Nous n'avons trouvé aucune règle publiée pour les plages de ces îles. La mairie répond au téléphone, le panneau fait foi."],
          ["En bateau", "Chaque compagnie a ses conditions pour les animaux. Lisez-les avant de réserver la traversée du gardien."],
        ],
        see: [
          ["Le moulin de Bézard", "À Marie-Galante, un moulin à vent restauré, au milieu des cannes."],
          ["Le fort Napoléon", "À Terre-de-Haut, un fort du XIXe siècle au-dessus de la baie des Saintes."],
          ["La réserve géologique de La Désirade", "Des roches volcaniques rares, au pied d'un plateau battu par le vent."],
        ],
        table: [
          ["Le tourment d'amour", "La tartelette des Saintes, à la coco, vendue tiède à l'arrivée du bateau."],
          ["Le bébélé", "Le plat de Marie-Galante : tripes, fruit à pain, bananes vertes et petites boules de farine."],
          ["Le sirop de batterie", "Un sirop de canne épais et brun, produit à Marie-Galante."],
        ],
        tip: "Réservez la traversée avant d'arrêter vos dates : les bateaux sont pleins au moment des fêtes.",
        write: ["Le bateau, et ses horaires", "Où faire les courses", "Le téléphone et Internet"],
        example: "La maison de ma mère est à Saint-Louis de Marie-Galante, à deux rues de la plage. Il faut ouvrir, arroser et nourrir trois chats du jardin. Le bateau part de Pointe-à-Pitre, je vous attends au port.",
        links: [{ label: "Sécuriser une maison pendant une longue absence", to: "/actualites/securiser-maison-absence-prolongee" }],
      },
    ],
    read: "31 décembre 2026",
    station: "au Raizet, près de Pointe-à-Pitre",
    holidays: [{ from: "2027-02-06", to: "2027-02-22", text: "6 au 22 février" }, { from: "2027-03-25", to: "2027-04-12", text: "25 mars au 12 avril" }],
    year: [
      { color: "gold", title: "Le carnaval, jusqu'au 9 février", text: "Des défilés chaque dimanche depuis janvier, puis les jours gras. Un chien craintif reste au calme, loin des tambours.", row: 1, bars: [["01-03", "02-10"]] },
      { color: "blue", title: "Saison cyclonique, de juin à novembre", text: "Écrivez où sont les contrevents, les lampes et l'eau, et qui appeler dans l'île si une vigilance tombe.", row: 1, bars: [["06-01", "11-30"]] },
      { color: "terra", title: "62 jours à 32 °C et plus", text: "Presque tous entre juin et octobre. La sortie du chien se fait au lever du jour, et l'eau se change deux fois.", row: 2, bars: [["06-01", "10-31"]] },
    ],
    sources: [
      { label: "Chiens interdits sur les plages de Sainte-Anne, RCI, octobre 2026", url: "https://rci.fm/guadeloupe/infos/Informations-pratiques/Sainte-Anne-des-parasites-detectes-sur-le-sable-des-plages-la-Ville" },
      { label: "Ville de Saint-François, pointe des Châteaux", url: "https://www.villesaintfrancois.fr/actualites/article/securite-a-la-pointe-des-chateaux-rappel-de-la-reglementation-sur-la-presence-d" },
      { label: "Décret du 3 juin 2009, cœur du parc national de la Guadeloupe", url: "https://aida.ineris.fr/reglementation/decret-ndeg-2009-614-030609-pris-ladaptation-delimitation-reglementation-parc" },
      { label: "Marchés de Guadeloupe", url: "https://www.aircaraibes.com/destinations/guadeloupe/explorer-marches" },
      { label: "Que faire en Guadeloupe, île par île", url: "https://www.voyagesantillais.com/destinations/guadeloupe/que-faire/" },
      METEO("Le Raizet"),
      { label: "Académie de Guadeloupe, vacances scolaires", url: "https://www.ac-guadeloupe.fr/calendriers/calendrier_vacances_scolaires" },
    ],
  },
  "martinique": {
    corners: [
      {
        id: "centre", name: "Fort-de-France et le centre", image: martiniqueCentre, alt: "Un chat tricolore derrière une fenêtre, des oiseaux dehors",
        near: { of: "de Fort-de-France", lat: 14.604, lng: -61.067 },
        intro: "Fort-de-France, Schœlcher, Le Lamentin, Saint-Joseph. Des appartements avec vue sur la baie et des villas sur les mornes. La circulation compte : dites à quelle heure on rentre sans bouchons.",
        dogTitle: "Où promener son chien à Fort-de-France ?",
        dog: [
          ["À vérifier", "Nous n'avons pas trouvé de règle publiée pour les parcs de Fort-de-France, de Schœlcher et du Lamentin. Le panneau d'entrée fait foi."],
          ["Partout", "La loi demande de garder son chien à portée de voix et à moins de cent mètres. En ville, gardez la laisse."],
        ],
        see: [
          ["Le jardin de Balata", "Sur la route de la Trace, une collection de fleurs et des ponts suspendus dans les arbres."],
          ["La bibliothèque Schœlcher", "Une façade de fer et de couleurs, montée à Paris puis rebâtie face à la Savane."],
          ["La baie en vedette", "Quelques minutes de bateau suffisent pour rejoindre Les Trois-Îlets."],
        ],
        table: [
          ["Les accras de morue", "Croustillants, servis brûlants, à toute heure et surtout avant le repas."],
          ["Le féroce d'avocat", "Avocat, morue, farine de manioc et piment. Le nom dit vrai."],
          ["Le jus de prune de Cythère", "Acidulé, bien frais, au comptoir du marché couvert."],
        ],
        tip: "Le grand marché couvert de Fort-de-France ouvre du lundi au samedi, dès 6 h.",
        write: ["Le stationnement", "Les heures à éviter sur la route", "L'interphone et le portail"],
        example: "L'appartement est à Schœlcher, au troisième étage, avec un chat et un grand balcon face à la mer des Caraïbes. La place de parking est numérotée. Pour Fort-de-France, partez après neuf heures.",
        links: [{ label: "Home sitting à Fort-de-France", to: "/house-sitting/fort-de-france" }],
      },
      {
        id: "nord", name: "Le Nord et la montagne Pelée", image: martiniqueNord, alt: "Une porte blanche au bout d'un jardin d'hortensias",
        near: { of: "de La Trinité", lat: 14.738, lng: -60.963 },
        intro: "Saint-Pierre, Le Carbet, Le Morne-Rouge, puis Sainte-Marie et La Trinité sur l'Atlantique. Des maisons dans la verdure, loin des hôtels, où le jardin donne plus que l'on ne peut manger.",
        dogTitle: "Où promener son chien dans le Nord de la Martinique ?",
        dog: [
          ["Fermé", "La réserve naturelle de la Caravelle, à La Trinité, même en laisse."],
          ["À vérifier", "Les sentiers de la montagne Pelée et les plages du Carbet et de Sainte-Marie : lisez le panneau du départ."],
        ],
        see: [
          ["Les ruines de Saint-Pierre", "Le théâtre et le cachot, restés après l'éruption du 8 mai 1902."],
          ["La trace des Jésuites", "Quatre kilomètres et demi dans la forêt des Pitons du Carbet, souvent boueux."],
          ["Le château Dubuc", "Les restes d'une habitation, au bout de la presqu'île de la Caravelle."],
        ],
        table: [
          ["Le rhum agricole", "Distillé à partir du jus de canne frais, sous une AOC propre à la Martinique."],
          ["L'ananas du Nord", "Il pousse sur les terres volcaniques, au pied de la Pelée."],
          ["Le blaff", "Un poisson poché minute, au citron vert et au bois d'Inde."],
        ],
        tip: "À Saint-Pierre, le marché de la place Bertin ouvre du lundi au samedi, le matin.",
        write: ["Le bourg le plus proche, et ses commerces", "Le jardin créole à entretenir", "Le réseau de téléphone"],
        example: "La maison est au Morne-Rouge, face à la Pelée quand les nuages le veulent bien. Un chien, quatre poules et un jardin plein d'hibiscus. Prévoyez un pull le soir et de bonnes chaussures.",
        links: [{ label: "Le jardin pendant une absence", to: "/actualites/entretenir-jardin-pendant-absence" }],
      },
      {
        id: "sud", name: "Le Sud et ses plages", image: martiniqueSud, alt: "Une main arrose des pots de fleurs bleus et rouges",
        near: { of: "du Marin", lat: 14.469, lng: -60.872 },
        intro: "Les Trois-Îlets, Le Diamant, Sainte-Luce, Le Marin, Sainte-Anne, et Le François de l'autre côté. Des villas à flanc de morne, des bateaux au mouillage, et des plantes qui réclament de l'eau au carême.",
        dogTitle: "Où promener son chien dans le Sud de la Martinique ?",
        dog: [
          ["À vérifier", "Chaque commune décide pour ses plages. Nous n'avons pas trouvé d'arrêté publié pour les Salines, le Diamant ou les Trois-Îlets."],
          ["Tortues", "Entre mars et octobre, des tortues viennent pondre sur le sable. Le soir, gardez le chien en laisse, loin du haut de plage."],
        ],
        see: [
          ["Le rocher du Diamant", "Un piton posé dans la mer, à voir depuis la longue plage du bourg."],
          ["La plage des Salines", "À Sainte-Anne, du sable clair, des cocotiers et de l'ombre le matin."],
          ["Le mémorial de l'Anse Cafard", "Quinze silhouettes blanches tournées vers le large, au Diamant."],
        ],
        table: [
          ["Le pain au beurre et le chocolat", "Le petit déjeuner des grandes occasions, avec un chocolat épais et épicé."],
          ["Le lambi", "En fricassée ou en brochettes, dans les restaurants du bord de l'eau."],
          ["La fricassée de chatrou", "Du poulpe mijoté, avec du riz et des haricots rouges."],
        ],
        tip: "Au Marin, le marché ouvre chaque jour, de 8 h à 13 h.",
        write: ["Les plantes à arroser", "Le bateau ou l'annexe, s'il y en a", "La plage la plus proche"],
        example: "La villa est à Sainte-Luce, avec une petite piscine, un chien qui dort beaucoup et trente pots de fleurs. Dix minutes d'arrosage le soir. La plage de Gros Raisin est au bout du chemin.",
        links: [{ label: "Confier l'arrosage de ses plantes en vacances", to: "/actualites/arroser-plantes-vacances-annecy" }],
      },
    ],
    read: "31 décembre 2026",
    station: "au Lamentin",
    holidays: [{ from: "2027-02-06", to: "2027-02-22", text: "6 au 22 février" }, { from: "2027-04-20", to: "2027-05-03", text: "20 avril au 3 mai" }],
    year: [
      { color: "gold", title: "Le mercredi des Cendres, 10 février", text: "On brûle Vaval, le roi du carnaval, en noir et blanc. Les routes de Fort-de-France se ferment l'après-midi.", row: 1, bars: [["02-07", "02-11"]] },
      { color: "blue", title: "Saison cyclonique, de juin à novembre", text: "Un proche dans l'île, les volets et la réserve d'eau : trois lignes dans le cahier suffisent, écrites avant le départ.", row: 1, bars: [["06-01", "11-30"]] },
      { color: "terra", title: "43 jours à 32 °C et plus", text: "Et de la pluie plus d'un jour sur deux. Le gardien aère le matin, puis sort le chien entre deux averses.", row: 2, bars: [["06-01", "10-31"]] },
    ],
    sources: [
      { label: "Décret du 2 décembre 2025, réserve de la Caravelle", url: "https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000052982893" },
      { label: "Code rural, article L211-23 sur la divagation", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006583072" },
      { label: "ONF, trace des Jésuites", url: "https://www.onf.fr/vivre-la-foret/activites-et-loisirs-en-foret/+/1735::trace-des-jesuites.html" },
      { label: "Routard, grand marché de Fort-de-France", url: "https://www.routard.com/fr/guide/ameriques/martinique/fort-de-france/grand-marche-marche-couvert" },
      { label: "Tortues de Martinique, saison de ponte", url: "https://www.aircaraibes.com/destinations/martinique/voir-tortues" },
      { label: "Marchés de Martinique", url: "https://generationvoyage.fr/marches-locaux-martinique/" },
      METEO("Le Lamentin"),
      { label: "Académie de Martinique, calendrier scolaire", url: "https://www.ac-martinique.fr/le-calendrier-scolaire-121727" },
    ],
  },
  "nouvelle-caledonie": {
    corners: [
      {
        id: "noumea", name: "Nouméa et le Grand Sud", image: noumea, alt: "Une terrasse calme, un chat endormi sur une chaise longue",
        near: { of: "de Nouméa", lat: -22.275, lng: 166.442 },
        intro: "Nouméa, Dumbéa, Païta, Mont-Dore, puis Yaté et la terre rouge. Des appartements dans les quartiers sud, des villas avec jardin, et des familles qui rentrent en métropole pour un mois ou deux.",
        dogTitle: "Où promener son chien autour de Nouméa ?",
        dog: [
          ["Sans laisse", "À [Nouméa](/guides/noumea), l'espace canin clôturé du parc Georges-Brunelet, à Receiving."],
          ["En laisse", "Tous les autres parcs et promenades de la Ville. À Dumbéa, la rive gauche du parc provincial."],
          ["Fermé", "Le parc de la Rivière Bleue, à Yaté, et la rive droite du parc provincial de Dumbéa."],
        ],
        see: [
          ["Le centre culturel Tjibaou", "De hautes cases de bois signées Renzo Piano, entre lagon et mangrove."],
          ["Le phare Amédée", "Un phare blanc sur son îlot, à voir le temps d'une journée en bateau."],
          ["La Rivière Bleue", "La forêt noyée et le cagou, un oiseau qui court et ne vole presque pas."],
        ],
        table: [
          ["La crevette bleue", "Élevée au bord du lagon, fine, à manger crue ou à peine saisie."],
          ["Le poisson du lagon", "Au marché de Port-Moselle, sorti du bateau quelques heures plus tôt."],
          ["Les achards", "Des légumes confits dans le vinaigre et les épices, sur presque toutes les tables."],
        ],
        tip: "Le marché de Port-Moselle ouvre du mardi au dimanche, de 6 h à 11 h 30.",
        write: ["Le quartier, et la vue", "La voiture, presque indispensable", "La piscine et son entretien"],
        example: "La maison est à Tina, avec un golden retriever, une piscine et une terrasse à l'ombre. Nous rentrons en métropole de juin à août. Le dimanche, le chien connaît la promenade Vernier par cœur.",
        links: [{ label: "Où promener son chien à Nouméa", to: "/guides/noumea" }, { label: "Gardiennage de maison à Nouméa", to: "/house-sitting/noumea" }, { label: "Prix et préparation d'une garde en Nouvelle-Calédonie", to: "/actualites/garde-maison-animaux-nouvelle-caledonie" }],
      },
      {
        id: "ouest", name: "La côte Ouest et la brousse", image: caledonieOuest, alt: "Un chapeau, des bottes et des paniers dans une entrée",
        near: { of: "de Bourail", lat: -21.567, lng: 165.499 },
        intro: "Boulouparis, La Foa, Bourail, Koné, Koumac : la brousse, ses stations d'élevage et ses maisons à véranda. Le premier commerce peut être loin, et garder une maison, c'est souvent garder des bêtes.",
        dogTitle: "Où promener son chien à Bourail et en brousse ?",
        dog: [
          ["En laisse", "À Poé, aux abords de la plage, sans descendre sur le sable."],
          ["Fermé", "La plage de Poé, dans la réserve marine, et celle de la Roche Percée. Le parc des Grandes Fougères, à Farino."],
          ["Tortues", "De novembre à février, elles pondent à la Roche Percée : aucun chien n'y est admis."],
        ],
        see: [
          ["Le Cœur de Voh", "Une clairière en forme de cœur, dans la mangrove, à voir du ciel."],
          ["Le fort Teremba", "À Moindou, un ancien site du bagne, restauré par des passionnés."],
          ["La Roche Percée", "À Bourail, une arche, une plage de surf, et les tortues au large."],
        ],
        table: [
          ["Le cerf", "Le plat des broussards, en brochettes, en saucisson ou en carry."],
          ["Le crabe de palétuvier", "Pêché à la main dans la mangrove. La pêche ferme en décembre et en janvier."],
          ["Le ver de bancoule", "À Farino, une fête lui est consacrée. Il se goûte cru, ou grillé."],
        ],
        tip: "À la saison sèche, demandez au propriétaire s'il est permis de faire du feu.",
        write: ["Les chevaux, le bétail ou la basse-cour", "La distance au premier magasin", "Le 4x4 et les pistes"],
        example: "Nous tenons une petite propriété à La Foa : trois chevaux, deux chiens et un potager. Il faut aimer se lever tôt. Nouméa est à une heure et demie de route, la rivière est au bout du pré.",
        links: [{ label: "Convenir des conditions avec son gardien", to: "/actualites/proprietaire-preparer-garde-maison" }],
      },
      {
        id: "est", name: "La côte Est", image: caledonieEst, alt: "Deux mains tiennent une jeune plante en pot",
        near: { of: "de Poindimié", lat: -20.94, lng: 165.33 },
        intro: "Thio, Canala, Houaïlou, Poindimié, Hienghène. Une route étroite entre la montagne et la mer, des tribus, des jardins de taros. Ici, on se présente avant de se promener.",
        dogTitle: "Où promener son chien sur la côte Est ?",
        dog: [
          ["En tribu", "Les plages, les cascades et les sentiers sont souvent sur des terres coutumières. On demande, et on garde le chien en laisse."],
          ["À vérifier", "Nous n'avons pas trouvé de règle publiée par les communes. La mairie ou le point d'information renseigne."],
        ],
        see: [
          ["La Poule de Hienghène", "Un rocher de calcaire noir dans la baie, avec les falaises de Lindéralique."],
          ["Le bac de la Ouaième", "On traverse l'embouchure sur un bac, voiture comprise, au pied du mont Panié."],
          ["L'îlot Tibarama", "Face à Poindimié, du sable, des palmes et du corail."],
        ],
        table: [
          ["Le bougna", "Igname, taro, poulet ou poisson, lait de coco, cuits à l'étouffée dans des feuilles."],
          ["Le taro", "Cultivé en terrasses irriguées, il nourrit les familles et les fêtes."],
          ["Le letchi de Houaïlou", "Une fête lui est dédiée en fin d'année, quand les arbres rougissent."],
        ],
        tip: "Pour entrer en tribu, on fait la coutume : un petit geste, un tissu ou un billet, et quelques mots.",
        write: ["Les personnes à saluer en arrivant", "Le jardin vivrier", "Les cours d'eau à passer quand il pleut"],
        example: "La maison est à Poindimié, à deux pas de la plage de Tiéti, avec une chienne et un grand jardin. Ma cousine habite à côté, elle vous présentera. Le soir, on entend seulement la mer.",
        links: [{ label: "Faire garder sa maison en Nouvelle-Calédonie", to: "/actualites/garde-maison-animaux-nouvelle-caledonie" }],
      },
      {
        id: "iles", name: "L'île des Pins et les Loyauté", image: loyaute, alt: "Deux perruches vertes entre des plantes en pot",
        near: { of: "de Wé, à Lifou", lat: -20.917, lng: 167.264 },
        intro: "L'île des Pins, Lifou, Maré, Ouvéa. Peu de maisons à garder, et souvent pour longtemps. Le gardien vient de Nouméa en avion ou en bateau : le trajet se règle en premier.",
        dogTitle: "Où promener son chien dans les îles calédoniennes ?",
        dog: [
          ["En tribu", "Les plages relèvent de la coutume. On demande la permission pour soi, et pour le chien."],
          ["À vérifier", "Nous n'avons trouvé aucune règle publiée pour ces îles. Demandez aussi à la compagnie si l'animal peut voyager."],
        ],
        see: [
          ["La piscine naturelle d'Oro", "À l'île des Pins, une eau claire entourée de pins colonnaires."],
          ["Les falaises de Jokin", "À Lifou, quarante mètres au-dessus de l'eau, au coucher du soleil."],
          ["Le pont de Mouli", "À Ouvéa, entre le sable blanc et le passage des raies."],
        ],
        table: [
          ["La vanille de Lifou", "Arrivée sur l'île vers 1860. On visite la vanilleraie avant d'acheter."],
          ["La langouste", "À l'île des Pins, grillée sur un îlot, les pieds dans le sable."],
          ["Le miel des Loyauté", "Un miel de forêt et de fleurs, à rapporter dans la valise."],
        ],
        tip: "Les vols vers les îles ont été coupés plusieurs mois en 2026, puis ont repris. Vérifiez la liaison avant de fixer vos dates.",
        write: ["L'avion ou le bateau, et la marge à prévoir", "L'eau et l'électricité", "Qui présente le gardien à la chefferie"],
        example: "Notre maison est à Vao, à l'île des Pins, avec un chat et quelques poules. Nous partons deux mois. Prenez de quoi lire : le bourg est calme, et la plage de Kuto est à vélo.",
        links: [{ label: "Préparer une garde de maison sur le Caillou", to: "/actualites/garde-maison-animaux-nouvelle-caledonie" }],
      },
    ],
    read: "31 décembre 2026",
    station: "à Nouméa",
    holidays: [{ from: "2027-04-03", to: "2027-04-18", text: "3 au 18 avril" }, { from: "2027-06-05", to: "2027-06-20", text: "5 au 20 juin" }],
    year: [
      { color: "gold", title: "Mi-août, la foire de Bourail", text: "Rodéo, bétail et brousse en fête. La route de Bourail se charge, et les maisons du coin se vident.", row: 0, bars: [["08-12", "08-17"]] },
      { color: "blue", title: "Saison cyclonique, de novembre à avril", text: "Pré-alerte, alerte 1, alerte 2, sauvegarde : notez les gestes de la maison à chaque niveau, et la radio à écouter.", row: 1, bars: [["01-01", "04-30"], ["11-01", "12-31"]] },
      { color: "terra", title: "53 jours à 30 °C et plus", text: "Surtout de décembre à mars. De juin à août, la même terrasse demande un pull : précisez-le au gardien.", row: 2, bars: [["01-01", "03-31"], ["12-01", "12-31"]] },
    ],
    sources: [
      { label: "Ville de Nouméa, parcs et espaces verts", url: "https://www.noumea.nc/noumea-dynamique/parcs-jardins/parcs-espaces-verts-municipaux" },
      { label: "Ville de Nouméa, marché de la Moselle", url: "https://www.noumea.nc/noumea-pratique/services-population/marche-moselle" },
      { label: "Foire de Bourail", url: "https://www.newcaledonia.travel/destination/west-coast/bourail-fair/" },
      { label: "Ville de Dumbéa, parc provincial", url: "https://www.ville-dumbea.nc/sites/default/files/2025-12/569%20AM%20REGLEMENATION%20ACCES%20ANIMAUX%20AU%20PARC%20PROVINCIAL%20publie%20le%20311225.pdf" },
      { label: "Province Sud, Rivière Bleue", url: "https://www.province-sud.nc/decouvrir-et-visiter/pprb/reglementation/" },
      { label: "Province Sud, Grandes Fougères", url: "https://www.province-sud.nc/decouvrir-et-visiter/ppgf/reglementation/" },
      { label: "Nouvelle-Calédonie Tourisme, côte Ouest", url: "https://www.nouvellecaledonie.travel/destination/cote-ouest/top-des-experiences-de-la-cote-ouest/" },
      { label: "Nouvelle-Calédonie Tourisme, Poindimié", url: "https://www.nouvellecaledonie.travel/destination/cote-est/guide-poindimie/" },
      { label: "Nouvelle-Calédonie Tourisme, les îles", url: "https://www.nouvellecaledonie.travel/destination/les-iles/top-des-experiences-dans-les-iles/" },
      { label: "Nouvelle-Calédonie Tourisme, produits locaux", url: "https://www.nouvellecaledonie.travel/activites/gastronomie-locale/produits-locaux/" },
      { label: "Les Nouvelles calédoniennes, reprise des vols vers Maré", url: "https://www.lnc.nc/article/apres-neuf-mois-de-blocage-air-caledonie-va-reprendre-ses-vols-vers-mare" },
      { label: "Météo-France, moyennes 1991-2020, Nouméa", url: "https://donneespubliques.meteofrance.fr/FichesClim/FICHECLIM_98818001.pdf" },
      { label: "Direction de l'enseignement de la Nouvelle-Calédonie, calendrier 2027", url: "https://denc.gouv.nc/calendrier-scolaire" },
    ],
  },
  "polynesie-francaise": {
    corners: [
      {
        id: "papeete", name: "Papeete, Pirae et la côte Est", image: papeete, alt: "Deux fauteuils et un petit déjeuner, un chiot sous la table",
        near: { of: "de Papeete", lat: -17.537, lng: -149.566 },
        intro: "Papeete, Pirae, Arue, Mahina. Des appartements près du port et des maisons sur les hauteurs, avec vue sur Moorea. On part surtout en juillet et en août, et souvent pour longtemps.",
        dogTitle: "Où promener son chien à Papeete ?",
        dog: [
          ["En laisse", "À [Papeete](/guides/papeete), les jardins de Paofai, qui acceptent les animaux, et la vallée de la Fautaua, avec un ticket et une autorisation. À [Pirae](/guides/pirae), le parc Aorai Tini Hau."],
          ["Fermé", "Au parc Aorai Tini Hau, les pelouses, l'aire de jeux et la zone de musculation."],
        ],
        see: [
          ["Le marché de Papeete", "Le dimanche, il s'éveille dès quatre heures. Fleurs, poissons, paniers tressés."],
          ["La pointe Vénus", "À Mahina, un phare, du sable noir et le souvenir du capitaine Cook."],
          ["La maison de James Norman Hall", "À Arue, le bureau et les livres de l'auteur des Révoltés du Bounty."],
        ],
        table: [
          ["Le poisson cru au lait de coco", "Thon, citron vert, concombre. Il se mange à midi, ou au réveil."],
          ["Les firi firi", "Des beignets torsadés du dimanche matin, à tremper dans le café."],
          ["Le pua'a roti", "Le cochon rôti à la chinoise, vendu au poids, à partager en famille."],
        ],
        tip: "Le soir, les roulottes s'installent sur la place Vai'ete, face au port.",
        write: ["La servitude, et comment la trouver", "Le scooter ou la voiture", "Le chien du quartier qui passe dire bonjour"],
        example: "La maison est sur les hauteurs de Pirae, avec deux chats et une terrasse face à Moorea. La montée est raide, la voiture est à vous. Le dimanche, descendez au marché avant six heures.",
        links: [{ label: "Où promener son chien à Papeete", to: "/guides/papeete" }, { label: "Sortir un chien à Pirae", to: "/guides/pirae" }, { label: "Gardiennage de maison à Tahiti", to: "/house-sitting/tahiti" }, { label: "Gardiennage de maison à Mahina", to: "/house-sitting/mahina" }],
      },
      {
        id: "ouest", name: "Punaauia, Paea et la côte Ouest", image: tahitiOuest, alt: "Un chien couché sous un banc de jardin fleuri",
        near: { of: "de Punaauia", lat: -17.593, lng: -149.606 },
        intro: "Faa'a et l'aéroport, Punaauia, Paea, Papara. Des maisons au bord du lagon, d'autres dans les lotissements des hauteurs. Les bouchons du matin et du soir règlent la journée.",
        dogTitle: "Où promener son chien à Punaauia et sur la côte Ouest ?",
        dog: [
          ["En laisse", "À [Punaauia](/guides/punaauia), les lieux publics, parc Vairai compris. À Paea, une laisse courte est obligatoire."],
          ["Fermé", "Les plages aménagées de Vaiava, de Mahana Park et de Rohotu, même pour un chien tenu."],
          ["Identifié", "Une puce ou un tatouage est exigé dans les deux communes."],
        ],
        see: [
          ["Le musée de Tahiti et des îles", "À Punaauia, l'histoire des archipels, au bord de l'eau."],
          ["Le marae Arahurahu", "À Paea, un lieu de cérémonie restauré, au pied de la montagne."],
          ["Les grottes de Maraa", "De la fraîcheur, des fougères et des bassins, au bord de la route."],
        ],
        table: [
          ["Le ma'a Tahiti", "Le repas du four enterré : cochon, uru, taro, bananes et lait de coco."],
          ["Le uru", "Le fruit de l'arbre à pain, cuit sur la braise jusqu'à ce que la peau noircisse."],
          ["Le po'e", "Une pâte de fruits douce, à la banane ou à la papaye, nappée de coco."],
        ],
        tip: "Côté montagne ou côté mer, et le point kilométrique : c'est ainsi que l'on donne une adresse.",
        write: ["Le PK, et de quel côté", "Le kayak ou le paddle", "Les heures de route pour Papeete"],
        example: "Nous habitons Punaauia, PK 15 côté mer, avec un chien pucé qui adore nager. Le kayak est à vous. Pour l'aéroport, partez à dix heures plutôt qu'à sept.",
        links: [{ label: "Où promener son chien à Punaauia", to: "/guides/punaauia" }, { label: "Gardiennage de maison à Punaauia", to: "/house-sitting/punaauia" }, { label: "Gardiennage de maison à Paea", to: "/house-sitting/paea" }, { label: "Gardiennage de maison à Faa'a", to: "/house-sitting/faaa" }],
      },
      {
        id: "presquile", name: "Taravao et la presqu'île", image: taravao, alt: "Un abri de jardin ouvert, avec ses outils bien rangés",
        near: { of: "de Taravao", lat: -17.726, lng: -149.313 },
        intro: "Taravao, Tautira, Vairao, Teahupo'o, et la côte Est jusqu'à Hitia'a. De grands jardins, des prairies en altitude, et de la pluie qui tombe plus souvent qu'à Papeete.",
        dogTitle: "Où promener son chien à Taravao et sur la presqu'île ?",
        dog: [
          ["Fermé", "Les jardins d'eau de Vaipahi, à Mataiea, et le site d'Atioropaa, à Hitia'a, même en laisse."],
          ["À vérifier", "Le belvédère, les plages et les sentiers de la presqu'île : aucune règle publiée trouvée. Voir notre guide de [Taravao](/guides/taravao)."],
        ],
        see: [
          ["Teahupo'o", "Le bout de la route, et l'une des vagues les plus connues du monde."],
          ["Le belvédère de Taravao", "Un plateau de prairies et de vaches, avec la vue sur les deux côtes."],
          ["La plage de Tautira", "Du sable noir, des pirogues, et la fin de la route au nord."],
        ],
        table: [
          ["Les chevrettes", "Des crevettes de rivière, au curry ou au lait de coco."],
          ["Le poulet fafa", "Du poulet mijoté avec les feuilles du taro et du lait de coco."],
          ["Le mape", "La châtaigne de Tahiti, bouillie, vendue en sachet au bord de la route."],
        ],
        tip: "Il y a un vétérinaire à Taravao même, au marché : clinique vétérinaire de Taravao, 40 57 00 20.",
        write: ["La tonte et le jardin", "Le temps de route jusqu'à Papeete", "Les coupures de courant, s'il y en a"],
        example: "La maison est sur le plateau de Taravao, à 400 mètres d'altitude, avec un grand jardin et deux chiens. Il y fait plus frais. Pour les courses, tout est au carrefour, à dix minutes.",
        links: [{ label: "Sortir un chien et trouver un vétérinaire à Taravao", to: "/guides/taravao" }, { label: "Gardiennage de maison à Taiarapu-Est", to: "/house-sitting/taiarapu-est" }],
      },
      {
        id: "moorea", name: "Moorea", image: moorea, alt: "Un cochon d'Inde dans sa cabane, entouré de fleurs blanches",
        near: { of: "de Moorea", lat: -17.53, lng: -149.83 },
        intro: "Un bras de mer la sépare de Papeete, et beaucoup d'habitants font l'aller-retour. Des fares au bord du lagon, des jardins en fleurs, et 1 480 résidences secondaires au recensement de 2022, presque deux fois plus qu'en 2017. Pour les autres archipels, l'annonce se publie de la même façon.",
        dogTitle: "Où promener son chien à Moorea ?",
        dog: [
          ["Acceptés", "La plage de Tahiamanu et le belvédère d'Opunohu, selon Tahiti Tourisme. Gardez la laisse."],
          ["À vérifier", "La plage publique de Temae : nous n'avons pas trouvé la règle, le panneau fait foi."],
        ],
        see: [
          ["Le belvédère d'Opunohu", "Deux baies, le mont Rotui au milieu, et les champs en contrebas."],
          ["La baie de Cook", "Une eau sombre entre des pics, à longer à vélo le matin."],
          ["La route des ananas", "Une piste entre les plantations, jusqu'au lycée agricole."],
        ],
        table: [
          ["L'ananas de Moorea", "Petit, sucré, cultivé au cœur du cratère."],
          ["Les glaces du lycée agricole", "Aux fruits de l'île, avec les confitures et les jus faits sur place."],
          ["Le mahi mahi", "Grillé, à la vanille ou au beurre citronné, dans les snacks du bord de route."],
        ],
        tip: "Le bateau relie Papeete plusieurs fois par jour. Dites au gardien lequel prendre avec une voiture.",
        write: ["Le quai, et la traversée", "Le fare : ce qui se ferme, ce qui reste ouvert", "Les vélos"],
        example: "Le fare est à Haapiti, face au lagon, avec une chatte et un jardin de tiaré. Nous partons d'avril à juin. Les vélos sont sous l'auvent, le magasin est à quinze minutes.",
        links: [{ label: "Garder une maison et des animaux à Tahiti", to: "/actualites/garde-maison-animaux-tahiti" }],
      },
    ],
    read: "31 décembre 2026",
    station: "à Papeete",
    holidays: [{ from: "2027-02-13", to: "2027-02-21", text: "13 au 21 février" }, { from: "2027-03-27", to: "2027-04-11", text: "27 mars au 11 avril" }, { from: "2027-05-15", to: "2027-05-23", text: "15 au 23 mai" }],
    year: [
      { color: "gold", title: "Juillet, le Heiva", text: "Chants, danses et courses de pirogues à Papeete, au début des grandes vacances. Les billets d'avion partent vite.", row: 0, bars: [["07-01", "07-31"]] },
      { color: "blue", title: "Pluies et cyclones, de novembre à avril", text: "Les mois de décembre à février reçoivent plus de 300 mm chacun. Montrez au gardien les gouttières et les volets.", row: 1, bars: [["01-01", "04-30"], ["11-01", "12-31"]] },
      { color: "terra", title: "30 °C, presque chaque jour", text: "À Papeete, 303 jours par an atteignaient 30 °C de 1991 à 2005. Le chien sort tôt, puis après 17 heures.", row: 2, bars: [["01-01", "12-31"]] },
    ],
    sources: [
      { label: "Tahiti Tourisme, jardins de Paofai", url: "https://www.tahititourisme.fr/patrimoine-culturel/jardins-de-paofai/" },
      { label: "Ville de Papeete, vallée de la Fautaua", url: "https://www.papeete.pf/cms/wp-content/uploads/2026/08/autorisation-dacces-a-la-vallee-de-la-Fautaua-maj12082026.pdf" },
      { label: "Parc Aorai Tini Hau, à Pirae", url: "https://www.service-public.pf/spjp/parcs-et-jardins/parc-aorai-tini-hau/" },
      { label: "Tahiti Tourisme, parc Vairai", url: "https://www.tahititourisme.fr/patrimoine-culturel/parc-vairai/" },
      { label: "Tahiti Tourisme, plage de Tahiamanu", url: "https://www.tahititourisme.fr/patrimoine-naturel/plage-de-tahiamanu/" },
      { label: "Tahiti Tourisme, belvédère d'Opunohu", url: "https://tahititourisme.pf/offres/belvedere-dopunohu-moorea-fr-3294996/" },
      { label: "Tahiti Tourisme, marché de Papeete", url: "https://www.tahititourisme.fr/service/marche-de-papeete/" },
      { label: "Arrêté 981 CM du 27 juin 2014, sites de Vaiava, Mahana Park, Rohotu et Atioropaa", url: "https://www.service-public.pf/sdt/wp-content/uploads/sites/40/2018/06/Arre%CC%82te%CC%81-n%C2%B0-981-CM-du-27_06_2014.pdf" },
      { label: "Règlement des jardins d'eau de Vaipahi, 11 décembre 2013", url: "https://www.service-public.pf/sdt/wp-content/uploads/sites/40/2018/07/Arr%C3%AAt%C3%A9-n%C2%B0-1824-CM-du-11_12_2013-1.pdf" },
      { label: "Vétérinaires habilités, Polynésie française", url: "https://www.service-public.pf/biosecurite/wp-content/uploads/sites/43/2024/05/2022-10-03-maj-Annexe-I.pdf" },
      { label: "Services de l'État, saison cyclonique", url: "https://www.polynesie-francaise.gouv.fr/Publications/Saison-cyclonique" },
      { label: "Météo-France, station Papeete 2", url: "https://donneespubliques.meteofrance.fr/FichesClim/FICHECLIM_98735002.pdf" },
      { label: "Calendrier scolaire polynésien", url: "https://eps.education.pf/calendrier-scolaire/cal-scolaire/" },
    ],
  },
};
