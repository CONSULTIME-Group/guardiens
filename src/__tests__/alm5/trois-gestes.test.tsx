/** Lot ALM5 : alertes, annonce et invitation, faits dans la conversation avec Alma. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const db = vi.hoisted(() => ({ tables: {} as Record<string, any[]>, rpcs: {} as Record<string, any>, calls: [] as any[], events: [] as any[], removed: [] as any[], declined: [] as any[], emails: [] as any[] }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" }, activeRole: "sitter" }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: (t: string, o: any) => { db.events.push([t, o]); } }));
vi.mock("@/lib/sendTransactionalEmail", () => ({ sendTransactionalEmail: async (m: any) => { db.emails.push(m); } }));
vi.mock("@/lib/declineOpenApplications", () => ({
  OPEN_APPLICATION_STATUSES: ["pending", "viewed", "discussing"],
  declineOpenApplications: async (p: any) => { db.calls.push(["decline"]); db.declined.push(p); return { declined: p.applications.length, failed: 0, skipped: 0 }; },
}));
vi.mock("@/integrations/supabase/client", () => {
  const from = (table: string) => {
    let op = "select";
    const q: any = {};
    for (const m of ["select", "eq", "in", "or", "order", "limit"]) q[m] = () => q;
    for (const m of ["update", "delete", "upsert", "insert"]) q[m] = (row: any) => { op = m; db.calls.push([m, table, row]); return q; };
    q.then = (ok: any, ko: any) => Promise.resolve({ data: op === "delete" ? [{ id: "x" }] : db.tables[table] ?? [], error: null }).then(ok, ko);
    return q;
  };
  return { supabase: { from, rpc: async (name: string, args: any) => { db.calls.push(["rpc", name, args]); return db.rpcs[name] ?? { data: null, error: null }; } } };
});

import AlmaGesture from "@/components/ai/alma/AlmaGesture";
import { almaGestureKind, candidatesLine, joinNames } from "@/lib/almaGestures";
import { ASKED_GESTURES, computeNextAction, formatActionDirective, isInvitationAnswer } from "../../../supabase/functions/_shared/alma-next-action";

beforeEach(() => { Object.assign(db, { tables: {}, rpcs: {}, calls: [], events: [], removed: [], declined: [], emails: [] }); });
const follow = vi.fn();
const show = (kind: any, path: string) => render(<AlmaGesture kind={kind} path={path} onFollow={follow}><button>Lien d'origine</button></AlmaGesture>);
const button = (name: string | RegExp) => screen.findByRole("button", { name });
const rpcNames = () => db.calls.filter((c) => c[0] === "rpc").map((c) => c[1]);
const done = (gesture: string) => db.events.filter(([t, o]) => t === "alma_gesture_done" && o.metadata.gesture === gesture);

const act = (question: string, over: Record<string, unknown> = {}) => computeNextAction({
  facts: { role_compte: "sitter", gardes_confirmees: [], candidatures_envoyees: {}, candidatures_envoyees_detail: [], candidatures_recues: {}, candidatures_recues_non_ouvertes: 0, candidatures_en_attente: null, annonces_publiees: [], brouillons: [], missions_publiees: [] },
  inventory: { gardes: [], demandes_entraide: [], offres_entraide: [], projets: [], associations: [], questions_sans_reponse: [] },
  accountRole: "sitter", activeRole: "sitter", question, register: "reassurance", completion: 70, foreignOpen: false, today: "2026-12-25", ...over,
} as any).action;

describe("ALM5 : Alma reconnaît la demande", () => {
  it.each(["Comment régler mes alertes ?", "je veux recevoir des alertes", "élargir ma zone d'alerte", "créer une alerte"])("alertes : %s", (q) => {
    expect(act(q)?.reason).toBe("geste_alertes");
  });
  it.each(["comment couper mes alertes ?", "régler les alertes de l'entraide", "comment régler mes notifications ?", "je veux modifier mes alertes, trop d'emails"])("la page, pas le geste : %s", (q) => {
    expect(act(q)?.reason).not.toBe("geste_alertes");
  });
  it.each(["Marcel m'invite, comment lui dire que je suis prise à ces dates ?", "comment refuser une invitation", "je veux répondre à l'invitation", "on m'a invitée mais je ne suis pas disponible"])("invitation : %s", (q) => {
    expect(act(q, { openInvitationSitId: "s9" })).toMatchObject({ reason: "invitation_decliner", path: "/sits/s9?invitation=decliner" });
    expect(act(q)?.reason).not.toBe("invitation_decliner");
  });
  it.each(["comment me mettre indisponible", "je ne suis plus disponible en mars", "comment inviter un gardien ?", "je suis prise de panique"])("aucune invitation à décliner : %s", (q) => {
    expect(isInvitationAnswer(q)).toBe(false);
  });
  it("chaque motif de geste a son écran, et la consigne interdit de dire que c'est fait", () => {
    for (const reason of [...ASKED_GESTURES, "rien_de_proche"]) {
      expect(almaGestureKind(reason)).toBeTruthy();
      expect(formatActionDirective({ action: { label: "x", path: "/x", reason }, chips: [], placement: "end" })).toMatch(/jamais que c'est déjà fait/);
    }
    expect(almaGestureKind("annonce_proche")).toBeNull();
  });
});

describe("ALM5 : la zone d'alerte", () => {
  const zones = { located: true, city: "Lyon", postal_code: "69005", departement: "69", departement_name: "Rhône", open_sits: { r100: 6, departement: 2, france: 23 }, alerts: [], active_alerts: 0 };
  it("la zone choisie est enregistrée, « Annuler » la retire", async () => {
    db.rpcs = { get_alert_zone_options: { data: zones, error: null }, create_alert_preference: { data: "al1", error: null } };
    show("alertes", "/mon-secteur");
    fireEvent.click(await screen.findByLabelText(/Partout en France/));
    fireEvent.click(await button("Enregistrer ma zone"));
    expect(await screen.findByText("Zone enregistrée")).toBeTruthy();
    expect(db.calls.find((c) => c[1] === "create_alert_preference")[2]).toMatchObject({ p_zone_type: "france" });
    expect(done("alertes")).toHaveLength(1);
    fireEvent.click(await button("Annuler"));
    expect(await button("Enregistrer ma zone")).toBeTruthy();
    expect(db.calls.some((c) => c[0] === "delete" && c[1] === "alert_preferences")).toBe(true);
  });
  it("échec : aucune réussite annoncée", async () => {
    db.rpcs = { get_alert_zone_options: { data: zones, error: null }, create_alert_preference: { data: null, error: { message: "boom" } } };
    show("alertes", "/mon-secteur");
    fireEvent.click(await button("Enregistrer ma zone"));
    expect((await screen.findByRole("alert")).textContent).toMatch(/échoué/);
    expect(done("alertes")).toHaveLength(0);
  });
  it.each([["lecture en échec", null], ["cinq zones", { ...zones, active_alerts: 5 }], ["tout suivi", { ...zones, alerts: [{ zone_type: "france", radius_km: null, departement: null, region_code: null }] }]])("%s : le lien d'origine", async (_n, data) => {
    db.rpcs = { get_alert_zone_options: { data, error: null } };
    show("alertes", "/mon-secteur");
    expect(await button("Lien d'origine")).toBeTruthy();
  });
});

describe("ALM5 : retirer son annonce", () => {
  const sit = (over = {}) => ({ id: "s1", title: "Deux chats à Tours", status: "published", start_date: "2027-05-03", end_date: "2099-05-10", cancellation_reason: null, ...over });
  const app = (over = {}) => ({ id: "a1", sitter_id: "g1", status: "pending", created_at: "2026-12-01", ...over });
  it("brouillon : les candidats sont prévenus avant la dépublication", async () => {
    db.tables = { sits: [sit()], applications: [app()], public_profiles: [{ id: "g1", first_name: "Emma" }] };
    show("annonce", "/sits/s1#gerer-cette-garde");
    expect(await screen.findByText(/Emma a proposé de garder/)).toBeTruthy();
    expect(rpcNames()).toHaveLength(0);
    fireEvent.click(await button("La mettre en brouillon"));
    // Lot SUPPR2 : avec des candidats, Alma demande d'abord si le gardien est choisi.
    fireEvent.click(await button("Non, je retire mon annonce"));
    expect(await screen.findByText("Annonce en brouillon")).toBeTruthy();
    const order = db.calls.filter((c) => c[0] === "decline" || c[1] === "unpublish_sit").map((c) => c[1] ?? c[0]);
    expect(order).toEqual(["decline", "unpublish_sit"]);
  });
  it("supprimer demande une confirmation", async () => {
    db.tables = { sits: [sit()], applications: [] };
    show("annonce", "/sits/s1");
    await waitFor(() => expect((screen.getByRole("button", { name: "La supprimer définitivement" }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(await button("La supprimer définitivement"));
    expect(db.calls.some((c) => c[0] === "delete")).toBe(false);
    await waitFor(() => expect((screen.getByRole("button", { name: "Oui, supprimer" }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(await button("Oui, supprimer"));
    expect(await screen.findByText("Annonce supprimée")).toBeTruthy();
    expect(db.calls.some((c) => c[0] === "delete" && c[1] === "sits")).toBe(true);
  });
  it("dépublication refusée : l'annonce est dite en ligne", async () => {
    db.tables = { sits: [sit()], applications: [] };
    db.rpcs = { unpublish_sit: { data: null, error: { message: "INVALID_STATUS:confirmed" } } };
    show("annonce", "/sits/s1");
    const b = await button("La mettre en brouillon");
    await waitFor(() => expect((b as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(b);
    expect((await screen.findByRole("alert")).textContent).toMatch(/reste en ligne/);
    expect(done("annonce")).toHaveLength(0);
  });
  it("gardien accepté, garde confirmée ou passée : le lien d'origine", async () => {
    db.tables = { sits: [sit()], applications: [app({ status: "accepted" })] };
    const r = show("annonce", "/sits/s1");
    expect(await button("Lien d'origine")).toBeTruthy();
    r.unmount();
    for (const over of [{ status: "confirmed" }, { end_date: "2020-01-01" }]) {
      db.tables = { sits: [sit(over)], applications: [] };
      const x = show("annonce", "/sits/s1");
      expect(await button("Lien d'origine")).toBeTruthy();
      x.unmount();
    }
  });
  it("plusieurs annonces : le membre choisit laquelle", async () => {
    db.tables = { sits: [sit(), sit({ id: "s2", title: "Un chien à Nantes" })], applications: [] };
    show("annonce", "/sits/s1");
    fireEvent.click(await screen.findByLabelText(/Un chien à Nantes/));
    const b = await button("La mettre en brouillon");
    await waitFor(() => expect((b as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(b);
    await screen.findByText("Annonce en brouillon");
    expect(db.calls.find((c) => c[1] === "unpublish_sit")[2]).toEqual({ p_sit_id: "s2" });
  });
  it("les prénoms se disent naturellement", () => {
    expect(joinNames(["Emma", "Paul", "Lou"])).toBe("Emma, Paul et Lou");
    expect(candidatesLine({ open: [], names: [] })).toBe("");
    expect(candidatesLine({ open: [{}, {}, {}, {}] as any, names: ["A", "B", "C", "D"] })).toMatch(/^4 personnes/);
  });
});

describe("ALM5 : répondre à une invitation", () => {
  const inv = (over = {}) => ({ id: "i1", sit_id: "s1", owner_id: "o1", status: "sent", created_at: "2026-12-20", sits: { status: "published", city: "Annecy", start_date: "2027-02-14", end_date: "2099-02-21" }, ...over });
  it("rien ne part avant le toucher, puis le mot relu part", async () => {
    db.tables = { sit_invitations: [inv()], public_profiles: [{ id: "o1", first_name: "Marcel" }] };
    db.rpcs = { respond_sit_invitation: { data: { result: "declined", conversation_id: "c1", sit_id: "s1" }, error: null } };
    show("invitation", "/sits/s1?invitation=decliner");
    const box = await screen.findByLabelText("Votre mot pour Marcel") as HTMLTextAreaElement;
    expect(box.value).toMatch(/^Bonjour Marcel, merci/);
    expect(rpcNames()).toHaveLength(0);
    fireEvent.change(box, { target: { value: "Bonjour Marcel, au printemps avec plaisir." } });
    fireEvent.click(await button("Envoyer à Marcel"));
    expect(await screen.findByText("Réponse envoyée")).toBeTruthy();
    expect(db.calls.find((c) => c[1] === "respond_sit_invitation")[2]).toEqual({ p_invitation_id: "i1", p_message: "Bonjour Marcel, au printemps avec plaisir." });
  });
  it("envoi refusé : aucune réussite annoncée", async () => {
    db.tables = { sit_invitations: [inv()], public_profiles: [] };
    db.rpcs = { respond_sit_invitation: { data: null, error: { message: "invitation_closed" } } };
    show("invitation", "/sits/s1?invitation=decliner");
    fireEvent.click(await button(/Envoyer à/));
    expect((await screen.findByRole("alert")).textContent).toMatch(/close/);
    expect(done("invitation")).toHaveLength(0);
  });
  it("déjà répondue ou close : dit l'état réel", async () => {
    db.tables = { sit_invitations: [inv({ status: "declined" })] };
    const r = show("invitation", "/sits/s1");
    expect(await screen.findByText("Réponse envoyée")).toBeTruthy();
    r.unmount();
    db.tables = { sit_invitations: [] };
    show("invitation", "/sits/s1");
    expect(await button("Lien d'origine")).toBeTruthy();
  });
});
