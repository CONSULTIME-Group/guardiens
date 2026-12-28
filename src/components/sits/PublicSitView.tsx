// Vue publique éditoriale (Modern Minimal), annonces de garde.
// Cible : visiteurs anonymes ET connectés (hors propriétaire de l'annonce).
// Objectif : conversion + clarté. Pattern aligné avec PublicMissionView.
import { hasMedication } from "@/lib/medication";
import PushMomentOffer from "@/components/notifications/PushMomentOffer";
import DogWalkBlock from "@/components/walks/DogWalkBlock";
import { useState } from "react";
import { useTranslation } from "@/i18n/react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Share2, CheckCircle2, Star } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import VerifiedBadge from "@/components/profile/VerifiedBadge";
import { publicFirstName } from "@/lib/displayName";
import { sanitizeUserTitle } from "@/lib/sanitizeTitle";
import ApproximateLocationMap from "@/components/shared/LazyApproximateLocationMap";
import SitHero from "@/components/sits/views/tabs/SitHero";
import AffinitySection from "@/components/matching/AffinitySection";
import AffinityTeaser from "@/components/matching/AffinityTeaser";
import { useViewerSitterForAffinity } from "@/hooks/useViewerSitterForAffinity";
import { sanitizeBioForPublic } from "@/lib/sanitizeBio";
import { avatarImageUrl, storageImageUrl } from "@/lib/storageImage";
import BreedEditorialLink from "@/components/breeds/BreedEditorialLink";
import ReviewDatesText from "@/components/reviews/ReviewDatesText";
import { petSpeciesLabel, petActivityLabel, petWalkLabel, petAloneLabel } from "@/lib/petLabels";
import { homeListingArea } from "@/lib/homeListingPlace";
import { useIsMobile } from "@/hooks/use-mobile";
import { isLookOn, pinceauProps } from "@/lib/lookPreview";
import { clipOwnerTexts, petsShown, sitAsks } from "@/lib/fiche1";
import LookFold from "@/components/look/LookFold";
import { envLabel as environmentLabel } from "@/lib/environments";
import { queElide } from "@/lib/elision";

interface SitLike {
  slug?: string | null;
  id: string;
  title?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  daily_routine?: string | null;
  open_to?: string[] | null;
  user_id: string;
  latitude?: number | null;
  longitude?: number | null;
  accepting_applications?: boolean | null;
  max_applications?: number | null;
  specific_expectations?: string | null;
  owner_message?: string | null;
  city?: string | null;
  /** Lot LOC1 : département et pays de l'annonce, quand la lecture les porte. */
  departement_code?: string | null;
  country?: string | null;
  environments?: string[] | null;
  flexible_dates?: boolean | null;
}

interface OwnerLike {
  first_name?: string | null;
  avatar_url?: string | null;
  city?: string | null;
  postal_code?: string | null;
  departement_code?: string | null;
  country?: string | null;
  /** Lot L1 : libellé de localisation partagé, jamais vide. */
  location_label?: string | null;
  bio?: string | null;
  identity_verified?: boolean | null;
  is_founder?: boolean | null;
  completed_sits_count?: number | null;
}

interface PropertyLike {
  type?: string | null;
  environment?: string | null;
  description?: string | null;
  photos?: string[] | null;
  equipments?: string[] | null;
  rooms_count?: number | null;
  bedrooms_count?: number | null;
  accessible?: boolean | null;
  car_required?: boolean | null;
}

interface PetLike {
  id: string;
  name: string;
  species: string;
  breed?: string | null;
  photo_url?: string | null;
  age?: number | null;
  character?: string | null;
  alone_duration?: string | null;
  walk_duration?: string | null;
  medication?: string | null;
  food?: string | null;
  special_needs?: string | null;
  activity_level?: string | null;
  owner_breed_note?: string | null;
}

interface ReviewLike {
  overall_rating: number;
  comment: string;
  created_at: string;
  sit_start_date?: string | null;
  sit_end_date?: string | null;
}

interface OwnerProfileLike {
  presence_expected?: string | null;
  visits_allowed?: string | null;
  overnight_guest?: string | null;
  space_usage?: string[] | null;
  smoker_accepted?: string | null;
  rules_notes?: string | null;
  meeting_preference?: string[] | null;
  handover_preference?: string | null;
  welcome_notes?: string | null;
  news_frequency?: string | null;
  news_format?: string[] | null;
  communication_notes?: string | null;
  competences?: string[] | null;
  competences_disponible?: boolean | null;
  specific_expectations?: string | null;
  experience_required?: boolean | null;
  environments?: string[] | null;
}

interface Props {
  sit: SitLike;
  owner: OwnerLike | null;
  property: PropertyLike | null;
  pets: PetLike[];
  ownerProfile?: OwnerProfileLike | null;
  hasHouseGuide?: boolean;
  avgRating: string | null;
  reviewCount: number;
  latestReviews: ReviewLike[];
  naturalDateLabel: string;
  urgencyLabel: string | null;
  petsPitchSummary: string;
  typeLabel: string | null;
  envLabel: string | null;
  onShare: () => void;
  /** Contexte viewer pour adapter le CTA. */
  isAuthenticated?: boolean;
  hasAccess?: boolean;
  hasApplied?: boolean;
  /** Lot FICHE1 : les questions choisies sur la fiche partent dans le mot de candidature. */
  onApply?: (opts?: { questions?: string[] }) => void;
  /** Garde déjà attribuée ou passée : contenu consultable, aucune candidature. */
  isClosed?: boolean;
  isPast?: boolean;
  /** Lot Y1 : plafond atteint, « Candidatures complètes » à la place du bouton. */
  applicationsFull?: boolean;
}

const PublicSitView = ({
  sit,
  owner,
  property,
  pets,
  ownerProfile,
  hasHouseGuide,
  avgRating,
  reviewCount,
  latestReviews,
  naturalDateLabel,
  urgencyLabel,
  typeLabel,
  envLabel,
  onShare,
  isAuthenticated = false,
  hasAccess = false,
  hasApplied = false,
  onApply,
  isClosed = false,
  isPast = false,
  applicationsFull = false,
}: Props) => {
  const [openPet, setOpenPet] = useState<PetLike | null>(null);
  // Lot FICHE1d : consignes longues et nombreux animaux dépliés sur place.
  const [expectationsOpen, setExpectationsOpen] = useState(false);
  const [allPetsOpen, setAllPetsOpen] = useState(false);
  const { t } = useTranslation();
  const { sitter: viewerSitter } = useViewerSitterForAffinity();
  const allPhotos: string[] = (property?.photos || []).filter(Boolean);
  // Lot RGPD1 : un visiteur non connecté voit la photo principale du logement ;
  // les autres photos (intérieur) sont réservées aux membres connectés.
  const visitorPhotosOnly = !isAuthenticated && !!(sit as any).dates_members_only;
  const photos: string[] = visitorPhotosOnly ? allPhotos.slice(0, 1) : allPhotos;
  const hiddenPhotosCount = allPhotos.length - photos.length;
  const petPhotos = pets
    .filter((p) => !!p.photo_url)
    .map((p) => ({ url: p.photo_url as string, name: p.name, species: petSpeciesLabel(p.species) ?? "Animal" }));
  const cityLabel = sit.city || owner?.city || owner?.location_label || "France";
  // Lot LOC1 : commune puis département ou territoire (« Pirae · Polynésie
  // française », « Hennebont · Morbihan »).
  const placeCity = (sit.city || owner?.city || "").trim();
  const placeArea = placeCity
    ? homeListingArea({
        departementCode: sit.departement_code ?? owner?.departement_code ?? null,
        postalCode: owner?.postal_code ?? null,
        country: sit.country || owner?.country || null,
      })
    : null;
  const placeAreaShown =
    placeArea && !placeCity.toLocaleLowerCase("fr").includes(placeArea.toLocaleLowerCase("fr")) ? placeArea : null;
  const redirect = `/annonces/${sit.slug || sit.id}`;
  const title = sit.title ? sanitizeUserTitle(sit.title) : t("sit_detail.fallback_title", { city: cityLabel });
  const description = property?.description || "";

  const accepting = sit.accepting_applications !== false;
  // Lot Y1 : plafond atteint sur une annonce qui reste ouverte et visible,
  // calculé par la page à partir des candidatures vivantes (membre connecté).
  const capReached = accepting && applicationsFull && !hasApplied && !!sit.max_applications;

  // Lot LIS8 (14/12/2026, maquette « Fiche annonce · après » du canevas v6) : au téléphone avec l'allure,
  // ce qui décide en haut, un seul bouton fixé en bas, le reste replié sur une ligne.
  const isMobile = useIsMobile();
  const lookPhone = isMobile && isLookOn();
  const lookStickyCta = lookPhone && accepting && !isClosed && !capReached && (!isAuthenticated || (!hasApplied && hasAccess && !!onApply));
  const ownerName = publicFirstName(owner?.first_name) || t("sit_detail.host");
  // Le mot du propriétaire, sinon la première ligne de ses consignes ; le reste des consignes se replie.
  const firstLine = (x?: string | null) => (x ?? "").trim().split(/\n+/)[0] ?? "";
  const lookQuote = firstLine(sit.owner_message) || firstLine(sit.specific_expectations);
  const lookExpectationsFold = !!sit.specific_expectations && (sit.specific_expectations.trim() !== firstLine(sit.specific_expectations) || !!firstLine(sit.owner_message));
  const lookIdeal = (sit.open_to ?? []).filter((x) => !["any", "no_preference", "Sans préférence"].includes(x)).map((x) => x.toLocaleLowerCase("fr")).join(", ");
  // Lot FICHE1 : un membre connecté lit les consignes du propriétaire en entier
  // dans sa carte, sans pli ; ce que l'annonce ne dit pas devient des questions.
  const memberFull = isAuthenticated;
  const ownerText = (sit.owner_message ?? "").trim();
  const expectationsText = (sit.specific_expectations ?? "").trim();
  const asks =
    isAuthenticated && accepting && !isClosed && !capReached && !hasApplied && hasAccess && !!onApply
      ? sitAsks({
          petSpecies: pets.map((p) => p.species),
          hasRoutine: !!(sit.daily_routine ?? "").trim(),
          hasHouseDescription: !!description.trim(),
          houseWord: typeLabel,
        })
      : [];
  const fold = (id: string, title: string, sub: string | null, node: React.ReactNode) =>
    lookPhone ? <LookFold id={id} title={title} sub={sub}>{node}</LookFold> : node;

  return (
    <>
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 md:py-12">
        {/* Breadcrumb */}
        <div className={lookPhone ? "hidden" : "mb-4 md:mb-8"}>
          <PageBreadcrumb
            items={[
              { label: t("sit_detail.breadcrumb_listings"), href: "/annonces" },
              { label: title },
            ]}
          />
        </div>

        <div className={lookPhone ? "grid grid-cols-1 gap-0 pb-6" : "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"}>
          {/* ── COLONNE PRINCIPALE ── */}
          <article className="lg:col-span-8 min-w-0">
            <header className="mb-6 md:mb-10">
              <div className="flex items-start gap-3 mb-6 flex-nowrap">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                {!lookPhone && <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-[10px] font-bold tracking-widest uppercase">
                  {t("sit_detail.badge_stay")}
                </span>}
                {urgencyLabel && (
                  <span className="inline-block px-4 py-1.5 bg-secondary/20 text-secondary-foreground border border-secondary/30 rounded-full text-[10px] font-bold tracking-widest uppercase">
                    {urgencyLabel}
                  </span>
                )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onShare}
                  className="gap-1.5 rounded-full ml-auto shrink-0"
                  aria-label={t("sit_detail.share_aria")}
                >
                  <Share2 className="h-3.5 w-3.5" /> {t("sit_detail.share")}
                </Button>
              </div>
              <h1 className={lookPhone ? "font-heading text-[28px] font-semibold leading-tight mb-2 text-foreground" : "font-heading text-3xl md:text-5xl lg:text-6xl font-bold leading-[1.1] mb-5 md:mb-6 text-foreground"}>
                {title}
              </h1>
              {lookPhone ? (
                <div className="flex flex-col gap-1" data-testid="sit-look-facts">
                  <span className="text-[18px] text-foreground">{cityLabel}{placeAreaShown ? `, ${placeAreaShown}` : ""}</span>
                  <span className="text-[18px] font-semibold text-primary">{naturalDateLabel}</span>
                  {!isAuthenticated && (sit as any).dates_members_only && (
                    <span className="text-[16px] text-muted-foreground">Dates exactes une fois connecté.</span>
                  )}
                </div>
              ) : (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-base text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-foreground/30" />
                  <span>{cityLabel}{placeAreaShown ? ` · ${placeAreaShown}` : ""}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-foreground/30" />
                  <span>{naturalDateLabel}</span>
                </div>
                {typeLabel && (
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-foreground/30" />
                    <span>{typeLabel}</span>
                  </div>
                )}
              </div>
              )}
            </header>

            {/* Galerie photos, logement + animaux, lightbox plein écran */}
            {(photos.length > 0 || petPhotos.length > 0) && (
              <div className="mb-7 md:mb-12">
                <SitHero
                  photos={photos}
                  petPhotos={petPhotos}
                  cityName={owner?.city || undefined}
                  department={owner?.city ? placeAreaShown ?? undefined : undefined}
                />
                {hiddenPhotosCount > 0 && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {hiddenPhotosCount === 1 ? "1 autre photo du logement" : `${hiddenPhotosCount} autres photos du logement`}
                    {" "}visible{hiddenPhotosCount > 1 ? "s" : ""} par les membres connectés.{" "}
                    <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className="text-primary hover:underline">Se connecter</Link>
                  </p>
                )}
              </div>
            )}

            <div className={lookPhone ? "flex max-w-2xl flex-col gap-6 [&>[data-testid^=look-fold-]+[data-testid^=look-fold-]]:-mt-6" : "max-w-2xl space-y-8 md:space-y-12"}>
              {/* Hôte + Le mot du propriétaire, fusionnés en une seule section */}
              {lookPhone && owner && (
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4" data-testid="sit-look-owner">
                  {owner.avatar_url ? (
                    <img src={avatarImageUrl(owner.avatar_url, 96)} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-muted font-heading text-lg font-semibold text-foreground">
                      {ownerName.charAt(0)}
                    </span>
                  )}
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <p className="m-0 flex items-center gap-2 text-[17px] font-semibold text-foreground">{ownerName}{owner.identity_verified && <VerifiedBadge />}</p>
                    {memberFull && (ownerText || expectationsText) ? null : lookQuote ? (
                      <p className="m-0 font-heading text-[18px] italic leading-snug text-foreground">«{"\u00a0"}{lookQuote}{"\u00a0"}»</p>
                    ) : owner.bio ? (
                      <p className="m-0 line-clamp-2 text-[16px] text-foreground/85">{sanitizeBioForPublic(owner.bio)}</p>
                    ) : null}
                  </div>
                  {/* Lot FICHE1e : le texte du propriétaire passe sous la photo, sur toute la largeur de la carte. */}
                  {memberFull && (ownerText || expectationsText) && (
                    (() => {
                      // Lot FICHE1f : un seul plafond (OWNER_TEXT_BUDGET) pour le mot et les consignes.
                      const clip = clipOwnerTexts(ownerText ?? "", expectationsText ?? "");
                      const open = expectationsOpen || !clip.hasMore;
                      // FICHE1g : une coupe en fin de phrase garde son point, « Lire la suite » suffit.
                      const dots = (t: string) => (/[.!?…]\s*$/.test(t) ? t : `${t.replace(/[,;]\s*$/, "")}\u00a0…`);
                      const ownerShown = open ? ownerText : clip.ownerCut ? dots(clip.owner) : clip.owner;
                      const expShown = open ? expectationsText : clip.expectationsCut && clip.expectations ? dots(clip.expectations) : clip.expectations;
                      return (
                        <div className="flex basis-full flex-col gap-2" data-testid="fiche1-owner-text">
                          {ownerShown && <p className="m-0 whitespace-pre-line text-[17px] leading-relaxed text-foreground">«{"\u00a0"}{ownerShown}{"\u00a0"}»</p>}
                          {expShown && (
                            <>
                              <p className="m-0 mt-1 text-[13px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]">{`Ce ${queElide(ownerName)} attend`}</p>
                              <p className="m-0 whitespace-pre-line text-[17px] leading-relaxed text-foreground" data-testid="fiche1d-expectations">
                                {expShown}
                              </p>
                            </>
                          )}
                          {clip.hasMore && (
                            <button
                              type="button"
                              onClick={() => setExpectationsOpen((o) => !o)}
                              aria-expanded={expectationsOpen}
                              className="inline-flex min-h-[44px] items-center self-start text-[17px] font-semibold text-primary underline-offset-4 hover:underline"
                              data-testid="fiche1d-read-more"
                            >
                              {expectationsOpen ? "Réduire" : "Lire la suite"}
                            </button>
                          )}
                        </div>
                      );
                    })()
                  )}
                </div>
              )}
              {!lookPhone && (owner || sit.specific_expectations || sit.owner_message) && (
                <section className="pb-10 border-b border-border">
                  {owner && (
                    <div className="md:grid md:grid-cols-[auto,1fr] md:gap-6 flex flex-col gap-5">
                      <div className="shrink-0">
                        {owner.avatar_url ? (
                          <img
                            src={avatarImageUrl(owner.avatar_url, 128)}
                            alt={publicFirstName(owner.first_name) || t("sit_detail.host")}
                            className="w-16 h-16 rounded-full object-cover border-2 border-background shadow-sm"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center font-heading text-xl font-bold text-foreground">
                            {publicFirstName(owner.first_name).charAt(0) || "?"}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-lg font-semibold text-foreground flex items-center gap-2 flex-wrap">
                          {t("sit_detail.proposed_by", { name: publicFirstName(owner.first_name) || t("sit_detail.a_member") })}
                          {owner.identity_verified && <VerifiedBadge />}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {[
                            owner.city,
                            typeof owner.completed_sits_count === "number" && owner.completed_sits_count > 0
                              ? t("sit_detail.sits_done", { count: owner.completed_sits_count })
                              : null,
                            avgRating ? `★ ${avgRating} (${t("sit_detail.reviews_count", { count: reviewCount })})` : null,
                          ].filter(Boolean).join(" · ")}
                        </p>
                        {owner.bio && (
                          <p className="text-sm text-foreground/80 mt-3 leading-relaxed line-clamp-3">
                            {sanitizeBioForPublic(owner.bio)}
                          </p>
                        )}
                        {sit.specific_expectations && (
                          <div className="mt-4 space-y-3 text-base leading-relaxed text-foreground/85 whitespace-pre-line">
                            {sit.specific_expectations}
                          </div>
                        )}
                        {sit.owner_message && (
                          <div className="mt-5 border-l-2 border-primary/40 pl-4 py-1 italic text-base leading-relaxed text-foreground/85 whitespace-pre-line">
                            <p className="not-italic text-[10px] font-bold tracking-[0.18em] uppercase text-muted-foreground mb-1.5">
                              {publicFirstName(owner.first_name) ? t("sit_detail.word_from", { name: publicFirstName(owner.first_name) }) : t("sit_detail.word_from_host")}
                            </p>
                            {sit.owner_message}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  {!owner && (sit.specific_expectations || sit.owner_message) && (
                    <div className="space-y-5">
                      {sit.specific_expectations && (
                        <div className="text-base leading-relaxed text-foreground/85 whitespace-pre-line">
                          {sit.specific_expectations}
                        </div>
                      )}
                      {sit.owner_message && (
                        <div className="border-l-2 border-primary/40 pl-4 py-1 italic text-base leading-relaxed text-foreground/85 whitespace-pre-line">
                          <p className="not-italic text-[10px] font-bold tracking-[0.18em] uppercase text-muted-foreground mb-1.5">
                            {t("sit_detail.word_from_host")}
                          </p>
                          {sit.owner_message}
                        </div>
                      )}
                    </div>
                  )}
                </section>
              )}

              {lookPhone && pets.length > 0 && (
                <div className="flex flex-col gap-2.5" data-testid="sit-look-pets">
                  <p className="m-0 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]">
                    {pets.length === 1 ? "L'animal" : "Les animaux"}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {petsShown(pets, allPetsOpen).shown.map((pet) => (
                      <button key={pet.id} type="button" onClick={() => setOpenPet(pet)} className="flex w-[84px] flex-col items-center gap-1.5" aria-label={t("sit_detail.pet_sheet_aria", { name: pet.name })}>
                        {pet.photo_url ? (
                          <img src={avatarImageUrl(pet.photo_url, 144)} alt="" loading="lazy" className="h-[72px] w-[72px] rounded-full object-cover" />
                        ) : (
                          <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-primary/10 font-heading text-2xl font-semibold text-primary">{pet.name.charAt(0).toUpperCase()}</span>
                        )}
                        <span className="text-[17px] font-semibold text-foreground">{pet.name}</span>
                        <span className="text-[14px] text-muted-foreground">{petSpeciesLabel(pet.species) ?? ""}</span>
                      </button>
                    ))}
                    {petsShown(pets, allPetsOpen).hidden > 0 && (
                      <button
                        type="button"
                        onClick={() => setAllPetsOpen(true)}
                        className="flex w-[84px] flex-col items-center gap-1.5"
                        aria-label={`Voir les ${pets.length} animaux`}
                        data-testid="fiche1d-more-pets"
                      >
                        <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-2 border-primary/30 bg-primary/10 font-heading text-[22px] font-semibold text-primary">
                          +{petsShown(pets, allPetsOpen).hidden}
                        </span>
                        <span className="text-[15px] font-semibold text-primary">Voir tous</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
              {lookPhone && (typeLabel || lookIdeal) && (
                <div className="flex flex-col gap-1" data-testid="sit-look-house">
                  <p className="m-0 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]">La maison</p>
                  {typeLabel && <p className="m-0 text-[18px] text-foreground">{[typeLabel, envLabel].filter(Boolean).join(", ")}</p>}
                  {lookIdeal && <p className="m-0 text-[17px] text-muted-foreground">{ownerName} pense à : {lookIdeal}.</p>}
                </div>
              )}
              {lookPhone && (
                <div className="flex flex-col" data-testid="sit-look-folds">
                  {lookExpectationsFold && !memberFull && (
                    <LookFold id="attentes" title={`Ce ${queElide(ownerName)} attend`} sub="Ses consignes pour la garde">
                      <p className="m-0 whitespace-pre-line text-[17px] leading-relaxed text-foreground/85">{sit.specific_expectations}</p>
                    </LookFold>
                  )}
                </div>
              )}

              {asks.length > 0 && (
                <section className="flex flex-col gap-3 rounded-2xl bg-primary/5 p-5" data-testid="fiche1-asks">
                  <h2 className={lookPhone ? "m-0 font-heading text-[20px] font-semibold text-foreground" : "m-0 font-heading text-2xl font-bold text-foreground"}>
                    {`À voir avec ${ownerName}`}
                  </h2>
                  <p className="m-0 text-[16px] text-foreground/85">Posez-lui ces questions dans votre candidature :</p>
                  <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[17px] leading-snug text-foreground">
                    {asks.map((a) => (
                      <li key={a.label} className="flex gap-2.5"><span aria-hidden="true" className="font-bold text-primary">·</span>{a.label}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => onApply?.({ questions: asks.map((a) => a.phrase) })}
                    className="self-start min-h-[44px] text-[17px] font-semibold text-primary underline-offset-4 hover:underline"
                    data-testid="fiche1-asks-add"
                  >
                    Postuler avec ces questions
                  </button>
                </section>
              )}

              {/* Le logement */}
              {property && fold("maison", "La maison en détail", "Description, environnement, équipements",
                <section>
                  <h2 className={lookPhone ? "sr-only" : "font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground"}>
                    {t("sit_detail.housing_h2")}
                  </h2>
                  <p className="text-sm font-medium text-foreground mb-4">
                    {typeLabel}
                    {envLabel && <span className="text-muted-foreground font-normal"> · {envLabel}</span>}
                    {typeof property.rooms_count === "number" && property.rooms_count > 0 && (
                      <span className="text-muted-foreground font-normal"> · {t("sit_detail.rooms", { count: property.rooms_count })}</span>
                    )}
                    {typeof property.bedrooms_count === "number" && property.bedrooms_count > 0 && (
                      <span className="text-muted-foreground font-normal"> · {t("sit_detail.bedrooms", { count: property.bedrooms_count })}</span>
                    )}
                  </p>
                  {property.description && (
                    <div className="space-y-5 text-base leading-relaxed text-foreground/85 whitespace-pre-line mb-6">
                      {property.description}
                    </div>
                  )}
                  {Array.isArray(sit.environments) && sit.environments.length > 0 && (
                    <div className="mb-6">
                      <h3 className="text-xs font-bold tracking-[0.2em] uppercase mb-3 text-muted-foreground">
                        {t("sit_detail.environment")}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {sit.environments.map((env) => (
                          <span key={env} className="px-3 py-1.5 rounded-full bg-muted text-foreground border border-border text-sm">
                            {environmentLabel(env)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {(Array.isArray(property.equipments) && property.equipments.length > 0 || property.accessible || property.car_required) && (
                    <div className="mt-2">
                      <h3 className="text-xs font-bold tracking-[0.2em] uppercase mb-3 text-muted-foreground">
                        {t("sit_detail.equipments")}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {Array.isArray(property.equipments) && property.equipments.map((eq) => (
                          <span key={eq} className="px-3 py-1.5 rounded-full bg-muted text-foreground border border-border text-sm">{eq}</span>
                        ))}
                        {(property.accessible || property.car_required) && Array.isArray(property.equipments) && property.equipments.length > 0 && (
                          <span className="w-px h-6 bg-border self-center" aria-hidden="true" />
                        )}
                        {property.accessible && (
                          <span className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm">{t("sit_detail.accessible")}</span>
                        )}
                        {property.car_required && (
                          <span className="px-3 py-1.5 rounded-full bg-secondary/20 text-secondary-foreground text-sm">{t("sit_detail.car_required")}</span>
                        )}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Animaux */}
              {pets.length > 0 && (
                <section className={lookPhone ? "hidden" : undefined}>
                  <h2 className={lookPhone ? "sr-only" : "font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground"}>
                    {pets.length === 1 ? t("sit_detail.pets_h2_one") : t("sit_detail.pets_h2_other")}
                  </h2>
                  <div className={lookPhone ? "hidden" : "grid grid-cols-1 sm:grid-cols-2 gap-4"}>
                    {pets.map((pet) => {
                      // Libellés FR uniquement : une valeur d'enum inconnue est
                      // masquée, jamais affichée brute (module src/lib/petLabels).
                      const cardLine = [
                        petSpeciesLabel(pet.species),
                        pet.breed || null,
                        typeof pet.age === "number" && pet.age > 0 ? t("sit_detail.years", { count: pet.age }) : null,
                      ].filter(Boolean).join(" · ");
                      return (
                      <div
                        key={pet.id}
                        className="bg-card border border-border rounded-2xl px-5 py-4 hover:border-primary/40 hover:shadow-sm transition-all"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenPet(pet)}
                          className="flex items-center gap-4 w-full text-left rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
                          aria-label={t("sit_detail.pet_sheet_aria", { name: pet.name })}
                        >
                          {pet.photo_url ? (
                            <img
                              src={avatarImageUrl(pet.photo_url, 112)}
                              alt={pet.name}
                              loading="lazy"
                              className="w-14 h-14 rounded-full object-cover shrink-0"
                            />
                          ) : (
                            <span className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center font-heading text-lg font-bold text-primary shrink-0">
                              {pet.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-base truncate">{pet.name}</p>
                            {cardLine && (
                              <p className="text-sm text-muted-foreground truncate">{cardLine}</p>
                            )}
                          </div>
                          <span className="text-xs text-primary font-medium shrink-0">{t("sit_detail.view")}</span>
                        </button>
                        {/* Lien fiche race visible sans ouvrir la modale : une
                            ligne discrète, rendue uniquement si la fiche existe. */}
                        {pet.breed && (
                          <BreedEditorialLink species={pet.species} breed={pet.breed} className="mt-2 ml-[72px]" />
                        )}
                      </div>
                      );
                    })}
                  </div>

                  {/* Modale fiche animal */}
                  <Dialog open={!!openPet} onOpenChange={(o) => !o && setOpenPet(null)}>
                    <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                      {openPet && (
                        <>
                          <DialogHeader>
                            <DialogTitle className="font-heading text-2xl">
                              {openPet.name}
                            </DialogTitle>
                          </DialogHeader>
                          {openPet.photo_url && (
                            <img
                              src={storageImageUrl(openPet.photo_url, { width: 896, height: 512 })}
                              alt={openPet.name}
                              className="w-full h-64 object-cover rounded-2xl"
                            />
                          )}
                          <div className="space-y-3 text-sm">
                            <p className="text-muted-foreground">
                              {[
                                petSpeciesLabel(openPet.species),
                                openPet.breed || null,
                                typeof openPet.age === "number" && openPet.age > 0 ? t("sit_detail.years", { count: openPet.age }) : null,
                              ].filter(Boolean).join(" · ")}
                            </p>
                            {openPet.breed && (
                              <BreedEditorialLink species={openPet.species} breed={openPet.breed} />
                            )}
                            {openPet.character && (
                              <div>
                                <p className="font-semibold text-foreground mb-1">{t("sit_detail.pet_character")}</p>
                                <p className="text-foreground/85 whitespace-pre-line">{openPet.character}</p>
                              </div>
                            )}
                            {petActivityLabel(openPet.activity_level) && (
                              <div>
                                <p className="font-semibold text-foreground mb-1">{t("sit_detail.pet_activity")}</p>
                                <p className="text-foreground/85">{petActivityLabel(openPet.activity_level)}</p>
                              </div>
                            )}
                            {petWalkLabel(openPet.walk_duration) && (
                              <div>
                                <p className="font-semibold text-foreground mb-1">{t("sit_detail.pet_walks")}</p>
                                <p className="text-foreground/85">{petWalkLabel(openPet.walk_duration)}</p>
                              </div>
                            )}
                            {petAloneLabel(openPet.alone_duration) && (
                              <div>
                                <p className="font-semibold text-foreground mb-1">{t("sit_detail.pet_alone")}</p>
                                <p className="text-foreground/85">{petAloneLabel(openPet.alone_duration)}</p>
                              </div>
                            )}
                            {openPet.food && (
                              <div>
                                <p className="font-semibold text-foreground mb-1">{t("sit_detail.pet_food")}</p>
                                <p className="text-foreground/85 whitespace-pre-line">{openPet.food}</p>
                              </div>
                            )}
                            {hasMedication(openPet.medication) && (
                              <div>
                                <p className="font-semibold text-foreground mb-1">{t("sit_detail.pet_medication")}</p>
                                <p className="text-foreground/85 whitespace-pre-line">{openPet.medication}</p>
                              </div>
                            )}
                            {openPet.special_needs && (
                              <div>
                                <p className="font-semibold text-foreground mb-1">{t("sit_detail.pet_special_needs")}</p>
                                <p className="text-foreground/85 whitespace-pre-line">{openPet.special_needs}</p>
                              </div>
                            )}
                            {openPet.owner_breed_note && (
                              <div>
                                <p className="font-semibold text-foreground mb-1">{t("sit_detail.pet_owner_note")}</p>
                                <p className="text-foreground/85 whitespace-pre-line">{openPet.owner_breed_note}</p>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </DialogContent>
                  </Dialog>
                </section>
              )}

              {/* Lot CLE5b1 : la balade préférée du chien, selon le lecteur. */}
              <DogWalkBlock
                propertyId={(sit as { property_id?: string | null }).property_id ?? null}
                dogName={pets.find((p) => p.species === "dog" && p.name)?.name}
              />

              {/* Routine */}
              {sit.daily_routine && fold("quotidien", t("sit_detail.routine_h2"), "Repas, sorties, habitudes",
                <section>
                  <h2 className={lookPhone ? "sr-only" : "font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground"}>
                    {t("sit_detail.routine_h2")}
                  </h2>
                  <div className="space-y-5 text-base leading-relaxed text-foreground/85 whitespace-pre-line">
                    {sit.daily_routine}
                  </div>
                </section>
              )}

              {/* Le cadre & la vie sur place (depuis owner_profiles) */}
              {ownerProfile && fold("cadre", "La vie sur place", `Le cadre décrit par ${ownerName}`,
                <CadreSection ownerProfile={ownerProfile} ownerName={publicFirstName(owner?.first_name) || t("sit_detail.host")} />
              )}

              {/* Le gardien idéal */}
              {!lookPhone && sit.open_to && sit.open_to.length > 0 && !sit.open_to.every((t) => ["any", "no_preference", "Sans préférence"].includes(t)) && (
                <section className="bg-muted/60 p-8 md:p-10 rounded-[2rem] border border-border relative overflow-hidden">
                  <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary/5 rounded-full blur-2xl" aria-hidden />
                  <h3 className="text-xs font-bold tracking-[0.2em] uppercase mb-4 text-muted-foreground">
                    {t("sit_detail.ideal_sitter")}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {sit.open_to.map((t) => (
                      <span
                        key={t}
                        className="px-4 py-2 rounded-full bg-card text-foreground border border-border text-sm font-medium"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {/* Avis */}
              {latestReviews.length > 0 && fold("avis", t("sit_detail.reviews_h2"), `${latestReviews.length} avis sur ${ownerName}`,
                <section>
                  <h2 className={lookPhone ? "sr-only" : "font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground"}>
                    {t("sit_detail.reviews_h2")}
                  </h2>
                  <div className="space-y-4">
                    {latestReviews.map((r, i) => (
                      <article key={i} className="border-l-2 border-primary/40 pl-5 py-1">
                        <div className="flex items-center gap-1 mb-2">
                          {Array.from({ length: 5 }).map((_, k) => (
                            <Star
                              key={k}
                              className={`h-3.5 w-3.5 ${k < Math.round(r.overall_rating) ? "text-secondary fill-secondary" : "text-muted-foreground/30"}`}
                            />
                          ))}
                        </div>
                        <p className="font-heading text-lg italic leading-snug text-foreground/90">
                          « {r.comment} »
                        </p>
                        <ReviewDatesText review={r} className="block mt-2 text-xs text-muted-foreground" />
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </article>

          {/* ── SIDEBAR ── */}
          <aside className="lg:col-span-4 lg:sticky lg:top-8 space-y-6">
            {/* CTA conversion (au téléphone avec l'allure, la barre fixée en bas le remplace quand elle existe) */}
            <div className={lookStickyCta ? "hidden" : "bg-card p-8 rounded-[2rem] shadow-xl shadow-foreground/5 border border-border"}>
              <div className="mb-8 space-y-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">
                    {t("sit_detail.status")}
                  </p>
                  {isClosed ? (
                    <span className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <span className="w-2 h-2 rounded-full bg-muted-foreground/60" />
                      {isPast ? t("sit_detail.status_finished") : t("sit_detail.status_closed")}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 text-sm font-medium text-success">
                      <span className="w-2 h-2 rounded-full bg-success" />
                      {t("sit_detail.status_open")}
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">
                    {t("sit_detail.dates")}
                  </p>
                  <p className="text-base font-semibold text-foreground">{naturalDateLabel}</p>
                  {!isAuthenticated && (sit as any).dates_members_only && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Dates exactes visibles une fois connecté.{" "}
                      <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className="text-primary hover:underline">Se connecter</Link>
                    </p>
                  )}
                  {sit.flexible_dates && (
                    <p className="text-xs text-muted-foreground mt-1">{t("sit_detail.flexible_dates")}</p>
                  )}
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">
                    {t("sit_detail.accommodation")}
                  </p>
                  <p className="text-base font-semibold text-foreground">{t("sit_detail.accommodation_value")}</p>
                </div>
              </div>

              {isClosed ? (
                <div className="rounded-2xl border border-border bg-muted/40 p-4 text-center">
                  <p className="text-sm text-foreground leading-relaxed">
                    {isPast
                      ? t("sit_detail.closed_past_prefix")
                      : t("sit_detail.closed_open_prefix")}

                    <Link to="/annonces" className="text-primary font-medium hover:underline">
                      {t("sit_detail.discover_open")}
                    </Link>
                    .
                  </p>
                </div>
              ) : capReached ? (
                <div className="rounded-2xl border border-border bg-muted/40 p-4 text-center">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    {t("application_cap.badge")}
                  </p>
                  <p className="mt-2 text-sm text-foreground leading-relaxed">
                    {t("application_cap.sitter_message", { max: sit.max_applications })}
                  </p>
                </div>
              ) : !accepting ? (
                <Button className="w-full py-6 rounded-full font-bold text-base" disabled>
                  {t("sit_detail.applications_closed")}
                </Button>
              ) : !isAuthenticated ? (
                <>
                  <Link to={`/inscription?role=sitter&redirect=${encodeURIComponent(redirect)}`} className="block">
                    <Button className="w-full py-6 rounded-full font-bold text-base shadow-lg shadow-primary/20">
                      {t("sit_detail.apply")}
                    </Button>
                  </Link>
                  <p className="mt-5 text-xs text-center text-muted-foreground px-2 leading-relaxed">
                    {t("sit_detail.signup_2min")}
                  </p>
                  <div className="mt-6 pt-6 border-t border-border space-y-2">
                    <p className="text-xs text-center text-muted-foreground">{t("sit_detail.already_member")}</p>
                    <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className="block">
                      <Button variant="outline" className="w-full rounded-full">
                        {t("sit_detail.login")}
                      </Button>
                    </Link>
                  </div>
                </>
              ) : hasApplied ? (
                <div className="space-y-3">
                  <Button className="w-full py-6 rounded-full font-bold text-base" disabled>
                    <CheckCircle2 className="h-5 w-5 mr-2" /> {t("sit_detail.applied")}
                  </Button>
                  {/* Lot FICHE1c : même proposition de notifications que l'ancienne fiche après l'envoi. */}
                  {onApply && <PushMomentOffer moment="application_sent" className="text-left" />}
                </div>
              ) : !hasAccess ? (
                <Link to="/mon-abonnement" className="block">
                  <Button className="w-full py-6 rounded-full font-bold text-base shadow-lg shadow-primary/20">
                    {t("sit_detail.subscribe_to_apply")}
                  </Button>
                </Link>
              ) : (
                <Button
                  onClick={() => onApply?.()}
                  className="w-full py-6 rounded-full font-bold text-base shadow-lg shadow-primary/20"
                >
                  {t("sit_detail.apply")}
                </Button>
              )}

              {/* Affinité gardien vers propriétaire (viewer connecté non owner) */}
              {isAuthenticated && viewerSitter && ownerProfile && (
                <AffinitySection
                  sitterProfile={viewerSitter}
                  ownerProfile={{
                    ...(ownerProfile as any),
                    accepts_sitter_pets: (sit as any).accepts_sitter_pets ?? null,
                    accepts_sitter_children: (sit as any).accepts_sitter_children ?? null,
                    car_required: (property as any)?.car_required ?? null,
                  }}
                  pets={pets as any}
                  context="public_sit_detail"
                  targetId={sit.id}
                  showCtaForSitter={false}
                />
              )}

              {/* Teaser affinité pour visiteurs non connectés */}
              {!isAuthenticated && (
                <div className="mt-5">
                  <AffinityTeaser
                    role="sitter"
                    targetLabel={t("sit_detail.this_listing")}
                    redirectTo={redirect}
                  />
                </div>
              )}
            </div>


            {/* Localisation approximative */}
            {fold("lieu", "Où c'est", `${cityLabel}, adresse donnée après la mise en relation`,
            <div className={lookPhone ? "overflow-hidden rounded-2xl border border-border bg-card" : "bg-card rounded-[2rem] overflow-hidden shadow-sm border border-border"}>
              <ApproximateLocationMap
                city={owner?.city}
                postalCode={owner?.postal_code}
                country={(sit as any)?.country || (owner as any)?.country}
                lat={sit.latitude}
                lng={sit.longitude}
                className="h-64"
              />
              <div className="p-5">
                <p className="font-semibold text-sm text-foreground mb-1">{t("sit_detail.location_title")}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {t("sit_detail.location_body")}
                </p>
              </div>
            </div>
            )}

            {/* Guide maison déjà préparé */}
            {hasHouseGuide && !lookPhone && (
              <div className="bg-card rounded-[2rem] p-6 border border-border">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
                  {t("sit_detail.house_guide")}
                </p>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-sm text-foreground/85 leading-relaxed">
                    {t("sit_detail.house_guide_body", { name: publicFirstName(owner?.first_name) || t("sit_detail.host") })}
                  </p>
                </div>
              </div>
            )}

            {/* Réassurance compacte */}
            <div className={lookPhone || isAuthenticated ? "hidden" : "bg-card rounded-[2rem] p-6 border border-border space-y-3"}>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {t("sit_detail.why_guardiens")}
              </p>
              {[t("sit_detail.why_1"), t("sit_detail.why_2"), t("sit_detail.why_3")].map((label) => (
                <div key={label} className="flex items-center gap-3 text-sm text-foreground/85">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </aside>
        </div>

        {!isAuthenticated && !lookPhone && (
          <section className="mt-12 md:mt-28 bg-primary text-primary-foreground rounded-[2.5rem] p-7 md:p-14 shadow-2xl shadow-primary/20">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <h2 className="font-heading text-3xl md:text-4xl font-bold">
                {t("sit_detail.cta_title")}
              </h2>
              <p className="text-lg opacity-90 leading-relaxed">
                {t("sit_detail.cta_body")}
              </p>
              {isClosed ? (
                <div className="flex flex-wrap gap-3 justify-center pt-2">
                  <Link to="/recherche">
                    <Button size="lg" variant="secondary" className="rounded-full font-bold">
                      {t("sit_detail.cta_see_open")}
                    </Button>
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap gap-3 justify-center pt-2">
                    <Link to={`/inscription?role=sitter&redirect=${encodeURIComponent(redirect)}`}>
                      <Button size="lg" variant="secondary" className="rounded-full font-bold">
                        {t("sit_detail.cta_signup")}
                      </Button>
                    </Link>
                    <Link to={`/login?redirect=${encodeURIComponent(redirect)}`}>
                      <Button
                        size="lg"
                        variant="outline"
                        className="rounded-full font-bold bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                      >
                        {t("sit_detail.login")}
                      </Button>
                    </Link>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-5 pt-4 text-sm opacity-80">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" /> {t("sit_detail.no_card")}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" /> {t("sit_detail.no_commitment")}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" /> {t("sit_detail.two_minutes")}
                    </span>
                  </div>
                </>
              )}
            </div>
          </section>
        )}
      </div>
    </div>

    {/* ── Sticky CTA mobile (< lg) pour visiteurs non connectés ou abonnés ── */}
    {accepting && !isClosed && !isAuthenticated && (
      <div className="lg:hidden fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] left-0 right-0 z-40 bg-background/95 backdrop-blur border-t border-border px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-[0_-8px_24px_-12px_hsl(var(--foreground)/0.15)]">
        <Link
          to={`/inscription?role=sitter&redirect=${encodeURIComponent(redirect)}`}
          className="block"
        >
          <Button className="w-full rounded-full font-bold text-base shadow-lg shadow-primary/20" size="lg" {...(lookPhone ? pinceauProps(t("sit_detail.cta_signup")) : {})}>
            {t("sit_detail.cta_signup")}
          </Button>
        </Link>
        {lookPhone && (
          <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className="mt-1 flex min-h-[44px] items-center justify-center text-[16px] text-muted-foreground underline underline-offset-4" data-testid="sit-look-login">
            Déjà membre ? Se connecter
          </Link>
        )}
      </div>
    )}
    {accepting && !isClosed && isAuthenticated && !hasApplied && hasAccess && onApply && (
      <div className="lg:hidden fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] left-0 right-0 z-40 bg-background/95 backdrop-blur border-t border-border px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-[0_-8px_24px_-12px_hsl(var(--foreground)/0.15)]">
        <Button
          onClick={() => onApply?.()}
          className="w-full rounded-full font-bold text-base shadow-lg shadow-primary/20"
          size="lg"
          {...(lookPhone ? pinceauProps(t("sit_detail.apply")) : {})}
        >
          {t("sit_detail.apply")}
        </Button>
      </div>
    )}
    </>
  );
};

export default PublicSitView;

// ─────────────────────────────────────────────
// Section "Le cadre & la vie sur place"
// ─────────────────────────────────────────────
const CadreSection = ({
  ownerProfile,
  ownerName,
}: {
  ownerProfile: OwnerProfileLike;
  ownerName: string;
}) => {
  const { t } = useTranslation();
  const blocks: { title: string; value: string | string[] | null | undefined }[] = [
    { title: t("sit_detail.cadre_presence"), value: ownerProfile.presence_expected },
    { title: t("sit_detail.cadre_handover"), value: ownerProfile.handover_preference },
    { title: t("sit_detail.cadre_welcome"), value: ownerProfile.welcome_notes },
    { title: t("sit_detail.cadre_meeting"), value: ownerProfile.meeting_preference },
    { title: t("sit_detail.cadre_visits"), value: ownerProfile.visits_allowed },
    { title: t("sit_detail.cadre_overnight"), value: ownerProfile.overnight_guest },
    { title: t("sit_detail.cadre_smoker"), value: ownerProfile.smoker_accepted },
    { title: t("sit_detail.cadre_rules"), value: ownerProfile.rules_notes },
    { title: t("sit_detail.cadre_space"), value: ownerProfile.space_usage },
    { title: t("sit_detail.cadre_expectations"), value: ownerProfile.specific_expectations },
    { title: t("sit_detail.cadre_news_freq"), value: ownerProfile.news_frequency },
    { title: t("sit_detail.cadre_news_format"), value: ownerProfile.news_format },
    { title: t("sit_detail.cadre_comm"), value: ownerProfile.communication_notes },
  ];

  const filled = blocks.filter((b) => {
    if (Array.isArray(b.value)) return b.value.filter(Boolean).length > 0;
    return typeof b.value === "string" && b.value.trim().length > 0;
  });

  // Les compétences d'entraide du propriétaire restent sur sa fiche profil,
  // section « Savoir-faire ». La table `sits` ne porte aucun champ décrivant
  // ce que le propriétaire offre au gardien pendant le séjour (vérifié le
  // 08/09/2026), donc aucun bloc de ce type n'est affiché ici.
  if (filled.length === 0) return null;


  return (
    <section>
      <h2 className="font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground">
        {t("sit_detail.cadre_title", { name: ownerName })}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
        {filled.map((b) => (
          <div key={b.title}>
            <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-muted-foreground mb-1.5">
              {b.title}
            </p>
            {Array.isArray(b.value) ? (
              <div className="flex flex-wrap gap-1.5">
                {b.value.filter(Boolean).map((v) => (
                  <span
                    key={v}
                    className="px-2.5 py-1 rounded-full bg-muted text-foreground border border-border text-xs"
                  >
                    {v}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-foreground/85 leading-relaxed whitespace-pre-line">
                {b.value}
              </p>
            )}
          </div>
        ))}
      </div>


    </section>
  );
};
