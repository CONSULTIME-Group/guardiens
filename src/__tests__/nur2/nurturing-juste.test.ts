import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  actedOnSend,
  creditGoalExits,
  distinctNotSent,
  isGoalExit,
  pct,
} from "@/lib/admin/nurturingActions";
import { transactionalSender, JEREMIE_SIGNED_TEMPLATES } from "../../../supabase/functions/_shared/sender-address";

// Lot NUR2 (30/11/2026) : audit claude/audit-nurturing-30-novembre-2026.md.

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
const TPL = "supabase/functions/_shared/transactional-email-templates";

describe("règles de lecture de la page Nurturing", () => {
  const sent = (id: string, journey: string, at: string, mid: string | null = null) =>
    ({ id, journey_id: journey, created_at: at, sent: true, message_id: mid });

  it("l'objectif atteint crédite le dernier email parti avant la sortie", () => {
    const logs = [
      sent("a", "j1", "2026-11-01T10:00:00Z"),
      sent("b", "j1", "2026-11-03T10:00:00Z"),
      sent("c", "j2", "2026-11-05T10:00:00Z"),
    ];
    const credited = creditGoalExits(logs, [
      { id: "j1", status: "exited", exit_reason: "step_3_has_published_sit", completed_at: "2026-11-04T08:00:00Z" },
      { id: "j2", status: "exited", exit_reason: "step_2_has_application", completed_at: "2026-11-05T09:00:00Z" },
    ]);
    expect([...credited]).toEqual(["b"]);
  });

  it("une sortie qui n'est pas un objectif ne crédite rien", () => {
    expect(isGoalExit({ status: "exited", exit_reason: "no_email" })).toBe(false);
    expect(isGoalExit({ status: "completed", exit_reason: null })).toBe(false);
    expect(isGoalExit({ status: "exited", exit_reason: "step_1_profile_complete" })).toBe(true);
  });

  it("une action vient d'un clic ou d'un objectif crédité, jamais d'une étape non partie", () => {
    const s = sent("x", "j", "2026-11-01T00:00:00Z", "m1");
    expect(actedOnSend(s, new Set(["m1"]), new Set())).toBe(true);
    expect(actedOnSend(s, new Set(), new Set(["x"]))).toBe(true);
    expect(actedOnSend({ ...s, sent: false }, new Set(["m1"]), new Set(["x"]))).toBe(false);
  });

  it("une étape bloquée par le plafond compte une fois, pas à chaque passage horaire", () => {
    const row = { journey_id: "j", step_order: 1, sent: false, reason: "frequency_capped" };
    const rows = [row, { ...row }, { ...row }, { ...row, reason: "exit_condition_met" }, { ...row, sent: true }];
    expect(distinctNotSent(rows)).toHaveLength(2);
  });

  it("pourcentages au dixième, zéro sans dénominateur", () => {
    expect(pct(1, 3)).toBe(33.3);
    expect(pct(1, 0)).toBe(0);
  });

  it("la page lit tous les parcours actifs et calcule l'action sur les emails partis", () => {
    const src = read("src/pages/admin/AdminNurturing.tsx");
    expect(src).toContain('.eq("status", "active")');
    expect(src).toContain("creditGoalExits(logs, journeyOutcomes)");
    expect(src).toContain("r.actionRate = pct(r.actions, r.sent)");
    expect(src).not.toContain("sous-estimé : Apple Mail Privacy");
    expect(src).not.toContain("dans les 7 jours suivants");
    expect(src).not.toContain("r.actions++; // exit goal_met");
    expect(src).toContain('data-testid="nurturing-stopped-sequences"');
    expect(src).toContain('data-testid="nurturing-step-preview"');
    expect(src).toContain('supabase.functions.invoke("admin-preview-email", { body: { templateName: template } })');
  });
});

describe("moteur des parcours", () => {
  const ev = read("supabase/functions/evaluate-journeys/index.ts");

  it("l'aperçu compte un envoi après le plafond de 48 h et le report sans annonce proche", () => {
    const dry = ev.indexOf("if (dryRun) { stats.sent++; bumpSeq(j.sequence_key, 'sent'); continue }");
    expect(dry).toBeGreaterThan(ev.indexOf("reason: 'frequency_capped'"));
    expect(dry).toBeGreaterThan(ev.indexOf("deferDecision(nearby.reason ?? 'no_open_sit', dueAt, Date.now())"));
    expect(ev).toContain("if (!dryRun) await supabase.from('journey_step_log').insert({");
  });

  it("l'encouragement à candidater vise les profils à 30 % au moins", () => {
    expect(ev).toContain("const SITTER_APPLY_THRESHOLD = 30");
    expect(ev).toContain(".gte('profile_completion', SITTER_APPLY_THRESHOLD)");
  });
});

describe("contenus", () => {
  it("J+7 gardien : prénom du parcours et titre exact", () => {
    const src = read(`${TPL}/availability-nudge.tsx`);
    expect(src).toContain("helloLine(firstName || sitterFirstName)");
    expect(src).not.toContain("attend sa première candidature");
    // Lot REL4 (22/12/2026) : on parle d'annonces, titre dans rel4-copy.ts (j7Copy).
    expect(src).toContain("<Heading style={relanceH1}>{copy.h1}</Heading>");
  });

  it("J+1 propriétaire : cartes gardiens transmises par le parcours", () => {
    const src = read(`${TPL}/onboarding-j1.tsx`);
    // Lot REL3 : les cartes de gardiens partent à J+3, le J+1 montre les trois étapes et « Et aussi ».
    expect(src).toContain("top_3_sitters");
    expect(src).toContain("<StepsCard steps={OWNER_STEPS} />");
    expect(src).toContain("<AlsoNearby utm={utm} />");
    expect(src).not.toContain("vos animaux, une photo");
  });

  it("J+3 propriétaire : un seul accueil, une seule signature", () => {
    const src = read(`${TPL}/owner-no-sit-j3.tsx`);
    expect(src).not.toContain("Bienvenue sur Guardiens");
    // Lot REL3 : une seule signature, celle des fondateurs.
    expect(src).not.toMatch(/AlmaSignature|AlmaSignoff/);
    expect((src.match(/<FoundersSignature \/>/g) ?? []).length).toBe(1);
  });

  it("J+21 propriétaire : expéditeur au nom de Jérémie, réponse vers contact@", () => {
    expect(JEREMIE_SIGNED_TEMPLATES).toEqual(["owner-no-sit-j21", "owner-envies-j3"]);
    expect(transactionalSender("owner-no-sit-j21", "Guardiens", "guardiens.fr")).toEqual({
      from: '"Jérémie, Guardiens" <noreply@guardiens.fr>',
      reply_to: "contact@guardiens.fr",
    });
  });
});

describe("migration 0191", () => {
  const sql = read("drizzle/migrations/0191_nur2_nurturing_juste.sql");

  it("étapes 1 et 2 sautées dès 30 %, sortie à la première candidature", () => {
    expect(sql).toContain(`skip_condition = '{"type": "profile_complete", "threshold": 40}'::jsonb`);
    expect(sql).toContain(`exit_condition = '{"type": "has_application"}'::jsonb`);
    expect(sql).toContain("AND st.step_order IN (1, 2);");
    expect(sql).toContain("nur2_nurturing_juste");
    const contracts = JSON.parse(read("scripts/db/production-contracts.json"));
    expect(contracts.contracts.some((c: { migration: string }) => c.migration === "0191_nur2_nurturing_juste.sql")).toBe(true);
  });
});
