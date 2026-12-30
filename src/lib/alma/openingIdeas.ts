/** Lot ALM14 : ce qu'Alma sait faire, dit dès l'ouverture. Chaque demande commence la phrase, le membre la termine. */
import { formatFirstName } from "@/lib/formatFirstName";

export interface AlmaOpeningIdea { key: string; title: string; hint: string; begin: string }

const HELP: AlmaOpeningIdea = { key: "coup_de_main", title: "Demander un coup de main", hint: "Jardin, courses, trajet, bricolage", begin: "J'ai besoin d'un coup de main pour " };
const OUTING: AlmaOpeningIdea = { key: "sortie", title: "Organiser une sortie", hint: "Une balade, une partie de cartes", begin: "J'aimerais organiser " };
const THREAD: AlmaOpeningIdea = { key: "conversation", title: "Retrouver une conversation", hint: "Donnez-moi un prénom", begin: "Retrouvez ma conversation avec " };

export function almaOpeningIdeas(role: "owner" | "sitter"): AlmaOpeningIdea[] {
  return [
    role === "owner"
      ? { key: "garde", title: "Préparer mon annonce", hint: "Vos dates, et le formulaire se remplit", begin: "Je pars du " }
      : { key: "chercher", title: "Chercher une garde", hint: "Un lieu, des dates, un animal", begin: "Cherchez-moi une garde " },
    HELP, OUTING, THREAD,
  ];
}

export function almaGreeting(firstName?: string | null): string {
  const name = formatFirstName(firstName).trim();
  return `Bonjour${name ? ` ${name}` : ""}. Je cherche, je prépare, vous décidez.`;
}
