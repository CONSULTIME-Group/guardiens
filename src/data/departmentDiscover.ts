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
};
