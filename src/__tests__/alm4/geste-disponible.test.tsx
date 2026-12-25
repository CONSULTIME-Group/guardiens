/** Lot ALM4 : « Me rendre disponible » d'un toucher, sur l'accueil du téléphone et dans la conversation. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const db = vi.hoisted(() => ({ available: false, rows: [{ user_id: "u1" }] as any[] | null, error: null as any, updates: [] as any[], events: [] as any[] }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", role: "sitter" }, activeRole: "sitter" }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: (t: string, o: any) => { db.events.push([t, o]); } }));
vi.mock("@/lib/myProfile", () => ({ fetchMySitterProfile: async () => ({ data: { is_available: db.available }, error: null }), patchMyProfileCache: () => {} }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ update: (row: any) => ({ eq: () => ({ select: async () => { db.updates.push(row); return { data: db.rows, error: db.error }; } }) }) }) },
}));

import AlmaAvailabilityGesture from "@/components/ai/alma/AlmaAvailabilityGesture";
import AlmaAvailabilityInvite from "@/components/dashboard/story/AlmaAvailabilityInvite";
import { AVAILABILITY_GESTURE_COPY as COPY, AVAILABILITY_GESTURE_REASON, canInviteToAvailability, isAvailabilitySnoozed } from "@/lib/availabilityGesture";
import { AVAILABILITY_GESTURE_REASON as SERVER_REASON, computeNextAction, formatActionDirective } from "../../../supabase/functions/_shared/alma-next-action";

beforeEach(() => { Object.assign(db, { available: false, rows: [{ user_id: "u1" }], error: null, updates: [], events: [] }); localStorage.clear(); });

const act = (question: string, over: Record<string, unknown> = {}) => computeNextAction({
  facts: { role_compte: "sitter", gardes_confirmees: [], candidatures_envoyees: {}, candidatures_envoyees_detail: [], candidatures_recues: {}, candidatures_recues_non_ouvertes: 0, candidatures_en_attente: null, annonces_publiees: [], brouillons: [], missions_publiees: [] },
  inventory: { gardes: [], demandes_entraide: [], offres_entraide: [], projets: [], associations: [], questions_sans_reponse: [] },
  accountRole: "sitter", activeRole: "sitter", question, register: "reassurance", completion: 70, foreignOpen: false, today: "2026-12-25", ...over,
} as any);

describe("ALM4 : Alma reconnaît la demande", () => {
  it.each(["comment me mettre disponible ?", "Comment je me rends disponible", "je veux me mettre dispo", "Je suis disponible", "où activer ma disponibilité", "Peut on noter nos dates de disponibilité sur le site"])("%s", (q) => {
    expect(act(q).action?.reason).toBe(SERVER_REASON);
  });
  it.each(["je ne suis pas disponible", "je ne suis plus disponible en mars", "comment me mettre indisponible", "désactiver ma disponibilité", "est-ce que le gardien est disponible ?"])("aucun geste : %s", (q) => {
    expect(act(q).action?.reason).not.toBe(SERVER_REASON);
  });
  it("côté propriétaire, profil incomplet ou question sur Alma : aucun geste", () => {
    expect(act("comment me mettre disponible ?", { activeRole: "owner", accountRole: "owner" }).action?.reason).not.toBe(SERVER_REASON);
    expect(act("comment me mettre disponible ?", { completion: 20 }).action?.reason).not.toBe(SERVER_REASON);
    expect(act("je suis disponible", { register: "perso" }).action).toBeNull();
  });
  it("le motif est le même des deux côtés, et la consigne interdit de dire que c'est fait", () => {
    expect(SERVER_REASON).toBe(AVAILABILITY_GESTURE_REASON);
    expect(formatActionDirective(act("comment me mettre disponible ?"))).toMatch(/jamais que c'est déjà fait/);
  });
});

describe("ALM4 : l'invitation de l'accueil", () => {
  const ok = { isAvailable: false, profileCompletion: 60, almaHidden: false, opening: false, hasGuard: false, snoozed: false };
  it("paraît seulement quand elle est utile", () => {
    expect(canInviteToAvailability(ok)).toBe(true);
    for (const off of [{ isAvailable: true }, { profileCompletion: 30 }, { profileCompletion: null }, { almaHidden: true }, { opening: true }, { hasGuard: true }, { snoozed: true }]) {
      expect(canInviteToAvailability({ ...ok, ...off })).toBe(false);
    }
  });
  it("un toucher rend disponible, « Annuler » revient en arrière", async () => {
    const onChange = vi.fn();
    render(<AlmaAvailabilityInvite userId="u1" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: COPY.yes }));
    expect(await screen.findByText(COPY.done)).toBeTruthy();
    expect(db.events.some(([t, o]) => t === "sitter_availability_toggled" && o.metadata.on && o.metadata.source === "alma_accueil")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: COPY.undo }));
    expect(await screen.findByText(COPY.invite.replace(/\u00a0/g, " "))).toBeTruthy();
    expect(db.updates).toEqual([{ is_available: true }, { is_available: false }]);
    expect(onChange.mock.calls).toEqual([[true], [false]]);
  });
  it("aucune ligne changée : la réussite n'est pas annoncée", async () => {
    db.rows = [];
    render(<AlmaAvailabilityInvite userId="u1" />);
    fireEvent.click(screen.getByRole("button", { name: COPY.yes }));
    expect(await screen.findByText(COPY.error)).toBeTruthy();
    expect(screen.queryByText(COPY.done)).toBeNull();
    expect(db.events.some(([t]) => t === "sitter_availability_toggled")).toBe(false);
  });
  it("« Plus tard » : 30 jours de silence, rien n'est écrit", () => {
    const onLater = vi.fn();
    render(<AlmaAvailabilityInvite userId="u1" onLater={onLater} />);
    fireEvent.click(screen.getByRole("button", { name: COPY.later }));
    expect(onLater).toHaveBeenCalled();
    expect(db.updates).toHaveLength(0);
    expect(isAvailabilitySnoozed("u1")).toBe(true);
    expect(isAvailabilitySnoozed("u1", Date.now() + 31 * 86_400_000)).toBe(false);
    expect(isAvailabilitySnoozed("u2")).toBe(false);
  });
});

describe("ALM4 : le geste dans la conversation", () => {
  it("un toucher, puis l'état « disponible »", async () => {
    render(<AlmaAvailabilityGesture />);
    fireEvent.click(await screen.findByRole("button", { name: COPY.yes }));
    expect(await screen.findByText(COPY.doneTitle)).toBeTruthy();
    expect(db.updates).toEqual([{ is_available: true }]);
  });
  it("déjà disponible : l'état est dit, sans nouvelle écriture", async () => {
    db.available = true;
    render(<AlmaAvailabilityGesture />);
    expect(await screen.findByText(COPY.doneTitle)).toBeTruthy();
    expect(db.updates).toHaveLength(0);
  });
  it("« Plus tard » se reprend", async () => {
    render(<AlmaAvailabilityGesture />);
    fireEvent.click(await screen.findByRole("button", { name: COPY.later }));
    fireEvent.click(screen.getByRole("button", { name: COPY.resume }));
    await waitFor(() => expect(screen.getByRole("button", { name: COPY.yes })).toBeTruthy());
  });
});
