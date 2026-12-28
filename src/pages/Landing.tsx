import { Suspense, useEffect, useLayoutEffect, useState } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useNavigate, Link } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/react";
import { describeHomeClick, trackEvent } from "@/lib/analytics";
import { supabase } from "@/integrations/supabase/client";
import { fetchMyProfile } from "@/lib/myProfile";

import PageMeta from "@/components/PageMeta";

import { usePublicStats } from "@/hooks/usePublicStats";
import { communityTotals } from "../../supabase/functions/_shared/community-totals.js";
import LiveListingsStrip from "@/components/landing/LiveListingsStrip";
import { HOME_OG_IMAGE } from "@/data/siteConstants";

import { HomeProximitySearch, type HomeOrigin } from "@/components/landing/HomeProximitySearch";
import type { CityAnswer } from "@/lib/cityAnswer";

import { LivedItSection } from "@/components/landing/LivedItSection";
import HomeJsonLd from "@/components/landing/HomeJsonLd";
import { ManifesteSection } from "@/components/landing/ManifesteSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
/** Lot HOME11 (13/12/2026) : scènes du hero, usages, comment ça marche, affinité, faits. */
import { HERO_SCENES_CSS, HeroSceneTabs, HeroSceneVideos, HeroSecondaryScenes, sceneLayerClass, useHeroScenes, useHeroSeason } from "@/components/landing/HeroScenes";
import { HomeActivities } from "@/components/landing/HomeActivities";
/** Lot SAIS2 : pendant la saison, la photo prioritaire est celle de la saison, avec neige et congère. */
import { HERO_SEASON_SCENES, heroSeasonSrcSet } from "@/lib/heroSeasonScenes";
import { HeroSnow, HeroSnowdrift } from "@/components/season/HeroSnow";
import { LookSnowGround } from "@/components/look/LookDecor";
import { isLookOn } from "@/lib/lookPreview";
import { HomeChoose } from "@/components/landing/HomeChoose";
import { HOME_OWNER_SIGNUP, HOME_SITTER_SIGNUP } from "@/components/landing/homeCta";
import { HomeFacts } from "@/components/landing/HomeFacts";

import PublicHeader from "@/components/layout/PublicHeader";
import { useShellMode } from "@/components/layout/useShellMode";
import { useAuth } from "@/contexts/AuthContext";


import PublicFooter from "@/components/layout/PublicFooter";
// Lot P2b : constante légère, siteRoutes (22 Ko) reste hors de la page d'accueil.
// Pricing pivot : plus d'Offer JSON-LD tant que PRICING_IS_ACTIVE = false.
import { GrainOverlay } from "@/components/ui/GrainOverlay";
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

  // Compteurs de la communauté, en une phrase sous la vitrine (lot HOME14).
  // « Maisons gardées » et « animaux accompagnés » additionnent le vécu des
  // fondateurs et l'activité de la plateforme (décision de Jérémie, 03/08/2026).
  // Lot CPT1 : calcul unique partagé (supabase/functions/_shared/community-totals.js).
  const { houses: kpiMaisons, animals: kpiAnimaux } = communityTotals(publicStats);
  const kpiInscrits = publicStats?.total_inscrits ?? 0;
  const kpiMissions = publicStats?.missions_entraide ?? 0;
  // Lot HOME11 : le compteur des inscrits passe dans le hero ; la mention presse vit dans le pied de page (HOME13).
  const scenes = useHeroScenes();
  // Lot SAIS2 : pendant une saison, la scène 1 est la photo de la saison, chargée en priorité
  // (préchargement et #boot-hero d'index.html alignés sur les mêmes sources).
  const heroSeason = useHeroSeason();
  const firstSceneClass = scenes.active === 0 && scenes.previous === 0 ? "hero-scene is-active is-first" : sceneLayerClass(0, scenes.active, scenes.previous);
  const membersLabel = kpiInscrits > 0 ? kpiInscrits.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ") : null;


  // Lot P5 : le vrai hero est rendu, on retire le fond statique d'index.html
  // (avant PageMeta, donc avant prerenderReady).
  useLayoutEffect(() => {
    // Lot SSR-B : masque sans detacher, le noeud appartient au rendu React de la racine.
    const bootHero = document.getElementById("boot-hero");
    if (bootHero) { bootHero.style.display = "none"; bootHero.innerHTML = ""; }
  }, []);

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
      {/* ═══════════════ SECTION 1, HERO (lot HOME11 : surtitre H1, slogan, quatre scènes ; HOME14 : deux portes d'entrée) ═══════════════ */}
      <section data-taille="fixe" className="relative flex min-h-[max(calc(100svh-77px-92px),570px)] md:min-h-[max(calc(100svh-77px-128px),640px)] w-full items-start md:items-center overflow-hidden bg-foreground">
        {/* Scène 1 : la photo du lot HOME1, cadrée pour chaque format et chargée
            en priorité. Les scènes 2 à 4 se montent après le premier affichage. */}
        {heroSeason ? (
          <picture>
            <source media="(max-width: 767px)" type="image/webp" srcSet={heroSeasonSrcSet(heroSeason, "garde").portrait} sizes="100vw" />
            <source type="image/webp" srcSet={heroSeasonSrcSet(heroSeason, "garde").paysage} sizes="100vw" />
            <img
              src={heroSeasonSrcSet(heroSeason, "garde").src}
              alt={scenes.active === 0 ? HERO_SEASON_SCENES[heroSeason].garde.alt : ""}
              className={`${firstSceneClass} hero-photo-1 absolute inset-0 w-full h-full object-cover object-bottom md:object-center`}
              loading="eager"
              {...({ fetchpriority: "high" } as any)}
              width={1344}
              height={752}
              sizes="100vw"
              decoding="async"
              data-testid={`hero-season-${heroSeason}-garde`}
            />
          </picture>
        ) : (
        <picture>
          <source media="(max-width: 767px)" type="image/avif" srcSet="/hero-portrait-480.avif 480w, /hero-portrait-750.avif 750w, /hero-portrait-1080.avif 1080w" sizes="100vw" />
          <source media="(max-width: 767px)" type="image/webp" srcSet="/hero-portrait-480.webp 480w, /hero-portrait-750.webp 750w, /hero-portrait-1080.webp 1080w" sizes="100vw" />
          <source type="image/avif" srcSet="/hero-paysage-640.avif 640w, /hero-paysage-960.avif 960w, /hero-paysage-1280.avif 1280w, /hero-paysage-1920.avif 1920w" sizes="100vw" />
          <source type="image/webp" srcSet="/hero-paysage-640.webp 640w, /hero-paysage-960.webp 960w, /hero-paysage-1280.webp 1280w, /hero-paysage-1920.webp 1920w" sizes="100vw" />
          <img
            src="/hero-paysage-1280.webp"
            alt={scenes.active === 0 ? "Au coucher du soleil, des amis partagent un repas en terrasse devant un mas en pierre, un golden retriever et un chat au premier plan." : ""}
            className={`${firstSceneClass} hero-photo-1 absolute inset-0 w-full h-full object-cover object-top md:object-center`}
            loading="eager"
            {...({ fetchpriority: "high" } as any)}
            width={1920}
            height={1075}
            sizes="100vw"
            decoding="async"
          />
        </picture>
        )}
        <HeroSecondaryScenes state={scenes} />
        <HeroSceneVideos state={scenes} />
        {/* Voile : sombre sous le texte, clair sur la scène. Du haut vers le bas
            sur téléphone, de gauche à droite au-delà. Au-dessus des scènes. */}
        <div className="absolute inset-0 z-[3] bg-gradient-to-b from-black/80 via-black/60 via-45% to-black/25 to-65% md:hidden" />
        {/* Lot SAIS4 : les scènes d'hiver sont plus sombres que celles de toujours, le voile d'ordinateur s'allège pour que la photo se lise derrière le texte. */}
        {heroSeason ? (
          <div className="absolute inset-0 z-[3] hidden md:block bg-gradient-to-r from-black/85 via-black/55 via-45% to-black/10" />
        ) : (
          <div className="absolute inset-0 z-[3] hidden md:block bg-gradient-to-r from-black/95 via-black/75 via-45% to-black/25" />
        )}
        <GrainOverlay opacity={0.06} className="z-[3]" />
        {/* Lot SAIS2 : neige lente et congère peinte au bas du hero, pendant la saison. */}
        {heroSeason && <HeroSnow />}
        {/* Lot LIS1 : avec l'allure « pinceau », la neige du bas du hero est un sol peint qui se fond dans la page. */}
        {heroSeason && (isLookOn() ? <LookSnowGround /> : <HeroSnowdrift season={heroSeason} />)}

        <div className={`relative z-10 lp-wide pt-7 md:py-14 ${heroSeason ? "pb-16 md:pb-28" : "pb-6"}`}>
          <div className="w-full max-w-full md:max-w-[760px]">

            {/* Le H1 porte les mots recherchés, en surtitre discret ; le slogan reste en grand. */}
            <h1 className="mb-3 font-body text-xs md:text-[15px] font-semibold uppercase tracking-[0.12em] text-white leading-snug">
              {t("landing.hero.h1")}
            </h1>
            <p className="font-heading text-[clamp(34px,9.6vw,40px)] sm:text-5xl md:text-[60px] lg:text-[64px] font-bold text-white leading-[1.06] mb-3 md:max-w-[720px] text-balance">
              {t("landing.hero.title_main")}
            </p>
            <p className="font-heading italic text-xl md:text-[26px] leading-snug text-white/95">{t("landing.hero.subtitle")}</p>

            {/* Lot HOME14 : un seul bouton, pour l'annonce de garde (priorité produit), et un lien pour
                celles et ceux qui veulent garder ou aider ; puis la recherche de ville. */}
            <div className="mt-7 flex flex-col gap-5 md:mt-9 md:flex-row md:items-end md:gap-8 animate-hero-fade-up animation-delay-900">
              <div className="flex flex-col items-center gap-1 md:flex-none md:items-start">
                <Button
                  asChild
                  style={{ boxShadow: "0 6px 14px rgba(44,109,80,.24)" }}
                  className="h-14 w-full md:w-auto flex-none font-body text-lg font-semibold tracking-wide rounded-full px-8 sm:px-10 bg-primary text-primary-foreground hover:brightness-95 hover:scale-[1.03] transition-all duration-200 ring-2 ring-primary-foreground/10"
                >
                  <Link
                    to={isMember ? "/sits/create" : HOME_OWNER_SIGNUP}
                    onClick={() => { void trackEvent(isMember ? "cta_proprio_clicked" : "cta_signup_clicked", { metadata: isMember ? { location: "hero" } : { location: "hero", role: "owner", variant: storedHomeVariant() } }); }}
                  >
                    {isMember ? t("landing.hero.cta_owner") : t("landing.hero.cta_visitor_owner")}
                  </Link>
                </Button>
                <Link
                  to={isMember ? "/annonces" : HOME_SITTER_SIGNUP}
                  onClick={() => { if (!isMember) void trackEvent("cta_signup_clicked", { metadata: { location: "hero_link", role: "sitter", variant: storedHomeVariant() } }); }}
                  className="inline-flex min-h-11 items-center font-body text-base md:text-[17px] font-semibold text-white underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  {isMember ? t("landing.hero.cta_member_search") : t("landing.hero.cta_visitor_sitter")}
                </Link>
              </div>
              <div className="min-w-0 md:max-w-[400px] md:flex-1">
                <p className="font-body text-[15px] font-semibold text-white">{t("landing.hero.nearby_title")}</p>
                <HomeProximitySearch onLocated={(origin, answer) => { setHomeOrigin(origin); setCityAnswer(answer); }} />
              </div>
            </div>

            {/* Lot HOME11c : la ligne garde sa place avant l'arrivée du compteur,
                le hero ne grandit plus après le premier affichage. */}
            <p
              aria-hidden={membersLabel ? undefined : true}
              data-testid="hero-members"
              className={`mt-5 md:mt-7 flex flex-wrap items-baseline gap-x-2.5 md:gap-x-3 text-white ${membersLabel ? "animate-hero-fade-up animation-delay-700" : "invisible"}`}
            >
              <span className="font-heading text-[26px] md:text-[30px] font-bold leading-none lining-nums tabular-nums">{membersLabel ?? "0 000"}</span>
              <span className="font-body text-[15px] md:text-[17px] font-medium">membres inscrits, partout en France</span>
            </p>
          </div>
          <HeroSceneTabs state={scenes} />
        </div>
      </section>

      {/* Lot VILLE1 : la réponse de la ville, après une recherche seulement. */}
      {cityAnswer && homeOrigin && (
        <Suspense fallback={null}>
          <CityAnswerSection answer={cityAnswer} lat={homeOrigin.lat} lng={homeOrigin.lng} isMember={isMember} />
        </Suspense>
      )}

      {/* ═══════════════ EN CE MOMENT : trois maisons, l'entraide, les sorties et les compteurs (lot HOME14) ═══════════════ */}
      <LiveListingsStrip origin={homeOrigin} profileOrigin={profileOrigin} isAuthenticated={isAuthenticated} totals={{ houses: kpiMaisons, animals: kpiAnimaux, missions: kpiMissions }} />

      {/* ═══════════════ LES QUATRE USAGES ═══════════════ */}
      <HomeActivities />

      {/* ═══════════════ VOUS CHOISISSEZ : trois étapes et un exemple d'affinité ═══════════════ */}
      <HomeChoose />

      <LivedItSection />

      {/* ═══════════════ NOTRE HISTOIRE ═══════════════ */}
      <ManifesteSection />

      {/* ═══════════════ GUARDIENS EN BREF ═══════════════ */}
      <HomeFacts />

      {/* ═══════════════ APPEL FINAL ═══════════════ */}
      <FinalCtaSection />

      </main>

      <PublicFooter />

      {/* Lot VILLE1 : la réponse de la ville pose déjà la question de la bulle, qui recouvrirait son bouton. */}
      {!isMember && !isAuthenticated && !authLoading && !cityAnswer && <AlmaBulle />}

      {/* Hero animation keyframes */}
      <style>{`
        @keyframes heroFadeUp {
          from { opacity: 0; transform: translate3d(0, 6px, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .animate-hero-fade-up { animation: heroFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .animation-delay-400 { animation-delay: 0.08s; }
        .animation-delay-700 { animation-delay: 0.18s; }
        .animation-delay-900 { animation-delay: 0.28s; }
        @media (prefers-reduced-motion: reduce) {
          .animate-hero-fade-up { animation: none !important; opacity: 1 !important; transform: none !important; }
        }
        ${HERO_SCENES_CSS}
      `}</style>
 </div>
 );
};

export default Landing;
