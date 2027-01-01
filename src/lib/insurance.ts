/** Lot ASSUR2 : textes communs sur l'assurance pendant une garde (accueil propriétaire, bas d'annonce). */
export const INSURANCE_GUIDE_PATH = "/actualites/house-sitting-cadre-juridique-france#assurance";

export const INSURANCE_POINTS: ReadonlyArray<{ title: string; text: string }> = [
  { title: "De votre côté", text: "Votre contrat continue en principe de protéger votre maison pendant votre absence, par exemple en cas d'incendie ou de fuite d'eau. Un message à votre assureur, avec les dates, suffit." },
  { title: "Du côté de votre gardien", text: "Le sien prévoit souvent les séjours courts chez quelqu'un, et les dégâts causés par un animal gardé gratuitement." },
  { title: "À voir ensemble avant le départ", text: "Un vase cassé ou un animal qui se blesse sont plus rarement prévus. Convenez ensemble de qui règle quoi." },
];

/** Question du propriétaire, version courte du message type (public/telechargements/message-assureur-guardiens.docx). */
export const INSURER_QUESTION = `Bonjour,

Une personne de confiance va séjourner gratuitement chez moi du [date] au [date], pendant mon absence, pour veiller sur la maison et sur mes animaux.

Pouvez-vous me confirmer par écrit :
1. que mon contrat couvre mon logement pendant cette période, et si les dates sont à déclarer ;
2. ce qui est prévu si cette personne abîme un objet, ou si mon animal cause un dommage ou se blesse ;
3. si mes conditions de vol et ma franchise restent les mêmes ;
4. s'il existe une option pour compléter ces garanties, et à quel prix.

Merci d'avance,
[Prénom, nom, numéro de contrat]`;
