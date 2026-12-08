/**
 * Verrou du lot DRAFT3 (08/12/2026) : la carte « Annonce en brouillon » dit
 * avant tout clic ce que les relances automatiques ont déjà fait, et propose
 * le geste qui peut encore aboutir. Cas tirés de la base du 08/12/2026.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { draftResumeLink, frenchDay, staleDraftState } from "@/lib/admin/staleDraftState";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";

const NOW = Date.parse("2026-12-08T20:00:00Z");
const sent = (iso: string, key = "sit-draft-reminder-x") => ({ status: "sent", created_at: iso, metadata: { idempotency_key: key } });

describe("DRAFT3, état d'un brouillon signalé", () => {
  it("Aurélia (Lyon) : une relance partie le 23/09, dernière visite le 01/10, message personnel", () => {
    const s = staleDraftState({
      logs: [
        { status: "deferred", created_at: "2026-09-23T08:00:13Z", metadata: { idempotency_key: "sit-draft-reminder-a" } },
        sent("2026-09-23T18:06:04Z", "sit-draft-reminder-a"),
      ],
      lastSeen: "2026-10-01T20:14:18Z",
      startDate: "2026-12-14",
      ownerName: "Aurélia",
      now: NOW,
    });
    expect(s.gesture).toBe("write");
    expect(s.lines).toEqual([
      "Relance automatique partie le 23 septembre.",
      "Dernière visite de Aurélia : 1er octobre.",
      "Relance automatique fermée : propriétaire sans visite depuis 30 jours. Un message personnel prend le relais.",
    ]);
  });

  it("deux relances parties : plafond atteint, message personnel", () => {
    const s = staleDraftState({
      logs: [sent("2026-10-05T08:00:00Z", "k1"), sent("2026-10-21T08:00:00Z", "k2")],
      lastSeen: "2026-10-21T09:00:00Z", startDate: "2026-12-19", ownerName: "Ellen", now: NOW,
    });
    expect(s.gesture).toBe("write");
    expect(s.lines[0]).toBe("2 relances automatiques parties : 5 octobre et 21 octobre.");
    expect(s.lines.at(-1)).toContain("deux relances déjà envoyées");
  });

  it("aucune relance et propriétaire présent : « Relancer » reste le geste", () => {
    const s = staleDraftState({ logs: [], lastSeen: "2026-12-06T10:00:00Z", startDate: "2027-05-06", ownerName: "Nathalie", now: NOW });
    expect(s.gesture).toBe("relaunch");
    expect(s.lines).toEqual(["Dernière visite de Nathalie : 6 décembre.", "Une relance automatique peut partir."]);
  });

  it("date de début passée (Lou, 01/12) : le brouillon se classe", () => {
    const s = staleDraftState({ logs: [sent("2026-11-27T08:00:00Z")], lastSeen: "2026-11-24T10:00:00Z", startDate: "2026-12-01", now: NOW });
    expect(s.gesture).toBe("close");
    expect(s.lines).toEqual(["Date de début passée (1er décembre) : ce brouillon peut être classé."]);
  });

  it("relance en file d'envoi : rien à faire", () => {
    const s = staleDraftState({ logs: [{ status: "pending", created_at: "2026-12-08T19:00:00Z", metadata: { idempotency_key: "k" } }], lastSeen: null, startDate: null, now: NOW });
    expect(s.gesture).toBe("close");
    expect(s.lines.at(-1)).toBe("Une relance est en file d'envoi.");
  });

  it("dates : l'année seulement quand elle change", () => {
    expect(frenchDay("2027-08-12", NOW)).toBe("12 août 2027");
    expect(frenchDay("2026-12-01", NOW)).toBe("1er décembre");
  });
});

describe("DRAFT3, message personnel", () => {
  const drafts = memberMessageDrafts("draft_waiting", { name: "Aurélia", city: "Lyon", startsWhen: "dans 6 jours" });

  it("trois versions, prénom, ville et départ", () => {
    expect(drafts).toHaveLength(3);
    expect(drafts[0].subject).toBe("Votre annonce à Lyon vous attend");
    expect(drafts[0].body).toContain("Bonjour Aurélia,");
    expect(drafts[0].body).toContain("Votre départ approche (dans 6 jours)");
  });

  it("règles de contenu : sans tiret long, sans voisin, sans promesse de chercher un gardien", () => {
    const all = JSON.stringify(drafts);
    expect(all).not.toMatch(/[—–]/);
    expect(all).not.toMatch(/voisin/i);
    expect(all).not.toMatch(/nous (vous )?trouv|je (vous )?trouve|chercher un gardien pour vous/i);
    expect(drafts[1].body).toContain("la rencontre avant la garde reste facultative");
  });

  it("le lien rouvre le brouillon", () => {
    expect(draftResumeLink("901e1aad-76d5-44ce-b9cf-5ae7fcd251d4")).toBe("https://guardiens.fr/sits/create?resume=901e1aad-76d5-44ce-b9cf-5ae7fcd251d4");
  });
});

describe("DRAFT3, carte", () => {
  const card = readFileSync("src/components/admin/signals/StaleDraftCard.tsx", "utf8");

  it("lit les relances et la dernière visite avant le clic, avec la règle du serveur", () => {
    expect(card).toContain('.eq("template_name", "sit-draft-reminder").or(draftReminderHistoryFilter(sitId))');
    expect(card).toContain('select("last_seen_at")');
    expect(card).toContain("staleDraftState(");
  });

  it("« Relancer » seulement quand une relance peut partir, sinon « Écrire à {prénom} »", () => {
    expect(card).toContain('const showRelaunch = !state || state.gesture === "relaunch";');
    expect(card).toContain('state?.gesture === "write" && m.owner_id');
    expect(card).toContain('memberMessageDrafts("draft_waiting"');
    expect(card).toContain("signalIds: [signal.id]");
    expect(card).toContain("link: { linkLabel: RESUME_LINK_LABEL, linkUrl: draftResumeLink(sitId) }");
  });

  it("le motif d'un refus reste écrit sur la carte", () => {
    expect(card).toContain('data-testid="stale-draft-refusal"');
    expect(card).toContain("setRefusal(message);");
  });
});
