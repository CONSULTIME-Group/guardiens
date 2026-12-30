import { useMemo } from "react";
import { Link, useSearchParams } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import PageMeta from "@/components/PageMeta";
import { SECTION_OG_IMAGES } from "@/data/siteConstants";
import { SITE_URL } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import LoadFailed from "@/components/shared/LoadFailed";
import { DEPT_NAMES } from "@/lib/departments";
import { departmentIn, departmentInCapitalized } from "@/lib/departmentGrammar";
import { ASSOCIATIONS_FAQ, faqPageJsonLd } from "@/lib/associationFaq";
import { AssociationFaq } from "@/components/associations/AssociationFaq";
import AssociationRows from "@/components/associations/AssociationRows";
import VolunteerInviteBlock from "@/components/associations/VolunteerInviteBlock";
import { isAssociationIndexable } from "@/lib/associationIndexability";
import { coversDepartment, isNationwide } from "@/lib/associationRhythm";
import { PUBLIC_ASSOCIATION_COLUMNS, type PublicAssociation } from "@/components/associations/types";
import ensemble440 from "@/assets/aquarelles/univers-ensemble-440.webp";
import ensemble880 from "@/assets/aquarelles/univers-ensemble-880.webp";

export const ASSOCIATIONS_TITLE = "Devenir bénévole près de chez vous";
const META_DESCRIPTION =
  "Donner de son temps près de chez soi : des associations qui accueillent des bénévoles, rangées selon le rythme qui vous va, de temps en temps ou chaque semaine.";

/** En dessous, la liste du département se complète des associations présentes partout en France. */
const FEW = 6;

const DEPARTMENTS = Object.entries(DEPT_NAMES).sort((a, b) => a[1].localeCompare(b[1], "fr"));

const plural = (n: number) => `${n} ${n > 1 ? "associations" : "association"}`;

export default function AssociationsListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const param = (searchParams.get("departement") ?? "").toUpperCase();
  const departement = Object.hasOwn(DEPT_NAMES, param) ? param : null;
  const departementName = departement ? DEPT_NAMES[departement] : null;

  const { data: associations = [], isLoading, isError, refetch } = useQuery<PublicAssociation[]>({
    queryKey: ["public-associations"],
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("public_animal_associations" as any)
        .select(PUBLIC_ASSOCIATION_COLUMNS)
        .order("name");
      if (error) throw error;
      return ((data as any) ?? []) as PublicAssociation[];
    },
  });

  const chooseDepartment = (code: string) => {
    const next = new URLSearchParams(searchParams);
    if (code) next.set("departement", code);
    else next.delete("departement");
    setSearchParams(next, { replace: true });
  };

  const here = useMemo(
    () => (departement ? associations.filter((a) => coversDepartment(a, departement)) : associations),
    [associations, departement],
  );
  const everywhere = useMemo(
    () =>
      departement && here.length < FEW
        ? associations.filter((a) => isNationwide(a) && !here.includes(a))
        : [],
    [associations, departement, here],
  );

  const indexable = associations.filter((a) => isAssociationIndexable(a));

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: ASSOCIATIONS_TITLE,
      description: META_DESCRIPTION,
      url: `${SITE_URL}/associations`,
      inLanguage: "fr",
      mainEntity: {
        "@type": "ItemList",
        name: "Associations présentées par Guardiens",
        numberOfItems: indexable.length,
        itemListOrder: "https://schema.org/ItemListOrderAscending",
        itemListElement: indexable.slice(0, 100).map((a, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}/associations/${a.slug}`,
          item: {
            "@type": "NGO",
            name: a.name,
            url: `${SITE_URL}/associations/${a.slug}`,
            address: {
              "@type": "PostalAddress",
              addressLocality: a.city,
              ...(a.postal_code ? { postalCode: a.postal_code } : {}),
              addressCountry: "FR",
            },
          },
        })),
      },
    },
    faqPageJsonLd(ASSOCIATIONS_FAQ),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Associations", item: `${SITE_URL}/associations` },
      ],
    },
  ];

  const heading = !departementName
    ? `${plural(associations.length)} à rejoindre ou à soutenir`
    : here.length > 0
      ? `${plural(here.length)} ${departmentIn(departementName)}`
      : `${departmentInCapitalized(departementName)}, commencez par celles-ci`;
  const intro =
    departementName && here.length === 0
      ? "Elles accueillent du monde dans toute la France. D'autres arriveront ici au fil des rencontres."
      : "Choisissez selon le temps que vous avez. Certaines vous attendent une seule fois.";

  return (
    <div className="bg-background">
      <PageMeta
        title={ASSOCIATIONS_TITLE}
        description={META_DESCRIPTION}
        path="/associations"
        canonical={`${SITE_URL}/associations`}
        image={SECTION_OG_IMAGES.associations.url}
        imageAlt={SECTION_OG_IMAGES.associations.alt}
        jsonLd={jsonLd}
        ready={!isLoading}
      />

      <div className="container mx-auto max-w-6xl min-w-0 px-4 pb-12 pt-5 md:pt-8">
        <header className="flex flex-wrap items-center justify-between gap-x-12 gap-y-5">
          <div className="min-w-0 flex-[1_1_320px] md:max-w-[600px]">
            <h1 className="text-balance font-heading text-[31px] font-bold leading-[1.12] md:text-5xl">
              Donner de son temps à une association près de chez vous
            </h1>
            <label htmlFor="associations-departement" className="mt-5 block text-[17px] font-semibold text-foreground">
              Où êtes-vous&nbsp;?
            </label>
            <select
              id="associations-departement"
              value={departement ?? ""}
              onChange={(e) => chooseDepartment(e.target.value)}
              className="mt-2 h-[52px] w-full max-w-[340px] rounded-[14px] border border-input bg-card px-3.5 text-[17px] font-medium text-foreground"
            >
              <option value="">Toute la France</option>
              {DEPARTMENTS.map(([code, name]) => (
                <option key={code} value={code}>
                  {name} ({code})
                </option>
              ))}
            </select>
          </div>
          <img
            src={ensemble440}
            srcSet={`${ensemble440} 440w, ${ensemble880} 880w`}
            sizes="(min-width: 768px) 420px, 180px"
            alt="Trois personnes plantent une haie, un chien assis à côté d'elles"
            width={440}
            height={311}
            decoding="async"
            className="h-auto w-[180px] md:w-[420px]"
          />
        </header>

        <section className="mt-9 md:mt-12" aria-labelledby="associations-liste">
          {isError ? (
            <LoadFailed what="La liste des associations n'a pas pu se charger." onRetry={() => void refetch()} />
          ) : isLoading ? (
            <div className="space-y-4" aria-busy="true">
              <h2 id="associations-liste" className="sr-only">Chargement des associations</h2>
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-28 rounded-2xl" />
              ))}
            </div>
          ) : (
            <>
              <div aria-live="polite">
                <h2 id="associations-liste" className="font-heading text-2xl font-semibold leading-tight md:text-[28px]">
                  {heading}
                </h2>
                <p className="mt-1.5 max-w-[60ch] text-[17px] text-foreground/80">{intro}</p>
              </div>
              {here.length > 0 && <AssociationRows key={departement ?? "france"} items={here} />}
              {everywhere.length > 0 && (
                <>
                  {here.length > 0 && (
                    <h2 className="mt-10 font-heading text-2xl font-semibold leading-tight md:text-[28px]">
                      Et partout en France
                    </h2>
                  )}
                  <AssociationRows key={`partout-${departement}`} items={everywhere} />
                </>
              )}
            </>
          )}
        </section>

        <VolunteerInviteBlock departementCode={departement} />

        <AssociationFaq items={ASSOCIATIONS_FAQ} title="Vos questions" />

        <section className="mt-12 grid gap-8 md:grid-cols-2 md:gap-14">
          <div>
            <h2 className="font-heading text-2xl font-semibold leading-tight">Aussi près de chez vous</h2>
            <ul className="mt-2 text-[17px]">
              {[
                { to: "/petites-missions", label: "Donner un coup de main à quelqu'un du coin" },
                { to: "/projets", label: "Rejoindre un chantier participatif" },
                { to: "/sorties", label: "Les sorties à venir" },
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="inline-flex min-h-11 items-center text-primary underline underline-offset-4">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-heading text-2xl font-semibold leading-tight">Vous animez une association&nbsp;?</h2>
            <p className="mt-3 max-w-[48ch] text-[17px] text-foreground/80">
              Présentez-la ici, et dites-nous de qui vous avez besoin en ce moment.
            </p>
            <Link
              to="/contact?sujet=association"
              className="inline-flex min-h-11 items-center text-[17px] font-semibold text-primary underline underline-offset-4"
            >
              Présenter mon association
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
