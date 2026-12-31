import { fetchMyProfile } from "@/lib/myProfile";
import { useAuth } from "@/contexts/AuthContext";
import { useRef, useEffect, useState, Suspense } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useNavigate, useSearchParams } from "@/lib/router-compat";
import Head from "@/components/seo/Head";
import { useToast } from "@/hooks/use-toast";
import OwnerDashboard from "@/components/dashboard/OwnerDashboard";
import SitterDashboard from "@/components/dashboard/SitterDashboard";

const InstallAppCard = lazy(() => import("@/components/dashboard/shared/InstallAppCard"), "InstallAppCard");
const PushResubscribeCard = lazy(() => import("@/components/dashboard/shared/PushResubscribeCard"), "PushResubscribeCard");
const EmailAddressCard = lazy(() => import("@/components/dashboard/shared/EmailAddressCard"), "EmailAddressCard");
const VisibilityNoticeCard = lazy(() => import("@/components/dashboard/shared/VisibilityNoticeCard"), "VisibilityNoticeCard");
const LegalUpdateCard = lazy(() => import("@/components/dashboard/shared/LegalUpdateCard"), "LegalUpdateCard");
import DashboardSkeleton from "@/components/skeletons/DashboardSkeleton";
import { usePerronsEnabled } from "@/hooks/usePerronsEnabled";
import { useFirstSpace } from "@/hooks/useFirstSpace";
import { DashboardErrorBoundary } from "@/components/dashboard/DashboardErrorBoundary";
import { trackEvent } from "@/lib/analytics";
import { isHomeV2On } from "@/lib/homeV2Switch";
import { supabase } from "@/integrations/supabase/client";


const Dashboard = () => {
  const { activeRole, user } = useAuth();
  // Lot PER5 : lu avec les drapeaux de la coquille, sinon le bloc des sorties en fait une lecture de plus.
  usePerronsEnabled();
  // Lot TDB1 : un compte « les deux » s'ouvre sur le côté le plus pressé.
  const spaceReady = useFirstSpace();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [displayedRole, setDisplayedRole] = useState(activeRole);
  const [transitioning, setTransitioning] = useState(false);
  const isFirstRender = useRef(true);
  const welcomeShown = useRef(false);
  const activationFired = useRef(false);
  const profileCheckFired = useRef(false);
  // Émettre user_activated UNE fois lors du premier affichage du dashboard
  // après inscription (flag posé dans Register.tsx).
  useEffect(() => {
    if (activationFired.current) return;
    if (!user?.id) return;
    try {
      const flag = typeof window !== "undefined"
        ? localStorage.getItem("first_dashboard_seen")
        : null;
      if (flag === "pending") {
        activationFired.current = true;
        const role = (typeof window !== "undefined"
          ? localStorage.getItem("first_dashboard_role")
          : null) || user.role || null;
        try {
          trackEvent("user_activated", {
            source: "/dashboard",
            metadata: { role, user_id: user.id },
          });
        } catch {}
        try {
          localStorage.removeItem("first_dashboard_seen");
          localStorage.removeItem("first_dashboard_role");
        } catch {}
      }
    } catch {
      // silencieux
    }
  }, [user?.id]);

  // Émettre signup_email_confirmed UNE seule fois par utilisateur dès qu'on
  // a la preuve que l'email a été validé (session active sur /dashboard).
  // Trois cas couverts :
  //   1. Lien email classique : hash contient type=signup ou type=email
  //   2. Redirect depuis /auth/confirm (l'event est déjà émis là-bas, on no-op via le flag)
  //   3. Google OAuth ou auto-confirm : pas de hash → on déclenche quand même
  //      car la session active sur /dashboard prouve que l'email est validé.
  // Déduplication via flag localStorage (déjà posé par AuthConfirm si applicable).
  useEffect(() => {
    if (!user?.id) return;
    try {
      const flagKey = `email_confirmed_tracked_${user.id}`;
      if (localStorage.getItem(flagKey)) return;
      const hash = typeof window !== "undefined" ? window.location.hash : "";
      const isFromEmailLink = hash.includes("type=signup") || hash.includes("type=email");
      const isFirstDashboard =
        typeof window !== "undefined" &&
        localStorage.getItem("first_dashboard_seen") === "pending";
      // On émet pour tous les cas : email_link, first_dashboard (signup → confirm → dash),
      // OAuth (Google), ou auto-confirm. Avoir une session ici = email validé.
      const shouldEmit = isFromEmailLink || isFirstDashboard;
      if (!shouldEmit) return;
      localStorage.setItem(flagKey, "1");
      trackEvent("signup_email_confirmed", {
        source: "/dashboard",
        metadata: {
          role: user.role || null,
          user_id: user.id,
          via: isFromEmailLink ? "email_link_hash" : "first_dashboard_proxy",
        },
      });
    } catch {
      // silencieux
    }
  }, [user?.id]);

  // Filet de sécurité : si la session est active mais que le profil est introuvable
  // en base (cas catastrophique du trigger handle_new_user cassé), on alerte sans
  // bloquer l'accès. Sur une inscription normale, le profil existe → aucun toast.
  useEffect(() => {
    if (profileCheckFired.current) return;
    if (!user?.id) return;
    profileCheckFired.current = true;
    (async () => {
      try {
        const { data, error } = await fetchMyProfile(user.id!);
        if (error) return; // erreur réseau / RLS : on ne déclenche pas le filet
        if (!data) {
          try {
            await supabase.from("analytics_events").insert({
              user_id: user.id,
              event_type: "signup_failed",
              source: "/dashboard",
              metadata: { stage: "profile_creation", error_code: "trigger_missing", missing: "profile" },
            });
          } catch {}
          toast({
            variant: "destructive",
            title: "Profil incomplet",
            description: "Votre profil n'a pas été correctement créé. Contactez-nous à contact@guardiens.fr.",
          });
        }
      } catch {
        // silencieux
      }
    })();
  }, [user?.id, toast]);

  useEffect(() => {
    if (!welcomeShown.current) {
      const hash = window.location.hash;
      if (hash.includes("type=signup") || hash.includes("type=email")) {
        welcomeShown.current = true;
        toast({ title: "Bienvenue sur Guardiens !" });
        window.history.replaceState({}, "", "/dashboard");
      }
    }
    // Pass 3, Welcome Alma : premier atterrissage depuis l'email de bienvenue.
    if (searchParams.get("welcome") === "alma") {
      try {
        trackEvent("alma_dashboard_first_meeting_seen", {
          source: "/dashboard",
          metadata: { role: user?.role || null },
        });
      } catch {}
      // On nettoie l'URL après consommation (le WelcomeBackDigest reste actif via sessionStorage).
      const url = new URL(window.location.href);
      url.searchParams.delete("welcome");
      window.history.replaceState({}, "", url.pathname + (url.search || ""));
    }
    // Handle role activation query params
    const activated = searchParams.get("activated");
    const cancelled = searchParams.get("cancelled");
    if (activated === "true") {
      toast({ title: "Bienvenue dans l'espace gardien !" });
      window.history.replaceState({}, "", "/dashboard");
    } else if (cancelled === "true") {
      toast({ title: "Vous avez annulé. Vous pouvez activer l'espace gardien quand vous voulez." });
      window.history.replaceState({}, "", "/dashboard");
    }
  }, [toast]);

  // Lot perf 13 : le fondu ne sert qu'au changement d'espace. Au premier
  // affichage, une photo peinte à opacité 0 n'est jamais candidate LCP et la
  // page apparaissait 0,5 s plus tard.
  const [roleSwitched, setRoleSwitched] = useState(false);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      setDisplayedRole(activeRole);
      return undefined;
    }
    // Lot TDB1 : tant que le côté d'ouverture se décide, on suit sans fondu.
    if (!spaceReady) {
      setDisplayedRole(activeRole);
      return undefined;
    }
    if (activeRole !== displayedRole) {
      setRoleSwitched(true);
      setTransitioning(true);
      const timeout = setTimeout(() => {
        setDisplayedRole(activeRole);
        setTransitioning(false);
      }, 200);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [activeRole]);

  return (
    <div className="overflow-x-clip">
      <Head><title>Mon accueil | Guardiens</title><meta name="robots" content="noindex, nofollow" /></Head>
      {/* Lot RCT1 : le nouvel accueil porte ces cartes lui-même, une à la fois (MemberHomeCards). */}
      {!isHomeV2On() && <>
      <Suspense fallback={null}><EmailAddressCard /></Suspense>
      <Suspense fallback={null}><InstallAppCard /></Suspense>
      <Suspense fallback={null}><PushResubscribeCard role={activeRole} /></Suspense>
      <Suspense fallback={null}><VisibilityNoticeCard /></Suspense>
      <Suspense fallback={null}><LegalUpdateCard /></Suspense>
      </>}

      <div
        key={displayedRole}
        className={transitioning ? "animate-fade-out" : roleSwitched ? "animate-fade-in" : undefined}
      >
        <DashboardErrorBoundary
          section={displayedRole === "owner" ? "OwnerDashboard" : "SitterDashboard"}
          label={
            displayedRole === "owner" ? "Le tableau de bord propriétaire" : "Le tableau de bord gardien"
          }
        >
          {!spaceReady ? <DashboardSkeleton /> : displayedRole === "owner" ? <OwnerDashboard /> : <SitterDashboard />}
          {/* Lots D1 et D2 : le digest passe dans l'accueil, Alma vit dans la
              colonne de droite, pour les deux rôles. */}
        </DashboardErrorBoundary>

      </div>
    </div>
  );
};

export default Dashboard;
