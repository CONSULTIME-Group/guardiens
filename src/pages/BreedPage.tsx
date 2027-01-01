import { useQuery } from "@tanstack/react-query";
import PublicLoadError from "@/components/seo/ErrorPage";
import { Link, useParams } from "@/lib/router-compat";
import LegacyProjetRedirect from "@/components/seo/LegacyProjetRedirect";
import NotFound from "@/pages/NotFound";
import { MarkdownBody } from "@/components/MarkdownBody";
import { supabase } from "@/integrations/supabase/client";
import { slugify } from "@/lib/normalize";
import { useAuth } from "@/contexts/AuthContext";
import { useShellMode } from "@/components/layout/useShellMode";
import { trackEvent } from "@/lib/analytics";
import {
  buildBreedH1,
  buildBreedMetaDescription,
  capitalizeBreed,
  renderFaqBlocks,
  splitBeforeMistakes,
  stripMarkdownH1,
  toIsoDate,
} from "@/lib/breedPageModel";
import { breedSeoOverride } from "@/data/breedSeo";
import { breedGuideFor, breedGuideHref } from "@/data/breedGuides";
import { buildFaqSchema, parseFaqFromMarkdown } from "@/lib/parseFaq";
import { TITLE_SUFFIX } from "@/lib/seoTitle";
import {
  articleForBreed,
  breedFicheHref,
  siblingBreeds,
  speciesArticlesFor,
} from "@/data/breedLinks";
import { buildOgImageUrl } from "@/lib/ogImage";
import { buildBreedTitle } from "@/lib/seoTitle";
import ShareLink from "@/components/share/ShareLink";
import PageMeta from "@/components/PageMeta";
import { useAlmaCulturalFact } from "@/hooks/useAlmaCulturalFact";
import { resolveBreedFiche } from "@/lib/breedFicheMatch";
import { tipBreed } from "@/lib/almaBreedTips";
import { withOrganizationGraph } from "@/lib/seo/organizationNode";

interface BreedProfile {
  species: string;
  breed: string;
  temperament: string | null;
  exercise_needs: string | null;
  grooming: string | null;
  stranger_behavior: string | null;
  sitter_tips: string | null;
  ideal_for: string | null;
  alimentation: string | null;
  health_notes: string | null;
  compatibility: string | null;
  difficulty_level: string | null;
  image_url: string | null;
  image_credit: string | null;
  image_alt: string | null;
  rich_content: string | null;
  generated_at?: string | null;
}

// Libellés d'espèces : module unique src/lib/petLabels.ts (enum pet_species).
import { petSpeciesLabelLower } from "@/lib/petLabels";
import { liveMergedBreedTarget } from "@/lib/breedFicheMerges";
import { TypographicFallback } from "@/components/breeds/BreedCardImage";
import { LEVEL_BADGE_CLASS, extractDifficultyLevel, visibleBreeds } from "@/lib/breedsListingModel";

const SPECIES_PREFIXES = ["dog", "cat", "bird", "rodent", "farm_animal", "horse", "nac"];

type BreedPageData = { breed: BreedProfile | null; siblings: BreedProfile[]; redirectTo: string | null; tips?: string[] };

/** Lot CON1 : ce qu'Alma sait de cette race. Un échec retire le bloc, jamais la fiche. */
async function readBreedTips(breed: BreedProfile): Promise<string[]> {
  const { data, error } = await supabase
    .from("alma_public_tips" as any)
    .select("content, context_filter")
    .eq("fact_type", "breed_did_you_know");
  if (error) return [];
  return ((data ?? []) as unknown as { content: string; context_filter: Record<string, unknown> | null }[])
    .filter((t) => {
      const ref = tipBreed(t.context_filter);
      return !!ref && ref.species === breed.species && !!resolveBreedFiche(ref.species, ref.breed, [breed]);
    })
    .map((t) => t.content);
}

const BreedPage = () => {
  const { slug = "" } = useParams();
  const { user, activeRole } = useAuth();
  const shellMode = useShellMode();

  // Lot SSR-B : lecture par useQuery, pour que le serveur rende la fiche complete (le rendu
  // serveur execute les lectures useQuery, pas les effets). La reponse ne garde que la fiche
  // et ses voisines : c'est elle qui part dans la page rendue par le serveur.
  const prefix = SPECIES_PREFIXES.find((p) => slug.startsWith(`${p}-`));
  const { data: loaded, isPending, isError } = useQuery({
    queryKey: ["breed-page", slug],
    enabled: !!prefix,
    queryFn: async (): Promise<BreedPageData> => {
      const breedSlug = slug.slice(prefix!.length + 1);
      const { data, error } = await supabase.from("breed_profiles").select("*").eq("species", prefix!);
      if (error) throw error;
      const rows = (data ?? []) as BreedProfile[];
      const match = rows.find((b) => slugify(b.breed) === breedSlug);
      if (!match) {
        // Lot RACE10 : fiche renommée, l'ancienne adresse n'a plus de ligne en base.
        const renamed = liveMergedBreedTarget(prefix!, breedSlug, rows);
        return { breed: null, siblings: [], redirectTo: renamed ? `/races/${prefix}-${slugify(renamed)}` : null };
      }
      // Doublon fusionné (« jack russel », « gris du gabon ») : l'URL
      // historique redirige vers la fiche conservée, jamais de 404.
      const target = liveMergedBreedTarget(match.species, match.breed, rows);
      if (target) {
        return { breed: null, siblings: [], redirectTo: `/races/${match.species.toLowerCase()}-${slugify(target)}` };
      }
      // Lot RACE6 : fiches voisines de la même espèce, lues dans la
      // même réponse (aucune lecture en plus), fiches fusionnées exclues.
      return { breed: match, siblings: siblingBreeds(visibleBreeds(rows), match.breed, 6), redirectTo: null, tips: await readBreedTips(match) };
    },
  });
  const breed = loaded?.breed ?? null;
  const siblings = loaded?.siblings ?? [];
  const redirectTo = loaded?.redirectTo ?? null;
  const notFound = !prefix || (!!loaded && !loaded.breed && !loaded.redirectTo);
  const loadFailed = isError;
  const loading = !!prefix && isPending;

  // Pass 5, compagnon culturel : fait race matché sur species + breed slug.
  useAlmaCulturalFact({
    surface: "race_page",
    enabled: !!breed,
    context: {
      animal_species: breed?.species,
      animal_breed: breed ? slugify(breed.breed) : undefined,
    },
  });

  // Fiche absorbée par une autre (doublon) : redirection propre vers la
  // fiche conservée. Le maillage et le sitemap ne pointent que vers la cible.
  if (redirectTo) return <LegacyProjetRedirect target={redirectTo} title="Fiche de race déplacée" description="Cette fiche a été regroupée avec la fiche correspondante." />;
  // Slug de race inconnu : vraie page 404 en noindex, jamais de redirection
  // vers l'index (une redirection masquerait l'erreur aux moteurs).
  if (notFound) return <NotFound />;
  if (loadFailed) return <PublicLoadError />;
  if (loading || !breed) {
    return (
      <div className="min-w-0 max-w-3xl mx-auto px-4 py-8 md:py-12">
        <PageMeta title="Chargement de la fiche" description="Chargement de la fiche de race Guardiens." noindex noCanonical ready={false} />
        <div className="animate-pulse space-y-3">
          <div className="h-8 bg-muted rounded w-1/2" />
          <div className="h-4 bg-muted rounded w-3/4" />
          <div className="h-4 bg-muted rounded w-2/3" />
        </div>
      </div>
    );
  }

  const almaTips = loaded?.tips ?? [];
  // Valeur inconnue : terme générique français, jamais la valeur brute DB.
  const speciesLabel = petSpeciesLabelLower(breed.species) ?? "animal";
  const breedCap = capitalizeBreed(breed.breed);
  const seo = breedSeoOverride(breed.species, breed.breed);
  const title = seo ? `${seo.title}${TITLE_SUFFIX}` : buildBreedTitle(breedCap);
  const description = seo?.description ?? buildBreedMetaDescription(breedCap);
  const h1 = seo?.h1 ?? buildBreedH1(breedCap);
  const canonical = `https://guardiens.fr/races/${slug}`;
  const generatedAt = toIsoDate(breed.generated_at);

  // Appel à l'action (lot RACE1) : même aiguillage que MidJourneyCta.
  const isMember = shellMode === "app";
  const memberIsOwner = (user?.role === "both" ? activeRole : user?.role) === "owner";
  const ownerTarget = isMember && memberIsOwner ? "/sits/create" : "/inscription?role=owner";
  const sitterTarget = isMember ? "/search" : "/inscription?role=sitter";
  const ctaMeta = { location: "breed_page", breed: slug };
  const pairedArticle = articleForBreed(breed.species, breed.breed);
  const speciesArticles = speciesArticlesFor(breed.species, pairedArticle?.slug).slice(0, 3);
  const richBody = breed.rich_content && breed.rich_content.trim().length > 200
    ? stripMarkdownH1(breed.rich_content)
    : null;
  const faqItems = richBody ? parseFaqFromMarkdown(richBody) : [];
  const faqSchema = buildFaqSchema(faqItems);
  const richParts = richBody ? splitBeforeMistakes(renderFaqBlocks(richBody)) : null;
  const richRendered = richBody ? renderFaqBlocks(richBody) : null;
  const proseClass = "prose prose-lg prose-neutral max-w-none prose-headings:font-heading prose-headings:text-foreground prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4 prose-h3:text-lg prose-h3:mt-6 prose-h3:mb-2 prose-p:text-foreground/85 prose-p:leading-relaxed prose-li:text-foreground/85 prose-strong:text-foreground prose-a:text-primary prose-a:no-underline hover:prose-a:underline";
  const inlineCta = (
    <aside
      data-testid="breed-inline-cta"
      className="my-10 rounded-xl border border-primary/20 bg-primary/5 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6"
    >
      <p className="text-foreground font-medium mb-3 sm:mb-0">
        Vous partez bientôt ? Les gardiens à proximité reçoivent votre annonce et vous proposent leur aide.
      </p>
      <Link
        to={ownerTarget}
        onClick={() => trackEvent("cta_proprio_clicked", { metadata: { ...ctaMeta, place: "inline" } })}
        className="inline-flex shrink-0 items-center justify-center min-h-[44px] rounded-full px-6 py-2.5 bg-primary text-primary-foreground text-sm font-semibold hover:brightness-95 transition-all"
      >
        Publier une annonce de garde
      </Link>
    </aside>
  );

  // Lot RACE7 : guide pratique en PDF (conseils, fiche propriétaire, fiche gardien).
  const guide = breedGuideFor(breed.species, breed.breed);
  const guideBlock = guide ? (
    <aside
      data-testid="breed-guide-download"
      className="mt-10 rounded-xl border border-border bg-card p-5 sm:flex sm:items-center sm:justify-between sm:gap-6"
    >
      <div className="mb-3 sm:mb-0">
        <p className="font-heading text-lg font-semibold text-foreground">Le guide {guide.label}, à imprimer</p>
        <p className="text-sm text-foreground/80">
          4 pages : conseils pour l'adopter, le nourrir et le soigner, une fiche propriétaire à remplir et une fiche gardien avec carnet de bord.
        </p>
      </div>
      <a
        href={breedGuideHref(guide)}
        download
        data-download-file={guide.file}
        onClick={() => trackEvent("download_clicked", { source: "breed_page", metadata: { file: guide.file, breed: slug } })}
        className="inline-flex shrink-0 items-center justify-center min-h-[44px] rounded-full px-6 py-2.5 border border-primary text-primary text-sm font-semibold hover:bg-primary/5 transition-all"
      >
        Télécharger le guide (PDF)
      </a>
    </aside>
  ) : null;

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url: canonical,
    inLanguage: "fr-FR",
    about: { "@type": "Thing", name: breedCap },
    author: { "@id": "https://guardiens.fr/#organization" },
    publisher: { "@id": "https://guardiens.fr/#organization" },
    mainEntityOfPage: canonical,
  };
  if (breed.image_url) jsonLd.image = breed.image_url;
  if (guide) {
    jsonLd.associatedMedia = {
      "@type": "DigitalDocument",
      name: `Guide ${guide.label}`,
      encodingFormat: "application/pdf",
      contentUrl: `https://guardiens.fr${breedGuideHref(guide)}`,
      isAccessibleForFree: true,
    };
  }
  if (generatedAt) {
    jsonLd.datePublished = generatedAt;
    jsonLd.dateModified = generatedAt;
  }
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: "https://guardiens.fr/" },
      { "@type": "ListItem", position: 2, name: "Races", item: "https://guardiens.fr/races" },
      { "@type": "ListItem", position: 3, name: breedCap, item: canonical },
    ],
  };

  const ogImage = breed.image_url || buildOgImageUrl({ title: breedCap, subtitle: "Fiche de race, conseils gardien", kind: "race" });

  const sections: Array<{ title: string; body: string | null }> = [
    // difficulty_level est un paragraphe : pastille courte dans l'en-tête,
    // paragraphe complet ici, à sa place.
    { title: "Niveau de garde", body: breed.difficulty_level },
    { title: "Tempérament", body: breed.temperament },
    { title: "Besoins d'exercice", body: breed.exercise_needs },
    { title: "Toilettage", body: breed.grooming },
    { title: "Alimentation", body: breed.alimentation },
    { title: "Santé", body: breed.health_notes },
    { title: "Comportement avec les inconnus", body: breed.stranger_behavior },
    { title: "Compatibilité", body: breed.compatibility },
    { title: "Idéal pour", body: breed.ideal_for },
    { title: "Conseils gardien", body: breed.sitter_tips },
  ].filter((s) => s.body && s.body.trim().length > 0);

  return (
    <>
      <PageMeta
        title={title}
        description={description}
        path={`/races/${slug}`}
        canonical={canonical}
        image={ogImage}
        type="article"
        jsonLd={faqSchema ? [withOrganizationGraph(jsonLd), breadcrumb, faqSchema] : [withOrganizationGraph(jsonLd), breadcrumb]}
      />

      <div className="min-w-0 max-w-3xl mx-auto px-4 py-8 md:py-12">
        <nav className="text-sm text-muted-foreground mb-4">
          <Link to="/" className="hover:underline">Accueil</Link>
          <span className="mx-2">/</span>
          <Link to="/races" className="hover:underline">Races</Link>
          <span className="mx-2">/</span>
          <span className="capitalize">{breed.breed}</span>
        </nav>

        <header className="mb-8">
          <p className="hidden md:block text-sm uppercase tracking-wide text-primary font-semibold mb-2">
            Guide de garde · {speciesLabel}
          </p>
          <h1 className="font-heading text-2xl md:text-4xl font-bold text-foreground mb-3">
            {h1}
          </h1>
          {extractDifficultyLevel(breed.difficulty_level) && (
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${LEVEL_BADGE_CLASS[extractDifficultyLevel(breed.difficulty_level)!]}`}
            >
              Niveau : {extractDifficultyLevel(breed.difficulty_level)}
            </span>
          )}
          <div className="mt-4">
            <ShareLink url={canonical} title={title} text={description} source="breed_page" />
          </div>
        </header>

        {breed.image_url ? (
          <figure className="mb-10 rounded-xl overflow-hidden border border-border bg-muted">
            <img
              src={breed.image_url}
              alt={breed.image_alt || `Photo d'un ${breedCap}`}
              className="w-full h-auto max-h-[480px] object-cover"
              loading="eager"
            />
            {breed.image_credit && (
              <figcaption className="px-4 py-2 text-xs text-muted-foreground bg-muted">
                {breed.image_credit}
              </figcaption>
            )}
          </figure>
        ) : (
          /* Fiche sans photo (28/84) : repli typographique façon carnet,
             le double filet et l'initiale tiennent la page, jamais de trou. */
          <div className="relative mb-10 aspect-[21/9] overflow-hidden rounded-xl border border-border">
            <TypographicFallback breed={breedCap} speciesLabel={speciesLabel} />
          </div>
        )}

        {richBody ? (
          richParts ? (
            <>
              <article className={proseClass}>
                <MarkdownBody>{richParts[0]}</MarkdownBody>
              </article>
              {inlineCta}
              <article className={proseClass}>
                <MarkdownBody>{richParts[1]}</MarkdownBody>
              </article>
            </>
          ) : (
            <article className={proseClass}>
              <MarkdownBody>{richRendered ?? ""}</MarkdownBody>
            </article>
          )
        ) : (
          <article className="prose prose-neutral max-w-none">
            {sections.map((s) => (
              <section key={s.title} className="mb-6">
                <h2 className="font-heading text-xl font-semibold text-foreground mb-2">
                  {s.title}
                </h2>
                <p className="text-foreground/90 whitespace-pre-line">{s.body}</p>
              </section>
            ))}
          </article>
        )}

        {almaTips.length > 0 && (
          <section data-testid="breed-alma-tips" className="mt-10">
            <h2 className="font-heading text-2xl font-semibold text-foreground mb-3">Les conseils d'Alma pour cette race</h2>
            <ul className="list-disc space-y-2 pl-5 text-lg leading-relaxed text-foreground/85">
              {almaTips.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </section>
        )}

        {guideBlock}

        <section data-testid="breed-related" className="mt-12 pt-8 border-t border-border">
          <h2 className="font-heading text-2xl font-semibold text-foreground mb-4">
            Pour aller plus loin
          </h2>
          {(pairedArticle || speciesArticles.length > 0) && (
            <ul className="space-y-2 mb-6">
              {pairedArticle && (
                <li>
                  <Link to={`/actualites/${pairedArticle.slug}`} className="text-primary font-medium hover:underline">
                    {pairedArticle.title}
                  </Link>
                </li>
              )}
              {speciesArticles.map((a) => (
                <li key={a.slug}>
                  <Link to={`/actualites/${a.slug}`} className="text-primary hover:underline">
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {siblings.length > 0 && (
            <>
              <h3 className="font-heading text-lg font-semibold text-foreground mb-3">
                Autres fiches de race
              </h3>
              <div className="flex flex-wrap gap-2">
                {siblings.map((b) => (
                  <Link
                    key={b.breed}
                    to={breedFicheHref(b)}
                    className="inline-flex items-center min-h-[44px] rounded-full border border-border bg-card px-4 text-sm text-foreground hover:border-primary/60 hover:text-primary transition-colors"
                  >
                    {b.breed.charAt(0).toUpperCase() + b.breed.slice(1)}
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="mt-12 pt-8 border-t border-border">
          <h2 className="font-heading text-2xl font-semibold text-foreground mb-3">
            Faire garder votre animal près de chez vous
          </h2>
          <p className="text-muted-foreground mb-6">
            Publiez une annonce de garde : les gardiens à proximité la reçoivent et vous proposent leur aide. Vous échangez avec eux, puis vous choisissez. Guardiens est gratuit.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 mb-6">
            <Link
              to={ownerTarget}
              onClick={() => trackEvent("cta_proprio_clicked", { metadata: ctaMeta })}
              className="inline-flex items-center justify-center min-h-[44px] rounded-full px-8 py-3 bg-primary text-primary-foreground text-sm font-semibold hover:brightness-95 transition-all"
            >
              Publier une annonce de garde
            </Link>
            <Link
              to={sitterTarget}
              onClick={() => trackEvent("cta_sitter_clicked", { metadata: ctaMeta })}
              className="inline-flex items-center min-h-[44px] text-sm font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground/60 transition-colors"
            >
              Je veux garder des animaux
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">
            <Link to="/house-sitting" className="text-primary hover:underline font-medium">
              La garde ville par ville
            </Link>
            <span className="mx-2" aria-hidden="true">·</span>
            <Link to="/annonces" className="text-primary hover:underline font-medium">
              Toutes les annonces
            </Link>
            <span className="mx-2" aria-hidden="true">·</span>
            <Link to="/races" className="text-primary hover:underline font-medium">
              Toutes les fiches de race
            </Link>
          </p>
        </section>
      </div>
    </>
  );
};

export default BreedPage;
