/** Lot ADM26 (21/12/2026, audit point 8) : majuscules des prénoms et villes, « 1er » du mois. */
import { describe, it, expect } from "vitest";
import { dayMonth, properName } from "@/lib/admin/gestures";

describe("ADM26, typographie des lignes", () => {
  it("capitales et minuscules reçoivent leurs majuscules", () => {
    expect(properName("PAULINE")).toBe("Pauline");
    expect(properName("claudia cano")).toBe("Claudia Cano");
    expect(properName("barjols")).toBe("Barjols");
    expect(properName("SAINT-CYR-AU-MONT-D'OR")).toBe("Saint-Cyr-au-Mont-d'Or");
  });
  it("une saisie déjà mêlée reste telle quelle", () => {
    expect(properName("Jean-Pierre")).toBe("Jean-Pierre");
    expect(properName("Classun")).toBe("Classun");
    expect(properName("")).toBe("");
  });
  it("les petits mots restent en minuscules au milieu d'un nom", () => {
    expect(properName("la ville de lyon")).toBe("La Ville de Lyon");
  });
  it("le premier du mois prend son « er »", () => {
    expect(dayMonth("2027-01-01")).toBe("1er janvier");
    expect(dayMonth("2027-01-11")).toBe("11 janvier");
    expect(dayMonth("2027-01-21")).toBe("21 janvier");
  });
});
