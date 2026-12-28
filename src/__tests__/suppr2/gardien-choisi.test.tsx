/** Lot SUPPR2 (25/12/2026) : supprimer son annonce alors que le gardien est choisi. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const db = vi.hoisted(() => ({ tables: {} as Record<string, any[]>, profilesFail: false, acceptOk: true, writes: [] as any[], declined: [] as any[], accepted: [] as any[], events: [] as any[] }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "o1" }, activeRole: "owner" }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: (t: string, o: any) => { db.events.push([t, o]); } }));
vi.mock("@/lib/sendTransactionalEmail", () => ({ sendTransactionalEmail: async () => undefined }));
vi.mock("@/lib/declineOpenApplications", () => ({
  OPEN_APPLICATION_STATUSES: ["pending", "viewed", "discussing"],
  declineOpenApplications: async (p: any) => { db.declined.push(p); return { declined: p.applications.length, failed: 0, skipped: 0 }; },
}));
vi.mock("@/hooks/useAcceptApplication", async () => {
  const { useState } = await import("react");
  return {
    useAcceptApplication: (o: any) => {
      const [on, setOn] = useState(false);
      return {
        accepting: false,
        acceptApplication: async (t: any) => { db.accepted.push(t); if (db.acceptOk) setOn(true); return db.acceptOk; },
        accordDialog: on ? <button onClick={() => { setOn(false); o.onAccordClosed?.(); }}>Fermer l'accord</button> : null,
      };
    },
  };
});
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: async (n: string) => { db.writes.push(["rpc", n]); return { data: null, error: null }; },
    from: (table: string) => {
      let op = "select";
      const q: any = {};
      for (const m of ["select", "eq", "in", "or", "order"]) q[m] = () => q;
      for (const m of ["update", "delete"]) q[m] = () => { op = m; db.writes.push([m, table]); return q; };
      q.then = (ok: any, ko: any) => Promise.resolve(
        table === "public_profiles" && db.profilesFail ? { data: null, error: { message: "boom" } }
          : { data: op === "select" ? db.tables[table] ?? [] : [{ id: "s1" }], error: null },
      ).then(ok, ko);
      return q;
    },
  },
}));

import RemoveSitDialog from "@/components/sits/owner/RemoveSitDialog";
import AlmaGesture from "@/components/ai/alma/AlmaGesture";
import { asksChosenSitter } from "@/lib/removeSit";

const app = (n: number, status = "discussing") => ({ id: `a${n}`, sitter_id: `g${n}`, status, created_at: "2026-12-22" });
const profiles = [{ id: "g1", first_name: "Myriam", city: "Castelnau-le-Lez", avatar_url: null }, { id: "g2", first_name: "Emma", city: null, avatar_url: null }];
beforeEach(() => { Object.assign(db, { tables: { applications: [app(1), app(2)], public_profiles: profiles }, profilesFail: false, acceptOk: true, writes: [], declined: [], accepted: [], events: [] }); });
const btn = (name: string | RegExp) => screen.findByRole("button", { name });
const answers = () => db.events.filter(([t]) => t === "sit_remove_sitter_question").map(([, o]) => o.metadata.answer);

describe("SUPPR2 : la fenêtre « Supprimer l'annonce »", () => {
  const fns = { onOpenChange: vi.fn(), onRemoved: vi.fn(), onConfirmed: vi.fn() };
  beforeEach(() => Object.values(fns).forEach((f) => f.mockClear()));
  const show = (status = "published") => render(
    <RemoveSitDialog open sit={{ id: "s1", title: "Garde à Perpignan", status, start_date: "2027-02-06", end_date: "2027-02-21" }} ownerId="o1" {...fns} />,
  );

  it("cas de Barbara : « Oui » confirme la garde, personne n'est décliné ici, l'annonce n'est pas retirée", async () => {
    show();
    expect(await screen.findByText("Avez-vous choisi votre gardien ?")).toBeTruthy();
    expect(screen.getByText("2 personnes ont candidaté à votre garde du 6 au 21 février 2027.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Supprimer/ })).toBeNull();
    fireEvent.click(await btn(/^Oui/));
    fireEvent.click(await btn(/Myriam/));
    const accord = await btn("Fermer l'accord");
    expect(db.accepted).toEqual([{ applicationId: "a1", sitId: "s1", sitterId: "g1", sitterFirstName: "Myriam" }]);
    // L'accord de garde reste ouvert : la page n'est prévenue qu'à sa fermeture.
    expect(fns.onConfirmed).not.toHaveBeenCalled();
    fireEvent.click(accord);
    expect(fns.onConfirmed).toHaveBeenCalledTimes(1);
    expect(fns.onRemoved).not.toHaveBeenCalled();
    expect(db.declined).toHaveLength(0);
    expect(db.writes).toHaveLength(0);
    expect(answers()).toEqual(["shown", "yes", "confirmed"]);
  });

  it("« Non » : la suppression d'avant, confirmation comprise", async () => {
    show();
    fireEvent.click(await btn(/^Non/));
    expect(db.declined).toHaveLength(0);
    fireEvent.click(await btn("Supprimer et prévenir"));
    await waitFor(() => expect(fns.onRemoved).toHaveBeenCalled());
    expect(db.declined[0].applications).toHaveLength(2);
    expect(db.writes).toEqual([["update", "sits"]]);
  });

  it("confirmation refusée par la base : le choix reste à l'écran, rien n'est annoncé", async () => {
    db.acceptOk = false;
    show();
    fireEvent.click(await btn(/^Oui/));
    fireEvent.click(await btn(/Myriam/));
    await waitFor(() => expect((screen.getByRole("button", { name: /Myriam/ }) as HTMLButtonElement).disabled).toBe(false));
    expect(fns.onConfirmed).not.toHaveBeenCalled();
    expect(answers()).not.toContain("confirmed");
  });

  it.each([["aucune candidature", [], "published"], ["toutes déjà refusées", [app(1, "rejected")], "published"], ["brouillon", [app(1)], "draft"]])("%s : aucune question", async (_n, applications, status) => {
    db.tables.applications = applications as any[];
    show(status as string);
    expect(await btn(/^Supprimer/)).toBeTruthy();
    expect(screen.queryByText("Avez-vous choisi votre gardien ?")).toBeNull();
  });

  it("profils illisibles : aucune suppression possible à l'aveugle", async () => {
    db.profilesFail = true;
    show();
    expect(await screen.findByText(/momentanément indisponible/)).toBeTruthy();
    expect((await btn(/^Supprimer/) as HTMLButtonElement).disabled).toBe(true);
  });

  it("gardien déjà accepté : la question ne se pose plus", () => {
    expect(asksChosenSitter("published", { total: 2, hasAccepted: true, open: [app(2)] as any })).toBe(false);
  });
});

describe("SUPPR2 : la même question avec Alma", () => {
  const follow = vi.fn();
  const show = () => {
    db.tables.sits = [{ id: "s1", title: "Garde à Perpignan", status: "published", start_date: "2027-02-06", end_date: "2099-02-21", cancellation_reason: null }];
    render(<AlmaGesture kind="annonce" path="/sits/s1" onFollow={follow}><button>Lien d'origine</button></AlmaGesture>);
  };
  const press = async (name: string) => {
    await screen.findByText(/ont proposé de garder/);
    fireEvent.click(await btn(name));
  };

  it.each(["La supprimer définitivement", "La mettre en brouillon"])("%s, puis « Oui » : garde confirmée, rien n'est retiré", async (name) => {
    show();
    await press(name);
    fireEvent.click(await btn(/^Oui/));
    fireEvent.click(await btn(/Emma/));
    expect(await screen.findByText("Garde confirmée")).toBeTruthy();
    expect(await btn("Fermer l'accord")).toBeTruthy();
    expect(db.accepted[0]).toMatchObject({ applicationId: "a2", sitId: "s1" });
    expect(db.declined).toHaveLength(0);
    expect(db.writes).toHaveLength(0);
  });

  it("« Non » après « supprimer » : la confirmation d'avant reste", async () => {
    show();
    await press("La supprimer définitivement");
    fireEvent.click(await btn(/^Non/));
    expect(db.writes).toHaveLength(0);
    fireEvent.click(await btn("Oui, supprimer"));
    expect(await screen.findByText("Annonce supprimée")).toBeTruthy();
    expect(db.declined).toHaveLength(1);
  });
});
