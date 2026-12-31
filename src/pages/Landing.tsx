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
import { HomeActivities } from "@/components/landing/HomeActivities";
/** Lot SAIS2 : pendant la saison, la photo prioritaire est celle de la saison, avec neige et congère. */
import { HERO_SEASON_SCENES, heroSeasonSrcSet } from "@/lib/heroSeasonScenes";
import { HeroSnow, HeroSnowdrift } from "@/components/season/HeroSnow";
import { currentDressing } from "@/lib/seasonDressing";
import { LookSnowGround } from "@/components/look/LookDecor";
import { isLookOn } from "@/lib/lookPreview";
import { HomeGroups } from "@/components/landing/HomeGroups";
import { HomeChoose } from "@/components/landing/HomeChoose";
import { HOME_OWNER_SIGNUP } from "@/components/landing/homeCta";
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

  // « Maisons gardées » additionne le vécu des fondateurs et l'activité de la plateforme
  // (décision de Jérémie, 03/08/2026), par le calcul partagé du lot CPT1.
  const { houses } = communityTotals(publicStats);
  const members = publicStats?.total_inscrits ?? 0;
  const count = (n: number) => n.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ");
  const countLabel = members > 0 ? `${count(members)} membres, ${count(houses)} maisons gardées` : null;
  // Lot HOME17 : une seule scène, celle de la saison, préchargée et peinte par #boot-hero.
  const [heroSeason] = useState(() => currentDressing());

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
      {/* ═══════════════ SECTION 1, HERO (lot HOME17 : une scène, un bouton, « Qui est autour de vous ? ») ═══════════════ */}
      <section data-taille="fixe" className="relative flex min-h-[max(calc(100svh-77px-92px),570px)] md:min-h-[max(calc(100svh-77px-128px),640px)] w-full items-start md:items-center overflow-hidden bg-foreground">
        {/* La photo du lot HOME1, cadrée pour chaque format et chargée en priorité. */}
        {heroSeason ? (
          <picture>
            <source media="(max-width: 767px)" type="image/webp" srcSet={heroSeasonSrcSet(heroSeason, "garde").portrait} sizes="100vw" />
            <source type="image/webp" srcSet={heroSeasonSrcSet(heroSeason, "garde").paysage} sizes="100vw" />
            <img
              src={heroSeasonSrcSet(heroSeason, "garde").src}
              alt={HERO_SEASON_SCENES[heroSeason].garde.alt}
              className="hero-photo-1 absolute inset-0 w-full h-full object-cover object-bottom md:object-center"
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
            alt="Au coucher du soleil, des amis partagent un repas en terrasse devant un mas en pierre, un golden retriever et un chat au premier plan."
            className="hero-photo-1 absolute inset-0 w-full h-full object-cover object-top md:object-center"
            loading="eager"
            {...({ fetchpriority: "high" } as any)}
            width={1920}
            height={1075}
            sizes="100vw"
            decoding="async"
          />
        </picture>
        )}
        {/* Voile : sombre sous le texte, clair sur la scène. Du haut vers le bas
            sur téléphone, de gauche à droite au-delà. */}
        <div className="absolute inset-0 z-[3] bg-gradient-to-b from-black/80 via-black/60 via-45% to-black/25 to-65% md:hidden" />
        {/* Au téléphone, les compteurs sont en bas de la photo : un voile court les garde lisibles. */}
        <div className="absolute inset-x-0 bottom-0 z-[3] h-56 bg-gradient-to-t from-black/80 to-transparent md:hidden" />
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

        <div className={`relative z-10 lp-wide flex flex-col self-stretch pt-6 md:self-center md:py-14 ${heroSeason ? "pb-[76px] md:pb-28" : "pb-6"}`}>
            {/* Le H1 porte les mots recherchés, en surtitre discret ; le slogan reste en grand. */}
            <h1 className="mb-2.5 font-body text-[15px] font-medium leading-snug text-white md:mb-3.5 md:text-base">
              {t("landing.hero.h1")}
            </h1>
            <p className="font-heading text-[clamp(34px,9.6vw,40px)] sm:text-5xl md:text-[60px] lg:text-[68px] font-bold text-white leading-[1.05] md:max-w-[660px] text-balance">
              {t("landing.hero.title_main")}
            </p>
            <p className="mt-3 max-w-[520px] font-body text-lg leading-snug text-white md:mt-[18px] md:text-xl">{t("landing.hero.subtitle")}</p>

            {/* Un seul bouton, pour l'annonce de garde (priorité produit), puis la ville, pour tout le monde. */}
            <div className="mt-4 animate-hero-fade-up md:mt-7">
              <Button
                asChild
                className="h-14 w-full flex-none rounded-full bg-primary px-8 font-body text-lg font-semibold text-primary-foreground md:w-auto md:px-11"
              >
                <Link
                  to={isMember ? "/sits/create" : HOME_OWNER_SIGNUP}
                  onClick={() => { void trackEvent(isMember ? "cta_proprio_clicked" : "cta_signup_clicked", { metadata: isMember ? { location: "hero" } : { location: "hero", role: "owner", variant: storedHomeVariant() } }); }}
                >
                  {isMember ? t("landing.hero.cta_owner") : t("landing.hero.cta_visitor_owner")}
                </Link>
              </Button>
            </div>
            <HomeProximitySearch label={t("landing.hero.nearby_title")} onLocated={(origin, answer) => { setHomeOrigin(origin); setCityAnswer(answer); }} />

            {/* La ligne garde sa place avant l'arrivée du compteur : le hero ne grandit plus après le premier affichage. */}
            <p data-testid="hero-members" className="mt-auto pt-6 font-body text-base leading-snug text-white">
              <strong aria-hidden={countLabel ? undefined : true} className={`block font-semibold tabular-nums ${countLabel ? "" : "invisible"}`}>{countLabel ?? "0 000 membres, 00 maisons gardées"}</strong>
              Gratuit, partout en France
            </p>
        </div>
      </section>

      {/* Lot VILLE1 : la réponse de la ville, après une recherche seulement. */}
      {cityAnswer && homeOrigin && (
        <Suspense fallback={null}>
          <CityAnswerSection answer={cityAnswer} lat={homeOrigin.lat} lng={homeOrigin.lng} isMember={isMember} />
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

      {/* Hero animation keyframes */}
      <style>{`
        @keyframes heroFadeUp {
          from { opacity: 0; transform: translate3d(0, 6px, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .animate-hero-fade-up { animation: heroFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .animate-hero-fade-up { animation: none !important; opacity: 1 !important; transform: none !important; }
        }
        .hero-photo-1 { filter: sepia(.1) saturate(.92) contrast(1.04); }
      `}</style>
 </div>
 );
};

export default Landing;
