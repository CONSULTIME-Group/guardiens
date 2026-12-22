import { Link } from "@/lib/router-compat";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, ExternalLink, AlertCircle } from "lucide-react";
import MetricCard from "@/components/admin/seo/MetricCard";
import StatusBar from "@/components/admin/seo/StatusBar";
import TopArticlesTable from "@/components/admin/seo/TopArticlesTable";
import PriorityActions from "@/components/admin/seo/PriorityActions";
import GSCQueriesTable from "@/components/admin/seo/GSCQueriesTable";
import IndexNowPanel from "@/components/admin/seo/IndexNowPanel";
import IndexNowHistory from "@/components/admin/seo/IndexNowHistory";
import BingVisibilityCard from "@/components/admin/seo/BingVisibilityCard";
import BingKpiRow from "@/components/admin/seo/BingKpiRow";
import BingBacklinksCard from "@/components/admin/seo/BingBacklinksCard";
import NoImpressionActionable from "@/components/admin/seo/NoImpressionActionable";
import UrlInspectionCard from "@/components/admin/seo/UrlInspectionCard";
import { LandingOutcomesCard, SeoGoogleKpis, SeoTemplatesCard, StrikingQueriesCard } from "@/components/admin/seo/SeoPilotBlocks";
import AiAcquisitionCard from "@/pages/admin/_components/dashboard/AiAcquisitionCard";
import { useSeoData, type GSCRow } from "@/hooks/useSeoData";
import type { BingPeriodDays } from "@/hooks/useBingData";
import {
  pagesFromSeo, periodLabel, organicSessions, fmtInt,
  aggregatePages, positionsFromTopPages, priorityActions, topArticles,
} from "@/lib/admin/seoMetrics";
import { useSeoArticles } from "@/hooks/useSeoArticles";
import { useSeoActionLog } from "@/hooks/useSeoActionLog";
import { frDay, nextReview, recentActionsByPath } from "@/lib/admin/seoActionLog";
import { ArrivalsCards } from "@/components/admin/traffic/ArrivalsCards";
import { Fold, PANEL, TodoRow } from "@/components/admin/traffic/TrafficParts";
import SeoActionJournal from "@/components/admin/seo/SeoActionJournal";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

function downloadCsv(filename: string, rows: GSCRow[]) {
  const head = "key,clicks,impressions,ctr,position\n";
  const body = rows.map((r) => {
    const key = (r.keys?.[0] ?? "").replace(/"/g, '""');
    return `"${key}",${r.clicks},${r.impressions},${(r.ctr * 100).toFixed(2)},${r.position.toFixed(1)}`;
  }).join("\n");
  const blob = new Blob([head + body], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

const AdminSEO = ({ extraTools }: { extraTools?: React.ReactNode } = {}) => {
  const { data: seoData, loading, error, refresh } = useSeoData();
  const [refreshing, setRefreshing] = useState(false);
  // Lot SEO-A : articles publiés avec leur statut Google, lus une fois pour tout l'onglet.
  const { articles: seoArticles } = useSeoArticles();
  const { data: actionLog = [] } = useSeoActionLog();
  // Le signalement d'une adresse aux moteurs ne se relit pas : il reste hors du compte.
  const measured = actionLog.filter((e) => e.kind !== "indexnow" && !(e.kind === "traite" && e.note === "Article gardé tel quel"));
  const treated = recentActionsByPath(measured).size;
  const nextReviewDate = nextReview(measured);
  const [showLog, setShowLog] = useState(false);
  const publishedArticles = seoArticles ?? [];
  const [bingPeriod, setBingPeriod] = useState<BingPeriodDays>(28);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  // No secret configured
  if (!loading && error === "GOOGLE_SERVICE_ACCOUNT_JSON not configured") {
    return (
      <div className="space-y-8">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">Dashboard SEO</h2>
        <Card className="border-warning">
          <CardContent className="py-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-6 w-6 text-warning shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold mb-2">Configuration requise</h3>
                <ol className="text-sm text-muted-foreground space-y-1 list-decimal pl-4">
                  <li>Créer un compte de service Google Cloud</li>
                  <li>Activer les API Search Console et Analytics Data</li>
                  <li>Ajouter le compte de service en lecteur dans GSC et GA4</li>
                  <li>Stocker la clé JSON dans le secret <code className="bg-muted px-1 rounded">GOOGLE_SERVICE_ACCOUNT_JSON</code></li>
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const ga4 = seoData?.ga4;
  const gsc = seoData?.gsc;

  const gscAvailable = gsc && (gsc.current.clicks > 0 || gsc.current.impressions > 0);

  // Lot A10 : liste complète des pages Google (plus de top 25) et chemin /actualites/.
  const allGscPages = pagesFromSeo(gsc);
  // Lot SEO-A : pages comptées une fois (ancres et anciens ?lang= regroupés).
  const pageTotals = aggregatePages(allGscPages);
  // Lot SEO-B : la liste complète porte désormais la position de chaque page ; les 25 premières servent de repli.
  const pagePositions = positionsFromTopPages([
    ...(gsc?.allPages ?? []).filter((p) => typeof p.position === "number").map((p) => ({ keys: [p.page], position: p.position as number, ctr: p.impressions > 0 ? p.clicks / p.impressions : 0 })),
    ...(gsc?.topPages ?? []),
  ]);
  const seoActions = seoArticles ? priorityActions(seoArticles, pageTotals, pagePositions) : [];
  const topArticleRows = seoArticles ? topArticles(seoArticles, pageTotals, pagePositions) : [];
  const organic = organicSessions(ga4?.channels);
  const gscPeriod = periodLabel(seoData?.period?.gscStart, seoData?.period?.gscEnd, "Période GSC");
  const ga4Period = periodLabel(seoData?.period?.ga4Start, seoData?.period?.ga4End, "Période GA4");


  return (
    <div className="space-y-6">
      {loading && !seoData && (
        <div className="p-8 text-muted-foreground text-center">Chargement des données SEO…</div>
      )}

      {error && !seoData && (
        <Card className="border-destructive">
          <CardContent className="py-6 text-sm text-destructive">{error}</CardContent>
        </Card>
      )}

      {/* Lot TRF-7 (22/12/2026, maquette validée) : les inscrits, puis seulement ce qu'il reste à faire.
          Ce qui est fait attend sa relecture ; les lectures détaillées se déplient. */}
      <ArrivalsCards google={gscAvailable && gsc ? { clicks: gsc.current.clicks, previousClicks: gsc.previous?.clicks ?? null, impressions: gsc.current.impressions, position: gsc.current.position } : null} />

      <section className="space-y-3">
        <h2 className="font-heading text-xl font-bold text-foreground">Ce qu'il y a à faire</h2>
        <ul className={PANEL} data-testid="seo-todo">
          {gscAvailable && seoArticles ? <PriorityActions actions={seoActions} log={actionLog} /> : <TodoRow title={loading ? "Lecture de Search Console…" : "Search Console est en attente de réponse."} />}
          <NoImpressionActionable
            publishedArticles={publishedArticles}
            pages={gscAvailable ? allGscPages : undefined}
            totals={pageTotals}
            log={actionLog}
          />
        </ul>
      </section>

      {treated > 0 && (
        <section className="space-y-3">
          <h2 className="font-heading text-xl font-bold text-foreground">Déjà fait, à relire</h2>
          <ul className={PANEL}>
            <TodoRow testid="seo-done" title={`${fmtInt(treated)} page${treated > 1 ? "s" : ""} en cours de mesure`}
              text={nextReviewDate ? `Première relecture le ${frDay(nextReviewDate)}, quatre semaines après l'action.` : undefined}
              below={showLog && <div className="mt-4"><SeoActionJournal log={actionLog} /></div>}>
              <Button variant="outline" aria-expanded={showLog} onClick={() => setShowLog((v) => !v)}>{showLog ? "Replier le journal" : "Voir le journal"}</Button>
            </TodoRow>
          </ul>
        </section>
      )}

      {gscAvailable && gsc && (
        <Fold title="Chiffres Google et types de page" testid="seo-detail-google">
          <div className="space-y-6">
            <SeoGoogleKpis current={gsc.current} previous={gsc.previous} period={gscPeriod} queries={gsc.allQueries} />
            <SeoTemplatesCard totals={pageTotals} period={gscPeriod} />
          </div>
        </Fold>
      )}

      <Fold title="Ce que Google et les assistants IA font venir" testid="seo-detail-landings">
        <div className="space-y-6">
          <LandingOutcomesCard
            channel="recherche_naturelle"
            title="Ce que Google fait venir"
            intro="Visites arrivées depuis Google sur 30 jours et ce qu'elles deviennent, par page d'arrivée (même règle que « D'où ils viennent » ; visites suivies depuis le 13/11/2026, inscrits depuis le 12/11/2026)."
            testid="seo-landings-google"
          />
          <section className="space-y-4" data-testid="seo-ai">
            <h2 className="text-lg font-semibold text-foreground border-b pb-2">Assistants IA</h2>
            <AiAcquisitionCard />
            <LandingOutcomesCard
              channel="ia"
              title="Pages d'arrivée des assistants IA"
              intro="Visites arrivées depuis ChatGPT, Perplexity, Gemini ou Claude sur 30 jours, par page d'arrivée, et les inscrits qu'elles donnent."
              testid="seo-landings-ia"
            />
          </section>
        </div>
      </Fold>

      {gscAvailable && gsc && (
        <Fold title="Requêtes à portée de la première page" testid="seo-detail-queries">
          <div className="space-y-6">
            <StrikingQueriesCard queries={gsc.allQueries} topPages={gsc.queryTopPages} />
          </div>
        </Fold>
      )}

      <Fold title="Outils et autres sources : GA4, Bing, IndexNow, inspection d'URL, requêtes et articles détaillés" testid="seo-tools">
        <div className="space-y-6">
          <StatusBar
            data={seoData}
            loading={loading}
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />

          {extraTools}

          <MetricCard
            title="Sessions organiques"
            icon={<Users className="h-4 w-4 text-primary" />}
            value={organic !== null ? fmtInt(organic) : "·"}
            subtitle={`${ga4Period} · canal Organic Search · GA4, visiteurs qui acceptent la mesure`}
          />

          {ga4 && ga4.current.sessionsByDay.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Sessions GA4 par jour ({ga4Period})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-32 flex items-end gap-[2px]">
                  {ga4.current.sessionsByDay.map((d, i) => {
                    const max = Math.max(...ga4.current.sessionsByDay.map((x) => x.sessions), 1);
                    const height = (d.sessions / max) * 100;
                    return (
                      <div
                        key={i}
                        className="flex-1 bg-primary/60 hover:bg-primary rounded-t transition-colors relative group cursor-default"
                        style={{ height: `${Math.max(2, height)}%` }}
                      >
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-foreground text-background text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                          {d.date.replace(/(\d{4})(\d{2})(\d{2})/, "$3/$2")}, {d.sessions}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {gscAvailable && <TopArticlesTable rows={topArticleRows} />}

          {gsc && gsc.topQueries && gsc.topQueries.length > 0 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">Top 10 requêtes Google</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => downloadCsv("gsc-queries.csv", gsc.topQueries)}>
                    Export CSV
                  </Button>
                  {gsc.topPages && (
                    <Button variant="outline" size="sm" onClick={() => downloadCsv("gsc-pages.csv", gsc.topPages)}>
                      Export pages
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <GSCQueriesTable rows={gsc.topQueries} />
              </CardContent>
            </Card>
          )}

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="text-xs text-muted-foreground">Période Bing</p>
            <ToggleGroup
              type="single"
              size="sm"
              value={String(bingPeriod)}
              onValueChange={(v) => v && setBingPeriod(Number(v) as BingPeriodDays)}
              className="border rounded-md"
            >
              <ToggleGroupItem value="7" className="text-xs px-3">7j</ToggleGroupItem>
              <ToggleGroupItem value="28" className="text-xs px-3">28j</ToggleGroupItem>
              <ToggleGroupItem value="90" className="text-xs px-3">90j</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <BingKpiRow period={bingPeriod} />
          <BingVisibilityCard period={bingPeriod} />
          <BingBacklinksCard />

          <UrlInspectionCard />
          <IndexNowPanel />
          <IndexNowHistory />
        </div>
      </Fold>

      {/* Quick links */}
      <div className="flex flex-wrap gap-3 pb-6">
        <Button variant="outline" asChild>
          <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer">
            Search Console <ExternalLink className="h-4 w-4 ml-2" />
          </a>
        </Button>
        <Button variant="outline" asChild>
          <a href="https://analytics.google.com" target="_blank" rel="noopener noreferrer">
            Analytics <ExternalLink className="h-4 w-4 ml-2" />
          </a>
        </Button>
        <Button variant="outline" asChild>
          <a href="https://guardiens.fr/sitemap.xml" target="_blank" rel="noopener noreferrer">
            Sitemap <ExternalLink className="h-4 w-4 ml-2" />
          </a>
        </Button>
        <Button variant="outline" asChild>
          <a href="https://www.bing.com/webmasters" target="_blank" rel="noopener noreferrer">
            Bing Webmaster <ExternalLink className="h-4 w-4 ml-2" />
          </a>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/admin/prerender">
            Instantanés des pages
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/admin/build-info">
            Version en ligne
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default AdminSEO;
