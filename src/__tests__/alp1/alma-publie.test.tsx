/** Lot ALP1 (25/12/2026) : Alma accompagne la publication, une question à la fois. */
import { readFileSync } from "node:fs";
import { useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: vi.fn() } } }));
const track = vi.hoisted(() => vi.fn());
vi.mock("@/lib/analytics", () => ({ trackEvent: track }));
vi.mock("@/components/ai/alma/AlmaAvatar", () => ({ default: () => null }));

import CreateSitExpress, { type CreateSitExpressProps } from "@/components/sits/create/CreateSitExpress";
import type { AlmaPublishExtras } from "@/components/sits/create/AlmaPublish";
import { almaIdeas } from "@/lib/almaIdeas";
import { almaResumes, almaStatus, monthDays, monthLabel, nextAlmaStep, parisToday, pickDay, returnChoices, returnDay, shiftMonth } from "@/lib/almaPublish";

const b = (...ids: string[]) => ids.map((id) => ({ id, label: id }));
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-25T17:00:00+01:00")); track.mockClear(); });
afterEach(() => { vi.useRealTimers(); });

describe("ALP1 : l'ordre des questions", () => {
  it("les dates, la photo, puis la relecture", () => {
    expect([b("photo", "dates"), b("date-past"), b("photo"), b(), b("title")].map(nextAlmaStep)).toEqual(["dates", "dates", "photo", "relire", "relire"]);
    expect([b("photo", "dates"), b("photo"), b(), b("title")].map((x) => almaStatus("dates", x))).toEqual(["Encore deux choses", "Encore une chose", "Tout est prêt", "Encore un détail"]);
  });
  it("un brouillon repris s'ouvre avec elle quand il ne manque que des dates ou une photo, ou quand tout est prêt", () => {
    expect([b("dates", "photo"), b("date-past"), b("photo"), b()].every(almaResumes)).toBe(true);
    expect([b("dates", "desc-reason"), b("city")].some(almaResumes)).toBe(false);
  });
  it("le jour du retour, à l'heure de Paris, et jamais après le départ pour une photo", () => {
    expect(returnDay(14, "2026-12-25")).toBe("vendredi 8 janvier");
    expect(parisToday(new Date("2026-12-25T23:30:00Z"))).toBe("2026-12-26");
    expect(returnChoices("dates", "", "2026-12-25").map((c) => c.days)).toEqual([3, 14, 30]);
    expect(returnChoices("photo", "2026-12-30", "2026-12-25").map((c) => c.days)).toEqual([1, 3]);
    expect(returnChoices("photo", "2026-12-26", "2026-12-25").map((c) => c.days)).toEqual([1]);
  });
  it("le calendrier : semaines du lundi, passage d'année, départ puis retour", () => {
    expect(monthDays({ y: 2027, m: 2 })[0]).toBe("2027-02-01");
    expect(monthDays({ y: 2027, m: 1 }).slice(0, 5)).toEqual([null, null, null, null, "2027-01-01"]);
    expect([shiftMonth({ y: 2026, m: 12 }, 1), shiftMonth({ y: 2027, m: 1 }, -1)]).toEqual([{ y: 2027, m: 1 }, { y: 2026, m: 12 }]);
    expect(monthLabel({ y: 2027, m: 8 })).toBe("Août 2027");
    expect(pickDay("2027-02-13", "", "")).toEqual({ start: "2027-02-13", end: "" });
    expect(pickDay("2027-02-21", "2027-02-13", "")).toEqual({ start: "2027-02-13", end: "2027-02-21" });
    expect(pickDay("2027-02-10", "2027-02-13", "")).toEqual({ start: "2027-02-10", end: "" });
    expect(pickDay("2027-02-25", "2027-02-13", "2027-02-21")).toEqual({ start: "2027-02-25", end: "" });
  });
});

const extras = (o: Partial<AlmaPublishExtras> = {}): AlmaPublishExtras => ({
  pastDates: null, overlapSitId: null, onAddPets: vi.fn(), onComplete: vi.fn(), textRefused: false, refusedElsewhere: null,
  onReturn: vi.fn(async () => ({ ok: true, emails: true })), onSolution: vi.fn(async () => true), onLeave: vi.fn(), ...o,
});
const onPublish = vi.fn();
function Screen({ alma = extras(), start = "", end = "", photo = null as string | null, more = [] as string[], over = {} as Partial<CreateSitExpressProps> }) {
  const [dates, setDates] = useState({ start, end });
  const [url, setUrl] = useState(photo);
  const blocking = b(...(dates.start && dates.end ? [] : ["dates"]), ...(url ? [] : ["photo"]), ...more);
  return (
    <CreateSitExpress
      period="plus_tard" readinessPercent={50} propertyType="apartment" city="Lyon" postalCode="69005" pets={[]}
      photoUrl={url} uploading={false} onPhotoFile={() => setUrl("https://x/p.jpg")} onDrawing={() => setUrl("https://guardiens.fr/couverture/dessin-maison.webp")}
      startDate={dates.start} endDate={dates.end} onDates={(s, e) => setDates({ start: s, end: e })} dateError={null}
      flexibleDates={false} onFlexibleDates={vi.fn()} title="Un appartement au calme" onTitle={vi.fn()}
      absenceReason="Nous partons en vacances." onAbsenceReason={vi.fn()} sitterExpectations="Une personne soigneuse." onSitterExpectations={vi.fn()}
      blocking={blocking} publishing={false} onPublish={onPublish} onBack={vi.fn()} stepsHref="/sits/create?express=0" onSwitchToSteps={vi.fn()} alma={alma} {...over}
    />
  );
}
const day = (label: string) => fireEvent.click(screen.getByRole("button", { name: label }));
const tap = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("ALP1 : le parcours", () => {
  it("dates, photo, relecture, puis le membre publie lui-même", () => {
    onPublish.mockClear();
    render(<Screen />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Quand partez-vous\u00a0?");
    expect((screen.getByRole("button", { name: "Garder ces dates" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Mois précédent" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "jeudi 24 décembre 2026" }) as HTMLButtonElement).disabled).toBe(true);
    tap("Mois suivant"); tap("Mois suivant");
    day("samedi 13 février 2027");
    expect(screen.getByTestId("alma-range").textContent).toBe("Et le jour du retour ?");
    day("dimanche 21 février 2027");
    expect(screen.getByTestId("alma-range").textContent).toBe("Du 13 au 21 février 2027");
    tap("Garder ces dates");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Et une photo de chez vous\u00a0?");
    fireEvent.change(screen.getByLabelText("Prendre une photo"), { target: { files: [new File(["x"], "a.jpg", { type: "image/jpeg" })] } });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Relisez, puis publiez");
    expect(onPublish).not.toHaveBeenCalled();
    tap("Publier mon annonce");
    expect(onPublish).toHaveBeenCalledTimes(1);
    expect(track.mock.calls.filter(([n]) => n === "alma_publish_step").map(([, o]) => o.metadata.step)).toEqual(["dates", "photo", "relire"]);
  });
  it("« Je ne les connais pas encore » : le jour est dit, la promesse attend la réponse de la base", async () => {
    const alma = extras();
    render(<Screen alma={alma} />);
    tap("Je ne les connais pas encore");
    expect(screen.getByTestId("alma-promise").textContent).toContain("Je vous écris vendredi 8 janvier");
    fireEvent.click(screen.getByRole("radio", { name: "Dans un mois" }));
    expect(screen.getByTestId("alma-promise").textContent).toContain("dimanche 24 janvier");
    tap("C'est entendu");
    await screen.findByRole("heading", { level: 1, name: "C'est noté, à dimanche 24 janvier" });
    expect(alma.onLeave).not.toHaveBeenCalled();
    tap("Aller à mon accueil");
    expect(alma.onLeave).toHaveBeenCalledTimes(1);
    expect(alma.onReturn).toHaveBeenCalledWith("dates", 30);
  });
  it("échec : aucune fausse promesse ; emails coupés : l'écran le dit", async () => {
    const failed = extras({ onReturn: vi.fn(async () => ({ ok: false, emails: true })) });
    const { unmount } = render(<Screen alma={failed} />);
    tap("Je ne les connais pas encore"); tap("C'est entendu");
    await screen.findByRole("alert");
    expect(failed.onLeave).not.toHaveBeenCalled();
    unmount();
    render(<Screen alma={extras({ onReturn: vi.fn(async () => ({ ok: true, emails: false })) })} />);
    tap("Je ne les connais pas encore"); tap("C'est entendu");
    expect((await screen.findByText("Votre annonce vous attend")).tagName).toBe("H1");
    expect(screen.queryByTestId("alma-promise")).toBeNull();
  });
  it("dates passées : elle propose de nouvelles dates, ou la fin des rappels", async () => {
    const alma = extras({ pastDates: { start: "2026-12-19", end: "2027-01-03" } });
    render(<Screen alma={alma} photo="https://x/p.jpg" />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Partez-vous une autre fois\u00a0?");
    expect(document.body.textContent).toContain("du 19 décembre 2026 au 3 janvier 2027");
    tap("J'ai trouvé une solution");
    await screen.findByText("Tant mieux, bon voyage");
    expect(alma.onSolution).toHaveBeenCalled();
  });
  it("un texte manquant ou refusé ouvre ses champs, la commune mène au formulaire détaillé", () => {
    onPublish.mockClear();
    const ready = { start: "2027-02-13", end: "2027-02-21", photo: "https://x/p.jpg" };
    const { unmount } = render(<Screen {...ready} more={["title"]} />);
    tap("Publier mon annonce");
    expect(onPublish).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Titre")).toBeTruthy();
    unmount();
    const steps = vi.fn();
    const second = render(<Screen {...ready} more={["city"]} alma={extras({ onComplete: steps })} />);
    tap("Compléter mon annonce");
    expect(steps).toHaveBeenCalled();
    second.unmount();
    render(<Screen {...ready} alma={extras({ textRefused: true })} />);
    expect(screen.getByLabelText("Titre")).toBeTruthy();
  });
  it("Retour du téléphone : la question précédente, et la page se quitte depuis le premier écran", async () => {
    window.history.replaceState(null, "");
    render(<Screen />);
    const title = () => screen.getByRole("heading", { level: 1 }).textContent;
    expect(window.history.state?.guardiensSheet).toBeUndefined();
    tap("Je ne les connais pas encore");
    expect(window.history.state?.guardiensSheet).toBeTruthy();
    act(() => window.history.back());
    await waitFor(() => expect(title()).toBe("Quand partez-vous\u00a0?"));
    expect(window.history.state?.guardiensSheet).toBeUndefined();
  });
  it("Retour deux fois de suite : photo reportée, photo, puis dates", async () => {
    window.history.replaceState(null, "");
    render(<Screen />);
    const title = () => screen.getByRole("heading", { level: 1 }).textContent;
    fireEvent.click(screen.getByRole("button", { name: "Mois suivant" }));
    day("mercredi 13 janvier 2027"); day("mercredi 20 janvier 2027");
    tap("Garder ces dates"); tap("Je l'ajoute plus tard");
    expect(title()).toBe("Quand aurez-vous une photo\u00a0?");
    act(() => window.history.back());
    await waitFor(() => expect(title()).toBe("Et une photo de chez vous\u00a0?"));
    await waitFor(() => expect(window.history.state?.guardiensSheet).toBeTruthy());
    act(() => window.history.back());
    await waitFor(() => expect(title()).toBe("Quand partez-vous\u00a0?"));
  });
  it("départ déjà passé : le calendrier s'ouvre sur le mois en cours, le premier jour touché est le départ", () => {
    render(<Screen start="2026-11-10" />);
    expect(screen.getByRole("heading", { level: 2, name: "Décembre 2026" })).toBeTruthy();
    expect(screen.getByTestId("alma-range").textContent).toBe("Touchez le jour du départ");
    day("mardi 29 décembre 2026");
    expect(screen.getByTestId("alma-range").textContent).toBe("Et le jour du retour ?");
  });
  it("une annonce en ligne aux mêmes dates est signalée à la relecture", () => {
    render(<Screen start="2027-02-13" end="2027-02-21" photo="https://x/p.jpg" alma={extras({ overlapSitId: "s9" })} />);
    expect(screen.getByTestId("alma-overlap").querySelector("a")?.getAttribute("href")).toBe("/sits/s9");
  });
  it("sans Alma, l'écran express reste celui d'avant", () => {
    render(<Screen alma={null as never} />);
    expect(screen.getByTestId("sit-express")).toBeTruthy();
    expect(screen.queryByTestId("alma-publish")).toBeNull();
  });
});

describe("ALP1 : la maison des gardiens", () => {
  const list = (home: boolean, day: string) => almaIdeas({ weather: null, city: null, now: new Date(`${day}T10:00:00`), home });
  it("proposée seulement quand c'est demandé, et en tête un jour sur quatre ou cinq", () => {
    expect(list(false, "2026-12-26").some((i) => i.id === "maison")).toBe(false);
    const idea = list(true, "2026-12-26").find((i) => i.id === "maison")!;
    expect(idea.path).toBe("/sits/create?via=alma");
    expect(`${idea.title} ${idea.text}`).not.toMatch(/voisin|offert|gratuit|[\u2013\u2014]/i);
    const heads = [26, 27, 28, 29].map((d) => list(true, `2026-12-${d}`)[0].id);
    expect(heads.filter((id) => id === "maison")).toHaveLength(1);
  });
});

describe("ALP1 : branchement", () => {
  const page = readFileSync("src/pages/CreateSit.tsx", "utf8");
  it("drapeau, sortie vers le formulaire détaillé, réponse gardée avec les droits du membre", () => {
    expect(page).toContain("useAlmaPublishOn()");
    expect(page).toContain('searchParams.get("express") !== "0"');
    expect(page).toContain('supabase.rpc("draft_set_return"');
    expect(readFileSync("src/hooks/useAlmaPublishOn.ts", "utf8")).toContain("on: !hidden");
  });
});
