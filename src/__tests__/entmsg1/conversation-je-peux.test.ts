// Lot ENT-MSG1 (30/11/2026) : « Je peux » ouvre la conversation avec le
// message de la personne qui répond ; le choix écrit une ligne neutre, jamais
// un message au nom de l'auteur ; l'alerte et l'email mènent au fil.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  chooseBannerText,
  chosenText,
  openConversationLabel,
  pendingResponseText,
} from "@/lib/missionOfferConversation";
import { CHOSEN_TEXT, confirmText } from "@/pages/MissionChooseHelper";
import {
  authorConversationUrl,
  chooseHint,
} from "../../../supabase/functions/_shared/mission-responders";

const read = (p: string) => readFileSync(p, "utf8");
const MIGRATION = read("drizzle/migrations/0195_entmsg1_conversation_je_peux.sql");
const NEG = /\b(ne|pas|jamais|aucun|aucune|rien)\b|n'|n’/i;
const FORBIDDEN = /voisin|mission|annonce|candidature|preneur/i;
const CONV = "11111111-2222-4333-8444-555555555555";

describe("textes neufs", () => {
  const texts = [
    pendingResponseText("martine"),
    pendingResponseText(null),
    openConversationLabel("martine"),
    openConversationLabel(null),
    chooseBannerText("camille", "Ourlets de rideaux"),
    chosenText("Camille"),
    CHOSEN_TEXT,
    confirmText("Camille"),
    chooseHint(1),
    chooseHint(3),
  ];
  it.each(texts)("%s", (t) => {
    expect(t).not.toMatch(/[—–]/);
    expect(t).not.toMatch(NEG);
    expect(t).not.toMatch(FORBIDDEN);
  });

  it("nomme les personnes, prénom en capitale", () => {
    expect(openConversationLabel("martine")).toBe("Voir la conversation avec Martine");
    expect(openConversationLabel("")).toBe("Voir la conversation");
    expect(chooseBannerText("camille", "Ourlets")).toBe("Camille propose son aide pour « Ourlets ». C'est Camille qui vous aide ?");
    expect(chosenText("Camille")).toContain("Votre conversation avec Camille vous attend dans la messagerie");
  });
});

describe("migration 0195 : la réponse ouvre le fil", () => {
  it("déclencheur BEFORE nommé pour passer après les garde-fous", () => {
    expect(MIGRATION).toContain("CREATE TRIGGER trg_zz_open_mission_offer_conversation");
    expect(MIGRATION).toContain("BEFORE INSERT OR UPDATE OF status ON public.small_mission_responses");
    // Déclencheurs BEFORE existants au 30/11/2026 : tous avant dans l'ordre alphabétique.
    for (const name of [
      "trg_enforce_mission_response_open",
      "trg_enforce_mission_response_status_transitions",
      "trg_enforce_response_cap",
      "trg_enforce_response_eligibility",
      "trg_guard_money_response",
      "trg_prevent_mission_response_status_tampering",
      "trg_small_mission_responses_guard_status",
      "trg_small_mission_responses_owner_update_guard",
    ]) {
      expect(name < "trg_zz_open_mission_offer_conversation").toBe(true);
    }
  });

  it("écrit le message de la personne qui répond, marqué mission_offer, et porte le fil sur la réponse", () => {
    expect(MIGRATION).toContain("NEW.conversation_id := v_conv;");
    expect(MIGRATION).toContain("VALUES (v_conv, NEW.responder_id, v_text,");
    expect(MIGRATION).toContain("jsonb_build_object('kind', 'mission_offer', 'response_id', NEW.id)");
    expect(MIGRATION).toMatch(/EXCEPTION WHEN OTHERS THEN\s+RAISE WARNING 'open_mission_offer_conversation/);
  });

  it("le message d'offre ne déclenche ni notification, ni email, ni push", () => {
    const skips = MIGRATION.match(/metadata ->> 'kind', ''\) = 'mission_offer'/g) ?? [];
    expect(skips.length).toBe(3);
    for (const fn of ["notify_new_message()", "trg_notify_new_message_email()", "push_enqueue_on_message()"]) {
      expect(MIGRATION).toContain(`CREATE OR REPLACE FUNCTION public.${fn}`);
    }
  });

  it("l'alerte de la réponse mène au fil et l'email reçoit le fil", () => {
    expect(MIGRATION).toContain("WHEN NEW.conversation_id IS NOT NULL THEN '/messages/' || NEW.conversation_id::text");
    expect(MIGRATION).toContain("'conversationId', NEW.conversation_id,");
  });

  it("le choix écrit une ligne neutre et un merci, jamais un message au nom de l'auteur", () => {
    expect(MIGRATION).toContain("'kind', 'mission_chosen'");
    expect(MIGRATION).toContain("'kind', 'mission_declined'");
    expect(MIGRATION).toContain("Convenez ensemble du jour et du lieu.");
    expect(MIGRATION).toContain("Merci pour votre proposition.");
    const consume = MIGRATION.slice(MIGRATION.indexOf("FUNCTION public.consume_mission_choose_token"));
    expect(consume).not.toContain("On se cale");
    expect(consume.slice(0, consume.indexOf("-- 6. Rattrapage"))).not.toContain("INSERT INTO public.messages");
  });

  it("rattrapage sans alerte, fil daté de son dernier message", () => {
    expect(MIGRATION).toContain("'backfill', true");
    expect(MIGRATION).toContain("SET last_message_at = sub.last_at");
    expect(MIGRATION).toContain("RAISE WARNING 'entmsg1 rattrapage");
  });

  it("contrat de production", () => {
    const contracts = JSON.parse(read("scripts/db/production-contracts.json")).contracts as Array<{ migration: string; checks: unknown[] }>;
    const c = contracts.find((x) => x.migration === "0195_entmsg1_conversation_je_peux.sql");
    expect(c?.checks.length).toBeGreaterThanOrEqual(5);
  });
});

describe("le site n'écrit plus au nom de l'auteur", () => {
  it("la fiche du besoin ne pose plus de premier message au choix", () => {
    const src = read("src/pages/SmallMissionDetail.tsx");
    expect(src).not.toContain("On se cale quand");
    expect(src).toContain('data-testid="my-response-open-conversation"');
    expect(src).toContain("pendingResponseText(author?.first_name)");
  });

  it("le bandeau du fil dit la proposition", () => {
    expect(read("src/components/messages/MissionChooseBanner.tsx")).toContain("chooseBannerText(otherFirstName, state.title)");
  });

  it("la page du lien « Choisir » ouvre la conversation existante", () => {
    expect(read("src/pages/MissionChooseHelper.tsx")).toContain("Ouvrir la conversation avec {helper}");
  });
});

describe("email reçu par l'auteur", () => {
  const TPL = read("supabase/functions/_shared/transactional-email-templates/mission-response-received.tsx");
  it("bouton principal vers le fil, « Choisir » en second", () => {
    expect(TPL).toContain("Répondre à {helper}");
    expect(TPL).toContain('chooseStyle="secondary"');
    expect(TPL).not.toMatch(/[—–]/);
  });

  it("lien du bouton : lien profond, sinon fil, sinon fiche", () => {
    expect(authorConversationUrl(CONV, "m", "https://guardiens.fr/acces?t=abc")).toBe("https://guardiens.fr/acces?t=abc");
    expect(authorConversationUrl(CONV, "m")).toBe(`https://guardiens.fr/messages/${CONV}`);
    expect(authorConversationUrl(null, CONV).startsWith(`https://guardiens.fr/petites-missions/${CONV}`)).toBe(true);
  });

  it("le lien profond de l'email vise le fil quand il est connu", () => {
    const fn = read("supabase/functions/send-transactional-email/index.ts");
    expect(fn).toContain("const MISSION_CONVERSATION_TEMPLATES = new Set<string>([\n  'mission-response-received',\n])");
    expect(fn).toContain("const missionPath = !conversationFirst && MISSION_DEEP_LINK_TEMPLATES.has(templateName)");
  });
});
