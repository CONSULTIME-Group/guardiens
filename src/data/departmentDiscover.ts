/**
 * Lot DEP8 (pilote) : ce qui donne envie de venir garder dans un département.
 * Rédigé fiche par fiche, chaque lieu et chaque produit lu sur la source citée.
 */
export interface DepartmentDiscover {
  known: string;
  see: { name: string; text: string }[];
  taste: string;
  sources: { label: string; url: string }[];
}

export const DEPARTMENT_DISCOVER: Record<string, DepartmentDiscover> = {
  dordogne: {
    known: "La Dordogne se visite pour ses grottes, ses châteaux au bord de l'eau et ses marchés.",
    see: [
      { name: "La vallée de la Vézère", text: "Lascaux IV à Montignac, puis les villages jusqu'aux Eyzies." },
      { name: "Sarlat", text: "La ville médiévale et ses marchés." },
      { name: "Beynac et La Roque-Gageac", text: "Deux des Plus Beaux Villages de France, entre falaise et rivière." },
    ],
    taste: "Noix du Périgord (AOP), fraise du Périgord (IGP), truffe noire, cèpes, et les vins de Bergerac et de Monbazillac.",
    sources: [
      { label: "Dordogne Périgord Tourisme", url: "https://www.dordogne-perigord-tourisme.fr/sinspirer/une-destination-aux-multiples-facettes/" },
      { label: "INAO, produits par commune", url: "https://www.data.gouv.fr/organizations/institut-national-de-lorigine-et-de-la-qualite/datasets" },
    ],
  },
};
