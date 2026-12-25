/**
 * Lot ALM12 : la pastille d'Alma, pour les visiteurs tirés « pastille ». Elle
 * attend la réponse au bandeau des cookies, et le réglage alma_visiteurs.
 */
import { Suspense, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { shouldShowBanner } from "@/lib/cookieConsent";
import { COOKIE_BANNER_HEIGHT_EVENT } from "@/lib/cookieBannerHeight";
import { trackEvent } from "@/lib/analytics";
import { isForcedVariant, shownHomeVariant, shownHomeWording } from "@/lib/homeVariant";
import type { PrepStart } from "@/lib/homeInvite";
import { VISITOR_PREP_FLAG } from "@/lib/visitorPrep";
import face from "@/assets/aquarelles/alma-tete-156.webp";

const AlmaPrepSheet = lazy(() => import("@/components/visitor/AlmaPrepSheet"), "AlmaPrepSheet");

/** Monté après le premier affichage, sans rendu serveur. */
export default function AlmaPill(props: { label: string; start?: PrepStart | null; city?: string }) {
  const [chosen, setChosen] = useState(false);
  useEffect(() => { setChosen(shownHomeVariant() === "pastille"); }, []);
  return chosen ? <VisitorOnly {...props} /> : null;
}

function VisitorOnly(props: { label: string; start?: PrepStart | null; city?: string }) {
  const { isAuthenticated, loading } = useAuth();
  return loading || isAuthenticated ? null : <Pill {...props} />;
}

function Pill({ label, start, city }: { label: string; start?: PrepStart | null; city?: string }) {
  const flag = useFeatureFlag(VISITOR_PREP_FLAG);
  const [banner, setBanner] = useState(true);
  const [open, setOpen] = useState(false);
  const [begun, setBegun] = useState<PrepStart | null | undefined>(null);
  useEffect(() => {
    const read = () => setBanner(shouldShowBanner());
    read();
    window.addEventListener(COOKIE_BANNER_HEIGHT_EVENT, read);
    return () => window.removeEventListener(COOKIE_BANNER_HEIGHT_EVENT, read);
  }, []);
  const on = !banner && (flag.enabled || isForcedVariant(window.location.search));
  if (!on) return null;
  return (
    <>
      <button type="button" data-testid="alma-pill"
        onClick={() => { setBegun(start); setOpen(true); void trackEvent("alma_pill_opened", { source: window.location.pathname, metadata: { wording: shownHomeWording(), scene: start?.kind ?? null } }); }}
        className="fixed bottom-[calc(1rem+var(--cookie-banner-h,0px)+env(safe-area-inset-bottom))] right-4 z-40 flex h-[64px] max-w-[calc(100vw-2rem)] items-center gap-3 rounded-full bg-card pl-2 pr-5 text-[17px] font-semibold text-foreground shadow-[0_8px_28px_rgba(29,27,22,.26)] animate-fade-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:bottom-[calc(1.75rem+var(--cookie-banner-h,0px))] md:right-7">
        <img src={face} alt="Alma" width={48} height={48} className="h-12 w-12 rounded-full" />
        <span>{label}</span>
      </button>
      {open && <Suspense fallback={null}><AlmaPrepSheet open onOpenChange={setOpen} start={begun} city={city} entry="pastille" /></Suspense>}
    </>
  );
}
