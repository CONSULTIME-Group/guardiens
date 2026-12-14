import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: null }) }));
import { lookConversationContext, lookConversationOrder, LOOK_MESSAGES_FIRST } from "@/lib/lookMessages";
import { sitterLookLine, sitterLookPlace } from "@/components/look/SitterLookRow";
import EmptyState from "@/components/shared/EmptyState";

const read = (p: string) => readFileSync(p, "utf8");

describe("LIS7 · recherche de gardiens au téléphone", () => {
  const src = read("src/components/search/SearchOwner.tsx");
  it("ville et Filtres en tête, le reste replié derrière Filtres", () => {
    expect(src).toContain('data-testid="sitters-look-bar"');
    expect(src).toContain("const lookHide = lookPhone && !lookFiltersOpen ? \" hidden\" : \"\";");
    expect(src).toContain('{isMobile && !lookPhone && (\n          <OwnerLocationPicker');
  });
  it("gardiens par 10, une ligne chacun, « Voir les N suivants »", async () => {
    const mod = await import("@/components/search/SearchOwner");
    expect(mod.LOOK_SITTERS_PAGE).toBe(10);
    expect(mod.lookSittersTitle("Lyon", "FR", "live")).toBe("Gardiens près de Lyon");
    expect(mod.lookSittersCount(42, "Lyon", 20)).toBe("42 gardiens à moins de 20 km");
    expect(mod.lookSittersCount(1, "", null)).toBe("1 gardien");
    expect(src).toContain("<SitterLookRow");
    expect(src).toContain("Voir les {Math.min(LOOK_SITTERS_PAGE, results.length - visibleCount)} suivants");
  });
  it("un seul h1 sur /search (le h1 du référencement y est déjà)", () => {
    expect(src).toContain('location.pathname.startsWith("/search") ? (\n            <h2');
  });
  it("la ligne dit le lieu et une phrase de présentation", () => {
    const s = { user_id: "u", _dist: 4, profile: { city: "Écully", first_name: "Camille", bio: "Retraitée, j'adore les chats et les jardins." } };
    expect(sitterLookPlace(s, "Lyon")).toBe("Écully · à 4 km");
    expect(sitterLookPlace({ ...s, _dist: 0 }, "Lyon")).toBe("Écully");
    expect(sitterLookLine(s)).toContain("Retraitée");
  });
});

describe("LIS7 · centre de récompenses replié", () => {
  it("collection et grades repliés au téléphone, déroulés pendant la visite d'Alma", () => {
    const src = read("src/pages/Recompenses.tsx");
    expect(src).toContain('const lookPhone = useIsMobile() && isLookOn() && params.get("visite") !== "1";');
    expect(src).toContain('<RewardsFold id="collection"');
    expect(src).toContain('<RewardsFold id="grades"');
    expect(src).toContain("{open && <div");
  });
});

describe("LIS7 · Mes annonces sans annonce", () => {
  it("ni recherche ni tri, aquarelle, phrase, bouton peint, lien vers les gardiens", () => {
    const src = read("src/pages/Sits.tsx");
    expect(src).toContain("{sits.length > 0 && !lookEmpty && (");
    render(
      <MemoryRouter>
        <EmptyState look illustration="sitterReady" title="Vous partez bientôt ?" description="Publiez vos dates." actionLabel="Publier une annonce" actionTo="/sits/create" secondaryLabel="Voir les gardiens près de chez vous" secondaryTo="/search?role=sitter" />
      </MemoryRouter>,
    );
    const cta = screen.getByRole("link", { name: "Publier une annonce" });
    expect(cta.getAttribute("data-look-btn")).toBe("pinceau");
    expect(screen.getByRole("link", { name: "Voir les gardiens près de chez vous" }).getAttribute("href")).toBe("/search?role=sitter");
  });
});

describe("LIS7 · Messages", () => {
  const now = Date.parse("2026-12-14T10:00:00Z");
  const c = (id: string, unread: number, mins: number, extra: object = {}) => ({ id, unread_count: unread, last_message: { created_at: new Date(now - mins * 60000).toISOString() }, ...extra });
  it("les réponses qui attendent d'abord, puis la plus récente", () => {
    const order = lookConversationOrder([c("a", 0, 1), c("b", 2, 300), c("c", 0, 10), c("d", 1, 5)]).map((x) => x.id);
    expect(order).toEqual(["d", "b", "a", "c"]);
    expect(LOOK_MESSAGES_FIRST).toBe(10);
  });
  it("chaque conversation dit son contexte", () => {
    expect(lookConversationContext({ unread_count: 0, sit_id: "s", sit: { title: "Garde à Écully" } })).toBe("Garde · Garde à Écully");
    expect(lookConversationContext({ unread_count: 0, small_mission_id: "m", small_mission: { title: "Trajet gare" } })).toBe("Coup de main · Trajet gare");
    expect(lookConversationContext({ unread_count: 0 })).toBeNull();
  });
  it("la liste du téléphone passe par lookList, l'ordinateur garde ses groupes", () => {
    const src = read("src/pages/Messages.tsx");
    expect(src).toContain("const lookList = isMobile && isLookOn();");
    expect(src).toContain('data-testid="messages-look-list"');
    expect(src).toContain("renderGroup(sitId, g.title");
  });
});
