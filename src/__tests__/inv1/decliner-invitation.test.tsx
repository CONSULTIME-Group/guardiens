/**
 * Lot INV1 (30/11/2026) : un gardien invité à candidater répond
 * « Indisponible à ces dates » en un geste.
 *
 * Pourquoi : le 28/11/2026, Catherine, invitée par Marcel sur sa garde de
 * La Colle-sur-Loup, ne trouvait qu'un bouton « Postuler », la messagerie ne
 * contenait aucun fil avec Marcel (une invitation n'ouvre pas de
 * conversation), Alma lui parlait d'un fil « ouvert suite à son invitation »
 * et lui proposait trois fois de postuler. Son invitation restait « envoyée ».
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";

const rpcMock = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: (...args: unknown[]) => rpcMock(...args), from: vi.fn() },
}));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import InvitationBanner from "@/components/sits/InvitationBanner";
import {
  DECLINE_LABEL,
  defaultDeclineMessage,
  invitationBannerState,
  invitationErrorMessage,
  invitationQuote,
  respondedDayLabel,
} from "@/lib/sitInvitation";
import { buildVerifiedFacts } from "../../../supabase/functions/_shared/alma-facts";
import { emptyInventory } from "../../../supabase/functions/_shared/alma-inventory";
import { computeNextAction, type NextActionInput } from "../../../supabase/functions/_shared/alma-next-action";
import { ALMA_SITE_KNOWLEDGE } from "../../../supabase/functions/_shared/alma-site-knowledge";

const read = (p: string) => readFileSync(p, "utf8");

const INV = {
  id: "inv1",
  owner_id: "owner1",
  message: "Votre profil a retenu notre attention.",
  status: "viewed" as const,
  created_at: "2026-11-28T05:55:31Z",
  viewed_at: "2026-11-28T10:00:00Z",
  responded_at: null,
};

const renderBanner = (state: "open" | "declined", onDeclined = vi.fn(), autoOpen = false) =>
  render(
    <MemoryRouter>
      <InvitationBanner
        invitation={state === "declined" ? { ...INV, status: "declined", responded_at: new Date().toISOString() } : INV}
        state={state}
        sitId="sit1"
        sitPeriod="Du 30 janvier au 20 février, 21 nuits"
        ownerFirstName="Marcel"
        autoOpen={autoOpen}
        onDeclined={onDeclined}
      />
    </MemoryRouter>,
  );

beforeEach(() => rpcMock.mockReset());

describe("INV1, règles du bandeau", () => {
  it("le bandeau vit tant que l'invitation est ouverte, puis dit la réponse", () => {
    const base = { sitStatus: "published", hasApplied: false };
    expect(invitationBannerState({ status: "sent" }, base)).toBe("open");
    expect(invitationBannerState({ status: "viewed" }, base)).toBe("open");
    expect(invitationBannerState({ status: "declined" }, base)).toBe("declined");
    expect(invitationBannerState({ status: "applied" }, base)).toBeNull();
    expect(invitationBannerState({ status: "closed" }, base)).toBeNull();
    expect(invitationBannerState({ status: "sent" }, { ...base, hasApplied: true })).toBeNull();
    expect(invitationBannerState({ status: "sent" }, { ...base, sitStatus: "confirmed" })).toBeNull();
    expect(invitationBannerState(null, base)).toBeNull();
  });

  it("le mot proposé reprend le prénom, et le serveur a le même repli", () => {
    expect(defaultDeclineMessage("Marcel")).toBe(
      "Bonjour Marcel, merci pour votre invitation. Ces dates tombent mal pour moi, au plaisir pour une prochaine garde.",
    );
    expect(defaultDeclineMessage(null)).toMatch(/^Bonjour, merci/);
    expect(read("drizzle/migrations/0192_inv1_decliner_invitation.sql")).toContain(
      "', merci pour votre invitation. Ces dates tombent mal pour moi, au plaisir pour une prochaine garde.'",
    );
  });

  it("libellés affirmatifs, sans tiret long", () => {
    expect(DECLINE_LABEL).toBe("Indisponible à ces dates");
    for (const msg of [invitationErrorMessage("invitation_closed"), invitationErrorMessage("x"), defaultDeclineMessage("Marcel")]) {
      expect(msg).not.toMatch(/\bne\b|\bn'|\bpas\b|[–—]/);
    }
    for (const f of ["src/components/sits/InvitationBanner.tsx", "src/lib/sitInvitation.ts", "drizzle/migrations/0192_inv1_decliner_invitation.sql"]) {
      expect(read(f)).not.toMatch(/[–—]/);
    }
  });

  it("le message du bandeau tient en une ligne de texte, sans la formule d'appel", () => {
    expect(
      invitationQuote("Bonjour Catherine,\n\nJe publie une garde à La Colle-sur-Loup. Votre profil a retenu notre attention.\n\nÀ très vite !"),
    ).toBe("Je publie une garde à La Colle-sur-Loup. Votre profil a retenu notre attention. À très vite !");
    expect(invitationQuote("Votre maison me plaît")).toBe("Votre maison me plaît");
    expect(invitationQuote(null)).toBe("");
  });

  it("jour de la réponse, à l'heure de Paris", () => {
    const now = new Date("2026-11-30T09:00:00Z");
    expect(respondedDayLabel("2026-11-30T06:00:00Z", now)).toBe("aujourd'hui");
    expect(respondedDayLabel("2026-11-29T10:00:00Z", now)).toBe("hier");
    expect(respondedDayLabel("2026-11-28T10:30:00Z", now)).toBe("le 28 novembre");
    expect(respondedDayLabel(null, now)).toBe("");
  });
});

describe("INV1, bandeau sur la fiche", () => {
  it("dit l'invitation et porte le seul geste « Indisponible à ces dates », en contour", () => {
    renderBanner("open");
    expect(screen.getByRole("heading", { name: "Marcel vous invite à candidater" })).toBeTruthy();
    expect(screen.getByTestId("invitation-message").textContent).toContain("Votre profil a retenu notre attention.");
    const btn = screen.getByRole("button", { name: DECLINE_LABEL });
    expect(btn.className).toContain("h-11");
    // Le bandeau ne double pas « Postuler » : la barre de candidature le porte.
    expect(screen.queryByRole("button", { name: /Postuler/ })).toBeNull();
  });

  it("la fenêtre propose le mot, l'envoie, puis rend la main", async () => {
    rpcMock.mockResolvedValue({ data: { result: "declined", conversation_id: "conv1", sit_id: "sit1" }, error: null });
    const onDeclined = vi.fn();
    renderBanner("open", onDeclined);
    fireEvent.click(screen.getByRole("button", { name: DECLINE_LABEL }));
    const box = (await screen.findByLabelText("Votre mot pour Marcel")) as HTMLTextAreaElement;
    expect(box.value).toBe(defaultDeclineMessage("Marcel"));
    expect(screen.getByText(/Marcel reçoit votre mot dans la messagerie, avec la garde du 30 janvier au 20 février/)).toBeTruthy();
    fireEvent.change(box, { target: { value: "Bonjour Marcel, je suis en voyage à ces dates." } });
    fireEvent.click(screen.getByRole("button", { name: "Envoyer ma réponse" }));
    await waitFor(() => expect(onDeclined).toHaveBeenCalled());
    expect(rpcMock).toHaveBeenCalledWith("respond_sit_invitation", {
      p_invitation_id: "inv1",
      p_message: "Bonjour Marcel, je suis en voyage à ces dates.",
    });
    expect(onDeclined.mock.calls[0][0].status).toBe("declined");
    expect(onDeclined.mock.calls[0][1]).toBe("conv1");
  });

  it("un refus du serveur s'affiche dans la fenêtre", async () => {
    rpcMock.mockResolvedValue({ data: null, error: { message: "invitation_closed" } });
    renderBanner("open");
    fireEvent.click(screen.getByRole("button", { name: DECLINE_LABEL }));
    fireEvent.click(await screen.findByRole("button", { name: "Envoyer ma réponse" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Cette invitation est close");
  });

  it("le lien du mail ouvre la fenêtre tout de suite", async () => {
    renderBanner("open", vi.fn(), true);
    expect(await screen.findByLabelText("Votre mot pour Marcel")).toBeTruthy();
  });

  it("réponse partie : le bandeau le dit et mène à la conversation", () => {
    renderBanner("declined");
    expect(screen.getByRole("heading", { name: "Votre réponse est partie chez Marcel" })).toBeTruthy();
    expect(screen.getByText(/Vous lui avez répondu aujourd'hui\. Vos dates changent \? La garde reste ouverte/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Voir la conversation avec Marcel" })).toBeTruthy();
  });
});

describe("INV1, branchements", () => {
  it("la fiche du gardien charge l'invitation, la marque vue et place le bandeau avant la barre de candidature", () => {
    const src = read("src/components/sits/views/SitterSitView.tsx");
    expect(src).toContain("fetchMySitInvitation(sit.id, currentUserId)");
    expect(src).toContain('if (inv.status === "sent")');
    expect(src).toContain("autoOpen={searchParams.get(DECLINE_PARAM) === DECLINE_PARAM_VALUE}");
    expect(src.indexOf("<InvitationBanner")).toBeLessThan(src.indexOf('aria-label="Action de candidature"\n            data-dashboard-star="sitter"'));
  });

  it("côté propriétaire, la ligne dit la réponse et mène au mot", () => {
    const src = read("src/components/sits/owner/InviteSittersBlock.tsx");
    expect(src).toContain('status === "declined"');
    expect(src).toContain("Indisponible à ces dates");
    expect(src).toContain("Lire son mot");
  });

  it("le mail porte le second bouton vers la fenêtre de réponse", () => {
    const src = read("supabase/functions/_shared/transactional-email-templates/sit-invitation.tsx");
    expect(src).toContain("href={`${SITE_URL}/sits/${sitId}?invitation=decliner`}");
    expect(src).toContain("Indisponible à ces dates");
    expect(src).not.toContain("ignorer ce message");
  });

  it("la fonction est réservée au gardien invité, à une invitation publique ouverte, fermée aux visiteurs", () => {
    const sql = read("drizzle/migrations/0192_inv1_decliner_invitation.sql");
    expect(sql).toContain("-- inv1_decliner_invitation");
    expect(sql).toContain("v_inv.kind <> 'invite' OR v_inv.sitter_id <> v_uid");
    expect(sql).toContain("v_inv.status NOT IN ('sent', 'viewed')");
    expect(sql).toContain("'sit_application'::public.conversation_context");
    expect(sql).toContain("REVOKE ALL ON FUNCTION public.respond_sit_invitation(uuid, text) FROM PUBLIC, anon;");
    const contracts = JSON.parse(read("scripts/db/production-contracts.json")).contracts as Array<{ migration: string }>;
    expect(contracts.some((c) => c.migration === "0192_inv1_decliner_invitation.sql")).toBe(true);
  });
});

describe("INV1, Alma", () => {
  const TODAY = "2026-11-28";
  const viewedSit: NextActionInput["viewedSit"] = { id: "sit1", action: { label: "Postuler", path: "/sits/sit1?postuler=1", reason: "annonce_consultee" } };
  const ask = (question: string, over: Partial<NextActionInput> = {}): NextActionInput => ({
    facts: buildVerifiedFacts({ role: "sitter", ownSits: [], received: [], sent: [], missions: [], today: TODAY }),
    inventory: { ...emptyInventory({ postal_code: "06600" }) },
    accountRole: "sitter",
    activeRole: "sitter",
    question,
    register: "dossier" as NextActionInput["register"],
    helpIntent: false,
    largeAnimals: false,
    completion: 80,
    today: TODAY,
    foreignOpen: true,
    pagePath: "/sits/sit1",
    viewedSit,
    ...over,
  });

  it.each([
    "je ne veux pas postuler justement car je ne suis pas disponible",
    "comment lui répondre que je ne suis pas disponible",
    "je veux décliner l'invitation",
  ])("invitée et « %s » : le bouton de réponse, jamais « Postuler »", (q) => {
    const r = computeNextAction(ask(q, { viewedSitInvitationOpen: true }));
    expect(r.action).toEqual({ label: "Indisponible à ces dates", path: "/sits/sit1?invitation=decliner", reason: "invitation_decliner" });
    expect(r.chips).toEqual([]);
  });

  it("sans invitation, une indisponibilité ne pousse ni à postuler ni vers un bouton absent", () => {
    const r = computeNextAction(ask("je ne suis pas disponible à ces dates", { viewedSitInvitationOpen: false }));
    expect(r.action).toBeNull();
    expect(r.chips).toEqual([]);
  });

  it("une question ordinaire sur la fiche garde « Postuler »", () => {
    const r = computeNextAction(ask("combien d'animaux pour cette garde ?", { viewedSitInvitationOpen: true }));
    expect(r.action?.path).toBe("/sits/sit1?postuler=1");
  });

  it("Alma sait que la conversation s'ouvre au premier message du gardien, et où est le bouton", () => {
    const e = ALMA_SITE_KNOWLEDGE.find((k) => k.key === "annonce_fiche")!;
    expect(e.purpose).toContain("« Indisponible à ces dates »");
    expect(e.purpose).toContain("la conversation avec le propriétaire s'ouvre au premier message du gardien");
    expect(e.triggers).toContain("pas disponible");
    const prompt = read("supabase/functions/_shared/alma-system-prompt.ts");
    expect(prompt).toContain("tu ne parles jamais d'un fil de discussion déjà ouvert avec ce propriétaire");
    expect(prompt).toContain("tu ne lui proposes plus de postuler à cette garde");
    expect(read("supabase/functions/_shared/alma-version.ts")).toContain('"2026-11-30.entmsg1"');
    expect(read("supabase/functions/alma-chat/index.ts")).toContain("viewedSitInvitationOpen: Boolean(viewedOpen?.invitationOpen)");
  });
});
