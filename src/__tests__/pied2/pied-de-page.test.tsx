/** Lot PIED2 : groupes du pied de page, liens toujours dans la page, version locale, clics mesurés. */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@/lib/analytics", () => ({ trackEvent }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ hasSession: false, authChecked: true, user: null }) }));

import PublicFooter, { type FooterLocalContext } from "@/components/layout/PublicFooter";

const mount = (local?: FooterLocalContext) => render(<MemoryRouter><PublicFooter local={local} /></MemoryRouter>);
const hrefs = (name: string) => within(screen.getByRole("navigation", { name })).getAllByRole("link", { hidden: true }).map((a) => a.getAttribute("href"));

describe("pied de page (lot PIED2)", () => {
  beforeEach(() => trackEvent.mockReset());
  afterEach(cleanup);

  it("les groupes de la maquette, liens présents même fermés", () => {
    mount();
    expect(hrefs("Faire garder")).toEqual(["/house-sitting", "/actualites/confier-sa-maison-absence-risques", "/actualites/garde-chien-faire-garder-son-chien", "/actualites/expat-proprietaire-faire-garder-maison-etranger", "/gardien-urgence"]);
    expect(hrefs("Entraide & sorties")).toEqual(["/petites-missions", "/sorties", "/projets", "/questions", "/associations", "/conseils"]);
    expect(hrefs("Outre-mer et Québec")).toEqual(["/actualites/garde-kaz-house-sitting-la-reunion", "/house-sitting/tahiti", "/house-sitting/noumea", "/house-sitting/fort-de-france", "/gardiennage-maison-quebec"]);
    expect(hrefs("Home sitting par ville")).toHaveLength(10);
    expect(hrefs("Balades avec son chien")).toHaveLength(7);
    expect(within(screen.getByRole("navigation", { name: "Home sitting par ville" })).getAllByRole("link", { hidden: true })[0]).toHaveTextContent("Home sitting à Lyon");
  });

  it("le titre ouvre et ferme son groupe au téléphone", () => {
    mount();
    const button = screen.getByRole("button", { name: "Garder" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    const list = document.getElementById(button.getAttribute("aria-controls")!)!;
    expect(list.className).toMatch(/^hidden /);
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(list.className).toMatch(/^block /);
  });

  it("une page de ville garde ses villes, son département et ses guides", () => {
    mount({ departmentName: "Var", departmentCode: "83", departmentSlug: "var", cities: [{ city: "Toulon", slug: "toulon" }, { city: "Hyères", slug: "hyeres" }], guides: [{ city: "Toulon", slug: "toulon" }] });
    expect(hrefs("Home sitting par ville")).toEqual(["/house-sitting/toulon", "/house-sitting/hyeres", "/departement/var", "/departement"]);
    expect(hrefs("Balades avec son chien")[0]).toBe("/guides/toulon");
  });

  it("un clic se mesure", () => {
    mount();
    fireEvent.click(screen.getByRole("link", { name: "Gardien d'urgence", hidden: true }));
    expect(trackEvent).toHaveBeenCalledWith("public_footer_clicked", expect.objectContaining({ metadata: { to: "/gardien-urgence", group: "Faire garder", member: false } }));
  });
});
