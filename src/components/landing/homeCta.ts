/** Destination d'un bouton de la home : un visiteur passe d'abord par l'inscription. */
export const homeCtaTarget = (path: string, isAuthenticated: boolean) =>
  isAuthenticated ? path : `/inscription?redirect=${encodeURIComponent(path)}`;

/** Lot HOME14 : « Faire garder ma maison », le choix du rôle est déjà fait à l'inscription. */
export const HOME_OWNER_SIGNUP = "/inscription?role=owner&redirect=%2Fsits%2Fcreate";
/** Lot HERO2 : « M'inscrire gratuitement », le choix se fait à l'inscription. */
export const HOME_SIGNUP = "/inscription";

/** Titres de section et liens de la home, une seule échelle. */
export const HOME_H2 = "font-heading text-[31px] font-bold leading-[1.12] text-foreground text-balance md:text-[46px]";
export const HOME_LINK = "font-body text-base md:text-[17px] font-semibold text-primary underline underline-offset-4";

/** Un bloc lit ses nombres quand il approche de l'écran (budget de lectures de l'accueil, src/__tests__/p3/). */
export const NEAR_SCREEN = { rootMargin: "300px 0px", threshold: 0 } as const;

/** Bouton plein, encore porté par la page Tarifs. */
export const HOME_BTN_PRIMARY = "inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-8 py-3 font-body text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
