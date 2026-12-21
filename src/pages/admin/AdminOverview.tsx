import { Suspense, useEffect, useRef, useState } from "react";
import ProfileCompletionCohortsCard from "@/components/admin/analytics/ProfileCompletionCohortsCard";
import AppInstallCard from "@/components/admin/analytics/AppInstallCard";
import { useSearchParams } from "@/lib/router-compat";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/ui";
import { useKeyFigures, useRecentActivity } from "./_components/dashboard/useDashboardData";
import { useActivityAnalysis } from "./_components/dashboard/useActivityAnalysis";
import { RecentActivity } from "./_components/dashboard/RecentActivity";
import { ActivityAnalysisCard } from "./_components/dashboard/ActivityAnalysisCard";
import { CronHealthCard } from "./_components/dashboard/CronHealthCard";
import { CollapsibleSection } from "./_components/dashboard/CollapsibleSection";
import { AnimateCard } from "./_components/dashboard/AnimateCard";
import { followCronsCard } from "@/lib/admin/followCronsCard";
import { SiteHealthStrip } from "./_components/dashboard/SiteHealthStrip";
import { useWorkList } from "@/hooks/useWorkList";
import { useAuth } from "@/contexts/AuthContext";
import { properName } from "@/lib/admin/gestures";
import { isListFirstOnPhone } from "@/lib/admin/overviewOrder";
import { ProgressSection, SystemSection, TechnicalSignalsLine, TodaySection } from "./_components/dashboard/PilotageBlocks";

// Import différé : recharts ne se charge qu'à l'ouverture de Tendances.
const TrendsPanel = lazy(() => import("./_components/dashboard/TrendsPanel"), "TrendsPanel");

/** Contenu du bloc replié, lu seulement à l'ouverture (activité, IA, crons, tendances). */
const MoreContent = ({ focusCrons = false }: { focusCrons?: boolean }) => {
  const cronsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focusCrons) return;
    return followCronsCard(() => cronsRef.current);
  }, [focusCrons]);
  const keyFigures = useKeyFigures();
  const activity = useRecentActivity();
  const { analysis, loading, error, refreshing, refresh } = useActivityAnalysis();
  const merged = [...(keyFigures.data?.recentSignups ?? []), ...(activity.data ?? [])]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 12);
  return (
    <div className="space-y-6">
      <RecentActivity activity={merged} loading={activity.isLoading} error={!!activity.error} />
      <AnimateCard />
      <Suspense fallback={<LoadingState label="Chargement des tendances…" />}>
        <TrendsPanel />
      </Suspense>
      {/* Lot TRF-6 (15/11/2026) : profils remplis et installation de l'application, venus de /admin/traffic. */}
      <section className="space-y-4" data-testid="overview-activation" id="activation">
        <h2 className="text-lg font-semibold text-foreground border-b pb-2">Activation</h2>
        <ProfileCompletionCohortsCard />
        <AppInstallCard />
      </section>
      <div ref={cronsRef} id="taches-planifiees" className="scroll-mt-20"><CronHealthCard /></div>
      <ActivityAnalysisCard analysis={analysis} loading={loading} error={error} refreshing={refreshing} onRefresh={refresh} />
    </div>
  );
};

/**
 * Vue d'ensemble admin. Lot ADM10 (22/10/2026, maquette Claude Design
 * validée par Jérémie) : trois questions, dans l'ordre.
 * 1. Le site fonctionne ?  (voyants, puis signaux techniques repliés)
 * 2. Ce qui vous attend  (lot VE-1, 15/11/2026 : une ligne par personne ou
 *    par annonce, aujourd'hui puis cette semaine ; le bouton fait le geste)
 * 3. Guardiens avance ?  (quatre chiffres reliés à l'objectif)
 * Puis « Le système s'en charge » (relances automatiques, synthèse du lundi)
 * et, replié, activité récente, animation, tendances, tâches planifiées, IA.
 */
/** Lot ADM12 : le voyant « Tâches planifiées » mène ici, bloc replié ouvert sur la carte des tâches. */
export const OVERVIEW_CRONS_PARAM = "taches";

const AdminOverview = () => {
  // Lot ADM21 : sur téléphone, quand tous les voyants sont verts, la liste de
  // travail passe avant l'état du site (même lecture que la pastille, aucune
  // lecture ajoutée). Un voyant rouge, une lecture en échec ou en cours
  // gardent l'état du site en tête.
  const { model: workList, loading: workListLoading, error: workListError } = useWorkList();
  const listFirst = isListFirstOnPhone(workList?.health ?? null, workListLoading, workListError);
  const [searchParams] = useSearchParams();
  const focusCrons = searchParams.get("plus") === OVERVIEW_CRONS_PARAM;
  const [moreOpened, setMoreOpened] = useState(focusCrons);
  useEffect(() => {
    if (focusCrons) setMoreOpened(true);
  }, [focusCrons]);
  const { user } = useAuth();
  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" }).replace(/^1 /, "1er ").replace(/ 1 /, " 1er ");
  const hello = user?.firstName ? `Bonjour ${properName(user.firstName)}, nous sommes ${today}.` : `Nous sommes ${today}.`;
  // Lot ADM35 (maquette du lot B) : sur grand écran, la liste à gauche, le site, les chiffres et les
  // relances à droite ; sur téléphone et tablette, l'ordre des blocs reste celui du lot ADM21.
  return (
    <div className="mx-auto max-w-[1280px] flex flex-col gap-6 md:gap-10 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_auto_auto_1fr_auto] lg:items-start lg:gap-x-8 lg:gap-y-6" data-list-first={listFirst ? "true" : "false"}>
      <div className="lg:col-span-2"><AdminPageHeader title="Vue d'ensemble" description={hello} /></div>

      <section data-block="site" aria-labelledby="pilotage-site" className={`space-y-2 lg:col-start-2 lg:row-start-2 ${listFirst ? "order-1 md:order-none" : ""}`}>
        <h2 id="pilotage-site" className="text-[13px] font-semibold text-muted-foreground">Le site fonctionne ?</h2>
        <SiteHealthStrip />
        <TechnicalSignalsLine />
      </section>

      <div data-block="a-faire" className="lg:col-start-1 lg:row-start-2 lg:row-span-3"><TodaySection /></div>

      <div data-block="avance" className={`lg:col-start-2 lg:row-start-3 ${listFirst ? "order-2 md:order-none" : ""}`}><ProgressSection /></div>

      <div data-block="systeme" className={`lg:col-start-2 lg:row-start-4 ${listFirst ? "order-2 md:order-none" : ""}`}><SystemSection /></div>

      <div data-block="plus" className={`lg:col-span-2 lg:row-start-5 ${listFirst ? "order-2 md:order-none" : ""}`}>
        <CollapsibleSection
          key={focusCrons ? "plus-ouvert" : "plus"}
          title="Pour aller plus loin : activité récente, animation, tendances, tâches planifiées, analyse IA"
          testId="overview-more"
          defaultOpen={focusCrons}
          onOpenChange={(o) => o && setMoreOpened(true)}
        >
          {moreOpened && <MoreContent focusCrons={focusCrons} />}
        </CollapsibleSection>
      </div>
    </div>
  );
};

export default AdminOverview;
