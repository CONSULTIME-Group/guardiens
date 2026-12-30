import AssociationsTeaser from "@/components/associations/AssociationsTeaser";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import OutingMapSlot from "@/components/outings/OutingMapSlot";
import LookMaybeFold from "@/components/look/LookMaybeFold";
import { useIsMobile } from "@/hooks/use-mobile";
import { isLookOn } from "@/lib/lookPreview";
import { Link, Navigate, useNavigate } from "@/lib/router-compat";
import { HUB_ARTICLES } from "@/lib/hubArticles";
import PageMeta from "@/components/PageMeta";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import EntraideSortiesTabs from "@/components/outings/EntraideSortiesTabs";
import { HUB_SHELL, HUB_TABS, HubArticles, HubBody, HubHeader, HubIdeas, HubSettingsLine, HubStat, HubWhy } from "@/components/outings/HubHeader";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import OutingCard from "@/components/outings/OutingCard";
import { useAuth } from "@/contexts/AuthContext";
import { useMyProfile } from "@/lib/myProfile";
import { useOutingsEnabled } from "@/hooks/useOutingsEnabled";
import { fetchUpcomingOutings } from "@/lib/outingsData";
import { OUTING_CATEGORIES, OUTING_COPY, outingCategory, type OutingCategory, type PublicOuting } from "@/lib/outings";
import { capitalizeFirstName } from "@/lib/displayName";
import { trackEvent } from "@/lib/analytics";
import { distanceLabel, isNearOuting, outingDistanceKm, outingPoint } from "@/lib/outingPlace";
import { SECTION_OG_IMAGES } from "@/data/siteConstants";

const EMPTY_OUTINGS: PublicOuting[] = [];

/** Lot SORT1 : onglet Sorties de la rubrique « Entraide & sorties ». */
const Sorties = () => {
  // Lot LIS12 : au téléphone avec l'allure, idées, pourquoi et articles repliés.
  const lookPhone = useIsMobile() && isLookOn();
  const { enabled, loading: gateLoading, preview } = useOutingsEnabled();
  const { user, isAuthenticated } = useAuth();
  const { data: profile } = useMyProfile(user?.id);
  // Lot SSR-B : lecture par useQuery, rendue par le serveur.
  const { data: outingsResult, isPending } = useQuery({
    queryKey: ["upcoming-outings"],
    enabled,
    queryFn: () => fetchUpcomingOutings(),
  });
  const outings = outingsResult?.data ?? EMPTY_OUTINGS;
  const loading = enabled && isPending;
  const failed = !!outingsResult?.error;
  const [category, setCategory] = useState<OutingCategory | "all">("all");
  const navigate = useNavigate();

  useEffect(() => {
    if (!outingsResult || outingsResult.error) return;
    trackEvent("outings_list_viewed", { metadata: { count: outingsResult.data.length } });
  }, [outingsResult]);

  const memberCity = capitalizeFirstName(profile?.city) || null;
  const memberPostal = profile?.postal_code || "";

  // Lot SORT15 : à 30 km ou moins d'abord (le département quand la distance manque), puis les autres par date.
  const { near, far } = useMemo(() => {
    const filtered = category === "all" ? outings : outings.filter((o) => o.category === category);
    if (!memberPostal) return { near: filtered, far: [] as PublicOuting[] };
    return {
      near: filtered.filter((o) => isNearOuting(o, profile, memberPostal)),
      far: filtered.filter((o) => !isNearOuting(o, profile, memberPostal)),
    };
  }, [outings, category, memberPostal, profile]);
  // Les numéros de la carte sont ceux de la liste.
  const onMap = near.filter((o) => outingPoint(o));
  const mapPoints = onMap.map((o, i) => {
    const [lat, lng] = outingPoint(o)!;
    return { id: o.id, lat, lng, exact: o.place_exact === true, number: onMap.length > 1 ? i + 1 : undefined, label: o.title };
  });
  const numberOf = (o: PublicOuting) => (onMap.length > 1 ? onMap.indexOf(o) + 1 || undefined : undefined);
  const awayOf = (o: PublicOuting) => distanceLabel(outingDistanceKm(o, profile), o.place_exact === true);

  const usedCategories = useMemo(() => OUTING_CATEGORIES.filter((c) => outings.some((o) => o.category === c.value)), [outings]);

  if (gateLoading) return <div className="mx-auto max-w-2xl p-5"><Skeleton className="h-12 w-full rounded-2xl" /></div>;
  if (!enabled) return <Navigate to="/petites-missions" replace />;

  const proposeHref = isAuthenticated ? "/sorties/proposer" : `/inscription?redirect=${encodeURIComponent("/sorties/proposer")}`;
  const empty = !loading && !failed && near.length === 0;

  const upcoming = outings.length;
  // Une idée : le formulaire s'ouvre sur l'activité choisie.
  const pickIdea = (value: string) => {
    trackEvent("outing_propose_clicked", { source: "sorties_idea", metadata: { category: value } });
    const form = `/sorties/proposer?categorie=${encodeURIComponent(value)}`;
    navigate(isAuthenticated ? form : `/inscription?redirect=${encodeURIComponent(form)}`);
  };

  return (
    <div className={`${HUB_SHELL} flex flex-col gap-4 pb-24`}>
      <PageMeta
        title="Sorties et parties près de chez vous"
        description="Belote, balade, sport, atelier : des moments à quelques-uns entre membres Guardiens, avec des places comptées. Guardiens est gratuit."
        path="/sorties"
        noindex={preview}
        image={SECTION_OG_IMAGES.sorties.url}
        imageAlt={SECTION_OG_IMAGES.sorties.alt}
      />
      <div>
        {/* Lot ENT-MOB1 : fil d'Ariane visible à partir de 768 px, son JSON-LD reste servi partout. */}
        <div className="hidden md:block"><PageBreadcrumb items={[{ label: "Entraide & sorties", href: "/petites-missions" }, { label: "Sorties" }]} /></div>
        <div className={HUB_TABS}><EntraideSortiesTabs active="sorties" /></div>
        {preview && (
          <p role="status" className="mt-3 rounded-xl bg-accent/40 px-4 py-3 text-sm">
            Aperçu réservé à l'équipe : la rubrique s'ouvre aux membres quand le réglage « sorties » est allumé.
          </p>
        )}
        <HubHeader
          title={OUTING_COPY.sortiesTitle}
          phrase={OUTING_COPY.sortiesIntro}
          phraseShort={OUTING_COPY.sortiesIntroShort}
          actions={
            <Button asChild size="lg" className="h-[52px] rounded-2xl text-base sm:h-12">
              <Link to={proposeHref} onClick={() => trackEvent("outing_propose_clicked", { source: "sorties_tab" })}>{OUTING_COPY.propose}</Link>
            </Button>
          }
          stat={loading || failed || upcoming === 0 ? null : <HubStat value={upcoming} label={upcoming === 1 ? "sortie à venir" : "sorties à venir"} href="#sorties-liste" />}
        >
          {/* Lot ES1 : une ligne à toutes les largeurs ; l'alerte sorties se règle dans Paramètres (ENT-MOB1). */}
          {isAuthenticated && (
            <HubSettingsLine summary={<>Autour de <b className="font-semibold">{memberCity || "chez vous"}</b></>} action="Changer" to="/profile" />
          )}
        </HubHeader>
      </div>

      <HubBody
        after={
          <LookMaybeFold on={lookPhone} id="idees" title="Une idée pour commencer" sub="Belote, balade, vélo, atelier">
            <HubIdeas
              id="sorties-ideas-title"
              ideas={OUTING_CATEGORIES.slice(0, 6).map((c) => ({ key: c.value, label: c.label, image: c.art }))}
              onPick={(idea) => pickIdea(idea.key)}
            />
          </LookMaybeFold>
        }
        list={
      <div className="flex flex-col gap-4">
      <h2 id="sorties-liste" className="scroll-mt-24 font-heading text-xl font-semibold text-foreground sm:text-2xl">Sorties à venir</h2>

      {usedCategories.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Activités">
          {[{ value: "all" as const, label: "Tout" }, ...usedCategories].map((c) => (
            <button
              key={c.value}
              type="button"
              aria-pressed={category === c.value}
              onClick={() => setCategory(c.value)}
              className={`h-11 rounded-full border px-3.5 text-sm ${
                category === c.value ? "border-primary bg-primary/10 font-semibold text-primary" : "border-input bg-card font-medium text-foreground"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="flex flex-col gap-3" aria-busy="true">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-[116px] w-full rounded-2xl" />)}
        </div>
      )}
      {failed && (
        <p role="alert" className="rounded-xl border border-border bg-card px-4 py-3 text-sm">
          Lecture impossible pour le moment. Rechargez la page dans un instant.
        </p>
      )}

      {!loading && !failed && near.length > 0 && (
        <>
          {mapPoints.length > 0 && (
            <OutingMapSlot points={mapPoints} height={220} still label="Plan des sorties à venir"
                onSelect={(id) => document.getElementById(`sortie-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" })} />
          )}
          <div className="grid gap-3 md:grid-cols-2">
            {near.map((o) => <OutingCard key={o.id} outing={o} distance={awayOf(o)} number={numberOf(o)} />)}
          </div>
        </>
      )}

      {empty && (
        <section className="flex flex-col items-center gap-3.5 rounded-[20px] bg-accent/30 px-5 py-6 text-center" data-testid="outings-empty">
          <img src={outingCategory("balades").art} alt="" width={180} height={180} className="h-[180px] w-[180px] object-contain" />
          <h2 className="font-heading text-2xl font-bold leading-tight">{OUTING_COPY.emptyTitle(memberCity)}</h2>
          <p className="text-base leading-relaxed">{OUTING_COPY.emptyBody}</p>
        </section>
      )}

      {!loading && !failed && far.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-[17px] font-semibold">Plus loin</h2>
          {far.map((o) => <OutingCard key={o.id} outing={o} distance={awayOf(o)} />)}
        </section>
      )}
      </div>
        }
      />
      <LookMaybeFold on={lookPhone} id="loin" title="Pour aller plus loin" sub={`${HUB_ARTICLES.sorties.length} ${HUB_ARTICLES.sorties.length > 1 ? "articles" : "article"}`} last>
        <HubWhy />
        <HubArticles articles={HUB_ARTICLES.sorties} />
      </LookMaybeFold>
      <AssociationsTeaser className="mt-4 border-t border-border pt-8" />
    </div>
  );
};

export default Sorties;
