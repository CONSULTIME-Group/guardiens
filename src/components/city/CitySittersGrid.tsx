import { useSitterLinkRel } from "@/hooks/useSitterLinkRel";
import { Link } from "@/lib/router-compat";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck } from "lucide-react";
import TrustHaloAvatar from "@/components/sitters/TrustHaloAvatar";
import { avatarImageUrl } from "@/lib/storageImage";
import { sitterName } from "@/lib/departmentOwnerPage";
import { useCitySitters } from "@/hooks/useCitySitters";
import type { CitySitter } from "@/lib/citySitters";
import { cityAt, cityOf } from "@/lib/cityGrammar";
import { tidyCity } from "../../../supabase/functions/_shared/bro1-copy.ts";
import { useAuth } from "@/contexts/AuthContext";
import { ownerPublishHref } from "@/lib/almaVisitorSearch";
import aquarelleBonjour from "@/assets/aquarelles/arrivee-bonjour-360.webp";

interface Props {
  city: string;
  citySlug?: string;
  /**
   * Communes agrégées par la page (seo_city_pages.aggregate_cities), cas
   * des pages île ou métropole. Quand la liste est fournie et non vide,
   * les résidents sont cherchés sur chaque commune de la liste et non sur
   * le libellé de la page : personne ne déclare « Tahiti » comme ville,
   * les profils déclarent Papeete, Faa'a, etc.
   */
  aggregateCities?: string[] | null;
  /**
   * Code département de la page (ex : "93", "974", "2A"). Filtre les
   * gardiens par code postal selon la règle de recalc_seo_city_page_counts
   * : postal absent conservé, 20xxx rattaché à 2A et 2B, DOM sur 3
   * caractères. Sans code résolu, aucun filtre (repli identique au SQL).
   */
  departmentCode?: string | null;
  /**
   * Coordonnées de la commune (seo_city_pages ou données statiques). Si
   * l'une est absente, la grille reste strictement résidente, comportement
   * historique inchangé.
   */
  cityLat?: number | null;
  cityLng?: number | null;
  /**
   * Lot VIL1 (gabarit ville v2) : aquarelle à la place de l'initiale quand
   * le gardien n'a pas de photo, lien « Voir tous les gardiens » vers
   * /recherche-gardiens?ville=. Lot VIL8 : grand portrait, commune, animaux
   * et un détail du profil, sans cadre.
   */
  variant?: "legacy" | "v2";
}

/**
 * Affiche 3-6 gardiens du coin sur une page ville SEO.
 * RGPD : prénom + ville + avatar uniquement. Données déjà publiques sur /gardiens/:id.
 *
 * Lot VIL7 (31/12/2026) : photos et profils remplis d'abord, gardiens de la
 * commune puis de proximité (ordre dans src/lib/citySitters.ts). Ces dernières
 * cartes portent le marqueur « Intervient dans le secteur » : un gardien de
 * proximité n'est jamais présenté comme habitant la commune.
 */
const CitySittersGrid = ({ city, citySlug, aggregateCities, departmentCode, cityLat, cityLng, variant = "legacy" }: Props) => {
  const v2 = variant === "v2";
  const { user } = useAuth();
  const { data: cards = [], isLoading } = useCitySitters({ city, aggregateCities, departmentCode, cityLat, cityLng });

  const linkRel = useSitterLinkRel(cards.map((s) => s.id));

  // Lot RCH15 : la place de la grille est tenue pendant la lecture, la suite
  // de la page ne descend plus à son arrivée (CLS 0,11 relevé le 13/12/2026).
  if (isLoading) {
    return (
      <section
        className={`max-w-5xl mx-auto px-4 py-12 border-t border-border ${v2 ? "min-h-[1000px] md:min-h-[540px]" : "min-h-[560px] md:min-h-[420px]"}`}
        aria-busy="true"
        data-testid="city-sitters-pending"
      />
    );
  }

  const hasResidents = cards.some((s) => !s.nearby);
  const hasAny = cards.length > 0;
  // Lot VIL7 : les deux publics se mêlent, le titre le dit.
  const mixed = hasResidents && cards.some((s) => s.nearby);

  return (
    <section className="max-w-5xl mx-auto px-4 py-12 border-t border-border">
      <div className="mb-8">
        <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-2">
          {hasResidents
            ? `Gardiens inscrits ${cityAt(city)}${mixed ? " et à proximité" : ""}`
            : hasAny
              ? `Gardiens qui interviennent ${cityAt(city)}`
              : `Soyez le premier gardien ${cityAt(city)}`}
        </h2>
        <p className="text-muted-foreground">
          {hasResidents
            ? "Profils publics. L'écusson « Identité vérifiée » apparaît sur les profils dont la pièce d'identité a été validée."
            : hasAny
              ? `Leur rayon d'intervention couvre ${city}.`
              : "Le réseau se construit. Rejoignez les premiers gardiens, Guardiens est gratuit."}
        </p>
      </div>

      {hasAny && v2 && (
        <ul className="mb-6 grid gap-x-8 gap-y-6 md:grid-cols-3 md:gap-y-9">
          {cards.map((s) => <SitterPortrait key={s.id} sitter={s} city={city} linkRel={linkRel} />)}
        </ul>
      )}
      {hasAny && !v2 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 mb-8">
          {cards.map((s) => {
            const isNearby = s.nearby;
            // RGPD : certains membres saisissent leur nom complet dans le
            // Les prénoms composés restent entiers. Un nom de famille est
            // retiré uniquement quand sa forme permet de le distinguer.
            const displayName = sitterName(s.first_name);
            return (
            <Link
              key={s.id}
              to={`/gardiens/${s.id}`}
              rel={linkRel(s.id)}
              className="group flex flex-col items-center text-center"
            >
              <TrustHaloAvatar
                verified={s.identity_verified === true}
                avgRating={null}
                sitsCount={null}
                size="h-16 w-16"
              >
                {s.avatar_url ? (
                  <img
                    src={avatarImageUrl(s.avatar_url, 64)}
                    alt={
                      isNearby
                        ? `${displayName}, gardien qui intervient ${cityAt(city)}`
                        : `${displayName} gardien ${cityAt(city)}`
                    }
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center font-semibold text-muted-foreground">
                    {displayName[0]}
                  </div>
                )}
              </TrustHaloAvatar>
              <p className="mt-2 text-sm font-medium text-foreground group-hover:text-primary truncate w-full">
                {displayName}
              </p>
              <p className="text-xs text-muted-foreground truncate w-full">
                {tidyCity(s.city)}
              </p>
              {isNearby && (
                <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground/80">
                  Intervient dans le secteur
                </p>
              )}
            </Link>
            );
          })}
        </div>
      )}

      {/* Lot VIL4 : sur le gabarit v2, un lien à la place du bandeau (ses deux boutons débordaient au téléphone). */}
      {v2 ? (
        <p className="flex flex-col items-start gap-x-8 md:flex-row md:items-center">
          <Link
            to={hasAny ? `/recherche-gardiens?ville=${encodeURIComponent(city)}` : "/inscription?role=sitter"}
            className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
          >
            {hasAny ? `Voir tous les gardiens autour ${cityOf(city)}` : `Devenir gardien ${cityAt(city)}`}
          </Link>
          {/* Lot PUB4 : après les gardiens, le propriétaire garde un chemin direct vers la publication. */}
          {hasAny && (
            <Link to={ownerPublishHref(!user, "ville")} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
              Faire garder ma maison
            </Link>
          )}
        </p>
      ) : (
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-primary shrink-0" />
            <p className="text-sm text-foreground">
              {hasResidents
                ? `Échangez avec un gardien ${cityOf(city)}.`
                : hasAny
                  ? `Échangez avec un gardien qui intervient ${cityAt(city)}.`
                  : `Devenez gardien ${cityAt(city)} et accédez aux annonces près de chez vous.`}
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:shrink-0">
            {hasAny && (
              <Link
                to={citySlug ? `/search?ville=${citySlug}` : "/search"}
              >
                <Button variant="outline" size="sm" className="min-h-11 w-full gap-2">
                  Voir tous les gardiens
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
            <Link to={hasAny ? ownerPublishHref(!user, "ville") : "/inscription"}>
              <Button size="sm" className="min-h-11 w-full gap-2">
                {hasAny ? "Publier ma garde" : "Devenir gardien"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
      )}
    </section>
  );
};

/** Lot VIL8 : un gardien en portrait. Qui n'habite pas la commune le dit à côté de la sienne. */
function SitterPortrait({ sitter: s, city, linkRel }: { sitter: CitySitter; city: string; linkRel: ReturnType<typeof useSitterLinkRel> }) {
  const name = sitterName(s.first_name);
  return (
    <li>
      <Link to={`/gardiens/${s.id}`} rel={linkRel(s.id)} data-testid="city-sitter-card" className="group flex items-center gap-[18px] md:items-start">
        <img
          src={s.avatar_url ? avatarImageUrl(s.avatar_url, 208) : aquarelleBonjour}
          alt={s.avatar_url ? (s.nearby ? `${name}, gardien qui intervient ${cityAt(city)}` : `${name} gardien ${cityAt(city)}`) : ""}
          data-testid={s.avatar_url ? undefined : "city-sitter-watercolor"}
          width={104}
          height={104}
          loading="lazy"
          decoding="async"
          className="h-[104px] w-[104px] flex-none rounded-full bg-muted object-cover"
        />
        <span className="min-w-0 md:pt-1">
          <span className="block font-heading text-[21px] font-bold leading-tight text-foreground group-hover:text-primary [overflow-wrap:anywhere]">{name}</span>
          <span className="block text-[15px] leading-snug text-muted-foreground">
            {tidyCity(s.city)}{s.nearby && `, intervient ${cityAt(city)}`}
          </span>
          {(s.facts ?? []).map((fact) => <span key={fact} className="mt-1 block text-base leading-snug text-foreground">{fact}</span>)}
          {s.identity_verified === true && (
            <span className="mt-1 flex items-center gap-1.5 text-base font-semibold leading-snug text-primary">
              <ShieldCheck className="h-4 w-4 flex-none" aria-hidden="true" />Identité vérifiée
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}

export default CitySittersGrid;
