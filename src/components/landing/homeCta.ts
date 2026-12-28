/** Destination d'un bouton de la home : un visiteur passe d'abord par l'inscription. */
export const homeCtaTarget = (path: string, isAuthenticated: boolean) =>
  isAuthenticated ? path : `/inscription?redirect=${encodeURIComponent(path)}`;

/** Lot HOME14 : « Faire garder ma maison » et « Je veux garder ou aider », le choix du rôle est déjà fait à l'inscription. */
export const HOME_OWNER_SIGNUP = "/inscription?role=owner&redirect=%2Fsits%2Fcreate";
export const HOME_SITTER_SIGNUP = "/inscription?role=sitter";

/** Titres de section et liens de la home, une seule échelle. */
export const HOME_H2 = "font-heading text-[28px] font-bold leading-[1.14] text-foreground text-balance md:text-[40px]";
export const HOME_LINK = "font-body text-base md:text-[17px] font-semibold text-primary underline underline-offset-4";

/** Bouton plein, encore porté par la page Tarifs. */
export const HOME_BTN_PRIMARY = "inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-8 py-3 font-body text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
