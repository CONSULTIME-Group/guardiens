import { openCookiePreferences } from "@/lib/cookieConsent";
import React from "react";
import { Link } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/react";
import { useInAppShell } from "./AppShellContext";
import { useAuth } from "@/contexts/AuthContext";
import { PRESS_ARTICLE_URL } from "@/data/siteConstants";
import { LE_PROGRES_LOGO } from "@/assets/pressLogos";
import { SOCIAL_LINKS } from "@/data/socialLinks";
import { SocialIcon } from "@/components/share/SocialIcon";
import { trackEvent } from "@/lib/analytics";

import { Snowdrift, SnowLayer } from "@/components/season/HeroSnow";
import { currentDressing } from "@/lib/seasonDressing";

interface FooterLink {
  to: string;
  label: string;
  /** Nom du lieu, écrit plus fort que le reste du lien. */
  place?: string;
}

/**
 * Lot PIED2 (28/12/2026, maquette « Pied de page » validée par Jérémie le 27/12) : un lien reste
 * s'il est obligatoire, s'il rassure, ou s'il pousse une page que Google montre déjà.
 */
const OWNER_LINKS: FooterLink[] = [
  { to: "/house-sitting", label: "Garde et gardiennage de maison" },
  { to: "/actualites/confier-sa-maison-absence-risques", label: "Faire garder sa maison" },
  { to: "/actualites/garde-chien-faire-garder-son-chien", label: "Faire garder son chien" },
  { to: "/actualites/expat-proprietaire-faire-garder-maison-etranger", label: "Expatriés : faire garder sa maison" },
  { to: "/gardien-urgence", label: "Gardien d'urgence" },
];
const SITTER_LINKS: FooterLink[] = [
  { to: "/actualites/c-est-quoi-le-house-sitting", label: "Qu'est-ce qu'un home sitter ?" },
  { to: "/actualites/comment-devenir-home-sitter-france-guide-debutant", label: "Devenir home sitter" },
  { to: "/races", label: "Fiches de race" },
  { to: "/ressources", label: "Modèles à télécharger" },
];
const AID_LINKS: FooterLink[] = [
  { to: "/petites-missions", label: "Coups de main" },
  { to: "/sorties", label: "Sorties près de chez vous" },
  { to: "/projets", label: "Chantiers participatifs" },
  { to: "/questions", label: "Questions du coin" },
  { to: "/associations", label: "Associations à soutenir" },
  { to: "/conseils", label: "Les conseils d'Alma" },
];
const ABOUT_LINKS: FooterLink[] = [
  { to: "/a-propos", label: "À propos" },
  { to: "/tarifs", label: "Tarifs : c'est gratuit" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
  { to: "/actualites", label: "Le journal" },
  { to: "/observatoire-garde-animaux", label: "Observatoire" },
];
/** Les mots du lieu, relevés dans la Search Console (29 jours au 19/12/2026). */
const OVERSEAS_LINKS: FooterLink[] = [
  { to: "/actualites/garde-kaz-house-sitting-la-reunion", label: "Garde kaz à", place: "La Réunion" },
  { to: "/house-sitting/tahiti", label: "Gardiennage de maison à", place: "Tahiti" },
  { to: "/house-sitting/noumea", label: "Gardiennage de maison à", place: "Nouméa" },
  { to: "/house-sitting/fort-de-france", label: "Garde de maison en", place: "Martinique" },
  { to: "/gardiennage-maison-quebec", label: "Gardiennage de maison au", place: "Québec" },
];

const FOCUS = "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70";

/**
 * Un groupe de liens. Au téléphone, le titre ouvre et ferme la liste ; à partir de 768 px, tout est
 * ouvert. Les liens restent dans le HTML dans les deux cas, donc lus par Google.
 */
function FooterGroup({ title, links, band = false, note, more, onFollow }: {
  title: string;
  links: FooterLink[];
  /** Bande pleine largeur : titre à gauche, liens sur trois colonnes. */
  band?: boolean;
  note?: string;
  more?: FooterLink;
  onFollow: (to: string, group: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const listId = React.useId();
  const heading = "font-heading text-[19px] font-semibold leading-tight text-white";
  const link = `font-body text-base leading-snug text-white/80 transition-colors hover:text-white hover:underline hover:underline-offset-4 ${FOCUS}`;
  return (
    <nav aria-label={title} className={`border-t border-white/15 ${band ? "md:grid md:grid-cols-[210px_minmax(0,1fr)] md:gap-8 md:py-5 lg:grid-cols-[290px_minmax(0,1fr)] lg:gap-14" : "md:border-t-0"}`}>
      <div>
        <h3 className={`${heading} md:pt-1.5`}>
          <button type="button" aria-expanded={open} aria-controls={listId} onClick={() => setOpen((v) => !v)} className={`flex min-h-14 w-full items-center justify-between text-left md:hidden ${FOCUS}`}>
            {title}
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`flex-none transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}><path d="M4 7l5 5 5-5" /></svg>
          </button>
          <span className="hidden md:block">{title}</span>
        </h3>
        {note && <p className={`${open ? "block" : "hidden"} pb-1 font-body text-base text-white/75 md:mt-1.5 md:block`}>{note}</p>}
      </div>
      <ul id={listId} className={`${open ? "block" : "hidden"} pb-3 md:pb-0 ${band ? "md:grid md:grid-cols-2 md:gap-x-4 lg:grid-cols-3" : "md:mt-1.5 md:block"}`}>
        {(more ? [...links, more] : links).map((l) => (
          <li key={l.to}>
            <Link to={l.to} className={link} onClick={() => onFollow(l.to, title)}>
              {l.place ? <span>{l.label} <span className="font-medium text-white">{l.place}</span></span> : l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export interface FooterLocalContext {
  /** Nom du département de la page consultée, par exemple « Var ». */
  departmentName: string;
  /** Code du département, par exemple « 83 ». */
  departmentCode: string | null;
  /** Slug de la page département publiée, sinon null. */
  departmentSlug: string | null;
  /** Villes du département ayant une page publiée, au maximum quatre. */
  cities: { city: string; slug: string }[];
  /** Guides publiés du département. */
  guides: { city: string; slug: string }[];
}

interface PublicFooterProps {
  /**
   * Ancrage local optionnel : quand le département de la page est connu, les
   * trois colonnes locales pointent vers ce département. Sans cet ancrage, le
   * pied de page reste strictement identique à sa version générique.
   */
  local?: FooterLocalContext | null;
}

const PublicFooter = React.forwardRef<HTMLElement, PublicFooterProps>(({ local }, ref) => {
  const [footerSeason] = React.useState(() => currentDressing());
  const { t } = useTranslation();
  // Garde alignée sur PublicHeader : le pied de page public n'est retiré que
  // pour un utilisateur porteur d'une session dans la coquille applicative.
  // Un visiteur non connecté le conserve partout, Prerender.io compris.
  const inAppShell = useInAppShell();
  const { hasSession } = useAuth();
  if (hasSession && inAppShell) return null;
  // La localisation COMPLETE une colonne, elle ne la vide jamais : sous deux
  // entrées locales, les entrées génériques prennent le relais jusqu'à quatre,
  // sans jamais répéter un lien déjà posé.
  // Couverture nationale : villes au plus fort vivier de gardiens
  // (seo_city_pages.sitter_count, relevé du 14/10/2026).
  const GENERIC_CITIES = [
    { city: "Lyon", slug: "lyon" },
    { city: "Paris", slug: "paris" },
    { city: "Grenoble", slug: "grenoble" },
    { city: "Strasbourg", slug: "strasbourg" },
    { city: "Annecy", slug: "annecy" },
    { city: "Marseille", slug: "marseille" },
    { city: "Toulouse", slug: "toulouse" },
    { city: "Perpignan", slug: "perpignan" },
    { city: "Montpellier", slug: "montpellier" },
  ];
  // Villes et guides que Google montre déjà (Search Console, 29 jours au 19/12/2026 :
  // Perpignan 174 affichages, Toulouse 155, Montpellier 101 ; guides Clermont-Ferrand 313,
  // Annecy 258). Tahiti passe dans la bande « Outre-mer et Québec ».
  const GENERIC_GUIDES = [
    { city: "Lyon", slug: "lyon" },
    { city: "Nantes", slug: "nantes" },
    { city: "Marseille", slug: "marseille" },
    { city: "Clermont-Ferrand", slug: "clermont-ferrand" },
    { city: "Paris", slug: "paris" },
    { city: "Annecy", slug: "annecy" },
  ];
  const MIN_LOCAL_ENTRIES = 2;
  const TARGET_ENTRIES = 4;

  const completeWith = <T extends { slug: string }>(localEntries: T[], generic: T[]): T[] => {
    if (localEntries.length >= MIN_LOCAL_ENTRIES) return localEntries;
    const seen = new Set(localEntries.map((e) => e.slug));
    const out = [...localEntries];
    for (const g of generic) {
      if (out.length >= TARGET_ENTRIES) break;
      if (seen.has(g.slug)) continue;
      seen.add(g.slug);
      out.push(g);
    }
    return out;
  };

  const localDepartments =
    local && local.departmentSlug
      ? [
          {
            name: `${local.departmentName}${local.departmentCode ? ` (${local.departmentCode})` : ""}`,
            slug: local.departmentSlug,
          },
        ]
      : [];

  const cityEntries = local ? completeWith(local.cities, GENERIC_CITIES) : GENERIC_CITIES;
  // Lot HOME11 : les départements se résument à un lien vers la liste, plus
  // le département de la page quand il est connu.
  const departmentEntries = localDepartments;
  const guideEntries = local ? completeWith(local.guides, GENERIC_GUIDES) : GENERIC_GUIDES;

  const legalLink = `inline-flex min-h-[44px] items-center text-left hover:text-white transition-colors ${FOCUS}`;
  const follow = (to: string, group: string) =>
    void trackEvent("public_footer_clicked", {
      source: "public_footer",
      metadata: { to, group, member: hasSession },
      transport: "beacon",
    });
  const cityLinks: FooterLink[] = [
    ...cityEntries.map((c) => ({ to: `/house-sitting/${c.slug}`, label: "Home sitting à", place: c.city })),
    ...departmentEntries.map((d) => ({ to: `/departement/${d.slug}`, label: d.name })),
  ];
  const guideLinks: FooterLink[] = guideEntries.map((g) => ({ to: `/guides/${g.slug}`, label: "Promener son chien à", place: g.city }));

  return (
    <footer ref={ref} className={`public-footer relative bg-footer border-t border-white/10${footerSeason ? " mt-[58px] md:mt-[88px] dark:mt-0!" : ""}`} aria-labelledby="footer-title">
      {/* Lot SAIS2 : pendant la saison, neige sur le pied de page et congère posée sur son bord haut (thème clair).
          Lot FIN1 : la marge du pied de page réserve sa hauteur, la congère ne recouvre jamais un texte. */}
      {footerSeason && (
        <>
          <Snowdrift season={footerSeason} edge="top" className="h-[58px] dark:hidden md:h-[88px]" testId="footer-snowdrift" />
          <SnowLayer count={18} seed={13} fall="900px" testId="footer-snow" />
        </>
      )}
      <div className="relative mx-auto max-w-[1248px] px-[22px] py-7 sm:px-6 md:pb-5 md:pt-11">
        <h2 id="footer-title" className="sr-only">Plan du site Guardiens</h2>
        <div className="md:grid md:grid-cols-[210px_minmax(0,1fr)] md:gap-8 md:pb-7 lg:grid-cols-[290px_minmax(0,1fr)] lg:gap-14">
          <div>
            <p className="font-heading text-[30px] font-bold leading-tight text-white">
              <Link to="/" aria-label="Guardiens, accueil" className={`transition-opacity hover:opacity-80 ${FOCUS}`}>
                <span className="text-primary-on-dark">g</span>uardiens
              </Link>
            </p>
            <p className="mt-1 font-heading text-[19px] font-medium italic leading-snug text-white">{t("footer.tagline")}</p>
            <p className="mt-2 font-body text-base leading-normal text-white/80">{t("footer.definition")}</p>
            {/* Lot SOC2 : les comptes officiels, une icône par réseau, cible 44 px. */}
            <ul aria-label="Guardiens sur les réseaux sociaux" className="mt-2.5 -ml-[11px] flex items-center gap-0.5">
              {SOCIAL_LINKS.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    aria-label={`${s.label} (nouvel onglet)`}
                    title={s.name}
                    className={`inline-flex h-11 w-11 items-center justify-center text-white/80 transition-colors hover:text-white ${FOCUS}`}
                  >
                    <SocialIcon name={s.name} className="h-5 w-5" />
                  </a>
                </li>
              ))}
            </ul>
            {/* Seule mention presse du site. Le lettrage du logo est blanc d'origine : aucune inversion. */}
            <a href={PRESS_ARTICLE_URL} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-[44px] flex-wrap items-center gap-x-2 font-body text-[15px] text-white/75 ${FOCUS}`}>
              <span>Vu dans</span>
              <img src={LE_PROGRES_LOGO} alt="Le Progrès" width={300} height={40} className="h-4 w-auto object-contain" loading="lazy" decoding="async" />
              <span>6 septembre 2026</span>
            </a>
          </div>
          <div className="mt-5 md:mt-0 md:grid md:grid-cols-2 md:gap-6 xl:grid-cols-[1.28fr_1fr_.95fr_.86fr]">
            <FooterGroup title="Faire garder" links={OWNER_LINKS} onFollow={follow} />
            <FooterGroup title="Garder" links={SITTER_LINKS} onFollow={follow} />
            <FooterGroup title={t("footer.sections.mutual_aid")} links={AID_LINKS} onFollow={follow} />
            <FooterGroup title="Guardiens" links={ABOUT_LINKS} onFollow={follow} />
          </div>
        </div>
        <FooterGroup band title="Home sitting par ville" links={cityLinks} more={{ to: "/departement", label: t("footer.links.all_departments") }} onFollow={follow} />
        <FooterGroup band title="Outre-mer et Québec" note="Avec les mots de chez vous." links={OVERSEAS_LINKS} onFollow={follow} />
        <FooterGroup band title="Balades avec son chien" links={guideLinks} more={{ to: "/guides", label: "Tous les guides de ville" }} onFollow={follow} />
        {/* Lot PIED1 : ordre légal, puis l'accès direct au classement et au signalement (CGU), cible 44 px. */}
        <nav aria-label="Informations légales" className="grid grid-cols-2 gap-x-3.5 border-t border-white/15 pt-2.5 font-body text-[15px] text-white/75 md:flex md:flex-wrap md:items-center md:justify-between md:gap-x-5 xl:gap-x-3">
          <span suppressHydrationWarning className="order-last col-span-2 pt-2.5 md:order-none md:pt-0">{t("footer.version", { year: new Date().getFullYear() })}</span>
          <Link to="/mentions-legales" className={legalLink}>{t("footer.legal.legal_notice")}</Link>
          <Link to="/cgu" className={legalLink}>{t("footer.legal.cgu")}</Link>
          <Link to="/cgs" className={legalLink}>{t("footer.legal.cgs")}</Link>
          <Link to="/confidentialite" className={legalLink}>{t("footer.legal.privacy")}</Link>
          <Link to="/cookies" className={legalLink}>{t("footer.legal.cookies")}</Link>
          <button type="button" onClick={openCookiePreferences} className={legalLink}>{t("footer.legal.manage_cookies")}</button>
          <Link to="/cgu#classement" className={legalLink}>{t("footer.legal.ranking")}</Link>
          <Link to="/cgu#signaler" className={legalLink}>{t("footer.legal.report")}</Link>
        </nav>
      </div>
    </footer>
  );
});
PublicFooter.displayName = "PublicFooter";

export default PublicFooter;
