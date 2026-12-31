import { describe, it, expect, onTestFinished, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen, fireEvent } from "@testing-library/react";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: vi.fn() } } }));

import CreateSitExpress, { type CreateSitExpressProps } from "@/components/sits/create/CreateSitExpress";
import {
  readExpressParams, isExpressActive, joinPetNames, proposeExpressTexts, mergeExpressTexts,
  NOEL_DATE_PRESETS, alreadyFilledPhrase,
} from "@/lib/sitExpress";
import { finishUrl } from "@/lib/ownerDeparture";
import { MIN_SUB_DESCRIPTION, MAX_TITLE_LENGTH } from "@/lib/sitPublishRules";

const DASH = /[\u2013\u2014]/;
const GENDER = /(chienne|chatte|votre chien|votre chat|\bil\b|\belle\b)/i;
const mila = { name: "Mila", species: "dog" };
const rex = { name: "Rex", species: "cat" };
const nala = { name: "Nala", species: "horse" };

describe("entrée express", () => {
  it("express par défaut, avec byDefault pour mesurer l'entrée ordinaire", () => {
    expect(readExpressParams(new URLSearchParams(""))).toEqual({ express: true, period: "plus_tard", byDefault: true });
    expect(readExpressParams(new URLSearchParams("express=1&periode=noel"))).toEqual({ express: true, period: "noel", byDefault: false });
    expect(readExpressParams(new URLSearchParams("express=1&periode=xx")).period).toBe("plus_tard");
  });
  it("formulaire détaillé sur choix explicite, republication ou reprise", () => {
    for (const query of ["express=0", "from=annonce-1", "mode=copy", "draftId=brouillon-1", "resume=brouillon-1"]) {
      expect(readExpressParams(new URLSearchParams(query)).express).toBe(false);
    }
    expect(readExpressParams(new URLSearchParams("express=0")).byDefault).toBe(true);
    expect(readExpressParams(new URLSearchParams("express=1&from=annonce-1")).express).toBe(false);
  });
  it("actif avec logement, inactif sans logement (écran de prérequis d'abord)", () => {
    expect(isExpressActive({ requested: true, hasProperty: true, showSetup: false, loading: false })).toBe(true);
    expect(isExpressActive({ requested: true, hasProperty: false, showSetup: false, loading: false })).toBe(false);
    expect(isExpressActive({ requested: true, hasProperty: true, showSetup: true, loading: false })).toBe(false);
  });
  it("parcours normal inchangé sans express", () => {
    expect(isExpressActive({ requested: false, hasProperty: true, showSetup: false, loading: false })).toBe(false);
  });
  it("liens Alma et C'est noté vers express, dates pour Noël", () => {
    expect(finishUrl("noel")).toBe("/sits/create?express=1&periode=noel&debut=2026-12-19&fin=2027-01-03");
    expect(finishUrl("hiver")).toBe("/sits/create?express=1&periode=hiver");
  });
});

describe("textes proposés", () => {
  const cases = [
    { pets: [mila], exp: "Mila reste à la maison avec ses habitudes. Nous cherchons une personne attentive, à l'aise avec les chiens." },
    { pets: [mila, rex], exp: "Mila et Rex restent à la maison avec leurs habitudes. Nous cherchons une personne attentive, à l'aise avec les chiens et les chats." },
    { pets: [mila, rex, nala], exp: "Mila, Rex et Nala restent à la maison avec leurs habitudes. Nous cherchons une personne attentive, à l'aise avec les animaux." },
    { pets: [], exp: "Nous cherchons une personne attentive pour prendre soin de la maison pendant notre absence." },
  ];
  for (const c of cases) {
    it(`${c.pets.length} animal(aux)`, () => {
      const t = proposeExpressTexts({ period: "noel", pets: c.pets, city: "Lyon" });
      expect(t.sitterExpectations).toBe(c.exp);
      expect(t.absenceReason).toBe("Nous partons pour les fêtes de fin d'année.");
      for (const v of Object.values(t)) {
        expect(v.length).toBeGreaterThanOrEqual(MIN_SUB_DESCRIPTION);
        expect(v).not.toMatch(DASH);
        expect(v).not.toMatch(GENDER);
      }
      expect(t.title.length).toBeLessThanOrEqual(MAX_TITLE_LENGTH);
    });
  }
  it("titres et raisons par période", () => {
    expect(proposeExpressTexts({ period: "noel", pets: [mila, rex], city: "Lyon" }).title).toBe("Garde de Mila et Rex pendant les fêtes, à Lyon");
    expect(proposeExpressTexts({ period: "ete", pets: [], city: "" }).title).toBe("Garde de la maison cet été");
    expect(proposeExpressTexts({ period: "hiver", pets: [], city: null }).absenceReason).toBe("Nous partons cet hiver.");
    expect(proposeExpressTexts({ period: "printemps", pets: [], city: null }).absenceReason).toBe("Nous partons au printemps.");
    expect(proposeExpressTexts({ period: "plus_tard", pets: [], city: null }).absenceReason).toBe("Nous partons quelques jours.");
  });
  it("noms seuls, jamais de genre", () => {
    expect(joinPetNames([mila])).toBe("Mila");
    expect(joinPetNames([mila, rex])).toBe("Mila et Rex");
    expect(alreadyFilledPhrase({ propertyType: "house", pets: [mila], city: "Lyon" }))
      .toBe("On a repris votre maison, Mila et votre commune. Ajoutez une photo, choisissez vos dates, relisez le texte.");
  });
  it("reprise d'un brouillon : ce qui est écrit reste", () => {
    const proposed = proposeExpressTexts({ period: "noel", pets: [mila], city: "Lyon" });
    const m = mergeExpressTexts({ title: "Mon titre", absenceReason: "Nous rendons visite à la famille.", sitterExpectations: "" }, proposed, MIN_SUB_DESCRIPTION);
    expect(m.title).toBe("Mon titre");
    expect(m.absenceReason).toBe("Nous rendons visite à la famille.");
    expect(m.sitterExpectations).toBe(proposed.sitterExpectations);
  });
});

afterEach(() => { vi.useRealTimers(); });

const props = (o: Partial<CreateSitExpressProps> = {}): CreateSitExpressProps => ({
  period: "noel", readinessPercent: 60, propertyType: "house", city: "Lyon", postalCode: "69001",
  pets: [mila], photoUrl: null, uploading: false, onPhotoFile: vi.fn(), onDrawing: vi.fn(),
  startDate: NOEL_DATE_PRESETS[0].start, endDate: NOEL_DATE_PRESETS[0].end, onDates: vi.fn(), dateError: null,
  flexibleDates: false, onFlexibleDates: vi.fn(), title: "t", onTitle: vi.fn(), absenceReason: "a", onAbsenceReason: vi.fn(),
  sitterExpectations: "s", onSitterExpectations: vi.fn(), blocking: [], publishing: false, onPublish: vi.fn(), onBack: vi.fn(),
  stepsHref: "/sits/create?express=0", onSwitchToSteps: vi.fn(), ...o,
});

describe("écran express", () => {
  it("photo absente puis ajoutée", () => {
    const onPhotoFile = vi.fn();
    const { rerender } = render(<CreateSitExpress {...props({ onPhotoFile })} />);
    expect(screen.getByTestId("express-photo-empty")).toBeTruthy();
    const input = screen.getByLabelText("Prendre une photo") as HTMLInputElement;
    expect(input.getAttribute("capture")).toBe("environment");
    fireEvent.change(input, { target: { files: [new File(["x"], "a.jpg", { type: "image/jpeg" })] } });
    expect(onPhotoFile).toHaveBeenCalled();
    rerender(<CreateSitExpress {...props({ photoUrl: "https://x/p.jpg" })} />);
    expect(screen.getByTestId("express-photo-done")).toBeTruthy();
  });
  it("dates de Noël : une phrase et « Modifier », raccourcis dans la feuille (lot L5)", () => {
    // Lot INF1 (20/12/2026) : raccourcis calculés depuis la date du jour ; le test
    // échouait dès le 20/12 (dates de Noël commencées). Date fixée avant les fêtes.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-10T10:00:00+01:00"));
    onTestFinished(() => { vi.useRealTimers(); });
    const onDates = vi.fn();
    render(<CreateSitExpress {...props({ onDates })} />);
    expect(screen.getByTestId("express-dates-summary").textContent).toContain("Du 19 décembre au 3 janvier · 15 nuits");
    expect(screen.queryByTestId("express-date-presets")).toBeNull();
    fireEvent.click(screen.getByText("Modifier"));
    const radios = screen.getByTestId("express-date-presets").querySelectorAll("[role='radio']");
    expect(radios[0].getAttribute("aria-checked")).toBe("true");
    fireEvent.click(radios[1]);
    fireEvent.click(screen.getByTestId("express-dates-validate"));
    expect(onDates).toHaveBeenCalledWith("2026-12-20", "2026-12-27", "preset");
  });
  it("autres périodes sans dates : les deux champs dans la carte", () => {
    render(<CreateSitExpress {...props({ period: "ete", startDate: "", endDate: "" })} />);
    expect(screen.queryByTestId("express-date-presets")).toBeNull();
    expect(screen.getByTestId("express-date-inputs")).toBeTruthy();
    expect(screen.queryByTestId("express-dates-summary")).toBeNull();
  });
  it("lot DEP2 : tant qu'un bloquant reste, le bouton mène au champ qui manque, une ligne dit quoi", () => {
    const onPublish = vi.fn();
    const { rerender } = render(<CreateSitExpress {...props({ onPublish, blocking: [{ id: "photo", label: "Au moins une photo" } as any] })} />);
    const btn = screen.getByText("Publier mon annonce").closest("button")!;
    expect(btn.disabled).toBe(false);
    expect(btn.getAttribute("data-blocked")).toBe("true");
    expect(screen.getByTestId("express-blockers").textContent).toBe("Il manque : une photo de chez vous");
    fireEvent.click(btn);
    expect(onPublish).not.toHaveBeenCalled();
    rerender(<CreateSitExpress {...props({ onPublish })} />);
    fireEvent.click(screen.getByText("Publier mon annonce").closest("button")!);
    expect(onPublish).toHaveBeenCalledTimes(1);
  });
  it("lien discret vers le formulaire détaillé, avec enregistrement délégué", () => {
    const onSwitchToSteps = vi.fn();
    render(<CreateSitExpress {...props({ onSwitchToSteps, stepsHref: "/sits/create?express=0&periode=noel" })} />);
    const link = screen.getByRole("link", { name: "Je préfère remplir mon annonce en détail" });
    expect(link.getAttribute("href")).toBe("/sits/create?express=0&periode=noel");
    expect(link.className).toContain("min-h-11");
    expect(link.className).toContain("underline");
    fireEvent.click(link);
    expect(onSwitchToSteps).toHaveBeenCalledTimes(1);
  });
  it("mesure l'origine par défaut et la bascule dans CreateSit", () => {
    const source = readFileSync("src/pages/CreateSit.tsx", "utf8");
    expect(source.match(/by_default: expressParams\.byDefault/g)).toHaveLength(2);
    expect(source).toContain('trackEvent("sits_express_switch_to_steps"');
    expect(source).toContain("void saveDraft({ silent: true }).finally(() => navigate(expressStepsHref))");
  });
  it("textes fixes, aucun tiret long", () => {
    render(<CreateSitExpress {...props()} />);
    for (const t of ["Votre annonce de Noël", "Prête à 60 %", "Deux gestes, et elle est en ligne.", "Écrit à partir de votre profil. Modifiez-le librement.", "Publier est gratuit. Les gardiens vous écrivent, et c'est vous qui choisissez."]) {
      expect(document.body.textContent).toContain(t);
    }
    expect(document.body.textContent).not.toMatch(DASH);
  });
});

import { validPresets, firstValidPreset, nextDay, joinFr } from "@/lib/sitExpress";
describe("Lot N7, parcours express", () => {
  it("raccourcis passés masqués, premier valable présélectionné", () => {
    expect(validPresets("2026-12-21").map((p) => p.key)).toEqual(["noel_second"]);
    expect(firstValidPreset("2026-10-01")?.key).toBe("noel_full");
    expect(validPresets("2027-01-01")).toEqual([]);
  });
  it("fin min = lendemain", () => { expect(nextDay("2026-12-31")).toBe("2027-01-01"); });
  it("énumération française", () => { expect(joinFr(["a", "b", "c"])).toBe("a, b et c"); });
  it("pluriel sur les animaux nommés", () => {
    const t = proposeExpressTexts({ period: "noel", pets: [{ name: "Mila", species: "cat" }, { name: "", species: "dog" }], city: null });
    expect(t.sitterExpectations.startsWith("Mila reste")).toBe(true);
  });
});
