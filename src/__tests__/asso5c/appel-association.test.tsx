/** Lot ASSO-5c : l'appel d'une association, son arrêt propre et l'envoi à la main. */
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const rpc = vi.fn();
const invoke = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a), functions: { invoke: (...a: unknown[]) => invoke(...a) } } }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));

import AssociationsAlertes from "@/pages/AssociationsAlertes";
import { AssociationCallDialog } from "@/pages/admin/_components/associations/AssociationCallDialog";
import { EMAIL_CATEGORY_MAP } from "../../../supabase/functions/_shared/email-categories";

const read = (p: string) => readFileSync(p, "utf8");
const TOKEN = "a".repeat(64);
const page = (qs: string) => render(<MemoryRouter initialEntries={[`/associations/alertes${qs}`]}><AssociationsAlertes /></MemoryRouter>);
beforeEach(() => { rpc.mockReset(); invoke.mockReset(); });
afterEach(cleanup);

describe("l'arrêt depuis l'email", () => {
  it("attend un geste, puis arrête", async () => {
    rpc.mockResolvedValue({ data: { ok: true }, error: null });
    page(`?token=${TOKEN}`);
    expect(rpc).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Arrêter ces messages" }));
    expect(await screen.findByRole("heading", { name: "C'est arrêté" })).toBeInTheDocument();
    expect(rpc).toHaveBeenCalledWith("association_calls_stop_by_token", { p_token: TOKEN });
  });
  it("une panne ne dit jamais que c'est arrêté", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "coupure" } });
    page(`?token=${TOKEN}`);
    fireEvent.click(screen.getByRole("button", { name: "Arrêter ces messages" }));
    expect(await screen.findByRole("heading", { name: "L'arrêt n'a pas pu se faire" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Arrêter ces messages" })).toBeEnabled();
  });
  it("un lien incomplet mène au profil", () => {
    page("");
    expect(screen.getByRole("heading", { name: "Ce lien a expiré" })).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("l'email porte ce lien, et le bouton de la messagerie ne coupe que ces messages", () => {
    expect(EMAIL_CATEGORY_MAP["association-call"]).toBe("alert");
    expect(read("supabase/functions/_shared/transactional-email-templates/association-call.tsx")).toContain("/associations/alertes?token=");
    expect(read("supabase/functions/send-transactional-email/index.ts")).toContain("templateName === ASSOCIATION_CALL_TEMPLATE ? '&scope=association'");
    const stop = read("supabase/functions/handle-email-unsubscribe/index.ts");
    expect(stop.indexOf("scope === 'association'")).toBeLessThan(stop.indexOf(".select('*')"));
  });
});

describe("l'envoi depuis l'administration", () => {
  const open = () => render(<AssociationCallDialog association={{ id: "a1", name: "L'Hirondelle", needs_details: [{ need: "benevoles", detail: "", summary: "Conduire un animal trouvé." }] }} onClose={() => {}} />);
  it("s'ouvre après un test de ce texte, avec le nombre de personnes", async () => {
    invoke.mockImplementation((_n: string, { body }: { body: { mode: string } }) => Promise.resolve({ data: body.mode === "count" ? { count: 2 } : body.mode === "test" ? { sent: 1, to: "moi@exemple.fr" } : { sent: 2, failed: 0, left: 0 }, error: null }));
    open();
    const send = await screen.findByRole("button", { name: "Envoyer à 2 personnes" });
    expect(send).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "M'envoyer un test" }));
    await waitFor(() => expect(send).toBeEnabled());
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Autre texte" } });
    expect(send).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "M'envoyer un test" }));
    await waitFor(() => expect(send).toBeEnabled());
    fireEvent.click(send);
    await waitFor(() => expect(invoke).toHaveBeenLastCalledWith("send-association-call", { body: expect.objectContaining({ mode: "send", message: "Autre texte", expected_count: 2 }) }));
  });
  it("personne à prévenir, ou lecture en échec : l'envoi reste fermé", async () => {
    invoke.mockResolvedValue({ data: { count: 0 }, error: null });
    open();
    expect(await screen.findByText(/Personne à prévenir pour l'instant/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Envoyer" })).toBeDisabled();
    cleanup();
    invoke.mockResolvedValue({ data: null, error: { message: "x" } });
    open();
    expect(await screen.findByText("Le nombre de personnes n'a pas pu être lu.")).toBeInTheDocument();
  });
  it("la fonction exige un administrateur et le nombre annoncé, aucune tâche planifiée", () => {
    const fn = read("supabase/functions/send-association-call/index.ts");
    expect(fn).toContain("await requireAdminOrServiceRole(req, corsHeaders)");
    expect(fn).toContain("Number(body.expected_count) !== recipients.length");
    const sql = read("scripts/db/a-appliquer/asso5c.sql");
    expect(sql).not.toMatch(/cron\./);
    expect(read("drizzle/migrations/0294_asso5c_envoi.sql")).toBe(sql);
  });
});
