import { act, Suspense, useEffect, type ReactNode } from "react";
import { hydrateRoot, createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useIsMobile } from "@/hooks/use-mobile";
import { markHydrationDone } from "@/lib/ssr/sink";

/**
 * Lot LARG1 (25/12/2026) : une page chargée à part se reprend après la racine. Elle partait de la
 * vraie largeur alors que le HTML portait celle devinée par le serveur : React jetait la page
 * (erreur 418) dans une fenêtre d'ordinateur étroite, sur 10 types de pages.
 */
const seen: string[] = [];
function Page() {
  const label = useIsMobile() ? "téléphone" : "ordinateur";
  seen.push(label);
  return <p>{label}</p>;
}
function Root({ children }: { children: ReactNode }) {
  useEffect(() => { markHydrationDone(); }, []);
  return <Suspense fallback={<i>attente</i>}>{children}</Suspense>;
}

const width = window.innerWidth;
afterEach(() => {
  Object.defineProperty(window, "innerWidth", { value: width, configurable: true });
  delete (window as { __GUARDIENS_SSR__?: unknown }).__GUARDIENS_SSR__;
  document.body.innerHTML = "";
  seen.length = 0;
});

describe("LARG1 : la largeur devinée tient jusqu'à la reprise de chaque page", () => {
  it.each([
    [false, 375, "ordinateur", "téléphone"],
    [true, 1440, "téléphone", "ordinateur"],
  ])("serveur mobile=%s, fenêtre de %i px", async (mobile, w, served, final) => {
    Object.defineProperty(window, "innerWidth", { value: w, configurable: true });
    (window as { __GUARDIENS_SSR__?: unknown }).__GUARDIENS_SSR__ = { mobile };
    const host = document.createElement("div");
    host.innerHTML = `<!--$--><p>${served}</p><!--/$-->`;
    document.body.append(host);
    const onRecoverableError = vi.fn();
    await act(async () => { hydrateRoot(host, <Root><Page /></Root>, { onRecoverableError }); });
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(seen[0]).toBe(served);
    expect(host.textContent).toBe(final);
  });

  it("une page ouverte ensuite part tout de suite de la vraie largeur", async () => {
    Object.defineProperty(window, "innerWidth", { value: 375, configurable: true });
    (window as { __GUARDIENS_SSR__?: unknown }).__GUARDIENS_SSR__ = { mobile: false };
    const host = document.createElement("div");
    document.body.append(host);
    await act(async () => { createRoot(host).render(<Page />); });
    expect(seen).not.toContain("ordinateur");
  });
});
