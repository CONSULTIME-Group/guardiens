/**
 * Lot ERRFIX du 21/12/2026 : dossiers de /admin/errors confiés à Claude.
 * - React #418 (9 dossiers, tous « online = false ») : OfflineBanner lisait navigator.onLine
 *   à l'initialisation, le HTML du serveur n'a jamais de bandeau.
 * - React #419 sur /annonces/international : Leaflet lit window dès son import, la page
 *   l'importait, le rendu serveur échouait (page vide servie aux robots).
 * - « reading 'component' » : composant de route TanStack dont l'import d'un fichier
 *   remplacé est résolu à vide après vite:preloadError, rechargement déjà parti.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { render, screen, waitFor } from "@testing-library/react";
import { createElement } from "react";

vi.mock("@/i18n/react", () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

import OfflineBanner from "@/components/layout/OfflineBanner";
import { isStaleChunkError } from "@/lib/staleChunk";

describe("OfflineBanner rend comme le serveur", () => {
  it("un visiteur hors ligne reçoit d'abord le HTML du serveur, puis le bandeau", async () => {
    const spy = vi
      .spyOn(window.navigator, "onLine", "get")
      .mockReturnValue(false);
    // Premier rendu (celui que l'hydratation compare au HTML du serveur) : rien.
    expect(renderToString(createElement(OfflineBanner))).toBe("");
    render(createElement(OfflineBanner));
    await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
    spy.mockRestore();
  });

  it("aucune lecture de navigator dans l'état de départ", () => {
    const src = readFileSync("src/components/layout/OfflineBanner.tsx", "utf8");
    expect(src).not.toMatch(/useState\([^)]*navigator/);
  });
});

describe("/annonces/international sans Leaflet au rendu serveur", () => {
  const LEAFLET = /from ["'](?:react-)?leaflet["']|import ["']leaflet\//;

  it("la page et l'enveloppe de la carte n'importent pas Leaflet", () => {
    expect(
      readFileSync("src/pages/InternationalListings.tsx", "utf8"),
    ).not.toMatch(LEAFLET);
    expect(
      readFileSync("src/components/search/IntlListingsMapLazy.tsx", "utf8"),
    ).not.toMatch(LEAFLET);
  });

  it("la carte est importée à la demande et seulement une fois hydratée", () => {
    const lazy = readFileSync(
      "src/components/search/IntlListingsMapLazy.tsx",
      "utf8",
    );
    expect(lazy).toContain('import("./IntlListingsMap")');
    expect(lazy).toContain("useHydrated()");
  });
});

describe("fichier d'une version remplacée côté routeur", () => {
  const reload = vi.fn();
  beforeEach(() => {
    sessionStorage.clear();
    reload.mockReset();
    Object.defineProperty(window, "location", {
      value: { ...window.location, reload },
      writable: true,
    });
  });

  it.each([
    "component",
    "errorComponent",
    "notFoundComponent",
    "pendingComponent",
    "default",
  ])("reconnaît « reading '%s' »", (key) => {
    expect(
      isStaleChunkError(
        new TypeError(`Cannot read properties of undefined (reading '${key}')`),
      ),
    ).toBe(true);
  });

  it("n'écarte du journal qu'une fois le rechargement parti", async () => {
    const err = new TypeError(
      "Cannot read properties of undefined (reading 'component')",
    );
    vi.resetModules();
    const fresh = await import("@/lib/staleChunk");
    expect(fresh.isStaleChunkNoise(err)).toBe(false);
    expect(fresh.reloadOnceForStaleChunk()).toBe(true);
    expect(fresh.isStaleChunkNoise(err)).toBe(true);
    expect(
      fresh.isStaleChunkNoise(
        new TypeError("Cannot read properties of undefined (reading 'map')"),
      ),
    ).toBe(false);
  });

  it("le journal des erreurs applique cette règle", () => {
    const src = readFileSync("src/lib/errorLogger.ts", "utf8");
    expect(src).toContain("isStaleChunkNoise(payload.message)");
  });
});
