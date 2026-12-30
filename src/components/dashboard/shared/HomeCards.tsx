/** Lot REC1 : la place unique des cartes d'information, sous l'action principale de l'accueil membre. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { homeCardClosed, markHomeCardClosed, markHomeCardShown, nextTurn, type HomeCard, type HomeCardState, type HomeCardWish } from "@/lib/homeCardTurn";

/** Au-delà, une lecture trop lente laisse passer la suivante. */
export const TURN_WAIT = 2_500;

const Turn = createContext<{ turn: HomeCard | null; ask: (card: HomeCard, wish: HomeCardWish) => void } | null>(null);

/** Vrai quand la carte a la parole. Hors de la place unique, une carte s'affiche dès qu'elle a quelque chose à dire. */
export function useCardTurn(card: HomeCard, wish: HomeCardWish): boolean {
  const ctx = useContext(Turn);
  const ask = ctx?.ask;
  useEffect(() => { ask?.(card, wish); }, [ask, card, wish]);
  return wish === true && (!ctx || ctx.turn === card);
}
export const useInHomeCards = (): boolean => useContext(Turn) !== null;

export function HomeCards({ children }: { children: ReactNode }) {
  const [wishes, setWishes] = useState<Partial<Record<HomeCard, HomeCardWish>>>({});
  const [waited, setWaited] = useState(false);
  const [state, setState] = useState<HomeCardState>(() => ({ turn: null, closed: homeCardClosed() }));
  const ask = useCallback((card: HomeCard, wish: HomeCardWish) => setWishes((w) => (w[card] === wish ? w : { ...w, [card]: wish })), []);
  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), TURN_WAIT);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => { setState((s) => nextTurn(s, wishes, waited)); }, [wishes, waited]);
  useEffect(() => {
    if (state.turn) markHomeCardShown();
    if (state.closed) markHomeCardClosed();
  }, [state]);
  const value = useMemo(() => ({ turn: state.turn, ask }), [state.turn, ask]);
  return (
    <Turn.Provider value={value}>
      <div data-testid="home-cards" className="mt-8 max-w-[720px] empty:hidden [&>*]:!mx-0 [&>*]:!mt-0 [&>*]:!max-w-none [&_.flex-wrap>*]:min-h-[44px]">{children}</div>
    </Turn.Provider>
  );
}
