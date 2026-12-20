import { useCallback, useState, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { sanitizeUserTitle } from "@/lib/sanitizeTitle";
import { buildOgImageUrl } from "@/lib/ogImage";
import { buildMissionTitle } from "@/lib/seoTitle";
import { Share2, CheckCircle2, ShieldCheck, Eye, Users } from "lucide-react";
import { formatProjetPeriod, formatProjetMonths, formatProjetDay, projetParagraphs, projetDurationLabel, hebergementLabel, projetNatureLabel, savoirFaireLabel, offreLabel, externalRegistrationUrl, projetAccueilHours, projetSections } from "@/lib/projets";
import PageMeta from "@/components/PageMeta";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import ApproximateLocationMap from "@/components/shared/LazyApproximateLocationMap";
import RelatedMissionCard from "@/components/missions/RelatedMissionCard";
import Head from "@/components/seo/Head";
import { avatarImageUrl } from "@/lib/storageImage";
import { missionEntraideCity, useAnimalCareLink } from "@/lib/entraideMissionLinks";
import { resolveExchangeLine } from "@/lib/entraideExchange";
import { ENTRAIDE_COPY } from "@/lib/entraideCopy";
import NeedPaperPanel from "@/components/entraide/NeedPaperPanel";
import AuthorReturnBanner from "@/components/entraide/AuthorReturnBanner";
import MissionQuestions from "@/components/entraide/MissionQuestions";
import { needTitleSizeClass, needWhenLabel } from "@/lib/needVisual";
import { notifiedLine, responsesLine } from "@/lib/missionNotifiedCount";
import { calendarDate } from "@/lib/calendarDate";

// Lot E21 (25/10/2026) : un besoin sans photo montre le panneau gouache de
// sa catégorie (NeedPaperPanel), décision de Jérémie qui remplace la règle du
// 14/10/2026 « aucune image sans photo réelle sur la fiche ».

interface CatMeta {
  label: string;
}

interface MissionLike {
  id: string;
  title: string;
  description?: string | null;
  city?: string | null;
  postal_code?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  category: string;
  status: string;
  created_at: string;
  exchange_offer?: string | null;
  mission_type?: string | null;
  photos?: string[] | null;
  duration_estimate?: string | null;
  date_needed?: string | null;
  end_date?: string | null;
  pet_species?: string | null;
  pet_size?: string | null;
}

interface AuthorLike {
  user_id?: string | null;
  first_name?: string | null;
  avatar_url?: string | null;
  city?: string | null;
  created_at?: string | null;
  identity_verified?: boolean | null;
}

interface RelatedMissionLike {
  id: string;
  title: string;
  description?: string | null;
  city?: string | null;
  category: string;
  created_at: string;
}

interface Props {
  mission: MissionLike;
  author: AuthorLike | null;
  catMeta: CatMeta;
  durationLabel?: string | null;
  relatedMissions: RelatedMissionLike[];
  /** Vrai seulement si les recommandations sont réellement proches (distance calculée). */
  relatedNear?: boolean;
  titlecaseCity: (s?: string | null) => string;
  timeAgoFr: (iso: string) => string;
  memberSinceLong: (iso?: string | null) => string | null;
  onShare: () => void;
  viewCount?: number;
  responsesCount?: number;
  noindex?: boolean;
  /** Adresse de référence explicite (projets : /projets/{slug}). */
  canonical?: string;
  /** Branche projet seulement : action de candidature d'un membre connecté. */
  onApply?: () => void;
  /** Branche projet seulement : la candidature est déjà partie. */
  hasApplied?: boolean;
  /** Branche projet seulement : envoi en cours. */
  applying?: boolean;
  /** Branche projet seulement : contenu du message de candidature. */
  applyMessage?: string;
  onApplyMessageChange?: (value: string) => void;
  /**
   * Branche projet seulement (lot X2) : liste des candidatures, posée par
   * ProjetDetail quand le visiteur connecté porte le projet. L'encadré
   * latéral renvoie alors vers cette liste au lieu d'inviter à candidater.
   */
  ownerPanel?: ReactNode;
  /** Ancre de la liste du porteur, pour le lien de l'encadré latéral. */
  ownerPanelAnchor?: string;
  /**
   * Lot E18 : jeton « Je peux » de l'email aux aidants (?t=). Présent, le
   * bouton « Je peux » mène à la page jeton, sans connexion.
   */
  canHelpToken?: string | null;
  /** Lot E18 : ligne « ce que je propose volontiers » de l'auteur (repli de « En retour »). */
  helpsWith?: string | null;
  /** Lot E21 : personnes prévenues par les vagues (mission_notified_count). */
  notifiedCount?: number | null;
}


const PublicMissionView = ({
  mission,
  author,
  catMeta,
  durationLabel,
  relatedMissions,
  relatedNear = false,
  titlecaseCity,
  timeAgoFr,
  memberSinceLong,
  onShare,
  viewCount = 0,
  responsesCount = 0,
  noindex = false,
  canonical,
  onApply,
  hasApplied = false,
  applying = false,
  applyMessage = "",
  onApplyMessageChange,
  ownerPanel,
  ownerPanelAnchor = "candidatures",
  canHelpToken = null,
  helpsWith = null,
  notifiedCount = null,
}: Props) => {
  const { t } = useTranslation();
  const heroImage = mission.photos?.[0] || null;
  const cityLabel = titlecaseCity(mission.city) || "France";
  // Lot E24 : le pré-rendu attend le bloc Questions (chargé après la fiche).
  const [questionsReady, setQuestionsReady] = useState(mission.mission_type === "offre");
  const onQuestionsLoaded = useCallback(() => setQuestionsReady(true), []);
  const redirect = `/petites-missions/${(mission as any).slug || mission.id}`;
  // Rétro-sanitize : les annonces créées avant la sanitize à la source
  // conservent des titres en minuscules ou avec fautes ("chez soit").
  const displayTitle = sanitizeUserTitle(mission.title) || mission.title;
  // Lot SEO-META1b : sans photo, image de partage générée (og-page) au lieu de
  // l'image par défaut de l'accueil, que PageMeta posait quand `image` était absent.
  const ogImageCoupDeMain =
    mission.photos?.[0] ||
    buildOgImageUrl({ title: displayTitle, subtitle: `Coup de main à ${cityLabel}`, kind: "mission" });
  const ogImageProjet =
    mission.photos?.[0] ||
    buildOgImageUrl({ title: displayTitle, subtitle: `Projet participatif à ${cityLabel}`, kind: "generic" });
  const authorFirstName = author?.first_name
    ? author.first_name.charAt(0).toUpperCase() + author.first_name.slice(1).toLowerCase()
    : null;
  // Lot SEO-E : page ville d'entraide du rayon et lien garde des fiches animaux.
  const entraideCity = missionEntraideCity(mission);
  const animalCare = useAnimalCareLink(mission, cityLabel);

  // Lot E18 : « Je peux » mène à la page jeton quand la personne vient de
  // l'email aux aidants, sinon à l'inscription puis à la fiche.
  const canHelpHref = canHelpToken
    ? `/entraide/je-peux?t=${encodeURIComponent(canHelpToken)}`
    : `/inscription?redirect=${encodeURIComponent(redirect)}`;
  const exchangeLine = resolveExchangeLine({ exchangeOffer: mission.exchange_offer, helpsWith, firstName: authorFirstName });

  // Meta description contextuelle : on privilégie la vraie description,
  // sinon on fabrique une phrase spécifique (ville + catégorie + contrepartie)
  // pour éviter la meta boilerplate de la landing.
  const metaDescription = (() => {
    const raw = mission.description?.trim();
    if (raw && raw.length >= 60) return raw.slice(0, 155);
    const parts = [
      `${catMeta.label} à ${cityLabel}`,
      exchangeLine.kind !== "fixed" ? t("mission_detail.meta_exchange", { offer: exchangeLine.text }) : null,
      t("mission_detail.meta_fallback"),
    ].filter(Boolean);
    return parts.join(". ").slice(0, 155);
  })();

  // Lot E21 (avis 17) : la taille du titre suit la longueur du titre, jamais
  // celle de la description.
  const h1Class = `font-heading ${needTitleSizeClass(displayTitle)} font-bold leading-[1.2] mb-6 text-foreground break-words [text-wrap:balance]`;

  // ─── Projet participatif ───
  // Même ossature (grille 12, article 8, aside 4 collant, rayons 2rem, JSON-LD
  // WebPage non marchand), ordre narratif propre au projet : le lieu d'abord,
  // le porteur, le projet, ce que l'on apprend, ce qui est proposé, le cadre.
  if (mission.category === "projet") {
    const p = mission as any;
    const projetPhotos: string[] = Array.isArray(mission.photos) ? mission.photos.filter(Boolean) : [];
    const period = formatProjetMonths(p.mois_accueil) || formatProjetDay(mission.date_needed, mission.end_date) || formatProjetPeriod(mission.date_needed, mission.end_date);
    const projetDuration = projetDurationLabel(mission.duration_estimate);
    const hebergement = hebergementLabel(p.hebergement);
    const natureLabel = projetNatureLabel(p.nature_projet);
    const transmisLabels: string[] = (Array.isArray(p.savoir_faire_transmis) ? p.savoir_faire_transmis : [])
      .map((k: string) => savoirFaireLabel(k))
      .filter(Boolean) as string[];
    const attendusLabels: string[] = (Array.isArray(p.savoir_faire_attendus) ? p.savoir_faire_attendus : [])
      .map((k: string) => savoirFaireLabel(k))
      .filter(Boolean) as string[];
    // Ce qui est proposé : plus aucune carte en dur, la liste suit les données.
    const offreItems: string[] = [
      hebergement,
      p.repas ? "Les repas sont partagés sur place" : null,
      ...(Array.isArray(p.offre) ? p.offre.map((k: string) => offreLabel(k)) : []),
    ].filter(Boolean) as string[];
    const projetRedirect = `/projets/${p.slug || mission.id}`;
    const metaLine = [cityLabel, period, projetDuration].filter(Boolean).join(" · ");
    const registrationUrl = externalRegistrationUrl(mission.description);
    // Même règle pour le bouton mobile et l'encadré : un projet fermé
    // (candidatures closes ou statut autre que ouvert) n'invite plus à s'inscrire.
    const registrationOpen = Boolean(registrationUrl) && p.accepting_applications !== false && mission.status === "open";
    const accueilHours = projetAccueilHours(mission.description);
    const accueilLabel = accueilHours.length > 0
      ? `Accueil à ${accueilHours.length === 1 ? accueilHours[0] : `${accueilHours.slice(0, -1).join(", ")} ou ${accueilHours[accueilHours.length - 1]}`}`
      : null;
    const sections = projetSections(mission.description);
    const placeLabel = sections?.Lieu?.replace(/\.$/, "") || cityLabel;
    const dayLabel = formatProjetDay(mission.date_needed, mission.end_date) || period;
    const renderLinks = (para: string) => para.split(/(https:\/\/[^\s<>"')]+)/g).map((part, j) =>
      /^https:\/\//.test(part) ? (
        <a key={j} href={part} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4 break-all">
          {part}
        </a>
      ) : part,
    );
    const rubriques: Array<[string, string | undefined]> = sections
      ? [["Ce qu'on va faire", sections["Ce qu'on va faire"]], ["Qui peut participer", sections["Qui peut participer"]], ["Informations pratiques", sections["Informations pratiques"]]]
      : [];

    return (
      <div className="min-h-screen bg-background text-foreground animate-fade-in">
        <PageMeta
          title={buildMissionTitle(displayTitle, mission.city, { label: "projet participatif", separator: ", " })}
          description={metaDescription}
          image={ogImageProjet}
          noindex={noindex}
          canonical={canonical}
        />
        <Head>
          <script type="application/ld+json">{JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: displayTitle,
            description: mission.description?.slice(0, 300) || metaDescription,
            inLanguage: "fr-FR",
            about: { "@type": "Thing", name: "Projet participatif" },
            contentLocation: { "@type": "Place", name: cityLabel },
            datePublished: mission.created_at,
          })}</script>
        </Head>

        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="mb-8">
            <PageBreadcrumb
              items={[
                { label: "Projets participatifs", href: "/projets" },
                { label: displayTitle },
              ]}
            />
          </div>

          {ownerPanel}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <article className="lg:col-span-8 min-w-0 space-y-[52px]">
              {/* 1. Le lieu et le projet */}
              <header>
                <p className="inline-flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-terra mb-4">
                  <span className="inline-block h-px w-5 bg-terra" aria-hidden />
                  Projet participatif
                  {natureLabel && (
                    <span className="rounded-full border border-terra/30 bg-terra/10 px-3 py-1 normal-case tracking-normal text-[12px] font-semibold text-foreground">
                      {natureLabel}
                    </span>
                  )}
                </p>
                <h1 className="font-heading text-[2rem] lg:text-[2.5rem] font-bold leading-tight mb-3 text-foreground break-words">
                  {displayTitle}
                </h1>
                {sections?.["En bref"] ? (
                  <p className="text-lg leading-relaxed text-foreground/85 max-w-2xl">{sections["En bref"]}</p>
                ) : (
                  metaLine && <p className="text-base text-muted-foreground">{metaLine}</p>
                )}
                {(dayLabel || placeLabel || accueilLabel) && (
                  <dl className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[["Quand", dayLabel], ["Où", placeLabel], ["Accueil", accueilLabel?.replace(/^Accueil à /, "")]].filter(([, v]) => v).map(([k, v]) => (
                      <div key={k} className="rounded-2xl border border-border bg-card px-4 py-3">
                        <dt className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{k}</dt>
                        <dd className="mt-1 text-base font-semibold text-foreground">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {registrationOpen && (
                  <div className="mt-5 lg:hidden">
                    <Button asChild className="w-full h-auto py-4 rounded-full font-bold text-base whitespace-normal">
                      <a href={registrationUrl ?? undefined} target="_blank" rel="noopener noreferrer">S'inscrire au chantier</a>
                    </Button>
                    <p className="mt-2 text-center text-xs text-muted-foreground">Sur le formulaire de l'organisateur</p>
                  </div>
                )}
              </header>

              {/* 2. La galerie : le lieu décide de venir, il passe avant la tâche.
                  Image entière (contain) : une affiche ou une photo verticale
                  ne doit pas être rognée. */}
              {/* 3. Le porteur du projet */}
              {author && (
                <section className="flex items-center gap-5">
                  {author.avatar_url ? (
                    <img
                      src={avatarImageUrl(author.avatar_url, 64)}
                      alt={authorFirstName || "Le porteur du projet"}
                      className="w-16 h-16 rounded-full object-cover border-2 border-background shadow-sm"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center font-heading text-xl font-bold text-foreground">
                      {authorFirstName?.charAt(0) || "?"}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-lg font-semibold text-foreground">
                      {registrationUrl
                        ? (authorFirstName ? `Annonce publiée par ${authorFirstName}` : "Annonce publiée par un membre")
                        : (authorFirstName ? `${authorFirstName} porte ce projet` : "Un membre porte ce projet")}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {[memberSinceLong(author.created_at), titlecaseCity(author.city) || null].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </section>
              )}

              {/* 4. Le projet : rubriques écrites par l'auteur, sinon paragraphes */}
              {rubriques.some(([, body]) => body) ? (
                rubriques.filter(([, body]) => body).map(([title, body]) => (
                  <section key={title}>
                    <h2 className="font-heading text-2xl font-bold mb-3 text-foreground">{title}</h2>
                    <p className="text-base md:text-lg leading-relaxed text-foreground/85 break-words">{renderLinks(body!)}</p>
                  </section>
                ))
              ) : mission.description && (
                <section>
                  <h2 className="font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground">Le projet</h2>
                  <div className="space-y-4 text-base md:text-lg leading-relaxed text-foreground/85">
                    {projetParagraphs(mission.description).map((para, i) => (
                      <p key={i} className="whitespace-pre-line break-words">{renderLinks(para)}</p>
                    ))}
                  </div>
                </section>
              )}

              {projetPhotos.length > 0 && (
                <section>
                  <a
                    href={projetPhotos[0]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block max-w-full rounded-[1.5rem] border border-border bg-muted p-3"
                  >
                    <img
                      src={projetPhotos[0]}
                      alt={registrationUrl ? "Affiche du chantier" : "Visuel du projet"}
                      className="mx-auto block h-auto max-h-[280px] lg:max-h-[380px] w-auto max-w-full object-contain"
                      loading="eager"
                    />
                  </a>
                  <p className="mt-2 text-sm">
                    <a href={projetPhotos[0]} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">
                      Voir l'image en grand
                    </a>
                  </p>
                  {projetPhotos.length > 1 && (
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      {projetPhotos.slice(1).map((src) => (
                        <img key={src} src={src} alt="" className="w-full aspect-[4/3] object-cover rounded-2xl border border-border" loading="lazy" />
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* 5. Ce que vous allez apprendre */}
              {(transmisLabels.length > 0 || p.ce_que_vous_apprendrez) && (
                <section className="rounded-[2rem] border border-terra/25 bg-terra/[0.06] p-8 md:p-10">
                  <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4 text-foreground">
                    Ce que vous allez apprendre
                  </h2>
                  {transmisLabels.length > 0 && (
                    <ul className="flex flex-wrap gap-2 mb-5">
                      {transmisLabels.map((label) => (
                        <li
                          key={label}
                          className="rounded-full border border-terra/30 bg-background px-4 py-2 text-sm font-medium text-foreground"
                        >
                          {label}
                        </li>
                      ))}
                    </ul>
                  )}
                  {p.ce_que_vous_apprendrez && (
                    <div className="text-lg leading-relaxed text-foreground/85 whitespace-pre-wrap">
                      {p.ce_que_vous_apprendrez}
                    </div>
                  )}
                </section>
              )}

              {/* 6. Pour participer (candidature Guardiens) */}
              {!registrationUrl && <section>
                <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4 text-foreground">Pour participer</h2>
                {registrationUrl ? (
                  <p className="text-base md:text-lg leading-relaxed text-foreground/85">
                    L'inscription se fait sur le formulaire indiqué par l'organisation, avec le bouton « S'inscrire sur le formulaire ».
                  </p>
                ) : attendusLabels.length === 0 ? (
                  <p className="text-lg leading-relaxed text-foreground/85">
                    Aucun prérequis, tout s'apprend sur place
                  </p>
                ) : (
                  <>
                    <p className="text-lg leading-relaxed text-foreground/85 mb-4">Il faut savoir faire</p>
                    <ul className="flex flex-wrap gap-2">
                      {attendusLabels.map((label) => (
                        <li
                          key={label}
                          className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground"
                        >
                          {label}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>}

              {/* 7. Ce qui est proposé, strictement ce qui a été déclaré */}
              {offreItems.length > 0 && (
                <section>
                  <h2 className="font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground">Ce qui est proposé</h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {offreItems.map((label) => (
                      <li key={label} className="rounded-2xl border border-border bg-card p-5">
                        <p className="text-sm font-semibold text-foreground">{label}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* 7. Le cadre */}
              <section className="rounded-[2rem] border border-border bg-muted/50 p-8 md:p-10 space-y-3">
                <h2 className="font-heading text-2xl font-bold text-foreground">Le cadre</h2>
                {registrationUrl ? (
                  <p className="text-base leading-relaxed text-foreground/85">
                    Guardiens relaie cette annonce publiée par un membre. Les informations ci-dessus sont celles déclarées dans l'annonce, et l'organisation du chantier gère l'accueil et les inscriptions.
                  </p>
                ) : (
                  <>
                    <p className="text-base leading-relaxed text-foreground/85">
                      La participation est libre : chaque participant vient pour apprendre et donner un coup de main.
                    </p>
                    <p className="text-base leading-relaxed text-foreground/85">
                      Les échanges se font en temps et en savoir-faire, dans les deux sens.
                    </p>
                    <p className="text-base leading-relaxed text-foreground/85">
                      Le porteur du projet accueille chez lui, il reste responsable de son chantier et de sa sécurité.
                    </p>
                  </>
                )}
                <Link
                  to="/actualites/chantier-participatif-projet-collectif-cadre-legal"
                  className="inline-block text-sm font-semibold text-primary underline underline-offset-4"
                >
                  Lire le cadre légal du chantier participatif
                </Link>
              </section>
            </article>

            <aside className="lg:col-span-4 lg:sticky lg:top-8 space-y-6">
              <div className="bg-card p-8 rounded-[2rem] shadow-xl shadow-foreground/5 border border-border">
                <div className="mb-8 space-y-4">
                  {period && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Période</p>
                      <p className="text-base font-semibold text-foreground">{period}</p>
                    </div>
                  )}
                  {projetDuration && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Durée</p>
                      <p className="text-base font-semibold text-foreground">{projetDuration}</p>
                    </div>
                  )}
                  {accueilHours.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Horaires d'accueil</p>
                      <p className="text-base font-semibold text-foreground">{accueilHours.join(" ou ")}</p>
                    </div>
                  )}
                  {mission.city && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Lieu</p>
                      <p className="text-base font-semibold text-foreground">{placeLabel}</p>
                    </div>
                  )}
                  {!registrationUrl && typeof p.max_participants === "number" && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Places</p>
                      <p className="text-base font-semibold text-foreground">
                        {p.max_participants} participants au maximum
                      </p>
                    </div>
                  )}
                </div>

                {ownerPanel ? (
                  <div className="space-y-3" data-testid="projet-owner-aside">
                    <p className="text-sm text-foreground/85 leading-relaxed">
                      Vous portez ce projet. Les candidatures reçues sont listées en haut de la page.
                    </p>
                    <Button asChild variant="outline" className="w-full rounded-full font-semibold">
                      <a href={`#${ownerPanelAnchor}`}>Voir les candidatures</a>
                    </Button>
                  </div>
                ) : registrationOpen ? (
                  <div className="space-y-3">
                    <Button asChild className="w-full h-auto py-4 rounded-full font-bold text-base whitespace-normal shadow-lg shadow-primary/20">
                      <a href={registrationUrl ?? undefined} target="_blank" rel="noopener noreferrer">
                        S'inscrire au chantier
                      </a>
                    </Button>
                    <p className="text-xs text-center text-muted-foreground px-2 leading-relaxed">
                      Sur le formulaire de l'organisateur, hors de Guardiens.
                    </p>
                  </div>
                ) : registrationUrl || p.accepting_applications === false ? (
                  <p className="rounded-2xl border border-border bg-muted/60 px-4 py-4 text-center text-sm text-foreground">
                    Ce projet a fermé ses candidatures.
                  </p>
                ) : onApply ? (
                  hasApplied ? (
                    <div className="rounded-full border border-primary/30 bg-primary/10 px-4 py-4 text-center text-sm font-semibold text-foreground">
                      Votre candidature est partie
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <label htmlFor="projet-apply-message" className="block text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        Votre message
                      </label>
                      <Textarea
                        id="projet-apply-message"
                        value={applyMessage}
                        onChange={(e) => onApplyMessageChange?.(e.target.value)}
                        rows={4}
                        placeholder="Dites en quelques mots ce que vous venez chercher et ce que vous pouvez apporter sur place."
                        className="rounded-2xl"
                      />
                      <Button
                        type="button"
                        onClick={onApply}
                        disabled={applying}
                        className="w-full py-6 rounded-full font-bold text-base shadow-lg shadow-primary/20"
                      >
                        {applying ? "Envoi en cours" : "Participer à ce projet"}
                      </Button>
                    </div>
                  )
                ) : (
                  <Link to={`/inscription?redirect=${encodeURIComponent(projetRedirect)}`} className="block">
                    <Button className="w-full py-6 rounded-full font-bold text-base shadow-lg shadow-primary/20">
                      Participer à ce projet
                    </Button>
                  </Link>
                )}
                {!ownerPanel && !registrationUrl && !hasApplied && p.accepting_applications !== false && (
                  <p className="mt-5 text-xs text-center text-muted-foreground px-2 leading-relaxed">
                    Votre message part directement au porteur du projet.
                  </p>
                )}

              </div>

              <div className="bg-card rounded-[2rem] overflow-hidden shadow-sm border border-border">
                <ApproximateLocationMap
                  city={mission.city}
                  postalCode={mission.postal_code}
                  lat={mission.latitude}
                  lng={mission.longitude}
                  className="h-40"
                />
                <div className="p-4">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {registrationUrl
                      ? "Localisation approximative. Le lieu exact et l'accueil sont précisés par l'organisateur."
                      : t("mission_detail.location_note")}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="min-h-screen bg-background text-foreground animate-fade-in">
      <PageMeta
        title={buildMissionTitle(displayTitle, mission.city)}
        description={metaDescription}
        image={ogImageCoupDeMain}
        noindex={noindex}
        ready={animalCare.ready && questionsReady}
      />
      <Head>
        {/* Balisage non marchand : une annonce d'entraide n'est ni un service
            commercial ni une offre, elle ne porte donc ni Offer, ni prix, ni
            provider Organization. */}
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: displayTitle,
          description: mission.description?.slice(0, 300) || metaDescription,
          inLanguage: "fr-FR",
          about: { "@type": "Thing", name: catMeta.label },
          contentLocation: { "@type": "Place", name: cityLabel },
          datePublished: mission.created_at,
        })}</script>
      </Head>

      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Lot E23 : auteur arrivé d'un email sans session. */}
        <AuthorReturnBanner redirect={redirect} />
        {/* Breadcrumb (avec maillon ville pour le SEO local) */}
        <div className="mb-8">
          <PageBreadcrumb
            items={[
              { label: t("mission_detail.breadcrumb"), href: "/petites-missions" },
              ...(entraideCity
                ? [{ label: entraideCity.name, href: `/petites-missions/${entraideCity.slug}` }]
                : mission.city
                  ? [{ label: cityLabel, href: `/petites-missions?city=${encodeURIComponent(mission.city)}` }]
                  : []),
              { label: displayTitle },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* ── COLONNE PRINCIPALE ── */}
          <article className="lg:col-span-8 min-w-0">
            <header className="mb-10">
              <div className="flex items-center gap-3 mb-6 flex-wrap">
                {/* Lot E21 : eyebrow de la charte à la place de la pastille catégorie. */}
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-terra" data-testid="need-eyebrow">
                  <span className="inline-block h-px w-5 bg-terra" aria-hidden />
                  {mission.mission_type === "offre" ? catMeta.label : `Coup de main · ${cityLabel}`}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onShare}
                  className="gap-1.5 rounded-full ml-auto"
                  aria-label={t("mission_detail.share_aria")}
                >
                  <Share2 className="h-3.5 w-3.5" /> {t("mission_detail.share")}
                </Button>
              </div>
              <h1 className={h1Class}>{displayTitle}</h1>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-base text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-foreground/30" />
                  <span>{cityLabel}{mission.postal_code ? ` (${mission.postal_code.slice(0, 2)})` : ""}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-foreground/30" />
                  <span>{t("mission_detail.published_ago", { ago: timeAgoFr(mission.created_at) })}</span>
                </div>
                {durationLabel && (
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-foreground/30" />
                    <span>{durationLabel}</span>
                  </div>
                )}
              </div>
              {/* Preuve sociale légère */}
              {(viewCount > 0 || responsesCount > 0) && (
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  {viewCount > 0 && (
                    <span className="inline-flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5" />
                      {t("mission_detail.views", { count: viewCount })}
                    </span>
                  )}
                  {responsesCount > 0 && (
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      {t("mission_detail.offers", { count: responsesCount })}
                    </span>
                  )}
                </div>
              )}
            </header>

            {/* Image principale : la photo réelle, sinon le panneau gouache. */}
            {!heroImage && (
              <NeedPaperPanel
                className="mb-12"
                category={mission.category}
                title={mission.title}
                description={mission.description}
                city={cityLabel}
              />
            )}
            {heroImage && (
              <div className="mb-12 rounded-card overflow-hidden shadow-2xl shadow-foreground/10 bg-muted">
                <img
                  src={heroImage}
                  alt={t("mission_detail.photo_alt", { title: displayTitle })}
                  className="w-full aspect-video object-cover"
                  loading="eager"
                  {...({ fetchpriority: "high" } as any)}
                  width={1200}
                  height={675}
                />
              </div>
            )}

            <div className="max-w-2xl space-y-10">
              {/* Auteur */}
              {author && (() => {
                const AuthorInner = (
                  <>
                    <div className="shrink-0">
                      {author.avatar_url ? (
                        <img
                          src={avatarImageUrl(author.avatar_url, 64)}
                          alt={authorFirstName || t("mission_detail.author_alt")}
                          className="w-16 h-16 rounded-full object-cover border-2 border-background shadow-sm"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center font-heading text-xl font-bold text-foreground">
                          {authorFirstName?.charAt(0) || "?"}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-lg font-semibold text-foreground flex items-center gap-2 flex-wrap">
                        {mission.mission_type === "offre"
                          ? t("mission_detail.proposed_by", { name: authorFirstName || t("mission_detail.a_member") })
                          : t("mission_detail.asked_by", { name: authorFirstName || t("mission_detail.a_member") })}
                        {author.identity_verified && (
                          <span
                            className="inline-flex items-center gap-1 text-xs font-medium text-success bg-success-soft px-2 py-0.5 rounded-full"
                            title={t("mission_detail.identity_verified_title")}
                          >
                            <ShieldCheck className="h-3 w-3" />
                            {t("mission_detail.identity_verified")}
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {[
                          memberSinceLong(author.created_at),
                          titlecaseCity(author.city) || null,
                        ].filter(Boolean).join(" · ")}
                      </p>
                      {author.user_id && (
                        <p className="text-xs text-primary font-medium mt-1 group-hover:underline">
                          {t("mission_detail.see_profile")}
                        </p>
                      )}
                    </div>
                  </>
                );
                return author.user_id ? (
                  <Link
                    to={`/gardiens/${author.user_id}`}
                    className="group flex items-center gap-5 pb-8 border-b border-border hover:opacity-90 transition-opacity"
                  >
                    {AuthorInner}
                  </Link>
                ) : (
                  <div className="flex items-center gap-5 pb-8 border-b border-border">
                    {AuthorInner}
                  </div>
                );
              })()}

              {/* Lot E21 : blocs « Quand » et « Durée ». */}
              {mission.mission_type !== "offre" && (
                <dl className="grid grid-cols-2 gap-2.5" data-testid="need-facts">
                  <div className="rounded-field border border-border bg-card px-3 py-2.5">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quand</dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-foreground">{needWhenLabel(mission.date_needed, mission.end_date)}</dd>
                  </div>
                  <div className="rounded-field border border-border bg-card px-3 py-2.5">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Durée</dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-foreground">{durationLabel || "À convenir ensemble"}</dd>
                  </div>
                </dl>
              )}

              {/* Description */}
              <section>
                <h2 className="font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground">
                  {mission.mission_type === "offre" ? "Le coup de main proposé" : t("mission_detail.mission_h2")}
                </h2>
                <div className="space-y-5 text-lg leading-relaxed text-foreground/85 whitespace-pre-wrap">
                  {mission.description}
                </div>
              </section>

              {animalCare.link && (
                <p className="text-base">
                  <Link
                    to={animalCare.link.href}
                    data-testid="animal-care-link"
                    className="font-semibold text-primary underline underline-offset-4"
                  >
                    {animalCare.link.label}
                  </Link>
                </p>
              )}
              {/* En retour (lot E18) : une seule fois, la ligne de l'auteur,
                  sinon sa ligne « ce que je propose volontiers », sinon la
                  phrase fixe en corps normal, sans guillemets. */}
              {mission.mission_type !== "offre" && (exchangeLine.kind === "fixed" ? (
                <p className="text-base leading-relaxed text-foreground/85" data-testid="mission-exchange-line">{exchangeLine.text}</p>
              ) : (
                <aside className="rounded-card bg-terra-soft px-4 py-3.5 space-y-1" data-testid="mission-exchange-line">
                  <p className="text-xs font-semibold uppercase tracking-wider text-terra">{exchangeLine.label}</p>
                  <p className="font-heading text-lg leading-snug text-foreground">{exchangeLine.text}</p>
                </aside>
              ))}

              {/* Lot E24 : questions publiques, dès la première. */}
              {mission.mission_type !== "offre" && (
                <MissionQuestions
                  missionId={mission.id}
                  authorFirstName={authorFirstName ?? null}
                  needTitle={displayTitle}
                  userId={null}
                  isAuthor={false}
                  isOpen={mission.status === "open"}
                  loginRedirect={redirect}
                  onLoaded={onQuestionsLoaded}
                />
              )}
            </div>
          </article>

          {/* ── SIDEBAR ── */}
          <aside className="lg:col-span-4 lg:sticky lg:top-8 space-y-6">
            {/* CTA conversion */}
            <div className="bg-card p-8 rounded-card shadow-xl shadow-foreground/5 border border-border">
              <div className="mb-8 space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    {t("mission_detail.status")}
                  </p>
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-success">
                    <span className="w-2 h-2 rounded-full bg-success" />
                    {mission.status === "open" ? t("mission_detail.status_open") : t("mission_detail.status_closed")}
                  </span>
                </div>
                {durationLabel && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                      {t("mission_detail.availability")}
                    </p>
                    <p className="text-base font-semibold text-foreground">{durationLabel}</p>
                  </div>
                )}
                {(mission.date_needed || mission.end_date) && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                      {t("mission_detail.period")}
                    </p>
                    <p className="text-base font-semibold text-foreground">
                      {mission.date_needed
                        ? calendarDate(mission.date_needed).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })
                        : t("mission_detail.asap")}
                      {mission.end_date
                        ? ` → ${calendarDate(mission.end_date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}`
                        : ""}
                    </p>
                  </div>
                )}
                {mission.category === "animals" && (mission.pet_species || mission.pet_size) && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                      {t("mission_detail.animal")}
                    </p>
                    <p className="text-base font-semibold text-foreground capitalize">
                      {[mission.pet_species, mission.pet_size].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                )}
              </div>

              {/* Sur téléphone, la barre basse porte le seul bouton plein (lot E21). */}
              <Link to={canHelpHref} className="hidden lg:block">
                <Button className="w-full py-6 rounded-full font-bold text-base shadow-lg shadow-primary/20">
                  {mission.mission_type === "offre" ? t("mission_detail.cta_help") : ENTRAIDE_COPY.canHelp}
                </Button>
              </Link>

              <p className="mt-5 text-xs text-center text-muted-foreground px-2 leading-relaxed">
                {t("mission_detail.signup_2min")}
              </p>

              <div className="mt-6 pt-6 border-t border-border space-y-2">
                <p className="text-xs text-center text-muted-foreground">{t("mission_detail.already_member")}</p>
                <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className="block">
                  <Button variant="outline" className="w-full rounded-full">
                    {t("mission_detail.login")}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Localisation approximative */}
            <div className="bg-card rounded-card overflow-hidden shadow-sm border border-border">
              <ApproximateLocationMap
                city={mission.city}
                postalCode={mission.postal_code}
                lat={mission.latitude}
                lng={mission.longitude}
                className="h-40"
              />
              <div className="p-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {t("mission_detail.location_note")}
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Recommandations */}
        {relatedMissions.length > 0 && (
          <section className="mt-24 md:mt-32 pt-16 border-t border-border">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
              <div>
                {relatedNear ? (
                  <>
                    <h2 className="font-heading text-3xl md:text-4xl font-bold mb-2">{t("mission_detail.related_title")}</h2>
                    <p className="text-muted-foreground text-lg">
                      {t("mission_detail.related_sub", { city: cityLabel })}
                    </p>
                  </>
                ) : (
                  <h2 className="font-heading text-3xl md:text-4xl font-bold mb-2">D'autres coups de main sur Guardiens</h2>
                )}
              </div>
              <Link
                to="/petites-missions"
                className="font-bold text-sm border-b-2 border-foreground pb-1 hover:opacity-70 transition-opacity self-start md:self-auto"
              >
                {t("mission_detail.browse_all")}
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {relatedMissions.slice(0, 3).map((rm: any) => (
                <RelatedMissionCard
                  key={rm.id}
                  to={`/petites-missions/${rm.slug || rm.id}`}
                  photo={Array.isArray(rm.photos) ? rm.photos[0] : null}
                  category={rm.category}
                  title={sanitizeUserTitle(rm.title) || rm.title}
                  description={rm.description ?? null}
                  city={titlecaseCity(rm.city)}
                  timeAgo={timeAgoFr(rm.created_at)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Pourquoi rejoindre, réassurance bas de page */}
        {/* Lot E21 : bloc final sur papier clair, boutons en contour (un seul bouton plein par écran). */}
        <section className="mt-24 md:mt-28 bg-hero-paper text-foreground rounded-card border border-border p-8 md:p-14">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="font-heading text-3xl md:text-4xl font-bold">
              {t("mission_detail.cta_title")}
            </h2>
            <p className="text-lg text-foreground/85 leading-relaxed">
              {t("mission_detail.cta_body")}
            </p>
            <div className="flex flex-wrap gap-3 justify-center pt-2">
              <Link to={`/inscription?redirect=${encodeURIComponent(redirect)}`}>
                <Button size="lg" variant="outline" className="rounded-full font-bold border-primary text-primary">
                  {t("mission_detail.cta_signup")}
                </Button>
              </Link>
              <Link to={`/login?redirect=${encodeURIComponent(redirect)}`}>
                <Button size="lg" variant="ghost" className="rounded-full font-bold">
                  {t("mission_detail.login")}
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-5 pt-4 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" /> {t("mission_detail.no_card")}
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" /> {t("mission_detail.two_minutes")}
              </span>
            </div>
          </div>
        </section>
      </div>

      <div className="lg:hidden h-20" aria-hidden />
    </div>
      {/* CTA sticky mobile : facilite la conversion sur téléphone où la
          sidebar n'est plus visible en scrollant. Caché en lg+. */}
      <div className="lg:hidden fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur px-4 py-3 shadow-[0_-8px_20px_-12px_hsl(var(--foreground)/0.15)]">
        <div className="flex items-center gap-3">
          {notifiedLine(notifiedCount) && (
            <div className="flex min-w-0 flex-1 flex-col" data-testid="mission-notified-line">
              <span className="text-sm font-semibold text-foreground">{notifiedLine(notifiedCount)}</span>
              <span className="text-sm text-muted-foreground">{responsesLine(responsesCount)}</span>
            </div>
          )}
          <Link to={canHelpHref} className={notifiedLine(notifiedCount) ? "shrink-0" : "block w-full"}>
            <Button className={`${notifiedLine(notifiedCount) ? "px-7" : "w-full"} min-h-12 rounded-full font-bold text-base`}>
              {mission.mission_type === "offre" ? t("mission_detail.sticky_cta") : ENTRAIDE_COPY.canHelp}
            </Button>
          </Link>
        </div>
      </div>
      {/* Réserve d'espace pour éviter que la sticky masque le footer sur mobile. */}
    </>
  );
};

export default PublicMissionView;
