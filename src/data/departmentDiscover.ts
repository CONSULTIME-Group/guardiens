/**
 * Lot DEP8 : ce que l'on trouve autour de la maison pendant une garde.
 * Rédigé département par département, chaque lieu, produit et règle lu sur une source citée.
 * Relevé du 30/12/2026.
 */
export interface DiscoverItem { name: string; text: string }
export interface DepartmentDiscover {
  /** Deux ou trois phrases : les pays du département et leurs habitants. */
  portrait: string;
  dogs: { walks: DiscoverItem[]; rules: string[]; guides: { city: string; slug: string }[] };
  see: DiscoverItem[];
  taste: DiscoverItem[];
  seasons: DiscoverItem[];
  /** Exemple de passage à reprendre dans une annonce. */
  example: string;
  sources: { label: string; url: string }[];
}

const INAO = { label: "INAO, produits par commune", url: "https://www.data.gouv.fr/organizations/institut-national-de-lorigine-et-de-la-qualite/datasets" };
const INSEE = (code: string) => ({ label: "Insee, logements 2023 et équipements 2025", url: `https://www.insee.fr/fr/statistiques/2011101?geo=DEP-${code}` });
const FROMAGES = { label: "INAO, fromages de Savoie", url: "https://www.inao.gouv.fr/node/39490/printable/pdf" };
const SMB = { label: "Savoie Mont Blanc", url: "https://www.savoie-mont-blanc.com/visite-culture/sites-incontournables/" };

export const DEPARTMENT_DISCOVER: Record<string, DepartmentDiscover> = {
  dordogne: {
    portrait:
      "Périgord vert autour de Brantôme et de Ribérac, Périgord noir autour de Sarlat, vignes de Bergerac au sud : la Dordogne change de couleur d'une vallée à l'autre. On y vit surtout en maison : 84 % des logements. L'Insee y compte 89 boucles de randonnée.",
    dogs: {
      walks: [
        { name: "Gorges de l'Auvézère, à Savignac-Lédrier", text: "Un sentier au bord de la rivière, près de l'ancienne forge. Laisse demandée." },
        { name: "Sentier botanique de La Roche-Chalais", text: "Deux kilomètres à l'ombre, bien pour un chien âgé ou un jour de chaleur." },
        { name: "Voie verte de la vallée de l'Isle", text: "Du plat, et la rivière à côté, vers Saint-Astier et Mussidan." },
        { name: "La Dronne, autour de Ribérac", text: "Des sentiers, puis une baignade pour le chien." },
      ],
      rules: [
        "Les jardins de Marqueyssac et le château de Castelnaud accueillent les chiens.",
        "Aux jardins d'Eyrignac et à la Roque Saint-Christophe, le chien reste en laisse.",
      ],
      guides: [{ city: "Saint-Astier", slug: "saint-astier" }, { city: "Montcaret", slug: "montcaret" }],
    },
    see: [
      { name: "La vallée de la Vézère", text: "Lascaux IV à Montignac, puis les sites préhistoriques jusqu'aux Eyzies." },
      { name: "Sarlat", text: "La ville médiévale, ses ruelles et ses marchés." },
      { name: "Beynac et La Roque-Gageac", text: "Deux des Plus Beaux Villages de France, entre falaise et rivière." },
      { name: "Brantôme", text: "Une abbaye adossée à la falaise, au bord de la Dronne." },
      { name: "Domme", text: "Une bastide perchée au-dessus de la vallée de la Dordogne." },
      { name: "Périgueux et Bergerac", text: "Deux villes à taille humaine pour un jour de pluie ou de marché." },
    ],
    taste: [
      { name: "La noix du Périgord", text: "AOP, en cerneaux, en gâteau ou en huile." },
      { name: "La fraise du Périgord", text: "IGP, vendue pendant six mois de l'année." },
      { name: "La truffe noire", text: "Marchés contrôlés de décembre à février." },
      { name: "Le foie gras", text: "IGP Périgord. Les marchés au gras vont de novembre à mars." },
      { name: "Cèpes et châtaignes", text: "Les deux récoltes de l'automne en forêt." },
      { name: "Bergerac et Monbazillac", text: "Les vins du sud du département, le second est un blanc doux." },
    ],
    seasons: [
      { name: "En hiver", text: "Les marchés aux truffes et au gras donnent un but aux sorties. Indiquez comment marche le chauffage, et où est le bois si vous avez un poêle." },
      { name: "Au printemps et en été", text: "Potager, piscine, arrosage : dites ce que vous attendez, et à quelle fréquence. Le chien sort tôt le matin et profite de la rivière." },
      { name: "En automne", text: "Noix, châtaignes et cèpes. Une bonne saison pour un gardien qui aime marcher et cuisiner." },
    ],
    example:
      "Nous partons dix jours en mai. La maison est au calme, à un quart d'heure de Sarlat, avec un chien de huit ans et un potager à arroser le soir. Le samedi, allez au marché : les fraises arrivent. Nous vous laissons nos deux boucles de balade préférées.",
    sources: [
      { label: "Dordogne Périgord Tourisme", url: "https://www.dordogne-perigord-tourisme.fr/sinspirer/une-destination-aux-multiples-facettes/" },
      { label: "ses 13 lieux où aller avec un chien", url: "https://www.dordogne-perigord-tourisme.fr/preparer-son-sejour/top-13-lieux-dog-friendly-perigord-ou-partir-avec-votre-compagnon-a-quatre-pattes-en-dordogne/" },
      INAO,
      INSEE("24"),
    ],
  },
  savoie: {
    portrait:
      "Chambéry et le lac du Bourget à l'ouest, les Bauges et la Chartreuse tout près, puis les grandes vallées : Tarentaise, Maurienne, Beaufortain. En Savoie, 37 % des logements sont des résidences secondaires, et ceux qui vivent en station à l'année partent, eux aussi, aux vacances scolaires. L'Insee compte 98 boucles de randonnée.",
    dogs: {
      walks: [
        { name: "Voie verte du lac du Bourget", text: "Huit kilomètres au bord de l'eau entre Aix-les-Bains et Le Bourget-du-Lac. Laisse conseillée, les vélos y passent." },
        { name: "Hippodrome d'Aix-les-Bains", text: "Un tour d'un peu plus de deux kilomètres sur l'herbe, chien en laisse." },
        { name: "Alpage de Plan Lombardie", text: "Douze kilomètres faciles au départ de La Flachère, à Saint-Jean-de-Belleville." },
        { name: "Autour de la Vanoise", text: "Plus de 130 balades ouvertes aux chiens hors du cœur du parc, à choisir sur rando.vanoise.com." },
      ],
      rules: [
        "Le cœur du parc national de la Vanoise est interdit aux chiens, même en laisse. Vérifiez le tracé avant de partir.",
        "Au lac du Bourget, les plages surveillées sont interdites aux chiens.",
        "En alpage, un patou garde peut-être le troupeau : contournez, chien en laisse et sans le porter.",
      ],
      guides: [{ city: "Chambéry", slug: "chambery" }, { city: "Aix-les-Bains", slug: "aix-les-bains" }],
    },
    see: [
      { name: "Le lac du Bourget", text: "Dix-huit kilomètres de long. Aix-les-Bains sur une rive, l'abbaye de Hautecombe sur l'autre." },
      { name: "La Vanoise", text: "Le premier parc national français, créé en 1963." },
      { name: "Chambéry", text: "Le château des ducs de Savoie, les allées couvertes et la fontaine des Éléphants." },
      { name: "Les forts de l'Esseillon", text: "Des forts du 19e siècle au-dessus de la Maurienne, avec trois parcours à pied." },
      { name: "Bonneval-sur-Arc", text: "Un village de pierre en Haute-Maurienne, au pied du col de l'Iseran." },
      { name: "Conflans", text: "La cité médiévale au-dessus d'Albertville." },
    ],
    taste: [
      { name: "Le beaufort", text: "AOP. La coopérative laitière du Beaufortain se visite." },
      { name: "La tome des Bauges", text: "AOP, croûte grise et pâte fondante." },
      { name: "Les crozets", text: "De petites pâtes carrées nées en Tarentaise, souvent gratinées au fromage." },
      { name: "Les diots", text: "Des saucisses mijotées aux oignons et au vin blanc." },
      { name: "Apremont et Chignin", text: "Deux vins de Savoie, au sud de Chambéry." },
      { name: "Le gâteau de Savoie", text: "Un biscuit très léger, pour finir." },
    ],
    seasons: [
      { name: "En hiver", text: "Neige à dégager, chauffage à surveiller, pneus adaptés : écrivez-le dans l'annonce, le gardien viendra équipé." },
      { name: "Au printemps et en été", text: "Le lac d'un côté, les alpages de l'autre. Prévoyez les consignes du jardin et les heures de sortie du chien." },
      { name: "En automne", text: "La saison calme, idéale pour les longues absences. Dites si la route est vite enneigée." },
    ],
    example:
      "Nous partons une semaine pendant les vacances de février. L'appartement est à Bourg-Saint-Maurice, avec un chat à nourrir et à câliner. La gare est à dix minutes à pied, le chauffage est automatique, et nous laissons un beaufort au frais pour votre arrivée.",
    sources: [
      SMB,
      FROMAGES,
      { label: "France.fr, spécialités des Alpes", url: "https://www.france.fr/fr/article/5-specialites-de-montagne-a-gouter-absolument-dans-les-alpes/" },
      { label: "FFRandonnée, chiens et Vanoise", url: "https://www.ffrandonnee.fr/s-informer/actualites/randonner-avec-son-chien-dans-le-parc-de-la-vanoise" },
      { label: "emmenetonchien.com, lac du Bourget", url: "https://emmenetonchien.com/fiches/balade-rando-avec-un-chien/lac-du-bourget/" },
      { label: "Sallanches Mont-Blanc, conseils face aux patous", url: "https://sallanchesmontblanc.com/sites/default/files/Brochure%20Chiens_web.pdf" },
      INAO,
      INSEE("73"),
    ],
  },
};
