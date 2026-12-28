import { GradeShort } from "@/components/keys/GradeInfo";
import { sitPath } from "@/lib/sitUrl";
import { Link, useLocation } from "@/lib/router-compat";
import { storageImageUrl } from "@/lib/storageImage";
import { useAuth } from "@/contexts/AuthContext";

import FavoriteButton from "@/components/shared/FavoriteButton";
import AffinityBadge from "@/components/matching/AffinityBadge";
import { useAffinityWithShadow } from "@/hooks/useAffinityWithShadow";
import { useDepartementNames } from "@/hooks/useDepartementNames";
import { departementNameFromCode, formatCityDepartement } from "@/lib/locationLabel";
import { markMilestone } from "@/lib/perfMarks";
import { sitCommune, sitLocationLabel } from "@/lib/sitLocation";
import { projetMetaLine, projetNatureLabel } from "@/lib/projets";
import { STARTED_SIT_NOTICE, isStartedOpenSit } from "@/lib/sitStarted";
import { petSpeciesCountLabel } from "@/lib/petLabels";
import { isNewlyPublished, publishedAgoLabel } from "@/lib/publishedAgo";
import { parisTodayIso } from "@/lib/sitSearchRules";
import { visitorPeriodFromDates } from "@/lib/sitPeriod";


import { PawPrint, Cat, Bird } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { isLookOn } from "@/lib/lookPreview";

const speciesIcon: Record<string, typeof PawPrint> = {
  dog: PawPrint, cat: Cat, horse: PawPrint, bird: Bird, rodent: PawPrint,
  fish: PawPrint, reptile: PawPrint, farm_animal: Bird, nac: PawPrint,
};

export interface SearchListingCardProps {
  item: any;
  listIndex?: number;
  tab: "sits" | "missions";
  /**
   * Rayon de recherche, utilisé uniquement pour signaler une garde hors zone.
   * Sans valeur, aucune annonce n'est marquée hors zone.
   */
  radius?: number;
  hasAccess: boolean;
  testDemoMode: boolean;
  formatDate: (d: string | null) => string;
  viewerSitterProfile?: any;
  /** Lot CLE11 : grade du propriétaire (2 et plus), lu par la liste. */
  ownerGradeLevel?: number | null;
}


const SearchListingCard = ({
  item,
  listIndex,
  tab,
  radius = Number.POSITIVE_INFINITY,
  hasAccess,
  testDemoMode,
  formatDate,
  viewerSitterProfile,
  ownerGradeLevel = null,
}: SearchListingCardProps) => {
  // Annonce de garde : lieu résolu par la recherche (resolveSitPlace, profil
  // propriétaire puis repli annonce), jamais un mélange des deux sources.
  // Mission : profil comme auparavant.
  const departementNames = useDepartementNames();
  const isSitPlace = "locationDept" in (item as any);
  const deptName = departementNameFromCode(
    isSitPlace ? (item as any).locationDept : item.owner?.departement_code || (item as any).departement_code,
    departementNames,
  );
  const commune = isSitPlace
    ? (((item as any).locationCity ?? "").trim() || null)
    : sitCommune({ sitCity: (item as any).city, ownerCity: item.owner?.city });
  const locationLabel = commune
    ? formatCityDepartement(commune, deptName)
    : isSitPlace
    ? (deptName ? `Lieu à préciser, ${deptName}` : "Lieu à préciser")
    : sitLocationLabel({ postalCode: (item.owner as any)?.postal_code, departementName: deptName });

  const missionPhotos = Array.isArray((item as any).photos) ? (item as any).photos.filter(Boolean) : [];
  const photos: string[] = item.property?.photos || missionPhotos;
  const coverPhoto = (item as any).cover_photo_url || item.property?.cover_photo_url || photos[0] || (item as any).ownerGalleryFirstPhoto || null;
  const petGroups: Record<string, string[]> = {};
  (item.pets || []).forEach((p: any) => {
    if (!petGroups[p.species]) petGroups[p.species] = [];
    petGroups[p.species].push(p.name);
  });
  const isMission = tab === "missions";
  // Un projet participatif garde son habillage d'annonce dans tous les flux :
  // le discriminant est la catégorie, pas l'onglet.
  const isProjet = (item as any).category === "projet";
  const isDemo = !!item.is_demo;
  const isAssigned = !isMission && !!item.isAssigned;
  const isCompleted = !isMission && !!item.isCompleted;
  const isPast = !isMission && !!item.isPast;
  // Une garde n'est réellement passée que si sa date de fin est antérieure à
  // aujourd'hui. Le statut (archivée, terminée) ne suffit pas.
  const isDateElapsed = (() => {
    const raw = (item as any).end_date;
    if (!raw) return false;
    const end = new Date(raw);
    if (isNaN(end.getTime())) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    return end.getTime() < today.getTime();
  })();
  const isInactive = isAssigned || isCompleted || isPast;
  // Lot Z2 (A-12) : garde publiée dont le début est passé, sans gardien retenu.
  const isStarted = !isMission && !isDemo && !isInactive && isStartedOpenSit(item as any);
  // Lot Y1 : une annonce au plafond reste ouverte et s'affiche comme les
  // autres en recherche ; « Candidatures complètes » se lit sur la fiche,
  // calculé à partir des candidatures vivantes. accepting_applications à
  // false n'est plus qu'un choix du propriétaire (annonce close).
  const isOutOfZone =
    !isMission &&
    !isDemo &&
    typeof item.distance === "number" &&
    typeof radius === "number" &&
    item.distance > radius;
  // Lot RCH4 : espèces en toutes lettres (« 2 chats ») et ancienneté de
  // publication, seulement si published_at est renseigné.
  const speciesText = Object.entries(petGroups)
    .map(([species, names]) => petSpeciesCountLabel(species, names.length))
    .filter(Boolean)
    .join(", ");
  const publishedAgo = publishedAgoLabel((item as any).published_at);
  const isNewSit = isNewlyPublished((item as any).published_at);
  const distanceText = typeof item.distance === "number"
    ? `${item.distance < 1 ? "< 1" : Math.round(item.distance).toLocaleString("fr-FR").replace(/\s/g, "\u202F")} km`
    : null;
  // Lot LIS15 (14/12/2026, revue de tous les écrans au téléphone, lot D « espace gardien ») :
  // /search côté gardien mesurait 7,8 écrans (carte photo 4:3 de 440 px par garde). Au téléphone
  // avec l'allure, une garde par ligne : vignette, distance et lieu, titre, animaux et dates, affinité.
  const lookPhone = useIsMobile() && isLookOn();
  const { full: affinity, displayed: affinityDisplayed } = useAffinityWithShadow(
    item.ownerMatch ? { ...item.ownerMatch, pets: item.pets || [] } : null,
    viewerSitterProfile ?? null,
    {
      context: "search_listing",
      targetId: item.id,
      enabled: !isMission && !isDemo && !isInactive,
    },
  );



  const location = useLocation();
  const isPublicContext = location.pathname.startsWith("/annonces") || location.pathname.startsWith("/petites-missions") || location.pathname.startsWith("/search");
  const { isAuthenticated, user } = useAuth();
  // Seuls le propriétaire et le gardien accepté accèdent à la vue membre non
  // masquée ; les autres comptes authentifiés vont sur la version publique.
  const isOwnerOfSit = !!user && !!(item as any).user_id && (item as any).user_id === user.id;
  const isAcceptedSitterOfSit =
    (item as any).viewerApplicationStatus === "accepted" ||
    (item as any).isAcceptedSitter === true;
  const linkTo = isMission
    ? `/petites-missions/${item.id}`
    : isDemo
    ? `/annonces/demo/${item.slug || item.id}`
    : isAuthenticated && (isOwnerOfSit || isAcceptedSitterOfSit)
    ? `/sits/${item.id}`
    : sitPath(item as { slug?: string | null; id: string });

  const isClickable = (isDemo || hasAccess || isPublicContext || isAuthenticated);

  // Lot RCH10 : l'année s'affiche dès que la garde finit une autre année que
  // l'année en cours (« 9 janv. → 20 janv. 2027 »).
  const endYear = typeof item.end_date === "string" ? item.end_date.slice(0, 4) : null;
  const yearSuffix = endYear && /^\d{4}$/.test(endYear) && endYear !== parisTodayIso().slice(0, 4) ? ` ${endYear}` : "";
  // Lot RGPD1 : un visiteur non connecté voit la période, jamais les dates exactes.
  const dateLabel = !isMission && item.start_date
    ? (isAuthenticated
      ? `${formatDate(item.start_date)} → ${formatDate(item.end_date)}${yearSuffix}`
      : visitorPeriodFromDates(item.start_date, item.end_date))
    : null;
  const photoAlt = isMission
    ? ""
    : `Photo de la garde${commune ? ` à ${commune}` : ""}${item.title?.trim() ? ` : ${item.title.trim()}` : ""}`;

  const missionCategoryLabel: Record<string, string> = {
    garden: "Jardin",
    animals: "Animaux",
    skills: "Compétences",
    house: "Maison",
    errand: "Courses",
    tech: "Technique",
    company: "Compagnie",
    home: "Maison",
    other: "Autre",
  };

  // ─── Card « projet participatif » ───
  // Un projet vit en base dans small_missions, mais il se lit comme une
  // annonce : même habillage que la carte sit, quel que soit le flux qui
  // l'affiche. Le test passe donc AVANT celui de l'onglet missions.
  if (isProjet) {
    const projetLink = `/projets/${item.slug || item.id}`;
    const projetMeta = projetMetaLine(
      item.date_needed,
      item.end_date,
      item.duration_estimate,
      (item as any).mois_accueil,
    );
    const natureLabel = projetNatureLabel((item as any).nature_projet);

    const projetCard = (
      <article
        className={`group relative flex h-full flex-col ${isClickable ? "cursor-pointer" : ""}`}
        data-testid="search-card-projet"
        data-list-index={typeof listIndex === "number" ? listIndex + 1 : undefined}
      >
        <div
          className={`relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted border border-black/[0.06] shadow-[0_1px_3px_rgba(11,31,26,0.05),0_4px_16px_-4px_rgba(11,31,26,0.06)] transition-all duration-500 ease-out ${
            isClickable ? "group-hover:shadow-[0_4px_12px_rgba(11,31,26,0.08),0_16px_40px_-8px_rgba(11,31,26,0.10)]" : ""
          }`}
        >
          {coverPhoto ? (
            <img
              src={storageImageUrl(coverPhoto, { width: 880, height: 660 })}
              alt=""
              className={`w-full h-full object-cover transition-transform duration-[900ms] ease-out ${isClickable ? "group-hover:scale-[1.03]" : ""}`}
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/40">
              <PawPrint className="h-10 w-10" />
            </div>
          )}

          {natureLabel && (
            <span
              className="absolute top-3 left-3 bg-background/85 backdrop-blur-sm text-foreground border border-black/[0.06] text-[10px] font-semibold uppercase tracking-[0.16em] px-2 py-0.5 rounded-full shadow-sm"
              data-testid="projet-nature-badge"
            >
              {natureLabel}
            </span>
          )}
        </div>

        <div className="mt-4 px-0.5 flex flex-col flex-1">
          <p className="text-[11px] uppercase tracking-[0.16em] font-medium truncate text-primary/70">
            <span className="truncate">{locationLabel}</span>
          </p>

          <div className="mt-1.5 flex items-start justify-between gap-2">
            <h3 className="font-sans text-[15px] sm:text-[16px] font-medium leading-snug text-foreground line-clamp-2">
              {item.title || "Sans titre"}
            </h3>
          </div>

          {projetMeta && (
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground">
              <span>{projetMeta}</span>
            </div>
          )}

          <div className="mt-auto" />
        </div>
      </article>
    );

    return isClickable ? <Link to={projetLink} aria-label={`Voir le projet : ${item.title || "Sans titre"}`}>{projetCard}</Link> : <>{projetCard}</>;
  }

  if (isMission) {
    const categoryGradient: Record<string, string> = {
      garden: "from-[hsl(95_35%_88%)] to-[hsl(95_30%_78%)]",
      animals: "from-[hsl(28_55%_88%)] to-[hsl(28_50%_78%)]",
      skills: "from-[hsl(210_45%_90%)] to-[hsl(210_40%_80%)]",
      house: "from-[hsl(35_45%_90%)] to-[hsl(35_40%_80%)]",
      home: "from-[hsl(35_45%_90%)] to-[hsl(35_40%_80%)]",
      errand: "from-[hsl(265_35%_90%)] to-[hsl(265_30%_82%)]",
      tech: "from-[hsl(200_35%_90%)] to-[hsl(200_30%_80%)]",
      company: "from-[hsl(340_40%_92%)] to-[hsl(340_35%_84%)]",
      other: "from-muted to-muted",
    };
    const catLabel = missionCategoryLabel[item.category] || "Entraide";

    const missionCard = (
      <article
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-primary/40 hover:shadow-lg ${isClickable ? "cursor-pointer" : ""} ${testDemoMode ? (isDemo ? "card-test-demo" : "card-test-real") : ""}`}
        data-testid={isDemo ? "search-card-demo" : "search-card-real"}
        data-demo={isDemo ? "true" : "false"}
        data-list-index={typeof listIndex === "number" ? listIndex + 1 : undefined}
      >
        {testDemoMode && typeof listIndex === "number" && (
          <span
            className={`absolute z-20 top-2 left-2 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shadow ${isDemo ? "bg-amber-500 text-amber-50" : "bg-sky-500 text-sky-50"}`}
            data-testid="search-card-position"
          >
            #{listIndex + 1} {isDemo ? "DEMO" : "REAL"}
          </span>
        )}

        <div className="relative aspect-square w-full overflow-hidden bg-muted">
          {coverPhoto ? (
            <img
              src={storageImageUrl(coverPhoto, { width: 512, height: 512 })}
              alt=""
              className={`h-full w-full object-cover transition-transform duration-500 ${isClickable ? "group-hover:scale-105" : ""}`}
              loading="lazy"
            />
          ) : (
            <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${categoryGradient[item.category] || categoryGradient.other}`}>
              <span className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-foreground/55">
                {catLabel}
              </span>
            </div>
          )}
          {isDemo && (
            <span className="absolute top-1.5 left-1.5 rounded-full bg-warning px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.14em] text-warning-foreground shadow-sm">
              Ex.
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-2.5">
          <p className="mb-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-primary">
            {catLabel}
          </p>
          <h3 className="font-heading text-[13px] font-semibold leading-snug text-foreground line-clamp-2">
            {item.title || "Sans titre"}
          </h3>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted-foreground">
            <span className="truncate">{commune || locationLabel}</span>
            {item.distance != null && (
              <span>· {item.distance < 1 ? "<1" : Math.round(item.distance)} km</span>
            )}
          </div>

          {item.exchange_offer && (
            <div className="mt-1.5 rounded-md bg-muted/70 px-2 py-1 text-[11px] leading-snug text-foreground line-clamp-2">
              <span className="font-semibold text-foreground">Échange : </span>
              {item.exchange_offer}
            </div>
          )}

          <div className="mt-auto flex items-center justify-end pt-2">
            <span className="text-[11px] font-semibold text-primary transition-transform group-hover:translate-x-0.5">
              Voir →
            </span>
          </div>
        </div>
      </article>
    );

    return isClickable ? <Link to={linkTo} className="block h-full">{missionCard}</Link> : <>{missionCard}</>;
  }

  // ─── Card « sit » : refonte 2026 (grille éditoriale calme) ───
  // Principes : photo 4:3 propre (pas de badge lourd en overlay), méta sous
  // l'image, badge affinité en pill sémantique ton-sur-ton (« Très compatible »
  // si score ≥ 60 %, silence sinon), ombre 2 couches subtile, bordure 1 px 6 %.
  // Indisponibles : overlay blanc 40 % (jamais grayscale agressif ni noir).
  if (lookPhone) {
    const row = (
      <article
        className={`flex min-h-[112px] items-center gap-3 border-b border-border py-3 ${isInactive ? "opacity-70" : ""}`}
        aria-disabled={isInactive || undefined}
        data-testid={isDemo ? "search-card-demo" : "search-card-real"}
        data-look-row="sit"
        data-list-index={typeof listIndex === "number" ? listIndex + 1 : undefined}
      >
        <span className="relative h-[84px] w-[104px] shrink-0 overflow-hidden rounded-xl bg-muted">
          {coverPhoto ? (
            <img
              src={storageImageUrl(coverPhoto, { width: 208, height: 168 })}
              alt={photoAlt}
              width={104}
              height={84}
              className="h-full w-full object-cover"
              loading={listIndex === 0 ? "eager" : "lazy"}
              onLoad={listIndex === 0 && !isDemo ? () => markMilestone("FIRST_CARD_PHOTO") : undefined}
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-muted-foreground/40"><PawPrint className="h-8 w-8" /></span>
          )}
          {isDemo && <span className="absolute left-1 top-1 rounded-full bg-warning/95 px-1.5 text-[10px] font-semibold uppercase text-warning-foreground" data-testid="demo-example-badge">Exemple</span>}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[15px] font-semibold text-foreground" data-testid="card-distance-line">
            {distanceText ? `${distanceText} · ` : ""}{locationLabel || "France"}
          </span>
          <h3 className="m-0 font-sans line-clamp-2 text-[17px] font-medium leading-snug text-foreground">{item.title || "Sans titre"}</h3>
          <span className="text-[15px] text-muted-foreground">
            {[speciesText, dateLabel].filter(Boolean).join(" · ")}
          </span>
          {!isInactive && !isDemo && (affinity || isNewSit) && (
            <span className="mt-1 flex flex-wrap items-center gap-1.5">
              {isNewSit && <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground" data-testid="new-sit-badge">Nouvelle</span>}
              {affinity && <AffinityBadge result={affinity} size="sm" variant="numeric" trackingContext="search_listing" trackingId={item.id} />}
            </span>
          )}
          {isInactive && (
            <span className="text-[14px] italic text-muted-foreground">{isDateElapsed ? "Annonce passée" : "Gardiennage attribué"}</span>
          )}
        </span>
        {!isDemo && !isInactive && (
          <span className="shrink-0" onClick={(e) => e.preventDefault()}>
            <FavoriteButton targetType="sit" targetId={item.id} size="sm" />
          </span>
        )}
      </article>
    );
    return isClickable ? <Link to={linkTo} state={{ from: "search" }} className="block text-foreground no-underline">{row}</Link> : <>{row}</>;
  }

  const cardContent = (
    <article
      className={`group relative flex h-full flex-col ${isClickable ? "cursor-pointer" : ""} ${isInactive ? "opacity-70" : ""} ${testDemoMode ? (isDemo ? "card-test-demo" : "card-test-real") : ""}`}
      aria-disabled={isInactive || undefined}
      data-testid={isDemo ? "search-card-demo" : "search-card-real"}
      data-demo={isDemo ? "true" : "false"}
      data-out-of-zone={isOutOfZone ? "true" : undefined}
      data-list-index={typeof listIndex === "number" ? listIndex + 1 : undefined}
    >
      {testDemoMode && typeof listIndex === "number" && (
        <span
          className={`absolute z-20 top-2 left-2 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shadow ${isDemo ? "bg-amber-500 text-amber-50" : "bg-sky-500 text-sky-50"}`}
          data-testid="search-card-position"
        >
          #{listIndex + 1} {isDemo ? "DEMO" : "REAL"}
        </span>
      )}

      {/* ─── Photo 4:3, propre, overlays minimalistes ─── */}
      <div
        className={`relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted border border-black/[0.06] shadow-[0_1px_3px_rgba(11,31,26,0.05),0_4px_16px_-4px_rgba(11,31,26,0.06)] transition-all duration-500 ease-out ${
          isClickable ? "group-hover:shadow-[0_4px_12px_rgba(11,31,26,0.08),0_16px_40px_-8px_rgba(11,31,26,0.10)]" : ""
        }`}
      >
        {coverPhoto ? (
          <img
            src={storageImageUrl(coverPhoto, { width: 880, height: 660 })}
            // Lot RCH10 : texte alternatif lu par les moteurs (/annonces est indexée).
            alt={photoAlt}
            className={`w-full h-full object-cover transition-transform duration-[900ms] ease-out ${isClickable ? "group-hover:scale-[1.03]" : ""}`}
            // Lot RCH10 : la première photo est l'élément principal de l'écran,
            // chargée tout de suite et en priorité ; les suivantes à la demande.
            loading={listIndex === 0 ? "eager" : "lazy"}
            {...({ fetchpriority: listIndex === 0 ? "high" : "auto" } as any)}
            onLoad={listIndex === 0 && !isDemo ? () => markMilestone("FIRST_CARD_PHOTO") : undefined}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/40">
            <PawPrint className="h-10 w-10" />
          </div>
        )}

        {/* Favori seul en overlay top-right, discret. */}
        {!isDemo && !isInactive && (
          <div className="absolute top-1.5 right-1.5" onClick={(e) => e.preventDefault()}>
            {/* Lot RCH4 : cible tactile de 44 px. */}
            <FavoriteButton targetType="sit" targetId={item.id} size="sm" className="min-h-11 min-w-11 flex items-center justify-center" />
          </div>
        )}

        {!isDemo && !isInactive && isNewSit && (
          <span className="absolute top-3 left-3 bg-primary text-primary-foreground text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm" data-testid="new-sit-badge">
            Nouvelle
          </span>
        )}

        {/* Badge « Exemple » discret en coin (lin sur lin), pas de saturation cassée. */}
        {isDemo && (
          <span
            className="absolute top-3 left-3 bg-warning/95 text-warning-foreground text-[10px] font-semibold uppercase tracking-[0.16em] px-2 py-0.5 rounded-full shadow-sm"
            data-testid="demo-example-badge"
          >
            Exemple
          </span>
        )}

        {/* Indisponible : overlay blanc doux + pill neutre au centre. */}
        {(isAssigned || isCompleted || isPast) && (
          <div className="absolute inset-0 bg-white/45 backdrop-blur-[1px] flex items-center justify-center">
            <span className="bg-white/95 text-foreground text-[10px] font-semibold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full border border-black/[0.06] shadow-sm">
              {isDateElapsed ? "Annonce passée" : "Gardiennage attribué"}
            </span>
          </div>
        )}
      </div>

      {/* ─── Corps de carte sous l'image ─── */}
      <div className="mt-4 px-0.5 flex flex-col flex-1">
        {/* Ligne 1 (lot RCH4) : distance en tête, en gras, puis le lieu. */}
        <p className="text-[14px] sm:text-[15px] font-semibold text-foreground truncate" data-testid="card-distance-line">
          {distanceText && <span>{distanceText} · </span>}
          <span className="truncate">{locationLabel || "France"}</span>
        </p>

        {/* Ligne 2 : titre Outfit (font-sans) pour scannabilité, poids medium */}
        <div className="mt-1.5 flex items-start justify-between gap-2">
          <h3 className="font-sans text-[15px] sm:text-[16px] font-medium leading-snug text-foreground line-clamp-2">
            {item.title || "Sans titre"}
          </h3>
        </div>

        {/* Ligne 3 : meta compacte (animaux + dates), petite typo, gris */}
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground">
          {speciesText && <span>{speciesText}</span>}
          {dateLabel && (
            <>
              {speciesText && <span aria-hidden className="opacity-40">·</span>}
              <span>{dateLabel}</span>
            </>
          )}
        </div>
        {/* Lot DIFF1 : la page vient d'une copie gardée, l'heure a pu tourner. Sans cet attribut, React refait toute la page (418). */}
        {publishedAgo && !isDemo && !isInactive && (
          <p suppressHydrationWarning className="mt-1 text-[12px] text-muted-foreground" data-testid="card-published-ago">{publishedAgo}</p>
        )}

        {/* Ligne 4 : badges de confiance / affinité, ton-sur-ton, silence si rien. */}
        {(!isInactive && !isDemo) && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {ownerGradeLevel ? <GradeShort level={ownerGradeLevel} className="mr-1" /> : null}
            {item.owner?.identity_verified && (
              <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/[0.06] text-primary text-[11px] font-semibold px-2 py-0.5">
                Vérifié
              </span>
            )}
            {affinity && (
              <AffinityBadge
                result={affinity}
                size="sm"
                variant="numeric"
                trackingContext="search_listing"
                trackingId={item.id}
                // Lot RCH10 : zone de toucher portée à 44 px sans changer le dessin.
                className="relative after:absolute after:-inset-x-1 after:-inset-y-3 after:content-['']"
              />
            )}
            {isOutOfZone && (
              <span className="ml-auto inline-flex items-center rounded-full bg-primary/95 text-primary-foreground text-[10px] font-semibold px-2 py-0.5">
                {Math.round(item.distance)} km
              </span>
            )}
          </div>
        )}

        {/* Bloc de pied de carte : épingle en bas pour aligner les cartes d'une rangée */}
        <div className="mt-auto">
          {isStarted && (
            <p className="mt-2 text-[11px] font-medium text-primary" data-testid="started-sit-notice">{STARTED_SIT_NOTICE}</p>
          )}
          {isAssigned && (
            <p className="mt-2 text-[11px] text-muted-foreground italic">Cette garde a déjà trouvé son gardien.</p>
          )}
          {isCompleted && isDateElapsed && (
            <p className="mt-2 text-[11px] text-muted-foreground italic">Garde déjà réalisée, aperçu de l'activité.</p>
          )}
          {isPast && !isCompleted && isDateElapsed && (
            <p className="mt-2 text-[11px] text-muted-foreground italic">Annonce passée, consultable à titre d'historique.</p>
          )}
          {isDemo && (
            <p className="mt-2 text-[11px] text-warning-foreground/80 italic">Exemple, cliquez pour découvrir</p>
          )}
        </div>
      </div>
    </article>
  );

  if (isClickable) {
    // Lot RCH1 (14/11/2026) : la fiche ouverte sait qu'elle vient de la
    // recherche (sit_view.metadata.from), redirection comprise.
    return <Link to={linkTo} state={{ from: "search" }}>{cardContent}</Link>;
  }
  return <>{cardContent}</>;
};

export default SearchListingCard;
