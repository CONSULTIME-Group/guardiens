import type { ReactNode, SyntheticEvent } from "react";
import { Link } from "@/lib/router-compat";
import { ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import CityGroups from "@/components/city/CityGroups";
import CityOtherWays from "@/components/city/CityOtherWays";
import CitySittersGrid from "@/components/city/CitySittersGrid";
import { useCitySitters } from "@/hooks/useCitySitters";
import NearbyCityLinks from "@/components/seo/NearbyCityLinks";
import { useAuth } from "@/contexts/AuthContext";
import { ownerPublishHref } from "@/lib/almaVisitorSearch";
import { trackEvent } from "@/lib/analytics";
import { departmentIn } from "@/lib/departmentGrammar";
import CityPhotoCredit from "@/components/city/CityPhotoCredit";
import { LEGAL_HOME_OWNER_ARTICLE_SLUG } from "@/components/articles/ArticleRenderer";
import { cityAt, cityOf } from "@/lib/cityGrammar";
import { breedChipLabel, breedsForDepartment, type CityArticle } from "@/data/cityLinks";
import { breedFicheHref } from "@/data/breedLinks";
import { cityTermAbout, HOUSE_POINTS, pilotProofLine, type PilotGuide } from "@/data/cityPilotV2";
import type { CityLocalFacts } from "@/data/cityLocalFacts";
import type { CitySittersAsk } from "@/lib/citySitters";
import { avatarImageUrl } from "@/lib/storageImage";
import cles360 from "@/assets/aquarelles/histoire-cles-360.webp";
import cles720 from "@/assets/aquarelles/histoire-cles-720.webp";
import arrivee450 from "@/assets/aquarelles/final-arrivee-450.webp";
import arrivee900 from "@/assets/aquarelles/final-arrivee-900.webp";

/**
 * Gabarit des pages ville. Lot VIL1 (16/11/2026), refondu par le lot VIL8 (31/12/2026, maquette
 * https://claude.ai/artifact/UMxGoKTTB3aqmAUC4nGyHd, « ok go » de Jérémie à 12 h 48). Ordre :
 * ouverture (H1, qui vient et pour quoi, visages, Faire garder ma maison), gardiens, déroulé,
 * points à convenir, repères locaux, coin et balades, autres envies (lot VIL4), groupes de sortie, liens, FAQ, appel final.
 */

export interface CityPilotV2Page {
  slug: string;
  city: string;
  department: string | null;
  h1_title: string;
  cover_image_url?: string | null;
  hero_image_alt?: string | null;
  sitter_count?: number | null;
  nearby_sitter_count?: number | null;
  aggregate_cities?: string[] | null;
  latitude?: number | null;
  longitude?: number | null;
}

interface Props {
  page: CityPilotV2Page;
  /** Texte de l'ouverture (pilotIntro). */
  intro: string;
  guide: PilotGuide | null;
  /** Faits sourcés des 26 villes à guide, texte propre à la ville, point local à convenir (lot VIL8). */
  localFacts?: CityLocalFacts | null;
  localLead?: string | null;
  localPoints?: { title: string; text: string }[];
  faq: { q: string; a: string }[];
  /**
   * Corps éditorial (base ou contenu statique), rendu après le guide
   * sourcé ou à sa place.
   */
  editorial: ReactNode | null;
  /** Image de tête : vignette Wikimedia en base, ou image importée. */
  cover?: { src: string; alt: string; original?: string | null } | null;
  departmentCode: string | null;
  departmentPage: { slug: string; department: string } | null;
  cityGuide: { slug: string; city: string } | null;
  /** Lot MAI1 : articles du journal sur la ville, trois au plus. */
  articles?: CityArticle[];
  /** Lot CLE6d : blocs du coin (CoinCarnet) et des balades, après les liens. */
  localBlocks?: ReactNode;
}

const STEPS = [
  { title: "Vous publiez", text: "vos dates, votre logement et vos animaux. L'annonce part par email aux gardiens de votre secteur." },
  { title: "Ils vous écrivent.", text: "Vous lisez leurs profils et leurs avis, vous échangez, et vous vous voyez avant si vous le souhaitez." },
  { title: "Vous partez.", text: "Le gardien loge chez vous et suit le guide de la maison que vous lui avez laissé." },
];
/** « 30 décembre 2026 », sans passer par le fuseau du lecteur. */
const longDate = (day: string) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`));
/** Le deux-points et le point d'interrogation restent avec leur mot. */
const tie = (text: string) => text.replace(/ ([:?;!])/g, "\u00a0$1");
const LINK = "inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4";
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

type Cover = NonNullable<Props["cover"]>;
/** Vignette refusée : l'original prend le relais une fois, puis la photo s'efface. */
const coverFallback = (cover: Cover) => (e: SyntheticEvent<HTMLImageElement>) => {
  const img = e.currentTarget;
  if (img.dataset.fallback !== "1" && cover.original && img.src !== cover.original) {
    img.dataset.fallback = "1";
    img.src = cover.original;
    return;
  }
  img.style.display = "none";
};

/** Trois visages de la grille, même lecture. Rien tant qu'aucune photo n'est connue. */
function Faces({ ask }: { ask: CitySittersAsk }) {
  const { data = [] } = useCitySitters(ask);
  const faces = data.filter((s) => s.avatar_url).slice(0, 3);
  if (faces.length === 0) return null;
  return (
    <span className="flex flex-none" aria-hidden="true" data-testid="city-v2-faces">
      {faces.map((s, i) => (
        <img key={s.id} src={avatarImageUrl(s.avatar_url, 96)} alt="" width={46} height={46} decoding="async" className={`h-[46px] w-[46px] flex-none rounded-full border-[3px] border-background bg-muted object-cover ${i ? "-ml-3.5" : ""}`} />
      ))}
    </span>
  );
}

const CityPilotV2Body = ({ page, intro, guide, localFacts = null, localLead = null, localPoints = [], faq, editorial, cover, departmentCode, departmentPage, cityGuide, articles = [], localBlocks }: Props) => {
  const { user } = useAuth();
  const publishHref = ownerPublishHref(!user, "ville");
  const proof = pilotProofLine(page.city, page.sitter_count ?? 0, page.nearby_sitter_count ?? 0);

  const breeds = breedsForDepartment(departmentCode);
  const ask: CitySittersAsk = {
    city: page.city, aggregateCities: page.aggregate_cities ?? null, departmentCode,
    cityLat: page.latitude ?? null, cityLng: page.longitude ?? null,
  };
  const points = [...HOUSE_POINTS, ...localPoints];
  const hasLocal = !!(localFacts || localLead || editorial);

  const onPublish = (place: "hero" | "final") => {
    try {
      void trackEvent("owner_publish_bar_clicked", {
        source: "city_page_v2",
        metadata: { city: page.slug, place },
      });
    } catch {
      /* mesure facultative */
    }
  };

  return (
    <div className="min-h-screen bg-background" data-city-template="v2">
      <PageBreadcrumb items={[{ label: "Nos villes", href: "/house-sitting" }, { label: page.city }]} />

      {/* Ouverture */}
      <section className={`max-w-5xl mx-auto px-4 pt-4 pb-9 md:pb-14 ${cover ? "md:grid md:grid-cols-[1.15fr_1fr] md:items-center md:gap-[52px]" : ""}`} data-testid="city-v2-hero">
        <div className={cover ? "" : "max-w-3xl"}>
          <h1 className="font-heading text-[33px] leading-[1.15] md:text-[44px] font-bold text-foreground mb-4">{tie(page.h1_title)}</h1>
          <p className="text-lg text-foreground/80 leading-relaxed mb-[18px]" data-testid="city-v2-intro">{intro}</p>
          {proof && (
            <div className="mb-[18px] flex min-h-[46px] items-center gap-3 text-[17px] font-medium leading-snug text-foreground">
              <Faces ask={ask} />
              <p data-testid="city-v2-proof">{proof}</p>
            </div>
          )}
          <Link to={publishHref} onClick={() => onPublish("hero")} data-testid="city-v2-publish">
            <Button size="lg" className="w-full sm:w-auto min-h-11">Faire garder ma maison</Button>
          </Link>
          <p className="mt-2 text-center text-base text-muted-foreground sm:text-left">Guardiens est gratuit.</p>
        </div>
        {/* Au téléphone, la photo attend les repères locaux : le navigateur ne la charge pas ici. */}
        {cover && (
          <div className="hidden md:block">
            <picture>
              <source media="(max-width: 767px)" srcSet={BLANK} />
              <img src={cover.src} alt={cover.alt} loading="eager" fetchPriority="high" decoding="async" onError={coverFallback(cover)} className="block h-[430px] w-full rounded-[18px] object-cover" />
            </picture>
            <CityPhotoCredit url={cover.original || cover.src} />
          </div>
        )}
      </section>

      <CitySittersGrid variant="v2" citySlug={page.slug} {...ask} />

      {/* Déroulé */}
      <section className="max-w-5xl mx-auto grid gap-5 border-t border-border px-4 py-11 md:grid-cols-[1fr_1.5fr] md:items-center md:gap-14 md:py-14" data-testid="city-v2-steps">
        <img src={cles720} srcSet={`${cles360} 360w, ${cles720} 720w`} sizes="300px" alt="" width={720} height={537} loading="lazy" decoding="async" className="mx-auto h-auto w-[min(300px,80%)]" />
        <div>
          <h2 className="font-heading text-[26px] md:text-[32px] font-bold leading-tight text-foreground mb-2">Comment se passe une garde {cityAt(page.city)}</h2>
          {STEPS.map((s) => (
            <p key={s.title} className="border-b border-border py-3 text-[17px] leading-relaxed text-foreground last:border-0"><strong className="font-semibold">{s.title}</strong> {s.text}</p>
          ))}
        </div>
      </section>

      {/* Points à convenir */}
      <section className="max-w-5xl mx-auto border-t border-border px-4 py-11 md:py-14" data-testid="city-v2-points">
        <h2 className="font-heading text-[26px] md:text-[32px] font-bold leading-tight text-foreground">{tie(`Garde de chien et de chat ${cityAt(page.city)} : à convenir avant de partir`)}</h2>
        <dl className="mb-3.5 mt-5 grid gap-x-12 gap-y-[18px] text-[17px] leading-relaxed md:grid-cols-3">
          {points.map((p) => (
            <div key={p.title}>
              <dt className="font-semibold text-foreground">{p.title}</dt>
              <dd className="text-foreground/80">{p.text}</dd>
            </div>
          ))}
        </dl>
        <p className="flex flex-col gap-x-7 md:flex-row md:flex-wrap">
          <Link to="/actualites/preparer-maison-avant-garde" className={LINK}>Préparer sa maison avant une garde</Link>
          <Link to="/actualites/prix-garde-animaux-maison" className={LINK}>Combien coûte une garde d'animaux</Link>
          <Link to="/actualites/c-est-quoi-le-house-sitting" className={LINK}>Le house-sitting en détail</Link>
        </p>
      </section>

      {/* Repères locaux : faits sourcés, texte propre à la ville, sections locales de la base */}
      {(hasLocal || cover) && (
        <section className={`max-w-5xl mx-auto border-t border-border px-4 py-11 md:py-14 ${hasLocal ? "" : "md:hidden"}`} data-testid="city-v2-local-facts">
          <div className="max-w-3xl">
            <h2 className="font-heading text-[26px] md:text-[32px] font-bold leading-tight text-foreground">{page.city}, pour votre gardien</h2>
            {cover && (
              <div className="mt-4 md:hidden">
                <img src={cover.src} alt={cover.alt} loading="lazy" decoding="async" onError={coverFallback(cover)} className="block h-[200px] w-full rounded-[18px] object-cover" />
                <CityPhotoCredit url={cover.original || cover.src} />
              </div>
            )}
            {localLead && <p className="mt-4 text-[17px] leading-relaxed text-foreground/80">{localLead}</p>}
            {localFacts && (
              <>
                <ul className="mt-3.5" data-testid="city-v2-facts">
                  {localFacts.facts.map((f) => (
                    <li key={f.title} className="border-b border-border py-3 text-[17px] leading-relaxed text-foreground"><strong className="font-semibold">{f.title}.</strong> {f.text}</li>
                  ))}
                </ul>
                <p className="mt-3 text-base text-muted-foreground">
                  Règles lues sur les sites officiels le {longDate(localFacts.readAt)}{localFacts.vets ? ", vétérinaires comptés par l'Insee" : ""}.
                  {cityGuide && " Chaque source est dans le guide."}
                </p>
              </>
            )}
            {cityGuide && <Link to={`/guides/${cityGuide.slug}`} className={LINK}>Le guide {cityOf(cityGuide.city)} avec un chien</Link>}
            {editorial && <div data-testid="city-v2-editorial">{editorial}</div>}
          </div>
        </section>
      )}

      {/* Guide local sourcé */}
      {guide && (
        <section className="max-w-3xl mx-auto px-4 py-10 border-t border-border" data-testid="city-v2-guide">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-3">{guide.title}</h2>
          <p className="text-foreground/80 leading-relaxed mb-6">{guide.intro}</p>
          <h3 className="font-heading text-xl font-semibold text-foreground mb-3">Où se promener</h3>
          <ul className="space-y-4 mb-8">
            {guide.places.map((p) => (
              <li key={p.name}>
                <p className="font-semibold text-foreground">{p.name}</p>
                <p className="text-foreground/80 leading-relaxed">{p.text}</p>
              </li>
            ))}
          </ul>
          <h3 className="font-heading text-xl font-semibold text-foreground mb-3">Les règles à connaître</h3>
          <ul className="list-disc pl-5 space-y-2 mb-8 text-foreground/80">
            {guide.rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          {guide.tips.length > 0 && (
            <>
              <h3 className="font-heading text-xl font-semibold text-foreground mb-3">Bon à savoir</h3>
              <ul className="list-disc pl-5 space-y-2 mb-8 text-foreground/80">
                {guide.tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </>
          )}
          <div className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground" data-testid="city-v2-sources">
            <p className="font-medium text-foreground mb-2">Sources vérifiées le {guide.verifiedOn}</p>
            <ul className="space-y-1">
              {guide.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {localBlocks && <div className="max-w-5xl mx-auto px-4 py-6" data-testid="city-v2-local">{localBlocks}</div>}

      <section className="max-w-5xl mx-auto border-t border-border px-4 py-11 md:py-14">
        <CityOtherWays slug={page.slug} city={page.city} lat={page.latitude ?? null} lng={page.longitude ?? null} isMember={!!user} />
      </section>

      <section className="max-w-5xl mx-auto border-t border-border px-4 py-11 md:py-14">
        <CityGroups slug={page.slug} city={page.city} lat={page.latitude ?? null} lng={page.longitude ?? null} isMember={!!user} />
      </section>

      {/* Liens */}
      <section className="max-w-5xl mx-auto px-4 py-8 border-t border-border" data-testid="city-v2-links">
        <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Pour aller plus loin</h2>
        <p className="flex flex-col gap-x-7 md:flex-row md:flex-wrap">
          {departmentPage && departmentPage.department !== page.city && (
            <Link to={`/departement/${departmentPage.slug}`} className={LINK}>Faire garder sa maison {departmentIn(departmentPage.department)}</Link>
          )}
          <Link to={`/actualites/${LEGAL_HOME_OWNER_ARTICLE_SLUG}`} className={LINK}>Le cadre juridique du house-sitting</Link>
        </p>

        {/* Lot MAI1 : articles sur la ville, absents du gabarit v2 depuis VIL2 */}
        {articles.length > 0 && (
          <div className="mt-8" data-testid="city-v2-articles">
            <h3 className="font-heading text-xl font-semibold text-foreground mb-3">À lire sur {page.city}</h3>
            <ul className="space-y-1">
              {articles.map((a) => (
                <li key={a.slug}>
                  <Link to={`/actualites/${a.slug}`} className="inline-flex items-center min-h-11 text-primary font-medium hover:underline">
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Lot MAI1 : fiches des races vues dans les annonces du département */}
        {breeds.length > 0 && page.department && (
          <div className="mt-8" data-testid="city-v2-breeds">
            <h3 className="font-heading text-xl font-semibold text-foreground mb-2">
              Les animaux des annonces {departmentIn(page.department)}
            </h3>
            <p className="text-foreground/80 mb-3">
              Caractère, habitudes et soins : de quoi bien préparer la garde.
            </p>
            <div className="flex flex-wrap gap-2">
              {breeds.map((b) => (
                <Link
                  key={`${b.species}-${b.breed}`}
                  to={breedFicheHref(b)}
                  className="inline-flex items-center min-h-11 rounded-full border border-border bg-card px-4 text-sm text-foreground hover:border-primary/60 hover:text-primary transition-colors"
                >
                  {breedChipLabel(b)}
                </Link>
              ))}
              <Link to="/races" className="inline-flex items-center min-h-11 px-2 text-sm text-primary hover:underline">
                Toutes les fiches de race
              </Link>
            </div>
          </div>
        )}
      </section>

      <NearbyCityLinks department={page.department ?? ""} currentSlug={page.slug} />

      {/* FAQ unique */}
      <section className="max-w-5xl mx-auto px-4 py-10 border-t border-border" data-testid="city-v2-faq">
        <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
          Questions fréquentes sur {cityTermAbout(page.department)} {cityAt(page.city)}
        </h2>
        <Accordion type="single" collapsible className="w-full">
          {faq.map((f, i) => (
            <AccordionItem key={f.q} value={`v2-faq-${i}`}>
              <AccordionTrigger className="group text-left min-h-11 [&>svg]:hidden">
                <span className="flex w-full items-center justify-between gap-4">
                  <span>{tie(f.q)}</span>
                  <Plus className="h-5 w-5 shrink-0 text-primary transition-transform group-data-[state=open]:rotate-45" aria-hidden="true" data-testid="city-v2-faq-plus" />
                </span>
              </AccordionTrigger>
              <AccordionContent>{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Appel final */}
      <section className="max-w-5xl mx-auto border-t border-border px-4 py-14 text-center">
        <img src={arrivee450} srcSet={`${arrivee450} 450w, ${arrivee900} 900w`} sizes="210px" alt="" width={900} height={890} loading="lazy" decoding="async" className="mx-auto mb-3 h-auto w-[210px]" />
        <h2 className="font-heading text-[26px] md:text-[32px] font-bold text-foreground mb-3">{tie(`Vous partez bientôt ${cityOf(page.city)} ?`)}</h2>
        <p className="text-[17px] text-foreground/80 mb-6 max-w-xl mx-auto">
          Vos dates, vos animaux, votre maison : votre annonce part aux gardiens proches de chez vous.
        </p>
        <Link to={publishHref} onClick={() => onPublish("final")}>
          <Button size="lg" className="min-h-11 gap-2">
            Faire garder ma maison
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
        <p className="mt-2 text-base text-muted-foreground">Guardiens est gratuit.</p>
      </section>
    </div>
  );
};

export default CityPilotV2Body;
