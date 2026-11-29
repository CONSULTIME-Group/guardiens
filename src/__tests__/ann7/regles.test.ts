/**
 * Lot ANN-7 (29/11/2026) : règles pures de la page Annonces : écart entre
 * titre et dates, couleur de la phrase, propriétaire absent, message prêt.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { monthsCovered, monthsInTitle, titleDatesMismatch } from "@/lib/admin/listingTitleDates";
import { isOwnerAbsentWaiting, listingUrgency, matchesCounter, urgencyChipShown, urgencyDisplayTone, type UrgencyInput } from "@/lib/admin/listingUrgency";
import { LISTING_FILTERS, LISTING_FILTER_MENU, listingFilterScope } from "@/lib/admin/listingSituation";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";

const NOW = new Date("2026-11-29T12:00:00");
const DAY = 86_400_000;
const isoDaysAgo = (n: number) => new Date(NOW.getTime() - n * DAY).toISOString();

describe("titre et dates", () => {
  it("relève le cas de Longvic : titre en mars, dates en décembre", () => {
    expect(titleDatesMismatch("Garde de 2 chats et 1 poisson proche Dijon, 1 semaine en mars 2027", "2026-12-06", "2026-12-19"))
      .toEqual({ label: "Titre en mars, dates en décembre", titleMonth: "mars", datesMonth: "décembre" });
  });
  it("reste muet quand le titre ne nomme aucun mois, ou un mois couvert", () => {
    expect(titleDatesMismatch("Garde de maison et d'animaux", "2026-12-06", "2026-12-19")).toBeNull();
    expect(titleDatesMismatch("Noël en décembre avec Lady", "2026-12-06", "2026-12-28")).toBeNull();
    expect(titleDatesMismatch("Fin décembre, début janvier", "2026-12-28", "2027-01-04")).toBeNull();
    expect(titleDatesMismatch("Garde en mars", null, null)).toBeNull();
  });
  it("lit les mois sans accents et en mots entiers (maison n'est pas mai)", () => {
    expect(monthsInTitle("Vacances en AOUT")).toEqual([7]);
    expect(monthsInTitle("Février au chaud")).toEqual([1]);
    expect(monthsInTitle("Grande maison au calme")).toEqual([]);
  });
  it("compte les mois d'une garde à cheval sur l'année", () => {
    expect(monthsCovered("2026-12-20", "2027-01-05")).toEqual([11, 0]);
  });
});

const input = (over: Partial<UrgencyInput>): UrgencyInput => ({
  status: "published", published_at: isoDaysAgo(30), start_date: "2026-12-20", end_date: "2026-12-27",
  activeApplications: 0, waiting: 0, oldestWaitingAt: null, ownerLastSeenAt: isoDaysAgo(1), ...over,
});

describe("couleur et repère", () => {
  it("rouge sous 7 jours, brun de 8 à 14 jours", () => {
    const in5 = listingUrgency(input({ start_date: "2026-12-04" }), NOW)!;
    const in10 = listingUrgency(input({ start_date: "2026-12-09" }), NOW)!;
    expect(in5.key).toBe("departure_soon");
    expect(urgencyDisplayTone(in5)).toBe("urgent");
    expect(in10.key).toBe("departure_soon");
    expect(urgencyDisplayTone(in10)).toBe("late");
  });
  it("le repère court disparaît quand la phrase le dit déjà", () => {
    const u = listingUrgency(input({ start_date: "2026-12-04" }), NOW)!;
    expect(u.phrase.toLowerCase()).toContain(u.chip.toLowerCase());
    expect(urgencyChipShown(u)).toBeNull();
    const w = listingUrgency(input({ waiting: 2, activeApplications: 2, oldestWaitingAt: isoDaysAgo(20) }), NOW)!;
    expect(urgencyChipShown(w)).toBe(w.chip);
  });
});

describe("propriétaire absent", () => {
  it("compte une annonce dont les candidats attendent un propriétaire absent depuis plus de 14 jours", () => {
    const absent = input({ waiting: 3, activeApplications: 3, oldestWaitingAt: isoDaysAgo(20), ownerLastSeenAt: isoDaysAgo(39) });
    const present = { ...absent, ownerLastSeenAt: isoDaysAgo(2) };
    const empty = { ...absent, waiting: 0, activeApplications: 0 };
    expect(isOwnerAbsentWaiting(absent, NOW)).toBe(true);
    expect(isOwnerAbsentWaiting(present, NOW)).toBe(false);
    expect(isOwnerAbsentWaiting(empty, NOW)).toBe(false);
    expect(matchesCounter("owner_absent_waiting", listingUrgency(absent, NOW), absent, NOW)).toBe(true);
  });
  it("le filtre existe dans l'adresse, porte sur les annonces en ligne, hors de la liste déroulante", () => {
    expect(LISTING_FILTERS).toContain("owner_absent_waiting");
    expect(listingFilterScope("owner_absent_waiting")).toEqual({ status: "published" });
    expect(LISTING_FILTER_MENU as readonly string[]).not.toContain("owner_absent_waiting");
  });
});

describe("message pour les dates", () => {
  it("trois versions, chaleureuses, sans tiret long ni promesse de chercher un gardien", () => {
    const drafts = memberMessageDrafts("owner_dates", { name: "Tifenn", city: "Longvic", titleMonth: "mars", datesLabel: "du 6 décembre au 19 décembre" });
    expect(drafts).toHaveLength(3);
    for (const d of drafts) {
      const text = `${d.subject}\n${d.body}`;
      expect(text).not.toMatch(/[—–]|undefined|null/);
      expect(text).not.toMatch(/nous (vous )?(cherch|trouv)\w+ un gardien/i);
      expect(d.body).toContain("Bonjour Tifenn,");
      expect(d.body).toContain("mars");
    }
    expect(drafts[0].body).toContain("du 6 décembre au 19 décembre");
  });
});

describe("page", () => {
  const page = readFileSync("src/pages/admin/AdminListings.tsx", "utf8");
  it("les compteurs attendent la fin du chargement, jamais un zéro provisoire", () => {
    expect(page).toContain("urgencyReady && !loading && !loadError");
  });
  it("la carte du téléphone montre la photo et l'absence du propriétaire", () => {
    const card = page.slice(page.indexOf('data-testid="listing-card"'), page.indexOf("</article>"));
    expect(card).toContain('coverThumb(listing, "card")');
    expect(card).toContain("<OwnerAbsenceBadge lastSeenAt={listing.owner?.last_seen_at} />");
  });
  it("le partage passe dans un sous-menu", () => {
    expect(page).toContain("<DropdownMenuSub>");
    expect(page).toContain("<span>Partager</span>");
  });
});
