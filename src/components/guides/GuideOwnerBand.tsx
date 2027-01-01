import { Link } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import type { CityOutings } from "@/data/cityGuideOutings";
import { ownerPublishHref } from "@/lib/almaVisitorSearch";
import { trackEvent } from "@/lib/analytics";
import { avatarImageUrl } from "@/lib/storageImage";
import { sitterName } from "@/lib/departmentOwnerPage";
import { dogSitters, dogSittersLine } from "@/lib/guideOutings";
import { cityAt } from "@/lib/cityGrammar";
import { useCitySitters } from "@/hooks/useCitySitters";
import { useSitterLinkRel } from "@/hooks/useSitterLinkRel";
import { tidyCity } from "../../../supabase/functions/_shared/bro1-copy.ts";

interface Props { slug: string; city: string; lat?: number | null; lng?: number | null; data: CityOutings }

/**
 * Lot GVIL14 : bloc propriétaire des guides bâtis autour de sorties. Trois
 * gardiens au plus, ceux de la page ville qui ont une photo et gardent des
 * chiens ; la phrase suit leur nombre et leur commune. Un gardien de proximité
 * n'est jamais présenté comme habitant la ville. Même mesure que GuideOwnerBlock.
 */
const GuideOwnerBand = ({ slug, city, lat, lng, data }: Props) => {
  const { user } = useAuth();
  const { data: sitters = [], isLoading } = useCitySitters({ city, departmentCode: data.departmentCode, cityLat: lat, cityLng: lng });
  const shown = dogSitters(sitters);
  const linkRel = useSitterLinkRel(shown.map((s) => s.id));
  const onPublish = () => {
    try {
      void trackEvent("owner_publish_bar_clicked", { source: "city_guide", metadata: { guide: slug } });
    } catch {
      /* mesure facultative */
    }
  };

  return (
    <section className="bg-[#1D4D38] text-[#FBF8F1] [container-type:inline-size]" data-testid="guide-owner-block" aria-labelledby="guide-owner-title">
      {/* Mesuré sur la bande, pas sur l'écran : connecté, le menu de gauche en prend une part. */}
      <div className="grid md:grid-cols-[1fr_1.02fr]">
      <div className="px-5 pb-10 pt-11 md:py-16 md:pl-[max(20px,calc((100cqw_-_1180px)/2_+_20px))] md:pr-14">
        <h2 id="guide-owner-title" className="max-w-[10em] font-heading text-[30px] font-bold leading-[1.1] md:text-[40px]">
          Vous partez&nbsp;?<br />Il garde ses balades.
        </h2>
        <p className="mt-3.5 max-w-[31em] text-[18px] leading-relaxed">
          Un gardien habite chez vous, et votre chien garde son panier et ses chemins. {dogSittersLine(shown, city)}
        </p>
        {(isLoading || shown.length > 0) && (
          <ul className="m-0 mt-7 flex min-h-[160px] list-none gap-3.5 p-0 md:gap-[30px]" data-testid="guide-sitters">
            {shown.map((s) => {
              const name = sitterName(s.first_name);
              return (
                <li key={s.id} className="w-[31%] md:w-[118px]">
                  <Link to={`/gardiens/${s.id}`} rel={linkRel(s.id)} className="group block text-[15px] leading-[1.35] text-[#FBF8F1] no-underline">
                    <img src={avatarImageUrl(s.avatar_url, 84)} alt="" width={84} height={84} loading="lazy" decoding="async" className="mb-2.5 h-[76px] w-[76px] rounded-full object-cover md:h-[84px] md:w-[84px]" />
                    <span className="block font-heading text-[19px] font-bold leading-[1.2] underline-offset-4 group-hover:underline">{name}</span>
                    {tidyCity(s.city)}{s.nearby && `, intervient ${cityAt(city)}`}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        <Link
          to={ownerPublishHref(!user, "guide")}
          onClick={onPublish}
          data-testid="guide-owner-publish"
          className="mt-[30px] inline-flex min-h-14 w-full items-center justify-center rounded-full bg-[#FAF8F5] px-10 font-heading text-[19px] font-bold text-[#1D4D38] no-underline transition-colors hover:bg-white md:w-[272px]"
        >
          Publier mes dates
        </Link>
      </div>
      <div className="relative order-first min-h-[250px] md:order-none">
        <img src={data.ownerPhoto.src} alt={data.ownerPhoto.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[45%_60%]" />
      </div>
      </div>
    </section>
  );
};

export default GuideOwnerBand;
