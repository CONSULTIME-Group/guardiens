import { Link } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/react";
import { trackEvent } from "@/lib/analytics";
import elisa from "@/assets/auteur-elisa-224.webp";
import jeremie from "@/assets/auteur-jeremie-224.webp";
import village800 from "@/assets/aquarelles/village-frise-creme-800.webp";
import village1600 from "@/assets/aquarelles/village-frise-creme-1600.webp";

/**
 * Lot HOME8 (13 novembre 2026), réuni par HOME14 (26 décembre 2026) avec « Un
 * service après l'autre » : l'histoire de Jérémie et Elisa sur fond vert, en un
 * paragraphe validé par Jérémie sur maquette. Les deux phrases du titre viennent
 * mot pour mot du manifeste figé (skill guardiens, editorial/manifeste.md).
 */
export function ManifesteSection() {
  const { t } = useTranslation();
  const portrait = "h-[88px] w-[88px] rounded-full border-[3px] border-primary object-cover";
  return (
    <section id="notre-histoire" className="mt-14 scroll-mt-24 bg-primary text-primary-foreground md:mt-[84px]" aria-labelledby="manifeste-heading">
      <div className="lp-wide pt-14 text-center md:pt-16">
        <div className="flex justify-center">
          <img src={elisa} alt={t("landing.manifesto.alt_elisa")} width={224} height={224} loading="lazy" decoding="async" className={portrait} />
          <img src={jeremie} alt={t("landing.manifesto.alt_jeremie")} width={224} height={224} loading="lazy" decoding="async" className={`-ml-[18px] ${portrait}`} />
        </div>
        <h2 id="manifeste-heading" className="mt-5 font-heading text-[28px] font-bold leading-[1.14] md:text-[40px]">
          <span className="block">{t("landing.manifesto.title_1")}</span>{" "}
          <span className="block">{t("landing.manifesto.title_2")}</span>
        </h2>
        <p className="mx-auto mt-[18px] max-w-[600px] font-body text-lg leading-relaxed md:text-[19px]">{t("landing.manifesto.text")}</p>
        <p className="mt-4 font-body text-[17px] font-semibold">{t("landing.manifesto.signature")}</p>
        <Link
          to="/a-propos"
          onClick={() => { void trackEvent("home_manifesto_clicked", { metadata: { location: "home" } }); }}
          className="mt-3 inline-flex min-h-11 items-center font-body text-[17px] font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground"
        >
          {t("landing.manifesto.link")}
        </Link>
      </div>
      <img src={village1600} srcSet={`${village800} 800w, ${village1600} 1600w`} sizes="(max-width: 900px) 100vw, 900px" alt="" width={1600} height={374} loading="lazy" decoding="async" className="mx-auto mt-[22px] block h-auto w-full max-w-[900px]" />
    </section>
  );
}
