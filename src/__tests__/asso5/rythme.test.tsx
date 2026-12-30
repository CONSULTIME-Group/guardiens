/** Lot ASSO-5a (30/12/2026) : les associations rangées selon le temps que l'on a. */
import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { PublicAssociation } from "@/components/associations/types";

const { answer, trackEvent } = vi.hoisted(() => ({ answer: { rows: [] as unknown[], error: null as unknown }, trackEvent: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => {
  const query = () => {
    const filters: Array<(r: any) => boolean> = [];
    const q: any = {
      select: () => q,
      order: () => q,
      or: () => q,
      neq: (k: string, v: unknown) => (filters.push((r) => r[k] !== v), q),
      eq: (k: string, v: unknown) => (filters.push((r) => r[k] === v), q),
      maybeSingle: async () => ({ data: answer.rows.filter((r) => filters.every((f) => f(r)))[0] ?? null, error: answer.error }),
      then: (ok: any, ko: any) =>
        Promise.resolve({ data: answer.error ? null : answer.rows.filter((r) => filters.every((f) => f(r))), error: answer.error }).then(ok, ko),
    };
    return q;
  };
  return { supabase: { from: (t: string) => (t === "public_animal_associations" ? query() : { select: async () => ({ data: [], error: null }) }) } };
});
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ isAuthenticated: false, activeRole: null }) }));
vi.mock("@/components/PageMeta", () => ({ default: ({ title }: { title: string }) => <div data-testid="titre">{title}</div> }));
vi.mock("@/lib/analytics", async (original) => ({ ...(await original<object>()), trackEvent }));

import AssociationsListing, { ASSOCIATIONS_TITLE } from "@/pages/AssociationsListing";
import AssociationDetail from "@/pages/AssociationDetail";
import DepartmentAssociations from "@/components/associations/DepartmentAssociations";
import { associationGroup, coversDepartment } from "@/lib/associationRhythm";

const asso = (o: Partial<PublicAssociation>): PublicAssociation => ({
  id: o.slug ?? "x", slug: "x", name: "X", association_type: "nature", city: "Lyon", postal_code: "69001",
  departement_code: "69", departement_name: "Rhône", departement_slug: "rhone", species: [], description: "Une présentation.",
  needs: ["benevoles"], website_url: null, facebook_url: null, instagram_url: null, donation_url: null, adoption_url: null,
  volunteer_url: null, photos: [], photo_credit: null, photos_authorized: false, verified_at: "2026-12-30", updated_at: "2026-12-30",
  logo_url: null, tagline: null, founded_year: null, key_figures: [], press: [], needs_details: [], siren: null, legal_form: null,
  address: null, ...o,
});
const mensuelle = asso({ slug: "eco", name: "Éco", photos_authorized: true, needs_details: [{ need: "benevoles", rhythm: "mensuel", summary: "Une demi-journée dehors.", tasks: ["Accueillir"], url: "https://www.jeveuxaider.gouv.fr/m/1" }] });
const inconnue = asso({ slug: "inconnue", name: "Inconnue" });
const dons = asso({ slug: "repere", name: "Le Repère", association_type: "sanctuaire", needs: ["dons"], departement_code: "53", departement_name: "Mayenne", needs_details: [{ need: "dons", detail: "Soins et nourriture.", url: "https://www.helloasso.com/r" }] });
const nationale = asso({ slug: "rempart", name: "REMPART", departement_code: "75", departement_name: "Paris", needs_details: [{ need: "benevoles", rhythm: "sejour", nationwide: true }] });
const secteur = asso({ slug: "batisseurs", name: "Bâtisseurs", needs_details: [{ need: "benevoles", areas: ["38"] }] });

const show = (path: string, ui: React.ReactNode, pattern = "*") =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}><Routes><Route path={pattern} element={ui} /></Routes></MemoryRouter>
    </QueryClientProvider>,
  );

beforeEach(() => {
  answer.rows = [mensuelle, inconnue, dons, nationale, secteur];
  answer.error = null;
  trackEvent.mockClear();
});

describe("groupes", () => {
  it("un rythme inconnu se dit « À voir », un don reste à part, une famille d'accueil se passe chez soi", () => {
    expect(associationGroup(inconnue)).toBe("a_voir");
    expect(associationGroup(asso({ needs_details: [{ need: "benevoles", rhythm: "inventé" }] }))).toBe("a_voir");
    expect(associationGroup(dons)).toBe("dons");
    expect(associationGroup(asso({ needs: ["familles_accueil", "dons"] }))).toBe("chez_vous");
    expect(associationGroup(asso({ needs: ["participants"] }))).toBe("sorties");
    expect(associationGroup(mensuelle)).toBe("mensuel");
  });
  it("une association couvre son département et ceux qu'elle annonce", () => {
    expect(coversDepartment(secteur, "69")).toBe(true);
    expect(coversDepartment(secteur, "38")).toBe(true);
    expect(coversDepartment(secteur, "33")).toBe(false);
  });
});

describe("la liste", () => {
  it("titre de 60 caractères au plus, nom du site compris", () => {
    expect(`${ASSOCIATIONS_TITLE} | Guardiens`.length).toBeLessThanOrEqual(60);
  });
  it("sans département : toutes, rangées par rythme", async () => {
    show("/associations", <AssociationsListing />);
    const mois = await screen.findByTestId("rythme-mensuel");
    expect(within(mois).getByRole("link", { name: /Éco/ })).toHaveAttribute("href", "/associations/eco");
    expect(within(mois).getByText("Une demi-journée dehors.")).toBeInTheDocument();
    expect(screen.getByTestId("rythme-dons")).toHaveTextContent("Le Repère");
  });
  it("un département vide propose celles qui accueillent partout en France", async () => {
    show("/associations?departement=33", <AssociationsListing />);
    expect(await screen.findByRole("heading", { name: "En Gironde, commencez par celles-ci" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /REMPART/ })).toBeInTheDocument();
    expect(screen.queryByText("Le Repère")).toBeNull();
  });
  it("le choix d'un département change la liste, un code inconnu montre toute la France", async () => {
    show("/associations?departement=zz", <AssociationsListing />);
    await screen.findByRole("link", { name: /Le Repère/ });
    fireEvent.change(screen.getByLabelText(/Où êtes-vous/), { target: { value: "38" } });
    expect(await screen.findByRole("heading", { name: "1 association en Isère" })).toBeInTheDocument();
    expect(screen.queryByText("Le Repère")).toBeNull();
  });
  it("une lecture en échec se dit, elle ne se lit pas comme une liste vide", async () => {
    answer.error = { message: "panne" };
    show("/associations", <AssociationsListing />);
    expect(await screen.findByRole("alert")).toHaveTextContent("n'a pas pu se charger");
  });
});

describe("la fiche", () => {
  it("met en avant le temps demandé et compte le départ vers l'association", async () => {
    show("/associations/eco", <AssociationDetail />, "/associations/:slug");
    expect(await screen.findByRole("heading", { name: "Elle accueille des bénévoles" })).toBeInTheDocument();
    expect(screen.getByText(/plateforme publique du bénévolat/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "Devenir bénévole" }));
    expect(trackEvent).toHaveBeenCalledWith("association_link_clicked", expect.objectContaining({
      metadata: { slug: "eco", kind: "benevoles", host: "jeveuxaider.gouv.fr" }, transport: "beacon",
    }));
  });
  it("une association qui vit de dons propose un don, une seule fois", async () => {
    show("/associations/repere", <AssociationDetail />, "/associations/:slug");
    expect(await screen.findByRole("heading", { name: "Elle compte sur les dons" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Faire un don" })).toHaveLength(1);
  });
});

describe("pages département et ville", () => {
  it("cite d'abord les associations qui ont validé leur fiche, avec un seul lien vers la liste", async () => {
    answer.rows = [inconnue, secteur, mensuelle];
    show("/", <DepartmentAssociations departementName="Rhône" />);
    const links = await screen.findAllByRole("link");
    expect(links[0]).toHaveTextContent("Éco");
    expect(links[links.length - 1]).toHaveAttribute("href", "/associations?departement=69");
  });
  it("un département sans fiche n'affiche rien", async () => {
    const { container } = show("/", <DepartmentAssociations departementName="Gironde" />);
    await new Promise((r) => setTimeout(r, 20));
    expect(container).toBeEmptyDOMElement();
  });
});
