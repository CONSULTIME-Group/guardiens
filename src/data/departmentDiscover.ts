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
  savoie: {
    known: "La Savoie va des rives du lac du Bourget aux sommets de la Vanoise.",
    see: [
      { name: "Le lac du Bourget", text: "Aix-les-Bains sur une rive, l'abbaye de Hautecombe sur l'autre." },
      { name: "La Vanoise", text: "Le premier parc national français, créé en 1963." },
      { name: "Chambéry", text: "Le château des ducs de Savoie, les allées couvertes et les façades colorées du centre." },
    ],
    taste: "Beaufort (AOP), tome des Bauges (AOP), tomme de Savoie (IGP), et les vins de Savoie, dont l'Apremont et le Chignin.",
    sources: [
      { label: "Savoie Mont Blanc", url: "https://www.savoie-mont-blanc.com/visite-culture/sites-incontournables/" },
      { label: "INAO, produits par commune", url: "https://www.data.gouv.fr/organizations/institut-national-de-lorigine-et-de-la-qualite/datasets" },
    ],
  },
  "haute-savoie": {
    known: "La Haute-Savoie réunit le lac d'Annecy, la rive française du Léman et le mont Blanc.",
    see: [
      { name: "Annecy et son lac", text: "Les canaux de la vieille ville, puis la voie verte le long de la rive ouest." },
      { name: "Chamonix", text: "Le train du Montenvers monte jusqu'à la mer de Glace." },
      { name: "Yvoire", text: "Une cité médiévale au bord du Léman, parmi les Plus Beaux Villages de France." },
    ],
    taste: "Reblochon, abondance et chevrotin (trois fromages AOP), tomme de Savoie (IGP), et la roussette de Savoie de Frangy.",
    sources: [
      { label: "Savoie Mont Blanc", url: "https://www.savoie-mont-blanc.com/visite-culture/sites-incontournables/" },
      { label: "INAO, produits par commune", url: "https://www.data.gouv.fr/organizations/institut-national-de-lorigine-et-de-la-qualite/datasets" },
    ],
  },
};
