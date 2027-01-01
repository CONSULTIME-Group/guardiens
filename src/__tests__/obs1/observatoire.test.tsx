import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { staticRoutes } from "@/data/siteRoutes";
import { deptCodeFromName } from "@/lib/deptLookup";

let sits: { data: unknown; error: unknown };
vi.mock("@/integrations/supabase/client", () => {
  const query = (name: string) => {
    const b: any = new Proxy({}, {
      get: (_t, k: string) => k === "then"
        ? (ok: any, ko: any) => Promise.resolve(name === "public_open_sits" ? sits : { data: [], error: null }).then(ok, ko)
        : () => b,
    });
    return b;
  };
  return { supabase: { from: query, rpc: query } };
});
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn(), trackCtaClick: vi.fn() }));
import releves from "@/data/observatoireReleves.json";
import Observatoire from "@/pages/Observatoire";
import {
  absenceCost, BAROMETER, BAROMETER_TITLE, dayLabel, EDITION, FAR_SHARE, monthlyTable, OFFICIAL, DEPARTMENTS, DISTANCE_ROWS, MONTHS, DURATION_ROWS, GUARDIENS, LANDMARKS, OBS_CSV, OBS_DESCRIPTION, OBS_H1, OBS_PATH, OBS_TITLE,
  observatoireCsv, observatoireJsonLd, observatoireRows, QUESTIONS, STUDIES, SOURCES,
} from "@/lib/observatoire";

const sit = { id: "s1", slug: "garde-a-pabu", title: "Garde", city: "Pabu", country: "FR", departement_code: "22", start_date: "2027-01-23", end_date: "2027-01-30", created_at: "2026-12-20", user_id: "u1", property_id: null, cover_photo_url: "https://x.test/a.jpg", property: { photos: ["https://x.test/a.jpg"] } };
const flat = (s: string | null | undefined) => (s ?? "").replace(/\s/g, " ");
const show = () => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={[OBS_PATH]}><Observatoire /></MemoryRouter>
  </QueryClientProvider>,
);

beforeEach(() => { sits = { data: [sit], error: null }; });

describe("OBS1 · la page", () => {
  it("affiche mot pour mot les questions et réponses des données structurées", () => {
    const { container } = show();
    const text = flat(container.textContent);
    const faq = observatoireJsonLd().find((n) => n["@type"] === "FAQPage") as any;
    expect(faq.mainEntity).toHaveLength(Object.keys(QUESTIONS).length);
    for (const x of faq.mainEntity) {
      expect(text).toContain(flat(x.name));
      expect(text).toContain(flat(x.acceptedAnswer.text));
    }
  });

  it("BARO1 · le baromètre ouvre la page, sa part se calcule, et « Citer » ouvre la citation au téléphone", async () => {
    const { container } = show();
    const block = screen.getByTestId("obs-barometre");
    expect(flat(block.textContent)).toContain(BAROMETER_TITLE);
    expect(FAR_SHARE).toBe(61);
    expect(flat(block.textContent)).toContain("61 %des candidatures viennent de plus de 100 km");
    expect(block.compareDocumentPosition(screen.getByTestId("obs-population")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const toggle = () => within(container.querySelector("#citer") as HTMLElement).getByRole("button", { name: "Citer l'Observatoire" });
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(within(block).getByRole("link", { name: "Citer le baromètre" }));
    await waitFor(() => expect(toggle().getAttribute("aria-expanded")).toBe("true"));
    window.location.hash = "";
  });

  it("BARO1 · chaque chiffre officiel a sa source, et le tableau des relevés ne compte ni annonces ni candidatures", () => {
    const { container } = show();
    const block = screen.getByTestId("obs-barometre");
    expect(OFFICIAL.flatMap((t) => t.figures)).toHaveLength(12);
    for (const f of OFFICIAL.flatMap((t) => t.figures)) {
      expect(flat(block.textContent)).toContain(flat(f.text));
      if (f.source.url) expect(block.querySelector(`a[href="${f.source.url}"]`), f.value).toBeTruthy();
    }
    const two = monthlyTable([GUARDIENS, { ...GUARDIENS, date: "2027-02-01", signups: { total: 2000, perWeek: 53 } }]);
    expect(two.dates).toEqual(["1er février 2027", dayLabel(GUARDIENS.date)]);
    expect(two.rows[0].values).toEqual(["53", String(GUARDIENS.signups.perWeek)]);
    expect(JSON.stringify(two)).not.toMatch(new RegExp(`"(${GUARDIENS.sits.total}|${GUARDIENS.distances.total})\\b`));
    expect(!!container.querySelector('[data-testid="obs-releves"]')).toBe(monthlyTable().dates.length > 1);
  });

  it("BARO1 · les relevés se suivent, et le baromètre garde les chiffres de son jour", () => {
    const dates = releves.map((x) => x.date);
    expect(dates).toEqual([...new Set(dates)].sort());
    expect(EDITION).toBe(dates[dates.length - 1]);
    const day = releves.find((x) => x.date === BAROMETER.date);
    expect(day?.distances).toEqual(BAROMETER.distances);
    expect(day?.sits.medianNights).toBe(BAROMETER.medianNights);
  });

  it("met la science en face des données, avec un lien vers chaque étude", () => {
    const { container } = show();
    expect(screen.getAllByText("Ce que dit la science")).toHaveLength(3);
    for (const s of Object.values(STUDIES).flat()) expect(container.querySelector(`a[href="${s.url}"]`), s.authors).toBeTruthy();
  });

  it("calcule le coût de l'absence", () => {
    show();
    const cost = screen.getByTestId("obs-cout");
    expect(flat(cost.textContent)).toContain("340 €");
    expect(flat(cost.textContent)).toContain("370 €");
    fireEvent.click(within(cost).getByRole("button", { name: "Un chien de plus" }));
    expect(flat(cost.textContent)).toContain("590 €");
    fireEvent.click(within(cost).getByRole("button", { name: "Un chat de moins" }));
    fireEvent.click(within(cost).getByRole("button", { name: "Un chien de moins" }));
    fireEvent.click(within(cost).getByRole("button", { name: "Un chien de moins" }));
    expect(within(cost).getAllByText("Ajoutez un animal")).toHaveLength(2);
    expect((within(cost).getByRole("button", { name: "Un chien de moins" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("montre les gardes du moment, et retire le bloc quand la lecture échoue", async () => {
    const first = show();
    expect(await screen.findByText("Pabu, Côtes-d'Armor")).toBeTruthy();
    first.unmount();
    sits = { data: null, error: { message: "panne" } };
    const { container } = show();
    await waitFor(() => expect(screen.queryByTestId("obs-gardes")).toBeNull());
    expect(container.querySelector("#ou")).toBeTruthy();
  });

  it("au téléphone, un bloc replié garde son contenu dans le HTML", () => {
    show();
    const block = screen.getByTestId("obs-departements");
    const toggle = within(block).getByRole("button");
    expect(block.querySelectorAll('a[href^="/departement/"]')).toHaveLength(DEPARTMENTS.length);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
  });

  it("dit quand la copie de la citation est refusée", async () => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("refus")) } });
    show();
    fireEvent.click(screen.getByRole("button", { name: "Copier la citation" }));
    expect(await screen.findByText(/sélectionnez le texte/)).toBeTruthy();
  });
});

describe("OBS1 · les chiffres", () => {
  it("distances et saison : les parts font cent, juillet et août un tiers des nuits", () => {
    const { total, under30, to100, to300, over300 } = GUARDIENS.distances;
    expect(under30 + to100 + to300 + over300).toBe(total);
    expect(DISTANCE_ROWS.reduce((n, r) => n + r.value, 0)).toBe(100);
    const nights = MONTHS.map((m) => m[2]);
    expect(MONTHS).toHaveLength(12);
    expect((nights[6] + nights[7]) / nights.reduce((a, b) => a + b, 0)).toBeCloseTo(1 / 3, 2);
    expect(MONTHS[7][2] / MONTHS[7][1]).toBeCloseTo(7.8, 1);
    expect(MONTHS[10][2] / MONTHS[10][1]).toBeCloseTo(3.9, 1);
  });

  it("ne cite que des études de 2022 ou plus récentes", () => {
    for (const s of Object.values(STUDIES).flat()) {
      expect(Number(s.authors.match(/\b(19|20)\d{2}\b/)?.[0]), s.authors).toBeGreaterThanOrEqual(2022);
    }
  });

  it("dit que le site est récent et parle d'inscrits, sans compter les annonces ni sortir du sujet", () => {
    const { container } = show();
    const text = flat(container.textContent);
    expect(text).toContain("site récent, ouvert le 13 mai 2026");
    expect(text).toContain("nouveaux inscrits par semaine");
    expect(GUARDIENS.signups.perWeek).toBe(Math.round(GUARDIENS.signups.total / ((Date.parse(EDITION) - Date.parse("2026-05-13")) / 604_800_000)));
    expect(text).not.toMatch(/109 annonces|263 candidatures|badge|écusson|abonnement|modèle économique|campagne/i);
  });

  it("les parts se calculent sur leur effectif", () => {
    expect(GUARDIENS.sits.durations.reduce((n, v) => n + v, 0)).toBe(GUARDIENS.sits.total);
    expect(DURATION_ROWS.reduce((n, r) => n + r.value, 0)).toBe(100);
    expect(absenceCost({ nights: 10, dogs: 0, cats: 0 })).toEqual({ visits: 0, boarding: 0 });
    expect(absenceCost({ nights: Number.NaN, dogs: 1, cats: 0 })).toEqual({ visits: 0, boarding: 0 });
  });

  it("OBS2 · les gardes sont celles de métropole, et une part de propriétaires compte des propriétaires", () => {
    const { container } = show();
    const text = flat(container.textContent);
    expect(text).toContain("Les gardes décrites ici se trouvent en France métropolitaine");
    const { dogOwners, alone } = GUARDIENS;
    expect(dogOwners.total).toBeLessThanOrEqual(alone.dogs.total);
    expect(text).toContain(`${dogOwners.twoHours} propriétaires de chiens sur ${dogOwners.total}`);
    for (const l of LANDMARKS.filter((x) => x.source === SOURCES.ifop)) expect(l.topic).toContain("parmi ceux qui partent");
  });

  it("chaque ligne du tableau porte sa source, et le fichier publié est à jour", () => {
    const [head, ...rows] = observatoireRows();
    expect(rows.length).toBeGreaterThan(40);
    for (const r of rows) {
      expect(r).toHaveLength(head.length);
      expect(r[3], r[1]).not.toBe("");
    }
    // Rouge après un changement de chiffre ? Lancer `node scripts/observatoire-csv.mjs`.
    expect(readFileSync(`public${OBS_CSV}`, "utf8")).toBe(observatoireCsv());
  });

  it("les repères nationaux ont une source en ligne, les départements existent", () => {
    for (const l of LANDMARKS) if (l.source !== SOURCES.gardes) expect(l.source.url, l.topic).toMatch(/^https:\/\//);
    expect(JSON.stringify([SOURCES, LANDMARKS]) + observatoireCsv()).not.toMatch(/saba|rover\b|sittify|nomador|trusted/i);
    for (const d of DEPARTMENTS) expect(deptCodeFromName(d), d).not.toBeNull();
  });
});

describe("OBS1 · référencement et textes", () => {
  it("titre de 60 signes au plus, identique dans la table des routes", () => {
    const route = staticRoutes.find((r) => r.path === OBS_PATH);
    expect(OBS_TITLE.length).toBeLessThanOrEqual(60);
    expect(OBS_DESCRIPTION.length).toBeLessThanOrEqual(160);
    expect([route?.title, route?.metaDescription, route?.h1]).toEqual([OBS_TITLE, OBS_DESCRIPTION, OBS_H1]);
  });

  it("aucun tiret long, aucun « voisin »", () => {
    const { container } = show();
    expect(container.textContent).not.toMatch(/[–—]/);
    expect(container.textContent).not.toMatch(/voisin/i);
  });
});
