import { useSitterLinkRel } from "@/hooks/useSitterLinkRel";
import { Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck } from "lucide-react";
import TrustHaloAvatar from "@/components/sitters/TrustHaloAvatar";
import { avatarImageUrl } from "@/lib/storageImage";
import { postalMatchesDepartment } from "@/lib/postalDepartment";
import { publicFirstName } from "@/lib/displayName";
import { pickNearbySitters, buildCityIlikeOrFilter } from "@/lib/cityProximity";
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
   * Lot VIL1 (gabarit ville v2) : carte entière cliquable, aquarelle à la
   * place de l'initiale quand le gardien n'a pas de photo, lien « Voir tous
   * les gardiens » vers /recherche-gardiens?ville=.
   */
  variant?: "legacy" | "v2";
}

interface SitterRow {
  id: string;
  first_name: string | null;
  avatar_url: string | null;
  city: string | null;
  postal_code: string | null;
  identity_verified: boolean | null;
}

interface NearbyRow extends SitterRow {
  latitude_approx: number | null;
  longitude_approx: number | null;
  geographic_radius: number | null;
}

const GRID_SIZE = 6;

// Boîte englobante large (~250 km) : le rayon déclaré maximal observé est
// 200 km, la distance exacte est recalculée ensuite par pickNearbySitters.
const LAT_DELTA = 2.5;
const LNG_DELTA = 3.5;

/**
 * Affiche 3-6 gardiens du coin sur une page ville SEO.
 * RGPD : prénom + ville + avatar uniquement. Données déjà publiques sur /gardiens/:id.
 *
 * Complément de proximité (23/08/2026) : quand moins de 6 résidents, on
 * complète avec des gardiens dont le rayon déclaré couvre la commune, triés
 * par distance croissante, jamais plus que nécessaire pour atteindre 6. Ces
 * cartes portent le marqueur « Intervient dans le secteur » : un gardien de
 * proximité n'est jamais présenté comme habitant la commune.
 */
const CitySittersGrid = ({ city, citySlug, aggregateCities, departmentCode, cityLat, cityLng, variant = "legacy" }: Props) => {
  const v2 = variant === "v2";
  const { user } = useAuth();
  // Communes réellement recherchées : la liste agrégée si elle est fournie
  // et non vide, sinon le seul libellé de la page.
  const residentCities = (aggregateCities ?? []).map((c) => c.trim()).filter(Boolean);
  const orFilter = residentCities.length ? buildCityIlikeOrFilter(residentCities) : null;

  const { data: sitters, isLoading } = useQuery({
    queryKey: ["city-sitters-grid", city, departmentCode ?? "", residentCities.join("|")],
    queryFn: async () => {
      let query = supabase
        .from("public_profiles")
        .select("id, first_name, avatar_url, city, postal_code, role, identity_verified")
        .in("role", ["sitter", "both"]);
      // Page agrégée : n'importe quelle commune de la liste. Page simple :
      // la chaîne ville de la page, comme historiquement.
      query = orFilter ? query.or(orFilter) : query.ilike("city", `%${city}%`);
      const { data, error } = await query
        .not("first_name", "is", null)
        // Les profils sans photo restent éligibles : le compteur de la
        // page les inclut et la carte affiche alors l'initiale du prénom.
        // Le tri serveur fait passer les photos d'abord, la qualité
        // visuelle est préservée là où le réseau est dense.
        .order("avatar_url", { nullsFirst: false })
        .limit(24);
      if (error) return [] as SitterRow[];
      return (data || []) as SitterRow[];
    },
    enabled: !!city,
    staleTime: 5 * 60 * 1000,
  });

  const hasCoords =
    typeof cityLat === "number" && typeof cityLng === "number";

  // Candidats de proximité : profils publics géocodés dans la boîte
  // englobante, enrichis du rayon déclaré (public_sitter_profiles).
  const { data: nearbyCandidates = [] } = useQuery({
    // residentCities dans la clé : l'exclusion des résidents du complément
    // dépend de la liste agrégée, le cache ne doit pas la traverser.
    queryKey: ["city-nearby-sitters", city, cityLat, cityLng, departmentCode ?? "", residentCities.join("|")],
    enabled: !!city && hasCoords,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data: profs, error } = await supabase
        .from("public_profiles")
        .select(
          "id, first_name, avatar_url, city, postal_code, role, identity_verified, latitude_approx, longitude_approx"
        )
        .in("role", ["sitter", "both"])
        .not("first_name", "is", null)
        .not("latitude_approx", "is", null)
        .not("longitude_approx", "is", null)
        .gte("latitude_approx", (cityLat as number) - LAT_DELTA)
        .lte("latitude_approx", (cityLat as number) + LAT_DELTA)
        .gte("longitude_approx", (cityLng as number) - LNG_DELTA)
        .lte("longitude_approx", (cityLng as number) + LNG_DELTA)
        // Même règle que les résidents : photo d'abord, sans exclusion.
        .order("avatar_url", { nullsFirst: false })
        .limit(400);
      if (error || !profs?.length) return [] as NearbyRow[];

      const ids = profs.map((p) => p.id as string);
      const { data: radii } = await supabase
        .from("public_sitter_profiles")
        .select("user_id, geographic_radius")
        .in("user_id", ids)
        .gt("geographic_radius", 0);
      const radiusById = new Map<string, number>(
        (radii ?? []).map((r) => [r.user_id as string, r.geographic_radius as number])
      );

      return profs.map((p) => ({
        ...(p as unknown as SitterRow),
        latitude_approx: p.latitude_approx as number | null,
        longitude_approx: p.longitude_approx as number | null,
        geographic_radius: radiusById.get(p.id as string) ?? null,
      })) as NearbyRow[];
    },
  });

  // Filtre départemental sur le code postal : élimine les homonymes hors
  // département (Saint-Denis du 93 vs Saint-Denis de La Réunion).
  // Photo d'abord, tri stable : la découpe à GRID_SIZE ne doit pas
  // écarter un profil avec photo au profit d'un profil sans photo.
  const residents = (sitters ?? [])
    .filter((s) => postalMatchesDepartment(s.postal_code, departmentCode))
    .sort((a, b) => Number(Boolean(b.avatar_url)) - Number(Boolean(a.avatar_url)))
    .slice(0, GRID_SIZE);

  const residentIds = new Set(residents.map((r) => r.id));
  // Même règle photo d'abord à l'affichage. La sélection par distance de
  // pickNearbySitters est inchangée, le tri stable conserve l'ordre de
  // distance à l'intérieur de chaque groupe.
  const nearby = hasCoords
    ? pickNearbySitters(nearbyCandidates, {
        city,
        aggregateCities: residentCities.length ? residentCities : null,
        departmentCode,
        cityLat: cityLat as number,
        cityLng: cityLng as number,
        excludeIds: residentIds,
        limit: GRID_SIZE - residents.length,
      }).sort((a, b) => Number(Boolean(b.avatar_url)) - Number(Boolean(a.avatar_url)))
    : [];

  const cards: Array<{ row: SitterRow; nearby: boolean }> = [
    ...residents.map((row) => ({ row, nearby: false })),
    ...nearby.map((row) => ({ row, nearby: true })),
  ];

  const linkRel = useSitterLinkRel(cards.map(({ row }) => row.id));

  // Lot RCH15 : la place de la grille est tenue pendant la lecture, la suite
  // de la page ne descend plus à son arrivée (CLS 0,11 relevé le 13/12/2026).
  if (isLoading) {
    return (
      <section
        className="max-w-5xl mx-auto px-4 py-12 border-t border-border min-h-[560px] md:min-h-[420px]"
        aria-busy="true"
        data-testid="city-sitters-pending"
      />
    );
  }

  const hasResidents = residents.length > 0;
  const hasAny = cards.length > 0;

  return (
    <section className="max-w-5xl mx-auto px-4 py-12 border-t border-border">
      <div className="mb-8">
        <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-2">
          {hasResidents
            ? `Gardiens inscrits ${cityAt(city)}`
            : nearby.length > 0
              ? `Gardiens qui interviennent ${cityAt(city)}`
              : `Soyez le premier gardien ${cityAt(city)}`}
        </h2>
        <p className="text-muted-foreground">
          {hasResidents
            ? "Profils publics. L'écusson « Identité vérifiée » apparaît sur les profils dont la pièce d'identité a été validée."
            : nearby.length > 0
              ? `Leur rayon d'intervention couvre ${city}.`
              : "Le réseau se construit. Rejoignez les premiers gardiens, Guardiens est gratuit."}
        </p>
      </div>

      {hasAny && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 mb-8">
          {cards.map(({ row: s, nearby: isNearby }) => {
            // RGPD : certains membres saisissent leur nom complet dans le
            // Les prénoms composés restent entiers. Un nom de famille est
            // retiré uniquement quand sa forme permet de le distinguer.
            const displayName = publicFirstName(s.first_name);
            return (
            <Link
              key={s.id}
              to={`/gardiens/${s.id}`}
              rel={linkRel(s.id)}
              data-testid={v2 ? "city-sitter-card" : undefined}
              className={
                v2
                  ? "group flex flex-col items-center text-center rounded-2xl border border-border bg-card p-3 min-h-11 hover:border-primary hover:shadow-sm transition"
                  : "group flex flex-col items-center text-center"
              }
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
                ) : v2 ? (
                  <img
                    src={aquarelleBonjour}
                    alt=""
                    data-testid="city-sitter-watercolor"
                    className="w-full h-full object-cover bg-muted"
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
        <p className="flex flex-col items-center gap-x-8 md:flex-row">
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
                : nearby.length > 0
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

export default CitySittersGrid;
