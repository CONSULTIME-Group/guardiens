import { formatDateRangeFr } from "@/lib/formatDateRangeFr";
import { memo, useEffect, useRef } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import DashSection from "./DashSection";
import { capitalize } from "./helpers";
import type { AppRow, SitterInfo } from "./types";
import type { AffinitySitterInput } from "@/lib/affinityScore";
import TrustHaloAvatar from "@/components/sitters/TrustHaloAvatar";
import OwnerToSitterAffinity from "@/components/matching/OwnerToSitterAffinity";
import AffinityRing from "@/components/affinity/AffinityRing";
import { canShowAffinityPercent } from "@/lib/affinityDisplay";
import { useViewerOwnerForAffinity } from "@/hooks/useViewerOwnerForAffinity";
import { useAffinityWithShadow } from "@/hooks/useAffinityWithShadow";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";
import { avatarImageUrl } from "@/lib/storageImage";
import { sitterProfileHref } from "@/lib/sitterProfileV2";

interface ApplicationsSectionProps {
  recentApps: AppRow[];
  sitterProfiles: Record<string, SitterInfo>;
  sitterBadges: Record<string, { badge_key: string; count: number }[]>;
  sitterAffinityProfiles?: Record<string, AffinitySitterInput>;
  loading?: boolean;
}

const AppCardSkeleton = () => (
  <div className="bg-card border border-border rounded-2xl p-4 flex gap-4" aria-hidden="true">
    <Skeleton className="w-12 h-12 rounded-full shrink-0" />
    <div className="flex-1 min-w-0 space-y-2">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-3 w-48" />
      <Skeleton className="h-3 w-20" />
      <div className="flex gap-2 mt-3">
        <Skeleton className="h-7 w-24 rounded-xl" />
        <Skeleton className="h-7 w-28 rounded-xl" />
      </div>
    </div>
  </div>
);

/**
 * Bloc d'affinité premium réservé à la candidature mise en avant.
 * Calcule le score via les hooks partagés et rend l'AffinityRing +
 * la raison courte de l'adéquation si des critères matchent.
 */
const FeaturedAffinityBlock = ({
  sitterProfile,
  sitterId,
}: {
  sitterProfile: AffinitySitterInput;
  sitterId: string;
}) => {
  const { owner, loading } = useViewerOwnerForAffinity();
  const { full, displayed } = useAffinityWithShadow(owner, sitterProfile, {
    context: "owner_dashboard_applications_featured",
    targetId: sitterId,
    enabled: !loading && !!owner && !!sitterProfile,
  });
  // Bloc de mise en avant : ne se monte que si le chiffre est fiable et
  // sans incompatibilité déclarée. La candidature elle-même reste listée
  // quoi qu'il arrive (on trie, on n'élimine jamais).
  if (loading || !full || !full.scoreReliable || !canShowAffinityPercent(full) || full.hasDeclaredIncompatibility) return null;
  const matched = Array.isArray(full.matched) ? full.matched.slice(0, 3) : [];
  return (
    <div className="mt-3 flex items-center gap-3 rounded-xl border border-border/60 bg-muted/30 p-2.5">
      <AffinityRing score={full.score} size={64} />
      <div className="flex-1 min-w-0">
        {matched.length > 0 ? (
          <p className="text-[12px] leading-snug text-muted-foreground">
            Points communs : {matched.join(", ")}.
          </p>
        ) : (
          <p className="text-[12px] leading-snug text-muted-foreground">
            Adéquation sur vos critères (animaux, présence).
          </p>
        )}
      </div>
    </div>
  );
};


const AppCard = memo(({ app, sitterProfiles, sitterAffinityProfiles, featured = false }: { app: AppRow; sitterProfiles: Record<string, SitterInfo>; sitterAffinityProfiles?: Record<string, AffinitySitterInput>; featured?: boolean }) => {
  const navigate = useNavigate();
  const sitter = (app.sitter?.id && sitterProfiles[app.sitter.id]) || app.sitter;
  const sitTitle = app.sit?.title || "";
  const dateRange = formatDateRangeFr(app.sit?.start_date, app.sit?.end_date) ?? "";

  const sitLink = app.sit_id ? `/sits/${app.sit_id}#candidatures` : null;

  const handleCardActivate = () => {
    if (sitLink) navigate(sitLink);
  };

  const stop = (cb: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    cb();
  };

  return (
    <div
      className={`bg-card border border-border rounded-2xl p-4 flex gap-4 transition-colors ${sitLink ? "cursor-pointer hover:border-primary/40 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40" : ""}`}
      role={sitLink ? "link" : undefined}
      tabIndex={sitLink ? 0 : undefined}
      aria-label={sitLink ? `Voir la candidature de ${capitalize(sitter?.first_name) || "ce gardien"} dans l'annonce` : undefined}
      onClick={sitLink ? handleCardActivate : undefined}
      onKeyDown={sitLink ? (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleCardActivate();
        }
      } : undefined}
    >
      <TrustHaloAvatar
        size="h-12 w-12"
        verified={sitter?.identity_verified}
        avgRating={sitter?.avgNote ? Number(sitter.avgNote) : null}
        sitsCount={sitter?.completed_sits_count}
      >
        {sitter?.avatar_url ? (
          <img src={avatarImageUrl(sitter.avatar_url, 48)} alt={`Photo de ${sitter.first_name || 'gardien'}`} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-primary/15 text-primary font-bold flex items-center justify-center text-lg font-sans">
            {sitter?.first_name?.charAt(0)?.toUpperCase() || "?"}
          </div>
        )}
      </TrustHaloAvatar>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground">{capitalize(sitter?.first_name)}</p>
        <p className="text-xs text-muted-foreground font-sans mt-0.5 truncate">
          {sitTitle}{dateRange ? ` · ${dateRange}` : ""}
        </p>
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          {sitter?.avgNote ? (
            <span className="text-xs font-sans text-primary font-medium">★ {sitter.avgNote}</span>
          ) : (
            <span className="text-xs font-sans text-muted-foreground italic">Nouveau</span>
          )}
          {!featured && sitter?.id && sitterAffinityProfiles?.[sitter.id] ? (
            <OwnerToSitterAffinity
              sitterProfile={sitterAffinityProfiles[sitter.id]}
              context="owner_dashboard_applications"
              targetId={sitter.id}
              size="sm"
              showCta={false}
              scope="list"
            />
          ) : null}
        </div>
        {featured && sitter?.id && sitterAffinityProfiles?.[sitter.id] ? (
          <FeaturedAffinityBlock
            sitterProfile={sitterAffinityProfiles[sitter.id]}
            sitterId={sitter.id}
          />
        ) : null}
        <div className="flex gap-2 mt-3 flex-wrap">
          {sitter?.id ? (
            <button
              type="button"
              onClick={stop(() => navigate(sitterProfileHref(sitter.id, "candidature")))}
              className="border border-border text-muted-foreground rounded-xl px-3 py-1.5 text-xs font-sans hover:bg-accent transition-colors"
            >
              Voir le profil
            </button>
          ) : null}
          <button
            type="button"
            onClick={stop(() => navigate("/messages"))}
            className="bg-primary text-primary-foreground rounded-xl px-4 py-1.5 text-xs font-sans font-medium hover:bg-primary/90 transition-colors"
          >
            Répondre
          </button>
        </div>
      </div>
    </div>
  );
});
AppCard.displayName = "AppCard";

const ApplicationsSection = memo(({ recentApps, sitterProfiles, sitterBadges, sitterAffinityProfiles, loading = false }: ApplicationsSectionProps) => {
  // "Non lues" = candidatures réellement en attente de première réponse.
  // 'discussing' a déjà été ouvert/répondu → va dans "déjà consultées".
  const unread = recentApps.filter(a => a.status === "pending");
  const read = recentApps.filter(a => a.status !== "pending");

  // Dès que le propriétaire voit sa liste de candidatures pending dans son
  // dashboard, on marque ces candidatures comme "vues" (idempotent, non
  // bloquant). Sans cela, un propriétaire qui consulte tout depuis son
  // dashboard sans jamais ouvrir /sits/:id laisse le gardien avec un
  // "toujours pas vu" trompeur. Le trigger enforce_application_status_transitions
  // autorise la transition pending → viewed depuis un UPDATE owner direct.
  const markedRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (loading) return;
    const sitIds = Array.from(new Set(unread.map(a => a.sit_id).filter(Boolean))) as string[];
    const toMark = sitIds.filter(id => !markedRef.current.has(id));
    if (toMark.length === 0) return;
    toMark.forEach(id => markedRef.current.add(id));
    // Le builder Supabase est paresseux : sans consommation de la promesse,
    // aucune requête HTTP n'est émise.
    void (async () => {
      for (const sitId of toMark) {
        const { data, error } = await supabase.rpc("mark_sit_applications_viewed" as any, { p_sit_id: sitId });
        if (error) {
          logger.error("mark_sit_applications_viewed failed", { sitId, code: error.code, message: error.message });
          continue;
        }
        logger.info("mark_sit_applications_viewed ok", { sitId, updated: data });
      }
    })();
  }, [loading, unread]);

  // « Voir toutes » : retiré entièrement de l'UI pendant le chargement,
  // affiché ensuite uniquement s'il y a des candidatures à consulter.
  const seeAllAction = loading
    ? undefined
    : recentApps.length > 0
      ? (
        <Link to="/sits" className="text-xs text-primary hover:underline font-medium">
          Voir toutes
        </Link>
      )
      : undefined;

  // Si aucune candidature non lue mais des consultées : on n'affiche pas le doublon
  // d'empty state (déjà couvert par MonAnnonceCard) ni un DashSection avec titre
  // redondant. On rend un accordéon compact autonome.
  const onlyRead = !loading && unread.length === 0 && read.length > 0;

  if (onlyRead) {
    return (
      <Accordion type="single" collapsible className="rounded-2xl border border-border bg-card overflow-hidden">
        <AccordionItem value="read" className="border-0">
          <AccordionTrigger className="px-4 py-3 text-sm font-medium text-foreground hover:no-underline">
            <span className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-[2px] text-muted-foreground font-sans font-semibold">
                Historique
              </span>
              <span className="text-muted-foreground">·</span>
              {read.length} candidature{read.length > 1 ? "s" : ""} déjà consultée{read.length > 1 ? "s" : ""}
            </span>
          </AccordionTrigger>
          <AccordionContent className="px-4 pb-4">
            <div className="space-y-3">
              {read.map((a, i) => <AppCard key={a.id} app={a} sitterProfiles={sitterProfiles} sitterAffinityProfiles={sitterAffinityProfiles} featured={i === 0} />)}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    );
  }

  const sectionTitle = "Candidatures reçues non lues";

  return (
    <DashSection title={sectionTitle} action={seeAllAction}>
      {loading ? (
        <div className="space-y-3" role="status" aria-busy="true" aria-label="Chargement des candidatures reçues">
          <AppCardSkeleton />
          <AppCardSkeleton />
          <span className="sr-only">Chargement des candidatures reçues…</span>
        </div>
      ) : unread.length === 0 && read.length === 0 ? (
        <p className="text-sm text-muted-foreground font-sans italic py-4 text-center">Les candidatures reçues s'afficheront ici</p>
      ) : unread.length > 0 ? (
        <div className="space-y-3">
          {unread.map((a, i) => <AppCard key={a.id} app={a} sitterProfiles={sitterProfiles} sitterAffinityProfiles={sitterAffinityProfiles} featured={i === 0} />)}
        </div>
      ) : null}
      {loading ? (
        <Accordion type="single" collapsible defaultValue="read-loading" className="mt-4">
          <AccordionItem value="read-loading" className="border rounded-xl">
            <AccordionTrigger
              disabled
              aria-disabled="true"
              aria-busy="true"
              aria-label="Chargement des candidatures déjà consultées"
              className="px-4 py-3 text-sm text-muted-foreground hover:no-underline opacity-60 cursor-not-allowed pointer-events-none [&>svg]:opacity-40"
            >
              <span className="flex items-center gap-2">
                Candidatures déjà consultées
                <Skeleton className="inline-block h-3 w-8 align-middle" />
              </span>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <div className="space-y-3" role="status" aria-busy="true" aria-label="Chargement des candidatures déjà consultées">
                <AppCardSkeleton />
                <AppCardSkeleton />
                <span className="sr-only">Chargement des candidatures déjà consultées…</span>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ) : read.length > 0 ? (
        <Accordion type="single" collapsible className="mt-4">
          <AccordionItem value="read" className="border rounded-xl">
            <AccordionTrigger className="px-4 py-3 text-sm text-muted-foreground hover:no-underline">
              Candidatures déjà consultées ({read.length})
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <div className="space-y-3">
                {read.map((a, i) => <AppCard key={a.id} app={a} sitterProfiles={sitterProfiles} sitterAffinityProfiles={sitterAffinityProfiles} featured={unread.length === 0 && i === 0} />)}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ) : null}
    </DashSection>
  );
});


ApplicationsSection.displayName = "ApplicationsSection";
export default ApplicationsSection;
