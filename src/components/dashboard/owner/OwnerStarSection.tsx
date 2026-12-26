/**
 * OwnerStarSection (vague 10), LA star contextuelle du dashboard propriétaire.
 *
 * Une seule carte vedette à la fois, choisie par priorité :
 *   a) garde en cours       -> "Suivre la garde"
 *   b) candidatures pending -> "Découvrir sa candidature" (ring d'affinité
 *      réciproque si calculable, avatar sinon)
 *   c) brouillon            -> "Reprendre mon annonce"
 *   d) aucune annonce       -> bouton « Publier mon annonce de garde » vers
 *      /sits/create (lot A6, décision du 14/10/2026 : le champ « une phrase »
 *      SitDraftFromPrompt, 421 vues depuis le 01/09 pour 0 brouillon, reste
 *      dans le dépôt, démonté)
 *
 * Réutilise strictement les données déjà chargées par OwnerDashboard :
 * pas de fetch supplémentaire. Toutes les copies suivent les règles
 * éditoriales (vouvoiement, pas d'emoji, pas de tiret cadratin).
 */
import { formatDateRangeFr } from "@/lib/formatDateRangeFr";
import { canShowAffinityPercent } from "@/lib/affinityDisplay";
import { Link } from "@/lib/router-compat";
import { useRef, useState } from "react";
import { getOptimizedImageUrl } from "@/lib/imageOptim";
import AffinityRing from "@/components/matching/AffinityRing";
import { useViewerOwnerForAffinity } from "@/hooks/useViewerOwnerForAffinity";
import {
  computeAffinityResultFull,
  type AffinityResult,
  type AffinitySitterInput,
} from "@/lib/affinityScore";
import type { AppRow, SitterInfo, SitRow } from "./types";
import { capitalize } from "./helpers";
import type { OwnerPrimaryAction } from "@/hooks/useOwnerPrimaryAction";
import { trackEvent } from "@/lib/analytics";
import { useImpressionOnce } from "@/hooks/useImpressionOnce";
import { selectOwnerStarVariant } from "@/lib/ownerStarVariant";
import { avatarImageUrl } from "@/lib/storageImage";
import { staleSuffix } from "@/lib/applicationsAwaiting";
import { daysFromToday } from "@/lib/calendarDate";
import { RepublishAlmaDialog } from "@/components/ai/alma/RepublishAlmaDialog";
import {
  REPUBLISH_CTA_LABEL,
  REPUBLISH_OTHER_LABEL,
  republishStarCopy,
  type RepublishSource,
} from "@/lib/ownerRepublish";

const DATE_FMT = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
});

// Plage en tête de ligne : majuscule initiale, année toujours présente.
const formatDateRange = (start?: string | null, end?: string | null): string | null => {
  const r = formatDateRangeFr(start, end);
  return r ? r.charAt(0).toUpperCase() + r.slice(1) : null;
};

// Vague 15 : passe par un token CSS pour s'assombrir en dark.
const PLACEHOLDER_BG = "var(--photo-placeholder-green)";

/* ------------------------------------------------------------------ */
/*  En-tête de section (eyebrow terracotta + titre Playfair)          */
/* ------------------------------------------------------------------ */
const SectionHeader = ({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) => (
  <header className="mb-[22px]">
    <div className="flex items-center gap-[8px]">
      <span
        aria-hidden="true"
        className="inline-block bg-secondary"
        style={{ width: "20px", height: "2px" }}
      />
      <p
        className="text-secondary uppercase"
        style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.16em" }}
      >
        {eyebrow}
      </p>
    </div>
    <h2
      className="font-heading text-foreground mt-[8px]"
      style={{ fontSize: "22px", fontWeight: 600, lineHeight: 1.25 }}
    >
      {title}
    </h2>
    {subtitle && (
      <p
        className="font-sans text-muted-foreground mt-[8px]"
        style={{ fontSize: "13px", lineHeight: 1.4 }}
      >
        {subtitle}
      </p>
    )}
  </header>
);

/* ------------------------------------------------------------------ */
/*  Bouton primaire unique de la section                              */
/* ------------------------------------------------------------------ */
const PrimaryCta = ({
  to,
  children,
  onClick,
}: {
  to: string;
  children: React.ReactNode;
  onClick?: () => void;
}) => (
  <Link
    to={to}
    onClick={onClick}
    className="inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground font-bold transition-colors hover:bg-primary/90"
    style={{
      padding: "10px 18px",
      minHeight: "44px",
      fontSize: "14px",
      fontWeight: 700,
      boxShadow: "0 6px 14px rgba(44,109,80,0.24)",
    }}
  >
    {children}
  </Link>
);

/* ================================================================== */
/*  A. Garde en cours                                                 */
/* ================================================================== */
const OngoingCard = ({
  sit,
  sitter,
  coverPhoto,
  onCtaClick,
}: {
  sit: SitRow;
  sitter?: SitterInfo | null;
  coverPhoto?: string | null;
  onCtaClick?: () => void;
}) => {
  const dates = formatDateRange(sit.start_date, sit.end_date);
  const daysLeft = sit.end_date
    ? Math.max(0, daysFromToday(sit.end_date) ?? 0)
    : null;
  const cover = coverPhoto ? getOptimizedImageUrl(coverPhoto, 900, 78) : null;
  const sitterName = sitter?.first_name ? capitalize(sitter.first_name) : "Votre gardien";

  return (
    <article className="notebook-card relative">
      <div className="notebook-card-paper absolute inset-0" aria-hidden="true" />
      <div
        className="relative w-full"
        style={{ height: "150px", background: cover ? undefined : PLACEHOLDER_BG }}
      >
        {cover && (
          <img
            src={cover}
            alt={sit.title || "Votre maison"}
            className="w-full h-full object-cover"
            loading="lazy"
            width={900}
            height={300}
          />
        )}
      </div>
      <div
        style={{ padding: "22px" }}
        className="relative flex items-start gap-[22px] pr-[34px] sm:pr-[44px]"
      >
        <div className="w-14 h-14 rounded-full overflow-hidden bg-primary/10 shrink-0 flex items-center justify-center">
          {sitter?.avatar_url ? (
            <img src={avatarImageUrl(sitter.avatar_url, 56)} alt="" className="w-full h-full object-cover" loading="lazy" />
          ) : (
            <span className="font-heading font-bold text-primary text-xl">
              {sitterName.charAt(0)}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3
            className="font-heading text-foreground"
            style={{ fontSize: "19px", fontWeight: 600, lineHeight: 1.3 }}
          >
            {sitterName} veille sur votre maison.
          </h3>
          {dates && (
            <p className="text-muted-foreground mt-[8px]" style={{ fontSize: "13.5px" }}>
              {dates}
              {daysLeft !== null && (
                <> · fin dans {daysLeft} jour{daysLeft > 1 ? "s" : ""}</>
              )}
            </p>
          )}
          <div className="mt-[22px]">
            <PrimaryCta to={`/sits/${sit.id}`} onClick={onCtaClick}>Suivre la garde</PrimaryCta>
          </div>
        </div>
      </div>
      <div className="notebook-card-edge" aria-hidden="true" />
    </article>
  );
};

/* ================================================================== */
/*  B. Candidatures en attente                                        */
/* ================================================================== */
const ApplicationCard = ({
  app,
  sitter,
  affinity,
  affinityInput,
  extraCount,
  othersHref = "/sits",
  onCtaClick,
}: {
  app: AppRow;
  sitter: SitterInfo | null;
  affinity: AffinityResult | null;
  affinityInput: AffinitySitterInput | null;
  extraCount: number;
  /** Lot D3 : les autres candidatures de l'annonce quand elles portent toutes sur la même. */
  othersHref?: string;
  onCtaClick?: () => void;
}) => {
  const firstName = sitter?.first_name ? capitalize(sitter.first_name) : "Un gardien";
  const dates = formatDateRange(app.sit?.start_date, app.sit?.end_date);
  const meta: string[] = [];
  if (typeof sitter?.completed_sits_count === "number" && sitter.completed_sits_count > 0) {
    meta.push(`${sitter.completed_sits_count} garde${sitter.completed_sits_count > 1 ? "s" : ""} réalisée${sitter.completed_sits_count > 1 ? "s" : ""}`);
  }
  const rating = sitter?.avgNote ? Number(sitter.avgNote) : null;
  if (rating && !Number.isNaN(rating)) meta.push(`${rating} sur 5 en moyenne`);

  const chips = (affinity?.matched ?? []).slice(0, 2);
  // L'anneau n'affiche un chiffre que s'il est fiable ; un profil avec refus
  // déclaré ne reçoit pas d'anneau de mise en avant (il reste listé).
  const showRing =
    !!affinity &&
    !!affinityInput &&
    typeof affinity.score === "number" &&
    affinity.scoreReliable &&
    canShowAffinityPercent(affinity) &&
    !affinity.hasDeclaredIncompatibility;

  return (
    <article
      className="notebook-card relative"
      style={{ padding: "22px" }}
    >
      <div className="notebook-card-paper absolute inset-0" aria-hidden="true" />
      <div className="relative flex items-start gap-[22px] pr-[14px] sm:pr-[22px]">
        {showRing ? (
          // Chiffre affiché = score BRUT (décision du 23/08/2026, surface
          // CANDIDATURES) : à 2,5 candidatures par annonce le chiffre ne
          // sert pas à trier, il sert à oser dire oui.
          <AffinityRing score={affinity!.score} result={affinity} />
        ) : (
          <div className="w-16 h-16 rounded-full overflow-hidden bg-primary/10 shrink-0 flex items-center justify-center">
            {sitter?.avatar_url ? (
              <img src={avatarImageUrl(sitter.avatar_url, 56)} alt="" className="w-full h-full object-cover" loading="lazy" />
            ) : (
              <span className="font-heading font-bold text-primary text-xl">
                {firstName.charAt(0)}
              </span>
            )}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h3
            className="font-heading text-foreground"
            style={{ fontSize: "19px", fontWeight: 600, lineHeight: 1.3 }}
          >
            {firstName} aimerait garder votre maison.
          </h3>
          {(dates || meta.length > 0) && (
            <p
              className="text-muted-foreground mt-[8px]"
              style={{ fontSize: "13.5px", lineHeight: 1.4 }}
            >
              {[dates, ...meta].filter(Boolean).join(" · ")}
            </p>
          )}

          {chips.length > 0 && (
            <div className="flex flex-wrap gap-[8px] mt-[14px]">
              {chips.map((c) => (
                <span
                  key={c}
                  className="rounded-full text-primary"
                  style={{
                    backgroundColor: "hsl(var(--primary) / 0.1)",
                    padding: "4px 12px",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  {c}
                </span>
              ))}
            </div>
          )}

          <div className="mt-[22px] flex flex-wrap items-center gap-[14px]">
            <PrimaryCta to={app.sit_id ? `/sits/${app.sit_id}#candidatures` : "/sits"} onClick={onCtaClick}>
              Découvrir sa candidature
            </PrimaryCta>
            {extraCount > 0 && (
              <Link
                to={othersHref}
                className="text-primary hover:underline"
                style={{ fontSize: "13px", fontWeight: 700 }}
              >
                Voir les autres candidatures
              </Link>
            )}
          </div>
        </div>
      </div>
      <div className="notebook-card-edge" aria-hidden="true" />
    </article>
  );
};

const ApplicationsStar = ({
  pendingApps,
  sitterProfiles,
  sitterAffinityProfiles,
  onCtaClick,
  oldestWaitingDays = 0,
}: {
  pendingApps: AppRow[];
  sitterProfiles: Record<string, SitterInfo>;
  sitterAffinityProfiles?: Record<string, AffinitySitterInput>;
  onCtaClick?: () => void;
  /** Lot X3a (A-05) : ancienneté de la plus ancienne candidature en attente. */
  oldestWaitingDays?: number;
}) => {
  const { owner } = useViewerOwnerForAffinity();

  // Choix du candidat mis en avant (décision du 23/08/2026, surface
  // CANDIDATURES) :
  //  1. meilleur score BRUT : le volume réel (53 candidatures, 2,5 par
  //     annonce) ne justifie pas un classement pondéré. Baisser le niveau
  //     affiché ferait peser un risque sur les seules conversions que la
  //     plateforme produit, sans bénéfice de tri ;
  //  2. une incompatibilité déclarée (allergie, refus animaux/enfants) n'est
  //     jamais mise en avant, SAUF si c'est la seule candidature ;
  //  3. la section n'est JAMAIS vide dès qu'il existe une candidature :
  //     repli sur la plus récente (recentApps triées desc côté hook).
  let featured: AppRow = pendingApps[0];
  let featuredAffinity: AffinityResult | null = null;
  let featuredInput: AffinitySitterInput | null = null;

  if (owner) {
    let bestScore = -1;
    for (const app of pendingApps) {
      const sid = app.sitter?.id;
      const input = sid ? sitterAffinityProfiles?.[sid] : undefined;
      if (!input) continue;
      // Contexte annonce obligatoire (21/08/2026) : chaque candidature porte
      // son sit_id, les politiques accompagnants sont lues depuis l'annonce
      // concernée (embed sit de useOwnerDashboardData), jamais laissées à
      // null sur cette surface. Un null résiduel signifie colonne non
      // renseignée, neutre dans le moteur.
      const r = computeAffinityResultFull(
        {
          ...owner,
          accepts_sitter_pets: app.sit?.accepts_sitter_pets ?? null,
          accepts_sitter_children: app.sit?.accepts_sitter_children ?? null,
        },
        input,
      );
      if (r.hasDeclaredIncompatibility && pendingApps.length > 1) continue;
      if (r.score > bestScore) {
        bestScore = r.score;
        featured = app;
        featuredAffinity = r;
        featuredInput = input;
      }
    }
  }

  const featuredSitter = featured.sitter?.id
    ? sitterProfiles[featured.sitter.id] ?? featured.sitter
    : featured.sitter;
  const n = pendingApps.length;
  const sitIds = new Set(pendingApps.map((a) => a.sit_id).filter(Boolean));
  const othersHref = sitIds.size === 1 && featured.sit_id ? `/sits/${featured.sit_id}#candidatures` : "/sits";

  return (
    <>
      <SectionHeader
        eyebrow="Quelqu'un se propose"
        title={`${featuredSitter?.first_name ? capitalize(featuredSitter.first_name) : "Un gardien"} aimerait garder votre maison.`}
        subtitle={`${n} candidature${n > 1 ? "s" : ""} attend${n > 1 ? "ent" : ""} votre regard.${
          staleSuffix(oldestWaitingDays) ? ` ${staleSuffix(oldestWaitingDays)}` : ""
        }`}
      />
      <ApplicationCard
        app={featured}
        sitter={featuredSitter ?? null}
        affinity={featuredAffinity}
        affinityInput={featuredInput}
        extraCount={n - 1}
        othersHref={othersHref}
        onCtaClick={onCtaClick}
      />
    </>
  );
};

/* ================================================================== */
/*  C. Brouillon en cours                                             */
/* ================================================================== */
const DraftStar = ({ draft, onCtaClick }: { draft: SitRow; onCtaClick?: () => void }) => {
  const dates = formatDateRange(draft.start_date, draft.end_date);
  return (
    <>
      <SectionHeader
        eyebrow="Votre annonce vous attend"
        title="Votre annonce est presque prête."
      />
      <div
        style={{
          backgroundColor: "hsl(var(--secondary) / 0.12)",
          borderRadius: "20px",
          padding: "22px",
        }}
      >
        <p
          className="font-heading text-foreground"
          style={{ fontSize: "18px", fontWeight: 600, lineHeight: 1.3 }}
        >
          {draft.title || "Brouillon sans titre"}
        </p>
        {dates && (
          <p className="text-muted-foreground mt-[8px]" style={{ fontSize: "13.5px" }}>
            {dates}
          </p>
        )}
        <div className="mt-[22px]">
          <PrimaryCta to={`/sits/create?draftId=${draft.id}`} onClick={onCtaClick}>
            Reprendre mon annonce
          </PrimaryCta>
        </div>
      </div>
    </>
  );
};

/* ================================================================== */
/*  C bis. Lot P1 : brouillon sous une annonce en ligne               */
/* ================================================================== */
/**
 * L'annonce en ligne occupe la carte ; un brouillon devient une ligne
 * secondaire. Libellé neutre : le brouillon peut préparer une autre période
 * (jamais « cette garde »), jamais rapproché par titre.
 */
export const DraftLine = ({ draft, onCtaClick }: { draft: SitRow; onCtaClick?: () => void }) => {
  const dates = formatDateRangeFr(draft.start_date, draft.end_date) || "dates à choisir";
  return (
    <div
      data-testid="owner-star-draft-line"
      className="mt-[18px] border-t border-border px-4 sm:px-5 md:px-8 pt-[16px]"
    >
      <p className="text-foreground" style={{ fontSize: "14px", lineHeight: 1.45 }}>
        <span style={{ fontWeight: 600 }}>Brouillon en cours :</span>{" "}
        {draft.title || "sans titre"}, {dates}.
      </p>
      <div className="mt-[10px] flex flex-wrap items-center gap-x-[18px] gap-y-[8px]">
        <Link
          to={`/sits/create?draftId=${draft.id}`}
          onClick={onCtaClick}
          className="inline-flex items-center rounded-full border border-border text-foreground hover:bg-muted/40 transition-colors"
          style={{ padding: "8px 16px", minHeight: "44px", fontSize: "13.5px", fontWeight: 600 }}
        >
          Continuer ce brouillon
        </Link>
        <Link
          to="/sits?tab=drafts"
          className="text-primary hover:underline underline-offset-4"
          style={{ fontSize: "13.5px", fontWeight: 600 }}
        >
          Voir mes brouillons
        </Link>
      </div>
    </div>
  );
};

/* ================================================================== */
/*  D. Aucune annonce active                                          */
/* ================================================================== */
/** Lot A6 : destination unique du bouton de publication de la vedette. */
const OWNER_STAR_PUBLISH_PATH = "/sits/create";

const PublishStar = ({
  primaryAction,
  onCtaClick,
}: {
  primaryAction: OwnerPrimaryAction | null;
  onCtaClick?: () => void;
}) => {
  // Brouillon prêt sans annonce publiée : même reprise qu'avant le lot A6.
  if (primaryAction?.action === "publish_draft" && primaryAction.draftId) {
    const draftId = primaryAction.draftId;
    return (
      <>
        <SectionHeader
          eyebrow="Votre annonce vous attend"
          title="Votre brouillon est prêt, il reste la publication."
          subtitle="Une fois publiée, votre annonce se voit partout en France, et les gardiens proches sont prévenus."
        />
        <PrimaryCta
          to={`/sits/create?resume=${draftId}`}
          onClick={() => {
            onCtaClick?.();
            void trackEvent("owner_primary_action_publish_draft_click", {
              metadata: { draft_id: draftId },
            });
          }}
        >
          Reprendre et publier
        </PrimaryCta>
      </>
    );
  }

  return (
    <div data-testid="owner-star-publish">
      <SectionHeader
        eyebrow="Publier une annonce"
        title="Votre annonce se voit partout en France."
        subtitle="Les gardiens proches sont prévenus dès sa publication. Alma vous accompagne à chaque étape."
      />
      <PrimaryCta
        to={OWNER_STAR_PUBLISH_PATH}
        onClick={() => {
          onCtaClick?.();
          void trackEvent("owner_publish_cta_clicked", {
            source: "owner_dashboard_star",
            metadata: { source: "owner_dashboard_star", surface: "owner_dashboard" },
          });
        }}
      >
        Publier mon annonce de garde
      </PrimaryCta>
    </div>
  );
};

/* ================================================================== */
/*  E. Lot D6 (état P2) : déjà publié, rien en cours, republier                 */
/* ================================================================== */
export const RepublishStar = ({
  source,
  onCtaClick,
}: {
  source: RepublishSource;
  onCtaClick?: () => void;
}) => {
  const [open, setOpen] = useState(false);
  const copy = republishStarCopy(source);
  return (
    <div data-testid="owner-star-republish">
      <SectionHeader eyebrow={copy.eyebrow} title={copy.title} subtitle={copy.subtitle} />
      <div className="flex flex-wrap items-center gap-x-[18px] gap-y-[10px]">
        <button
          type="button"
          aria-haspopup="dialog"
          data-testid="owner-star-republish-cta"
          onClick={() => {
            onCtaClick?.();
            setOpen(true);
          }}
          className="inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground font-bold transition-colors hover:bg-primary/90"
          style={{
            padding: "10px 18px",
            minHeight: "44px",
            fontSize: "14px",
            fontWeight: 700,
            boxShadow: "0 6px 14px rgba(44,109,80,0.24)",
          }}
        >
          {REPUBLISH_CTA_LABEL}
        </button>
        <Link
          to={OWNER_STAR_PUBLISH_PATH}
          className="text-primary hover:underline underline-offset-4"
          style={{ fontSize: "13.5px", fontWeight: 600 }}
        >
          {REPUBLISH_OTHER_LABEL}
        </Link>
      </div>
      {open && (
        <RepublishAlmaDialog open={open} onOpenChange={setOpen} sitId={source.id} sourceTitle={source.title} />
      )}
    </div>
  );
};

/* ================================================================== */
/*  Section wrapper                                                   */
/* ================================================================== */
export interface OwnerStarSectionProps {
  ongoingSit: SitRow | null | undefined;
  pendingApps: AppRow[];
  sitterProfiles: Record<string, SitterInfo>;
  sitterAffinityProfiles?: Record<string, AffinitySitterInput>;
  latestDraft: SitRow | null;
  propertyCoverPhoto?: string | null;
  /** Conservés pour compatibilité des appels : plus lus depuis le lot D1. */
  nearbyCount?: number;
  nearbyRadius?: number | null;
  showConcierge?: boolean;
  primaryAction: OwnerPrimaryAction | null;
  /** Lot D1 : annonce active (OwnerAnnonceSection) devenue contenu de la vedette. */
  activeAnnonce?: React.ReactNode;
  /** Lot X3a (A-05) : ancienneté (jours) de la plus ancienne candidature en attente. */
  oldestWaitingDays?: number;
  /** Lot D6 (état P2) : dernière annonce passée à republier (vedette « publish » seulement). */
  republishSource?: RepublishSource | null;
}

const OwnerStarSection = ({
  ongoingSit,
  pendingApps,
  sitterProfiles,
  sitterAffinityProfiles,
  latestDraft,
  propertyCoverPhoto,
  primaryAction,
  activeAnnonce,
  oldestWaitingDays = 0,
  republishSource = null,
}: OwnerStarSectionProps) => {
  const variant = selectOwnerStarVariant({
    ongoingSit,
    pendingAppsCount: pendingApps.length,
    hasActiveAnnonce: !!activeAnnonce,
    latestDraft,
  });

  // Lot D6 (état P2) : republier remplace « Publier » quand une annonce passée existe
  // (un brouillon prêt garde sa reprise).
  const showRepublish =
    variant === "publish" && !latestDraft && !!republishSource && primaryAction?.action !== "publish_draft";
  const eventVariant = showRepublish ? "republish" : variant;

  const sectionRef = useRef<HTMLElement | null>(null);
  useImpressionOnce(sectionRef, `owner_star:${eventVariant}`, () => {
    void trackEvent("dashboard_star_seen", {
      source: "owner_dashboard",
      metadata: { surface: "owner_dashboard", variant: eventVariant },
    });
  });

  const onCtaClick = () =>
    void trackEvent("dashboard_star_cta_clicked", {
      source: "owner_dashboard",
      metadata: { surface: "owner_dashboard", variant: eventVariant },
    });

  let content: React.ReactNode;

  if (ongoingSit) {
    const sitter = ongoingSit.applications?.find((a) => a.status === "accepted")?.sitter_id
      ? sitterProfiles[ongoingSit.applications.find((a) => a.status === "accepted")!.sitter_id]
      : null;
    content = (
      <>
        <SectionHeader
          eyebrow="En ce moment"
          title="Votre maison est entre de bonnes mains."
        />
        <OngoingCard sit={ongoingSit} sitter={sitter} coverPhoto={propertyCoverPhoto} onCtaClick={onCtaClick} />
      </>
    );
  } else if (pendingApps.length > 0) {
    content = (
      <ApplicationsStar
        pendingApps={pendingApps}
        sitterProfiles={sitterProfiles}
        sitterAffinityProfiles={sitterAffinityProfiles}
        onCtaClick={onCtaClick}
        oldestWaitingDays={oldestWaitingDays}
      />
    );
  } else if (activeAnnonce) {
    // Lot P1 : l'annonce en ligne passe avant le brouillon.
    content = (
      <>
        {activeAnnonce}
        {latestDraft && <DraftLine draft={latestDraft} onCtaClick={onCtaClick} />}
      </>
    );
  } else if (latestDraft) {
    content = <DraftStar draft={latestDraft} onCtaClick={onCtaClick} />;
  } else if (showRepublish && republishSource) {
    content = <RepublishStar source={republishSource} onCtaClick={onCtaClick} />;
  } else {
    content = <PublishStar primaryAction={primaryAction} onCtaClick={onCtaClick} />;
  }

  return (
    <section
      ref={sectionRef}
      data-dashboard-star="owner"
      aria-label="Votre priorité du moment"
      className="bg-card rounded-[22px] px-[22px] py-[26px] md:px-[34px] md:py-[32px]"
      style={{ boxShadow: "0 1px 2px rgba(29,27,22,0.04), 0 12px 32px rgba(29,27,22,0.07)" }}
    >
      {content}
    </section>
  );
};

export default OwnerStarSection;
