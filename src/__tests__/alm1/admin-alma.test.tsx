/** Lot ALM1 : l'onglet Alma de l'admin. */
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { apology, normalizeAlmaBoard, replayStale, splitTriggers, toCorrect, topTopics, toRead, toTell } from "@/lib/admin/almaBoard";

const h = vi.hoisted(() => ({ board: null as any, rpc: vi.fn(), invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => {
  const q: any = new Proxy({}, { get: (_t, k) => (k === "then" ? (r: any) => r({ data: [], error: null }) : () => q) });
  return { supabase: { rpc: (...a: any[]) => h.rpc(...a), from: () => q, functions: { invoke: (...a: any[]) => h.invoke(...a) }, auth: { getUser: async () => ({ data: { user: null } }) } } };
});
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
import AdminAlma, { almaTabFromParam } from "@/pages/admin/AdminAlma";

const ago = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
const talk = (id: string, user: string, name: string, question: string, extra = {}) => ({ id, at: ago(3), user_id: user, first_name: name, city: "Carcassonne", role: "sitter", page_path: "/profile", question, answer: `Réponse à ${id}`, action: "Postuler", clicked: false, gesture: false, verdict: null, correction_id: null, written_at: null, ...extra });
const base = () => ({
  days: 30,
  conversations: [
    talk("a", "u1", "Marie", "comment me mettre disponible", { verdict: "fausse" }),
    talk("b", "u2", "Delphine", "pourquoi l'envoi de mon selfie ne se fait pas", { page_path: "/settings", written_at: ago(1), clicked: true }),
    talk("c", "u2", "Delphine", "Comment fonctionne la vérification d'identité"),
    talk("d", "u3", "Marjorie", "Je n'arrive pas à mettre une photo de profil"),
    talk("e", "u4", "Paul", "Raconte", { gesture: true }),
    talk("f", "u5", "Chantal", "Peut on noter nos dates de disponibilité", { verdict: "fausse", correction_id: "k1" }),
    talk("g", "u5", "Chantal", "Je suis disponible", { verdict: "fausse", correction_id: "k1" }),
    talk("h", "u6", "Zoé", "Vieille question", { at: ago(50), verdict: "fausse" }),
  ],
  hides: { members: 53, first_day: 23, total: 204, weeks: [{ week: "2026-12-14", n: 18 }, { week: "2026-12-21", n: 3 }] },
  cowrite: [{ moment: "annonce", seen: 38, used: 2, sent: 0 }, { moment: "candidature", seen: 77, used: 22, sent: 18 }],
  applications: { with_draft: 22, total: 88 }, said: { shown: 575, members: 248, replies: 2, top: [{ content: "Un souvenir", n: 48 }] },
  corrections: [{ id: "k1", question: "Comment me mettre disponible ?", triggers: ["me mettre disponible"], answer: "Activez « Je suis disponible ».", path: "/profile", active: true }],
  replay: { at: ago(40), version: "vieille", total: 62, passed: 60, failed: 2 }, texts: { active: 337, total: 339 }, moods: 40,
});
const show = (url = "/admin/alma") => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={[url]}><AdminAlma /></MemoryRouter></QueryClientProvider>,
);
beforeEach(() => {
  h.board = base(); h.invoke.mockReset();
  h.rpc.mockReset().mockImplementation(async (fn: string) => ({ data: fn === "admin_alma_board" ? h.board : null, error: null }));
});

describe("ALM1, règles", () => {
  const b = normalizeAlmaBoard(base());
  it("qui relire, corriger, prévenir", () => {
    expect(toRead(b.talks).map((p) => [p.userId, p.talks.length])).toEqual([["u2", 2], ["u3", 1]]);
    expect(toCorrect(b.talks).map((t) => t.id)).toEqual(["a", "h"]);
    expect(toTell(b.talks).map((t) => t.id)).toEqual(["f"]);
  });
  it("les sujets se comptent en personnes", () => {
    expect(topTopics(b.talks)).toEqual([{ label: "se rendre disponible", people: 2 }, { label: "vérifier son identité ou ajouter une photo", people: 2 }]);
  });
  it("test périmé, formulations, message au membre", () => {
    expect(replayStale(b, "vieille")).toBe(false); expect(replayStale(b)).toBe(true); expect(replayStale({ ...b, replay: null })).toBe(true);
    expect(splitTriggers(" a, b\nb ; ,c")).toEqual(["a", "b", "c"]);
    const m = apology(toTell(b.talks)[0], b.corrections[0]);
    expect(m).toContain("Bonjour Chantal,"); expect(m).toContain("Activez « Je suis disponible »."); expect(m).not.toMatch(/[\u2013\u2014]/);
  });
  it("un tableau vide ou incomplet se lit sans erreur", () => {
    const e = normalizeAlmaBoard(null); expect(e.talks).toEqual([]); expect(e.moments).toEqual([]); expect(e.replay).toBeNull();
  });
  it("un bouton « aucun » n'a pas de coup de pinceau", () => {
    expect(readFileSync("src/styles.css", "utf8")).toContain('[data-look-btn="aucun"]::before { content: none; }');
  });
  it("anciens liens", () => {
    expect(almaTabFromParam("whispers")).toEqual({ tab: "apport", fold: "whispers" });
    expect(almaTabFromParam("moods")).toEqual({ tab: "reglages", fold: "moods" });
    expect(almaTabFromParam("inconnu")).toEqual({ tab: "demandes", fold: null });
  });
});

describe("ALM1, écrans", () => {
  it("ce qu'on lui demande : à faire d'abord, puis une personne à la fois", async () => {
    show();
    expect((await screen.findByTestId("alma-headline")).textContent).toBe("5 membres lui ont parlé en 30 jours");
    expect(screen.getAllByTestId("alma-wrong")).toHaveLength(2); expect(screen.getAllByTestId("alma-tell")).toHaveLength(1); expect(screen.getByTestId("alma-stale")).toBeTruthy();
    expect(screen.getAllByTestId("alma-person")).toHaveLength(2);
    expect(screen.getByText(/Posée depuis : Réglages\. Bouton proposé : Postuler, touché\. Vous avez écrit/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Voir son autre question" }));
    expect(screen.getByText(/Comment fonctionne la vérification/)).toBeTruthy();
    await act(async () => { fireEvent.click(screen.getAllByRole("button", { name: "Fausse" })[0]); });
    expect(h.rpc).toHaveBeenCalledWith("admin_review_alma_answer", { p_conversation: "b", p_verdict: "fausse" });
  });
  it("corriger : essai, puis enregistrement rattaché à la conversation", async () => {
    show();
    await screen.findByTestId("alma-headline");
    fireEvent.click(screen.getAllByRole("button", { name: "Corriger Alma" })[0]);
    const save = screen.getByRole("button", { name: "Enregistrer la correction" }) as HTMLButtonElement;
    expect(save.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("La bonne réponse"), { target: { value: "Activez « Je suis disponible »." } });
    fireEvent.change(screen.getByLabelText("Les questions qui appellent cette réponse"), { target: { value: "photo" } });
    expect(screen.getByText(/couverte par aucune formulation/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Les questions qui appellent cette réponse"), { target: { value: "me mettre disponible, je suis disponible" } });
    expect(screen.queryByText(/couverte par aucune formulation/)).toBeNull();
    fireEvent.change(screen.getByLabelText("Le bouton sous sa réponse"), { target: { value: "/profile" } });
    h.invoke.mockResolvedValue({ data: { answer: "Activez l'interrupteur.", action: { label: "Ouvrir : Mon profil gardien" } }, error: null });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Essayer d'abord" })); });
    expect(screen.getByTestId("alma-trial").textContent).toBe("Activez l'interrupteur.");
    expect(h.invoke.mock.calls[0][1].body).toMatchObject({ replay: true, trial_correction: { path: "/profile", triggers: ["me mettre disponible", "je suis disponible"] } });
    await act(async () => { fireEvent.click(save); });
    expect(h.rpc).toHaveBeenCalledWith("admin_save_alma_correction", expect.objectContaining({ p_id: null, p_conversation: "a", p_path: "/profile", p_active: true }));
    await waitFor(() => expect(screen.queryByTestId("alma-correction")).toBeNull());
  });
  it("prévenir le membre ouvre un message dans sa messagerie", async () => {
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Lui écrire" }));
    expect(await screen.findByText("Écrire à Chantal")).toBeTruthy();
    expect((screen.getByDisplayValue(/Bonjour Chantal/) as HTMLTextAreaElement).value).toContain("sa réponse était fausse");
  });
  it("ce qu'elle apporte : brouillons, textes, masquages", async () => {
    show("/admin/alma?tab=apport");
    expect((await screen.findByTestId("alma-gives-headline")).textContent).toBe("22 candidatures sur 88 sont parties avec son brouillon");
    expect(screen.getAllByTestId("alma-moment").map((r) => r.textContent)).toEqual(["Écrire une candidature772218", "Écrire son annonce de garde3820"]);
    expect(screen.getByTestId("alma-hides").textContent).toContain("53 membres en 30 jours, dont 23 le jour de leur inscription. 204 au total.");
  });
  it("réglages : la liste des corrections ; lecture en échec dite", async () => {
    const v = show("/admin/alma?tab=reglages");
    expect(await screen.findByTestId("alma-correction-row")).toBeTruthy(); v.unmount();
    h.rpc.mockResolvedValue({ data: null, error: { message: "non" } });
    show();
    expect(await screen.findByRole("button", { name: /Relancer la lecture/ })).toBeTruthy();
  });
});
