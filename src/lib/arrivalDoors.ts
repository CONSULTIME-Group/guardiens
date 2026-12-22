/**
 * Lot ARR1 (22/12/2026, maquettes https://claude.ai/artifact/W6EjMMZkPtPjFUkzQTLDhN,
 * « ok parfait, go » de Jérémie) : trois portes au premier pas, la garde, le
 * coup de main et la sortie. Règles pures, sans lecture réseau.
 */
import type { OutingCategory } from "@/lib/outings";
import type { MissionSitMode } from "@/lib/missionSitMode";

export type ArrivalDoor = "garde" | "aide" | "sortie";
/** Envies cochées à l'inscription, en plus de la garde. */
export type ArrivalWish = "aide" | "sortie";

export const ARRIVAL_WISHES_KEY = "guardiens_arrival_wishes";

/** Liste fermée : toute autre valeur est ignorée. */
export function parseWishes(raw: unknown): ArrivalWish[] {
  const parts = typeof raw === "string" ? raw.split(",") : [];
  return (["aide", "sortie"] as const).filter((w) => parts.includes(w));
}
export const serializeWishes = (wishes: ArrivalWish[]) => parseWishes(wishes.join(",")).join(",");

export function storeWishes(wishes: ArrivalWish[]): void {
  try {
    if (wishes.length) localStorage.setItem(ARRIVAL_WISHES_KEY, serializeWishes(wishes));
    else localStorage.removeItem(ARRIVAL_WISHES_KEY);
  } catch { /* stockage indisponible */ }
}

/**
 * Envies du membre : l'appareil d'abord, sinon le compte (métadonnée
 * arrival_wishes écrite à l'inscription, quand l'email est confirmé ailleurs).
 */
export async function loadWishes(readMetadata: () => Promise<unknown>): Promise<ArrivalWish[]> {
  try {
    const local = parseWishes(localStorage.getItem(ARRIVAL_WISHES_KEY));
    if (local.length) return local;
  } catch { /* stockage indisponible */ }
  try { return parseWishes(await readMetadata()); } catch { return []; }
}

/**
 * Porte ouverte à l'arrivée sur l'écran. Un propriétaire a déjà dit qu'il
 * cherche un gardien : la garde s'ouvre d'elle-même (priorité aux annonces).
 * Sinon, la seule envie cochée s'ouvre ; deux envies ou aucune : au choix.
 */
export function initialDoor(flow: "owner" | "entraide", wishes: ArrivalWish[]): ArrivalDoor | null {
  if (flow === "owner") return "garde";
  return wishes.length === 1 ? wishes[0] : null;
}

export interface HelpIdea { key: string; label: string; title: string; description: string; mode?: MissionSitMode }

/** Demandes déjà écrites : titre et description passent les minimums du formulaire. */
export const HELP_IDEAS: readonly HelpIdea[] = [
  { key: "chat", label: "Une visite au chat", title: "Passer nourrir mon chat", description: "Une visite pour nourrir mon chat, changer l'eau et lui tenir compagnie un moment.", mode: "visits" },
  { key: "chien", label: "Une promenade du chien", title: "Promener mon chien", description: "Une promenade près de chez moi, à un moment qui vous arrange.", mode: "visits" },
  { key: "courses", label: "Des courses", title: "Faire quelques courses", description: "Quelques courses à prendre et à déposer chez moi, la liste est prête." },
  { key: "trajet", label: "Un trajet", title: "Partager un trajet", description: "Un trajet près de chez moi, à caler ensemble selon vos horaires." },
  { key: "jardin", label: "Les plantes, le potager", title: "Arroser mes plantes", description: "Un passage pour arroser les plantes et jeter un œil au potager." },
  { key: "autre", label: "Autre chose", title: "", description: "" },
];

export const OUTING_IDEAS: ReadonlyArray<{ key: string; label: string; category: OutingCategory }> = [
  { key: "jeux", label: "Cartes, jeux de société", category: "jeux" },
  { key: "balade", label: "Une balade", category: "balades" },
  { key: "chiens", label: "Avec les chiens", category: "chiens" },
  { key: "jardin", label: "Jardin, potager", category: "jardin" },
  { key: "repas", label: "Un repas partagé", category: "repas" },
  { key: "autre", label: "Autre idée", category: "autre" },
];

const STARTED_PARAM = "commencee";

/** Formulaire de coup de main, ouvert sur la demande déjà écrite (vide pour « Autre chose »). */
export function helpIdeaUrl(key: string): string {
  const idea = HELP_IDEAS.find((i) => i.key === key);
  if (!idea?.title) return "/petites-missions/creer";
  const q = new URLSearchParams({ titre: idea.title, description: idea.description, [STARTED_PARAM]: "1" });
  if (idea.mode) q.set("deroulement", idea.mode);
  return `/petites-missions/creer?${q.toString()}`;
}

export function outingIdeaUrl(key: string): string {
  const idea = OUTING_IDEAS.find((i) => i.key === key);
  return idea && idea.key !== "autre" ? `/sorties/proposer?categorie=${idea.category}` : "/sorties/proposer";
}

/** Vrai si le formulaire s'ouvre sur une demande déjà écrite et valable. */
export function isStartedRequest(params: URLSearchParams, title: string, description: string, min: { title: number; description: number }): boolean {
  return params.get(STARTED_PARAM) === "1" && title.trim().length >= min.title && description.trim().length >= min.description;
}
