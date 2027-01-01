import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Lot ASSUR2 (01/01/2027) : l'assurance expliquée à l'accueil propriétaire et en bas d'annonce.
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import InsurancePill from "@/components/home2/InsurancePill";
import { previewAllows } from "@/components/home2/HomePreview";
import SitFooterReassurance from "@/components/sits/views/SitFooterReassurance";
import { INSURANCE_GUIDE_PATH, INSURANCE_POINTS, INSURER_QUESTION } from "@/lib/insurance";

const writeText = vi.fn();
beforeEach(() => {
  writeText.mockReset();
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
});
const open = async () => {
  render(<MemoryRouter><InsurancePill /></MemoryRouter>);
  expect(screen.queryByTestId("insurance-sheet")).toBeNull();
  fireEvent.click(screen.getByTestId("home2-insurance"));
  return screen.findByTestId("insurance-sheet");
};

describe("ASSUR2, pastille de l'accueil propriétaire", () => {
  it("s'ouvre au toucher, mène à l'article et dit que Guardiens ne vend rien", async () => {
    const sheet = await open();
    for (const p of INSURANCE_POINTS) expect(sheet.textContent).toContain(p.text);
    expect(sheet.textContent).toContain("Guardiens ne vend aucune assurance.");
    expect(screen.getByRole("link", { name: "Lire l'explication complète" }).getAttribute("href")).toBe(INSURANCE_GUIDE_PATH);
  });
  it("copie la question, qui demande aussi une option", async () => {
    writeText.mockResolvedValue(undefined);
    await open();
    fireEvent.click(screen.getByRole("button", { name: "Copier ma question à l'assureur" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(INSURER_QUESTION));
    expect(INSURER_QUESTION).toContain("s'il existe une option");
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("copie refusée : le texte s'affiche, à sélectionner", async () => {
    writeText.mockRejectedValue(new Error("refus"));
    await open();
    fireEvent.click(screen.getByRole("button", { name: "Copier ma question à l'assureur" }));
    expect((await screen.findByRole("alert")).textContent).toContain("s'il existe une option");
  });
  it("aperçu admin : la pastille s'ouvre", async () => {
    await open();
    expect(previewAllows(screen.getByRole("button", { name: "Copier ma question à l'assureur" }))).toBe(true);
  });
  it("une seule pastille, dans toutes les situations du propriétaire, absente côté gardien", () => {
    const owner = readFileSync("src/components/home2/OwnerHomeV2.tsx", "utf8");
    expect(owner.match(/\n      <InsurancePill \/>/g)).toHaveLength(1);
    expect(readFileSync("src/components/home2/SitterHomeV2.tsx", "utf8")).not.toContain("InsurancePill");
  });
});

describe("ASSUR2, bas d'annonce et textes", () => {
  it("le lien mène à la section assurance de l'article", () => {
    render(<MemoryRouter><SitFooterReassurance /></MemoryRouter>);
    expect(screen.getByRole("link").getAttribute("href")).toBe(INSURANCE_GUIDE_PATH);
  });
  it("aucune promesse de couverture, aucun tiret long", () => {
    const texts = [...INSURANCE_POINTS.map((p) => p.text), INSURER_QUESTION].join(" ");
    expect(texts).not.toMatch(/[—–]|voisin|garanti(e|t) par Guardiens/i);
    expect(INSURANCE_POINTS[0].text).toContain("en principe");
    expect(INSURANCE_POINTS[1].text).toContain("souvent");
  });
  it("page publique d'une annonce : le bloc pour tout visiteur, et sur ordinateur pour un membre connecté", () => {
    const src = readFileSync("src/components/sits/PublicSitView.tsx", "utf8");
    expect(src).toContain("{(!isAuthenticated || !lookPhone) && <SitFooterReassurance />}");
    expect(src.match(/<SitFooterReassurance \/>/g)).toHaveLength(1);
  });
});
