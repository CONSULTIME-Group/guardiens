/**
 * Repères locaux d'une page ville (lot VIL8, 31/12/2026) : trois faits repris des guides de ville.
 * `src/data/cityGuideFacts.ts` (111 Ko, sources et parcs un par un) fait foi : cette page n'en porte
 * qu'un court résumé, écrit à la main. Verrou : `src/__tests__/vil8/` compare la date de lecture, les
 * vétérinaires, les lieux et les nombres. Un guide relu fait donc échouer le test tant que ce résumé
 * n'est pas relu à son tour.
 */
export interface CityLocalFacts {
  /** Jour de lecture du guide, AAAA-MM-JJ. */
  readAt: string;
  /** Vétérinaires comptés par l'Insee (équipements 2025). */
  vets?: number;
  facts: { title: string; text: string }[];
}

const READ = "2026-12-30";
const READ_ISLANDS = "2026-12-31";
const vets = (n: number) => ({ title: `${n} vétérinaires dans la ville`, text: "Notez le vôtre et une clinique de garde dans le guide de la maison." });
const city = (n: number, ...facts: [string, string][]): CityLocalFacts => ({ readAt: READ, vets: n, facts: [...facts.map(([title, text]) => ({ title, text })), vets(n)] });
const island = (...facts: [string, string][]): CityLocalFacts => ({ readAt: READ_ISLANDS, facts: facts.map(([title, text]) => ({ title, text })) });

const LOCAL_FACTS: Record<string, CityLocalFacts> = {
  marseille: city(133,
    ["Sans laisse", "Le chien court en liberté au Parc Henri Fabre et au Parc des 7 Collines."],
    ["Fermés aux chiens", "Parc Borély, Parc du 26e centenaire et Parc Bagatelle."]),
  toulouse: city(77,
    ["Avec un espace canin", "Parc de Bourrassol, Jardin en Mouvement, Jardin Compans-Caffarelli et Prairie des Filtres."],
    ["Fermés aux chiens", "Les Jardins du Muséum."]),
  montpellier: city(74,
    ["Avec un espace canin", "Le Parc Méric a le sien, de 6 000 m². Au Parc Montcalm et au Parc Malbosc, le chien reste en laisse en dehors de l'enclos."],
    ["Fermés aux chiens", "Le Jardin des Plantes et le Zoo de Montpellier."]),
  strasbourg: city(42,
    ["Sans laisse", "La Ville publie 17 espaces clos. Les plus grands : Quai de la Bergerie (2 161 m²) et Parc naturel urbain (1 847 m²)."],
    ["Près du centre", "Parc de la Citadelle et Parc de l'Orangerie ont chacun leur enclos."]),
  bordeaux: city(44,
    ["Avec un espace canin", "Parc Rivière (environ 1 400 m²), Jardin public (environ 980 m²) et Parc Bordelais (environ 570 m²)."],
    ["En laisse", "Dans les allées de ces trois parcs, le chien reste attaché."]),
  lille: city(30,
    ["Sans laisse", "La Ville liste dix parcs à chiens, dont ceux de la Citadelle, du Parc Barbusse et de la Porte d'Arras."]),
  "le-havre": city(13,
    ["Sans laisse", "En Forêt de Montgeon, un parc à chiens de 4 000 m². Dans le reste de la forêt, le chien reste en laisse."],
    ["Fermés aux chiens", "Les Jardins suspendus et les Jardins de la plage."]),
  dijon: city(19,
    ["Sans laisse", "Au Parc de la Toison d'Or, un espace clos de 1 000 m² avec un parcours d'agility."],
    ["En laisse", "Partout ailleurs. Au Lac Kir, la baignade est possible."]),
  angers: city(24,
    ["Sans laisse", "Parc Saint-Serge (3 000 m²) et La Baumette (2 000 m²), partagés avec les promeneurs."],
    ["Pour les petits chiens", "Un espace réservé au Square de l'Arboretum, un enclos de 200 m² au Parc Balzac."]),
  lyon: city(66,
    ["Avec un espace canin", "Parc de la Tête d'Or, près du vélodrome, Parc Blandan et Parc de Gerland. En dehors de l'enclos, le chien reste en laisse."],
    ["Fermés aux chiens", "La plupart des autres parcs, en principe. Lisez le panneau d'entrée."]),
  villeurbanne: city(11,
    ["Sans laisse", "Square Félix-Lebossé, Parc Gisèle-Halimi et Square du Couchant."],
    ["En laisse", "Parc de la Feyssine et Square Nathalie-Gautier. Les autres parcs et jardins de la Ville sont fermés aux chiens."]),
  "saint-etienne": city(17,
    ["Avec un espace canin", "Parc de Montaud, 55 hectares de bois et de prairies."],
    ["En laisse", "Parc de l'Europe, 11 hectares."]),
  toulon: city(31,
    ["Une baignade pour les chiens", "La Caniplage de Pipady, 2 000 m² clos, et l'Anse Tabarly."],
    ["Au bord de la mer", "Le Sentier des douaniers s'ouvre aux chiens en laisse du 1er octobre au 30 avril."]),
  paris: city(246,
    ["Avec un espace canin", "Parc Georges-Brassens, Square des Batignolles, Coulée verte René Dumont. Le Bois de Vincennes et le Bois de Boulogne ont aussi des espaces de liberté."],
    ["Fermés aux chiens", "La Petite Ceinture et les cimetières de la Ville."]),
  nantes: city(42,
    ["Avec un caniparc", "Parc de Procé, Parc du Grand-Blottereau et Parc floral de la Beaujoire. En dehors de l'enclos, le chien reste en laisse."],
    ["Fermés aux chiens", "Le Jardin extraordinaire et l'Île de Versailles."]),
  rennes: city(34,
    ["En laisse dans les parcs", "Au Parc du Thabor, au Parc des Gayeulles et au Parc de la Prévalaye, le chien reste attaché."],
    ["Libre dans les espaces canins", "Le plus grand est aux Prairies Saint-Martin : 6 500 m², clôturé, partagé avec les promeneurs."]),
  nice: city(53,
    ["Sans laisse", "La Ville a 14 aires d'ébats. La plus grande est au Parc Carol de Roumanie : 1 416 m², avec une fontaine d'eau potable à côté."],
    ["Fermés aux chiens", "Le Parc Phœnix, le Jardin botanique et le Jardin de la villa Masséna."]),
  grenoble: city(19,
    ["Sans laisse", "Une zone signalée au Parc Paul-Mistral, une autre au Parc Georges-Pompidou. Le reste du parc se fait en laisse."],
    ["Fermés aux chiens", "Le Jardin des Plantes et le Jardin du Bois d'Artas."]),
  reims: city(67,
    ["Avec une aire canine", "Parc de Champagne et Parc Pierre-Mendès-France."],
    ["En laisse", "Tous les parcs de la Ville accueillent les chiens attachés. Le plus grand parc urbain est le Parc Léo-Lagrange."]),
  "saint-denis-reunion": city(14,
    ["En laisse", "Au Jardin de l'État, dans les allées, avec une laisse de 1,50 m au plus."],
    ["Fermé aux chiens", "Le Parc de la Trinité, par arrêté de la Ville."]),
  noumea: island(
    ["Avec un espace canin", "Parc Georges-Brunelet : un enclos de 6 260 m², avec sacs et fontaine."],
    ["Fermés aux chiens", "Le Parc de la Rivière Bleue et le Parc des Grandes Fougères."],
    ["Vétérinaire de garde", "La nuit et le dimanche, la clinique de l'Hippocampe répond au 41 83 83."]),
  papeete: island(
    ["En laisse", "Les animaux sont acceptés aux Jardins de Paofai."],
    ["Vétérinaire de garde", "Le répondeur de la clinique de Fariipiti donne la garde, au 40 50 65 65."]),
  pirae: island(
    ["En laisse", "Au Parc Aorai Tini Hau, sur les allées. Les pelouses et l'aire de jeux sont fermées aux chiens."],
    ["Vétérinaire", "Un vétérinaire reçoit à Hamuta, au 40 52 10 10. Le répondeur de la clinique de Fariipiti, à Papeete, donne la garde au 40 50 65 65."]),
  punaauia: island(
    ["Animaux acceptés", "Au Parc Vairai, tenus selon l'arrêté de la commune."],
    ["Fermés aux animaux", "La Plage de Vaiava et le Mahana Park."],
    ["Vétérinaire de garde", "Le soir et le week-end, la garde de Faa'a répond au 89 36 51 58."]),
  taravao: island(
    ["Fermés aux animaux", "Les Jardins d'eau de Vaipahi et Atioropaa."],
    ["Vétérinaire", "La clinique de Taravao est au marché, au 40 57 00 20."]),
  "saint-pierre": island(
    ["Fermées aux chiens", "Les zones de baignade surveillée et les plages attenantes, même en laisse."],
    ["En laisse", "Sur les sentiers de randonnée, partout à La Réunion."],
    ["Vétérinaire de garde", "Le soir et le week-end, le répondeur de la clinique du Bon Port donne la garde, au 0262 32 56 67."]),
};

export const getCityLocalFacts = (slug: string | null | undefined): CityLocalFacts | null => (slug && LOCAL_FACTS[slug]) || null;
export const LOCAL_FACT_SLUGS = Object.keys(LOCAL_FACTS);
