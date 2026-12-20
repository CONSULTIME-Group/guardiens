import { Link, useLocation } from "@/lib/router-compat";
import { slugify } from "@/lib/normalize";
import { getOptimizedImageUrl } from "@/lib/imageOptim";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, BadgeCheck, Mountain, MessageCircle } from "lucide-react";
interface CityHeroProps {
  city: string;
  h1Title: string;
  subtitle: string;
  heroImage?: string;
  heroAlt: string;
  department?: string;
  departmentSlug?: string;
  /** Libellés de réassurance propres à une ville refondue (sans icône). */
  trustLabels?: string[];
}

const SB_INLINE = "https://erhccyqevdyevpyctsjj.supabase.co/storage/v1/object/public/property-photos/articles-inline";

/**
 * Photo de Lyon (20/12/2026) : vraie photo, comme sur les autres pages ville. Panorama pris
 * depuis le toit de la basilique de Fourvière (Vieux-Lyon, cathédrale Saint-Jean, Saône),
 * par Otourly, Wikimedia Commons, licence CC BY-SA 3.0. Vignette de 960 px (lot perf 14).
 * Elle remplace une image générée où la basilique était fausse.
 */
export const LYON_HERO_IMAGE =
  "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/01._Panorama_de_Lyon_pris_depuis_le_toit_de_la_Basilique_de_Fourvi%C3%A8re.jpg/960px-01._Panorama_de_Lyon_pris_depuis_le_toit_de_la_Basilique_de_Fourvi%C3%A8re.jpg";

export const CITY_HERO_IMAGES: Record<string, string> = {
  annecy: `${SB_INLINE}/hero-annecy.webp`,
  lyon: LYON_HERO_IMAGE,
};

const trustSignals = [
  { icon: BadgeCheck, label: "Identité vérifiable" },
  { icon: MessageCircle, label: "Avis croisés" },
  { icon: ShieldCheck, label: "Guardiens est gratuit" },
  { icon: Mountain, label: "Esprit de proximité" },
];

export default function CityHero({
  city,
  h1Title,
  subtitle,
  heroImage,
  heroAlt,
  department,
  departmentSlug,
  trustLabels,
}: CityHeroProps) {
  const location = useLocation();
  const currentPath = location.pathname.replace(/\/+$/, "") || "/";
  const breadcrumbItems = [
    { name: "Guardiens", item: "https://guardiens.fr/" },
    ...(department && departmentSlug ? [{ name: department, item: `https://guardiens.fr/departement/${departmentSlug}` }] : []),
    { name: city, item: `https://guardiens.fr${currentPath}` },
  ];
  const cityKey = slugify(city);
  const bgImage = heroImage || CITY_HERO_IMAGES[cityKey];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbItems.map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })),
      }) }} />
      {/* Hero */}
      <section className="relative w-full min-h-[420px] md:min-h-[500px] flex items-end overflow-hidden">
        {bgImage ? (
          <img
            src={getOptimizedImageUrl(bgImage, 1200, 75)}
            alt={heroAlt}
            className="absolute inset-0 w-full h-full object-cover"
            width={1920}
            height={800}
            loading="eager"
            decoding="async"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(210,50%,15%)] to-[hsl(153,42%,20%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 pb-10 pt-24 md:pb-14">
          {/* Breadcrumb */}
          {/* Le fil visible et son balisage sont produits ici avec les memes elements. */}
          <nav className="hidden md:block text-sm text-white/70 mb-4" aria-label="Fil d'Ariane">
            <ol className="flex items-center gap-1.5 flex-wrap">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Guardiens
                </Link>
              </li>
              <li className="text-white/40">/</li>
              {department && departmentSlug && (
                <>
                  <li>
                    <Link to={`/departement/${departmentSlug}`} className="hover:text-white transition-colors">
                      {department}
                    </Link>
                  </li>
                  <li className="text-white/40">/</li>
                </>
              )}
              <li>
                <span className="text-white font-medium">{city}</span>
              </li>
            </ol>
          </nav>

          <h1 className="font-heading text-3xl md:text-5xl font-bold text-white mb-3 leading-tight max-w-3xl drop-shadow-lg">
            {h1Title}
          </h1>
          <p className="text-lg md:text-xl text-white/85 max-w-2xl mb-6">
            {subtitle}
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/inscription">
              <Button size="lg" className="gap-2 bg-white text-foreground hover:bg-white/90 font-semibold shadow-lg">
                Trouver mon gardien
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/inscription">
              <Button size="lg" variant="outline" className="gap-2 border-white text-white bg-white/15 backdrop-blur-sm hover:bg-white/25">
                Devenir gardien à {city}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust signals bar */}
      <section className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-4 py-3 md:py-4">
          <div className="flex flex-wrap justify-center gap-3 md:gap-10">
            {trustLabels
              ? trustLabels.map((label) => (
                  <span key={label} className="text-sm font-medium text-muted-foreground">{label}</span>
                ))
              : trustSignals.map((s) => (
                  <div key={s.label} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <s.icon className="h-4.5 w-4.5 text-primary" />
                    <span className="font-medium">{s.label}</span>
                  </div>
                ))}
          </div>
        </div>
      </section>
    </>
  );
}
