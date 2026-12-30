import { parisDate } from "@/lib/calendarDate";
import PublicLoadError from "@/components/seo/ErrorPage";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import PageMeta from "@/components/PageMeta";
import { buildAssociationTitle } from "@/lib/seoTitle";
import NotFound from "@/pages/NotFound";
import { SITE_URL } from "@/lib/seo";
import { buildOgImageUrl } from "@/lib/ogImage";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Share2 } from "lucide-react";
import { associationPlaceLabel } from "@/lib/associationLabels";
import { isAssociationIndexable } from "@/lib/associationIndexability";
import { associationLocalActions } from "@/lib/localUsefulActions";
import { formatDateRangeFr } from "@/lib/formatDateRangeFr";
import {
  associationNeedCtaLabel,
  associationNeedDetailLabel,
  associationNeedLabel,
  associationSpeciesLabel,
  associationTypeLabel,
} from "@/lib/associationLabels";
import { AssociationFaq } from "@/components/associations/AssociationFaq";
import AssociationExternalLink from "@/components/associations/AssociationExternalLink";
import NearbyAssociations from "@/components/associations/NearbyAssociations";
import { mainNeed, welcomesTime } from "@/lib/associationRhythm";
import { departmentIn } from "@/lib/departmentGrammar";
import { faqPageJsonLd, type AssociationFaqItem } from "@/lib/associationFaq";
import { associationMedia } from "@/lib/associationMedia";
import {
  PUBLIC_ASSOCIATION_COLUMNS,
  normalizeJsonArray,
  type AssociationKeyFigure,
  type AssociationNeedDetail,
  type AssociationPressItem,
  type PublicAssociation,
} from "@/components/associations/types";

const MAX_PHOTOS = 5;
const MAX_KEY_FIGURES = 3;

const truncate = (text: string, max: number): string => {
  const clean = text.trim().replace(/\s+/g, " ");
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.]$/, "")}…`;
};

const longFrenchDate = (value: string): string => {
  const d = parisDate(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
};

/** SIREN lisible, par groupes de 3 chiffres. */
export const formatSiren = (siren: string): string =>
  siren.replace(/\D/g, "").replace(/(\d{3})(?=\d)/g, "$1 ").trim();

/** Questions fréquentes construites depuis les données de la fiche. */
export const buildAssociationFaq = (
  association: Pick<
    PublicAssociation,
    "name" | "city" | "departement_name" | "species" | "needs" | "donation_url"
  > & { needs_details?: AssociationNeedDetail[] },
): AssociationFaqItem[] => {
  const items: AssociationFaqItem[] = [];
  const details = (association.needs_details ?? []).filter((d) => d && d.need);

  let helpAnswer = "";
  if (details.length > 0) {
    helpAnswer = details
      .map((d) => {
        const label = associationNeedDetailLabel(String(d.need));
        return d.detail ? `${label} : ${d.detail}` : label;
      })
      .join(" ");
  } else if (association.needs.length > 0) {
    const labels = association.needs.map((n) => associationNeedLabel(n).toLowerCase()).join(", ");
    helpAnswer = `${association.name} recherche aujourd'hui : ${labels}.`;
    if (association.donation_url) {
      helpAnswer += " Le don se fait directement sur sa propre page.";
    }
  }
  if (helpAnswer) {
    items.push({ question: `Comment aider ${association.name} ?`, answer: helpAnswer });
  }

  items.push({
    question: `Où se trouve ${association.name} ?`,
    answer: `${association.name} est basée à ${association.city}, dans le département ${association.departement_name}.`,
  });

  if (association.species.length > 0) {
    items.push({
      question: `Quels animaux accueille ${association.name} ?`,
      answer: `${association.name} accueille : ${association.species
        .map((s) => associationSpeciesLabel(s).toLowerCase())
        .join(", ")}.`,
    });
  }

  return items;
};

const linkClass = "inline-flex min-h-11 items-center text-[17px] text-primary underline underline-offset-4";

const ASK_TITLES: Record<string, string> = {
  benevoles: "Elle accueille des bénévoles",
  familles_accueil: "Elle cherche des familles d'accueil",
  participants: "Elle vous attend en sortie",
  dons: "Elle compte sur les dons",
  materiel: "Elle cherche du matériel",
  autre: "Elle a besoin de vous",
};

/** Où mène le bouton : la personne sait à qui elle s'adresse avant de cliquer. */
export const linkPlace = (url: string, need: string): string => {
  if (/jeveuxaider\.gouv\.fr/.test(url)) return "Sur JeVeuxAider.gouv.fr, la plateforme publique du bénévolat.";
  if (need === "dons") return "Sur la page de l'association, directement auprès d'elle.";
  if (/forms\.gle|docs\.google/.test(url)) return "Par le formulaire de l'association.";
  return "Sur le site de l'association.";
};

const ShareMenu = ({
  onWhatsApp,
  onFacebook,
  onCopy,
}: {
  onWhatsApp: string;
  onFacebook: string;
  onCopy: () => void;
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="outline" className="min-h-11 w-full gap-2 rounded-full">
        <Share2 className="h-4 w-4" aria-hidden="true" />
        Envoyer à quelqu'un
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" className="w-56">
      <DropdownMenuItem asChild className="min-h-11">
        <a href={onWhatsApp} target="_blank" rel="noopener">
          WhatsApp
        </a>
      </DropdownMenuItem>
      <DropdownMenuItem asChild className="min-h-11">
        <a href={onFacebook} target="_blank" rel="noopener">
          Facebook
        </a>
      </DropdownMenuItem>
      <DropdownMenuItem className="min-h-11" onSelect={onCopy}>
        Copier le lien
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);


export default function AssociationDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { hash } = useLocation();
  const [failedPhotos, setFailedPhotos] = useState<Record<number, boolean>>({});
  const [logoFailed, setLogoFailed] = useState(false);

  const { data, isLoading, isError } = useQuery<PublicAssociation | null>({
    queryKey: ["public-association", slug],
    enabled: !!slug,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("public_animal_associations" as any)
        .select(PUBLIC_ASSOCIATION_COLUMNS)
        .eq("slug", slug!)
        .maybeSingle();
      if (error) throw error;
      return (data as any) ?? null;
    },
  });

  // Lot SEO1 : photos et logo seulement avec l'accord de l'association.
  const media = useMemo(() => associationMedia(data), [data]);
  const photos = useMemo(() => media.photos.slice(0, MAX_PHOTOS), [media]);
  const logoUrl = media.logoUrl;
  useEffect(() => {
    if (data && /^#besoin-\d+$/.test(hash)) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
    }
  }, [data, hash]);
  const visiblePhotos = photos.filter((_, i) => !failedPhotos[i]);
  const allStored = photos.length > 0 && photos.every((p) => p.hosting === "storage");

  if (isError) return <PublicLoadError />;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-10 max-w-4xl min-w-0">
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!data) return <NotFound />;

  const typeLabel = associationTypeLabel(data.association_type);
  const canonical = `${SITE_URL}/associations/${data.slug}`;
  const indexable = isAssociationIndexable(data);
  // Photo seulement avec l'accord de l'association (allStored) ; sinon visuel généré avec son nom et sa ville.
  const ogImage = allStored
    ? photos[0].url
    : buildOgImageUrl({ title: data.name, subtitle: `${data.city}${data.departement_name ? ` (${data.departement_name})` : ""}`, kind: "association" });
  const sameAs = [data.facebook_url, data.instagram_url].filter(Boolean) as string[];
  const storedImages = photos.filter((p) => p.hosting === "storage").map((p) => p.url);

  const keyFigures = normalizeJsonArray<AssociationKeyFigure>(data.key_figures).slice(
    0,
    MAX_KEY_FIGURES,
  );
  const press = normalizeJsonArray<AssociationPressItem>(data.press);
  const needsDetails = normalizeJsonArray<AssociationNeedDetail>(data.needs_details).flatMap(
    (d, localIndex) => d && d.need ? [{ ...d, localIndex }] : [],
  );

  const faqItems = buildAssociationFaq({ ...data, needs_details: needsDetails });

  const needsSummary = data.needs.map((n) => associationNeedLabel(n).toLowerCase()).join(", ");
  const localActions = associationLocalActions(data);
  const baseDescription = data.tagline?.trim() || data.description;
  const metaDescription = truncate(
    needsSummary ? `${baseDescription} Besoins : ${needsSummary}.` : baseDescription,
    155,
  );

  const ngoJsonLd: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: data.name,
    description: data.description,
    ...(data.website_url ? { url: data.website_url } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(logoUrl ? { logo: logoUrl } : {}),
    ...(data.founded_year ? { foundingDate: String(data.founded_year) } : {}),
    ...(data.siren
      ? {
          identifier: {
            "@type": "PropertyValue",
            propertyID: "SIREN",
            value: data.siren,
          },
        }
      : {}),
    areaServed: { "@type": "AdministrativeArea", name: data.departement_name },
    address: {
      "@type": "PostalAddress",
      ...(data.address ? { streetAddress: data.address } : {}),
      addressLocality: data.city,
      ...(data.postal_code ? { postalCode: data.postal_code } : {}),
      addressCountry: "FR",
    },
    ...(storedImages.length > 0 ? { image: storedImages } : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: "Associations",
        item: `${SITE_URL}/associations`,
      },
      { "@type": "ListItem", position: 3, name: data.name, item: canonical },
    ],
  };

  // Besoin mis en avant : le premier qui demande du temps, sinon le don.
  const givesTime = welcomesTime(data);
  const main = mainNeed(data);
  const mainKey = String(main?.need ?? data.needs[0] ?? (data.donation_url ? "dons" : "autre"));
  const askUrl = main?.url || (mainKey === "dons" ? data.donation_url : data.volunteer_url) || data.website_url;
  const askText = main?.summary?.trim() || main?.detail?.trim() || data.tagline?.trim() || "";
  // Un besoin déjà dit en entier dans l'encadré ne se répète pas dessous.
  const shownNeeds = needsDetails.filter(
    (n) =>
      (n.tasks ?? []).length > 0 ||
      (n.detail && n.detail.trim() !== askText) ||
      localActions.some((a) => a.id === `association:${data.slug}:${n.localIndex}`),
  );
  const donationShown = mainKey === "dons" || [askUrl, ...shownNeeds.map((n) => n.url)].includes(data.donation_url);
  const practicalLinks = [
    { kind: "site", label: "Leur site", href: data.website_url },
    { kind: "facebook", label: "Facebook", href: data.facebook_url },
    { kind: "instagram", label: "Instagram", href: data.instagram_url },
    { kind: "adoption", label: "Animaux à adopter", href: data.adoption_url },
    { kind: "dons", label: "Faire un don", href: donationShown ? null : data.donation_url },
  ].flatMap((l) => (l.href ? [{ ...l, href: l.href }] : []));

  const firstSourcePage = photos.find((p) => p.source_page_url)?.source_page_url ?? null;

  const shareText = `${data.name}, ${typeLabel.toLowerCase()} à ${data.city}`;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(canonical);
      toast.success("Lien copié");
    } catch {
      toast.error("Copie impossible");
    }
  };

  return (
    <div className="min-h-screen bg-background pb-16">
      <PageMeta
        title={buildAssociationTitle(data.name, typeLabel, data.city, data.departement_name)}
        description={metaDescription}
        path={`/associations/${data.slug}`}
        canonical={canonical}
        image={ogImage}
        noindex={!indexable}
        jsonLd={[ngoJsonLd, breadcrumbJsonLd, faqPageJsonLd(faqItems)]}
        ready={!isLoading}
      />

      <div className="container mx-auto px-4 py-6 md:py-10 max-w-6xl min-w-0">
        <nav aria-label="Fil d'Ariane" className="mb-4 text-sm text-muted-foreground">
          <Link to="/associations" className="hover:underline">
            Associations
          </Link>
          <span aria-hidden="true"> › </span>
          <span className="text-foreground">{data.name}</span>
        </nav>

        {/* 1. Qui, et ce qu'elle attend */}
        <div className="mb-10 flex flex-col gap-7 md:flex-row md:items-start md:gap-14">
          <header className="min-w-0 flex-1">
            {logoUrl && !logoFailed && (
              <img
                src={logoUrl}
                alt={`Logo de ${data.name}`}
                width={72}
                height={72}
                decoding="async"
                onError={() => setLogoFailed(true)}
                className="mb-4 h-[72px] w-[72px] rounded-2xl bg-white object-contain p-1"
              />
            )}
            <h1 className="font-heading text-[34px] font-bold leading-[1.1] md:text-5xl">{data.name}</h1>
            {data.tagline && (
              <p className="mt-3 max-w-[48ch] text-lg leading-relaxed text-foreground/80">{data.tagline}</p>
            )}
            <p className="mt-3 text-[15px] text-muted-foreground">
              {data.photos_authorized ? "Fiche validée par l'association" : "Fiche rédigée par Guardiens"}, vérifiée le{" "}
              {longFrenchDate(data.verified_at)}.
            </p>
          </header>
          {askText && (
            <section className="w-full rounded-3xl bg-pastel-sage p-6 md:max-w-[460px] md:flex-1" aria-labelledby="association-besoin">
              <h2 id="association-besoin" className="font-heading text-2xl font-semibold leading-tight text-pastel-sage-ink md:text-[28px]">
                {ASK_TITLES[mainKey] ?? ASK_TITLES.autre}
              </h2>
              <p className="mt-3 text-[17px] text-pastel-sage-ink">{askText}</p>
              {askUrl && (
                <>
                  <Button asChild className="mt-4 min-h-[50px] w-full rounded-full text-[17px]">
                    <AssociationExternalLink slug={data.slug} kind={mainKey} href={askUrl}>
                      {associationNeedCtaLabel(mainKey)}
                    </AssociationExternalLink>
                  </Button>
                  <p className="mt-3 text-[15px] text-pastel-sage-ink">{linkPlace(askUrl, mainKey)}</p>
                </>
              )}
            </section>
          )}
        </div>

        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-14">
          <div className="min-w-0 flex-1">

        {/* 2. Ce que l'on y fait, besoin par besoin */}
        {shownNeeds.length > 0 && (
          <section className="mb-10">
            <h2 className="font-heading text-2xl font-semibold leading-tight text-foreground md:text-[28px]">
              {givesTime ? "Ce que vous pouvez y faire" : "Ce dont elle a besoin"}
            </h2>
            <div className="mt-2">
              {shownNeeds.map((need) => (
                <div
                  key={`${need.need}-${need.localIndex}`}
                  id={`besoin-${need.localIndex}`}
                  className="scroll-mt-24 border-b border-border py-4"
                >
                  <h3 className="text-[17px] font-semibold text-foreground">
                    {associationNeedDetailLabel(String(need.need))}
                  </h3>
                  {(need.tasks ?? []).length > 0 && (
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-[17px] text-foreground/80">
                      {(need.tasks ?? []).map((task) => (
                        <li key={task}>{task}</li>
                      ))}
                    </ul>
                  )}
                  {need.detail && need.detail !== askText && (
                    <p className="mt-1.5 text-[17px] leading-relaxed text-foreground/80">{need.detail}</p>
                  )}
                  {localActions.filter(a => a.id === `association:${data.slug}:${need.localIndex}`).map(action => (
                    <div key={action.id} className="mt-3 rounded-lg bg-muted/40 p-3 text-[15px]">
                      <p className="font-semibold">{action.title}</p>
                      <p className="mt-1 text-muted-foreground">{action.city} · {/^\d{4}-\d{2}-\d{2}$/.test(action.when) ? formatDateRangeFr(action.when, null) : action.when} · {action.duration}</p>
                    </div>
                  ))}
                  {need.url && need.url !== askUrl && (
                    <AssociationExternalLink
                      slug={data.slug}
                      kind={String(need.need)}
                      href={need.url}
                      className={linkClass}
                    >
                      {associationNeedCtaLabel(String(need.need))}
                    </AssociationExternalLink>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 3. Chiffres clés */}
        {keyFigures.length > 0 && (
          <section className="mb-8 space-y-3 sm:flex sm:gap-8 sm:space-y-0" aria-label="Quelques chiffres">
            {keyFigures.map((figure, i) => (
              <p key={`${figure.label ?? "figure"}-${i}`} className="flex items-baseline gap-3 sm:block sm:flex-1">
                <span className="shrink-0 font-heading text-2xl font-bold text-foreground">{figure.value}</span>
                <span className="text-[15px] text-muted-foreground sm:mt-1 sm:block">
                  {figure.label}
                  {figure.year ? ` (${figure.year})` : ""}
                  {figure.source_url && (
                    <>
                      {" "}
                      <a href={figure.source_url} target="_blank" rel="noopener" className="py-2 text-primary underline underline-offset-4">
                        source
                      </a>
                    </>
                  )}
                </span>
              </p>
            ))}
          </section>
        )}

        {/* 4. Galerie */}
        {visiblePhotos.length > 0 && (
          <section className="mb-4">
            <div className="grid grid-cols-2 gap-2">
              {photos.map((photo, i) =>
                failedPhotos[i] ? null : (
                  <div
                    key={`${photo.url}-${i}`}
                    className={`aspect-[16/10] w-full overflow-hidden rounded-xl bg-muted ${i === 0 ? "col-span-2" : ""}`}
                  >
                    <img
                      src={photo.url}
                      alt={photo.alt || `${data.name}, ${data.city}`}
                      loading={i === 0 ? undefined : "lazy"}
                      decoding="async"
                      onError={() => setFailedPhotos((prev) => ({ ...prev, [i]: true }))}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ),
              )}
            </div>
            {data.photo_credit && (
              <p className="mt-2 text-xs text-muted-foreground">
                {data.photos_authorized ? (
                  <>Photos : {data.photo_credit}, avec l'accord de l'association.</>
                ) : (
                  <>
                    Photos : {data.photo_credit},{" "}
                    {firstSourcePage ? (
                      <a
                        href={firstSourcePage}
                        target="_blank"
                        rel="noopener"
                        className="underline"
                      >
                        publiées par l'association
                      </a>
                    ) : (
                      <>publiées par l'association</>
                    )}
                    .
                  </>
                )}
              </p>
            )}
          </section>
        )}

        {/* 5. Leur histoire */}
        <section className="mt-8">
          <h2 className="font-heading text-2xl font-semibold leading-tight text-foreground">Leur histoire</h2>
          <p className="mt-2 whitespace-pre-line text-[17px] leading-relaxed text-foreground">
            {data.description}
          </p>
        </section>

        {data.species.length > 0 && (
          <section className="mt-8">
            <h2 className="font-heading text-2xl font-semibold leading-tight text-foreground">Animaux accueillis</h2>
            <ul className="mt-2 list-disc pl-5 text-[17px] text-foreground">
              {data.species.map((s) => (
                <li key={s}>{associationSpeciesLabel(s)}</li>
              ))}
            </ul>
          </section>
        )}

        {/* 6. Pour en savoir plus */}
        {press.length > 0 && (
          <section className="mt-8">
            <h2 className="font-heading text-2xl font-semibold leading-tight text-foreground">Pour en savoir plus</h2>
            <ul className="mt-3 space-y-3">
              {press.map((article, i) => (
                <li key={`${article.url ?? article.title}-${i}`}>
                  <p className="text-xs text-muted-foreground">
                    {article.media}
                    {article.date ? ` · ${longFrenchDate(article.date)}` : ""}
                  </p>
                  {article.url ? (
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener"
                      className="text-[17px] text-primary underline underline-offset-4"
                    >
                      {article.title}
                    </a>
                  ) : (
                    <p className="text-sm text-foreground">{article.title}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

          </div>

          <aside className="w-full shrink-0 lg:w-[340px]">
            {/* 7. En pratique */}
            <h2 className="font-heading text-2xl font-semibold leading-tight text-foreground md:text-[28px]">En pratique</h2>
            <p className="mt-3 text-[17px] text-foreground">
              {data.address ? `${data.address}, ` : ""}
              {data.postal_code ? `${data.postal_code} ` : ""}
              {associationPlaceLabel(data.city, data.departement_name)}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-5">
              {practicalLinks.map((l) => (
                <AssociationExternalLink key={l.kind} slug={data.slug} kind={l.kind} href={l.href} className={linkClass}>
                  {l.label}
                </AssociationExternalLink>
              ))}
              {data.siren && (
                <a
                  href={`https://annuaire-entreprises.data.gouv.fr/entreprise/${data.siren}`}
                  target="_blank"
                  rel="noopener"
                  title={`SIREN ${formatSiren(data.siren)}`}
                  className={linkClass}
                >
                  Association déclarée
                </a>
              )}
            </div>
            <div className="mt-3 max-w-[220px]">
              <ShareMenu
                onWhatsApp={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${canonical}`)}`}
                onFacebook={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonical)}`}
                onCopy={copyLink}
              />
            </div>
          </aside>
        </div>

        {/* 8. Suites : d'autres associations, et la garde */}
        <div className="mt-12 grid gap-10 border-t border-border pt-8 md:grid-cols-[1.4fr_1fr] md:gap-14">
          <NearbyAssociations association={data} />
          <section>
            <h2 className="font-heading text-2xl font-semibold leading-tight text-foreground">
              {!givesTime ? "Vous aimez les animaux\u00a0?" : "Et chez vous, quand vous partez\u00a0?"}
            </h2>
            <p className="mt-2 max-w-[46ch] text-[17px] text-foreground/80">
              {!givesTime
                ? "Sur Guardiens, on garde aussi la maison et les animaux de quelqu'un pendant son absence."
                : "Un gardien du coin peut veiller sur votre maison et vos animaux pendant votre absence."}
            </p>
            <Link
              to={givesTime && data.departement_slug ? `/departement/${data.departement_slug}` : "/annonces"}
              className={`${linkClass} font-semibold`}
            >
              {givesTime && data.departement_slug ? `Voir les gardiens ${departmentIn(data.departement_name)}` : "Voir les annonces de garde"}
            </Link>
          </section>
        </div>

        {/* 9. Questions fréquentes */}
        <AssociationFaq items={faqItems} />

        {/* 10. Pied de fiche */}
        <p className="mt-8 text-xs text-muted-foreground">
          Fiche rédigée à partir des informations publiées par l'association. Une information à corriger :{" "}
          <Link to="/contact" className="underline">
            écrivez-nous
          </Link>
          .
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          <Link to={`/contact?sujet=association&association=${data.slug}`} className="underline">
            Vous êtes cette association ? Mettez à jour votre fiche
          </Link>
        </p>
      </div>
    </div>
  );
}
