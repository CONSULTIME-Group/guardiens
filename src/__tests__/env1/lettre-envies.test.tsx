/**
 * Lot ENV1 (29/12/2026, « ok go » de Jérémie sur les maquettes) : la lettre du
 * troisième jour, la page /envies et l'écran /admin/envies.
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const rpc = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/components/admin/AdminPageHeader", () => ({
  AdminPageHeader: ({ title, description }: { title: string; description?: string }) => <div><h1>{title}</h1><p>{description}</p></div>,
}));

import MesEnvies from "@/pages/MesEnvies";
import AdminEnvies from "@/pages/admin/AdminEnvies";
import { leadEnvie, nextStepFor } from "@/lib/envies";
import { buildAreas, normalizeEnvies, outingToLaunch } from "@/lib/admin/enviesBoard";
import { answeredWithoutGuard, cleanEnvies, ENVIES, enviesUrl, loadAnsweredWithoutGuard } from "../../../supabase/functions/_shared/envies";
import { decideStep, DRAFT_COVERED_TEMPLATES, ONCE_PER_PERSON_TEMPLATES, PUBLISH_ASK_TEMPLATES } from "../../../supabase/functions/_shared/owner-sequence-rules";
import { transactionalSender } from "../../../supabase/functions/_shared/sender-address";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
const TOKEN = "a".repeat(64);
const facts = { exitMet: false, skipMet: false, alreadySent: false, role: "owner", hasPublished: true, departureHold: false };

describe("ENV1, la séquence du propriétaire", () => {
  it("la lettre part une fois, au nom de Jérémie, sans être une demande de publier", () => {
    expect(ONCE_PER_PERSON_TEMPLATES.has("owner-envies-j3")).toBe(true);
    expect(DRAFT_COVERED_TEMPLATES.has("owner-envies-j3")).toBe(true);
    expect(PUBLISH_ASK_TEMPLATES.has("owner-envies-j3")).toBe(false);
    expect(transactionalSender("owner-envies-j3", "Guardiens", "guardiens.fr")).toEqual({ from: '"Jérémie, Guardiens" <noreply@guardiens.fr>', reply_to: "contact@guardiens.fr" });
  });
  it("J+7 : silence quand la réponse laisse la garde de côté, envoi sans réponse ou avec la garde", () => {
    expect(answeredWithoutGuard(["sortie", "coup"])).toBe(true);
    expect(answeredWithoutGuard(["sortie", "garde"])).toBe(false);
    for (const none of [undefined, null, [], ["pirate"]]) expect(answeredWithoutGuard(none)).toBe(false);
    expect(decideStep({ ...facts, template: "owner-no-sit-j3", answeredWithoutGuard: true })).toEqual({ kind: "skip", reason: "envies_sans_garde" });
    expect(decideStep({ ...facts, template: "owner-no-sit-j3" })).toEqual({ kind: "send" });
  });
  it("avant la migration, la table absente ne bloque pas l'étape ; une vraie panne la reporte", async () => {
    const client = (error: unknown, data: unknown = null) => ({ from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data, error }) }) }) }) });
    expect(await loadAnsweredWithoutGuard(client({ code: "42P01", message: "x" }), "u")).toBe(false);
    expect(await loadAnsweredWithoutGuard(client(null, { envies: ["projet"] }), "u")).toBe(true);
    await expect(loadAnsweredWithoutGuard(client({ code: "57014", message: "timeout" }), "u")).rejects.toThrow("timeout");
  });
  it("sans jeton, la lettre attend : elle ne part jamais sans ses réponses", () => {
    const ev = read("supabase/functions/evaluate-journeys/index.ts");
    expect(ev).toContain("supabase.rpc('envies_token', { p_user: j.user_id })");
    expect(ev).toMatch(/typeof enviesToken !== 'string'\) throw new Error/);
    expect(ev).toContain("...enviesData,");
  });
});

describe("ENV1, l'email", () => {
  const src = read("supabase/functions/_shared/transactional-email-templates/owner-envies-j3.tsx");
  it("quatre réponses au même niveau, chacune avec son lien et son aquarelle servie", () => {
    expect(ENVIES).toEqual(["coup", "sortie", "projet", "garde"]);
    for (const e of ENVIES) expect(existsSync(resolve(process.cwd(), `public/email/art/envie-${e}.png`)), e).toBe(true);
    expect(enviesUrl(TOKEN, "sortie")).toBe(`https://guardiens.fr/envies?t=${TOKEN}&e=sortie`);
    expect(src).not.toContain("<PaintedButton");
    expect((src.match(/<JeremieSignature /g) ?? []).length).toBe(1);
  });
  it("règles de texte", () => {
    const text = src.split("\n").filter((l) => !/^\s*(import|\/\/|\*|\/\*\*)/.test(l)).join("\n");
    expect(text).not.toMatch(/[–—]|\bvoisin|disponibles?\b|\binscrit\b/i);
  });
});

const show = (qs: string) => render(<MemoryRouter initialEntries={[`/envies?${qs}`]}><MesEnvies /></MemoryRouter>);
const open = { state: "open", first_name: "camille", city: "Toulouse", envies: [], word: null, outing_near: false, outing_alert: true };

describe("ENV1, la page de réponse", () => {
  beforeEach(() => rpc.mockReset());
  it("ouvrir n'enregistre rien ; envoyer enregistre les choix et le mot", async () => {
    rpc.mockResolvedValueOnce({ data: open, error: null });
    show(`t=${TOKEN}&e=sortie`);
    expect(await screen.findByText("Vos envies, Camille")).toBeTruthy();
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith("mes_envies", { p_token: TOKEN });
    expect(screen.getByTestId("envie-sortie").getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByTestId("envie-coup"));
    fireEvent.change(screen.getByLabelText(/Une idée précise/), { target: { value: " Une belote " } });
    rpc.mockResolvedValueOnce({ data: { ...open, state: "saved", envies: ["coup", "sortie"] }, error: null });
    fireEvent.click(screen.getByText("Envoyer ma réponse"));
    expect(await screen.findByText("C'est noté, merci Camille")).toBeTruthy();
    expect(rpc).toHaveBeenLastCalledWith("mes_envies", { p_token: TOKEN, p_envies: ["coup", "sortie"], p_word: "Une belote" });
    // L'envie cliquée donne le geste principal, l'autre reste en lien.
    expect(screen.getByText("Proposer une sortie").getAttribute("href")).toBe("/sorties/proposer");
    expect(screen.getByText("Demander un coup de main")).toBeTruthy();
    expect(screen.getByTestId("envies-alerte").textContent).toContain("Nous vous écrivons quand une sortie se prépare près de Toulouse");
  });
  it("sans choix, elle le dit et n'envoie rien ; une panne ne ressemble pas à une réussite", async () => {
    rpc.mockResolvedValueOnce({ data: open, error: null });
    show(`t=${TOKEN}`);
    fireEvent.click(await screen.findByText("Envoyer ma réponse"));
    expect(screen.getByRole("alert").textContent).toBe("Choisissez au moins une envie.");
    expect(rpc).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId("envie-projet"));
    rpc.mockResolvedValueOnce({ data: null, error: { message: "x" } });
    fireEvent.click(screen.getByText("Envoyer ma réponse"));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("restée en chemin"));
    expect(screen.queryByTestId("envies-merci")).toBeNull();
  });
  it("une réponse déjà donnée revient cochée ; un lien périmé et une panne se distinguent", async () => {
    rpc.mockResolvedValueOnce({ data: { ...open, envies: ["garde"], word: "Merci" }, error: null });
    const first = show(`t=${TOKEN}&e=coup`);
    await waitFor(() => expect(screen.getByTestId("envie-garde").getAttribute("aria-pressed")).toBe("true"));
    expect(screen.getByTestId("envie-coup").getAttribute("aria-pressed")).toBe("true");
    first.unmount();
    rpc.mockResolvedValueOnce({ data: { state: "invalid" }, error: null });
    const second = show("t=x");
    expect(await screen.findByText("Ce lien a expiré")).toBeTruthy();
    second.unmount();
    rpc.mockResolvedValueOnce({ data: null, error: { message: "x" } });
    show(`t=${TOKEN}`);
    expect(await screen.findByText("La page se repose un instant")).toBeTruthy();
  });
  it("la suite dit vrai : sortie proche, alerte coupée, et chaque lien mène à une page du site", () => {
    expect(nextStepFor("sortie", { city: null, outing_near: true, outing_alert: true }).main).toEqual({ to: "/sorties", label: "Voir les sorties" });
    expect(nextStepFor("sortie", { city: null, outing_near: false, outing_alert: false }).alert?.link?.to).toBe("/sorties/alertes");
    expect(leadEnvie(["coup", "garde"], "sortie")).toBe("coup");
    const tree = read("src/routeTree.gen.ts");
    for (const e of ENVIES) {
      const s = nextStepFor(e, { city: "Lyon", outing_near: false, outing_alert: false });
      for (const to of [s.main.to, s.other?.to, s.alert?.link?.to]) if (to) expect(tree, to).toContain(`'${to.split("?")[0]}'`);
    }
  });
});

const row = (id: string, city: string | null, lat: number | null, lng: number | null, envies: string[], word: string | null = null) =>
  ({ id, first_name: id, city, lat, lng, envies, word, answered_at: "2026-12-29T10:00:00Z" });
const raw = {
  sent: 20,
  rows: [
    row("A", "Toulouse", 43.6, 1.44, ["sortie"], "Une belote"), row("B", "Toulouse", 43.61, 1.45, ["sortie", "garde"]), row("C", "Blagnac", 43.64, 1.39, ["sortie"]),
    row("D", "Lyon", 45.76, 4.83, ["coup"]), row("E", "Lyon", 45.75, 4.85, ["coup"]), row("F", "Brest", 48.39, -4.48, ["projet"]), row("G", null, null, null, ["garde"]),
  ],
  outings: [] as { lat: number; lng: number }[],
};

describe("ENV1, l'écran de l'équipe", () => {
  beforeEach(() => rpc.mockReset());
  it("chaque membre compte une fois, les membres seuls vont dans Ailleurs", () => {
    const { areas, elsewhere } = buildAreas(normalizeEnvies(raw));
    expect(areas.map((a) => [a.label, a.members.length])).toEqual([["Toulouse", 3], ["Lyon", 2]]);
    expect(elsewhere?.members.map((m) => m.id).sort()).toEqual(["F", "G"]);
    expect(cleanEnvies(["garde", "x", "coup"])).toEqual(["coup", "garde"]);
  });
  it("propose de lancer une sortie, sauf si une sortie est déjà prévue à côté", () => {
    expect(outingToLaunch(buildAreas(normalizeEnvies(raw)).areas)?.label).toBe("Toulouse");
    expect(outingToLaunch(buildAreas(normalizeEnvies({ ...raw, outings: [{ lat: 43.7, lng: 1.4 }] })).areas)).toBeNull();
  });
  it("affiche les réponses, ouvre les membres d'un coin et dit l'erreur de lecture", async () => {
    rpc.mockResolvedValueOnce({ data: raw, error: null });
    const v = render(<MemoryRouter><AdminEnvies /></MemoryRouter>);
    expect(await screen.findByText("Toulouse : le moment de lancer une sortie")).toBeTruthy();
    expect(rpc).toHaveBeenCalledWith("admin_member_envies", { p_days: 30 });
    expect(screen.getByText(/7 réponses pour 20 lettres/)).toBeTruthy();
    expect(screen.getAllByTestId("envies-member")).toHaveLength(1);
    fireEvent.click(screen.getByText("Voir ces 3 membres"));
    expect(screen.getAllByTestId("envies-member")).toHaveLength(3);
    v.unmount();
    rpc.mockResolvedValueOnce({ data: null, error: { message: "ADMIN_ONLY" } });
    render(<MemoryRouter><AdminEnvies /></MemoryRouter>);
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("ADMIN_ONLY"));
  });
});

describe("ENV2, l'email J+21 est retiré", () => {
  it("aucune fonction ne le connaît, les historiques gardent son nom, son aquarelle reste servie", () => {
    const T = "supabase/functions/_shared";
    expect(existsSync(resolve(process.cwd(), `${T}/transactional-email-templates/owner-no-sit-j21.tsx`))).toBe(false);
    for (const f of [`${T}/transactional-email-templates/registry.ts`, `${T}/email-categories.ts`, `${T}/sender-address.ts`, `${T}/owner-sequence-rules.ts`, "supabase/functions/evaluate-journeys/index.ts", "supabase/functions/send-transactional-email/index.ts"]) {
      expect(read(f), f).not.toContain("owner-no-sit-j21");
    }
    expect(read("src/pages/admin/AdminNurturing.tsx")).toContain("(J+21, retiré le 29/12/2026)");
    expect(existsSync(resolve(process.cwd(), "public/email/art/lettre.png"))).toBe(true);
  });
});
