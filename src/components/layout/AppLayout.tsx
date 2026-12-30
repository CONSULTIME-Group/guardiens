import { Suspense, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { Outlet, useSearchParams, useLocation } from "@/lib/router-compat";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { Sidebar } from "./MemberSidebar";
import Breadcrumbs from "./Breadcrumbs";
const AlmaDock = lazy(() =>
  import("@/components/ai/alma/AlmaDock").then((m) => ({ default: m.AlmaDock })),
);
import { AlmaProvider } from "@/contexts/AlmaContext";
import { AlmaGoogleReviewWhisper } from "@/components/ai/alma/wiring/AlmaGoogleReviewWhisper";
import { useAlmaPanelOpen } from "@/lib/alma/dock-events";
import { useAuth } from "@/contexts/AuthContext";
import { useArrivalV2Account } from "@/hooks/useArrivalV2Account";
const OnboardingModal = lazy(() => import("@/components/onboarding/OnboardingModal"));
import OnboardingGate from "@/components/onboarding/OnboardingGate";
// DuplicateAccountGuard est monté globalement dans App.tsx pour s'exécuter
// même quand l'utilisateur retombe sur une page publique (Landing, FAQ…)
// après le retour OAuth Google. Ne pas le re-monter ici.
import { usePresenceHeartbeat } from "@/hooks/usePresenceHeartbeat";
import { AppShellProvider } from "./AppShellContext";
import { useChromeVisibility } from "./ChromeVisibility";
import AppTopBar from "./AppTopBar";
// Lot P1 : chargés après l'affichage, jamais au premier écran.
const InstallAppWelcome = lazy(() => import("@/components/settings/InstallAppWelcome"));
const GoogleReviewPopup = lazy(() => import("@/components/reviews/GoogleReviewPopup"));
// Lot LANC1 : fenêtre d'annonce du centre de récompenses, une fois après la connexion.
const KeysWelcome = lazy(() => import("@/components/keys/KeysWelcome"));
// Lot ENQ1c : l'enquête est montée à la racine (MemberSurveyMount), ce relais ordonne les fenêtres.
import { setSurveyGate, useSurveyGate } from "@/lib/surveyGate";
import { afterIdle } from "@/lib/alma/weatherCache";
import { prefetchMemberSearch } from "@/lib/bootSchedule";
import { isMessagesFullHeight } from "@/lib/messagesInbox";

/**
 * Zone principale du shell. Quand un ecran plein cadre (fil de messagerie)
 * demande le retrait de la barre basse, on supprime aussi la reserve d'espace
 * qui lui etait destinee, en ne gardant que la zone sure du materiel.
 */
const ShellMain = ({ children }: { children?: ReactNode }) => {
  const { bottomNavHidden, topBarHidden } = useChromeVisibility();
  // Lot MSG1 : la messagerie occupe tout l'écran à l'ordinateur ; la marge
  // basse de 96 px faisait défiler la page entière sous la conversation.
  // Lot ALM16 : la page d'Alma aussi.
  const { pathname } = useLocation();
  const fullHeight = isMessagesFullHeight(pathname) || pathname === "/alma";
  return (
    <main
      id="main-content"
      role="main"
      className={`flex-1 min-w-0 overflow-x-clip ${
        bottomNavHidden ? "pb-[env(safe-area-inset-bottom)] md:pb-0" : fullHeight ? "md:pb-0" : "md:pb-24"
      }`}
    >
      {!topBarHidden && <AppTopBar />}
      {children}
    </main>
  );
};

export const AppLayout = ({ children }: { children?: ReactNode }) => {
  const { user, refreshProfile, activeRole } = useAuth();
  usePresenceHeartbeat();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [dismissed, setDismissed] = useState(false);
  // Lot P1 : le dock Alma et l'invitation d'installation se montent une fois
  // la page affichée (temps libre du navigateur, 2 s au plus).
  const [idleReady, setIdleReady] = useState(false);
  const { active: surveyActive } = useSurveyGate();
  const almaOpen = useAlmaPanelOpen();
  useEffect(() => {
    let alive = true;
    void afterIdle(2000).then(() => { if (alive) setIdleReady(true); });
    return () => { alive = false; };
  }, []);
  // Lot perf 10 : code de la recherche préchargé une fois la page affichée.
  useEffect(() => {
    if (!user?.id || !activeRole) return;
    prefetchMemberSearch(location.pathname, activeRole === "sitter" ? "sitter" : "owner");
    // Une seule planification par onglet (garde interne) : pas de dépendance au chemin.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, activeRole]);
  const [mobileHeader, setMobileHeader] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(max-width: 767.98px)").matches
      : false,
  );

  useLayoutEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(max-width: 767.98px)");
    const update = () => setMobileHeader(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);


  // Determine if onboarding modal should show
  const isTour = searchParams.get("tour") === "true";
  const needsMinimal = user && !user.onboardingMinimalCompleted;
  const needsOnboarding = user && !user.onboardingCompleted && !user.onboardingDismissedAt;

  // Le parcours pro a son propre formulaire dédié : on n'affiche pas
  const isProContext = false;

  // Tunnel de création d'annonce (lot 1, 16/08/2026) : la modale d'onboarding
  // ne doit pas s'interposer pour un propriétaire fraîchement inscrit. Elle
  // est différée au premier retour sur une autre page, tableau de bord compris.
  const isSitCreateTunnel = location.pathname.startsWith("/sits/create");

  // Lots 1, 2 et ONB1 : un compte arrivée v2 (créé après la bascule du flag,
  // ou passé par /bienvenue) ne voit jamais l'ancienne modale. On attend que
  // le critère soit connu avant de l'afficher à qui que ce soit.
  const arrivalV2 = useArrivalV2Account(user?.id);
  const isArrivalPath = location.pathname.startsWith("/bienvenue") || location.pathname.startsWith("/arrivee/");
  const showOnboarding = !dismissed && !isProContext && !isSitCreateTunnel && arrivalV2.ready && !arrivalV2.isV2 && !isArrivalPath && (isTour || needsMinimal || needsOnboarding);

  // Lot ENQ1c : l'enquête attend la fin de l'arrivée.
  useLayoutEffect(() => {
    setSurveyGate({ onboarding: !!showOnboarding });
    return () => setSurveyGate({ onboarding: false });
  }, [showOnboarding]);

  // La modale reste montée une fois qu'elle a été nécessaire, même après
  // fermeture. Démonter l'arbre du dialogue alors que Radix le croit encore
  // ouvert laissait le verrou de défilement sur le body (plus aucun scroll).
  const [onboardingMounted, setOnboardingMounted] = useState(false);
  useLayoutEffect(() => {
    if (showOnboarding) setOnboardingMounted(true);
  }, [showOnboarding]);



  return (
    <AppShellProvider value={true}>
    <AlmaProvider>
    <OnboardingGate />
    <div className="flex min-h-screen bg-background">
      <Sidebar showHeaderBells={!mobileHeader} />
      <ShellMain>
        {idleReady && (
          <Suspense fallback={null}>
            <InstallAppWelcome key={user?.id ?? "signed-out"} paused={!!showOnboarding || almaOpen} />
          </Suspense>
        )}
        <div className="hidden md:block">
          <Breadcrumbs />
        </div>

        {children ?? <Outlet />}
      </ShellMain>

      {onboardingMounted && (
        <Suspense fallback={null}>
          <OnboardingModal
            open={!!showOnboarding}

            onClose={() => {
              setDismissed(true);
              setSearchParams({});
              void Promise.resolve(refreshProfile()).catch(() => {});
            }}
            onMinimalComplete={() => {
              void Promise.resolve(refreshProfile()).catch(() => {});
            }}
          />
        </Suspense>
      )}
      {idleReady && (
        <Suspense fallback={null}>
          <AlmaDock />
          <AlmaGoogleReviewWhisper />
          <GoogleReviewPopup paused={!!showOnboarding || surveyActive || almaOpen} />
          <KeysWelcome paused={!!showOnboarding || surveyActive || almaOpen} />
        </Suspense>
      )}
      {/* DuplicateAccountGuard mont\u00e9 globalement dans App.tsx */}
    </div>
    </AlmaProvider>
    </AppShellProvider>
  );
};
