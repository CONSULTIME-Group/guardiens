/**
 * Lot ALM13 (26/12/2026, demande de Jérémie : « vous cherchez quelqu'un pour… »,
 * « un truc qui donne envie de déplier ») : la bulle d'Alma, en bas de l'accueil,
 * pour un visiteur sur deux. Elle finit sa phrase avec une idée, puis une autre ;
 * dépliée, elle montre ces idées en photos et de vraies maisons à garder.
 * Elle attend la réponse au bandeau des cookies, et le réglage alma_visiteurs.
 */
import { Suspense, useEffect, useState } from "react";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { shouldShowBanner } from "@/lib/cookieConsent";
import { COOKIE_BANNER_HEIGHT_EVENT } from "@/lib/cookieBannerHeight";
import { currentDressing } from "@/lib/seasonDressing";
import { trackEvent } from "@/lib/analytics";
import { drawHomeVariant, forcedHomeVariant } from "@/lib/homeVariant";
import { VISITOR_PREP_FLAG } from "@/lib/visitorPrep";
import face from "@/assets/aquarelles/alma-tete-156.webp";

const loadPanel = () => import("@/components/visitor/AlmaBullePanneau");
const AlmaBullePanneau = lazy(loadPanel, "AlmaBullePanneau");

/** Fins de phrase de la bulle : la chose à faire, jamais « quelqu'un » tout seul. */
export const bubbleIdeas = (winter: boolean): string[] => [
  "garder le chat", winter ? "déneiger l'allée" : "arroser le potager", "une partie de cartes", "retaper un mur", "une balade",
];
const IDEA_MS = 3200;
const SEEN_KEY = "guardiens_home_bulle_vue";

/** Monté pour un visiteur, une fois sa session connue. */
export default function AlmaBulle() {
  const [bubble, setBubble] = useState(false);
  useEffect(() => {
    const variant = drawHomeVariant();
    setBubble(variant === "bulle");
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch { return; }
    if (!forcedHomeVariant(window.location.search)) void trackEvent("home_variant_seen", { source: "/", metadata: { variant } });
  }, []);
  return bubble ? <Bulle /> : null;
}

function Bulle() {
  const flag = useFeatureFlag(VISITOR_PREP_FLAG);
  const [banner, setBanner] = useState(true);
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const ideas = bubbleIdeas(currentDressing() === "hiver");
  const on = !banner && (flag.enabled || forcedHomeVariant(window.location.search) === "bulle");

  useEffect(() => {
    const read = () => setBanner(shouldShowBanner());
    read();
    window.addEventListener(COOKIE_BANNER_HEIGHT_EVENT, read);
    return () => window.removeEventListener(COOKIE_BANNER_HEIGHT_EVENT, read);
  }, []);
  useEffect(() => { if (on) void trackEvent("alma_bubble_shown", { source: "/" }); }, [on]);
  useEffect(() => {
    if (!on || open || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => { if (!document.hidden) setI((n) => (n + 1) % ideas.length); }, IDEA_MS);
    return () => window.clearInterval(timer);
  }, [on, open, ideas.length]);

  if (!on) return null;
  return (
    <>
      <button type="button" data-testid="alma-bulle" aria-label="Vous cherchez quelqu'un pour quoi ? Voir les idées d'Alma" aria-haspopup="dialog"
        onPointerEnter={() => void loadPanel()}
        onClick={() => { setOpen(true); void trackEvent("alma_bubble_opened", { source: "/", metadata: { idea: ideas[i] } }); }}
        className="fixed bottom-[calc(1rem+var(--cookie-banner-h,0px)+env(safe-area-inset-bottom))] right-4 z-40 flex min-h-[72px] items-center gap-3 rounded-[36px] rounded-br-[10px] bg-card py-2 pl-2 pr-6 text-left text-foreground shadow-[0_8px_28px_rgba(29,27,22,.28)] animate-fade-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:bottom-[calc(1.75rem+var(--cookie-banner-h,0px))] md:right-7">
        <img src={face} alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-full" />
        <span className="block w-[196px]">
          <span className="block text-[15px] leading-tight">Vous cherchez quelqu'un pour</span>
          <span key={i} className="mt-0.5 block whitespace-nowrap font-heading text-[19px] font-semibold italic leading-tight text-primary animate-fade-in">{ideas[i]}&nbsp;?</span>
        </span>
      </button>
      {open && <Suspense fallback={null}><AlmaBullePanneau onClose={() => setOpen(false)} /></Suspense>}
    </>
  );
}
