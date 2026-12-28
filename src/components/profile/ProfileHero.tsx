/**
 * Hero partagé du profil public, facettes gardien et propriétaire (lot L5).
 *
 * Contrat :
 *  - Dans le carnet, gouache entière en ouverture puis bande identité et contact.
 *    L'usage autonome conserve son agencement côte à côte.
 *  - Données réelles uniquement : photo, prénom, ville et pays, mobilité
 *    déclarée, dernière visite (L3), palier de réactivité (L3), CTA.
 *  - Identité vérifiée : icône 44 px près du prénom (IdentityVerifiedMark).
 *  - Pas de citation longue dans le hero, elle vit dans « À propos ».
 *  - Le sélecteur d'illustration reste réservé au propre profil.
 */
import { parisDate } from "@/lib/calendarDate";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Image as ImageIcon } from "lucide-react";
import StatutGardienBadge from "@/components/profile/StatutGardienBadge";
import FavoriteButton from "@/components/shared/FavoriteButton";
import ResponsivenessBadge from "@/components/profile/ResponsivenessBadge";
import IdentityVerifiedMark from "@/components/profile/IdentityVerifiedMark";
import { GradeBadgeOnPhoto, GradeLine } from "@/components/keys/GradeInfo";
import { InfoBubble, BubbleText, BubbleTitle } from "@/components/keys/InfoBubble";
import { cardInfoText, cardTriggerLabel, type PublicCard } from "@/lib/keysCardInfo";
import { avatarImageUrl } from "@/lib/storageImage";
import { formatRatingFr } from "@/lib/formatRatingFr";
import { lastVisitLabel } from "@/lib/profileSignals";
import { cardImage, menagerieProfileLine } from "@/lib/keysMenagerie";

export type HeroCtaVariant =
  | { kind: "own"; label?: string }
  | { kind: "unauthenticated"; signupHref: string; label?: string }
  | { kind: "owner"; onContact: () => void; label?: string }
  | { kind: "sitter"; onActivate: () => void; label?: string }
  | { kind: "muted"; label: string; hint?: string };

export interface ProfileHeroProps {
  facet: "sitter" | "owner" | "entraide";
  id: string;
  firstName: string;
  /** Ville, avec le pays hors France (« Montréal, Canada »). */
  city: string | null;
  departmentName?: string | null;
  avatarUrl: string | null;
  heroDesktop: string;
  heroMobile: string;
  heroAnchor?: string;
  isOwnProfile: boolean;
  onOpenHeroPicker: () => void;
  onOpenAvatarLightbox: () => void;
  hasAvatarLightbox: boolean;
  memberSince?: string | null;
  /** Gardes réalisées (facette gardien seulement). */
  completedSits?: number;
  lastSeenAt?: string | null;
  /** Zones de mobilité déclarées, libellés. Vide = rien affiché. */
  mobilityLabels?: string[];
  isAvailable: boolean;
  avgRating: number;
  reviewCount: number;
  statutGardien: string | null;
  identityVerified: boolean;
  hasActiveSubscription: boolean;
  emergencyActive: boolean;
  cta: HeroCtaVariant;
  ctaReassurance?: string;
  inNotebook?: boolean;
  /**
   * Lot F (11/10/2026) : fiche ouverte. La gouache passe au-dessus de la bande
   * identité, sur toute la largeur utile (1536 px au plus, sa taille native),
   * toujours entière, sans recadrage ni agrandissement.
   */
  open?: boolean;
  /** Lot CLE2 : grade public du membre (niveau 2 et plus), drapeau keys_enabled. */
  grade?: { level: number; commune: string | null } | null;
  /** Lot CLE4c : « N animaux gardés · N races » (member_menagerie_public). */
  menagerie?: { animals: number; breeds: number; since?: string | null } | null;
  /** Lot CLE4b : cartes choisies par le membre, trois au plus (member_cards_public). Lot INF1 : avec leur condition. */
  cards?: PublicCard[];
}

/** Faits de la ligne secondaire, purs et testables. */
export function heroFactLine(input: {
  facet: "sitter" | "owner" | "entraide";
  memberSince?: string | null;
  completedSits?: number;
  lastSeenAt?: string | null;
  now?: Date;
}): string[] {
  const since = input.memberSince ? parisDate(input.memberSince) : null;
  const sinceLabel = since && !Number.isNaN(since.getTime())
    ? since.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
    : null;
  const sits = input.facet === "sitter" ? input.completedSits ?? 0 : 0;
  const visit = lastVisitLabel(input.lastSeenAt ?? null, input.now);
  // Lot INF2 : côté propriétaire, l'ancienneté est dans la tuile « Membre depuis »
  // sous le hero ; elle ne s'écrit plus deux fois.
  return [
    sinceLabel && input.facet !== "owner" ? `Membre depuis ${sinceLabel}` : null,
    sits > 0 ? `${sits} garde${sits > 1 ? "s réalisées" : " réalisée"}` : null,
    visit ? `Dernière visite ${visit}` : null,
  ].filter((x): x is string => !!x);
}

const ProfileHero = (p: ProfileHeroProps) => {
  // Lot CP1 : la commune se lit comme le lieu de vie, la zone de garde vient de
  // « Peut se déplacer ». Linda (21/10) lisait « Garde de maisons en
  // Loire-Atlantique » comme une limite à son département.
  const placeParts = [p.city, p.departmentName].filter(Boolean).join(", ");
  const place = placeParts ? (p.city ? `Habite à ${placeParts}` : placeParts) : "";
  const menagerieLine = p.menagerie ? menagerieProfileLine(p.menagerie.animals, p.menagerie.breeds, p.menagerie.since, p.memberSince) : null;
  const eyebrow = p.facet === "sitter"
    ? "Garde de maisons et d'animaux"
    : p.facet === "owner" ? "Fait garder sa maison" : "Entraide";
  const facts = heroFactLine(p);
  const mobility = (p.mobilityLabels ?? []).filter(Boolean);
  const hasPhoto = !!p.avatarUrl && !p.avatarUrl.includes("placeholder.svg");
  // Asset focal subjects, not member-specific layout. Keep the cat/dog visible.
  const leftSubject = /hero-(57|61)(?:[.-])/.test(p.heroDesktop);

  const baseCls =
    "min-h-11 h-auto max-w-full whitespace-normal px-5 py-3 text-sm font-medium text-center";
  const renderCta = () => {
    const cta = p.cta;
    if (cta.kind === "own" || cta.kind === "muted") {
      return (
        <Button
          type="button"
          disabled
          aria-disabled="true"
          title={cta.kind === "own" ? "Ceci est votre profil public." : cta.hint}
          className={`${baseCls} bg-muted text-muted-foreground cursor-not-allowed opacity-70`}
        >
          {cta.kind === "own" ? (cta.label ?? "Aperçu de votre profil") : cta.label}
        </Button>
      );
    }
    if (cta.kind === "unauthenticated") {
      return (
        <Button asChild className={baseCls}><Link to={cta.signupHref}>
          {cta.label ?? `S'inscrire pour contacter ${p.firstName}`}
        </Link></Button>
      );
    }
    const onClick = cta.kind === "owner" ? cta.onContact : cta.onActivate;
    return (
      <Button type="button" onClick={onClick} className={baseCls}>
        {cta.label ?? `Contacter ${p.firstName}`}
      </Button>
    );
  };
  const reassurance = p.ctaReassurance ?? (
    p.cta.kind === "own"
      ? "Vous voyez cette page comme un visiteur."
      : p.cta.kind === "muted"
        ? (p.cta.hint ?? "")
        : p.cta.kind === "unauthenticated"
          ? `Créez votre compte pour écrire à ${p.firstName}.`
          : ""
  );

  // Lot FG1 (14/11/2026) : fiche ouverte, la gouache passe à côté du prénom à
  // partir de 1 024 px (856 px au plus, ratio intact) ; au-dessous, elle reste
  // en tête sur toute la largeur. Même source des deux côtés : une seule image
  // téléchargée.
  const artNode = (
    <picture
      className={p.open
        ? "profile-notebook-art relative mx-auto block w-full max-w-[1536px] lg:hidden"
        : "profile-notebook-art relative block min-w-0 w-full"}
      data-hero-gouache
    >
      <source media="(max-width: 639px)" srcSet={p.heroMobile} />
      <img
        src={p.heroDesktop}
        alt=""
        aria-hidden="true"
        data-hero-anchor={p.heroAnchor}
        width={1536}
        height={544}
        loading="eager"
        decoding="async"
        className="profile-hero-art block h-auto w-full object-contain"
      />
    </picture>
  );

  const sideArtNode = (
    <picture className="profile-notebook-art relative hidden min-w-0 flex-1 lg:block lg:max-w-[856px]" data-hero-gouache-side>
      <source media="(max-width: 639px)" srcSet={p.heroMobile} />
      <img
        src={p.heroDesktop}
        alt=""
        aria-hidden="true"
        data-hero-anchor={p.heroAnchor}
        width={1536}
        height={544}
        loading="eager"
        decoding="async"
        className="profile-hero-art block h-auto w-full object-contain"
      />
    </picture>
  );
  // Fiche ouverte, facettes gardien et entraide : les chiffres (gardes, note,
  // ancienneté) passent dans le bandeau sous la gouache, une seule fois.
  const v2 = !!p.open && p.facet !== "owner";

  return (
    <header
      className="profile-hero profile-notebook relative isolate w-full overflow-hidden"
      data-profile-hero
      data-in-notebook={p.inNotebook || undefined}
      data-facet={p.facet}
      data-hero-subject={leftSubject ? "left" : "right"}
      data-hero-open={p.open || undefined}
    >
      {p.inNotebook && p.open && artNode}
      {!p.inNotebook && <span aria-hidden="true" className="profile-notebook-spiral" />}
      <div className="profile-notebook-page relative mx-auto flex max-w-6xl flex-col gap-5 py-6 pr-4 md:flex-row md:items-center md:gap-6 md:py-7 md:pr-6" data-hero-content data-hero-side={p.open || undefined}>
        {p.inNotebook && !p.open && artNode}
        <div className={p.inNotebook && p.open
          ? "profile-hero-identity relative min-w-0 flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8 lg:w-[440px] lg:shrink-0 lg:flex-col lg:items-stretch lg:justify-start lg:gap-5"
          : p.inNotebook
          ? "profile-hero-identity relative min-w-0 flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8"
          : "profile-hero-identity relative min-w-0 md:w-[360px] md:shrink-0"}>
          <div className="flex items-start gap-4 min-w-0">
            <span className="relative shrink-0">
            <Button
              variant="ghost"
              type="button"
              onClick={p.onOpenAvatarLightbox}
              disabled={!p.hasAvatarLightbox}
              aria-label={`Agrandir la photo de ${p.firstName}`}
              className="profile-print h-auto shrink-0 p-0 hover:bg-transparent disabled:cursor-default disabled:opacity-100"
              data-hero-avatar
            >
              {hasPhoto ? (
                <img
                  src={avatarImageUrl(p.avatarUrl as string, 320)}
                  alt={p.firstName}
                  width={120}
                  height={150}
                  className="block h-[112px] w-[90px] object-cover md:h-[150px] md:w-[120px]"
                />
              ) : (
                <span className="flex h-[112px] w-[90px] bg-muted items-center justify-center font-heading text-4xl text-foreground md:h-[150px] md:w-[120px]">
                  {p.firstName?.charAt(0) || "?"}
                </span>
              )}
            </Button>
            <GradeBadgeOnPhoto level={p.grade?.level} city={p.grade?.commune} firstName={p.firstName} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs uppercase text-secondary font-body font-semibold">{eyebrow}</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-1 min-w-0">
                <h1 className={p.open
                  ? "font-heading text-[32px] md:text-[42px] lg:text-[36px] font-semibold leading-tight text-foreground break-words min-w-0 max-w-full"
                  : "font-heading text-[32px] md:text-[42px] lg:text-[52px] font-semibold leading-tight text-foreground break-words min-w-0 max-w-full"}>
                  {p.firstName}
                </h1>
                {p.identityVerified && <IdentityVerifiedMark firstName={p.firstName} />}
                {!p.inNotebook && !p.isOwnProfile && (
                  <FavoriteButton targetType="sitter" targetId={p.id} size="md" />
                )}
              </div>
              <GradeLine level={p.grade?.level} city={p.grade?.commune} firstName={p.firstName} />
              {menagerieLine && (
                <p className="mt-1 text-[13.5px] font-semibold text-[#8A5D3B] font-body" data-testid="hero-menagerie">{menagerieLine}</p>
              )}
              {(p.cards?.length ?? 0) > 0 && (
                <ul className="mt-1.5 flex flex-wrap gap-x-1.5 gap-y-2" aria-label="Cartes choisies" data-testid="hero-cards">
                  {p.cards!.slice(0, 3).map((c) => {
                    // Lot INF1 : chaque carte dit comment elle se gagne (survol, toucher, clavier).
                    const info = cardInfoText(c, p.firstName);
                    return (
                      <li key={c.code}>
                        <InfoBubble
                          testId={`hero-card-bubble-${c.code}`}
                          trigger={
                            <button
                              type="button"
                              aria-label={cardTriggerLabel(c)}
                              className="relative inline-flex cursor-help items-center gap-1.5 rounded-full border border-[#E4D3BF] bg-[#F6EFE6] py-1 pl-1 pr-2.5 text-[12.5px] text-foreground hover:border-[#CDB596] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-['']"
                              data-testid={`hero-card-${c.code}`}
                            >
                              <img src={cardImage(c.code)} alt="" loading="lazy" width={400} height={400} className="h-6 w-6 object-contain" />
                              {c.titre}
                            </button>
                          }
                        >
                          <div className="flex items-center gap-2.5">
                            <img src={cardImage(c.code)} alt="" loading="lazy" width={400} height={400} className="h-9 w-9 shrink-0 rounded-md bg-background/95 object-contain p-0.5" />
                            <BubbleTitle>{info.title}</BubbleTitle>
                          </div>
                          {info.condition && <BubbleText>{info.condition}</BubbleText>}
                          <BubbleText>{info.line}</BubbleText>
                        </InfoBubble>
                      </li>
                    );
                  })}
                </ul>
              )}
              {place && <p className="mt-1 text-[15px] text-foreground font-body" data-hero-place>{place}</p>}
              {facts.length > 0 && !v2 && (
                <p className="mt-1 text-[13.5px] text-muted-foreground font-body">{facts.join(" · ")}</p>
              )}
              {mobility.length > 0 && (
                <p className="mt-1 text-[13.5px] text-foreground/80 font-body" data-hero-mobility>
                  Peut se déplacer : {mobility.join(", ")}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13.5px] font-body text-foreground">
                {p.avgRating > 0 && p.reviewCount > 0 && !v2 && (
                  <span className="inline-flex items-center gap-1" aria-label={`${formatRatingFr(p.avgRating)} sur 5, ${p.reviewCount} avis`}>
                    <span className="text-founder" aria-hidden="true">★</span>
                    <span className="font-semibold">{formatRatingFr(p.avgRating)}</span>
                    <span className="text-muted-foreground">· {p.reviewCount} avis</span>
                  </span>
                )}
                {p.isAvailable && (
                  <span className={v2
                    ? "inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 font-medium text-primary"
                    : "inline-flex items-center gap-1.5"}>
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-primary" /> {p.facet === "entraide" && v2 ? "Disponible pour un coup de main" : "Disponible"}
                  </span>
                )}
                {p.hasActiveSubscription && <span className="text-muted-foreground">Abonné</span>}
                {p.emergencyActive && <span className="text-muted-foreground">Gardien d'urgence</span>}
                {p.statutGardien && p.statutGardien !== "novice" && <StatutGardienBadge statut={p.statutGardien as any} />}
                <ResponsivenessBadge userId={p.id} />
              </div>
              {!p.inNotebook && (
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1" data-hero-cta>
                  {renderCta()}
                  {reassurance && (
                    <span className="text-[12.5px] text-muted-foreground font-body">{reassurance}</span>
                  )}
                </div>
              )}
            </div>
          </div>
          {p.inNotebook && (
            <div className={p.open
              ? "flex min-w-0 flex-col gap-1.5 md:max-w-[320px] md:shrink-0 md:items-end md:text-right lg:max-w-none lg:items-start lg:text-left"
              : "flex min-w-0 flex-col gap-1.5 md:max-w-[320px] md:shrink-0 md:items-end md:text-right"} data-hero-contact>
              <div className={p.open ? "flex flex-wrap items-center gap-2 md:justify-end lg:justify-start" : "flex flex-wrap items-center gap-2 md:justify-end"} data-hero-cta>
                {renderCta()}
                {!p.isOwnProfile && <FavoriteButton targetType="sitter" targetId={p.id} size="md" />}
              </div>
              {reassurance && (
                <span className="text-[12.5px] text-muted-foreground font-body">{reassurance}</span>
              )}
            </div>
          )}
        </div>

        {p.inNotebook && p.open && sideArtNode}
        {!p.inNotebook && <picture className="profile-notebook-art relative block min-w-0 flex-1" data-hero-gouache>
          <source media="(max-width: 639px)" srcSet={p.heroMobile} />
          <img
            src={p.heroDesktop}
            alt=""
            aria-hidden="true"
            data-hero-anchor={p.heroAnchor}
            width={1536}
            height={544}
            loading="eager"
            decoding="async"
            className="profile-hero-art block h-auto w-full object-contain"
          />
        </picture>}
      </div>
      {p.isOwnProfile && (
            <Button
              variant="outline"
              type="button"
              onClick={p.onOpenHeroPicker}
              className="absolute bottom-3 right-3 z-20 min-h-11 h-auto gap-1.5 px-3.5 bg-background/95 text-[13px] font-semibold shadow-sm"
              title="Choisir une autre illustration de carnet"
            >
              <ImageIcon className="w-4 h-4" aria-hidden="true" />
              Changer l'image
            </Button>
          )}
    </header>
  );
};

export default ProfileHero;
