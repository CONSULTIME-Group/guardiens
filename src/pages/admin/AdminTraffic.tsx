import { Suspense, useMemo, useState } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useSearchParams } from "@/lib/router-compat";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Users, Timer } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import MetricCard from "@/components/admin/seo/MetricCard";
import TrafficSources from "@/components/admin/seo/TrafficSources";
import { useSeoData } from "@/hooks/useSeoData";
import { formatDurationFr, periodLabel, fmtInt } from "@/lib/admin/seoMetrics";
import { Button } from "@/components/ui/button";
import { leadsRange } from "@/lib/admin/channelLeads";
import { TRAFFIC_PERIODS, TRAFFIC_PERIOD_PARAM, trafficPeriodDays, trafficPeriodFromParam, trafficPeriodLabel, trafficPeriodSpanDays } from "@/lib/admin/trafficPeriod";
import { SourcesTab } from "@/components/admin/traffic/SourcesTab";
import { PeopleTab } from "@/components/admin/traffic/PeopleTab";
import { Fold } from "@/components/admin/traffic/TrafficParts";

const AdminAnalytics = lazy(() => import("./AdminAnalytics"), "AdminAnalytics");
const AdminSEO = lazy(() => import("./AdminSEO"), "AdminSEO");
const AcquisitionPilotCard = lazy(() => import("@/pages/admin/_components/dashboard/AcquisitionPilotCard").then((m) => ({ default: m.AcquisitionPilotCard })), "AcquisitionPilotCard");
const AdminSignupFunnelTab = lazy(() => import("@/components/admin/AdminSignupFunnelTab"), "AdminSignupFunnelTab");
const SignupSourcesCard = lazy(() => import("@/components/admin/SignupSourcesCard"), "SignupSourcesCard");
const DeclaredSourcesCard = lazy(() => import("@/components/admin/DeclaredSourcesCard"), "DeclaredSourcesCard");
const ChannelLeadsCard = lazy(() => import("@/components/admin/ChannelLeadsCard"), "ChannelLeadsCard");
const Step0AbandonsCard = lazy(() => import("@/components/admin/Step0AbandonsCard"), "Step0AbandonsCard");
const SignupFormSubStepsFunnel = lazy(() => import("@/components/admin/SignupFormSubStepsFunnel"), "SignupFormSubStepsFunnel");

export type TrafficTab = "leads" | "entonnoir" | "seo";
const TABS: { value: TrafficTab; label: string }[] = [
  { value: "leads", label: "D'où ils viennent" }, { value: "entonnoir", label: "Où ça bloque" }, { value: "seo", label: "Google et IA" },
];

export function trafficTabFromParam(param: string | null): TrafficTab {
  if (param === "entonnoir" || param === "interne" || param === "signup-funnel") return "entonnoir";
  if (param === "seo" || param === "acquisition") return "seo";
  return "leads";
}

function pctChange(current: number, previous: number): number | undefined {
  if (previous === 0 && current === 0) return 0;
  if (previous === 0) return undefined;
  return ((current - previous) / previous) * 100;
}

const formatDuration = formatDurationFr;

/**
 * Synthèse GA4 et Search Console, onglet « SEO et IA » (lot TRF2) : lue
 * seulement quand l'onglet est ouvert. GA4 ne voit que les visiteurs qui
 * acceptent la mesure d'audience ; les onglets Leads et Entonnoir lisent la
 * mesure du site.
 */
const SeoSynthesis = () => {
  const { data, loading } = useSeoData();
  const ga4 = data?.ga4;

  const ga4Period = periodLabel(data?.period?.ga4Start, data?.period?.ga4End, "30 jours");
  const kpis = useMemo(() => ([
    {
      title: "Sessions",
      icon: <Users className="h-4 w-4 text-primary" />,
      value: ga4 ? fmtInt(ga4.current.sessions) : "·",
      subtitle: `${ga4Period} · GA4, tous canaux`,
      change: ga4?.previous ? pctChange(ga4.current.sessions, ga4.previous.sessions) : undefined,
    },
    {
      title: "Visiteurs uniques",
      icon: <Users className="h-4 w-4 text-primary" />,
      value: ga4 ? fmtInt(ga4.current.activeUsers) : "·",
      subtitle: `${ga4Period} · GA4`,
      change: ga4?.previous ? pctChange(ga4.current.activeUsers, ga4.previous.activeUsers) : undefined,
    },
    // Lot SEO-A : les clics Google se lisent une seule fois, dans « Visibilité SEO » plus bas.
    {
      title: "Temps moyen",
      icon: <Timer className="h-4 w-4 text-primary" />,
      value: ga4 ? formatDuration(ga4.current.averageSessionDuration) : "·",
      subtitle: `Par session · ${ga4Period}`,
      change: ga4?.previous ? pctChange(ga4.current.averageSessionDuration, ga4.previous.averageSessionDuration) : undefined,
    },
  ]), [ga4, ga4Period]);

  return (
    <div className="space-y-6">
      <p className="text-xs text-muted-foreground rounded-lg border border-border bg-muted/40 px-3 py-2">
        Depuis le bandeau de consentement, les chiffres GA4 couvrent seulement les visiteurs qui ont accepté la mesure d'audience. Les deux autres onglets et Search Console restent complets.
      </p>
      {/* Bloc synthèse trafic */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Synthèse
        </h2>
        {loading && !data ? (
          <Card>
            <CardContent className="py-8 flex items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {kpis.map((k) => (
              <MetricCard
                key={k.title}
                title={k.title}
                icon={k.icon}
                value={k.value}
                subtitle={k.subtitle}
                change={k.change}
              />
            ))}
          </div>
        )}

        <TrafficSources channels={ga4?.channels} loading={loading && !data} />
      </section>

    </div>
  );
};

const AdminTraffic = () => {
  const [params, setParams] = useSearchParams();
  const tabParam = params.get("tab");
  // Lot TRF2 (15/11/2026) : trois onglets, les sources par défaut. Les anciens
  // liens ?tab= restent valides (interne et signup-funnel : où ça bloque ;
  // acquisition : Google et IA).
  const tab = trafficTabFromParam(tabParam);
  // Période portée par l'adresse (?periode=). Un parcours se lit d'abord sur tout le suivi.
  const period = trafficPeriodFromParam(params.get(TRAFFIC_PERIOD_PARAM), tab === "entonnoir" ? "suivi" : 14);
  const days = trafficPeriodDays(period);
  // Durée exacte, figée par période : une valeur recalculée à chaque rendu relancerait la lecture.
  const spanDays = useMemo(() => trafficPeriodSpanDays(period), [period]);
  const [open, setOpen] = useState<"form" | "sits" | null>(null);
  const change = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };
  const show = (what: "form" | "sits") => {
    setOpen(what);
    requestAnimationFrame(() => document.getElementById(`funnel-detail-${what}`)?.scrollIntoView?.({ behavior: "smooth", block: "start" }));
  };
  const fallback = <div className="p-8 text-center text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin inline" /></div>;

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Trafic" actions={tab === "seo" ? undefined : (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Période" data-testid="traffic-period">
          {TRAFFIC_PERIODS.map((p) => (
            <Button key={p} type="button" data-look-btn="aucun" className="min-h-11 rounded-full" variant={p === period ? "default" : "outline"} aria-pressed={p === period}
              onClick={() => change(TRAFFIC_PERIOD_PARAM, String(p))}>
              {trafficPeriodLabel(p)}
            </Button>
          ))}
        </div>
      )} />

      <Tabs value={tab} onValueChange={(v) => change("tab", v === "leads" ? null : v)}>
        <div className="overflow-x-auto border-b border-border">
          <TabsList className="h-auto w-max justify-start gap-5 rounded-none bg-transparent p-0 sm:gap-7">
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value} className="min-h-12 rounded-none border-b-[3px] border-transparent px-0 text-base text-foreground/80 shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-primary data-[state=active]:shadow-none">
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="leads" className="mt-7 space-y-6">
          <SourcesTab period={period} onSeeArrivals={() => change("tab", "seo")} />
          <Fold title="Publications, candidatures et coups de main, par source" testid="leads-detail">
            <Suspense fallback={fallback}><ChannelLeadsCard period={period} /></Suspense>
          </Fold>
          <Fold title="Production : pages en ligne, envois aux moteurs, emails automatiques" testid="leads-production">
            <Suspense fallback={fallback}>
              <AcquisitionPilotCard />
            </Suspense>
          </Fold>
        </TabsContent>

        <TabsContent value="entonnoir" className="mt-7 space-y-6">
          <PeopleTab period={period} days={days} onSeeSits={() => show("sits")} onSeeForm={() => show("form")} />
          <Fold title="Création d'annonce : où ils partent" testid="funnel-detail-sits" open={open === "sits"} onOpenChange={(o) => setOpen(o ? "sits" : null)}>
            {/* Lot P2 : activation propriétaire, fuite à l'étape 0 de la création d'annonce. */}
            <Suspense fallback={fallback}><Step0AbandonsCard /></Suspense>
          </Fold>
          <Fold title="Formulaire d'inscription : blocages, échecs, étapes" testid="funnel-detail-form" open={open === "form"} onOpenChange={(o) => setOpen(o ? "form" : null)}>
            <Suspense fallback={fallback}><AdminSignupFunnelTab days={days} /></Suspense>
            <Suspense fallback={fallback}><SignupFormSubStepsFunnel days={days} /></Suspense>
          </Fold>
          <Fold title="Inscriptions par source et par rôle" testid="funnel-detail-sources">
            {/* Lot SRC1 : inscriptions par canal d'arrivée, comptées depuis profiles (rôles, comptes Google ou email). */}
            <Suspense fallback={fallback}><SignupSourcesCard range={leadsRange(period)} /></Suspense>
            {/* Lot SRC4 : réponse déclarée à « Comment avez-vous connu Guardiens ? ». */}
            <Suspense fallback={fallback}><DeclaredSourcesCard range={leadsRange(period)} /></Suspense>
          </Fold>
          <Fold title="Pages les plus vues, inscriptions par jour, événements du parcours" testid="funnel-detail-pages">
            {/* Profils remplis et installation de l'application se lisent dans « Vue d'ensemble ». */}
            <Suspense fallback={fallback}><AdminAnalytics days={spanDays} hideActivation /></Suspense>
          </Fold>
          <p className="text-sm text-muted-foreground">
            Profils remplis par semaine et installation de l'application : <a href="/admin#activation" className="text-primary underline underline-offset-2">Vue d'ensemble, rubrique Activation</a>.
          </p>
        </TabsContent>

        <TabsContent value="seo" className="mt-7 space-y-6">
          {/* Lot SEO-B : la synthèse GA4 rejoint les outils repliés en fin d'onglet. */}
          <Suspense fallback={fallback}>
            <AdminSEO extraTools={<SeoSynthesis />} />
          </Suspense>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminTraffic;
