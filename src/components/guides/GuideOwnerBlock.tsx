import { Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ownerPublishHref } from "@/lib/almaVisitorSearch";
import { trackEvent } from "@/lib/analytics";
import { cityAt } from "@/lib/cityGrammar";
import { guideOwnerTitle } from "@/lib/guideOwner";
import dog from "@/assets/aquarelles/es-vide-promenade-384.webp";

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

type SeoCounts = { sitter_count: number | null; nearby_sitter_count: number | null };

interface Props {
  slug: string;
  city: string;
  /** Lot GVIL14 : titre propre à la ville, en bande pleine largeur avec l'aquarelle. */
  wideTitle?: string;
}

const GuideOwnerBlock = ({ slug, city, wideTitle }: Props) => {
  const { user } = useAuth();
  const { data: counts } = useQuery<SeoCounts | null>({
    queryKey: ["guide-owner-counts", slug],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data } = await supabase
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .from("seo_city_pages" as any)
        .select("sitter_count, nearby_sitter_count")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();
      return (data as unknown as SeoCounts | null) ?? null;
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

  if (wideTitle) {
    return (
      <section className="mt-[52px] bg-[#1D4D38] text-[#FBF8F1] md:mt-[72px]" data-testid="guide-owner-block" aria-labelledby="guide-owner-title">
        <div className="mx-auto grid max-w-[1180px] items-end px-5 md:grid-cols-[minmax(0,1fr)_300px] md:gap-10">
          <div className="pt-14 md:pb-14">
            <h2 id="guide-owner-title" className="max-w-[14em] font-heading text-[28px] font-bold leading-[1.12] [text-wrap:balance] md:text-[40px]">{wideTitle}</h2>
            <p className="mt-3 max-w-[34em] text-[17px] leading-relaxed">
              Un gardien s'installe chez vous, et votre chien garde son panier, ses chemins et ses habitudes. Publiez vos dates, les gardiens à proximité vous écrivent et vous choisissez. Guardiens est gratuit.
            </p>
            <Link
              to={href}
              onClick={onPublish}
              data-testid="guide-owner-publish"
              className="mt-5 inline-flex min-h-[50px] items-center justify-center rounded-full bg-[#FBF8F1] px-6 text-[17px] font-semibold text-[#1D4D38] transition-colors hover:bg-white"
            >
              Publier une annonce {cityAt(city)}
            </Link>
          </div>
          <img src={dog} alt="" width={384} height={384} loading="lazy" decoding="async" className="mx-auto mt-9 block h-auto w-[230px] rounded-t-full bg-background px-6 pt-8 md:mt-10 md:w-full md:px-8 md:pt-10" />
        </div>
      </section>
    );
  }

  return (
    <section
      className="max-w-5xl mx-auto px-4 pt-8"
      data-testid="guide-owner-block"
      aria-labelledby="guide-owner-title"
    >
      {/* Lot CLE12 : bandeau vert pin, comme le bloc du grade, pour que l'appel à publier se voie dans le guide. */}
      <div
        className="relative overflow-hidden rounded-[22px] p-6 text-[#FAF8F5] md:p-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-8"
        style={{ background: "linear-gradient(140deg, #1E4635 0%, #2C6D50 100%)" }}
      >
        <div className="flex max-w-xl flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E9D9B8]">
            Vous partez, votre chien reste {cityAt(city)}
          </p>
          <h2 id="guide-owner-title" className="font-heading text-2xl font-semibold leading-tight">
            {title}
          </h2>
          <p className="text-[15px] leading-relaxed text-[#FAF8F5]/85">
            Publiez vos dates : les gardiens à proximité vous écrivent et vous choisissez. Guardiens est gratuit.
          </p>
        </div>
        <Link
          to={href}
          onClick={onPublish}
          data-testid="guide-owner-publish"
          className="inline-flex min-h-12 shrink-0 items-center justify-center self-start rounded-full bg-[#FAF8F5] px-6 py-3 text-[15px] font-bold text-[#1E4635] hover:bg-white transition-colors md:self-center"
        >
          Publier une annonce {cityAt(city)}
        </Link>
      </div>
    </section>
  );
};

export default GuideOwnerBlock;
