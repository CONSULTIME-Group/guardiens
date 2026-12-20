// Lot VID1 (17/12/2026) : l'appel vidéo devient un rendez-vous.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  bannerCall,
  callView,
  customSlot,
  hiddenSupersededMessageIds,
  icsContent,
  parisDate,
  relativeWhen,
  slotChips,
  slotError,
  whenLabel,
  type VideoCallRow,
} from "@/lib/videoCall";
import { jitsiRoomName, jitsiRoomUrl, joinUrl, ruleReason } from "../../../supabase/functions/_shared/video-room";
import { legacyAppSource } from "@/test/legacyAppSource";

const read = (p: string) => readFileSync(p, "utf8");
const MIN = 60_000;
const NOW = new Date("2026-12-17T10:00:00Z"); // jeudi 11 h à Paris
const call = (over: Partial<VideoCallRow> = {}): VideoCallRow => ({
  id: "11111111-2222-3333-4444-555555555555",
  conversation_id: "c",
  proposer_id: "annie",
  invitee_id: "camille",
  slot_at: new Date(NOW.getTime() + 24 * 60 * MIN).toISOString(),
  is_now: false,
  duration_min: 20,
  note: null,
  status: "proposed",
  created_at: NOW.toISOString(),
  ...over,
});

describe("VID1 : moments", () => {
  it("écrit le moment comme la base, en heure de Paris", () => {
    expect(whenLabel(new Date("2026-12-18T17:00:00Z"))).toBe("vendredi 18 décembre à 18 h");
    expect(whenLabel(new Date("2027-07-04T07:30:00Z"))).toBe("dimanche 4 juillet à 9 h 30");
    expect(relativeWhen(new Date("2026-12-17T17:00:00Z"), NOW)).toBe("aujourd'hui, 18 h");
    expect(relativeWhen(new Date("2026-12-18T17:00:00Z"), NOW)).toBe("demain, 18 h");
  });

  it("propose maintenant, ce soir, demain et samedi", () => {
    const chips = slotChips(NOW);
    expect(chips.map((c) => c.label)).toEqual(["Maintenant", "Ce soir, 19 h", "Demain, 18 h", "Samedi, 10 h"]);
    expect(chips[1].at?.toISOString()).toBe("2026-12-17T18:00:00.000Z");
    expect(chips[3].at?.toISOString()).toBe("2026-12-19T09:00:00.000Z");
    // Après 18 h, plus de « ce soir » ; le vendredi, samedi passe à la semaine suivante.
    const fridayEvening = slotChips(new Date("2026-12-18T18:30:00Z"));
    expect(fridayEvening.map((c) => c.key)).toEqual(["now", "tomorrow", "saturday"]);
    expect(fridayEvening[2].at?.toISOString()).toBe("2026-12-26T09:00:00.000Z");
  });

  it("lit « Un autre moment » en heure de Paris et applique la règle de la base", () => {
    expect(customSlot("2027-07-04", "09:30")?.toISOString()).toBe("2027-07-04T07:30:00.000Z");
    expect(customSlot("", "09:30")).toBeNull();
    expect(slotError(new Date(NOW.getTime() + 2 * MIN), NOW)).toMatch(/à venir/);
    expect(slotError(new Date(NOW.getTime() + 61 * 24 * 60 * MIN), NOW)).toMatch(/deux mois/);
    expect(slotError(parisDate(2026, 12, 18, 18), NOW)).toBeNull();
  });
});

describe("VID1 : états de la carte", () => {
  it("l'invité répond, l'auteur attend", () => {
    expect(callView(call(), "camille", NOW)).toBe("to_answer");
    expect(callView(call(), "annie", NOW)).toBe("waiting");
  });

  it("une proposition passée se lit comme passée ; « maintenant » attend 30 minutes", () => {
    expect(callView(call({ slot_at: new Date(NOW.getTime() - 30 * MIN).toISOString() }), "camille", NOW)).toBe("expired");
    expect(callView(call({ is_now: true, slot_at: new Date(NOW.getTime() - 20 * MIN).toISOString() }), "camille", NOW)).toBe("to_answer");
    expect(callView(call({ is_now: true, slot_at: new Date(NOW.getTime() - 31 * MIN).toISOString() }), "camille", NOW)).toBe("expired");
  });

  it("acceptée : prévue, ouverte 10 minutes avant, passée une heure après", () => {
    const at = (m: number) => new Date(NOW.getTime() + m * MIN).toISOString();
    expect(callView(call({ status: "accepted", slot_at: at(30) }), "annie", NOW)).toBe("planned");
    expect(callView(call({ status: "accepted", slot_at: at(9) }), "annie", NOW)).toBe("open");
    expect(callView(call({ status: "accepted", slot_at: at(-79) }), "annie", NOW)).toBe("open");
    expect(callView(call({ status: "accepted", slot_at: at(-81) }), "annie", NOW)).toBe("past");
    expect(callView(call({ status: "replaced" }), "annie", NOW)).toBe("superseded");
    expect(callView(call({ status: "declined" }), "annie", NOW)).toBe("declined");
  });

  it("bandeau : appel accepté dans les 24 heures ou salle ouverte", () => {
    const soon = call({ status: "accepted", slot_at: new Date(NOW.getTime() + 3 * 60 * MIN).toISOString() });
    const far = call({ id: "far", status: "accepted", slot_at: new Date(NOW.getTime() + 30 * 60 * MIN).toISOString() });
    expect(bannerCall([far, soon], "annie", NOW)?.id).toBe(soon.id);
    expect(bannerCall([far], "annie", NOW)).toBeNull();
  });

  it("une série de propositions remplacées tient en une ligne", () => {
    const calls = [call({ id: "a", status: "replaced" }), call({ id: "b", status: "rescheduled" }), call({ id: "c" })];
    const msgs = [
      { id: "m1", metadata: { kind: "video_call", call_id: "a" } },
      { id: "m2", metadata: { kind: "video_call", call_id: "b" } },
      { id: "m3", metadata: { kind: "video_call", call_id: "c" } },
    ];
    expect([...hiddenSupersededMessageIds(msgs, calls)]).toEqual(["m2"]);
  });

  it("fichier d'agenda avec le lien de l'appel", () => {
    const ics = icsContent(call({ status: "accepted" }), "Camille", "https://guardiens.fr");
    expect(ics).toContain("SUMMARY:Appel vidéo avec Camille (Guardiens)");
    expect(ics).toContain("https://guardiens.fr/appel/11111111-2222-3333-4444-555555555555");
    expect(ics).toMatch(/DTSTART:20261218T100000Z/);
  });
});

describe("VID1 : fonction video-room", () => {
  it("nom de salle, adresse d'entrée, refus métier", () => {
    const name = jitsiRoomName("11111111-2222-3333-4444-555555555555");
    expect(name).toBe("guardiens-111111112222333344445555");
    expect(jitsiRoomUrl(name)).toBe("https://meet.jit.si/guardiens-111111112222333344445555");
    expect(joinUrl("https://meet.jit.si/guardiens-x", "Camille")).toBe(
      "https://meet.jit.si/guardiens-x#userInfo.displayName=%22Camille%22",
    );
    expect(joinUrl("https://meet.jit.si/guardiens-x", "  ")).toContain("Membre%20Guardiens");
    expect(ruleReason("too_early")).toBe("too_early");
    expect(ruleReason("connection reset")).toBeNull();
  });

  it("la règle vit en base, aucun secret ni service tiers (VID2)", () => {
    const fn = read("supabase/functions/video-room/index.ts");
    expect(fn).toContain('asMember.rpc("video_call_room_context"');
    expect(fn).toContain('"video_call_set_room"');
    expect(fn).not.toMatch(/DAILY_API_KEY|api\.daily\.co|video_unavailable/);
    const src = [
      "src/pages/VideoCall.tsx",
      "src/components/messages/VideoCallSheet.tsx",
      "src/components/messages/VideoCallCard.tsx",
    ].map(read).join("\n");
    expect(src).not.toMatch(/DAILY_API_KEY|api\.daily\.co/);
  });

  it("la page dit qui ouvre la salle et quel compte le service demande", () => {
    const page = read("src/pages/VideoCall.tsx");
    expect(page).toContain('data-testid="video-call-howto"');
    expect(page).toContain("Google, GitHub ou Facebook");
  });
});

describe("VID1 : site", () => {
  const messages = read("src/pages/Messages.tsx");
  const composer = read("src/components/messages/MessageComposer.tsx");
  const bubble = read("src/components/messages/MessageBubble.tsx");
  const sheet = read("src/components/messages/VideoCallSheet.tsx");
  const card = read("src/components/messages/VideoCallCard.tsx");

  it("la caméra ouvre une proposition, rien ne part d'un toucher", () => {
    expect(messages).not.toContain("meet.jit.si");
    expect(messages).toContain("onProposeVideoCall={() => { setVideoAnswerCallId(null); setVideoSheetOpen(true); }}");
    expect(sheet).toContain("Envoyer l'invitation");
    expect(sheet).toContain('"video_call_propose"');
    expect(composer).toContain("Proposer un appel");
  });

  it("l'invité accepte, propose un autre moment ou continue par écrit", () => {
    expect(card).toContain("Accepter l'appel");
    expect(card).toContain("Un autre moment");
    expect(card).toContain("Continuer par écrit");
    expect(card).toContain("Facultatif : répondez comme vous préférez.");
    expect(card).toContain("Ajouter à mon agenda");
    expect(card).toContain("Changer le moment");
  });

  it("bandeau du jour J et page /appel/:callId", () => {
    expect(messages).toContain('data-testid="video-call-banner"');
    expect(legacyAppSource()).toContain('<Route path="/appel/:callId" element={<VideoCall />} />');
    expect(read("supabase/functions/_shared/alma-site-knowledge.ts")).toContain('"/appel/:callId"');
  });

  it("les anciens liens meet.jit.si ne s'ouvrent plus", () => {
    expect(bubble).toContain('data-testid="video-invite-legacy"');
    expect(bubble).not.toContain("Rejoindre l'appel");
  });

  it("aucune tournure négative dans les textes de l'appel", () => {
    for (const t of [sheet, card, read("src/pages/VideoCall.tsx")]) {
      expect(t).not.toMatch(/Rien d'obligatoire|pas une obligation|sans compte/i);
    }
  });
});

describe("VID1 : migration", () => {
  const mig = read("drizzle/migrations/0235_vid1_appels_video.sql");
  it("table lisible par les deux membres, aucune écriture directe", () => {
    expect(mig).toContain("REVOKE ALL ON TABLE public.video_calls FROM PUBLIC, anon, authenticated;");
    expect(mig).toContain("GRANT SELECT ON TABLE public.video_calls TO authenticated;");
    expect(mig).toContain("USING (auth.uid() = proposer_id OR auth.uid() = invitee_id)");
  });
  it("fonctions fermées aux visiteurs, salle et rappels réservés au service", () => {
    expect(mig).toContain("REVOKE ALL ON FUNCTION public.video_call_propose(uuid, timestamptz, boolean, text) FROM PUBLIC, anon;");
    expect(mig).toContain("REVOKE ALL ON FUNCTION public.video_call_set_room(uuid, text, text) FROM PUBLIC, anon, authenticated;");
    expect(mig).toContain("REVOKE ALL ON FUNCTION public.video_call_send_reminders() FROM PUBLIC, anon, authenticated;");
    expect(mig).toContain("'vid1-video-call-reminders'");
  });
});
