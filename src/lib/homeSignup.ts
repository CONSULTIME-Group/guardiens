/**
 * Lot ALM13c (26/12/2026) : relie un nouveau compte à l'accueil vu (avec ou sans
 * la bulle d'Alma) et au service choisi dans la bulle. Par email, l'événement
 * part à l'envoi du formulaire ; par Google, au retour, quand le compte vient
 * d'être créé. Un seul événement pour les deux : `signup_visit_linked`.
 * Le service choisi suit la règle de l'identifiant de visite : gardé dans l'onglet
 * après l'accord cookies, sinon en mémoire jusqu'au rechargement.
 */
import { trackEvent } from "@/lib/analytics";
import { getStoredConsent } from "@/lib/cookieConsent";
import { storedHomeVariant } from "@/lib/homeVariant";

const CHOICE_KEY = "g_bulle_choix";
const LINKED_KEY = "guardiens_signup_linked_";
const FRESH_MS = 30 * 60 * 1000;
let memoryChoice: string | null = null;

export function rememberBubbleChoice(choice: string): void {
  memoryChoice = choice;
  try { if (getStoredConsent() === "granted") sessionStorage.setItem(CHOICE_KEY, choice); } catch { /* la mémoire suffit */ }
}

export function bubbleChoice(): string | null {
  if (memoryChoice) return memoryChoice;
  try {
    const v = getStoredConsent() === "granted" ? sessionStorage.getItem(CHOICE_KEY) : null;
    return v && /^[a-z]{1,20}$/.test(v) ? v : null;
  } catch { return null; }
}

/** Remise à zéro pour les tests. */
export function __resetBubbleChoiceForTests(): void { memoryChoice = null; }

/** L'événement reste sans identifiant de membre en colonne : la session n'existe pas encore par email. */
export function linkSignupVisit(userId: string, method: "email" | "google", role?: string): void {
  void trackEvent("signup_visit_linked", {
    metadata: { signup_user_id: userId, method, ...(role ? { role } : {}), home_variant: storedHomeVariant(), bubble_choice: bubbleChoice() },
    anonymous: true,
  });
}

interface NewUser { id: string; created_at?: string; app_metadata?: { provider?: string } }

/** Compte créé par Google il y a moins de 30 minutes : relié une fois par appareil. */
export function linkGoogleSignup(user: NewUser, now = Date.now()): boolean {
  if (user.app_metadata?.provider !== "google" || !user.created_at) return false;
  const age = now - Date.parse(user.created_at);
  if (!(age < FRESH_MS)) return false;
  try {
    if (localStorage.getItem(LINKED_KEY + user.id)) return false;
    localStorage.setItem(LINKED_KEY + user.id, "1");
  } catch { return false; }
  linkSignupVisit(user.id, "google");
  return true;
}
