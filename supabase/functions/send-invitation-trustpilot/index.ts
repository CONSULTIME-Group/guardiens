/**
 * send-invitation-trustpilot (lot TRU1, 01/01/2027)
 *
 * Passage quotidien, lancé par send-avis-j20 à la fin de ses relances. Après une garde, un coup de main ou une sortie qui a eu
 * lieu, chaque participant reçoit une demande d'avis Trustpilot.
 * L'audience vient de public.trustpilot_invitation_candidates : preuve que
 * l'activité a eu lieu, un email par personne tous les six mois, équipe,
 * comptes fermés et désinscrits écartés. La note laissée sur Guardiens n'est
 * jamais lue (règle Trustpilot : même demande à tous).
 * Interrupteur : feature_flags.avis_trustpilot, éteint par défaut.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { requireCronCaller } from "../_shared/require-cron-caller.ts";
import { withCronRunLog } from "../_shared/cron-run-log.ts";
import { OUTBOUND_SEND_SPACING_MS, sendWithinRateLimit } from "../_shared/outbound-rate-limit.ts";
import { TRUSTPILOT_TEMPLATE } from "../_shared/invitation-trustpilot-copy.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

interface Candidate { user_id: string; email: string; first_name: string | null; kind: string; activity_id: string }

Deno.serve(withCronRunLog("send-invitation-trustpilot", async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const denied = await requireCronCaller(req, corsHeaders, "send-invitation-trustpilot");
  if (denied) return denied;

  const url = Deno.env.get("SUPABASE_URL")!;
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const db = createClient(url, key, { auth: { persistSession: false } });

  const { data: flag, error: flagError } = await db
    .from("feature_flags").select("enabled").eq("key", "avis_trustpilot").maybeSingle();
  if (flagError) return json({ error: flagError.message }, 500);
  if (flag?.enabled !== true) return json({ sent: 0, skipped: "flag_off" });

  const { data, error } = await db.rpc("trustpilot_invitation_candidates");
  if (error) return json({ error: error.message }, 500);
  const targets = (data ?? []) as Candidate[];

  const startedAtMs = Date.now();
  let sent = 0;
  let errors = 0;
  let deferred = 0;
  for (const [i, t] of targets.entries()) {
    if (i > 0) await new Promise((r) => setTimeout(r, OUTBOUND_SEND_SPACING_MS));
    const outcome = await sendWithinRateLimit(async () => {
      const res = await fetch(`${url}/functions/v1/send-transactional-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          templateName: TRUSTPILOT_TEMPLATE,
          recipientEmail: t.email,
          idempotencyKey: `trustpilot-${t.activity_id}-${t.user_id}`,
          templateData: { firstName: t.first_name || "", kind: t.kind },
          logMetadata: { activity_kind: t.kind, activity_id: t.activity_id, source: "send-invitation-trustpilot" },
        }),
      });
      return { ok: res.ok, status: res.status, body: await res.text().catch(() => "") };
    }, { startedAtMs });
    if (outcome.kind === "rate_limited") {
      deferred = targets.length - i;
      break;
    }
    if (outcome.kind === "sent") sent += 1;
    else {
      errors += 1;
      console.error("[send-invitation-trustpilot]", t.activity_id, outcome.detail);
    }
  }
  return json({ total: targets.length, sent, errors, deferred, run_status: errors > 0 || deferred > 0 ? "partial" : "success" });
}));
