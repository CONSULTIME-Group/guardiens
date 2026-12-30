import { LEGAL_VERSIONS, parisToday } from "@/config/legalVersions";

/**
 * Donner de son temps à une association, référentiel partagé (lot ASSO-5b : toutes les causes, plus les animaux seuls).
 *
 * Une seule source de vérité pour les deux profils (gardien et propriétaire),
 * car une même personne peut porter les deux rôles : la déclaration vit dans
 * `public.volunteer_availability`, une ligne par personne.
 *
 * Invariant produit : ces champs restent hors du barème de complétion du
 * profil, côté client comme côté SQL. Voir le test
 * `src/__tests__/volunteer-availability-out-of-completion.test.ts`.
 */

export const VOLUNTEER_CHECKBOX_LABEL = "J'aimerais aider une association près de chez moi";

export const VOLUNTEER_WAITING_SENTENCE =
  "Vos réponses nous aident à savoir où se trouvent les personnes prêtes à donner un coup de main.";

/** Case email, à part et vide au départ. Son texte est couvert par l'article 3.14 de la politique. */
export const VOLUNTEER_NOTIFY_LABEL =
  "Prévenez-moi par email quand une association cherche de l'aide dans mes départements, ou partout en France";

export const VOLUNTEER_NOTIFY_HELP =
  "Un email par mois au plus, que vous arrêtez en un clic. Vos réponses restent chez Guardiens : c'est vous qui écrivez à l'association.";

/** Texte accepté, gardé avec la date de l'accord. À changer avec VOLUNTEER_NOTIFY_LABEL ou _HELP. */
export const VOLUNTEER_NOTIFY_TEXT_VERSION = "asso5b-2";

/** La case email s'ouvre à la date de la politique 14, qui la décrit (la 15, parue avant, en reprend le texte). */
export const volunteerNotifyOpen = (): boolean =>
  LEGAL_VERSIONS.some((v) => v.document === "privacy" && v.version === "14" && v.effectiveOn <= parisToday());

export const VOLUNTEER_ANIMALS = "Les animaux";

export const VOLUNTEER_CAUSES: readonly string[] = [
  VOLUNTEER_ANIMALS,
  "La nature",
  "Les personnes isolées ou en difficulté",
  "Les chantiers et le réemploi",
];

export const VOLUNTEER_SKILLS: readonly string[] = [
  "Conduire un animal",
  "Accueillir un animal chez moi",
  "Aider sur place",
  "Accueillir du public",
  "Bricoler",
  "Aider à distance",
];

/** Réponses d'avant le lot ASSO-5b : la base les garde, l'écran les dit avec les mots d'aujourd'hui. */
const FORMER_SKILLS: Record<string, string> = {
  "Transporter un animal": "Conduire un animal",
  "Donner un coup de main sur place, nourrissage et nettoyage": "Aider sur place",
  "Bricolage": "Bricoler",
  "Communication et réseaux": "Aider à distance",
  "Comptabilité": "Aider à distance",
  "Juridique": "Aider à distance",
  "Informatique": "Aider à distance",
};

export const currentSkills = (skills: readonly string[] | null | undefined): string[] => {
  const said = new Set((skills ?? []).map((s) => FORMER_SKILLS[s] ?? s));
  return VOLUNTEER_SKILLS.filter((s) => said.has(s));
};

/** Avant le lot ASSO-5b, la case ne parlait que des associations animalières. */
export const currentCauses = (row: { available: boolean; causes?: string[] | null }): string[] =>
  row.causes?.length ? row.causes : row.available && row.causes === null ? [VOLUNTEER_ANIMALS] : [];

export const VOLUNTEER_FREQUENCIES: readonly { value: string; label: string }[] = [
  { value: "ponctuel", label: "De temps en temps" },
  { value: "mensuel", label: "Une fois par mois" },
  { value: "hebdomadaire", label: "Chaque semaine" },
];

export interface VolunteerAvailabilityRow {
  available: boolean;
  causes: string[];
  skills: string[];
  departments: string[];
  frequency: string | null;
  notify_email: boolean;
}

export const EMPTY_VOLUNTEER_AVAILABILITY: VolunteerAvailabilityRow = {
  available: false,
  causes: [],
  skills: [],
  departments: [],
  frequency: null,
  notify_email: false,
};
