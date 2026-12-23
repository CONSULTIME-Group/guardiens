import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import { compareMissionLines, de, isEndedOffer, missionActionLabel, missionDates, missionLine, missionPeriod, readMissionFollow, shareText, type MissionFollow } from "@/lib/admin/missionBoard";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";
import { EntraideBoard } from "@/pages/admin/_components/entraide/EntraideBoard";

const now = new Date("2026-12-22T09:00:00Z");
const none = readMissionFollow({});
const f = (x: Partial<MissionFollow>): MissionFollow => ({ ...none, ...x });
const m = (x: any = {}) => ({ status: "open", mission_type: "besoin", category: "animals", sit_mode: "at_helper", title: "Pension chat", created_at: "2026-11-12T09:00:00Z", poster: { first_name: "Ingrid", last_seen_at: "2026-12-19T09:00:00Z" }, ...x });
const AWAY = { first_name: "Audrey", last_seen_at: "2026-11-13T09:00:00Z" };
const line = (a: any, b: MissionFollow, author = "Ingrid") => missionLine(a, b, author, now);

describe("ENT8, une personne retenue reste suivie", () => {
  const kept = { keptId: "g", keptName: "Ganaëlle", keptAt: "2026-12-02T13:00:00Z", responses: 1 };
  it("silence à deux jours du départ : le geste revient, bouton plein", () => {
    const r = line(m({ status: "in_progress", date_needed: "2026-12-24", end_date: "2026-12-26" }), f({ ...kept, lastWord: "author", lastWordAt: "2026-12-17T16:00:00Z", silentSince: "2026-12-02T13:22:00Z" }));
    expect(r).toMatchObject({ group: "todo", action: "write_kept", strong: true, chip: "Départ dans 2 jours", lastGesture: "Premier geste à faire" });
    expect(r.detail).toBe("Aide retenue : Ganaëlle. Sa réponse au message d'Ingrid du 17/12 se fait attendre");
    expect(missionActionLabel(r, "Ingrid", none)).toBe("Écrire à Ingrid");
  });
  it("l'auteur se fait attendre : dit depuis quand", () => {
    const r = line(m({ status: "in_progress", end_date: "2026-12-31" }), f({ ...kept, keptName: "Aïcha", lastWord: "helper", lastWordAt: "2026-11-30T14:00:00Z", silentSince: "2026-11-30T14:00:00Z" }), "Myriam");
    expect(r).toMatchObject({ group: "todo", chip: "Plus que 9 jours", strong: false, detail: "Aide retenue : Aïcha, qui attend une réponse de Myriam depuis 21 jours" });
  });
  it("échange récent ou coup de main commencé : suit son cours", () => {
    expect(line(m({ status: "in_progress", date_needed: "2026-12-24" }), f({ ...kept, lastWord: "helper", lastWordAt: "2026-12-21T14:00:00Z", silentSince: "2026-12-21T14:00:00Z" })).group).toBe("moving");
    expect(line(m({ status: "in_progress", date_needed: "2026-12-20", end_date: "2026-12-28" }), f({ ...kept, lastWord: "author", lastWordAt: "2026-12-01T14:00:00Z" })).group).toBe("moving");
    expect(line(m({ status: "in_progress", date_needed: "2027-02-20" }), f(kept)).detail).toContain("Aucun message échangé");
  });
  it("geste fait : en attente, jusqu'à un nouveau message entre eux", () => {
    const g = { ...kept, gestureKind: "author_written" as const, gestureAt: "2026-12-22T08:00:00Z", gestureCount: 1, returnAt: "2026-12-23T07:00:00Z", lastWord: "author" as const, lastWordAt: "2026-12-17T16:00:00Z" };
    const need = m({ status: "in_progress", date_needed: "2026-12-24" });
    expect(line(need, f(g))).toMatchObject({ group: "waiting", action: null, returnLabel: "retour le 23/12" });
    expect(line(need, f({ ...g, lastWord: "helper", lastWordAt: "2026-12-22T08:30:00Z" })).group).toBe("moving");
  });
});

describe("ENT8, un besoin ouvert", () => {
  it("auteur absent : prévenir par son prénom la personne qui attend, puis écrire à l'auteur", () => {
    const w = { waiting: 1, waitingNames: ["Luna"], oldestWaitingAt: "2026-11-23T09:00:00Z", newestWaitingAt: "2026-11-23T09:00:00Z", responses: 1, toNotifyIds: ["l"] };
    const need = m({ poster: AWAY, date_needed: "2026-11-29", end_date: "2027-02-01" });
    const r = line(need, f(w), "Audrey");
    expect(r).toMatchObject({ group: "todo", action: "notify", chip: "Commencé le 29 novembre", detail: "Luna attend une réponse depuis 29 jours" });
    expect(missionActionLabel(r, "Audrey", f(w))).toBe("Prévenir Luna");
    expect(line(need, f({ ...w, toNotifyIds: [] }), "Audrey").action).toBe("write_author");
  });
  it("une réponse ancienne n'est jamais verte : l'auteur présent reçoit un mot au-delà de 7 jours", () => {
    const at = (d: string) => f({ waiting: 1, waitingNames: ["Rachel"], oldestWaitingAt: d, newestWaitingAt: d, toNotifyIds: ["r"] });
    expect(line(m(), at("2026-10-21T09:00:00Z")).action).toBe("write_author");
    expect(line(m(), at("2026-12-20T09:00:00Z")).group).toBe("moving");
  });
  it("aucune réponse : faire connaître, après 72 heures", () => {
    expect(line(m({ created_at: "2026-12-01T09:00:00Z" }), f({ notified: 16 }))).toMatchObject({ action: "make_known", chip: "Sans date", detail: "Aucune réponse en 21 jours · 16 personnes prévenues" });
    expect(line(m({ created_at: "2026-12-21T09:00:00Z" }), none).group).toBe("moving");
  });
  it("même départ, deux publications : le message sur la garde met aussi le besoin en attente", () => {
    const r = line(m({ date_needed: "2026-12-12", end_date: "2027-01-09" }), f({ notified: 17, gestureKind: "author_written_sit", gestureAt: "2026-12-21T09:00:00Z", returnAt: "2026-12-24T09:00:00Z" }));
    expect(r).toMatchObject({ group: "waiting", lastGesture: "Écrit à l'auteur le 21/12, pour sa garde aux mêmes dates" });
  });
  it("garde ou offre publiée en besoin : orientée", () => {
    expect(line(m({ sit_mode: "at_home" }), none).action).toBe("propose_sit");
    expect(line(m({ description: "Je propose mes services pour garder vos chats" }), none).action).toBe("show_sits");
  });
  it("d'abord ce qui peut encore être sauvé", () => {
    const l = (d: number | null) => ({ daysToStart: d }) as any;
    expect([l(null), l(9), l(-23), l(4), l(2)].sort(compareMissionLines).map((x) => x.daysToStart)).toEqual([2, -23, 4, 9, null]);
  });
  it("offre finie, dates, élision, texte de partage", () => {
    expect(isEndedOffer({ mission_type: "offre", end_date: "2026-08-31" }, now)).toBe(true);
    expect(isEndedOffer({ mission_type: "offre" }, now)).toBe(false);
    expect(missionDates({ end_date: "2026-12-31" })).toMatch(/^avant le 31 déc/);
    expect(missionDates({ date_needed: "2026-12-24", end_date: "2026-12-26" })).toMatch(/^24 au 26 déc/);
    expect(missionPeriod({ date_needed: "2026-12-24", end_date: "2026-12-26" })).toBe("du 24 au 26 décembre");
    expect(missionPeriod({ date_needed: "2026-11-29", end_date: "2027-02-01" })).toBe("du 29 novembre au 1er février");
    expect(de("Ingrid")).toBe("d'Ingrid");
    expect(shareText({ author: "Roland", city: "Avignon", title: "Apprendre à coudre.", dates: "" })).toMatch(/^À Avignon, Roland cherche un coup de main : «\u00a0Apprendre à coudre\u00a0»\./);
  });
});

describe("ENT8, l'écran", () => {
  const row = (mission: any, follow: MissionFollow) => ({ mission: { id: mission.title, ...mission }, follow, line: line(mission, follow), title: mission.title, author: "Ingrid", city: "Lyon", isNew: false });
  it("un seul geste par ligne, même contenu au téléphone", () => {
    for (const isMobile of [false, true]) {
      const onAction = vi.fn();
      const { unmount } = render(<EntraideBoard isMobile={isMobile} rows={[row(m({ title: "Couture", created_at: "2026-12-01T09:00:00Z" }), none)]} renderMenu={() => null} onAction={onAction} />);
      expect(screen.getByText("À vous de jouer · 1")).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Faire connaître" }));
      expect(onAction).toHaveBeenCalledTimes(1);
      expect(screen.getByText("Suit son cours · 0")).toBeTruthy();
      unmount();
    }
  });
  it("textes prêts : la personne retenue est nommée, aucune promesse de chercher quelqu'un", () => {
    const b = memberMessageDrafts("mission_kept_silent", { name: "Ingrid", otherName: "Ganaëlle", city: "Saint-Paul", datesLabel: "24 au 26 déc." }).map((d) => d.body);
    expect(b[0]).toContain("votre message à Ganaëlle attend encore sa réponse");
    expect(b.join()).not.toMatch(/je (vous )?(cherche|trouve)/i);
  });
});

describe("ENT8, serveur", () => {
  it("envoi : mode inconnu refusé avant tout calcul, personnes prêtes à aider seulement, adresses gardées au serveur", () => {
    const s = readFileSync("supabase/functions/send-mass-email-proximity/index.ts", "utf8");
    expect(s.indexOf("Mode inconnu")).toBeGreaterThan(0);
    expect(s.indexOf("Mode inconnu")).toBeLessThan(s.indexOf("= await computeRecipients("));
    expect(s).toContain('rpc("mission_helpers_left"');
    expect(s).toContain("new_mission_digest === false");
    expect(s).toContain('.from("blocked_users")');
    expect(s).not.toContain("email: r.email,\n          })),");
    expect(readFileSync("src/components/admin/mass-email/ProximityCampaignCard.tsx", "utf8")).not.toContain("r.email");
  });
  it("une offre se clôt à sa date de fin, jamais sans date", () => {
    const s = readFileSync("supabase/functions/auto-close-small-missions/index.ts", "utf8");
    expect(s).toContain("mission_type.eq.besoin,end_date.not.is.null");
    expect(s).toContain("m.mission_type === 'offre' && !(m.end_date && m.end_date < today)");
  });
  it("l'offre finie compte avec les terminés, aussi depuis l'onglet Projets ; prénom avec sa capitale à l'arrivée", () => {
    expect(readFileSync("src/pages/admin/AdminSmallMissions.tsx", "utf8")).toContain('.or(NOT_ENDED_OFFER())');
    for (const f of ["Entraide", "Depart"]) expect(readFileSync(`src/pages/arrival/Arrivee${f}.tsx`, "utf8")).toContain("formatFirstName(");
  });
  it("une seule liste de besoins : l'onglet Chiffres garde les chiffres", () => {
    expect(readFileSync("src/pages/admin/_components/entraide/FiguresTab.tsx", "utf8")).not.toMatch(/dormant/i);
  });
});
