/**
 * Lot REC1 (30/12/2026, « ok go » de Jérémie) : une seule carte d'information à la fois sur l'accueil membre.
 * Chaque carte dit si elle a quelque chose à montrer ; la plus importante prend la place, les autres
 * attendent une prochaine visite. Logique pure, sans écran.
 */
export type HomeCard = "email" | "conditions" | "visibilite" | "notifications" | "application";
/** Vrai : quelque chose à dire. Faux : rien. Nul : lecture en cours. */
export type HomeCardWish = boolean | null;

const ORDER: readonly HomeCard[] = ["email", "conditions", "visibilite", "notifications", "application"];
/** L'adresse email se vérifie plus tard que les autres : on ne l'attend pas, elle passe devant quand elle arrive. */
const LATE: ReadonlySet<HomeCard> = new Set(["email"]);

export interface HomeCardState { turn: HomeCard | null; closed: boolean }

export function nextTurn(state: HomeCardState, wishes: Partial<Record<HomeCard, HomeCardWish>>, waited: boolean): HomeCardState {
  if (wishes.email && state.turn !== "email") return { turn: "email", closed: true };
  if (state.turn) return wishes[state.turn] === false ? { turn: null, closed: true } : state;
  if (state.closed) return state;
  for (const card of ORDER) {
    if (wishes[card]) return { turn: card, closed: false };
    if (!LATE.has(card) && wishes[card] !== false && !waited) return state;
  }
  return state;
}

const CLOSED_KEY = "guardiens_accueil_carte_fermee";
const SHOWN_KEY = "guardiens_accueil_carte_vue";
const has = (key: string) => { try { return sessionStorage.getItem(key) === "1"; } catch { return false; } };
const put = (key: string) => { try { sessionStorage.setItem(key, "1"); } catch { /* stockage indisponible */ } };
export const homeCardClosed = () => has(CLOSED_KEY);
export const markHomeCardClosed = () => put(CLOSED_KEY);
/** Une carte a déjà pris la parole pendant cette visite : l'invitation à installer attend la prochaine. */
export const homeCardShown = () => has(SHOWN_KEY);
export const markHomeCardShown = () => put(SHOWN_KEY);
