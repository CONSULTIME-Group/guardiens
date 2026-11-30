import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  missionKind,
  missionUrgency,
  missionGesture,
  matchesMissionCounter,
  compareMissionUrgency,
  MISSION_KIND_LABEL,
} from "@/lib/admin/missionUrgency";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";
import { topActiveCities, outingAlertLine, cityDisplay } from "@/lib/admin/outingLaunch";

const NOW = new Date("2026-11-29T12:00:00+01:00");
const OLD = "2026-10-10T10:00:00Z";
const RECENT = "2026-11-28T10:00:00Z";

describe("ENT-ADM1, ce qu'est le besoin", () => {
  it("seul « quelqu'un s'installe chez moi » est une garde", () => {
    expect(missionKind({ category: "animals", sit_mode: "at_home" })).toBe("home_sit");
    expect(missionKind({ category: "animals", sit_mode: "at_helper" })).toBe("pet_at_helper");
    expect(missionKind({ category: "animals", sit_mode: "visits" })).toBe("pet_visits");
    expect(missionKind({ category: "garden", sit_mode: null })).toBe("help");
    expect(MISSION_KIND_LABEL.pet_at_helper).toBe("Animal chez l'aidant");
    expect(MISSION_KIND_LABEL.home_sit).toBe("C'est une garde");
  });
  it("une personne qui cherche des gardes est une offre d'aide", () => {
    expect(missionKind({ category: "animals", sit_mode: "at_home", title: "Je cherche des opportunités de garde" })).toBe("helper_offer");
    expect(missionKind({ description: "Je propose mes services pour garder vos chats" })).toBe("helper_offer");
  });
});

describe("ENT-ADM1, la phrase et le rang", () => {
  it("commencé, départ proche, date passée, sans réponse", () => {
    expect(missionUrgency({ status: "open", date_needed: "2026-11-23", end_date: "2026-12-21" }, 1, NOW)).toMatchObject({ key: "started", tone: "urgent", phrase: "Commencé le 23 novembre, 1 réponse en attente." });
    expect(missionUrgency({ status: "open", date_needed: "2026-12-03" }, 0, NOW)).toMatchObject({ key: "soon", tone: "urgent", phrase: "Départ dans 4 jours, aucune réponse." });
    expect(missionUrgency({ status: "open", date_needed: "2026-12-12" }, 0, NOW)).toMatchObject({ key: "soon", tone: "late" });
    expect(missionUrgency({ status: "open", date_needed: "2026-11-23", end_date: "2026-11-28" }, 1, NOW)).toMatchObject({ key: "past" });
    expect(missionUrgency({ status: "open", created_at: "2026-11-19T12:00:00+01:00" }, 0, NOW)?.phrase).toBe("Aucune réponse en 10 jours.");
    expect(missionUrgency({ status: "completed" }, 0, NOW)).toBeNull();
  });
  it("le plus pressé d'abord", () => {
    const a = missionUrgency({ status: "open", date_needed: "2026-11-23" }, 0, NOW);
    const b = missionUrgency({ status: "open", date_needed: "2026-12-03" }, 0, NOW);
    const c = missionUrgency({ status: "open" }, 2, NOW);
    expect([c, b, a].sort(compareMissionUrgency)).toEqual([a, b, c]);
  });
});

describe("ENT-ADM1, le geste conseillé", () => {
  const base = { status: "open", responses: 0, notified: 17, blocked: false, authorLastSeenAt: RECENT };
  it("garde : proposer l'annonce ; offre : montrer les gardes", () => {
    expect(missionGesture({ ...base, kind: "home_sit" }, NOW)).toBe("propose_sit");
    expect(missionGesture({ ...base, kind: "helper_offer" }, NOW)).toBe("show_sits");
  });
  it("animal chez l'aidant reste un coup de main : relancer ou prévenir", () => {
    expect(missionGesture({ ...base, kind: "pet_at_helper" }, NOW)).toBe("rebroadcast");
    expect(missionGesture({ ...base, kind: "pet_at_helper", responses: 1, authorLastSeenAt: OLD }, NOW)).toBe("notify_responders");
    expect(missionGesture({ ...base, kind: "help", notified: 0 }, NOW)).toBe("broadcast");
    expect(missionGesture({ ...base, kind: "help", responses: 2 }, NOW)).toBe("write");
  });
  it("compteurs", () => {
    expect(matchesMissionCounter("m_author_away", { status: "open" }, 1, OLD, NOW)).toBe(true);
    expect(matchesMissionCounter("m_no_answer", { status: "open" }, 0, RECENT, NOW)).toBe(true);
    expect(matchesMissionCounter("m_no_answer", { status: "open" }, null, RECENT, NOW)).toBe(false);
    expect(matchesMissionCounter("m_to_orient", { status: "open", category: "animals", sit_mode: "at_helper" }, 0, RECENT, NOW)).toBe(false);
    expect(matchesMissionCounter("m_to_orient", { status: "open", category: "animals", sit_mode: "at_home" }, 0, RECENT, NOW)).toBe(true);
  });
});

describe("ENT-ADM1, textes prêts", () => {
  const topics = ["mission_to_sit", "helper_offer", "mission_no_answer", "mission_waiting", "mission_date_past", "responder_author_away"] as const;
  it("trois versions, sans tiret long ni tournure négative", () => {
    for (const t of topics) {
      const drafts = memberMessageDrafts(t, { name: "Valérie", city: "Bouguenais", missionTitle: "Pension pour mon chat", ownerName: "Ingrid" });
      expect(drafts, t).toHaveLength(3);
      for (const d of drafts) {
        const all = `${d.subject}\n${d.body}`;
        expect(all, t).not.toMatch(/[—–]/);
        expect(all, t).not.toMatch(/\bne\s+\S+\s+(pas|plus|jamais|rien)\b|\bn'\S+\s+(pas|plus|jamais|rien)\b|\bsans nouvelles\b/i);
        expect(d.body.startsWith("Bonjour Valérie,"), t).toBe(true);
      }
    }
  });
  it("les fondateurs n'écrivent jamais l'annonce à la place du membre", () => {
    const body = memberMessageDrafts("mission_to_sit", { name: "Anne" }).map((d) => d.body).join(" ");
    expect(body).toContain("Publier une annonce");
    expect(body).not.toMatch(/nous (publions|cherchons) (votre annonce|un gardien)/i);
  });
});

describe("ENT-ADM2, texte prêt pour chaque situation", () => {
  const page = readFileSync("src/pages/admin/AdminSmallMissions.tsx", "utf8");
  it("« Écrire à » propose un texte quand des réponses attendent ou que la date est passée", () => {
    expect(page).toContain('if (urgencyKey === "past") return "mission_date_past";');
    expect(page).toContain('responses > 0) return "mission_waiting"');
    expect(page).toContain("authorDraftTopic(f.kind, f.responses, f.urgency?.key)");
  });
});

describe("ENT-ADM1, page Entraide", () => {
  const page = readFileSync("src/pages/admin/AdminSmallMissions.tsx", "utf8");
  it("diffusion de l'entraide plafonnée à 30 km", () => {
    expect(page).toContain("const ENTRAIDE_MAX_RADIUS_KM = 30;");
    expect(page).toContain("maxRadiusKm={proximityMission.projet ? 500 : ENTRAIDE_MAX_RADIUS_KM}");
    expect(readFileSync("src/components/admin/mass-email/ProximityCampaignCard.tsx", "utf8")).toContain("max={maxRadiusKm}");
  });
  it("clore un besoin passe par une confirmation et le journal", () => {
    expect(page).toContain('close_reason: "manual_admin"');
    expect(page).toContain('logAdminAction("small_mission_close", id)');
    expect(page).toContain('data-testid="confirm-close-mission"');
  });
  it("gestes, badges, compteurs et cartes du téléphone", () => {
    for (const id of ["row-propose-sit", "row-show-sits", "row-notify-responders", "row-rebroadcast-mission", "row-write-author", "mission-kind-badge", "mission-counters", "mission-card"]) {
      expect(page, id).toContain(`data-testid="${id}"`);
    }
    expect(page).toContain("last_seen_at)");
    expect(page).toContain('"id, mission_id, responder_id, status"');
  });
});

describe("ENT-ADM1, page Sorties", () => {
  const page = readFileSync("src/pages/admin/AdminOutings.tsx", "utf8");
  it("écran de lancement et alerte dite juste", () => {
    expect(page).toContain('data-testid="outing-launch"');
    expect(page).toContain("/sorties/proposer");
    expect(page).not.toContain("ont arrêté");
    expect(outingAlertLine(117)).toBe("L'alerte sorties part à tous les membres actifs du rayon d'une sortie, sauf 117 membres qui l'ont coupée.");
    expect(outingAlertLine(1)).toContain("sauf 1 membre qui l'a coupée");
  });
  it("villes actives regroupées sans accents ni casse", () => {
    const rows = [{ city: "Lyon" }, { city: "lyon" }, { city: "LYON " }, { city: "Saint-Denis" }, { city: "saint denis" }, { city: "Paris" }, { city: null }];
    expect(topActiveCities(rows)).toEqual([{ city: "Lyon", members: 3 }, { city: "Saint-Denis", members: 2 }, { city: "Paris", members: 1 }]);
    expect(cityDisplay("aix-en-provence")).toBe("Aix-en-Provence");
  });
});

describe("ENT-ADM1b, finitions vues en ligne", () => {
  it("auteur absent dit « Auteur », seulement sur un besoin ouvert ; pas de liste vide sous l'écran de lancement", () => {
    const page = readFileSync("src/pages/admin/AdminSmallMissions.tsx", "utf8");
    expect(page.match(/who="author"/g)).toHaveLength(2);
    expect(page).toContain('(m.status === "open" || m.status === "in_progress") && <OwnerAbsenceBadge');
    expect(readFileSync("src/pages/admin/AdminOutings.tsx", "utf8")).toContain("{!launching && (");
  });
});
