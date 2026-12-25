import { Suspense, useEffect, useLayoutEffect, useState } from "react";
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

import { ServiceAfterServiceSection } from "@/components/landing/ServiceAfterServiceSection";
import { HomeProximitySearch, type HomeOrigin } from "@/components/landing/HomeProximitySearch";

import { LivedItSection } from "@/components/landing/LivedItSection";
import HomeJsonLd from "@/components/landing/HomeJsonLd";
import { ManifesteSection } from "@/components/landing/ManifesteSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
/** Lot HOME11 (13/12/2026) : scènes du hero, usages, comment ça marche, affinité, faits. */
import { HERO_SCENES, HERO_SCENES_CSS, HeroScenePhrase, HeroSceneTabs, HeroSceneVideos, HeroSecondaryScenes, sceneLayerClass, useHeroScenes, useHeroSeason } from "@/components/landing/HeroScenes";
import { HomeActivities } from "@/components/landing/HomeActivities";
/** Lot SAIS2 : pendant la saison, la photo prioritaire est celle de la saison, avec neige et congère. */
import { HERO_SEASON_SCENES, heroSeasonSrcSet } from "@/lib/heroSeasonScenes";
import { HeroSnow, HeroSnowdrift } from "@/components/season/HeroSnow";
import { LookSnowGround } from "@/components/look/LookDecor";
import { isLookOn } from "@/lib/lookPreview";
import { dropHomeVariant, isForcedVariant, shownHomeVariant, shownHomeWording, type HomeVariant, type HomeWording } from "@/lib/homeVariant";
import { VISITOR_PREP_FLAG, VISITOR_PREP_PATH } from "@/lib/visitorPrep";
import { homeInvite, sceneStart, type PrepStart } from "@/lib/homeInvite";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import AlmaPill from "@/components/visitor/AlmaPill";
import almaPeek from "@/assets/aquarelles/alma-penchee-264.webp";
import { HomeHowItWorks } from "@/components/landing/HomeHowItWorks";
import { AffinityMatchSection } from "@/components/landing/AffinityMatchSection";
import { HomeFacts } from "@/components/landing/HomeFacts";

import PublicHeader from "@/components/layout/PublicHeader";
import { useShellMode } from "@/components/layout/useShellMode";
import { useAuth } from "@/contexts/AuthContext";


import PublicFooter from "@/components/layout/PublicFooter";
// Lot P2b : constante légère, siteRoutes (22 Ko) reste hors de la page d'accueil.
// Pricing pivot : plus d'Offer JSON-LD tant que PRICING_IS_ACTIVE = false.
import { GrainOverlay } from "@/components/ui/GrainOverlay";
import { Button } from "@/components/ui/button";
















// Colonnes de la bande de chiffres : deux sur téléphone, autant que de
// compteurs affichés au-delà. Classes littérales pour que Tailwind les voie.
const KPI_BAND_COLS = [
  "grid-cols-2",
  "grid-cols-1 sm:grid-cols-1",
  "grid-cols-2 sm:grid-cols-2",
  "grid-cols-2 sm:grid-cols-3",
  "grid-cols-2 sm:grid-cols-4",
];

/** Lot ALM12 : la conversation d'Alma, chargée au premier toucher. */
const loadAlmaPrep = () => import("@/components/visitor/AlmaPrepSheet");
const AlmaPrepSheet = lazy(loadAlmaPrep, "AlmaPrepSheet");

const Landing = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const shellMode = useShellMode();
  const { isAuthenticated, user } = useAuth();
  // Session vérifiée et profil chargé : on ne propose plus de créer un compte
  // à quelqu'un qui en a déjà un, on propose son action principale.
  const isMember = shellMode === "app";
  // Lots ALM11, ALM12 : l'entrée est choisie par la feuille de style avant l'affichage, le geste suit après la reprise de la page.
  const [variant, setVariant] = useState<HomeVariant>("aucune");
  const [wording, setWording] = useState<HomeWording>("image");
  const [almaStart, setAlmaStart] = useState<PrepStart | null>(null);
  const [almaOpen, setAlmaOpen] = useState(false);
  useEffect(() => { setVariant(shownHomeVariant()); setWording(shownHomeWording()); }, []);
  const almaFlag = useFeatureFlag(VISITOR_PREP_FLAG);
  useEffect(() => {
    if (almaFlag.loading || almaFlag.enabled || isForcedVariant(window.location.search)) return;
    dropHomeVariant();
    setVariant("aucune");
  }, [almaFlag.loading, almaFlag.enabled]);
  useEffect(() => {
    if (isMember) return;
    try {
      if (sessionStorage.getItem("guardiens_home_entree_vue")) return;
      sessionStorage.setItem("guardiens_home_entree_vue", "1");
    } catch { return; }
    void trackEvent("home_variant_seen", { source: "/", metadata: { variant: shownHomeVariant(), wording: shownHomeWording() } });
  }, [isMember]);
  const { data: publicStats } = usePublicStats();
  const [homeOrigin, setHomeOrigin] = useState<HomeOrigin | null>(null);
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

  // Bande chiffres sous le hero : quatre compteurs dynamiques. "Maisons
  // gardées" (37) et "animaux accompagnés" (234) additionnent l'historique
  // personnel des fondateurs (raconté dans Notre histoire et la carte
  // piliers) et l'activité réelle de la plateforme. Décision produit
  // confirmée par Jérémie le 03/08/2026 : partir de ce socle vécu et cumuler
  // par-dessus au fur et à mesure que la plateforme grandit. "Inscrits" et
  // "missions d'entraide" restent des compteurs plateforme purs, sans offset.
  // Rétablissement des quatre compteurs le 06/09/2026.
  // Lot CPT1 : calcul unique partagé (supabase/functions/_shared/community-totals.js).
  const { houses: kpiMaisons, animals: kpiAnimaux } = communityTotals(publicStats);
  const kpiInscrits = publicStats?.total_inscrits ?? 0;
  const kpiMissions = publicStats?.missions_entraide ?? 0;
  // Les quatre compteurs de la bande, dans l'ordre d'origine, avec leurs
  // conditions d'affichage d'origine : ils remplissent une grille de colonnes
  // égales, et le nombre de colonnes suit le nombre de compteurs réellement
  // affichés pour que la bande reste symétrique.
  const kpiBand = [
    { key: "houses", value: kpiMaisons, label: t("landing.hero.kpi_houses"), shown: kpiMaisons > 0 },
    { key: "animals", value: kpiAnimaux, label: t("landing.hero.kpi_animals"), shown: kpiAnimaux >= 10 },
    { key: "missions", value: kpiMissions, label: t("landing.hero.kpi_missions"), shown: kpiMissions > 0 },
  ].filter((kpi) => kpi.shown);
  // Lot HOME11 : le compteur des inscrits passe dans le hero ; la mention presse vit dans le pied de page (HOME13).
  const scenes = useHeroScenes();
  // Lot SAIS2 : pendant une saison, la scène 1 est la photo de la saison, chargée en priorité
  // (préchargement et #boot-hero d'index.html alignés sur les mêmes sources).
  const heroSeason = useHeroSeason();
  const firstSceneClass = scenes.active === 0 && scenes.previous === 0 ? "hero-scene is-active is-first" : sceneLayerClass(0, scenes.active, scenes.previous);
  const winter = heroSeason === "hiver";
  const scene = HERO_SCENES[scenes.active].key;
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
      {/* ═══════════════ SECTION 1, HERO (lot HOME11 : surtitre H1, slogan, quatre scènes) ═══════════════ */}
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

        <div className={`relative z-10 lp-wide pt-7 md:py-14 ${heroSeason ? "pb-16" : "pb-6"}`}>
          <div className="w-full max-w-full md:max-w-[760px]" data-hero-copy={isMember ? undefined : ""}>

            {/* Le H1 porte les mots recherchés, en surtitre discret ; le slogan reste en grand. */}
            <h1 className="mb-3 font-body text-xs md:text-[15px] font-semibold uppercase tracking-[0.12em] text-white leading-snug">
              {t("landing.hero.h1")}
            </h1>
            <p className="font-heading text-[clamp(30px,8.4vw,40px)] sm:text-5xl md:text-[60px] lg:text-[64px] font-bold text-white leading-[1.06] mb-2 text-balance">
              {/* Lot SAIS4 : « il y a » reste sur une même ligne à l'ordinateur (la coupe « il y / a toujours » s'y lisait mal). */}
              {(() => {
                const title = t("landing.hero.title_main");
                const at = title.indexOf("il y a");
                if (at < 0) return title;
                return <>{title.slice(0, at)}<span className="md:whitespace-nowrap">il y a</span>{title.slice(at + 6)}</>;
              })()}
            </p>
            <HeroScenePhrase state={scenes} />

            {/* Lot HOME11c : la ligne garde sa place avant l'arrivée du compteur,
                le hero ne grandit plus après le premier affichage. */}
            <p
              aria-hidden={membersLabel ? undefined : true}
              data-testid="hero-members"
              data-hero-members
              className={`mt-3 flex flex-wrap items-baseline gap-x-2.5 md:gap-x-3 text-white ${membersLabel ? "animate-hero-fade-up animation-delay-700" : "invisible"}`}
            >
              <span className="font-heading text-[28px] md:text-[54px] font-bold leading-none lining-nums tabular-nums">{membersLabel ?? "0 000"}</span>
              <span className="font-body text-[15px] md:text-[17px] font-medium">membres inscrits, partout en France</span>
            </p>

            {/* Lot HOME1 : un seul bouton (le choix du rôle se fait à
                l'inscription), puis la recherche de ville, côte à côte à l'ordinateur. */}
            <div data-hero-actions className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:gap-7 animate-hero-fade-up animation-delay-900">
              <div data-hero-cta className="relative w-full md:w-auto flex-none">
              <Button
                asChild
                style={{ boxShadow: "0 6px 14px rgba(44,109,80,.24)" }}
                className="h-14 w-full md:w-auto font-body text-lg font-semibold tracking-wide rounded-full px-8 sm:px-10 bg-primary text-primary-foreground hover:brightness-95 hover:scale-[1.03] transition-all duration-200 ring-2 ring-primary-foreground/10"
              >
                <Link
                  to={isMember ? "/sits/create" : variant === "heros" ? VISITOR_PREP_PATH : "/inscription"}
                  onPointerEnter={() => { if (variant === "heros") void loadAlmaPrep(); }}
                  onClick={(event) => {
                    void trackEvent(isMember ? "cta_proprio_clicked" : "cta_signup_clicked", { metadata: isMember ? { location: "hero" } : { location: "hero", variant, wording, scene } });
                    if (isMember || variant !== "heros" || event.metaKey || event.ctrlKey) return;
                    event.preventDefault();
                    setAlmaStart(sceneStart(scene, winter));
                    setAlmaOpen(true);
                  }}
                >
                  {isMember ? t("landing.hero.cta_owner") : <><span data-hv="a">{t("landing.hero.cta_signup")}</span><span data-hv="b"><span data-ht="image">{homeInvite(scene, "image", winter)}</span><span data-ht="envie">{homeInvite(scene, "envie", winter)}</span></span></>}
                </Link>
              </Button>
              {/* Alma, peinte, les pattes sur le bouton : visible seulement dans la version « heros ». */}
              {!isMember && <img data-hv="b" src={almaPeek} alt="Alma, la petite chienne de Guardiens" width={264} height={254} loading="lazy" decoding="async" className="pointer-events-none absolute right-[26px] top-0 h-auto w-[84px]" />}
              </div>
              <div data-hero-city className="min-w-0 md:max-w-[400px] md:flex-1">
                <p className="font-body text-[15px] font-semibold text-white">{t("landing.hero.nearby_title")}</p>
                <HomeProximitySearch onLocated={setHomeOrigin} />
              </div>
            </div>
          </div>
          <HeroSceneTabs state={scenes} />
        </div>
      </section>

       {/* ═══════════════ BANDE CHIFFRES (hors hero, fond crème) ═══════════════
           Lot HOME11 : maisons gardées, animaux accompagnés (socle fondateurs
           inclus dans les deux) et coups de main publiés ; les inscrits
           passent dans le hero. */}
        {kpiBand.length > 0 && (
           <section data-look-after-hero className="relative overflow-hidden bg-accent border-b border-border/60">
             {/* Grain de papier à 4 % sur le grand aplat crème. */}
             <GrainOverlay />
             <div className="relative lp-wide py-4 md:py-5">
              <dl className={`grid gap-x-6 gap-y-4 text-center md:gap-x-8 ${KPI_BAND_COLS[kpiBand.length] ?? KPI_BAND_COLS[4]}`}>
                {kpiBand.map((kpi) => (
                  <div key={kpi.key} className="flex flex-col items-center">
                    <dd className="font-heading text-2xl md:text-3xl font-bold text-foreground lining-nums tabular-nums leading-none">{kpi.value}</dd>
                    <dt className="font-body text-[11px] uppercase tracking-[0.16em] text-muted-foreground mt-1">{kpi.label}</dt>
                  </div>
                ))}
              </dl>
            </div>
         </section>
       )}

      {/* ═══════════════ LES QUATRE USAGES (lot HOME11) ═══════════════ */}
      <HomeActivities />

      {/* ═══════════════ ANNONCES DISPONIBLES (preuve vivante, six annonces) ═══════════════ */}
       <LiveListingsStrip origin={homeOrigin} profileOrigin={profileOrigin} isAuthenticated={isAuthenticated} />

      {/* ═══════════════ COMMENT ÇA MARCHE, en trois lignes (lot HOME11) ═══════════════ */}
      <HomeHowItWorks />

      {/* ═══════════════ VOUS CHOISISSEZ : l'affinité critère par critère (lot HOME11) ═══════════════ */}
      <AffinityMatchSection />

      <LivedItSection />

      <ServiceAfterServiceSection />

      {/* ═══════════════ NOTRE HISTOIRE : version courte du manifeste (lot HOME8) ═══════════════ */}
      <ManifesteSection />

      {/* ═══════════════ GUARDIENS EN BREF : faits courts et datés (lot HOME11) ═══════════════ */}
      <HomeFacts members={kpiInscrits} />

      {/* ═══════════════ APPEL FINAL ═══════════════ */}
      <FinalCtaSection />

      </main>

      <PublicFooter />

      {!isMember && almaOpen && <Suspense fallback={null}><AlmaPrepSheet open onOpenChange={setAlmaOpen} start={almaStart} city={homeOrigin?.city ?? ""} entry="heros" /></Suspense>}
      {variant === "pastille" && !isMember && <AlmaPill label={homeInvite(scene, wording, winter)} start={sceneStart(scene, winter)} city={homeOrigin?.city ?? ""} />}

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
