import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import FicheMembre, { type FicheMembreProps } from "@/components/fiche/FicheMembre";
import { EMPTY_HOME } from "@/lib/fiche/lecture";

vi.mock("@/components/shared/FavoriteButton", () => ({ default: () => null }));

const sit = { id: "s1", slug: "garde-a-moissac", title: "Une présence à la maison", start_date: "2027-05-17", end_date: "2027-05-28", cover_photo_url: null, by_period: false } as never;
const base = {
  id: "o1", firstName: "Claire", city: "Moissac", lives: "Vit à Moissac", avatarUrl: null, heroDesktop: "/h.webp", heroMobile: "/h.webp",
  own: false, signedIn: true, signupTo: "/inscription", onWrite: vi.fn(), onAsk: () => null, onOpenPhoto: vi.fn(), onOpenHeroPicker: vi.fn(),
  identityVerified: false, rating: { avg: 0, count: 0 }, grade: null, available: false, certifications: [], since: null, bio: [], loves: "",
  homeLine: "", facts: [], sitterPhotos: [], lockedPhotos: 0, together: [], reviews: [], stamps: [], experiences: [], completedSits: 0,
  questions: [], chosenQuestion: null, around: true, nearby: [], nearbyLabel: "", nearbyMore: null, affinity: null, application: null, proposeSit: null, report: null,
} as unknown as FicheMembreProps;
const show = (p: Partial<FicheMembreProps>) => render(<MemoryRouter><FicheMembre {...base} {...p} /></MemoryRouter>);

describe("ECH1, une annonce en ligne se traite par la candidature", () => {
  it("mène à l'annonce et n'ouvre aucun message", () => {
    show({ home: { ...EMPTY_HOME, sit, sitCount: 1 }, plan: { kind: "sit", sitId: "s1" } });
    expect(screen.getByRole("link", { name: "Voir son annonce" }).getAttribute("href")).toBe("/annonces/garde-a-moissac");
    expect(screen.queryByText(/Écrire|première question/)).toBeNull();
  });

  it("sans annonce, écrire reste possible", () => {
    show({ home: EMPTY_HOME, plan: { kind: "sitter" } });
    expect(screen.getByRole("button", { name: "Écrire à Claire" })).toBeTruthy();
  });

  it("la fiche ne crée plus de conversation d'annonce", () => {
    expect(readFileSync("src/components/fiche/FicheLiee.tsx", "utf8")).not.toContain("sit_application");
  });
});
