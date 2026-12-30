/**
 * Questions fréquentes de la page publique des associations.
 * Textes figés, repris tels quels par l'accordéon et par le JSON-LD FAQPage :
 * une seule source de vérité pour l'affichage et pour les moteurs de réponse.
 */

export interface AssociationFaqItem {
  question: string;
  /** Réponse en texte simple, utilisée par le JSON-LD. */
  answer: string;
  /** Fragment cliquable dans la réponse et sa destination interne. */
  link?: { text: string; to: string };
}

export const ASSOCIATIONS_FAQ: AssociationFaqItem[] = [
  {
    question: "Comment devenir bénévole près de chez moi ?",
    answer:
      "Choisissez votre département, puis une association selon le temps que vous avez. Sa fiche dit ce que vous pouvez y faire et mène à sa page d'inscription.",
  },
  {
    question: "Peut-on aider une seule fois ?",
    answer:
      "Oui. Les associations rangées sous « De temps en temps » accueillent un coup de main ponctuel : un ramassage de déchets, une collecte, un trajet, un atelier. L'inscription se fait directement auprès d'elles.",
  },
  {
    question: "Quelles associations trouve-t-on sur Guardiens ?",
    answer:
      "Des associations pour les animaux, la nature et la montagne, des chantiers participatifs, des jardins partagés, du réemploi, de la solidarité et de la randonnée. Guardiens les choisit une par une et date la vérification de chaque fiche.",
  },
  {
    question: "Comment devenir famille d'accueil pour un chat ou un chien ?",
    answer:
      "Une famille d'accueil héberge un animal chez elle jusqu'à son adoption. Chaque association fixe ses conditions et son secteur : sa fiche les indique et mène à sa page.",
  },
  {
    question: "Quelle différence entre un refuge et un sanctuaire ?",
    answer:
      "Un refuge accueille les animaux avant leur adoption. Un sanctuaire garde ses pensionnaires toute leur vie. Un réseau de familles d'accueil les héberge chez des bénévoles, et un centre de soins pour la faune sauvage les soigne avant de les relâcher.",
  },
  {
    question: "Comment faire un don à une association ?",
    answer:
      "Sur chaque fiche qui propose un don, le lien « Faire un don » ouvre la page de l'association elle-même. Le don se fait directement auprès d'elle.",
  },
  {
    question: "Je suis famille d'accueil, comment partir en vacances ?",
    answer:
      "Parlez-en d'abord à l'association qui vous a confié l'animal. Avec son accord, un gardien Guardiens peut veiller sur votre maison et vos animaux pendant votre absence.",
    link: { text: "un gardien Guardiens", to: "/annonces" },
  },
  {
    question: "Comment présenter mon association sur Guardiens ?",
    answer:
      "Écrivez-nous depuis le lien « Présenter mon association ». Nous échangeons avec vous, nous vérifions l'existence de l'association (numéro SIREN ou RNA), puis nous rédigeons sa fiche avec vous.",
    link: { text: "Écrivez-nous", to: "/contact?sujet=association" },
  },
];

/** JSON-LD FAQPage construit depuis une liste de questions/réponses. */
export const faqPageJsonLd = (items: Array<{ question: string; answer: string }>) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
});
