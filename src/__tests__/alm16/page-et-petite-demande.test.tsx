/** Lot ALM16 : Alma repliée par défaut, sa petite demande, ses conversations gardées et effaçables. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const voice = vi.hoisted(() => ({ supported: true, status: "idle", toggle: vi.fn(), error: null as string | null, onText: null as null | ((t: string) => void) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: vi.fn(), functions: { invoke: vi.fn() }, from: vi.fn(), auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => undefined } } }) } },
}));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/hooks/useAlmaVoiceInput", () => ({ useAlmaVoiceInput: (cb: (t: string) => void) => { voice.onText = cb; return voice; } }));

import { supabase } from "@/integrations/supabase/client";
import AlmaQuickAsk from "@/components/ai/alma/AlmaQuickAsk";
import AlmaThreadList from "@/components/ai/alma/AlmaThreadList";
import { eraseMyExchanges, groupThreads, threadDay, threadTitle, type AlmaExchange } from "@/lib/alma/history";
import { getAlmaConversationState, resetAlmaConversation, resumeAlmaConversation } from "@/lib/alma/conversation-store";
import { isGateAlwaysOpenPath } from "@/lib/onboardingGateRules";
import { LEGAL_VERSIONS } from "@/config/legalVersions";

const ex = (id: string, created_at: string, question: string): AlmaExchange => ({ id, created_at, question, answer: `Réponse ${id}` });
const ROWS = [ex("c", "2026-12-30T10:20:00Z", "Et la photo ?"), ex("b", "2026-12-30T10:00:00Z", "Je pars en février"), ex("a", "2026-12-19T19:00:00Z", "Une partie de cartes")];
const now = new Date("2026-12-30T15:00:00Z");

beforeEach(() => { voice.status = "idle"; vi.mocked(supabase.rpc).mockReset(); resetAlmaConversation(); });
afterEach(cleanup);

describe("la petite demande", () => {
  const show = (props = {}) => {
    const onSend = vi.fn(); const onClose = vi.fn();
    render(<MemoryRouter><button type="button">ailleurs</button><AlmaQuickAsk greeting="Je vous écoute, Claire." placeholder="Écrivez-moi" onSend={onSend} onClose={onClose} {...props} /></MemoryRouter>);
    return { onSend, onClose };
  };
  it("écrire, puis envoyer", () => {
    const { onSend } = show();
    fireEvent.change(screen.getByLabelText("Votre message pour Alma"), { target: { value: " Une garde en Savoie " } });
    fireEvent.click(screen.getByRole("button", { name: "Envoyer à Alma" }));
    expect(onSend).toHaveBeenCalledWith("Une garde en Savoie", "keyboard");
  });
  it("parler : le texte se relit avant de partir", async () => {
    const { onSend } = show();
    fireEvent.click(screen.getByRole("button", { name: "Parler" }));
    expect(voice.toggle).toHaveBeenCalled();
    voice.onText!("je pars en février");
    expect(await screen.findByText("Relisez, puis envoyez.")).toBeInTheDocument();
    expect(onSend).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Envoyer à Alma" }));
    expect(onSend).toHaveBeenCalledWith("je pars en février", "voice");
  });
  it("se replie par la croix, Échap ou un toucher ailleurs", () => {
    const { onClose } = show();
    fireEvent.click(screen.getByRole("button", { name: "Replier Alma" }));
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.pointerDown(screen.getByText("ailleurs"));
    expect(onClose).toHaveBeenCalledTimes(3);
    fireEvent.pointerDown(screen.getByLabelText("Votre message pour Alma"));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});

describe("les conversations", () => {
  it("deux heures de silence séparent deux conversations, la plus récente en tête", () => {
    const t = groupThreads(ROWS);
    expect(t.map((x) => [x.title, x.exchanges.map((e) => e.id)])).toEqual([["Je pars en février", ["b", "c"]], ["Une partie de cartes", ["a"]]]);
  });
  it("titre court et jour lisible", () => {
    expect(threadTitle("mot ".repeat(40)).length).toBeLessThanOrEqual(65);
    expect(threadDay("2026-12-30T08:00:00Z", now)).toBe("Aujourd'hui");
    expect(threadDay("2026-12-29T23:30:00Z", now)).toBe("Aujourd'hui");
    expect(threadDay("2026-12-29T08:00:00Z", now)).toBe("Hier");
    expect(threadDay("2026-12-27T08:00:00Z", now)).toBe("Dimanche");
    expect(threadDay("2026-12-01T08:00:00Z", now)).toBe("Le 1er décembre");
    expect(threadDay("2025-12-19T08:00:00Z", now)).toBe("Le 19 décembre 2025");
  });
  it("reprendre remet le fil, et la suite s'y ajoute", () => {
    resumeAlmaConversation(groupThreads(ROWS)[0].exchanges);
    expect(getAlmaConversationState().messages.map((m) => m.content)).toEqual(["Je pars en février", "Réponse b", "Et la photo ?", "Réponse c"]);
  });
  it("effacer demande confirmation, et dit quand la base refuse", async () => {
    const onErase = vi.fn().mockResolvedValue(undefined);
    render(<AlmaThreadList threads={groupThreads(ROWS)} loading={false} failed={false} onRetry={vi.fn()} onOpen={vi.fn()} onErase={onErase} />);
    fireEvent.click(screen.getByRole("button", { name: /Effacer la conversation « Une partie de cartes »/ }));
    expect(onErase).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Effacer" }));
    await waitFor(() => expect(onErase).toHaveBeenCalledWith(expect.objectContaining({ id: "a" })));
    (supabase.rpc as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({ data: null, error: new Error("refus") } as never);
    await expect(eraseMyExchanges(["a"])).rejects.toThrow("refus");
    (supabase.rpc as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({ data: 2, error: null } as never);
    await eraseMyExchanges();
    expect(supabase.rpc).toHaveBeenLastCalledWith("erase_my_alma_exchanges", {});
  });
  it("une panne s'affiche comme une panne", () => {
    render(<AlmaThreadList threads={[]} loading={false} failed onRetry={vi.fn()} onOpen={vi.fn()} onErase={vi.fn()} />);
    expect(screen.queryByText("Nos conversations se rangeront ici.")).toBeNull();
  });
});

describe("autour", () => {
  it("la page d'Alma reste ouverte à un profil incomplet", () => { expect(isGateAlwaysOpenPath("/alma")).toBe(true); });
  it("politique 16 : même date dans le site et en base", () => {
    const v = LEGAL_VERSIONS.find((x) => x.document === "privacy" && x.version === "16")!;
    expect(readFileSync("scripts/db/a-appliquer/alm16.sql", "utf8")).toContain(`('privacy', '16', DATE '${v.publishedOn}', DATE '${v.effectiveOn}', ${v.requiresReaccept})`);
  });
});
