import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { missionKind, MISSION_KIND_LABEL } from "@/lib/admin/missionKind";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";
import { topActiveCities, outingAlertLine, cityDisplay } from "@/lib/admin/outingLaunch";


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

describe("ENT-ADM1, textes prêts", () => {
  const topics = ["mission_to_sit", "helper_offer", "mission_no_answer", "mission_waiting", "responder_author_away", "mission_kept_silent", "mission_kept_waiting"] as const;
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
