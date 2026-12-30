import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const auth = vi.hoisted(() => ({ role: "both", start: "owner", switched: vi.fn(), set: (_: string) => {} }));
const track = vi.hoisted(() => vi.fn());
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => {
    const [activeRole, set] = useState(auth.start);
    auth.set = set;
    return {
      user: { id: "u1", role: auth.role },
      activeRole,
      switchRole: (r: string, s: string) => { auth.switched(r, s); set(r); },
    };
  },
}));
vi.mock("@/lib/analytics", () => ({ trackEvent: track }));
vi.mock("@/components/seo/Head", () => ({ default: () => null }));
vi.mock("@/pages/SitterProfile", () => ({ default: () => <p>espace gardien</p> }));
vi.mock("@/pages/OwnerProfile", () => ({ default: () => <p>espace propriétaire</p> }));

import Profile from "@/pages/Profile";
import FormerReferences from "@/components/profile/FormerReferences";
import StepMobility from "@/components/profile/StepMobility";
import { OwnerProfileSummary } from "@/components/look/OwnerProfileSummary";
import { asksForSitterSpace } from "@/lib/profileSpace";
import { trackProfileSaved } from "@/lib/profileSaved";
import { computeOwnerCompletion, computeSitterCompletion } from "@/lib/profileCompletion";

const open = (url: string) => render(<MemoryRouter initialEntries={[url]}><Profile /></MemoryRouter>);

beforeEach(() => { auth.role = "both"; auth.start = "owner"; auth.switched.mockClear(); track.mockClear(); });

describe("PRF1 · liens vers une rubrique du gardien", () => {
  it("un double rôle côté propriétaire arrive dans l'espace gardien", async () => {
    open("/profile?section=experience");
    expect(await screen.findByText("espace gardien")).toBeTruthy();
    await waitFor(() => expect(auth.switched).toHaveBeenCalledTimes(1));
    expect(auth.switched).toHaveBeenCalledWith("sitter", "lien");
  });
  it("s'il repasse côté propriétaire sur la même adresse, il y reste", async () => {
    open("/profile?section=experience");
    await waitFor(() => expect(auth.switched).toHaveBeenCalledTimes(1));
    act(() => auth.set("owner"));
    expect(await screen.findByText("espace propriétaire")).toBeTruthy();
    expect(auth.switched).toHaveBeenCalledTimes(1);
  });
  it("une rubrique commune ou un propriétaire seul ne change pas d'espace", async () => {
    open("/profile?section=competences");
    expect(await screen.findByText("espace propriétaire")).toBeTruthy();
    auth.role = "owner";
    open("/profile?section=experience");
    expect((await screen.findAllByText("espace propriétaire")).length).toBe(2);
    expect(auth.switched).not.toHaveBeenCalled();
  });
  it("reconnaît les champs du gardien", () => {
    expect(asksForSitterSpace(new URLSearchParams("focus=trips"))).toBe(true);
    expect(asksForSitterSpace(new URLSearchParams("focus=bio"))).toBe(false);
  });
});

describe("PRF1 · vérifier son identité", () => {
  it("le barème mène là où la pièce s'envoie, pour les deux rôles", () => {
    for (const r of [computeSitterCompletion({} as never), computeOwnerCompletion({} as never)]) {
      expect(r.items.find((i) => i.key === "identity")?.href).toContain("/settings?section=security");
    }
  });
  it("au téléphone, la ligne n'apparaît que sans identité vérifiée", () => {
    const view = (ok: boolean, score = 90) => (
      <MemoryRouter>
        <OwnerProfileSummary firstName="Ana" city="Lyon" score={score} sections={[]} petNames={[]} galleryCount={0} identityVerified={ok} publicUrl="/x" onSavePhoto={async () => null} onOpen={() => {}} />
      </MemoryRouter>
    );
    const { rerender } = render(view(false));
    expect(screen.getByTestId("profile-summary-verify").getAttribute("href")).toContain("/settings?section=security");
    expect(screen.queryByText(/profil complet/)).toBeNull();
    rerender(view(true, 100));
    expect(screen.queryByTestId("profile-summary-verify")).toBeNull();
    expect(screen.getByText("Lyon · profil complet")).toBeTruthy();
  });
});

describe("PRF1 · gardes passées", () => {
  it("s'ajoute à la présentation, puis disparaît", () => {
    const onAdd = vi.fn();
    const { rerender } = render(<FormerReferences references="Trois gardes à Annecy." bio="Bonjour." onAdd={onAdd} />);
    fireEvent.click(screen.getByRole("button", { name: "Ajouter à ma présentation" }));
    expect(onAdd).toHaveBeenCalledWith("Bonjour.\n\nTrois gardes à Annecy.");
    rerender(<FormerReferences references="Trois gardes à Annecy." bio={onAdd.mock.calls[0][0]} onAdd={onAdd} />);
    expect(screen.queryByTestId("former-references")).toBeNull();
  });
  it("ne dépasse jamais la taille de la présentation", () => {
    render(<FormerReferences references={"a".repeat(200)} bio={"b".repeat(1900)} onAdd={vi.fn()} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("PRF1 · mobilité et mesure", () => {
  it("les valeurs écrites par la base ne passent pas pour un choix", () => {
    const data = { min_stay_duration: "flexible", preferred_frequency: "flexible", min_notice: "asap", geographic_radius: null, preferred_environments: [], travel_zones: [] };
    render(<StepMobility data={data as never} onChange={vi.fn()} />);
    const group = screen.getByRole("radiogroup", { name: "Durée minimum souhaitée" });
    expect(group.querySelectorAll('[aria-checked="true"]').length).toBe(0);
    expect(group.textContent).not.toMatch(/flexible/i);
  });
  it("compte les champs, jamais leur contenu", () => {
    trackProfileSaved("owner", "identity", { bio: "secret", city: "Lyon" });
    expect(track).toHaveBeenCalledWith("profile_section_saved", { source: "profile", metadata: { role: "owner", section: "identity", fields: ["bio", "city"] } });
  });
});
