/**
 * Lot PUB-R2 (20/12/2026, audit du rond central, maquette « Guardiens, rond
 * central Publier avant et après » https://claude.ai/artifact/R3nHA33Cfsxkx3ZJcqXenc,
 * « ok go » de Jérémie) : le rond du gardien passe de « Dispo » à « Publier ».
 * L'interrupteur « Je suis disponible » se règle en tête de /publier ; pour un
 * gardien seul, la garde passe en dernier et dit « Vous partez aussi ? ».
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { bottomNavFab, SITTER_AVAILABILITY_PATH } from "@/lib/bottomNavFab";
import { AVAILABILITY_COPY, PUBLISH_COPY, publishChoices, SITTER_ONLY_GARDE_EYEBROW } from "@/lib/publishChoices";

const auth = vi.hoisted(() => ({ value: { user: { id: "u1", role: "sitter" }, activeRole: "sitter" } as any }));
const db = vi.hoisted(() => ({ available: false, updates: [] as any[], events: [] as any[] }));

/* Lot TDB2g : ce fichier verrouille l'ancien accueil, gardé pour le retour en arrière (?accueil=off). */
vi.mock("@/lib/homeV2Switch", async (o) => ({ ...(await o<any>()), isHomeV2On: () => false }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => auth.value }));
vi.mock("@/hooks/useOutingsEnabled", () => ({ useOutingsEnabled: () => ({ enabled: true }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: (t: string, o: any) => { db.events.push([t, o]); } }));
vi.mock("@/lib/myProfile", () => ({
  fetchMySitterProfile: async () => ({ data: { is_available: db.available }, error: null }),
  patchMyProfileCache: () => {},
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      update: (row: any) => ({ eq: async () => { db.updates.push(row); return { error: null }; } }),
    }),
  },
}));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));

import Publier from "@/pages/Publier";

const renderPage = () => render(<MemoryRouter><Publier /></MemoryRouter>);

beforeEach(() => {
  db.available = false;
  db.updates = [];
  db.events = [];
  auth.value = { user: { id: "u1", role: "sitter" }, activeRole: "sitter" };
});

describe("PUB-R2 : rond central", () => {
  it("« Publier » pour les deux rôles, hors entraide et sorties", () => {
    for (const owner of [true, false]) {
      for (const p of ["/dashboard", "/search", "/sits", "/mes-candidatures"]) {
        expect(bottomNavFab(p, owner)).toEqual({ to: "/publier", label: "Publier", ariaLabel: "Publier", icon: "plus" });
      }
    }
    expect(bottomNavFab("/sorties", false).to).toBe("/sorties/proposer");
    expect(bottomNavFab("/petites-missions", false).to).toBe("/petites-missions/creer");
  });
  it("l'adresse des disponibilités reste pour les emails et la porte d'affinité", () => {
    expect(SITTER_AVAILABILITY_PATH).toBe("/profile?focus=availability");
  });
});

describe("PUB-R2 : ordre des choix", () => {
  it("gardien seul : la garde en dernier, « Vous partez aussi ? »", () => {
    const c = publishChoices("sitter", true, true);
    expect(c.map((x) => x.kind)).toEqual(["coup_de_main", "sortie", "chantier", "garde"]);
    expect(c[3].eyebrow).toBe(SITTER_ONLY_GARDE_EYEBROW);
  });
  it("propriétaire et double rôle : ordre de DEP-E2 inchangé", () => {
    expect(publishChoices("owner", true).map((x) => x.kind)).toEqual(["garde", "coup_de_main", "sortie", "chantier"]);
    expect(publishChoices("sitter", true, false).map((x) => x.kind)).toEqual(["garde", "coup_de_main", "sortie", "chantier"]);
  });
  it("textes sans tiret de phrase ni tournure négative imposée", () => {
    const all = [...Object.values(AVAILABILITY_COPY), SITTER_ONLY_GARDE_EYEBROW, ...Object.values(PUBLISH_COPY)].join(" ");
    expect(all).not.toMatch(/[—–]/);
  });
});

describe("PUB-R2 : /publier côté gardien", () => {
  it("montre l'interrupteur, le bascule et le mesure", async () => {
    renderPage();
    const sw = await screen.findByRole("switch", { name: AVAILABILITY_COPY.title });
    expect(screen.getByText(AVAILABILITY_COPY.off)).toBeTruthy();
    fireEvent.click(sw);
    await waitFor(() => expect(screen.getByText(AVAILABILITY_COPY.on)).toBeTruthy());
    expect(db.updates).toEqual([{ is_available: true }]);
    expect(db.events.some(([t, o]) => t === "sitter_availability_toggled" && o.metadata.on === true && o.metadata.source === "publier")).toBe(true);
  });
  it("gardien seul : la garde ferme la liste", async () => {
    renderPage();
    await screen.findByTestId("publish-availability");
    const items = screen.getByTestId("publish-choices").querySelectorAll("li");
    expect(items[items.length - 1].textContent).toContain(SITTER_ONLY_GARDE_EYEBROW);
  });
  it("propriétaire : aucun interrupteur", async () => {
    auth.value = { user: { id: "u2", role: "owner" }, activeRole: "owner" };
    renderPage();
    expect(screen.queryByTestId("publish-availability")).toBeNull();
    expect(screen.getByTestId("publish-choices").querySelectorAll("li")[0].textContent).toContain("Vous partez");
  });
  it("le rond n'apparaît pas sur /publier (la page porte ses actions)", () => {
    expect(readFileSync("src/lib/bottomNavFab.ts", "utf8")).toContain('"/publier",');
  });
});
