// Page publique éditoriale, toutes les annonces de garde ouvertes.
// Réutilise le moteur de recherche complet (SearchSitter), filtres,
// département/ville/critères + carte live, mais dans un shell public
// (header + footer), sans la sidebar dashboard.
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { handOverListingsSeed, useListingsSeed } from "@/lib/listingsSeed";
import { BOOT_VISIBLE, bootCardHtml, buildBootModel } from "@/boot/bootListingsView";
import { itemListPlace, itemListSpecies } from "@/lib/itemListFacts";
import { parisTodayIso } from "@/lib/sitSearchRules";
import { Link, useSearchParams } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { useMyProfile } from "@/lib/myProfile";
import OnlineTypes from "@/components/listings/OnlineTypes";
import AlsoNearby from "@/components/listings/AlsoNearby";
import { useTranslation } from "@/i18n/react";
import PageMeta from "@/components/PageMeta";
import PublicHeader from "@/components/layout/PublicHeader";
import PublicFooter from "@/components/layout/PublicFooter";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { supabase } from "@/integrations/supabase/client";
import { applyOpenPublicSitFilter, PUBLIC_OPEN_SITS } from "@/lib/publicOpenSits";
import { isSitRichEnough } from "@/lib/sitIndexability";
import { fetchIntlOpenSits } from "@/lib/intlSitSearch";
import { endBootListings, takeBootListingsCounts } from "@/lib/listingsPrefetch";
import type { ShownListState } from "@/components/search/SearchSitter";
import InternationalShowcase from "@/components/listings/InternationalShowcase";
import PastListingsSection from "@/components/listings/PastListingsSection";
import { publishedThisWeekCount } from "@/lib/listingsWeek";
import { itemListDescription } from "@/lib/itemListFacts";
import SearchSeoFooter, { SEARCH_FAQ } from "@/components/search/SearchSeoFooter";

const SearchSitter = lazyWithRetry(
  () => import("@/components/search/SearchSitter"),
  "SearchSitter",
);

const CANONICAL = "https://guardiens.fr/annonces";

export default function PublicListings() {
  const { t, i18n } = useTranslation();
  // État courant des cartes réellement rendues par SearchSitter (chargement,
  // erreur, ou liste). ItemList construite depuis ces cartes, mise à jour à
  // chaque changement (Voir plus, filtres) ; retirée si vide ou en erreur.
  // Prérendu : « prête » seulement hors chargement. Callback stable.
  const [listState, setListState] = useState<ShownListState | null>(null);
  const onListChange = useCallback((s: ShownListState) => setListState(s), []);
  const listError = listState?.status === "error";
  // Lot MEN1 : la ville choisie dans la recherche (?ville=), sinon le profil du membre.
  const { user } = useAuth();
  const { data: profile } = useMyProfile(user?.id);
  const [params] = useSearchParams();
  const city = params.get("ville")?.trim() || null;
  const home = typeof profile?.latitude === "number" && typeof profile?.longitude === "number" ? { lat: profile.latitude, lng: profile.longitude } : null;
  const alsoNearby = <AlsoNearby city={city} home={home} member={!!user} />;
  // Aucune garde là où l'on cherche : le bloc passe sous la recherche, avant tout le reste.
  const noSit = listState?.status === "ready" && listState.items.length === 0;
  // Lot SSR-D (20/12/2026) : annonces lues par le serveur. Tant que la recherche du navigateur
  // n'a pas rendu ses cartes, la page montre celles-ci (cartes, compteurs, ItemList) : le HTML
  // servi porte la liste, pour un moteur comme pour un visiteur.
  const { seed, readAt } = useListingsSeed();
  const seedModel = useMemo(() => (seed ? buildBootModel(seed, parisTodayIso()) : null), [seed]);
  const seedPending = !listState || listState.status === "loading";
  const seedShown = useMemo(() => (seedModel?.active ?? []).slice(0, BOOT_VISIBLE), [seedModel]);
  const seedCardsHtml = useMemo(() => {
    if (seedShown.length === 0) return undefined;
    const today = parisTodayIso();
    return seedShown.map((s, i) => bootCardHtml(s, i, today)).join("");
  }, [seedShown]);
  const seedItems = useMemo<ShownListState["items"]>(
    () => seedShown.map((s: any) => ({ id: s.id, path: `/annonces/${encodeURIComponent(s.slug || s.id)}`, title: s.title ?? null, place: itemListPlace(s), species: itemListSpecies(s) })),
    [seedShown],
  );
  // Remise à la recherche avant sa première lecture (elle part dans un effet, après ce rendu).
  useState(() => handOverListingsSeed(seed, readAt));
  const shownAll = listState?.status === "ready" ? listState.items : seedPending ? seedItems : [];
  // Lot RCH10 (30/11/2026) : l'ItemList ne cite que les fiches indexables, même
  // règle de richesse que la fiche et le sitemap (src/lib/sitIndexability) :
  // une fiche en noindex citée dans la liste envoyait un signal contradictoire.
  // null = lecture en cours ; en cas d'échec, la liste reste entière.
  const shownIdsKey = shownAll.map((s) => s.id ?? "").join(",");
  // Lot SSR-D : lecture par useQuery, le serveur l'exécute aussi (ItemList dans le HTML).
  const { data: richIds } = useQuery({
    queryKey: ["annonces-rich", shownIdsKey],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<string[]> => {
      const ids = shownAll.map((s) => s.id).filter((v): v is string => !!v);
      if (ids.length === 0) return [];
      try {
        const { data, error } = await supabase
          .from("sits")
          .select("id, title, owner_message, daily_routine, specific_expectations")
          .in("id", ids);
        if (error) throw error;
        return (data || []).filter((r: any) => isSitRichEnough(r)).map((r: any) => r.id as string);
      } catch {
        return ids; // liste entière
      }
    },
  });
  const rich = useMemo(() => (richIds ? { key: shownIdsKey, ids: new Set(richIds) } : null), [richIds, shownIdsKey]);
  // La liste n'est prête qu'avec le tri de richesse de ces cartes-là, jamais
  // celui d'une liste précédente (prérendu).
  const richCurrent = rich && rich.key === shownIdsKey ? rich.ids : null;
  const shown = richCurrent ? shownAll.filter((s) => !s.id || richCurrent.has(s.id)) : [];
  const listReady = !!listState && listState.status !== "loading" && (listState.status === "error" || richCurrent !== null);
  // undefined = compte en cours : la pastille mobile garde sa place (aucun
  // saut de la page à son arrivée, lot perf 4).
  // Lot perf 4 : compteurs du premier affichage, s'il a eu lieu (visiteur).
  const [bootCounts] = useState(() => takeBootListingsCounts());
  const [intlCount, setIntlCount] = useState<number | null | undefined>(bootCounts?.intlCount ?? seedModel?.intlCount);
  const intlPending = intlCount === undefined;
  const [openCount, setOpenCount] = useState<number>(bootCounts?.openCount ?? seedModel?.openCount ?? 0);
  const [citiesCount, setCitiesCount] = useState<number>(bootCounts?.citiesCount ?? seedModel?.citiesCount ?? 0);
  // Lot RCH7 : ouvertes publiées depuis 7 jours (surtitre).
  const [weekCount, setWeekCount] = useState<number>(bootCounts?.weekCount ?? seedModel?.weekCount ?? 0);

  const TITLE = t("public_listings.meta_title");
  const DESCRIPTION = t("public_listings.meta_description");
  const BREADCRUMB_HOME = t("breadcrumb.home", { defaultValue: "Accueil" });
  const BREADCRUMB_LISTINGS = t("nav.listings", { defaultValue: "Annonces de garde" });

  const BASE_JSONLD = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: TITLE,
      description: DESCRIPTION,
      url: CANONICAL,
      inLanguage: i18n.language,
      isPartOf: { "@type": "WebSite", name: "Guardiens", url: "https://guardiens.fr" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: BREADCRUMB_HOME, item: "https://guardiens.fr/" },
        { "@type": "ListItem", position: 2, name: BREADCRUMB_LISTINGS, item: CANONICAL },
      ],
    },
    // Lot RCH2 (14/11/2026) : la FAQ visible de /annonces est balisée ici ;
    // elle n'existait que sur /search, en noindex.
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: SEARCH_FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  // Lot perf 4 : quitter la page retire le premier affichage posé avant le code.
  useEffect(() => () => endBootListings(), []);

  // Compte les annonces hors France pour piloter l'indicateur "radar".
  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Lot L2 : moteur international partagé (lieu du propriétaire).
      let count: number | null = 0;
      try { count = (await fetchIntlOpenSits()).length; } catch (e) { console.error("[PublicListings] annonces hors France", e); count = null; }
      if (!cancelled) setIntlCount(count);
    })();
    return () => { cancelled = true; };
  }, []);

  // Proof number hero : nombre d'annonces RÉELLEMENT ouvertes (publiées,
  // acceptant des candidatures, non expirées) + nombre de villes distinctes.
  // Doit rester aligné avec ce que voit le visiteur dans la liste.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Lot L1 : ouvertes en France (FR strict), même population que la liste.
      // Lot RGPD2 : vue publique, même règle d'annonce ouverte.
      const { data, count } = await applyOpenPublicSitFilter(
        supabase.from(PUBLIC_OPEN_SITS as any).select("city, published_at", { count: "exact" }) as any,
      ).eq("country", "FR");
      if (cancelled) return;
      setOpenCount(count || 0);
      const cities = new Set(
        (data || [])
          .map((r: any) => (r.city || "").trim().toLowerCase())
          .filter(Boolean),
      );
      setCitiesCount(cities.size);
      setWeekCount(publishedThisWeekCount(data || []));
    })();
    return () => { cancelled = true; };
  }, []);

  const itemListLd = shown.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: TITLE,
    url: CANONICAL,
    numberOfItems: shown.length,
    // Chemin identique au lien de la carte (sitPath, calculé par SearchSitter).
    itemListElement: shown.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://guardiens.fr${s.path}`,
      name: s.title || BREADCRUMB_LISTINGS,
      // Lot RCH7 : animaux et commune de la garde, lisibles par les moteurs.
      ...(itemListDescription(s) ? { description: itemListDescription(s) } : {}),
    })),
  } : null;
  const jsonld = itemListLd ? [...BASE_JSONLD, itemListLd] : BASE_JSONLD;
  const intlLabel = intlCount == null ? "Voir les annonces hors France" : t("public_listings.intl_count", { count: intlCount, defaultValue: `${intlCount} listings outside France` });
  // Eyebrow : on n'affiche le compteur de villes que s'il a un signal réel
  // (>= 2). « 1 ville » est un faux signal qui décrédibilise la promesse.
  const eyebrowDynamic = openCount > 0
    ? t("public_listings.eyebrow_stats", {
        count: openCount,
        cities: citiesCount >= 2
          ? t("public_listings.cities_count", { count: citiesCount })
          : t("public_listings.all_france"),
        fresh: weekCount > 0
          ? t("public_listings.week_count", { count: weekCount })
          : t("public_listings.fresh_daily"),
      })
    : t("public_listings.eyebrow");


  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {listError ? (
        // Panne de la recherche : 503 déclaré, noindex, sans canonical. Une
        // liste vide reste une page normale. Un 5xx émis par le Worker lui-même
        // n'est pas couvert ici.
        <PageMeta title={TITLE} description={DESCRIPTION} path="/annonces" noindex statusCode={503} noCanonical />
      ) : (
        <PageMeta
          title={TITLE}
          description={DESCRIPTION}
          path="/annonces"
          canonical={CANONICAL}
          jsonLd={jsonld}
          ready={listReady}
        />
      )}

      <PublicHeader />

      <main id="main-content" className="flex-1 min-w-0 min-h-[100dvh]" role="main">
        <section className="max-w-6xl mx-auto px-4 md:px-6 pt-8 md:pt-14 pb-5 md:pb-8" data-look-listings-head>
          <p className="text-xs font-body font-semibold tracking-widest uppercase text-primary/60 mb-4 md:mb-5" data-look-hide-phone>
            {eyebrowDynamic}
          </p>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 md:gap-8">
            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold leading-tight text-foreground tracking-tight max-w-3xl [text-wrap:balance]">
              {t("public_listings.h1")}
            </h1>
            <nav aria-label="Liens annexes" className="hidden md:flex flex-wrap items-center gap-x-5 gap-y-1 text-sm shrink-0">
              <Link
                to="/guides"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {t("public_listings.local_guides")}
              </Link>
              <Link
                to="/tarifs"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {t("public_listings.pricing")}
              </Link>
              {(intlCount === null || (intlCount ?? 0) > 0) && (
                <Link
                  to="/annonces/international"
                  className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={intlLabel}
                >
                  <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                    {intlCount != null && intlCount >= 3 && (
                      <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 animate-ping" />
                    )}
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                  </span>
                  {intlLabel}
                </Link>
              )}
            </nav>
          </div>
          <p className="mt-4 md:mt-5 text-sm md:text-base text-muted-foreground max-w-2xl leading-relaxed">
            {t("public_listings.subtitle_short")}
          </p>
          <OnlineTypes sits={openCount} city={city} member={!!user} />
          {(intlPending || intlCount === null || intlCount > 0) && (
            <Link
              to="/annonces/international"
              data-look-hide-phone
              className={`md:hidden mt-4 inline-flex items-center gap-2 rounded-full bg-accent/40 hover:bg-accent/60 border border-border px-3.5 py-2 text-xs transition-colors${intlPending ? " invisible" : ""}`}
              aria-label={intlLabel}
              aria-hidden={intlPending || undefined}
              tabIndex={intlPending ? -1 : undefined}
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                {intlCount != null && intlCount >= 3 && (
                  <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 animate-ping" />
                )}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              <span className="text-foreground">{intlLabel}</span>
              <span className="text-muted-foreground" aria-hidden>→</span>
            </Link>
          )}
          <div className="mt-7 md:mt-10 h-px bg-border/60" aria-hidden data-look-hide-phone />
        </section>

        <Suspense
          fallback={
            <div className="max-w-6xl mx-auto px-4 py-12 animate-pulse space-y-6">
              <div className="h-12 rounded-2xl bg-muted w-2/3" />
              <div className="h-64 rounded-3xl bg-muted" />
            </div>
          }
        >
          <SearchSitter mode="public" onShownListChange={onListChange} seedCardsHtml={seedCardsHtml} whenEmpty={alsoNearby} />
        </Suspense>

        {!noSit && <div className="mx-auto w-full max-w-6xl px-4 md:px-6">{alsoNearby}</div>}

        <PastListingsSection />
        <SearchSeoFooter />

        <InternationalShowcase />

        <section aria-labelledby="become-sitter-title" className="max-w-6xl mx-auto px-4 md:px-6 mt-10 md:mt-16 mb-10 md:mb-16">
          <div className="rounded-3xl border border-border bg-accent/30 px-6 py-8 md:px-10 md:py-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="min-w-0 max-w-xl">
              <p className="text-xs font-body font-semibold tracking-widest uppercase text-primary/60 mb-3">
                {t("public_listings.become_sitter_eyebrow")}
              </p>
              <h2 id="become-sitter-title" className="font-heading text-2xl md:text-3xl font-semibold leading-snug text-foreground">
                {t("public_listings.become_sitter_title")}
              </h2>
              <p className="mt-3 text-sm md:text-base text-muted-foreground leading-relaxed">
                {t("public_listings.become_sitter_body")}
              </p>
            </div>
            <Link
              to="/actualites/comment-devenir-home-sitter-france-guide-debutant"
              className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-primary text-primary-foreground px-8 py-3.5 text-sm font-semibold tracking-wide hover:bg-primary/90 transition-all"
            >
              {t("public_listings.become_sitter_cta")} <span aria-hidden>→</span>
            </Link>
          </div>
        </section>

        {/* Section « Explorer » supprimée : ses 3 colonnes étaient l'exact
            doublon du footer (House-sitting par ville, Ressources, Guides).
            Le footer fait déjà tout le maillage SEO. */}

      </main>

      <PublicFooter />
    </div>
  );
}

// Lot SSR-G : la recherche fait partie du premier écran, elle se charge avec la page.
PublicListings.firstScreen = [SearchSitter];
