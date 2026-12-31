import { Suspense, useEffect, useState } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useNavigate, Link } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/react";
import { describeHomeClick, trackEvent } from "@/lib/analytics";
import { supabase } from "@/integrations/supabase/client";
import { fetchMyProfile } from "@/lib/myProfile";

import PageMeta from "@/components/PageMeta";

import { usePublicStats } from "@/hooks/usePublicStats";
import LiveListingsStrip from "@/components/landing/LiveListingsStrip";
import { HOME_OG_IMAGE } from "@/data/siteConstants";

import { HomeProximitySearch, type HomeOrigin } from "@/components/landing/HomeProximitySearch";
import type { CityAnswer } from "@/lib/cityAnswer";

import { LivedItSection } from "@/components/landing/LivedItSection";
import HomeJsonLd from "@/components/landing/HomeJsonLd";
import { ManifesteSection } from "@/components/landing/ManifesteSection";
/** Lot HERO3 (31/12/2026) : quatre scènes, chacune avec sa vidéo, son titre et sa phrase. */
import { HeroSceneLayers, HeroSceneTabs, HeroSceneTexts, useHeroScenes, useHeroSeason } from "@/components/landing/HeroScenes";
import { HomeActivities } from "@/components/landing/HomeActivities";
import { HeroSnow, HeroSnowdrift } from "@/components/season/HeroSnow";
import { LookSnowGround } from "@/components/look/LookDecor";
import { isLookOn } from "@/lib/lookPreview";
import { HomeGroups } from "@/components/landing/HomeGroups";
import { HomeChoose } from "@/components/landing/HomeChoose";
import { HOME_SIGNUP } from "@/components/landing/homeCta";
import { HomeFacts } from "@/components/landing/HomeFacts";

import PublicHeader from "@/components/layout/PublicHeader";
import { useShellMode } from "@/components/layout/useShellMode";
import { useAuth } from "@/contexts/AuthContext";


import PublicFooter from "@/components/layout/PublicFooter";
// Lot P2b : constante légère, siteRoutes (22 Ko) reste hors de la page d'accueil.
// Pricing pivot : plus d'Offer JSON-LD tant que PRICING_IS_ACTIVE = false.
import { Button } from "@/components/ui/button";
/** Lot ALM13 : un visiteur sur deux voit la bulle d'Alma. */
import AlmaBulle from "@/components/visitor/AlmaBulle";
import { storedHomeVariant } from "@/lib/homeVariant";

/** Lot VILLE1 : chargée après une recherche de ville. */
const CityAnswerSection = lazy(() => import("@/components/landing/CityAnswerSection"), "CityAnswerSection");

const Landing = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const shellMode = useShellMode();
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  // Session vérifiée et profil chargé : on ne propose plus de créer un compte
  // à quelqu'un qui en a déjà un, on propose son action principale.
  const isMember = shellMode === "app";
  const { data: publicStats } = usePublicStats();
  const [homeOrigin, setHomeOrigin] = useState<HomeOrigin | null>(null);
  const [cityAnswer, setCityAnswer] = useState<CityAnswer | null>(null);
  const [profileOrigin, setProfileOrigin] = useState<HomeOrigin | null>(null);

  // Membre connecté : la ville du profil sert à afficher la distance des
  // annonces, sans changer l'ordre de la vitrine nationale. Seule une ville
  // saisie trie par proximité.
  useEffect(() => {
    if (!user?.id) { setProfileOrigin(null); return; }
    let active = true;
    // Lot P3 : fiche du membre déjà en cache partagé, aucune seconde lecture.
    void fetchMyProfile(user.id).then(({ data }) => {
      if (!active || !data || data.latitude === null || data.longitude === null) return;
      setProfileOrigin({ lat: Number(data.latitude), lng: Number(data.longitude), city: data.city });
    });
    return () => { active = false; };
  }, [user?.id]);

  

  // OAuth mobile fallback : si Google nous renvoie sur "/" alors qu'un flux
  // OAuth est actif (in-app browser, PWA, broker mobile), on récupère la
  // session puis on file sur /dashboard sans bloquer l'utilisateur sur la home.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const traceRaw = typeof window !== "undefined"
          ? window.sessionStorage.getItem("guardiens.oauth.trace")
          : null;
        if (!traceRaw) return;
        const { data } = await supabase.auth.getSession();
        if (cancelled) return;
        if (data.session?.user) {
          try { window.sessionStorage.removeItem("guardiens.oauth.trace"); } catch {}
          try { window.sessionStorage.removeItem("guardiens.oauth.start"); } catch {}
          navigate("/dashboard", { replace: true });
        }
      } catch {
        // silencieux : on ne casse pas la home pour autant
      }
    })();
    return () => { cancelled = true; };
  }, [navigate]);

  const kpiInscrits = publicStats?.total_inscrits ?? 0;
  const scenes = useHeroScenes();
  const heroSeason = useHeroSeason();
  const membersLabel = kpiInscrits > 0 ? kpiInscrits.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ") : null;

  /** Téléphone : bouton sous la recherche de ville. Ordinateur : bouton sur l'image. */
  const heroCta = (className: string) => (
    <div className={className}>
      <Button
        asChild
        className="h-14 w-full rounded-full bg-primary px-8 font-body text-lg font-semibold text-primary-foreground md:w-auto md:px-11"
      >
        <Link
          to={isMember ? "/sits/create" : HOME_SIGNUP}
          onClick={() => { void trackEvent(isMember ? "cta_proprio_clicked" : "cta_signup_clicked", { metadata: isMember ? { location: "hero" } : { location: "hero", variant: storedHomeVariant() } }); }}
        >
          {isMember ? t("landing.hero.cta_owner") : t("landing.hero.cta_signup")}
        </Link>
      </Button>
      {isMember && (
        <Link
          to="/annonces"
          className="mt-1 inline-flex min-h-11 items-center self-center font-body text-base font-semibold underline underline-offset-4 md:text-[17px]"
        >
          {t("landing.hero.cta_member_search")}
        </Link>
      )}
    </div>
  );

 return (
 <div className="min-h-screen bg-background text-foreground">
   <PageMeta
        title={t("landing.meta_title")}
        description={t("landing.meta_description")}
 path="/"
 image={HOME_OG_IMAGE}
 />
      <HomeJsonLd />

      {/* ═══════════════ NAVBAR ═══════════════ */}
      <PublicHeader authedVariant />

      {/* ═══════════════ MAIN LANDMARK (englobe tout le contenu) ═══════════════ */}
      {/* Lot HOME3 : tout clic sur un lien ou un bouton de la home laisse une trace (section, destination, libellé). */}
      <main
        id="main-content"
        className="min-w-0"
        onClickCapture={(event) => {
          const click = describeHomeClick(event.target as Element);
          if (click) void trackEvent("home_click", { source: "landing", metadata: click, transport: "beacon" });
        }}
      >
      {/* ═══════════════ SECTION 1, HERO (lot HERO3 : la scène, puis la recherche de ville, le bouton au téléphone et le compteur) ═══════════════ */}
      <section data-taille="fixe">
        <div ref={scenes.stageRef} className={`hero-stage${scenes.paused ? " is-paused" : ""}`}>
          <HeroSceneLayers state={scenes} />
          {/* Voile sombre sous le texte et sous les onglets, clair sur la scène. */}
          <div className="hero-veil" />
          {heroSeason && <HeroSnow />}
          {/* Lot LIS1 : la neige du bas du hero est un sol peint qui se fond dans la page. */}
          {heroSeason && (isLookOn() ? <LookSnowGround className="h-11 md:h-[76px]" /> : <HeroSnowdrift season={heroSeason} />)}
          <div className="hero-inside">
            {/* Le H1 porte les mots recherchés et ne change jamais ; les titres des scènes n'en sont pas. */}
            <h1 className="hero-kicker font-body font-semibold text-white">{t("landing.hero.h1")}</h1>
            <HeroSceneTexts active={scenes.active} />
            {heroCta("mt-6 hidden items-center gap-8 md:flex")}
            <HeroSceneTabs state={scenes} />
          </div>
        </div>
        <div className="hero-below">
          <HomeProximitySearch label={t("landing.hero.nearby_title")} onLocated={(origin, answer) => { setHomeOrigin(origin); setCityAnswer(answer); }} />
          {heroCta("flex flex-col md:hidden")}
          {/* La ligne garde sa place avant l'arrivée du compteur. */}
          <p aria-hidden={membersLabel ? undefined : true} data-testid="hero-members" className={`font-body text-base text-foreground md:order-first md:text-[19px] ${membersLabel ? "" : "invisible"}`}>
            <span className="mr-1.5 font-heading text-[23px] font-bold leading-none lining-nums tabular-nums md:text-[34px]">{membersLabel ?? "0 000"}</span>
            membres inscrits, partout en France
          </p>
        </div>
      </section>

      {/* Lot VILLE1 : la réponse de la ville, après une recherche seulement. */}
      {cityAnswer && homeOrigin && (
        <Suspense fallback={null}>
          <CityAnswerSection answer={cityAnswer} lat={homeOrigin.lat} lng={homeOrigin.lng} asked={homeOrigin.asked} isMember={isMember} />
        </Suspense>
      )}

      {/* ═══════════════ EN CE MOMENT : trois maisons, trois coups de main ═══════════════ */}
      <LiveListingsStrip origin={homeOrigin} profileOrigin={profileOrigin} />

      {/* ═══════════════ LES SIX USAGES ═══════════════ */}
      <HomeActivities />

      {/* ═══════════════ LES GROUPES DE SORTIE, SELON LES GOÛTS ═══════════════ */}
      <HomeGroups />

      {/* ═══════════════ VOUS CHOISISSEZ : l'affinité, dans les deux sens ═══════════════ */}
      <HomeChoose />

      <LivedItSection />

      {/* ═══════════════ NOTRE HISTOIRE ═══════════════ */}
      <ManifesteSection />

      {/* ═══════════════ GUARDIENS EN BREF, et le dernier bouton ═══════════════ */}
      <HomeFacts isMember={isMember} />

      </main>

      <PublicFooter />

      {/* Lot VILLE1 : la réponse de la ville pose déjà la question de la bulle, qui recouvrirait son bouton. */}
      {!isMember && !isAuthenticated && !authLoading && !cityAnswer && <AlmaBulle />}

 </div>
 );
};

export default Landing;
