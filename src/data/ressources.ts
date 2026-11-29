/**
 * Lot RES6 (29/11/2026) : bibliothèque des ressources à télécharger.
 *
 * Source unique de la page /ressources (cartes, filtres, JSON-LD
 * DigitalDocument). Chaque fichier vit dans public/telechargements/ (lot RES1)
 * et chaque ressource renvoie à l'article qui l'explique.
 * Règle : un fichier ajouté à public/telechargements/ et lié depuis un article
 * publié rejoint cette liste (verrou src/__tests__/res6/).
 */

export type RessourceUnivers = "garde-proprietaires" | "garde-gardiens" | "entraide" | "chantiers" | "jeux";

export interface Ressource {
  /** Nom du fichier dans public/telechargements/. */
  file: string;
  title: string;
  description: string;
  format: "PDF" | "Word";
  pages: number;
  univers: RessourceUnivers;
  /** Slug de l'article d'accueil (/actualites/<slug>). */
  articleSlug: string;
  articleTitle: string;
}

export const RESSOURCE_UNIVERS: { key: RessourceUnivers; label: string; intro: string }[] = [
  {
    key: "garde-proprietaires",
    label: "Préparer une garde",
    intro: "Pour le propriétaire qui part : tout ce que le gardien doit savoir sur la maison et les animaux.",
  },
  {
    key: "garde-gardiens",
    label: "Pendant la garde",
    intro: "Pour le gardien : noter les consignes, donner des nouvelles, rendre la maison en ordre.",
  },
  {
    key: "entraide",
    label: "Entraide",
    intro: "Pour proposer ou demander un coup de main près de chez soi.",
  },
  {
    key: "chantiers",
    label: "Chantiers participatifs",
    intro: "Pour organiser un chantier à plusieurs, avec un cadre clair pour chacun.",
  },
  {
    key: "jeux",
    label: "Soirées jeux",
    intro: "Des feuilles de score avec les règles au dos, pour jouer sans chercher sur un téléphone.",
  },
];

export const RESSOURCES: Ressource[] = [
  {
    file: "livret-maison-guardiens.docx",
    title: "Livret « Ma maison, mode d'emploi »",
    description: "Contacts, accès, équipements, habitudes de la maison et conduite à tenir en cas d'imprévu.",
    format: "Word",
    pages: 3,
    univers: "garde-proprietaires",
    articleSlug: "preparer-maison-avant-garde",
    articleTitle: "Préparer sa maison avant une garde",
  },
  {
    file: "checklist-depart-guardiens.pdf",
    title: "Checklist de départ",
    description: "De l'annonce au retour, les étapes pour partir l'esprit tranquille.",
    format: "PDF",
    pages: 1,
    univers: "garde-proprietaires",
    articleSlug: "preparer-maison-avant-garde",
    articleTitle: "Préparer sa maison avant une garde",
  },
  {
    file: "fiche-animal-guardiens.docx",
    title: "Fiche santé et habitudes de l'animal",
    description: "Une fiche par animal : repas, sorties, traitements, vétérinaire et frais avancés remboursés sur facture.",
    format: "Word",
    pages: 2,
    univers: "garde-proprietaires",
    articleSlug: "checklist-partir-vacances-animaux",
    articleTitle: "Partir en vacances avec des animaux à garder",
  },
  {
    file: "accord-de-garde-guardiens.docx",
    title: "Accord de garde",
    description: "Le texte de l'accord proposé sur Guardiens, avec des cases à remplir et la place pour deux signatures.",
    format: "Word",
    pages: 3,
    univers: "garde-proprietaires",
    articleSlug: "commodat-garde-guardiens",
    articleTitle: "L'accord de garde sur Guardiens",
  },
  {
    file: "carnet-gardien-guardiens.docx",
    title: "Carnet du gardien",
    description: "Les consignes à l'arrivée, les nouvelles de chaque jour, les imprévus et le départ.",
    format: "Word",
    pages: 2,
    univers: "garde-gardiens",
    articleSlug: "comment-devenir-home-sitter-france-guide-debutant",
    articleTitle: "Devenir home sitter en France",
  },
  {
    file: "affichette-entraide-guardiens.pdf",
    title: "Affichette « Un coup de main ? »",
    description: "À poser dans un hall, chez un commerçant ou à la mairie : le QR code mène aux coups de main près de chez soi.",
    format: "PDF",
    pages: 1,
    univers: "entraide",
    articleSlug: "idees-coups-de-main-entraide-pres-de-chez-soi",
    articleTitle: "Idées de coups de main près de chez soi",
  },
  {
    file: "charte-chantier-guardiens.docx",
    title: "Charte de chantier participatif",
    description: "Le projet, les engagements du porteur, qui couvre quoi en cas d'accident, les tâches et les signatures.",
    format: "Word",
    pages: 2,
    univers: "chantiers",
    articleSlug: "chantier-participatif-projet-collectif-cadre-legal",
    articleTitle: "Chantier participatif : le cadre",
  },
  {
    file: "feuille-score-uno-guardiens.pdf",
    title: "Feuille de score du Uno",
    description: "6 joueurs, 18 manches, partie en 500 points, avec les règles au dos.",
    format: "PDF",
    pages: 2,
    univers: "jeux",
    articleSlug: "regles-uno-feuille-de-score",
    articleTitle: "Règles du Uno",
  },
  {
    file: "feuille-marque-belote-guardiens.pdf",
    title: "Feuille de marque de la belote",
    description: "Deux équipes, 22 donnes, points et cumul, avec les règles au dos.",
    format: "PDF",
    pages: 2,
    univers: "jeux",
    articleSlug: "regles-belote-feuille-de-score",
    articleTitle: "Règles de la belote",
  },
  {
    file: "feuille-score-rami-guardiens.pdf",
    title: "Feuille de score du rami",
    description: "5 joueurs, 18 manches, rami 51, avec les règles au dos.",
    format: "PDF",
    pages: 2,
    univers: "jeux",
    articleSlug: "regles-rami-feuille-de-score",
    articleTitle: "Règles du rami",
  },
  {
    file: "grille-yams-guardiens.pdf",
    title: "Grille de yams",
    description: "6 joueurs sur une grille, avec les règles et le barème au dos.",
    format: "PDF",
    pages: 2,
    univers: "jeux",
    articleSlug: "grille-yams-a-imprimer-regles",
    articleTitle: "Grille de yams et règles du jeu",
  },
];

const MIME: Record<Ressource["format"], string> = {
  PDF: "application/pdf",
  Word: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export function ressourceHref(r: Ressource): string {
  return `/telechargements/${r.file}`;
}

export function ressourcesJsonLd(siteUrl: string): object[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Modèles et documents gratuits à télécharger",
      url: `${siteUrl}/ressources`,
      inLanguage: "fr-FR",
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: RESSOURCES.length,
        itemListElement: RESSOURCES.map((r, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "DigitalDocument",
            name: r.title,
            description: r.description,
            url: `${siteUrl}${ressourceHref(r)}`,
            encodingFormat: MIME[r.format],
            numberOfPages: r.pages,
            inLanguage: "fr-FR",
            isAccessibleForFree: true,
            license: `${siteUrl}/cgu`,
            publisher: { "@type": "Organization", name: "Guardiens", url: siteUrl },
            subjectOf: { "@type": "Article", name: r.articleTitle, url: `${siteUrl}/actualites/${r.articleSlug}` },
          },
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Ressources", item: `${siteUrl}/ressources` },
      ],
    },
  ];
}
