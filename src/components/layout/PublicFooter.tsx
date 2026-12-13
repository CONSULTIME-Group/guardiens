import { openCookiePreferences } from "@/lib/cookieConsent";
import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "@/i18n/react";
import { useInAppShell } from "./AppShellContext";
import { useAuth } from "@/contexts/AuthContext";
import { PRESS_ARTICLE_URL } from "@/data/siteConstants";
import { LE_PROGRES_LOGO } from "@/assets/pressLogos";
import { SOCIAL_LINKS } from "@/data/socialLinks";
import { SocialIcon } from "@/components/share/SocialIcon";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";

function GradesFooterLink({ className }: { className: string }) {
  const flag = useFeatureFlag("keys_enabled");
  if (flag.enabled !== true) return null;
  return <li><Link to="/grades" className={className}>Les grades Guardiens</Link></li>;
}

import { SnowLayer } from "@/components/season/HeroSnow";
import { currentDressing, SEASON_ART } from "@/lib/seasonDressing";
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
  const linkCls =
    "inline-flex items-center min-h-[44px] font-body text-sm text-white/75 hover:text-white transition-colors";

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
    { city: "Tahiti", slug: "tahiti" },
  ];
  // Lot HOME11 (13/12/2026) : villes et guides que Google montre déjà le plus
  // (Search Console, 29 jours au 02/12/2026 : pages villes Lyon 2 504
  // impressions, Paris 1 289, Grenoble 1 251, Strasbourg 595, Annecy 533,
  // Tahiti 413 ; guides au format sourcé).
  const GENERIC_GUIDES = [
    { city: "Lyon", slug: "lyon" },
    { city: "Nantes", slug: "nantes" },
    { city: "Marseille", slug: "marseille" },
    { city: "Chambéry", slug: "chambery" },
    { city: "Paris", slug: "paris" },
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

  const heading = "font-body text-xs uppercase tracking-widest text-white/80 mb-4";
  const legalLink = "inline-flex min-h-[44px] min-w-[44px] items-center hover:text-white transition-colors";
  const Sep = () => <span aria-hidden="true" className="hidden sm:inline text-white/55">·</span>;

  return (
    <footer ref={ref} className="public-footer relative bg-footer border-t border-white/10" aria-labelledby="footer-title">
      {/* Lot SAIS2 : pendant la saison, neige sur le pied de page et congère posée sur son bord haut (thème clair). */}
      {footerSeason && (
        <>
          <img
            src={SEASON_ART[footerSeason].congere.src}
            alt=""
            aria-hidden="true"
            width={SEASON_ART[footerSeason].congere.width}
            height={SEASON_ART[footerSeason].congere.height}
            loading="lazy"
            decoding="async"
            data-testid="footer-snowdrift"
            className="pointer-events-none absolute left-[-6%] top-0 h-[40px] w-[112%] max-w-none -translate-y-[calc(100%-4px)] select-none object-cover object-top dark:hidden md:h-[64px]"
          />
          <SnowLayer count={18} seed={13} fall="900px" testId="footer-snow" />
        </>
      )}
      <div className="max-w-6xl mx-auto px-6 md:px-12 py-10">
        <h2 id="footer-title" className="sr-only">Plan du site Guardiens</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-8">
          <nav aria-label={t("footer.sections.by_city")}>
            <h3 className={heading}>{t("footer.sections.by_city")}</h3>
            <ul className="space-y-0">
              <li><Link to="/house-sitting" className={linkCls}>{t("footer.links.all_cities")}</Link></li>
              {cityEntries.map((c) => (
                <li key={c.slug}>
                  <Link to={`/house-sitting/${c.slug}`} className={linkCls}>
                    {t("footer.links.house_sitting_city", { city: c.city })}
                  </Link>
                </li>
              ))}
              {departmentEntries.map((d) => (
                <li key={d.slug}>
                  <Link to={`/departement/${d.slug}`} className={linkCls}>{d.name}</Link>
                </li>
              ))}
              <li><Link to="/departement" className={linkCls}>{t("footer.links.all_departments")}</Link></li>
            </ul>
          </nav>
          <nav aria-label={t("footer.sections.walks_guides")}>
            <h3 className={heading}>{t("footer.sections.walks_guides")}</h3>
            <ul className="space-y-0">
              <li><Link to="/guides" className={linkCls}>{t("footer.links.all_guides")}</Link></li>
              {guideEntries.map((g) => (
                <li key={g.slug}>
                  <Link to={`/guides/${g.slug}`} className={linkCls}>
                    {t("footer.links.guide_city", { city: g.city })}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={t("footer.sections.mutual_aid")}>
            <h3 className={heading}>{t("footer.sections.mutual_aid")}</h3>
            <ul className="space-y-0">
              <li><Link to="/petites-missions" className={linkCls}>{t("footer.links.all_mutual_aid")}</Link></li>
              {/* Lot ES2 (16/11/2026) : /sorties liée depuis toutes les pages, comme les chantiers. */}
              <li><Link to="/sorties" className={linkCls}>{t("footer.links.outings")}</Link></li>
              <li><Link to="/projets" className={linkCls}>{t("footer.links.projects")}</Link></li>
              <li><Link to="/associations" className={linkCls}>{t("footer.links.associations")}</Link></li>
              <li><Link to="/questions" className={linkCls}>{t("footer.links.questions")}</Link></li>
            </ul>
          </nav>
          <nav aria-label={t("footer.sections.understand")}>
            <h3 className={heading}>{t("footer.sections.understand")}</h3>
            <ul className="space-y-0">
              <li><Link to="/actualites/c-est-quoi-le-house-sitting" className={linkCls}>{t("footer.links.what_is_house_sitting")}</Link></li>
              <li><Link to="/actualites/comment-devenir-home-sitter-france-guide-debutant" className={linkCls}>{t("footer.links.become_home_sitter")}</Link></li>
              {/* Lot RACE6 (29/11/2026) : fiches de race, seul lien visiteur vers /races. */}
              <li><Link to="/races" className={linkCls}>{t("footer.links.breeds")}</Link></li>
              <li><Link to="/observatoire-garde-animaux" className={linkCls}>{t("footer.links.observatory")}</Link></li>
              {/* Lot RES6 (29/11/2026) : bibliothèque des modèles à télécharger. */}
              <li><Link to="/ressources" className={linkCls}>{t("footer.links.downloads")}</Link></li>
              <li><Link to="/actualites" className={linkCls}>{t("footer.links.articles")}</Link></li>
              <li><Link to="/faq" className={linkCls}>{t("footer.links.faq")}</Link></li>
              {/* Lot CLE2 (08/12/2026) : page publique des grades, liée à l'ouverture du jeu. */}
              <GradesFooterLink className={linkCls} />
            </ul>
          </nav>
          <nav aria-label={t("footer.sections.guardiens")}>
            <h3 className={heading}>{t("footer.sections.guardiens")}</h3>
            <ul className="space-y-0">
              <li><Link to="/a-propos" className={linkCls}>{t("footer.links.about")}</Link></li>
              <li><Link to="/tarifs" className={linkCls}>{t("footer.links.pricing")}</Link></li>
              <li><Link to="/gardien-urgence" className={linkCls}>{t("footer.links.emergency_sitter")}</Link></li>
              <li><Link to="/contact" className={linkCls}>{t("footer.links.contact")}</Link></li>
              <li><Link to="/inscription" className={linkCls}>{t("footer.links.register")}</Link></li>
            </ul>
          </nav>
        </div>
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10">
          <div>
            <p className="font-heading text-lg font-semibold text-white/90">
              <Link to="/" aria-label="Guardiens, accueil" className="hover:opacity-80 transition-opacity">
                <span className="text-primary-on-dark">g</span>uardiens
              </Link>
            </p>
            <p className="font-heading italic text-base text-white/85">
              {t("footer.tagline")}
            </p>
            <p className="mt-1 max-w-md font-body text-sm text-white/70">
              {t("footer.definition")}
            </p>
            {/* Lot SOC2 : les comptes officiels, une icône par réseau, cible 44 px. */}
            <ul aria-label="Guardiens sur les réseaux sociaux" className="mt-2 -ml-2.5 flex items-center gap-1">
              {SOCIAL_LINKS.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    aria-label={`${s.label} (nouvel onglet)`}
                    title={s.name}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white/75 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <SocialIcon name={s.name} className="h-5 w-5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {/* Mobile : pile verticale, une entrée par ligne, cible 44 px, aucun
              séparateur. Desktop : ligne unique avec séparateurs. Ordre légal :
              mentions, conditions, données, traceurs. */}
          <nav aria-label="Informations légales" className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 text-sm text-white/75 font-body">
            <span className="text-xs text-white/80 font-body py-2 sm:py-0">{t("footer.version", { year: new Date().getFullYear() })}</span>
            <Sep />
            <Link to="/mentions-legales" className={legalLink}>{t("footer.legal.legal_notice")}</Link>
            <Sep />
            <Link to="/cgu" className={legalLink}>{t("footer.legal.cgu")}</Link>
            <Sep />
            <Link to="/cgs" className={legalLink}>{t("footer.legal.cgs")}</Link>
            <Sep />
            <Link to="/confidentialite" className={legalLink}>{t("footer.legal.privacy")}</Link>
            <Sep />
            <Link to="/cookies" className={legalLink}>{t("footer.legal.cookies")}</Link>
            <Sep />
            <button type="button" onClick={openCookiePreferences} className={`${legalLink} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm`}>{t("footer.legal.manage_cookies")}</button>
          </nav>
        </div>

        {/* Mention presse permanente : ligne discrète, sans cadre ni fond.
            Le lettrage du logo est blanc d'origine, il reste tel quel sur ce
            pied de page sombre (pas d'inversion, il deviendrait invisible).
            Après l'expiration de la ligne « Vu dans » du hero d'accueil
            (6 octobre 2026), cette ligne est la seule mention presse du site. */}
        <div className="mt-6 flex justify-center">
          <a
            href={PRESS_ARTICLE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black/40"
          >
            <span className="font-body text-[11px] uppercase tracking-[0.16em] text-white/50">Vu dans</span>
            <img
              src={LE_PROGRES_LOGO}
              alt="Le Progrès"
              width={300}
              height={40}
              className="h-4 w-auto object-contain"
              style={{ opacity: 0.6 }}
              loading="lazy"
              decoding="async"
            />
            <span className="font-body text-[11px] text-white/50">6 septembre 2026</span>
          </a>
        </div>
      </div>
    </footer>
  );
});
PublicFooter.displayName = "PublicFooter";

export default PublicFooter;
