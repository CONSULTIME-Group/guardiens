/**
 * Lot SSR-G : la page rendue par le serveur reste à l'écran jusqu'à la reprise par React.
 */
import { describe, expect, it, vi } from "vitest";
import { Suspense } from "react";
import { renderToString } from "react-dom/server";
import { readFileSync } from "node:fs";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { attachFirstPagePreload, collectPages } from "@/lib/ssr/firstPagePreload";

const Shell = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
const render = (node: React.ReactNode) => renderToString(<Suspense fallback={<i>attente</i>}>{node}</Suspense>);

describe("lazyWithRetry.loadPage", () => {
  it("rend la page sans écran d'attente une fois chargée", async () => {
    const Page = lazyWithRetry(async () => ({ default: () => <p>page</p> }));
    await Page.loadPage();
    expect(render(<Page />)).toContain("page");
    expect(render(<Page />)).not.toContain("attente");
  });

  it("charge aussi les morceaux du premier écran", async () => {
    const Part = lazyWithRetry(async () => ({ default: () => <b>recherche</b> }));
    const Inner = Object.assign(() => <div><Part /></div>, { firstScreen: [Part] });
    const Page = lazyWithRetry(async () => ({ default: Inner }));
    await Page.loadPage();
    expect(render(<Page />)).toContain("recherche");
  });

  it("un échec ne bloque pas le démarrage", async () => {
    const Page = lazyWithRetry(async () => { throw new Error("réseau"); });
    await expect(Page.loadPage()).resolves.toBeUndefined();
  });
});

describe("préchargement de la première page", () => {
  it("trouve la page citée dans une route écrite en ligne", () => {
    const Page = lazyWithRetry(async () => ({ default: () => null }));
    expect(collectPages(<Shell><Page /></Shell>)).toEqual([Page.loadPage]);
  });

  it("ne joue qu'au premier chargement : un clic garde son écran d'attente", async () => {
    let first = true;
    const load = vi.fn(async () => ({ default: () => null }));
    const Page = lazyWithRetry(load);
    const component = (() => <Shell><Page /></Shell>) as (() => React.ReactNode) & { preload?: () => Promise<void> | undefined };
    attachFirstPagePreload([{ options: { component } }], () => first);
    await component.preload?.();
    expect(load).toHaveBeenCalledTimes(1);
    first = false;
    expect(component.preload?.()).toBeUndefined();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("suit une route découpée par le build jusqu'à sa page", async () => {
    const load = vi.fn(async () => ({ default: () => null }));
    const Page = lazyWithRetry(load);
    const Inline = () => <Shell><Page /></Shell>;
    let arrived = false;
    const own = vi.fn(async () => { arrived = true; });
    const wrapper = Object.assign(() => { if (!arrived) throw new Error("pas encore"); return <Inline />; }, { preload: own });
    attachFirstPagePreload([{ options: { component: wrapper } }], () => true);
    await wrapper.preload();
    expect(own).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("un composant à hooks et une route sans composant ne cassent rien", async () => {
    const broken = (() => { throw new Error("hook"); }) as (() => never) & { preload?: () => unknown };
    attachFirstPagePreload([{ options: { component: broken } }, { options: {} }], () => true);
    await expect(broken.preload?.()).resolves.toBeUndefined();
  });
});

describe("verrous", () => {
  it("le routeur attend la première page", () => {
    expect(readFileSync("src/router.tsx", "utf8")).toContain("attachFirstPagePreload(");
  });
  it("l'en-tête public ne réserve une place vide qu'à un membre", () => {
    const header = readFileSync("src/components/layout/PublicHeader.tsx", "utf8");
    expect(header).not.toContain("{!authChecked ? (");
    expect(header).toContain("hydrated && hasStoredSession()");
  });
});
