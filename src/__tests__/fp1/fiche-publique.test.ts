import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const calls: { table: string; select: string }[] = [];
let session: unknown = null;
vi.mock("@/integrations/supabase/client", () => {
  const chain = (table: string) => {
    const q: any = {
      select: (cols: string) => { calls.push({ table, select: cols }); return q; },
      eq: () => q, in: () => q, not: () => q, order: () => q,
      range: async () => ({ data: [{ id: "a", start_date: "2027-01-31", end_date: "2027-02-10" }], error: null, count: 1 }),
    };
    return q;
  };
  return { supabase: { from: chain, auth: { getSession: async () => ({ data: { session } }) } } };
});

import { readOwnerSits } from "@/lib/ownerSitsRead";
import { animalsInSentence, buildPublicSitterProfilePresentation, ownerContactLabels, ownerProfileDescription } from "@/lib/publicSitterProfilePresentation";
import { publicRadiusKm } from "@/lib/sitterProfileFacts";
import { profileCameFrom, profileClickTarget } from "@/lib/publicProfileClicks";

describe("FP1, annonces d'un propriétaire sur sa fiche", () => {
  beforeEach(() => { calls.length = 0; session = null; });

  it("visiteur : la vue publique, une période, jamais la table", async () => {
    const { data } = await readOwnerSits("u", 0, 49);
    expect(calls.map((c) => c.table)).toEqual(["public_open_sits"]);
    expect(calls[0].select).toContain("start_date:period_start");
    expect(data[0].by_period).toBe(true);
  });

  it("membre : la table et ses dates exactes", async () => {
    session = { user: {} };
    const { data } = await readOwnerSits("u", 0, 49);
    expect(calls.map((c) => c.table)).toEqual(["sits"]);
    expect(data[0].by_period).toBe(false);
  });

  it("la fiche ne lit plus la table sits elle-même", () => {
    expect(readFileSync("src/pages/PublicSitterProfile.tsx", "utf8")).not.toMatch(/\.from\(['"]sits['"]\)/);
  });
});

describe("FP1, textes", () => {
  it("un propriétaire seul est présenté comme propriétaire", () => {
    const p = buildPublicSitterProfilePresentation({ firstName: "magali", city: "Siros", role: "owner" });
    expect(p.pageTitle).toBe("Magali fait garder sa maison à Siros");
    expect(ownerProfileDescription("Magali", "Siros")).not.toContain("garde vos");
  });
  it("gardien et double rôle gardent leur titre", () => {
    expect(buildPublicSitterProfilePresentation({ firstName: "Eric", city: "Nice", role: "both" }).pageTitle).toBe("Eric, gardien à Nice");
  });
  it("« Tous » se dit « animaux »", () => {
    expect(animalsInSentence(["Tous"])).toBe("animaux");
    expect(animalsInSentence([])).toBe("animaux");
    expect(animalsInSentence(["Chiens", "Chats", "Chevaux"])).toBe("chiens, chats et chevaux");
  });
  it("prénom long : bouton sans prénom", () => {
    expect(ownerContactLabels("Magali").member).toBe("Proposer mes services à Magali");
    expect(ownerContactLabels("Christophe et Laurence").visitor).toBe("S'inscrire pour lui écrire");
  });
});

describe("FP1b, distance", () => {
  it("une valeur écrite d'office par la base n'est jamais prêtée au gardien", () => {
    expect([null, undefined, 0, 30, 100].map(publicRadiusKm)).toEqual([null, null, null, null, null]);
    expect([10, 50, 200].map(publicRadiusKm)).toEqual([10, 50, 200]);
  });
});

describe("FP1, mesure", () => {
  const at = (html: string, sel: string) => {
    const d = document.createElement("div");
    d.innerHTML = html;
    return profileClickTarget(d.querySelector(sel));
  };
  it("range chaque clic", () => {
    expect(at('<div data-hero-cta><a data-look-btn="pinceau" href="/inscription?x"><b>x</b></a></div>', "b")).toBe("contacter");
    expect(at("<div data-hero-cta><button>coeur</button></div>", "button")).toBe("favori");
    expect(at('<a href="/annonces/x"><i></i></a>', "i")).toBe("annonce");
    expect(at('<a href="/gardiens/x">x</a>', "a")).toBe("autre_fiche");
    expect(at('<button data-profile-tab="proprio">x</button>', "button")).toBeNull();
    expect(at("<p>texte</p>", "p")).toBeNull();
  });
  it("la provenance ne garde que la rubrique", () => {
    expect(profileCameFrom("/annonces/ma-maison")).toBe("annonces");
    expect(profileCameFrom("/")).toBe("accueil");
    expect(profileCameFrom(null)).toBeNull();
  });
});
