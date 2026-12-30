/**
 * Page guide de la garde de maison, `/house-sitting` (lot GUI1, 26/12/2026) :
 * trouver un home sitter, voir les gardiens de sa ville, comprendre le prix et
 * les étapes. Elle garde les liens vers toutes les pages villes.
 *
 * Tous les chiffres sont lus en base au chargement : gardiens par ville
 * (`seo_city_pages`), total des gardiens (`search_sitter_country_counts`),
 * gardes ouvertes (`public_open_sits`). Une lecture en échec retire le chiffre.
 */
import { FormEvent, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import PageMeta from "@/components/PageMeta";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ALL_RESSOURCES } from "@/data/ressources";
import { rankShowcaseGuards, sitToHomeListing } from "@/components/landing/LiveListingsStrip";
import { useRecentPublishedSits } from "@/hooks/useRecentPublishedSits";
import { applyOpenPublicSitFilter, PUBLIC_OPEN_SITS, publicSitPeriod } from "@/lib/publicOpenSits";
import { fetchSitterCountryCounts } from "@/lib/sitterSearch";
import { ownerPublishHref, profileSignupHref } from "@/lib/almaVisitorSearch";
import { storageImageSrcSet, storageImageUrl } from "@/lib/storageImage";
import { trackEvent } from "@/lib/analytics";
import {
  HUB_DESCRIPTION, HUB_FAQ, HUB_H1, HUB_TITLE, hubCities, hubDepartments, hubJsonLd, hubSearchHref, hubTopCities,
  nearbyLabel, openSitsLabel, sittersLabel, type HubCityRow,
} from "@/lib/houseSittingHub";
import rencontre440 from "@/assets/aquarelles/accueil-rencontre-440.webp";
import rencontre880 from "@/assets/aquarelles/accueil-rencontre-880.webp";

const STEPS = [
  { title: "Vous publiez", text: "Vos dates, votre maison, vos animaux et des photos." },
  { title: "Vous choisissez", text: "Les gardiens se proposent. Vous lisez leur profil et leurs avis, vous échangez, vous décidez." },
  { title: "Vous préparez", text: "Les consignes, les contacts utiles, le guide de la maison et les clés." },
  { title: "Vous partez", text: "Le gardien veille sur la maison et vous donne des nouvelles. Au retour, chacun laisse un avis." },
];

const COSTS = [
  { what: "Nourriture et soins des animaux", who: "Propriétaire" },
  { what: "Achats demandés au gardien", who: "Propriétaire" },
  { what: "Trajet jusqu'à la maison", who: "Gardien" },
  { what: "Ses propres repas", who: "Gardien" },
];

const DOCUMENT_FILES = ["checklist-depart-guardiens.pdf", "livret-maison-guardiens.docx", "fiche-animal-guardiens.docx", "accord-de-garde-guardiens.docx"];
const DOCUMENTS = DOCUMENT_FILES.flatMap((file) => ALL_RESSOURCES.filter((r) => r.file === file));

const FIVE_MINUTES = 5 * 60 * 1000;
const H2 = "font-heading text-[28px] font-bold leading-[1.14] text-foreground text-balance md:text-[38px]";
const LINK = "font-semibold text-primary underline underline-offset-4";
const WRAP = "mx-auto max-w-[1104px] px-5 md:px-6";

const HouseSittingHub = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ville, setVille] = useState("");
  const [allCitiesOpen, setAllCitiesOpen] = useState(false);

  const { data: rows = [] } = useQuery({
    queryKey: ["house-sitting-hub-cities"],
    staleTime: FIVE_MINUTES,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("seo_city_pages")
        .select("city, slug, department, sitter_count, nearby_sitter_count")
        .eq("published", true)
        // Pages de test : accessibles par leur adresse, jamais listées.
        .not("slug", "like", "test-%")
        .order("city");
      if (error) throw error;
      return (data ?? []) as HubCityRow[];
    },
  });

  const { data: totalSitters = null } = useQuery({
    queryKey: ["house-sitting-hub-sitters"],
    staleTime: FIVE_MINUTES,
    queryFn: async () => (await fetchSitterCountryCounts()).reduce((sum, row) => sum + row.count, 0) || null,
  });

  const { data: openSits = null } = useQuery({
    queryKey: ["house-sitting-hub-open-sits"],
    staleTime: FIVE_MINUTES,
    queryFn: async () => {
      const { count, error } = await applyOpenPublicSitFilter(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        supabase.from(PUBLIC_OPEN_SITS as any).select("id", { count: "exact", head: true }) as any,
      );
      if (error) throw error;
      return (count as number | null) ?? null;
    },
  });

  const { data: sits = [], isLoading: sitsLoading } = useRecentPublishedSits();

  const cities = useMemo(() => hubCities(rows), [rows]);
  const topCities = useMemo(() => hubTopCities(cities), [cities]);
  const departments = useMemo(() => hubDepartments(cities), [cities]);
  const houses = useMemo(() => rankShowcaseGuards(sits.map(sitToHomeListing).filter((l) => l.photo)).slice(0, 3), [sits]);
  const jsonLd = useMemo(() => hubJsonLd(cities), [cities]);

  const search = (event: FormEvent) => {
    event.preventDefault();
    if (ville.trim().length < 2) return;
    navigate(hubSearchHref(ville, cities));
  };

  return (
    <>
      <PageMeta title={HUB_TITLE} description={HUB_DESCRIPTION} path="/house-sitting" jsonLd={jsonLd} />
      <div className="min-h-screen bg-background text-[17px] leading-relaxed text-foreground">
        <PageBreadcrumb items={[{ label: "Garde de maison" }]} />

        <section className={`${WRAP} grid items-center gap-7 pt-6 md:grid-cols-[minmax(0,1fr)_340px] md:gap-16 md:pt-8`} data-testid="hub-hero">
          <div>
            <h1 className="font-heading text-[35px] font-bold leading-[1.14] text-foreground text-balance md:text-[52px]">{HUB_H1.replace("home sitter", "home\u00a0sitter")}</h1>
            <p className="mt-5 max-w-[620px] text-lg leading-relaxed md:text-xl">
              Un home sitter habite chez vous pendant votre absence. Il veille sur la maison et s'occupe de vos animaux, qui
              gardent leurs habitudes. En échange, il est hébergé. Sur Guardiens, c'est gratuit.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
              <Button asChild size="lg">
                <Link
                  to={ownerPublishHref(!user, "ville")}
                  onClick={() => void trackEvent("owner_publish_bar_clicked", { source: "house_sitting_hub", metadata: { place: "hero" } })}
                >
                  Publier mon annonce de garde
                </Link>
              </Button>
              <Link to="/annonces" className={`inline-flex min-h-11 items-center ${LINK}`}>{openSitsLabel(openSits)}</Link>
            </div>
          </div>
          <img
            src={rencontre440}
            srcSet={`${rencontre440} 440w, ${rencontre880} 880w`}
            sizes="(min-width: 768px) 340px, 210px"
            alt="Un propriétaire tend ses clés à une gardienne, un chien assis entre eux."
            width={880}
            height={1167}
            decoding="async"
            className="mx-auto h-auto w-[210px] md:w-full"
          />
        </section>

        <section className={`${WRAP} pt-14 md:pt-[72px]`} data-testid="hub-cities">
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
            <div>
              <h2 className={H2}>Les gardiens à proximité de chez vous</h2>
              {totalSitters !== null && (
                <p className="mt-2 text-muted-foreground" data-testid="hub-total">
                  {totalSitters.toLocaleString("fr-FR")} gardiens inscrits, en France, en outre-mer et à l'étranger.
                </p>
              )}
            </div>
            <form onSubmit={search} className="flex w-full items-end gap-2.5 md:w-[340px]">
              <label className="min-w-0 flex-1 text-[15px] font-semibold">
                Votre ville
                <Input
                  value={ville}
                  onChange={(event) => setVille(event.target.value)}
                  placeholder="Lyon, Nantes, Nice…"
                  maxLength={100}
                  className="mt-1.5 h-12 border-muted-foreground bg-card text-base font-normal"
                />
              </label>
              <button type="submit" className="h-12 rounded-lg bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                Voir
              </button>
            </form>
          </div>
          {topCities.length > 0 && (
            <>
              <ul className="mt-7 grid grid-cols-2 gap-x-5 md:grid-cols-4 md:gap-x-8">
                {topCities.map((c) => (
                  <li key={c.slug} className="border-t border-border">
                    <Link to={`/house-sitting/${c.slug}`} className="group block pb-4 pt-3.5">
                      <span className="block font-heading text-[21px] font-bold leading-snug text-primary group-hover:underline">{c.city}</span>
                      <span className="block text-base">{sittersLabel(c.sitters ?? 0)}</span>
                      {nearbyLabel(c.nearby) && <span className="block text-[15px] text-muted-foreground">{nearbyLabel(c.nearby)}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
              <a href="#toutes-les-villes" onClick={() => setAllCitiesOpen(true)} className={`mt-2 inline-flex min-h-11 items-center ${LINK}`}>Toutes les villes</a>
            </>
          )}
        </section>

        {(sitsLoading || houses.length > 0) && (
          <section className={`${WRAP} pt-14 md:pt-[72px]`} aria-busy={sitsLoading} data-testid="hub-houses">
            <h2 className={H2}>Des maisons à garder en ce moment</h2>
            <div className="mt-6 grid gap-7 md:grid-cols-3">
              {sitsLoading
                ? [0, 1, 2].map((i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-[14px] bg-muted" aria-hidden="true" />)
                : houses.map((l) => (
                    <Link key={l.id} to={l.href} className="group block">
                      <img
                        src={storageImageUrl(l.photo, { width: 480, height: 360 }) || l.photo!}
                        srcSet={storageImageSrcSet(l.photo, [400, 640], 75, 4 / 3)}
                        sizes="(min-width: 768px) 33vw, 100vw"
                        alt={l.title}
                        width={480}
                        height={360}
                        loading="lazy"
                        className="aspect-[4/3] w-full rounded-[14px] object-cover"
                      />
                      <span className="mt-3.5 block font-heading text-[22px] font-bold leading-snug group-hover:underline">{l.place || l.city || "Garde de maison"}</span>
                      <span className="block text-muted-foreground">{publicSitPeriod(l.date, l.endDate)}</span>
                    </Link>
                  ))}
            </div>
            <Link to="/annonces" className={`mt-5 inline-flex min-h-11 items-center ${LINK}`}>{openSitsLabel(openSits)}</Link>
          </section>
        )}

        <section className={`${WRAP} pt-14 md:pt-[72px]`} data-testid="hub-steps">
          <h2 className={H2}>Comment se passe une garde de maison</h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-4 md:gap-8">
            {STEPS.map((s) => (
              <li key={s.title}>
                <h3 className="font-heading text-[22px] font-bold leading-snug text-primary">{s.title}</h3>
                <p className="mt-2">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={`${WRAP} grid items-start gap-14 pt-14 md:grid-cols-2 md:gap-16 md:pt-[72px]`}>
          <div data-testid="hub-price">
            <h2 className={H2}>Combien coûte un home sitter</h2>
            <p className="mt-4">Le gardien est hébergé, sans rémunération, et Guardiens est gratuit. Il reste les dépenses de la vie courante.</p>
            <table className="mt-5 w-full border-collapse text-left">
              <caption className="sr-only">Qui prend en charge chaque dépense</caption>
              <thead>
                <tr className="text-muted-foreground">
                  <th scope="col" className="py-2.5 pr-3 font-semibold">Dépense</th>
                  <th scope="col" className="py-2.5 font-semibold">Qui paie</th>
                </tr>
              </thead>
              <tbody>
                {COSTS.map((c) => (
                  <tr key={c.what} className="border-y border-border">
                    <th scope="row" className="py-3 pr-3 font-normal">{c.what}</th>
                    <td className="py-3 font-semibold">{c.who}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3.5 text-base text-muted-foreground">
              C'est l'usage, vous pouvez vous entendre autrement.{" "}
              <Link to="/actualites/c-est-quoi-le-house-sitting" className="text-primary underline underline-offset-4">Définition et prix du house sitting</Link>
            </p>
          </div>
          <div data-testid="hub-choose">
            <h2 className={H2}>Bien choisir son gardien</h2>
            <p className="mt-4">
              Vous décrivez la personne que vous aimeriez avoir chez vous. Le score d'affinité montre ce qui vous rapproche :
              animaux, rythme de vie, présence, distance.
            </p>
            <p className="mt-3.5">
              Lisez ensuite le profil, les avis laissés après chaque garde et l'écusson «&nbsp;Identité vérifiée&nbsp;». Posez vos
              questions par message ou en appel vidéo.
            </p>
            <h3 className="mt-7 font-heading text-[23px] font-bold">Vos documents, prêts à remplir</h3>
            <ul className="mt-2.5 border-b border-border">
              {DOCUMENTS.map((d) => (
                <li key={d.file} className="flex flex-wrap items-center gap-x-2 border-t border-border py-1.5">
                  <a href={`/telechargements/${d.file}`} download className={`inline-flex min-h-11 items-center ${LINK}`}>{d.title}</a>
                  <span className="text-[15px] text-muted-foreground">{d.format}, {d.pages}&nbsp;{d.pages > 1 ? "pages" : "page"}</span>
                </li>
              ))}
            </ul>
            <Link to="/ressources" className={`mt-2 inline-flex min-h-11 items-center ${LINK}`}>Tous les documents</Link>
          </div>
        </section>

        <section className="mt-14 bg-primary text-primary-foreground md:mt-[72px]" data-testid="hub-sitter">
          <div className={`${WRAP} flex flex-wrap items-center justify-between gap-x-12 gap-y-5 py-12`}>
            <div className="max-w-[640px]">
              <h2 className="font-heading text-[28px] font-bold leading-tight md:text-[34px]">Vous aimeriez garder des maisons&nbsp;?</h2>
              <p className="mt-2.5 text-lg">Une région à découvrir, une maison à vivre, des animaux pour compagnie.</p>
              <Link to="/actualites/comment-devenir-home-sitter-france-guide-debutant" className="mt-1 inline-flex min-h-11 items-center underline underline-offset-4">Lire le guide du home sitter</Link>
            </div>
            <Link to={user ? "/annonces" : profileSignupHref("sitter", "/annonces")} className="inline-flex min-h-[52px] items-center rounded-pill bg-background px-7 font-semibold text-primary hover:bg-background/90">
              {user ? "Voir les annonces" : "Devenir gardien"}
            </Link>
          </div>
        </section>

        <section className={`${WRAP} pt-14 md:pt-[72px]`} data-testid="hub-faq">
          <h2 className={H2}>Questions fréquentes</h2>
          <div className="mt-4 max-w-[820px] border-b border-border">
            {HUB_FAQ.map((f, i) => (
              <details key={f.q} open={i === 0} className="border-t border-border">
                <summary className="cursor-pointer py-4 text-lg font-semibold">{f.q.replace(/ ([?:])/g, "\u00a0$1")}</summary>
                <p className="pb-5">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="toutes-les-villes" className={`${WRAP} scroll-mt-24 pb-[72px] pt-14 md:pt-[72px]`} data-testid="hub-all-cities">
          <h2 className={H2}>Home sitter dans votre ville</h2>
          {/* Repliée au téléphone par le style seulement : les liens restent dans le HTML. */}
          <button
            type="button"
            aria-expanded={allCitiesOpen}
            aria-controls="hub-villes"
            onClick={() => setAllCitiesOpen((v) => !v)}
            className={`mt-3 inline-flex min-h-11 items-center md:hidden ${LINK}`}
          >
            {allCitiesOpen ? "Replier la liste" : "Toutes les villes, par département"}
          </button>
          <div id="hub-villes" className={`mt-5 md:block md:columns-3 md:gap-10 ${allCitiesOpen ? "block" : "hidden"}`}>
            {departments.map(([dept, list]) => (
              <div key={dept} className="mb-3 break-inside-avoid">
                <h3 className="font-body text-[15px] font-semibold leading-relaxed">{dept}</h3>
                <ul className="flex flex-wrap gap-x-3 text-[15px]">
                  {list.map((c) => (
                    <li key={c.slug}>
                      <Link to={`/house-sitting/${c.slug}`} className="inline-flex min-h-11 items-center text-primary hover:underline md:min-h-0">{c.city}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6">
            <Link to="/departement" className={`inline-flex min-h-11 items-center ${LINK}`}>Garde par département</Link>
            <Link to="/gardiennage-maison-quebec" className={`inline-flex min-h-11 items-center ${LINK}`}>Gardiennage de maison au Québec</Link>
          </div>
        </section>
      </div>
    </>
  );
};

export default HouseSittingHub;
