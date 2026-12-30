/** Donner de son temps à une association : la case du profil, l'accord aux emails et la politique 14 (lot ASSO-5b). */
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const upsert = vi.fn();
const erase = vi.fn();
const maybeSingle = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle }) }), upsert, delete: () => ({ eq: erase }) }) },
}));
const trackEvent = vi.fn();
vi.mock("@/lib/analytics", () => ({ trackEvent: (...a: unknown[]) => trackEvent(...a) }));
vi.mock("@/hooks/use-toast", () => ({ toast: vi.fn() }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicHeader", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicFooter", () => ({ default: () => null }));

import VolunteerAvailabilityBlock from "@/components/profile/VolunteerAvailabilityBlock";
import Privacy from "@/pages/Privacy";
import { LEGAL_VERSIONS } from "@/config/legalVersions";
import { VOLUNTEER_CHECKBOX_LABEL, VOLUNTEER_NOTIFY_LABEL, currentCauses, currentSkills } from "@/lib/volunteerAvailability";

const at = (day: string) => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(`${day}T12:00:00Z`));
};
const block = () => render(<MemoryRouter><VolunteerAvailabilityBlock userId="u1" postalCode="74000" activeRole="sitter" /></MemoryRouter>);
const main = () => screen.getByRole("checkbox", { name: VOLUNTEER_CHECKBOX_LABEL });
const notify = () => screen.queryByRole("checkbox", { name: VOLUNTEER_NOTIFY_LABEL });
const ready = () => waitFor(() => expect(main()).not.toBeDisabled());

beforeEach(() => {
  upsert.mockReset().mockResolvedValue({ error: null });
  erase.mockReset().mockResolvedValue({ error: null });
  maybeSingle.mockReset().mockResolvedValue({ data: null, error: null });
  trackEvent.mockReset();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("la case du profil", () => {
  it("s'ouvre d'un geste, la case email est à part et vide", async () => {
    at("2027-01-02");
    block();
    await ready();
    expect(screen.queryByText("Ce que je peux faire")).toBeNull();
    fireEvent.click(main());
    expect(screen.getByText("Qui j'aimerais aider")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /74 Haute-Savoie/ })).toBeInTheDocument();
    expect(notify()).not.toBeChecked();
  });
  it("enregistre sans accord, puis avec accord et la version du texte", async () => {
    at("2027-01-02");
    block();
    await ready();
    fireEvent.click(main());
    fireEvent.click(screen.getByRole("button", { name: "La nature" }));
    fireEvent.click(screen.getByRole("button", { name: "Bricoler" }));
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(upsert).toHaveBeenCalledTimes(1));
    expect(upsert.mock.calls[0][0]).toEqual({ user_id: "u1", available: true, causes: ["La nature"], skills: ["Bricoler"], departments: ["74"], frequency: null, notify_email: false, notify_text_version: null });
    await ready();
    fireEvent.click(notify()!);
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(upsert).toHaveBeenCalledTimes(2));
    expect(upsert.mock.calls[1][0]).toMatchObject({ notify_email: true, notify_text_version: "asso5b-2" });
  });
  it("avant la politique 14, aucun accord n'est demandé ni écrit", async () => {
    at("2027-01-01");
    block();
    await ready();
    fireEvent.click(main());
    expect(notify()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(upsert).toHaveBeenCalled());
    expect(upsert.mock.calls[0][0]).not.toHaveProperty("notify_email");
  });
  it("une réponse d'avant se lit avec les mots d'aujourd'hui, sans accord", async () => {
    at("2027-01-02");
    maybeSingle.mockResolvedValue({ data: { available: true, causes: null, skills: ["Transporter un animal", "Comptabilité", "Autre"], departments: ["69"], frequency: "ponctuel", notify_email: false }, error: null });
    block();
    expect(await screen.findByRole("button", { name: "Les animaux" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Conduire un animal" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Aider à distance" })).toHaveAttribute("aria-pressed", "true");
    expect(notify()).not.toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Effacer mes réponses" }));
    await waitFor(() => expect(erase).toHaveBeenCalledWith("user_id", "u1"));
    await waitFor(() => expect(main()).not.toBeChecked());
  });
  it("une lecture en échec ne montre jamais un formulaire vide", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: { message: "coupure" } });
    block();
    expect(await screen.findByText(/n'ont pas pu se charger/)).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });
  it("les anciennes réponses n'inventent rien", () => {
    expect(currentSkills(["Bricolage", "Informatique", "Juridique"])).toEqual(["Bricoler", "Aider à distance"]);
    expect(currentCauses({ available: false, causes: null })).toEqual([]);
    expect(currentCauses({ available: true, causes: [] })).toEqual([]);
  });
});

describe("la politique 14", () => {
  const show = (day: string, qs = "") => { at(day); return render(<MemoryRouter initialEntries={[`/confidentialite${qs}`]}><Privacy /></MemoryRouter>).container; };
  it("décrit les réponses et les emails, à sa date", () => {
    const page = show("2027-01-02", "?version=14");
    const text = page.textContent ?? "";
    for (const part of ["Version 14", "3.14 Aider une association", "une fois par mois au plus", "Aide aux associations et emails « Prévenez-moi » : consentement", "Réponses sur l'aide aux associations : jusqu'à ce que vous les effaciez"]) expect(text).toContain(part);
    expect(page.querySelector("#aider-une-association")).not.toBeNull();
    expect(text).not.toMatch(/[\u2013\u2014]/);
  });
  it("le lien « Ce que nous gardons » descend au bon article", async () => {
    const down = vi.fn();
    Element.prototype.scrollIntoView = down;
    const page = show("2027-01-02", "#aider-une-association");
    await waitFor(() => expect(down).toHaveBeenCalled());
    expect(down.mock.contexts[0]).toBe(page.querySelector("#aider-une-association"));
  });
  it("la version 13 garde son texte", () => {
    for (const [day, qs] of [["2027-01-01", "?version=13"], ["2027-01-02", "?version=13"]]) {
      expect(show(day, qs).textContent).not.toContain("3.14");
      cleanup();
    }
  });
  it("même date dans le site et en base, copies identiques", () => {
    const v = LEGAL_VERSIONS.find((x) => x.document === "privacy" && x.version === "14")!;
    const sql = readFileSync("scripts/db/a-appliquer/asso5b.sql", "utf8");
    expect(sql).toContain(`('privacy', '14', DATE '${v.publishedOn}', DATE '${v.effectiveOn}', ${v.requiresReaccept})`);
    expect(readFileSync("drizzle/migrations/0292_asso5b_prevenir.sql", "utf8")).toBe(sql);
  });
});
