/** Lot MENTIONS1 : marque, cookies, sorties et téléphone dans les mentions légales. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/components/layout/PublicHeader", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicFooter", () => ({ default: () => null }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));

async function pageText(phone?: string) {
  vi.resetModules();
  vi.doMock("@/config/editorIdentity", async (original) => {
    const real = await original<typeof import("@/config/editorIdentity")>();
    return phone === undefined ? real : { ...real, EDITOR_PHONE: phone };
  });
  const { default: Page } = await import("@/pages/MentionsLegales");
  const { container } = render(<MemoryRouter><Page /></MemoryRouter>);
  return container;
}

afterEach(() => { cleanup(); vi.doUnmock("@/config/editorIdentity"); });

describe("MENTIONS1", () => {
  it("dit la marque déposée, sans la présenter comme enregistrée", async () => {
    const text = (await pageText()).textContent ?? "";
    expect(text).toContain("GUARDIENS est une marque déposée à l'INPI le 15 novembre 2026 sous le n° 5320712 (demande en cours d'enregistrement).");
    expect(text).not.toMatch(/®|marque enregistrée/);
  });

  it("annonce la mesure des publicités comme la Politique cookies", async () => {
    const page = await pageText();
    expect(page.textContent).toContain("mesure des publicités sont déposés uniquement après votre accord");
    expect(page.textContent).not.toContain("Aucun cookie publicitaire");
    expect(page.querySelector('a[href="/cookies"]')).toBeTruthy();
  });

  it("couvre les sorties", async () => {
    expect((await pageText()).textContent).toContain("d'un coup de main ou d'une sortie");
  });

  it("affiche le téléphone de l'éditeur", async () => {
    const link = (await pageText()).querySelector('a[href^="tel:"]');
    expect(link?.getAttribute("href")).toMatch(/^tel:\+33\d{9}$/);
  });

  it("affiche un téléphone cliquable dès qu'il est renseigné", async () => {
    const page = await pageText("01 23 45 67 89");
    expect(page.querySelector('a[href="tel:+33123456789"]')?.textContent).toBe("01 23 45 67 89");
  });
});
