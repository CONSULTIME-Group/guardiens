/**
 * Lot ALM16 : la page d'Alma (/alma). On lui parle, on reprend une conversation, on l'efface.
 * Remplace « Alma grandit avec vous » et ses quatre stades ; « Notre carnet » reste, plus bas.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, History, SquarePen } from "lucide-react";
import { Link, useLocation } from "@/lib/router-compat";
import AlmaConversation from "./AlmaConversation";
import AlmaThreadList from "./AlmaThreadList";
import { AlmaCarnet } from "./AlmaCarnet";
import { useAlmaBond } from "@/hooks/useAlmaBond";
import { useAlmaHistory } from "@/hooks/useAlmaHistory";
import { getAlmaConversationState, resetAlmaConversation, resumeAlmaConversation, subscribeAlmaConversation } from "@/lib/alma/conversation-store";
import { ALMA_OPEN_DOCK_EVENT } from "@/lib/alma/dock-events";
import { almaGreeting, almaOpeningIdeas } from "@/lib/alma/openingIdeas";
import { threadDay, type AlmaThread } from "@/lib/alma/history";
import { trackEvent } from "@/lib/analytics";
import face from "@/assets/aquarelles/alma-tete-156.webp";

const LINK = "font-semibold text-primary underline underline-offset-4";

/** La conversation tient dans l'écran : sa hauteur part de l'endroit réel où la page commence. */
function useRoomLeft() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [top, setTop] = useState(0);
  useLayoutEffect(() => {
    const measure = () => { if (ref.current) setTop(Math.round(ref.current.getBoundingClientRect().top + window.scrollY)); };
    measure();
    const late = window.setTimeout(measure, 400);
    window.addEventListener("resize", measure);
    return () => { window.clearTimeout(late); window.removeEventListener("resize", measure); };
  }, []);
  return { ref, top };
}

export default function AlmaMemberPage({ userId, firstName, role }: { userId: string; firstName?: string | null; role: "owner" | "sitter" }) {
  const state = useSyncExternalStore(subscribeAlmaConversation, getAlmaConversationState, getAlmaConversationState);
  const { threads, isLoading, isError, refetch, erase } = useAlmaHistory(userId);
  const { bond } = useAlmaBond(true);
  const location = useLocation();
  const { ref, top } = useRoomLeft();
  const [listOpen, setListOpen] = useState(false);
  const [focusSignal, setFocusSignal] = useState(0);

  useEffect(() => { void trackEvent("alma_page_viewed" as never, { metadata: { role } }); }, [role]);

  // Le portrait et le menu mènent ici au champ : la conversation est déjà ouverte.
  useEffect(() => {
    const focus = () => { setListOpen(false); setFocusSignal((n) => n + 1); };
    window.addEventListener(ALMA_OPEN_DOCK_EVENT, focus);
    return () => window.removeEventListener(ALMA_OPEN_DOCK_EVENT, focus);
  }, []);

  // Une réponse arrivée rejoint la liste.
  const answered = state.messages.filter((m) => m.conversationId).length;
  useEffect(() => { if (answered > 0) void refetch(); }, [answered, refetch]);

  useEffect(() => {
    if (location.hash === "#carnet" && bond) document.getElementById("carnet")?.scrollIntoView({ block: "start" });
  }, [bond, location.hash]);

  const currentId = useMemo(() => {
    const ids = new Set(state.messages.map((m) => m.conversationId).filter(Boolean));
    return threads.find((t) => t.exchanges.some((e) => ids.has(e.id)))?.id;
  }, [state.messages, threads]);

  const open = (thread: AlmaThread) => {
    resumeAlmaConversation(thread.exchanges);
    setListOpen(false);
    void trackEvent("alma_thread_resumed" as never, { metadata: { exchanges: thread.exchanges.length } });
  };
  const eraseThread = async (thread: AlmaThread | null) => {
    await erase(thread?.exchanges.map((e) => e.id));
    if (!thread || thread.id === currentId) resetAlmaConversation();
    void trackEvent("alma_history_erased" as never, { metadata: { scope: thread ? "one" : "all" } });
  };
  const list = <AlmaThreadList threads={threads} currentId={currentId} loading={isLoading} failed={isError} onRetry={() => void refetch()} onOpen={open} onErase={eraseThread} />;

  const welcome = (
    <div className="mb-3 flex items-center gap-3.5 md:gap-5">
      <img src={face} alt="" width={96} height={96} className="h-[72px] w-[72px] shrink-0 rounded-full md:h-24 md:w-24" />
      <div>
        <h1 className="m-0 font-heading text-[22px] font-semibold leading-tight text-foreground md:text-[30px]">{almaGreeting(firstName)}</h1>
        <p className="m-0 mt-1 text-[15px] text-foreground/75">Alma, compagne IA de Guardiens</p>
      </div>
    </div>
  );
  const after = (
    <div className="flex flex-col gap-9 pb-4 pt-8">
      {threads.length > 0 && (
        <section className="lg:hidden" data-testid="alma-last-threads">
          <h2 className="m-0 font-heading text-[20px] font-semibold text-foreground">Où nous en étions</h2>
          <ul className="m-0 mt-1 list-none p-0">
            {threads.slice(0, 2).map((t) => (
              <li key={t.id} className="border-b border-border">
                <button type="button" onClick={() => open(t)} className="flex min-h-[62px] w-full items-center gap-3 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-[17px] font-semibold leading-snug text-foreground">{t.title}</span>
                    <span className="mt-0.5 block text-[15px] text-foreground/75">{threadDay(t.lastAt)}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="m-0 text-[15px] leading-relaxed text-foreground/75">
        Je suis une IA, je peux me tromper : relisez avant de publier. <Link to="/contact" className={LINK}>Écrire à Jérémie et Elisa</Link> · <Link to="/settings?section=alma" className={LINK}>Choisir quand je vous parle</Link>
      </p>
      {bond && bond.moments.length > 0 && <AlmaCarnet bond={bond} />}
    </div>
  );

  return (
    <div
      ref={ref}
      data-testid="alma-page"
      className="alma-page flex overflow-hidden bg-background max-md:h-[calc(var(--vv-height,100dvh)-var(--alma-top)-var(--bottom-nav-h,0px)-env(safe-area-inset-bottom)-1rem)] md:h-[calc(100dvh-var(--alma-top))]"
      style={{ ["--alma-top" as string]: `${top}px` }}
    >
      <aside aria-labelledby="alma-threads-title" className="hidden w-[290px] shrink-0 overflow-y-auto border-r border-border px-3 py-8 lg:block">
        <h2 id="alma-threads-title" className="m-0 mb-3 px-3 font-heading text-[20px] font-semibold text-foreground">Nos conversations</h2>
        {list}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className={`flex shrink-0 items-center gap-2 border-b border-border px-2 md:px-6 ${state.open || listOpen ? "" : "lg:hidden"}`}>
          {listOpen ? (
            <button type="button" onClick={() => setListOpen(false)} className="inline-flex min-h-12 items-center gap-2 px-2 text-[16px] font-semibold text-primary"><ArrowLeft className="h-5 w-5" aria-hidden />Revenir à Alma</button>
          ) : (
            <>
              <button type="button" onClick={() => setListOpen(true)} className="inline-flex min-h-12 items-center gap-2 px-2 text-[16px] font-semibold text-primary lg:hidden"><History className="h-5 w-5" aria-hidden />Nos conversations</button>
              {state.open && <button type="button" onClick={() => { resetAlmaConversation(); setFocusSignal((n) => n + 1); }} className="ml-auto inline-flex min-h-12 items-center gap-2 px-2 text-[16px] font-semibold text-primary"><SquarePen className="h-5 w-5" aria-hidden />Nouvelle</button>}
            </>
          )}
        </div>
        {listOpen ? (
          <div className="min-h-0 flex-1 overflow-y-auto px-2 py-5 lg:hidden">
            <h1 className="m-0 mb-3 px-3 font-heading text-[22px] font-semibold text-foreground">Nos conversations</h1>
            {list}
          </div>
        ) : (
          <AlmaConversation
            layout="page"
            open
            onOpenChange={() => undefined}
            surface="alma_page"
            activeRole={role}
            initialMessage=""
            ideas={almaOpeningIdeas(role)}
            placeholder="Dites-moi ce qu'il vous faut"
            focusSignal={focusSignal}
            welcome={welcome}
            after={after}
          />
        )}
      </div>
    </div>
  );
}
