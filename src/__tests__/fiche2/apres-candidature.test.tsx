/**
 * Lot FICHE2 (16/12/2026) : la fiche d'une annonce après la candidature.
 * Maquettes « v9 · Après la candidature » du canevas LGSuGz8vnMmcFQ4nk7guZo,
 * quatre choix de Jérémie du 16/12 (guide demandé, garde en cours, avis,
 * gardes proches).
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";

vi.mock("@/components/sits/OwnerResponsePendingNote", () => ({ default: () => null }));
vi.mock("@/components/notifications/PushMomentOffer", () => ({ default: () => null }));

import {
  FICHE2_LIVE,
  closedTitle,
  daysUntil,
  fiche2Active,
  fiche2State,
  guideRequestMessage,
  petNamesSentence,
  rankNearbySits,
  similarSearchHref,
  sitDay,
  untilLabel,
} from "@/lib/fiche2";
import { Fiche2StatusCard, Fiche2StickyBar, sitRangeLabel } from "@/components/sits/fiche2/Fiche2StatusCard";

const read = (p: string) => readFileSync(p, "utf8");
afterEach(cleanup);

describe("FICHE2 · état de la fiche", () => {
  it("interrupteur ouvert, ?fiche=off le retire", () => {
    expect(FICHE2_LIVE).toBe(true);
    expect(fiche2Active(true, undefined)).toBe(true);
    expect(fiche2Active(true, "off")).toBe(false);
    expect(fiche2Active(false, "on")).toBe(false);
  });
  it("en attente, retenu, en cours, terminée", () => {
    const st = (sitStatus: string, applicationStatus: string | null, extra = {}) =>
      fiche2State({ sitStatus, applicationStatus, hasApplied: !!applicationStatus, ...extra });
    expect(st("published", "pending")).toBe("waiting");
    expect(st("published", "viewed")).toBe("waiting");
    expect(st("published", "discussing")).toBe("waiting");
    expect(st("confirmed", "accepted")).toBe("chosen");
    expect(st("in_progress", "accepted")).toBe("in_progress");
    expect(st("completed", "accepted")).toBe("after");
    expect(st("archived", "accepted")).toBe("after");
  });
  it("close : refusée, retirée, autre gardien, annonce annulée ou expirée", () => {
    const st = (sitStatus: string, applicationStatus: string, extra = {}) =>
      fiche2State({ sitStatus, applicationStatus, hasApplied: true, ...extra });
    expect(st("published", "rejected")).toBe("closed");
    expect(st("confirmed", "pending")).toBe("closed");
    expect(st("cancelled", "viewed")).toBe("closed");
    expect(st("expired", "cancelled")).toBe("closed");
    expect(st("draft", "pending")).toBe("closed");
  });
  it("sans candidature, ou annulée et redéposable : l'ancienne carte garde la main", () => {
    expect(fiche2State({ sitStatus: "published", applicationStatus: null, hasApplied: false })).toBeNull();
    expect(fiche2State({ sitStatus: "published", applicationStatus: "cancelled", hasApplied: true, canReapply: true })).toBeNull();
    expect(fiche2State({ sitStatus: "published", applicationStatus: null, hasApplied: true })).toBe("waiting");
  });
});

describe("FICHE2 · dates et phrases", () => {
  const today = new Date(2026, 11, 15);
  it("jours avant, jour de garde", () => {
    expect(daysUntil("2026-12-23", today)).toBe(8);
    expect(untilLabel(8)).toBe("dans 8 jours");
    expect(untilLabel(1)).toBe("demain");
    expect(untilLabel(0)).toBe("aujourd'hui");
    expect(sitDay("2026-12-14", "2026-12-16", today)).toEqual({ day: 2, total: 3 });
  });
  it("noms des animaux, période, titres de la carte close", () => {
    expect(petNamesSentence(["Eristoff", "Minoush"])).toBe("Eristoff et Minoush");
    expect(petNamesSentence(["A", "B", "C"])).toBe("A, B et C");
    expect(sitRangeLabel("2026-12-23", "2026-12-25")).toBe("du mercredi 23 au vendredi 25 décembre");
    expect(closedTitle({ applicationStatus: "rejected", sitStatus: "confirmed", ownerFirstName: "Emma" })).toBe("Emma a choisi un autre gardien");
    expect(closedTitle({ applicationStatus: "cancelled", sitStatus: "published", ownerFirstName: "Emma" })).toBe("Vous avez retiré votre candidature");
    expect(closedTitle({ applicationStatus: "pending", sitStatus: "draft", ownerFirstName: "Emma", unpublishedReason: "found_offline" })).toBe("Emma a trouvé son gardien");
    expect(closedTitle({ applicationStatus: "pending", sitStatus: "expired", ownerFirstName: "Emma" })).toBe("Les dates de cette garde sont passées");
  });
  it("le message du guide nomme ce que le guide contient", () => {
    const m = guideRequestMessage("Emma", "Léa");
    expect(m.startsWith("Bonjour Emma,")).toBe(true);
    expect(m).toContain("guide de la maison");
    expect(m.endsWith("Léa")).toBe(true);
    expect(m).not.toMatch(/[–—]/);
  });
  it("recherche préremplie", () => {
    expect(similarSearchHref("Lyon", "2026-12-23", "2026-12-25")).toBe("/search?ville=Lyon&debut=2026-12-23&fin=2026-12-25");
    expect(similarSearchHref(null, null, null)).toBe("/search");
  });
});

describe("FICHE2 · gardes proches (choix 4)", () => {
  const ref = { id: "ref", city: "Lyon", departement_code: "69", start_date: "2026-12-23", end_date: "2026-12-25" };
  const s = (id: string, city: string, dep: string, start: string, end: string) => ({ id, slug: id, title: id, city, departement_code: dep, start_date: start, end_date: end });
  it("mêmes dates et même ville d'abord, puis même ville, puis le département", () => {
    const out = rankNearbySits(ref, [
      s("dep-dates", "Villeurbanne", "69", "2026-12-24", "2026-12-26"),
      s("ville", "lyon", "69", "2027-01-10", "2027-01-12"),
      s("ville-dates", "Lyon", "69", "2026-12-20", "2026-12-23"),
      s("dep", "Écully", "69", "2026-12-01", "2026-12-05"),
      s("ailleurs", "Paris", "75", "2026-12-23", "2026-12-25"),
      s("ref", "Lyon", "69", "2026-12-23", "2026-12-25"),
    ], 5);
    expect(out.map((x) => x.id)).toEqual(["ville-dates", "ville", "dep-dates", "dep"]);
  });
  it("trois au plus", () => {
    const many = Array.from({ length: 6 }, (_, i) => s(`v${i}`, "Lyon", "69", `2027-01-0${i + 1}`, `2027-01-0${i + 2}`));
    expect(rankNearbySits(ref, many)).toHaveLength(3);
  });
});

const base = {
  sitId: "sit-1",
  ownerFirstName: "Emma",
  startDate: "2026-12-23",
  endDate: "2026-12-25",
  petNames: ["Eristoff", "Minoush"],
  applicationStatus: "pending",
  searchHref: "/search?ville=Lyon",
  onOpenConversation: () => {},
  today: new Date(2026, 11, 15),
};
const card = (props: any) => render(<MemoryRouter><Fiche2StatusCard {...base} {...props} /></MemoryRouter>);

describe("FICHE2 · la carte d'état", () => {
  it("en attente : le mot est chez Emma, relire, retirer", () => {
    card({ state: "waiting", receiptLine: "Votre candidature est arrivée chez Emma hier, ouverte ce matin.", onWithdraw: () => {} });
    expect(screen.getByText("Votre mot est chez Emma")).toBeTruthy();
    expect(screen.getByTestId("application-receipt-line")).toBeTruthy();
    expect(screen.getByText("Relire mon message")).toBeTruthy();
    expect(screen.getByText("Retirer ma candidature")).toBeTruthy();
  });
  it("retenu : choisi, animaux, dates, dans 8 jours", () => {
    card({ state: "chosen", applicationStatus: "accepted" });
    expect(screen.getByText("Emma vous a choisi")).toBeTruthy();
    expect(screen.getByText(/Garde confirmée · dans 8 jours/)).toBeTruthy();
    expect(screen.getByText("Eristoff et Minoush vous attendent du mercredi 23 au vendredi 25 décembre.")).toBeTruthy();
  });
  it("en cours : jour N sur M, le guide d'abord, ou sa demande (choix 2 et 1)", () => {
    card({ state: "in_progress", applicationStatus: "accepted", startDate: "2026-12-14", endDate: "2026-12-16", guideExists: true, guideHref: "/house-guide/p1" });
    expect(screen.getByText(/jour 2 sur 3/)).toBeTruthy();
    expect(screen.getByTestId("fiche2-open-guide")).toBeTruthy();
    cleanup();
    card({ state: "in_progress", applicationStatus: "accepted", guideExists: false, onAskGuide: () => {} });
    expect(screen.getByText("Demander le guide à Emma")).toBeTruthy();
  });
  it("terminée : l'avis (choix 3)", () => {
    card({ state: "after", applicationStatus: "accepted", onReview: () => {} });
    expect(screen.getByText("Comment s'est passée la garde chez Emma ?")).toBeTruthy();
    cleanup();
    card({ state: "after", applicationStatus: "accepted", hasReviewed: true });
    expect(screen.getByText("Merci pour votre avis")).toBeTruthy();
  });
  it("close : titre, merci, gardes proches", () => {
    card({ state: "closed", applicationStatus: "rejected", closedTitle: "Emma a choisi un autre gardien", applicationCreatedAt: "2026-12-15" });
    expect(screen.getByText("Emma a choisi un autre gardien")).toBeTruthy();
    expect(screen.getByText(/Votre candidature du 15 décembre/)).toBeTruthy();
    expect(screen.getByTestId("fiche2-similar").getAttribute("href")).toBe("/search?ville=Lyon");
  });
});

describe("FICHE2 · barre du bas", () => {
  const bar = (props: any) => render(<MemoryRouter><Fiche2StickyBar ownerFirstName="Emma" searchHref="/search" lookPhone={false} onOpenConversation={() => {}} {...props} /></MemoryRouter>);
  it("le geste de chaque état", () => {
    bar({ state: "waiting", applicationCreatedAt: "2026-12-15" });
    expect(screen.getByText("Voir mon message")).toBeTruthy();
    cleanup();
    bar({ state: "chosen" });
    expect(screen.getByText("Écrire à Emma")).toBeTruthy();
    cleanup();
    bar({ state: "closed" });
    expect(screen.getByText("Voir les gardes près de chez vous")).toBeTruthy();
    cleanup();
    const { container } = bar({ state: "after", hasReviewed: true });
    expect(container.querySelector('[data-testid="fiche2-sticky"]')).toBeNull();
  });
});

describe("FICHE2 · branchements dans la fiche du gardien", () => {
  const src = read("src/components/sits/views/SitterSitView.tsx");
  it("carte, étapes, accord remonté, gardes proches, barre", () => {
    expect(src).toContain("fiche2State({ sitStatus: sit.status, applicationStatus: myApplicationStatus, hasApplied, canReapply })");
    expect(src).toContain("<Fiche2StatusCard");
    expect(src).toContain('{f2 === "chosen" && currentUserId && (');
    expect(src).toContain("{f2Chosen && accordNode}");
    expect(src).toContain("{!f2Chosen && accordNode}");
    expect(src).toContain('{f2 === "closed" && (');
    expect(src).toContain("{applySurface === \"apply\" && !f2 && (() => {");
    expect(src).toContain("{!f2 && <SitterStatusBanner");
    expect(src).toContain("<Fiche2StickyBar");
  });
  it("la carte de l'accord dit facultatif, sans rappel de gratuité", () => {
    expect(src).toContain("Un accord de garde facultatif est disponible");
    expect(src).not.toContain("Guardiens est gratuit");
  });
  it("aucun tiret long dans les textes du lot", () => {
    for (const f of [
      "src/lib/fiche2.ts",
      "src/components/sits/fiche2/Fiche2StatusCard.tsx",
      "src/components/sits/fiche2/Fiche2BeforeSteps.tsx",
      "src/components/sits/fiche2/Fiche2NearbySits.tsx",
      "src/components/sits/fiche2/OwnerMessageSheet.tsx",
    ]) expect(read(f)).not.toMatch(/[–—]/);
  });
});
