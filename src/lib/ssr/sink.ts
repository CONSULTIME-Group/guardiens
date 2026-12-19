/**
 * Rendu serveur (lot SSR-B, pilote du 20/12/2026).
 *
 * Le serveur rend chaque page publique en plusieurs passes (voir src/server.ts) :
 * une passe releve les lectures de donnees que la page demande (useQuery) et les balises
 * que PageMeta veut ecrire, le serveur execute ces lectures, puis rend a nouveau avec les
 * donnees en cache. Ce fichier est le point de contact entre les composants et ce mecanisme.
 * Il ne depend d'aucun module serveur : cote navigateur, tout renvoie undefined.
 */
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
};

type ClientPayload = { rq?: unknown; head?: SsrHead; path?: string };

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
