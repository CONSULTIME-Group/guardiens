// Lot NAV1 (27/12/2026) : menu de l'espace membre à l'ordinateur, et pastille du gardien.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { buildSidebar, isEntryActive } from "@/lib/sidebarModel";
import { buildUserMenuEntries, type UserMenuItem } from "@/lib/userMenuModel";

const h = vi.hoisted(() => ({
  user: { id: "u1", firstName: "jeanne", role: "sitter" } as any,
  activeRole: "sitter",
  setActiveRole: vi.fn(),
  counts: { unreadCount: 0, ownerInboxCount: 0, sitterActionCount: 0, missionBadgeCount: 0 },
  access: true,
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: h.user, activeRole: h.activeRole, setActiveRole: h.setActiveRole, logout: vi.fn() }) }));
vi.mock("@/hooks/useNavBadgeCounts", () => ({ useNavBadgeCounts: () => h.counts }));
vi.mock("@/hooks/useSubscriptionAccess", () => ({ useSubscriptionAccess: () => ({ hasAccess: h.access }) }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: true }) }));
vi.mock("@/hooks/useKeysGrades", () => ({ useKeysEnabled: () => ({ enabled: true }) }));
vi.mock("@/hooks/useAdmin", () => ({ useAdmin: () => ({ isAdmin: false }) }));
vi.mock("@/components/keys/Carnet", () => ({ KeysIdentityBits: () => null }));
vi.mock("@/components/layout/NotificationBell", () => ({ default: () => null }));
vi.mock("@/components/feedback/FeedbackDialog", () => ({ default: () => null }));
vi.mock("@/components/premium/ActivateRoleDialog", () => ({ default: () => null }));
vi.mock("@/components/premium/PremiumGateDialog", () => ({ default: ({ open, featureName }: any) => (open ? <p>verrou {featureName}</p> : null) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import { Sidebar } from "@/components/layout/MemberSidebar";

const show = (path = "/dashboard") => render(<MemoryRouter initialEntries={[path]}><Sidebar /></MemoryRouter>);
const nav = () => screen.getByRole("navigation", { name: "Navigation principale" });
const current = () => nav().querySelector('[aria-current="page"]')?.textContent ?? null;

beforeEach(() => {
  cleanup();
  h.user = { id: "u1", firstName: "jeanne", role: "sitter" };
  h.activeRole = "sitter";
  h.access = true;
  h.counts = { unreadCount: 0, ownerInboxCount: 0, sitterActionCount: 0, missionBadgeCount: 0 };
  h.setActiveRole.mockClear();
});

describe("NAV1, ordre et contenu", () => {
  it("le gardien et le propriétaire ont chacun leurs liens, dans l'ordre d'usage", () => {
    const labels = (r: "owner" | "sitter") => buildSidebar(r, { outingsOpen: true, rewardsOpen: true }).main.map((e) => e.label);
    expect(labels("sitter")).toEqual(["Accueil", "Annonces", "Mes candidatures", "Trouver un gardien", "Messages", "Entraide et sorties", "Centre de récompenses"]);
    expect(labels("owner")).toEqual(["Accueil", "Mes annonces", "Trouver un gardien", "Trouver une garde", "Messages", "Entraide et sorties", "Centre de récompenses"]);
    expect(buildSidebar("owner").main.some((e) => e.to === "/recompenses")).toBe(false);
  });

  it("aucune page de l'ancien menu n'est perdue (les chantiers sont un onglet de l'entraide)", () => {
    const m = buildSidebar("sitter", { outingsOpen: true, rewardsOpen: true });
    expect(m.discover.map((d) => d.to)).toEqual(["/associations", "/guides", "/races", "/conseils", "/actualites"]);
    expect(isEntryActive("/projets/haie-a-lyon", m.main.find((e) => e.key === "entraide")!)).toBe(true);
  });
});

describe("NAV1, rendu", () => {
  it.each([["/sorties", "Entraide et sorties"], ["/questions", "Entraide et sorties"], ["/petites-missions/creer", "Entraide et sorties"], ["/sits/abc", "Annonces"], ["/mes-candidatures", "Mes candidatures"], ["/recherche-gardiens", "Trouver un gardien"]])(
    "%s allume « %s »", (path, label) => {
      show(path);
      expect(current()).toBe(label);
    });

  it("/sits-autre-chose n'allume rien", () => {
    show("/sitsautre");
    expect(current()).toBeNull();
  });

  it("« Découvrir » est replié, s'ouvre au clic, et de lui-même sur une de ses pages", () => {
    show();
    const button = within(nav()).getByRole("button", { name: "Découvrir" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(within(nav()).getByRole("link", { name: "Le journal" })).toBeTruthy();
    cleanup();
    show("/guides/lyon");
    expect(current()).toBe("Guides locaux");
    expect(within(nav()).getByRole("button", { name: "Découvrir" }).getAttribute("aria-expanded")).toBe("true");
  });

  it("le choix de l'espace ne paraît que pour un compte « les deux »", () => {
    show();
    expect(screen.queryByTestId("sidebar-role")).toBeNull();
    cleanup();
    h.user = { ...h.user, role: "both" };
    show();
    fireEvent.click(screen.getByRole("button", { name: "Je fais garder" }));
    expect(h.setActiveRole).toHaveBeenCalledWith("owner", "menu_lateral");
  });

  it("« Publier » reste affiché et le prénom ouvre le compte", () => {
    show();
    expect(screen.getByRole("button", { name: "Publier" })).toBeTruthy();
    expect(screen.getByTestId("sidebar-identity-name").textContent).toBe("Jeanne");
    expect(screen.getByTestId("sidebar-identity").textContent).toContain("Profil et réglages");
  });

  it("chaque pastille est sur son lien", () => {
    h.counts = { unreadCount: 2, ownerInboxCount: 9, sitterActionCount: 1, missionBadgeCount: 0 };
    show();
    expect(within(nav()).getByRole("link", { name: /Messages/ }).textContent).toBe("Messages2");
    expect(within(nav()).getByRole("link", { name: /Mes candidatures/ }).textContent).toBe("Mes candidatures1");
  });

  it("un gardien sans accès garde le verrou de la recherche", () => {
    h.access = false;
    show();
    fireEvent.click(within(nav()).getByRole("button", { name: /Annonces/ }));
    expect(screen.getByText(/verrou la recherche d'annonces/)).toBeTruthy();
  });
});

describe("NAV1, menu du compte", () => {
  const items = (singleRole?: "owner" | "sitter") =>
    buildUserMenuEntries({ profileTo: "/profile", publicTo: "/x", isSitterView: true, isAdmin: false, singleRole }).filter((e): e is UserMenuItem => e !== "separator");
  it("un compte à un seul rôle ouvre l'autre côté d'ici", () => {
    expect(items("sitter").find((e) => e.key === "faire_garder")).toMatchObject({ label: "Faire garder ma maison", to: "/sits/create" });
    expect(items("owner").find((e) => e.key === "devenir_gardien")).toMatchObject({ action: "become_sitter" });
    expect(items().some((e) => e.key === "faire_garder" || e.key === "devenir_gardien")).toBe(false);
  });
});
