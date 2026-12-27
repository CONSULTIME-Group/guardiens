/** Lot PIED1 : classement et signalement accessibles depuis le pied de page, ancres présentes dans les CGU. */
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { MemoryRouter } from "react-router-dom";
import { LEGAL_VERSIONS } from "@/config/legalVersions";

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ hasSession: false, authChecked: true, user: null }) }));
vi.mock("@/components/layout/PublicHeader", () => ({ default: () => null }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: false }) }));

import PublicFooter from "@/components/layout/PublicFooter";
import Terms from "@/pages/Terms";

const mount = () => {
  render(<MemoryRouter><PublicFooter /></MemoryRouter>);
  return within(screen.getByRole("navigation", { name: "Informations légales" }));
};

describe("liens légaux du pied de page (lot PIED1)", () => {
  afterEach(cleanup);

  it("les huit entrées sont là, aux bonnes adresses", () => {
    const nav = mount();
    const hrefs = nav.getAllByRole("link").map((a) => [a.textContent, a.getAttribute("href")]);
    expect(hrefs).toEqual([
      ["Mentions légales", "/mentions-legales"],
      ["Conditions d'utilisation", "/cgu"],
      ["Conditions de service", "/cgs"],
      ["Confidentialité", "/confidentialite"],
      ["Cookies", "/cookies"],
      ["Classement des annonces", "/cgu#classement"],
      ["Signaler un contenu", "/cgu#signaler"],
    ]);
    expect(nav.getByRole("button", { name: "Gérer mes cookies" })).toBeInTheDocument();
  });

  it("chaque version des CGU depuis la 10 porte les deux ancres, une seule fois", () => {
    const versions = LEGAL_VERSIONS.filter((v) => v.document === "cgu" && Number(v.version) >= 10);
    expect(versions.length).toBeGreaterThan(0);
    for (const { version } of versions) {
      const file = `src/components/legal/TermsV${version}.tsx`;
      expect(existsSync(file), file).toBe(true);
      const src = readFileSync(file, "utf8");
      for (const id of ["classement", "signaler"]) expect(src.split(`id="${id}"`).length - 1, `${file} #${id}`).toBe(1);
    }
  });

  it("les conditions descendent à l'ancre demandée, et restent en haut sans ancre", async () => {
    const seen: string[] = [];
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (this: Element) { seen.push(this.id); };
    try {
      for (const id of ["classement", "signaler"]) {
        render(<MemoryRouter initialEntries={[`/cgu#${id}`]}><Terms /></MemoryRouter>);
        await waitFor(() => expect(seen.at(-1)).toBe(id));
        cleanup();
      }
      seen.length = 0;
      render(<MemoryRouter initialEntries={["/cgu"]}><Terms /></MemoryRouter>);
      await new Promise((r) => setTimeout(r, 150));
      expect(seen).toEqual([]);
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });
});
