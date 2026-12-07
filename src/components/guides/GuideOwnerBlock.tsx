import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ownerPublishHref } from "@/lib/almaVisitorSearch";
import { trackEvent } from "@/lib/analytics";
import { cityAt } from "@/lib/cityGrammar";
import { pilotProofLine } from "@/data/cityPilotV2";

/**
 * Lot GFMT1 (07/12/2026) : bloc propriétaire des guides de ville refondus,
 * maquette Claude Design « Guide Nice, avant et après » (« Oui » de Jérémie).
 * Placé sous « À retenir avant de sortir », au premier tiers du guide.
 * Le chiffre vient de seo_city_pages (gardiens en ville et à proximité,
 * même phrase que les pages villes v2, pilotProofLine) ; sans ligne en base
 * ou à zéro, le titre devient « Publiez votre garde à {ville} ».
 * Le bouton mène à la publication (inscription propriétaire pour un
 * visiteur), via=guide mesuré à la publication.
 */

export function guideOwnerTitle(city: string, residents: number, nearby: number): string {
  return pilotProofLine(city, residents, nearby) ?? `Publiez votre garde ${cityAt(city)}`;
}

interface Props {
  slug: string;
  city: string;
}

const GuideOwnerBlock = ({ slug, city }: Props) => {
  const { user } = useAuth();
  const { data: counts } = useQuery<{ sitter_count: number | null; nearby_sitter_count: number | null } | null>({
    queryKey: ["guide-owner-counts", slug],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data } = await supabase
        .from("seo_city_pages" as any)
        .select("sitter_count, nearby_sitter_count")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();
      return (data as any) ?? null;
    },
  });

  const title = guideOwnerTitle(city, counts?.sitter_count ?? 0, counts?.nearby_sitter_count ?? 0);
  const href = ownerPublishHref(!user, "guide");

  const onPublish = () => {
    try {
      void trackEvent("owner_publish_bar_clicked", { source: "city_guide", metadata: { guide: slug } });
    } catch {
      /* mesure facultative */
    }
  };

  return (
    <section
      className="max-w-5xl mx-auto px-4 pt-8"
      data-testid="guide-owner-block"
      aria-labelledby="guide-owner-title"
    >
      <div className="rounded-2xl bg-pastel-peach p-5 md:p-6 flex flex-col gap-3 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-pastel-peach-ink">
          Vous partez, votre chien reste {cityAt(city)}
        </p>
        <h2 id="guide-owner-title" className="font-heading text-xl font-semibold text-foreground">
          {title}
        </h2>
        <p className="text-sm text-foreground/80 leading-relaxed">
          Publiez vos dates : les gardiens à proximité vous écrivent et vous choisissez. Guardiens est gratuit.
        </p>
        <Link
          to={href}
          onClick={onPublish}
          data-testid="guide-owner-publish"
          className="inline-flex min-h-11 items-center justify-center self-start rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Publier une annonce {cityAt(city)}
        </Link>
      </div>
    </section>
  );
};

export default GuideOwnerBlock;
