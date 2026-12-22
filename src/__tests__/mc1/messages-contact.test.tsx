import { beforeEach, describe, expect, it, vi } from "vitest";
import { configure, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import { contactState, followUp, inTab, matchesSearch, normalizeContactBoard, replyDraft, replySubject, sendOutcome, situation, themeOf, type ContactRow } from "@/lib/admin/contactBoard";
import { helpLine, normalizeFacts } from "@/lib/admin/memberJourney";
import { replyParts, replyText, writtenByMember } from "../../../supabase/functions/_shared/contact-reply";

configure({ asyncUtilTimeout: 8000 });
vi.setConfig({ testTimeout: 20000 });
const ago = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
const member = { id: "u-1", first_name: "BEA", role: "sitter", city: "Quimper", avatar_url: null, last_seen_at: ago(1), completion: 80, identity: null, sit: null, waiting: [{ sit_id: "s-1", city: "PARIS", since: ago(30), start_date: ago(-2).slice(0, 10), owner_seen_at: ago(16), candidates: 9 }] };
const row = (p: Record<string, unknown> = {}): ContactRow => normalizeContactBoard([{ id: "c-1", name: "Bea", email: "bea@mail.fr", subject: "Feedback utilisateur", message: "Sans réponse....\nPeu fiable", status: "new", source: "feedback", created_at: ago(1), member, ...p }])[0];

let rows: unknown[] = [];
let sendResult: unknown = { success: true, sent: true };
const updates: any[] = []; const invokes: any[] = []; const rpcs: any[] = []; const journal: any[] = [];
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  rpc: (n: string, a: any) => { rpcs.push([n, a]); return Promise.resolve({ data: n === "admin_contact_board" ? rows : null, error: null }); },
  functions: { invoke: (n: string, a: any) => { invokes.push([n, a.body]); return Promise.resolve({ data: sendResult, error: null }); } },
  from: (t: string) => ({
    update: (v: any) => ({ eq: (_: string, id: string) => { updates.push([t, id, v]); return Promise.resolve({ error: null }); } }),
    insert: (v: any) => { journal.push(v); return Promise.resolve({ error: null }); },
  }),
  auth: { getUser: () => Promise.resolve({ data: { user: { id: "a" } } }) },
} }));
const page = async (url = "/admin/contact-messages") => {
  const { default: Page } = await import("@/pages/admin/AdminContactMessages");
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}><MemoryRouter initialEntries={[url]}><Page /></MemoryRouter></QueryClientProvider>);
};
beforeEach(() => { updates.length = invokes.length = rpcs.length = journal.length = 0; sendResult = { success: true, sent: true }; });

describe("MC1, règles", () => {
  it("« Répondu » demande une preuve", () => {
    expect(contactState(row())).toBe("waiting");
    expect(contactState(row({ status: "replied" }))).toBe("unproven");
    expect(contactState(row({ status: "replied", reply_email_at: ago(0) }))).toBe("replied");
    expect(contactState(row({ status: "replied", reply_site_at: ago(0) }))).toBe("replied");
    expect(contactState(row({ status: "closed" }))).toBe("settled");
    expect(inTab(row({ status: "replied" }), "repondre")).toBe(true);
    expect(inTab(row({ status: "spam" }), "repondre")).toBe(false);
    expect(followUp(row({ status: "replied", reply_failed: true }))).toBe("Votre réponse n'est jamais arrivée");
  });
  it("un email bloqué se lit dans la réponse de la fonction", () => {
    expect(sendOutcome({ success: false, reason: "email_suppressed" })).toMatchObject({ sent: false, refused: true });
    expect(sendOutcome({ success: true, sent: true })).toEqual({ sent: true });
    expect(sendOutcome(null)).toMatchObject({ sent: false, refused: false });
  });
  it("situation, thème et texte proposé", () => {
    const s = situation(row());
    expect(s.sitId).toBe("s-1"); expect(s.lines[0]).toMatch(/^Candidature à Paris, en attente de réponse depuis le/); expect(s.lines[1]).toMatch(/^9 candidatures attendent/);
    expect(themeOf(row())).toBe("waiting");
    expect(replyDraft(row())).toContain("garder vos dates libres");
    expect(themeOf(row({ member: null, message: "Je souhaite supprimer mon compte" }))).toBe("delete_account");
    expect(themeOf(row({ member: null, subject: "Suppression de mon annonce", message: "je n'arrive pas à supprimer mon annonce" }))).toBe("delete_listing");
    expect(themeOf(row({ member: null, message: "je dois refaire mon mot de passe" }))).toBe("password");
    expect(replyDraft(row({ member: null, message: "Est-ce que ma candidature vous plaît ?" }))).toBe("");
    expect(replySubject(row())).toBe("Votre message à Guardiens"); expect(replySubject(row({ source: "contact", subject: "Connexion" }))).toBe("Re : Connexion");
    expect(matchesSearch(row(), "quimper fiable")).toBe(true); expect(matchesSearch(row(), "lyon")).toBe(false);
  });
  it("un seul bonjour, une seule signature, paragraphes gardés", () => {
    expect(replyText("Bea", "Merci.\n\n1. Un\n2. Deux")).toBe("Bonjour Bea,\n\nMerci.\n\n1. Un\n2. Deux\n\nJérémie, de Guardiens");
    expect(replyParts("Bea", "Bonjour Bea,\n\nMerci.\n\nBelle journée,\nJérémie, Guardiens")).toMatchObject({ greeting: null, signature: null });
    expect(replyParts("Bea", "Hier encore, tout marchait.").greeting).toBe("Bonjour Bea,");
    expect(writtenByMember("Coucou\n\nÉcran : /sits/1\n\nDerniers échanges avec Alma :\nx")).toBe("Coucou");
    const tpl = readFileSync("supabase/functions/_shared/transactional-email-templates/contact-reply.tsx", "utf8");
    expect(tpl).toContain("replyParts(firstName, replyBody)"); expect(tpl).toContain("<br />");
  });
  it("Utilisateurs : une mise de côté se reprend", () => {
    const f = (kind: string) => ({ ...normalizeFacts({ id: "m", first_name: null, email_confirmed: false, created_at: ago(1), gesture: { kind, at: ago(0) } })!, group: "confirm" as const });
    expect(helpLine(f("member_set_aside"))!.waiting).toBe(true);
    expect(helpLine(f("member_back_in_list"))!.waiting).toBe(false);
    expect(helpLine({ ...f("member_back_in_list"), gesture: { kind: "member_back_in_list", at: ago(-0.01) } })!.waiting).toBe(false);
  });
});

describe("MC1, page", () => {
  it("compte, ouvre, envoie, puis seulement écrit « répondu »", async () => {
    rows = [row(), row({ id: "c-2", name: "Chantal", status: "replied", member: null }), row({ id: "c-3", status: "spam", member: null })];
    await page();
    expect(await screen.findByRole("button", { name: "À répondre · 2" })).toBeTruthy();
    expect(screen.getByText("Classés « Répondu », sans réponse reçue · 1")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Répondre à Bea" }));
    expect((await screen.findByLabelText("Bonjour") as HTMLInputElement).value).toBe("Bea");
    fireEvent.change(screen.getByLabelText("Votre réponse"), { target: { value: "Merci.\n\nÀ bientôt," } });
    fireEvent.click(screen.getByRole("button", { name: "Envoyer à Bea" }));
    await waitFor(() => expect(updates.length).toBe(1));
    expect(invokes[0][1]).toMatchObject({ templateName: "contact-reply", recipientEmail: "bea@mail.fr", templateData: { firstName: "Bea", replyBody: "Merci.\n\nÀ bientôt," } });
    expect(updates[0][2].status).toBe("replied");
    await waitFor(() => expect(journal[0]).toMatchObject({ action: "contact_message_replied", metadata: { channel: "email" } }));
  });
  it("email bloqué : rien n'est classé, le texte part sur le site", async () => {
    rows = [row()]; sendResult = { success: false, reason: "email_suppressed" };
    await page();
    fireEvent.click(await screen.findByRole("button", { name: "Répondre à Bea" }));
    fireEvent.click(await screen.findByRole("button", { name: "Envoyer à Bea" }));
    const site = await screen.findByRole("button", { name: "Écrire à Bea sur Guardiens" });
    expect(updates).toEqual([]);
    fireEvent.click(site);
    await waitFor(() => expect(updates.length).toBe(1));
    const call = rpcs.find(([n]) => n === "admin_send_message_to_user")![1];
    expect(call.p_target_user_id).toBe("u-1"); expect(call.p_content).toMatch(/^Bonjour Bea,[\s\S]*Jérémie, de Guardiens$/);
  });
  it("démarchage : onglet à part, retour possible", async () => {
    rows = [row({ status: "spam", member: null })];
    await page("/admin/contact-messages?tab=demarchage");
    fireEvent.click(await screen.findByRole("button", { name: "Lire" }));
    fireEvent.click(await screen.findByRole("button", { name: "Remettre à répondre" }));
    await waitFor(() => expect(updates[0][2]).toEqual({ status: "new", resolved_at: null }));
  });
});
