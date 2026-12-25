/**
 * Rendu serveur (lot SSR-B, pilote du 20/12/2026).
 *
 * Le serveur rend chaque page publique en plusieurs passes (voir src/server.ts) :
 * une passe releve les lectures de donnees que la page demande (useQuery) et les balises
 * que PageMeta veut ecrire, le serveur execute ces lectures, puis rend a nouveau avec les
 * donnees en cache. Ce fichier est le point de contact entre les composants et ce mecanisme.
 * Il ne depend d'aucun module serveur : cote navigateur, tout renvoie undefined.
 */
import { useSyncExternalStore } from "react";
import type { QueryClient } from "@tanstack/react-query";

export type SsrPageMeta = {
  path: string;
  title: string;
  description: string;
  robots: string;
  canonical: string | null;
  ogUrl: string;
  image: string;
  imageAlt: string | null;
  type: "website" | "article";
  publishedAt: string | null;
  author: string | null;
  extraMeta: Array<{ attr: "name" | "property"; key: string; content: string }>;
  jsonLd: object[];
  statusCode: number | null;
  header: string | null;
};

/** Balise ecrite par le composant Head (src/components/seo/Head.tsx). */
export type SsrHeadTag =
  | { kind: "title"; text: string }
  | { kind: "meta"; attrs: Record<string, string> }
  | { kind: "link"; attrs: Record<string, string> }
  | { kind: "script"; attrs: Record<string, string>; text: string };

export type SsrHead = { meta?: SsrPageMeta; extras: SsrHeadTag[] };

export type SsrStore = {
  /** Domaine de preview (.lovable.app) : robots noindex, comme PageMeta dans le navigateur. */
  previewHost: boolean;
  /** Visiteur au telephone, devine a l'en-tete User-Agent (faux pour un robot). */
  mobile: boolean;
  /** Cache de lectures des passes precedentes, repris par le QueryClient de la passe. */
  dehydrated?: unknown;
  /** QueryClient de la passe en cours, pose par src/router.tsx. */
  client?: QueryClient;
  /** Balises relevees pendant la passe en cours (le dernier PageMeta rendu l'emporte). */
  meta?: SsrPageMeta;
  /** Balises du composant Head relevees pendant la passe en cours. */
  extras?: SsrHeadTag[];
  /** Balises de la passe precedente : ce sont elles que la racine ecrit dans le head. */
  head?: SsrHead;
  /**
   * Redirection rendue pendant la passe en cours (composant Navigate). Seule celle de la derniere
   * passe compte : une page qui redirige en attendant ses donnees ne redirige plus une fois servie.
   */
  redirect?: string;
};

type ClientPayload = { rq?: unknown; head?: SsrHead; path?: string; mobile?: boolean };

declare global {
  interface Window {
    __GUARDIENS_SSR__?: ClientPayload;
  }
}

export function getSsrStore(): SsrStore | undefined {
  if (typeof window !== "undefined") return undefined;
  const als = (globalThis as { __guardiensSsr?: { getStore?: () => SsrStore | undefined } }).__guardiensSsr;
  return als?.getStore?.();
}

export function reportSsrPageMeta(meta: SsrPageMeta): void {
  const store = getSsrStore();
  if (store) store.meta = meta;
}

export function reportSsrRedirect(to: string): void {
  const store = getSsrStore();
  if (store && store.redirect === undefined) store.redirect = to;
}

export function reportSsrHeadTags(tags: SsrHeadTag[]): void {
  const store = getSsrStore();
  if (!store || tags.length === 0) return;
  store.extras = [...(store.extras ?? []), ...tags];
}

const strip = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);

/** Balises a ecrire dans le head pour ce chemin : passe precedente (serveur) ou charge utile (navigateur). */
export function readHead(pathname: string | undefined): SsrHead | undefined {
  if (typeof window === "undefined") return getSsrStore()?.head;
  const payload = window.__GUARDIENS_SSR__;
  if (!payload?.head || !payload.path || !pathname) return undefined;
  return strip(payload.path) === strip(pathname) ? payload.head : undefined;
}

/** Cache de lectures rendu par le serveur, repris une fois par le navigateur. */
export function readClientDehydratedState(): unknown {
  if (typeof window === "undefined") return undefined;
  return window.__GUARDIENS_SSR__?.rq;
}

// ─── Largeur d'ecran pendant le premier rendu ───
// Le serveur ne connait pas la largeur de l'ecran. Il la devine a l'en-tete User-Agent et rend
// la variante correspondante ; le navigateur part de la meme valeur pendant l'hydratation (le
// HTML recu et le premier rendu concordent), puis lit la vraie largeur.
let hydrationDone = false;

/** Appele une fois par la racine, apres le premier rendu du navigateur. */
export function markHydrationDone(): void {
  hydrationDone = true;
  // Leve le masque pose par MEMBER_BOOT_SCRIPT (membre arrive sur une page rendue pour un visiteur).
  if (typeof document !== "undefined") document.documentElement.removeAttribute("data-member-boot");
}

/** Vrai dans le navigateur tant que la page rendue par le serveur n'a pas été reprise. */
export function isServerPagePending(): boolean {
  return typeof window !== "undefined" && !hydrationDone && window.__GUARDIENS_SSR__?.rq != null;
}

const noopSubscribe = () => () => {};

/**
 * Faux sur le serveur et pendant l'hydratation, vrai ensuite (et tout de suite lors d'une
 * navigation dans le site). Sert aux composants dont le rendu depend d'un etat que le serveur
 * ne connait pas (session rangee dans le navigateur) : ils rendent d'abord comme le serveur.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/**
 * Vrai si ce composant reprend du HTML rendu par le serveur (lot LARG1). Une page chargee a
 * part se reprend apres la racine : `hydrationDone` est alors deja vrai et ne dit plus rien
 * d'elle. React, lui, ne lit l'instantane serveur que pour un composant qu'il reprend. Les deux
 * instantanes sont egaux : aucun second rendu n'est provoque.
 */
export function useIsHydratingHere(): boolean {
  const seen = { server: false };
  useSyncExternalStore(noopSubscribe, () => null, () => {
    seen.server = true;
    return null;
  });
  return seen.server;
}

/**
 * Valeur de depart de « ecran de telephone » pour un etat React.
 * Serveur : la valeur devinee. Composant repris du HTML : la meme valeur, meme si la racine a
 * fini avant lui. Sinon : la vraie largeur, sans attendre un effet.
 */
export function initialIsMobile(breakpoint: number, hydratingHere: boolean): boolean {
  if (typeof window === "undefined") return getSsrStore()?.mobile === true;
  if (hydratingHere) return window.__GUARDIENS_SSR__?.mobile === true;
  return window.innerWidth < breakpoint;
}
