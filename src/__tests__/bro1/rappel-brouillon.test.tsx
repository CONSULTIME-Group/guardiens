// Lot BRO1 (24/12/2026) : le lendemain matin, une seule demande, une réponse en un geste.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { atCity, draftAsk, draftDates, draftReminderCopy, draftReminderSubject, nearbyLine, ofCity, tidyCity } from "../../../supabase/functions/_shared/bro1-copy";
import { draftReminderKey, draftReminderSendTimeBlock, draftReminderStageDecision, draftReminderStageOfKey, draftReminderStillRelevant } from "../../../supabase/functions/_shared/draft-reminder-policy";
import { decideStep, draftCoversStep } from "../../../supabase/functions/_shared/owner-sequence-rules";
import { firstDraftAsk } from "../../../supabase/functions/_shared/sit-draft-missing";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
import DraftReply from "@/pages/DraftReply";

const SIT = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const NOW = Date.parse("2027-01-12T08:06:10Z");
const ago = (d: number) => new Date(NOW - d * 86400000).toISOString();
const sent = (d: number, stage: 1 | 2 | 3) => ({ status: "sent", created_at: ago(d), metadata: { idempotency_key: draftReminderKey(SIT, stage), reminder_stage: stage } });
const TODAY = "2027-01-12";
const PHOTO = { id: "photo", label: "Une photo" };

describe("BRO1, calendrier", () => {
  const at = (logs: ReturnType<typeof sent>[], startDate: string | null, reply: { answer: string; answered_at: string } | null = null) =>
    draftReminderStageDecision(logs, ago(4), NOW, { startDate, reply });
  it("second rappel : 3 jours pour un départ à moins de 3 semaines, 7 sinon, à l'heure près de la tâche", () => {
    expect(at([sent(2, 1)], "2027-01-25").reason).toBe("reminder_spacing");
    expect(at([sent(2.99, 1)], "2027-01-25").stage).toBe(2);
    expect(at([sent(4, 1)], "2027-04-25").reason).toBe("reminder_spacing");
    expect(at([sent(6.99, 1)], "2027-04-25").stage).toBe(2);
    expect(at([sent(4, 1)], null).reason).toBe("reminder_spacing");
    expect(at([sent(20, 1), sent(13, 2)], null).reason).toBe("reminder_cap");
  });
  it("une réponse l'emporte : solution ferme, dates suspend un mois puis un seul rappel", () => {
    const logs = [sent(40, 1), sent(33, 2)];
    expect(at(logs, null, { answer: "solution", answered_at: ago(32) }).reason).toBe("owner_solution");
    expect(at(logs, null, { answer: "dates", answered_at: ago(10) }).reason).toBe("dates_hold");
    const old = { answer: "dates", answered_at: ago(31) };
    expect(at(logs, null, old).stage).toBe(3);
    expect(at([...logs, sent(1, 3)], null, old).reason).toBe("reminder_cap");
    expect(draftReminderSendTimeBlock(logs, draftReminderKey(SIT, 3), NOW, { reply: old })).toBeNull();
    expect(draftReminderSendTimeBlock([sent(8, 1)], draftReminderKey(SIT, 2), NOW, { reply: { answer: "solution", answered_at: ago(1) } })).toBe("owner_solution");
    const past = { status: "draft", start_date: "2027-01-02" };
    expect(draftReminderStillRelevant(past, TODAY, old)).toBe(true);
    expect(draftReminderStillRelevant(past, TODAY)).toBe(false);
  });
  it("le rang se lit dans la clé, un identifiant finissant par 2 n'y change rien", () => {
    expect(draftReminderStageOfKey(draftReminderKey(SIT, 1))).toBe(1);
    expect(draftReminderStageOfKey(draftReminderKey(SIT.replace(/a$/, "2"), 1))).toBe(1);
    expect([2, 3].map(n => draftReminderStageOfKey(draftReminderKey(SIT, n as 2 | 3)))).toEqual([2, 3]);
  });
  it("un brouillon en cours tient lieu de l'email de bienvenue et du J+3", async () => {
    const facts = { template: "onboarding-j1", exitMet: false, skipMet: false, alreadySent: false, role: "owner", hasPublished: true, departureHold: false };
    expect(decideStep({ ...facts, draftCovers: true })).toEqual({ kind: "skip", reason: "draft_reminder_covers" });
    expect(decideStep(facts).kind).toBe("send");
    const client = (drafts: unknown[], replies: unknown[] = [], error: unknown = null) => ({ from: (t: string) => {
      const c: Record<string, unknown> = {};
      for (const k of ["select", "eq", "is", "or", "in"]) c[k] = () => c;
      c.limit = async () => ({ data: t === "sits" ? drafts : replies, error });
      return c;
    } });
    expect(await draftCoversStep(client([{ id: SIT }]), "u", "onboarding-j1", TODAY)).toBe(true);
    expect(await draftCoversStep(client([]), "u", "onboarding-j1", TODAY)).toBe(false);
    expect(await draftCoversStep(client([{ id: SIT }]), "u", "reactivation-d30", TODAY)).toBe(false);
    expect(await draftCoversStep(client([{ id: SIT }]), "u", "owner-no-sit-j21", TODAY)).toBe(false);
    expect(await draftCoversStep(client([{ id: SIT }], [{ sit_id: SIT }]), "u", "owner-no-sit-j21", TODAY)).toBe(true);
    await expect(draftCoversStep(client([], [], { message: "x" }), "u", "onboarding-j1", TODAY)).rejects.toThrow();
  });
  it("les deux fonctions d'envoi lisent la réponse et créent le jeton à l'envoi", () => {
    const tx = readFileSync(resolve("supabase/functions/send-transactional-email/index.ts"), "utf8");
    expect(tx).toContain("rpc('draft_reply_token'");
    expect(tx).toContain("https://guardiens.fr/brouillon/reponse?t=");
    expect(readFileSync(resolve("supabase/functions/evaluate-journeys/index.ts"), "utf8")).toContain("draftCoversStep(supabase");
  });
});

describe("BRO1, textes", () => {
  it("une seule demande : dates, puis photo, puis le reste", () => {
    const title = { id: "title", label: "Le titre" };
    expect(firstDraftAsk([title, PHOTO, { id: "date-past", label: "x" }])?.id).toBe("date-past");
    expect(firstDraftAsk([title, PHOTO])?.id).toBe("photo");
    expect(firstDraftAsk([])).toBeNull();
    expect([undefined, [], [title], [title, PHOTO], [PHOTO, { id: "dates", label: "x" }]].map(m => draftAsk(m))).toEqual(["unknown", "ready", "other", "photo", "dates"]);
  });
  it("« prête, à une photo près » seulement quand la photo est seule à manquer", () => {
    expect(draftReminderCopy({ missingItems: [PHOTO], today: TODAY }).intro).toContain("à une photo près");
    expect(draftReminderCopy({ missingItems: [PHOTO, { id: "title", label: "t" }], today: TODAY }).intro).not.toContain("prête");
    expect(draftReminderCopy({ missingItems: [{ id: "desc-reason", label: "La raison (15 caractères minimum)" }], today: TODAY }).step).toBe("La raison");
    expect(draftReminderCopy({ missingItems: [PHOTO], startDate: "2027-01-15", today: TODAY }).intro).toContain("Votre départ est dans 3 jours");
  });
  it("communes, dates et gardiens accordés", () => {
    expect(["Annecy", "Lyon", "Le Havre", "Les Angles", "Hyères"].map(ofCity)).toEqual(["d’Annecy", "de Lyon", "du Havre", "des Angles", "d’Hyères"]);
    expect(["Lyon", "Le Havre", "Les Angles"].map(atCity)).toEqual(["à Lyon", "au Havre", "aux Angles"]);
    expect(["MASSONGY", "lyon", "SAINT-CYR-SUR-LOIRE", "L'ISLE-D'ABEAU", "Hitiaa O Te Ra", null].map(tidyCity)).toEqual(["Massongy", "Lyon", "Saint-Cyr-sur-Loire", "L'Isle-d'Abeau", "Hitiaa O Te Ra", ""]);
    expect(draftReminderSubject({ stage: 2, city: "MASSONGY", today: TODAY })).toBe("Où en êtes-vous pour Massongy ?");
    expect(draftDates("2027-01-14", "2027-01-21")).toBe("Du 14 au 21 janvier");
    expect(draftDates("2026-12-28", "2027-01-03")).toBe("Du 28 décembre au 3 janvier");
    expect(draftDates(null, null)).toBeNull();
    expect(nearbyLine(["A", "B", "C"], 42, "Lyon")).toBe("A, B, C et 39 autres gardiens sont à moins de 50 km de Lyon.");
    expect(nearbyLine(["A", "B"], 2, null)).toBe("A et B sont à moins de 50 km de chez vous.");
    expect(nearbyLine(["A"], 1, "Lyon")).toBe("A habite à moins de 50 km de Lyon.");
    expect(nearbyLine([], 0, "Lyon")).toBeNull();
  });
  it("objets courts, sans tiret, sans tournure négative", () => {
    const all = [1, 2, 3].flatMap(stage => [undefined, [], [PHOTO], [{ id: "dates", label: "d" }], [{ id: "title", label: "Le titre" }]].flatMap(missingItems =>
      [null, "2027-01-14", "2027-03-01"].flatMap(startDate => ["", "Saint-Remy-en-Bouzemont-Saint-Genest-et-Isson"].map(city => ({ firstName: "Camille", stage, missingItems, startDate, city, today: TODAY })))));
    for (const i of all) {
      expect(draftReminderSubject(i).length).toBeLessThanOrEqual(60);
      const text = [draftReminderSubject(i), ...Object.values(draftReminderCopy(i))].join(" ");
      expect(text).not.toMatch(/[–—]|\bvoisin|rencontre/i);
      expect(text).not.toMatch(/\b(?:ne\s+|n['’])\S+\s+(pas|plus|jamais|rien)\b/i);
    }
  });
});

describe("BRO1, page de réponse", () => {
  const open = { data: { state: "open", sit_id: SIT, title: "Garde à Lyon", first_name: "Camille" }, error: null };
  const show = (qs: string) => render(<MemoryRouter initialEntries={[`/brouillon/reponse?${qs}`]}><DraftReply /></MemoryRouter>);
  beforeEach(() => { rpc.mockReset(); });
  afterEach(cleanup);
  it("ouvrir le lien n'enregistre rien, confirmer enregistre", async () => {
    rpc.mockResolvedValueOnce(open).mockResolvedValueOnce({ data: { ...open.data, state: "saved" }, error: null });
    show("t=abc&r=dates");
    const b = await screen.findByRole("button", { name: "Oui, écrivez-moi dans un mois" });
    expect(rpc.mock.calls).toEqual([["draft_reminder_reply", { p_token: "abc" }]]);
    fireEvent.click(b);
    await screen.findByText("C'est noté, à dans un mois");
    expect(rpc).toHaveBeenLastCalledWith("draft_reminder_reply", { p_token: "abc", p_answer: "dates" });
  });
  it("échec : la réponse se retente, sans fausse confirmation", async () => {
    rpc.mockResolvedValueOnce(open).mockResolvedValueOnce({ data: null, error: { message: "x" } });
    show("t=abc&r=solution");
    fireEvent.click(await screen.findByRole("button", { name: "Oui, arrêtez les rappels" }));
    await screen.findByRole("alert");
    expect(screen.queryByText("C'est noté, bon départ")).toBeNull();
  });
  it("lien expiré ou annonce avancée : mène au tableau de bord", async () => {
    rpc.mockResolvedValue({ data: { state: "invalid" }, error: null });
    show("t=x");
    await waitFor(() => screen.getByText("Ce lien a expiré"));
    expect(screen.getByRole("link").getAttribute("href")).toBe("/dashboard");
  });
});
