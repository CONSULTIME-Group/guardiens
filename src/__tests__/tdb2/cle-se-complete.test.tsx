/** Lot CLE15 (26/12/2026) : la clé se complète, règle des grades inchangée. */
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { celebrateKey, firstKey, reviewTitle, withConfirmedGesture } from "@/lib/firstKey";
import { GRADE_LADDER } from "@/lib/keysGrades";
import FirstKeyBand, { KeyCompleteBand } from "@/components/home2/FirstKeyBand";

const grade = (x = {}) => ({ level: 1, points: 64, facts: 0, families: 0, published: false, owner_sits: 0, commune: "Annecy", active_weeks: 1, ...x }) as any;
const full = { profile_completion: 80, identity_verified: true, identity_verification_status: "verified" };
const claire = { name: "Claire", sitId: "s1", leads: false };

describe("étapes de la clé", () => {
  it("la règle du grade reste 50 points et un geste confirmé", () => expect(GRADE_LADDER[2]).toEqual({ points: 50, facts: 1 }));
  it("ruban : profil à 60 % et identité vérifiée", () => {
    expect(firstKey(grade(), full, "sitter", null)).toMatchObject({ ribbon: true, image: 2, current: "name", link: null });
    expect(firstKey(grade(), { ...full, identity_verified: false }, "sitter", null)).toMatchObject({ ribbon: false, image: 1, link: { to: "/settings?section=security&src=first_key" } });
    expect(firstKey(grade(), { ...full, profile_completion: 40 }, "sitter", null)?.link?.to).toBe("/profile");
    expect(firstKey(grade(), { ...full, identity_verified: false, identity_verification_status: "pending" }, "sitter", null)?.link).toBeNull();
  });
  it("s'efface dès un geste confirmé, au grade atteint, ou sans profil lu", () => {
    expect(firstKey(grade({ facts: 1, points: 30 }), full, "sitter", null)).toBeNull();
    expect(firstKey(grade({ level: 2, facts: 1 }), full, "sitter", null)).toBeNull();
    expect(firstKey(grade(), null, "sitter", null)).toBeNull();
  });
  it("avis attendu : une seule porte, celle de l'écran quand il la montre déjà", () => {
    expect(firstKey(grade(), full, "sitter", claire)?.link?.to).toBe("/review/s1");
    expect(firstKey(grade(), full, "sitter", { ...claire, leads: true })?.link).toBeNull();
    expect(reviewTitle(claire, "sitter")).toBe("Racontez votre garde chez Claire");
    expect(reviewTitle({ ...claire, name: null }, "owner")).toBe("Racontez votre garde");
  });
});

it("balade au programme : la phrase parle d'elle", () => {
  const k = firstKey(grade(), full, "sitter", null)!;
  expect(withConfirmedGesture(k, "partager_balade").text).toContain("Votre balade, une fois publiée");
  expect(withConfirmedGesture(k, "poser_question")).toBe(k);
});

describe("fête de la clé complète", () => {
  beforeEach(() => localStorage.clear());
  it("le jour de la découverte seulement, au grade 2 seulement", () => {
    expect(celebrateKey(1, "u", "2026-12-26")).toBe(false);
    expect(celebrateKey(2, "u", "2026-12-26")).toBe(true);
    expect(celebrateKey(2, "u", "2026-12-26")).toBe(true);
    expect(celebrateKey(2, "u", "2026-12-27")).toBe(false);
    expect(celebrateKey(3, "v", "2026-12-26")).toBe(false);
  });
  it("sans grade affiché, la phrase ne promet pas de visibilité", () => {
    render(<MemoryRouter><KeyCompleteBand firstName="Camille" profileHref="/x" shown={false} /></MemoryRouter>);
    expect(screen.getByTestId("key-complete").textContent).not.toMatch(/candidatures/);
  });
});

describe("bloc", () => {
  it("le geste a sa porte : celle du ruban s'efface", () => {
    const k = firstKey(grade(), { ...full, identity_verified: false }, "sitter", null)!;
    render(<MemoryRouter><FirstKeyBand k={k} eyebrow="e" title="t" gain={17} cta={{ to: "/y", label: "Faire" }} /></MemoryRouter>);
    expect(screen.queryByText("Vérifier mon identité")).toBeNull();
    expect(screen.getByTestId("first-key-steps").querySelectorAll("li")).toHaveLength(3);
  });
  it("aucun tiret long, aucun « voisin »", () => {
    for (const f of ["src/lib/firstKey.ts", "src/components/home2/FirstKeyBand.tsx"]) expect(readFileSync(f, "utf8")).not.toMatch(/[—–]|voisin/i);
  });
});
