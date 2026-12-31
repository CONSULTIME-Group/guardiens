import PublicLoadError from "@/components/seo/ErrorPage";
import { useMemo, type ReactNode } from "react";
import { useParams, Link, Navigate } from "@/lib/router-compat";
import NotFound from "@/pages/NotFound";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import PageMeta from "@/components/PageMeta";
import { buildOgImageUrl } from "@/lib/ogImage";
import { Button } from "@/components/ui/button";
import { MapPin, Plus } from "lucide-react";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import NeighborDepartments from "@/components/seo/NeighborDepartments";
import DepartmentAssociations from "@/components/associations/DepartmentAssociations";
import DepartmentOpenSits, { hasStarted, pickDepartmentSits } from "@/components/seo/DepartmentOpenSits";
import DepartmentPastSits from "@/components/seo/DepartmentPastSits";
import DepartmentCorners from "@/components/seo/DepartmentCorners";
import DepartmentVets from "@/components/seo/DepartmentVets";
import DepartmentPrices from "@/components/seo/DepartmentPrices";
import { OtherWaysList, otherWayTarget } from "@/components/city/CityOtherWays";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useContentStats } from "@/hooks/useContentStats";
import { useDepartmentSurroundings } from "@/hooks/useDepartmentSurroundings";
import { useRecentPublishedSits } from "@/hooks/useRecentPublishedSits";
import { DEPT_ADJACENCY } from "@/data/departmentAdjacency";
import { DEPARTMENT_LOCAL } from "@/data/departmentLocal";
import { PUBLISH_PROOF } from "@/data/publishProof";
import { ownerPublishHref } from "@/lib/almaVisitorSearch";
import { trackEvent } from "@/lib/analytics";
import { cityAt } from "@/lib/cityGrammar";
import { interpolatePlaceholders } from "@/lib/contentPlaceholders";
import { departmentIn, departmentOf, rewriteDepartmentMention } from "@/lib/departmentGrammar";
import { departmentOwnerIntro, departmentSittersLine, departmentWayTexts, isOverseasCode, isTemplateDepartmentTitle, splitTerritoryIntro, templateMainCity } from "@/lib/departmentOwnerPage";
import { deptCodeFromName } from "@/lib/deptLookup";
import { countLabel } from "@/lib/pluralizeFr";
import DepartmentSitterLinks, { useDepartmentPublicSitters } from "@/components/seo/DepartmentSitterLinks";
import { isDepartmentIndexable } from "@/lib/departmentIndexability";
import { asciiSlug } from "@/lib/asciiSlug";
import { DEPARTMENT_FAQ } from "@/data/departmentFaq";
import village800 from "@/assets/aquarelles/village-frise-page-800.webp";
import village1600 from "@/assets/aquarelles/village-frise-page-1600.webp";

/**
 * Lot DEP1 (29/12/2026, maquette « Page département, Dordogne » du canevas
 * https://claude.ai/artifact/DLFFuT6H8igm4mZMmF6YsV) : la page parle d'abord au
 * propriétaire. Bouton vers la publication, des gardiens par leur prénom (lots DEP5, DEP6), ce qui se
 * passe après l'annonce, gardes ouvertes à côté, questions, voisins.
 */

const STEPS = [
  { title: "Vous décrivez votre maison", text: "Vos animaux, vos dates, votre commune, même toute petite." },
  { title: "L'annonce part aux gardiens du secteur", text: "Ils la reçoivent par email, selon la distance qu'ils ont choisie." },
  { title: "Vous choisissez", text: "Lisez les profils et les avis, échangez par la messagerie, rencontrez-vous si vous le souhaitez tous les deux." },
];

const H2 = "font-heading text-2xl md:text-3xl font-bold text-foreground";
const SECTION = "max-w-5xl mx-auto px-4 py-10 md:py-12 border-t border-border";
const TEXT_LINK = "font-medium text-primary underline underline-offset-4";

function Question({ q, open = false, children }: { q: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group border-t border-border">
      <summary className="flex min-h-[58px] cursor-pointer list-none items-center justify-between gap-4 font-heading text-lg font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        {q}
        <Plus className="h-5 w-5 shrink-0 text-primary transition-transform group-open:rotate-45" aria-hidden="true" />
      </summary>
      <div className="max-w-3xl pb-5 text-base leading-relaxed text-foreground/80">{children}</div>
    </details>
  );
}

const DepartmentPage = () => {
 const { slug } = useParams<{ slug: string }>();
 const { user } = useAuth();

 const { data: page, isLoading, isError: pageFailed } = useQuery({
 queryKey: ["department-page", slug],
 queryFn: async () => {
 const { data, error } = await supabase
 .from("seo_department_pages" as any)
 .select("*")
 .eq("slug", slug)
 .eq("published", true)
 .maybeSingle();
 if (error) throw error;
 return data as any;
 },
 enabled: !!slug,
 });

  // Redirections de consolidation (scope department) : un slug absent de
  // seo_department_pages peut avoir été regroupé vers une autre page. La
  // cible peut être un chemin complet (barre oblique initiale), par
  // exemple une page ville. Même logique de chaîne que la redirection
  // ville (5 sauts max).
  const { data: departmentRedirect, isError: redirectFailed } = useQuery({
    queryKey: ["department-redirect", slug],
    enabled: !!slug && !isLoading && !pageFailed && !page,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      // Adresse accentuée (« isère », « rhône ») : la page vit sous son slug
      // sans accent (constat Search Console du 26/10/2026).
      const plain = asciiSlug(slug!);
      if (plain && plain !== slug) {
        const { data: plainPage, error: plainError } = await supabase
          .from("seo_department_pages")
          .select("slug")
          .eq("slug", plain)
          .eq("published", true)
          .maybeSingle();
        if (plainError) throw plainError;
        if (plainPage) return plain;
      }
      let current = slug!;
      const visited = new Set<string>([current]);
      for (let i = 0; i < 5; i++) {
        const { data, error } = await supabase
          .from("redirects")
          .select("slug_to")
          .eq("scope", "department")
          .eq("slug_from", current)
          .maybeSingle();
        if (error) throw error;
        if (!data?.slug_to || visited.has(data.slug_to)) break;
        current = data.slug_to;
        visited.add(current);
        // Chemin complet : cible terminale, jamais un maillon de chaîne.
        if (current.startsWith("/")) break;
      }
      return current !== slug ? current : null;
    },
  });

 // Fetch city pages in this department
 // Lot SEO1 : la même liste décide de l'indexation (noindex jusqu'à la
 // première ville publiée, règle partagée avec le sitemap).
 const { data: cityPages = [], isLoading: citiesLoading, isError: citiesFailed } = useQuery({
 queryKey: ["department-cities", page?.department],
 queryFn: async () => {
 const { data, error } = await supabase
.from("seo_city_pages" as any)
.select("id, city, slug, sitter_count, active_sits_count")
.eq("department", page!.department)
.eq("published", true)
.not("slug", "like", "test-%")
.order("city");
 if (error) throw error;
 return (data || []) as any[];
 },
  enabled: !!page?.department,
  });

  // Gardiens du département, puis des limitrophes.
  const deptCode = deptCodeFromName(page?.department);
  const neighborCodes = deptCode ? DEPT_ADJACENCY[deptCode] ?? [] : [];
  const deptSitters = useDepartmentPublicSitters(page?.department, neighborCodes);

  // Variables dynamiques de contenu (placeholders {{...}}), scope département.
  const { values: contentStats, isLoading: contentStatsLoading } = useContentStats({
    departmentSlug: slug ?? null,
  });

  // Textes éditoriaux, placeholders substitués une fois les valeurs chargées.
  const introText = useMemo(
    () => (page?.intro_text ? interpolatePlaceholders(page.intro_text, contentStats ?? {}) : page?.intro_text),
    [page, contentStats]
  );

  // Lot DEP1 : ce qu'il y a autour, compté dans la vue publique.
  const around = useDepartmentSurroundings(deptCode, neighborCodes, !deptSitters.isLoading);
  const { data: recentSits = [] } = useRecentPublishedSits();
  const openSits = pickDepartmentSits(recentSits, deptCode, neighborCodes);

  // Fetch guides in this department
 const { data: guides = [] } = useQuery({
 queryKey: ["department-guides", page?.department],
 queryFn: async () => {
 const { data, error } = await supabase
.from("city_guides" as any)
.select("id, city, slug")
// Lot DEP7 : 61 guides portent le code (« 24 ») à la place du nom.
.in("department", [page!.department, deptCode].filter(Boolean) as string[])
.eq("published", true)
.order("city");
 if (error) throw error;
 return (data || []) as any[];
 },
 enabled: !!page?.department,
 });

 if (pageFailed || redirectFailed || citiesFailed) return <PublicLoadError />;

 if (isLoading) {
 return (
 <div className="min-h-screen bg-background">
 <div className="max-w-5xl mx-auto px-4 py-16">
 <Skeleton className="h-10 w-3/4 mb-4" />
 <Skeleton className="h-24 w-full mb-8" />
 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
 <Skeleton className="h-32" />
 <Skeleton className="h-32" />
 <Skeleton className="h-32" />
 </div>
 </div>
 </div>
 );
 }

  // Slug de département inconnu : redirection de consolidation si le slug
  // est connu de la table redirects (scope department), sinon vraie page
  // 404 noindex.
  if (!page) {
  // Résolution de la redirection en cours : même squelette que le
  // chargement, jamais un flash de 404.
  if (departmentRedirect === undefined) {
  return (
  <div className="min-h-screen bg-background">
  <div className="max-w-5xl mx-auto px-4 py-16">
  <Skeleton className="h-10 w-3/4 mb-4" />
  <Skeleton className="h-24 w-full mb-8" />
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
  <Skeleton className="h-32" />
  <Skeleton className="h-32" />
  <Skeleton className="h-32" />
  </div>
  </div>
  </div>
  );
  }
  if (departmentRedirect) {
  // Cible : chemin complet si barre oblique initiale (par exemple une
  // page ville), sinon autre page département. Redirection client pour
  // les personnes, 301 déclaré aux crawlers via Prerender (même modèle
  // que la redirection ville).
  const target = departmentRedirect.startsWith("/")
    ? departmentRedirect
    : `/departement/${departmentRedirect}`;
  const isPrerender =
    typeof navigator !== "undefined" && /Prerender/i.test(navigator.userAgent);
  return (
  <>
  <PageMeta
    title="Page département déplacée"
    description="Cette page a été regroupée avec la page correspondante."
    path={target}
    canonical={`https://guardiens.fr${target}`}
    statusCode={301}
    prerenderHeader={`Location: https://guardiens.fr${target}`}
  />
  {!isPrerender && <Navigate to={target} replace />}
  </>
  );
  }
  return <NotFound />;
  }

  // Formes grammaticales du nom de département (table exhaustive, src/lib/departmentGrammar.ts).
  const deptIn = departmentIn(page.department);
  const deptOf = departmentOf(page.department);
  // Texte modèle : titre et introduction tournés vers le propriétaire. Texte propre : gardé.
  const isTemplate = isTemplateDepartmentTitle(page.h1_title);
  const mainCity = isTemplate ? templateMainCity(page.intro_text) : null;
  // Outre-mer : les mots cherchés sur place et une ouverture propre (src/data/departmentLocal.ts).
  const local = DEPARTMENT_LOCAL[page.slug];
  const h1Title = local ? local.h1 ?? local.title : isTemplate ? `Garde de maison et d'animaux ${deptIn}` : rewriteDepartmentMention(page.h1_title, page.department);
  const territory = isTemplate ? null : local ? { lead: "", rest: introText ?? "" } : splitTerritoryIntro(introText);
  const intro = local ? local.lead : territory ? territory.lead : departmentOwnerIntro(mainCity, page.department);
  const sittersLine = departmentSittersLine(deptIn, deptSitters.total, around.neighborSitters);
  const publishHref = ownerPublishHref(!user, "departement");
  const onPublish = (place: "hero" | "discover" | "final") => {
    void trackEvent("owner_publish_bar_clicked", { source: "department_page", metadata: { department: page.slug, place } });
  };
  const metaTitle = local ? local.title : page.meta_title
    ? rewriteDepartmentMention(page.meta_title, page.department)
    : `Garde d'animaux et de maison ${deptIn}, house-sitting entre particuliers | Guardiens`;
  const metaDescription = local ? local.metaDescription : page.meta_description
    ? rewriteDepartmentMention(page.meta_description, page.department)
    : `Trouvez un gardien pour vos animaux et votre maison ${deptIn}. Garde d'animaux, de maison et de jardin entre particuliers. Guardiens est gratuit.`;

 return (
 <>
 <PageMeta
  title={metaTitle}
  description={metaDescription}
 path={`/departement/${page.slug}`}
  noindex={!isDepartmentIndexable(page, cityPages.length)}
  image={buildOgImageUrl({ title: page.department, subtitle: cityPages.length > 0 ? countLabel(cityPages.length, "ville couverte") : "Garde de maison et d'animaux", kind: "departement" })}
  ready={!contentStatsLoading && !deptSitters.isLoading && !citiesLoading}
  />

 <div className="min-h-screen bg-background">
 <PageBreadcrumb items={[
 { label: "Départements", href: "/departement" },
 { label: page.department },
 ]} />

      {/* Haut de page : le propriétaire d'abord, les autres envies à côté */}
      <section className="max-w-5xl mx-auto px-4 pt-4 pb-8" data-testid="department-hero">
        <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-4">{h1Title.replace(/ :/g, "\u00a0:")}</h1>
        <div className="grid gap-x-16 gap-y-8 md:grid-cols-2 md:items-start">
          <div>
            <p className="text-lg text-foreground/80 leading-relaxed mb-5">{intro}</p>
            {sittersLine && (
              <p className="inline-flex items-center gap-2.5 rounded-3xl bg-pastel-sage px-4 py-2 text-base font-medium text-pastel-sage-ink mb-6" data-testid="department-proof">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                {sittersLine}
              </p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5 md:flex-col md:items-start md:gap-2 lg:flex-row lg:items-center lg:gap-5">
              <Link to={publishHref} onClick={() => onPublish("hero")} data-testid="department-publish">
                <Button size="lg" className="w-full sm:w-auto min-h-11">Faire garder ma maison</Button>
              </Link>
              <p className="text-center text-base text-muted-foreground sm:text-left">Guardiens est gratuit.</p>
            </div>
          </div>
          <div>
            <h2 className="mb-2.5 text-[17px] font-semibold text-foreground md:text-lg">Vous venez pour autre chose ?</h2>
            <OtherWaysList
              texts={departmentWayTexts(deptIn, neighborCodes.length > 0, openSits.filter((s) => !hasStarted(s)).length, around.helpers)}
              target={(key) => (key === "garder" && !mainCity ? "/annonces" : otherWayTarget(key, mainCity ?? "", !!user))}
              onOpen={(way) => { void trackEvent("city_other_way_clicked", { source: "department_page", metadata: { department: page.slug, way }, transport: "beacon" }); }}
            />
          </div>
        </div>
        {/* Village de Provence : métropole seulement (lots DEP3 et DEP4). */}
        {isTemplate && !isOverseasCode(deptCode) && (
          <img src={village1600} srcSet={`${village800} 800w, ${village1600} 1600w`} sizes="(max-width: 1024px) 100vw, 992px" alt="" width={1600} height={427} loading="lazy" decoding="async" className="mt-8 block h-auto w-full" />
        )}
      </section>

      <DepartmentSitterLinks deptIn={deptIn} department={page.department} sitters={deptSitters.sitters} total={deptSitters.total} isError={deptSitters.isError} hasNeighbors={neighborCodes.length > 0} mainCity={mainCity} />

      {territory?.rest && (
        <section className={SECTION} data-testid="department-territory">
          <h2 className={`${H2} mb-3`}>Avant une garde {deptIn}</h2>
          <p className="max-w-3xl text-lg leading-relaxed text-foreground/80">{territory.rest}</p>
        </section>
      )}

      <section className={SECTION} data-testid="department-steps">
        <h2 className={`${H2} mb-3`}>Que se passe-t-il quand vous publiez&nbsp;?</h2>
        <p className="max-w-3xl text-lg leading-relaxed text-foreground/80">
          Quand une annonce reçoit une candidature, la première arrive <strong className="font-semibold text-foreground">en moins de 24 heures une fois sur deux</strong>. Et {PUBLISH_PROOF.signupsPerWeek} nouvelles personnes rejoignent Guardiens chaque semaine, en moyenne.
        </p>
        <p className="mt-1 text-sm text-muted-foreground">Guardiens est un site récent, ouvert le 13 mai 2026. Relevé du {PUBLISH_PROOF.readOn}, sur toute la France.</p>
        <ol className="mt-6 grid gap-x-10 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.title} className="border-t border-border py-4">
              <h3 className="font-heading text-lg font-bold leading-snug text-foreground mb-1">{s.title}</h3>
              <p className="text-base leading-relaxed text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <DepartmentOpenSits sits={openSits} deptIn={deptIn} code={deptCode} />

      <DepartmentPastSits code={deptCode} neighborCodes={neighborCodes} deptIn={deptIn} />

      <DepartmentCorners slug={page.slug} deptIn={deptIn} publishHref={publishHref} onPublish={() => onPublish("discover")} />

      {local?.prices && <DepartmentPrices prices={local.prices} />}

      {local && <DepartmentVets local={local} deptIn={deptIn} />}

      {(cityPages.length > 0 || guides.length > 0) && (
        <section className={SECTION} data-testid="department-places">
          {cityPages.length > 0 && (
            <>
              <h2 className={`${H2} mb-3`}>Villes {deptOf} sur Guardiens</h2>
              <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
                {cityPages.map((city: any) => (
                  <li key={city.id}>
                    <Link to={`/house-sitting/${city.slug}`} className={`inline-flex min-h-11 items-center ${TEXT_LINK}`}>{local?.cityTerm ?? "Home sitting"} {cityAt(city.city)}</Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          {guides.length > 0 && (
            <>
              <h2 className={`${H2} mb-3 ${cityPages.length > 0 ? "mt-8" : ""}`}>Guides locaux {deptOf}</h2>
              <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
                {guides.map((guide: any) => (
                  <li key={guide.id}>
                    <Link to={`/guides/${guide.slug}`} className={`inline-flex min-h-11 items-center ${TEXT_LINK}`}>Balades avec son chien, {guide.city}</Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      <section className={SECTION} data-testid="department-faq">
        <h2 className={`${H2} mb-4`}>Questions fréquentes</h2>
        <div className="border-b border-border">
          <Question q={local?.prices ? "Guardiens est-il gratuit\u00a0?" : `Combien coûte une garde ${deptIn} ?`} open>
            <p>Guardiens est gratuit, pour les propriétaires comme pour les gardiens. Le gardien est logé chez vous, l'échange se fait en temps et en services.</p>
          </Question>
          {(local?.faq ?? DEPARTMENT_FAQ[page.slug])?.map((f) => <Question key={f.q} q={f.q.replace(/ ([:?])/g, "\u00a0$1")}><p>{f.a.replace(/ ([:;?!%])/g, "\u00a0$1")}</p></Question>)}
          <Question q="Ma commune est petite, puis-je publier ?">
            <p>Oui. Indiquez votre commune : votre annonce part par email aux gardiens du secteur, et ceux qui habitent plus loin peuvent aussi candidater.</p>
          </Question>
          <Question q="Faut-il rencontrer le gardien avant la garde ?">
            <p>C'est au choix. Vous pouvez échanger par la messagerie, prendre un café ou faire visiter la maison.</p>
          </Question>
          <Question q="Comment choisir son gardien ?">
            <p>Lisez son profil et les avis laissés après ses gardes. L'écusson « Identité vérifiée » apparaît sur les profils dont la pièce d'identité a été validée.</p>
          </Question>
          <Question q="Que prévoir pour le vétérinaire ?">
            <p>Notez dans votre guide de maison le vétérinaire habituel, la clinique d'urgence la plus proche et la personne à prévenir. Le réseau <Link to="/gardien-urgence" className={TEXT_LINK}>gardien d'urgence</Link> est à venir. Les chiffres nationaux sont dans <Link to="/observatoire-garde-animaux" className={TEXT_LINK}>l'observatoire de la garde d'animaux</Link>.</p>
          </Question>
        </div>
      </section>

      <DepartmentAssociations departementName={page.department} />

      <NeighborDepartments department={page.department} />

      <section className="max-w-5xl mx-auto px-4 py-14 text-center border-t border-border">
        <h2 className={`${H2} mb-3`}>Vous partez bientôt&nbsp;?</h2>
        <p className="mx-auto mb-6 max-w-xl text-base text-muted-foreground">Décrivez votre maison, vos animaux et vos dates. Vous gardez le choix du gardien.</p>
        <Link to={publishHref} onClick={() => onPublish("final")}>
          <Button size="lg" className="min-h-11">Faire garder ma maison</Button>
        </Link>
      </section>

 {/* JSON-LD: Service */}
 <script
 type="application/ld+json"
 dangerouslySetInnerHTML={{
 __html: JSON.stringify({
 "@context": "https://schema.org",
 "@type": "Service",
  name: `Garde d'animaux et de maison ${deptIn}`,
  description: `Garde d'animaux, de maison et de jardin entre particuliers ${deptIn}. Guardiens est gratuit.`,
 provider: {
 "@type": "Organization",
 name: "Guardiens",
 url: "https://guardiens.fr",
 },
 areaServed: {
 "@type": "AdministrativeArea",
 name: page.department,
 containedInPlace: {
 "@type": "AdministrativeArea",
 name: page.region || "France",
 },
 },
 serviceType: ["Pet sitting", "House sitting", "Garde d'animaux", "Gardiennage de maison", "Entretien du jardin pendant une absence"],
 offers: {
 "@type": "Offer",
 price: "0",
 priceCurrency: "EUR",
 description: "Guardiens est gratuit.",
 },
 }),
 }}
 />

 </div>
 </>
 );
};

export default DepartmentPage;
