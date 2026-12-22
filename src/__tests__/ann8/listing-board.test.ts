import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { bestReach, boardActionLabel, boardLine, datesLabel, type ListingFollow } from "@/lib/admin/listingBoard";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";
import { usefulTiers } from "@/pages/admin/_components/listings/BroadcastDialogs";
import { personalize } from "@/pages/admin/_components/listings/NotifyCandidatesDialog";
import { reachTiers } from "../../../supabase/functions/_shared/proximity-broadcast";

const now = new Date("2026-12-22T09:00:00Z");
const none: ListingFollow = { waiting: 0, oldestWaitingAt: null, newestWaitingAt: null, discussing: 0, refused: 0, toNotifyIds: [], gestureKind: null, gestureAt: null, gestureCount: 0, gestureNames: [], returnAt: null };
const l = (start: string | null, seen = "2026-12-21T09:00:00Z", x = {}) => ({ start_date: start, published_at: "2026-11-01T09:00:00Z", country: "FR", owner: { first_name: "Claudia", last_seen_at: seen }, ...x });
const AWAY = "2026-12-01T09:00:00Z";
const wait = (n: number, at: string, x = {}): ListingFollow => ({ ...none, waiting: n, oldestWaitingAt: at, newestWaitingAt: at, toNotifyIds: Array.from({ length: n }, (_, i) => `s${i}`), ...x });
const line = (a: any, f: ListingFollow, r?: any) => boardLine(a, f, r, { now });
const tiers = (...c: number[]) => ({ tiers: [30, 60, 100, 150, 200].map((km, i) => ({ km, count: c[i] })), national: null });

describe("ANN8, à qui de jouer", () => {
  it("propriétaire absent : prévenir ceux qui ne le sont pas encore, puis lui écrire", () => {
    const r = line(l("2026-12-24", AWAY), wait(9, "2026-11-20T09:00:00Z"));
    expect(r).toMatchObject({ group: "todo", action: "notify", count: 9, strong: true });
    expect(boardActionLabel(r, "Claudia")).toBe("Prévenir les 9 candidats");
    expect(line(l("2026-12-24", AWAY), wait(9, "2026-11-20T09:00:00Z", { toNotifyIds: [] })).action).toBe("write_owner");
  });
  it("propriétaire présent : attente récente et départ lointain suivent leur cours", () => {
    expect(line(l("2027-01-28"), wait(1, "2026-12-20T09:00:00Z")).group).toBe("moving");
    expect(line(l("2027-07-28"), wait(1, "2026-12-08T09:00:00Z")).action).toBe("write_owner");
  });
  it("geste fait : en attente jusqu'au retour, un nouveau candidat fait revenir la ligne", () => {
    const g = { gestureKind: "candidates_notified" as const, gestureAt: "2026-12-21T09:00:00Z", gestureCount: 6, returnAt: "2026-12-24T09:00:00Z" };
    const r = line(l("2027-01-09", AWAY), wait(6, "2026-10-05T09:00:00Z", { ...g, toNotifyIds: [] }));
    expect(r).toMatchObject({ group: "waiting", action: null, lastGesture: "6 candidats prévenus le 21/12", returnLabel: "retour le 24/12" });
    expect(line(l("2027-01-09", AWAY), wait(7, "2026-10-05T09:00:00Z", { ...g, newestWaitingAt: "2026-12-22T07:00:00Z", toNotifyIds: ["s7"] }))).toMatchObject({ group: "todo", count: 1 });
    expect(line(l("2027-01-09", AWAY), wait(6, "2026-10-05T09:00:00Z", { ...g, returnAt: "2026-12-22T08:00:00Z" })).group).toBe("todo");
  });
  it("aucune candidature : diffuser utile, sinon partager, sinon écrire ; les refus se disent", () => {
    expect(line(l("2026-12-24"), { ...none, refused: 1 }, tiers(0, 0, 0, 4, 7))).toMatchObject({ action: "broadcast", count: 7, radiusKm: 200, detail: "1 candidature refusée par le propriétaire" });
    expect(line(l("2026-12-26"), none, tiers(0, 1, 1, 1, 1)).action).toBe("share");
    expect(line(l("2026-12-22"), none, tiers(0, 0, 0, 0, 28)).action).toBe("write_owner");
    expect(line(l("2026-12-20"), none).action).toBe("write_owner");
    expect(line(l("2027-01-01", undefined, { country: "MA" }), none).action).toBe("locate");
    expect(line(l("2027-01-20", undefined, { published_at: "2026-12-21T09:00:00Z" }), none).group).toBe("moving");
  });
  it("distances utiles", () => {
    expect(bestReach(tiers(0, 1, 14, 20, 30))).toMatchObject({ km: 100, count: 14 });
    expect(bestReach({ ...tiers(0, 0, 0, 0, 0), national: 683 })).toMatchObject({ national: true, count: 683 });
    expect(usefulTiers(tiers(0, 1, 1, 4, 7)).map((t) => t.km)).toEqual([60, 150, 200]);
    expect(reachTiers([12, 45.2, null, 199, 260])).toEqual([30, 60, 100, 150, 200].map((km, i) => ({ km, count: [1, 2, 2, 2, 3][i] })));
  });
  it("dates et messages", () => {
    expect(datesLabel("2026-12-27", "2027-01-01")).toMatch(/^27 déc\. au 1er janv\.$/);
    for (const d of memberMessageDrafts("candidate_owner_away", { name: "[prénom]", city: "Paris", ownerName: "Claudia", ownerAwaySince: "6 décembre" })) {
      expect(personalize(d.body, "Fien")).toMatch(/^Bonjour Fien,/);
      expect(personalize(d.body, "")).toMatch(/^Bonjour,\n/);
      expect(d.body).toContain("La dernière visite de Claudia remonte au 6 décembre");
    }
    expect(memberMessageDrafts("owner_started_alone", { name: "Christian", city: "Lyon", startedOn: "20 décembre" }).map((d) => d.body).join()).not.toMatch(/candidat/);
  });
  it("aucun mode nouveau n'est envoyé à la fonction de diffusion, et elle refuse un mode inconnu", () => {
    const hook = readFileSync("src/hooks/useListingReach.ts", "utf8");
    expect(hook).toContain('{ mode: "preview", reach: true, sit_id: sitId }');
    expect(readFileSync("supabase/functions/send-listing-proximity/index.ts", "utf8")).toContain('mode !== "preview" && mode !== "send"');
  });
});
