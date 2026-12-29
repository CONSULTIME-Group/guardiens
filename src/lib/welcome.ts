/**
 * Lot ACC1 (29/12/2026) : règles du nouvel accueil, une fois le compte créé.
 * Un seul parcours pour tous : on dit ce que l'on construit, on demande ce que la personne aime,
 * on lui propose quelque chose. Aucune lecture réseau ici, tout est testable.
 */
import { safeNext } from "@/lib/arrival";

export { WELCOME_FLAG } from "@/lib/welcomeFlag";

export type WelcomeWish = "garder" | "confier" | "sortir" | "service" | "aventure";
export const WELCOME_WISHES: readonly WelcomeWish[] = ["garder", "confier", "sortir", "service", "aventure"];
export const cleanWishes = (raw: unknown): WelcomeWish[] => WELCOME_WISHES.filter((w) => Array.isArray(raw) && raw.includes(w));

export type WelcomeStep = "esprit" | "construit" | "tente" | "gouts" | "moi" | "affiner" | "commencer" | "suite";
export const WELCOME_STEPS: readonly WelcomeStep[] = ["esprit", "construit", "tente", "gouts", "moi", "affiner", "commencer", "suite"];
/** Les quatre écrans qui posent une question, numérotés. */
const NUMBERED: readonly WelcomeStep[] = ["tente", "gouts", "moi", "affiner"];
export const stepNumber = (s: WelcomeStep): string | null => {
  const i = NUMBERED.indexOf(s);
  return i < 0 ? null : `${i + 1} sur ${NUMBERED.length}`;
};

export const isWelcomeStep = (v: unknown): v is WelcomeStep => typeof v === "string" && (WELCOME_STEPS as readonly string[]).includes(v);

export const ANSWERS_PATH = "/arrivee/ce-que-vous-dites";
/** Un seul écran à revoir, puis retour aux réponses. */
export const editPath = (s: WelcomeStep): string => `/arrivee/accueil/${s}?retour=1`;

export const stepPath = (s: WelcomeStep, next?: string | null): string =>
  `/arrivee/accueil/${s}${next ? `?next=${encodeURIComponent(safeNext(next))}` : ""}`;

/** L'écran suivant ; sans goût à affiner, on passe directement à la proposition. */
export function stepAfter(s: WelcomeStep, hasDetails = true): WelcomeStep {
  const i = WELCOME_STEPS.indexOf(s);
  const n = WELCOME_STEPS[Math.min(i + 1, WELCOME_STEPS.length - 1)];
  return n === "affiner" && !hasDetails ? "commencer" : n;
}
export const stepBefore = (s: WelcomeStep, hasDetails = true): WelcomeStep | null => {
  const i = WELCOME_STEPS.indexOf(s);
  if (i <= 0) return null;
  const p = WELCOME_STEPS[i - 1];
  return p === "affiner" && !hasDetails ? "moi" : p;
};

export type MemberRole = "owner" | "sitter" | "both";
/**
 * Rôle déduit des envies. Un rôle déjà porté ne se retire jamais (une annonce ou une candidature
 * peut en dépendre) : on ajoute. Sans garde ni maison à confier, le compte reste ouvert aux deux.
 */
export function roleForWishes(wishes: readonly WelcomeWish[]): MemberRole {
  const g = wishes.includes("garder");
  const c = wishes.includes("confier");
  return g && !c ? "sitter" : c && !g ? "owner" : "both";
}
/** Intention du compte : elle évite de demander un logement ou des animaux à qui vient pour les sorties. */
export const intentForWishes = (w: readonly WelcomeWish[]): "owner" | "sitter" | "entraide" =>
  w.includes("confier") ? "owner" : w.includes("garder") ? "sitter" : "entraide";

/** Le rôle ne change que sur un compte neuf, sans annonce ni candidature. */
export const canSetRole = (o: { sits: number; applications: number }): boolean => o.sits === 0 && o.applications === 0;

export const TRAVEL_MODES = [
  { value: "voiture", label: "en voiture" },
  { value: "transports", label: "en transports" },
  { value: "velo", label: "à vélo" },
  { value: "pied", label: "à pied" },
] as const;
export type TravelMode = (typeof TRAVEL_MODES)[number]["value"];
export const cleanTravelMode = (v: unknown): TravelMode | null => TRAVEL_MODES.find((m) => m.value === v)?.value ?? null;

export const OUTING_DISTANCES = [10, 20, 30, 50, 100] as const;
export const cleanDistance = (v: unknown): number | null => ((OUTING_DISTANCES as readonly number[]).includes(Number(v)) ? Number(v) : null);

export interface WelcomeSit { id: string; title: string; city: string; startDate: string | null; endDate: string | null }
export type FirstOffer =
  | { kind: "garde"; sit: WelcomeSit }
  | { kind: "confier" }
  | { kind: "sortie"; taste: string }
  | { kind: "service" }
  | { kind: "aventure" };

/**
 * La première proposition : la première envie cochée qui a quelque chose de vrai à montrer.
 * Rien de coché : la sortie tirée du premier goût, sinon la première garde ouverte.
 */
export function firstOffer(o: { wishes: readonly WelcomeWish[]; taste: string | null; sit: WelcomeSit | null }): FirstOffer {
  const offers: Record<WelcomeWish, FirstOffer | null> = {
    garder: o.sit ? { kind: "garde", sit: o.sit } : null,
    confier: { kind: "confier" },
    sortir: o.taste ? { kind: "sortie", taste: o.taste } : null,
    service: { kind: "service" },
    aventure: { kind: "aventure" },
  };
  for (const w of WELCOME_WISHES) if (o.wishes.includes(w) && offers[w]) return offers[w]!;
  return offers.sortir ?? offers.garder ?? { kind: "service" };
}

/** En dessous de dix personnes, le nombre n'est jamais donné (décision du 29/12/2026, 19 h). */
export const NEIGHBOUR_MIN = 10;
export const shownNeighbours = (n: number | null | undefined): number | null => (typeof n === "number" && n >= NEIGHBOUR_MIN ? n : null);
