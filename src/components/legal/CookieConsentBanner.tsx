import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  getStoredAdsConsent,
  getStoredConsent,
  setStoredConsent,
  shouldShowBanner,
  isBotUserAgent,
} from "@/lib/cookieConsent";
import { COOKIE_BANNER_HEIGHT_EVENT, COOKIE_BANNER_HEIGHT_VAR } from "@/lib/cookieBannerHeight";

/** Textes du bandeau (lot C1, volet publicitaire ajouté le 31/10/2026). */
export const COOKIE_BANNER_TEXT = {
  title: "Un mot sur les cookies",
  body: "Google Analytics et la mesure de nos publicités se lancent seulement avec votre accord. Les cookies nécessaires au fonctionnement, comme votre connexion, restent actifs.",
  accept: "Tout accepter",
  refuse: "Tout refuser",
  customize: "Personnaliser",
  save: "Enregistrer mon choix",
  analyticsLabel: "Mesure d'audience",
  analyticsText: "Google Analytics compte les visites et les pages vues, pour savoir ce qui vous sert et améliorer le site.",
  adsLabel: "Mesure des publicités",
  adsText: "Google Ads indique quelles publicités ont amené une inscription. Vos données ne servent pas à personnaliser les publicités.",
  necessaryLabel: "Fonctionnement du site",
  necessaryText: "Connexion, sécurité et mémorisation de ce choix. Toujours actifs.",
  more: "Tout savoir sur les cookies",
  // Lot COOK1 (12/11/2026) : bandeau compact, une phrase et trois boutons sur une ligne.
  compactBody: "Google Analytics et mesure de nos publicités, seulement avec votre accord.",
  compactMore: "En savoir plus",
  regionLabel: "Cookies",
  // Lot INS4 (05/12/2026) : bandeau replié sur l'inscription au téléphone.
  folded: "Cookies : votre choix",
} as const;

export { COOKIE_BANNER_HEIGHT_VAR, COOKIE_BANNER_HEIGHT_EVENT };

function setBannerHeight(root: HTMLElement, value: string) {
  if (root.style.getPropertyValue(COOKIE_BANNER_HEIGHT_VAR) === value) return;
  root.style.setProperty(COOKIE_BANNER_HEIGHT_VAR, value);
  window.dispatchEvent(new Event(COOKIE_BANNER_HEIGHT_EVENT));
}

/**
 * Lot INS4 (05/12/2026, conseil du 03/12, décision 1) : sur ces pages, au
 * téléphone, le bandeau s'ouvre replié en une pastille en haut à droite, pour
 * laisser « Créer mon compte » visible. Rien n'est chargé tant qu'aucun choix
 * n'est fait ; un toucher sur la pastille ouvre le bandeau complet.
 */
export const FOLDED_BANNER_PATHS = ["/inscription"] as const;
const NARROW_QUERY = "(max-width: 767px)";

export function shouldFoldBanner(pathname: string, narrow: boolean): boolean {
  return narrow && (FOLDED_BANNER_PATHS as readonly string[]).includes(pathname);
}

function useNarrowViewport(): boolean {
  const [narrow, setNarrow] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(NARROW_QUERY).matches : false,
  );
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia(NARROW_QUERY);
    const onChange = () => setNarrow(mq.matches);
    onChange();
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return narrow;
}

/**
 * Lot POST1 (31/12/2026) : une fenêtre ouverte rend le reste de la page inerte. Le bandeau, posé
 * au-dessus, cachait « Envoyer ma candidature » au téléphone, et un appui sur « Tout refuser »
 * envoyait la candidature. Il s'efface tant que la fenêtre est ouverte, puis revient : aucun choix
 * n'est déduit, rien n'est chargé entre-temps.
 */
const OPEN_WINDOW = '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]';

function useWindowOpen(watching: boolean): boolean {
  const [covered, setCovered] = useState(false);
  useEffect(() => {
    if (!watching || typeof MutationObserver === "undefined") return;
    const { body } = document;
    // `data-scroll-locked` est posé sur body par les fenêtres qui bloquent la page, et par elles seules.
    const read = () => setCovered(body.hasAttribute("data-scroll-locked") && !!document.querySelector(OPEN_WINDOW));
    read();
    const mo = new MutationObserver(read);
    mo.observe(body, { attributes: true, attributeFilter: ["data-scroll-locked"] });
    return () => mo.disconnect();
  }, [watching]);
  return covered;
}

/** Trois boutons de même poids : 44 px, même contour, texte sur une ligne à 360 px. */
const COMPACT_BUTTON = "h-11 w-full whitespace-nowrap rounded-full px-1 text-[13px] font-medium";

/**
 * Bandeau de consentement : en bas d'écran, sans voile ni blocage.
 * Trois boutons identiques, aucune case pré-cochée, aucune fermeture valant accord.
 * Deux volets distincts : mesure d'audience et mesure des publicités.
 */
export function CookieConsentBanner() {
  const [open, setOpen] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [ads, setAds] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bannerRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const narrow = useNarrowViewport();
  const [unfolded, setUnfolded] = useState(false);
  const covered = useWindowOpen(open) && !customizing;
  const folded = !customizing && !unfolded && shouldFoldBanner(pathname, narrow);

  useLayoutEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    const el = bannerRef.current;
    if (!open || covered || !el) {
      setBannerHeight(root, "0px");
      return;
    }
    const apply = () => {
      setBannerHeight(root, `${Math.round(el.getBoundingClientRect().height)}px`);
    };
    apply();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(apply) : null;
    ro?.observe(el);
    window.addEventListener("resize", apply);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", apply);
      setBannerHeight(root, "0px");
    };
  }, [open, customizing, folded, covered]);

  useEffect(() => {
    setOpen(shouldShowBanner());
    const reopen = () => {
      if (isBotUserAgent()) return;
      setAnalytics(getStoredConsent() === "granted");
      setAds(getStoredAdsConsent() === "granted");
      setCustomizing(true);
      setOpen(true);
      setTimeout(() => titleRef.current?.focus(), 0);
    };
    window.addEventListener("open-cookie-preferences", reopen);
    return () => window.removeEventListener("open-cookie-preferences", reopen);
  }, []);

  if (!open || covered) return null;

  const decide = (grantedAnalytics: boolean, grantedAds: boolean) => {
    setStoredConsent(grantedAnalytics ? "granted" : "denied", grantedAds ? "granted" : "denied");
    setOpen(false);
    setCustomizing(false);
  };

  const t = COOKIE_BANNER_TEXT;

  // Lot COOK1 (12/11/2026) : tant que « Personnaliser » n'est pas ouvert, le
  // bandeau tient en une phrase et trois boutons de même poids sur une ligne.
  // Mesure du 12/11 à 390 x 844 : l'ancien bandeau faisait 344 px (41 % de
  // l'écran) et recouvrait le bouton « Continuer » de l'inscription.
  // Lot INS4 : pastille fixée en haut à droite, hors du bas de l'écran ; la
  // hauteur du bandeau reste à 0 (aucune réserve en bas de page).
  if (folded) {
    return (
      <section
        role="region"
        aria-label={t.regionLabel}
        data-testid="cookie-banner-folded"
        className="fixed right-3 top-[calc(env(safe-area-inset-top)+1rem)] z-[1300] animate-fade-in"
      >
        <Button
          variant="outline"
          className="h-11 rounded-full bg-card px-4 text-[13px] font-medium shadow-md"
          aria-expanded={false}
          onClick={() => setUnfolded(true)}
          data-testid="cookie-banner-unfold"
        >
          {t.folded}
        </Button>
      </section>
    );
  }

  if (!customizing) {
    return (
      <section
        ref={bannerRef}
        role="region"
        aria-label={t.regionLabel}
        data-testid="cookie-banner"
        data-compact="true"
        className="fixed inset-x-0 bottom-0 z-[1300] px-3 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] animate-fade-in"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-1.5 rounded-2xl border border-border bg-card p-2.5 text-card-foreground shadow-lg">
          <p className="text-[13px] leading-[18px] text-muted-foreground font-body">
            {t.compactBody}{" "}
            <Link to="/cookies" className="underline underline-offset-2 text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">
              {t.compactMore}
            </Link>
          </p>
          <div className="grid grid-cols-3 gap-2" data-testid="cookie-actions">
            <Button variant="outline" className={COMPACT_BUTTON} onClick={() => decide(true, true)}>{t.accept}</Button>
            <Button variant="outline" className={COMPACT_BUTTON} onClick={() => decide(false, false)}>{t.refuse}</Button>
            <Button
              variant="outline"
              className={COMPACT_BUTTON}
              onClick={() => { setCustomizing(true); setTimeout(() => titleRef.current?.focus(), 0); }}
            >
              {t.customize}
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={bannerRef}
      role="region"
      aria-labelledby="cookie-banner-title"
      data-testid="cookie-banner"
      className="fixed inset-x-0 bottom-0 z-[1300] max-h-[100dvh] overflow-y-auto p-3 sm:p-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] animate-fade-in"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card text-card-foreground shadow-lg p-4 sm:p-5">
        <h2
          id="cookie-banner-title"
          ref={titleRef}
          tabIndex={-1}
          className="font-heading text-lg sm:text-xl font-semibold text-foreground outline-none"
        >
          {t.title}
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground font-body">
          {t.body}{" "}
          <Link to="/cookies" className="underline underline-offset-2 text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">
            {t.more}
          </Link>
        </p>

        {(
          <div className="mt-4 space-y-3" data-testid="cookie-customize">
            <div className="flex items-start justify-between gap-4 rounded-xl bg-muted/50 p-3">
              <div>
                <p className="text-sm font-medium text-foreground" id="cookie-necessary-label">{t.necessaryLabel}</p>
                <p className="text-xs text-muted-foreground">{t.necessaryText}</p>
              </div>
              <Switch checked disabled aria-labelledby="cookie-necessary-label" />
            </div>
            <div className="flex items-start justify-between gap-4 rounded-xl bg-muted/50 p-3">
              <div>
                <label htmlFor="cookie-analytics" className="text-sm font-medium text-foreground">{t.analyticsLabel}</label>
                <p className="text-xs text-muted-foreground">{t.analyticsText}</p>
              </div>
              <Switch id="cookie-analytics" checked={analytics} onCheckedChange={setAnalytics} />
            </div>
            <div className="flex items-start justify-between gap-4 rounded-xl bg-muted/50 p-3">
              <div>
                <label htmlFor="cookie-ads" className="text-sm font-medium text-foreground">{t.adsLabel}</label>
                <p className="text-xs text-muted-foreground">{t.adsText}</p>
              </div>
              <Switch id="cookie-ads" checked={ads} onCheckedChange={setAds} />
            </div>
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2" data-testid="cookie-actions">
          <Button variant="outline" className="w-full" onClick={() => decide(true, true)}>{t.accept}</Button>
          <Button variant="outline" className="w-full" onClick={() => decide(false, false)}>{t.refuse}</Button>
          <Button variant="outline" className="w-full" onClick={() => decide(analytics, ads)}>{t.save}</Button>
        </div>
      </div>
    </section>
  );
}

export default CookieConsentBanner;
