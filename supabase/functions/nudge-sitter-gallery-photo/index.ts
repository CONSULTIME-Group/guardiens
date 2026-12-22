/**
 * nudge-sitter-gallery-photo
 *
 * Objectif : indexabilite SEO des fiches gardien /gardiens/:id. Une fiche est
 * indexable si elle porte une bio d'au moins 80 caracteres ET au moins un
 * signal de confiance (identite verifiee OU au moins une photo de galerie).
 * 390 gardiens ont le texte mais aucun signal, leur fiche est donc en noindex.
 * Une seule photo de galerie suffit a la rendre indexable.
 *
 * A ne pas confondre avec nudge-missing-photo, qui porte sur avatar_url : deux
 * populations distinctes, deux effets distincts, les deux nudges coexistent.
 *
 * Deux modes :
 *   - { mode: "count" } : renvoie juste le nombre de destinataires eligibles
 *   - { mode: "send" }  : envoie les emails (defaut)
 *
 * Audience : RPC public.sitters_awaiting_gallery_photo (service_role only).
 * Dedup : email_send_log, template_name = 'nudge-sitter-gallery-photo',
 * status in ('sent','pending','deferred').
 */

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { withCronRunLog } from "../_shared/cron-run-log.ts";

/** Découpe une liste en lots : un `.in()` de plusieurs centaines de valeurs
 *  dépasse la longueur d'URL acceptée et échoue silencieusement. */
const chunk = <T>(arr: T[], size: number): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
};
const CHUNK_SIZE = 100;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const TEMPLATE_NAME = "nudge-sitter-gallery-photo";
const RUN_LIMIT = 150;

interface Candidate {
  id: string;
  email: string;
  first_name: string | null;
}

Deno.serve(withCronRunLog("nudge-sitter-gallery-photo", async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Auth : service-role direct, sinon user admin (même garde que
    // send-relance-profil-incomplet).
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    const service = createClient(SUPABASE_URL, SERVICE_KEY);

    // Court-circuit service_role : cron/pg_net peuvent appeler avec un JWT
    // service_role signé (clé vault distincte de SERVICE_KEY).
    let isServiceRole = token === SERVICE_KEY;
    if (!isServiceRole && token) {
      try {
        const parts = token.split(".");
        if (parts.length === 3) {
          const pad = parts[1].length % 4 === 0 ? "" : "=".repeat(4 - (parts[1].length % 4));
          const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/") + pad;
          const payload = JSON.parse(atob(b64));
          if (payload?.role === "service_role") isServiceRole = true;
        }
      } catch { /* ignore decode errors */ }
    }

    if (!isServiceRole) {
      const userClient = createClient(SUPABASE_URL, ANON_KEY, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: { user } } = await userClient.auth.getUser();
      if (!user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { data: roleData } = await service
        .from("user_roles").select("role")
        .eq("user_id", user.id).eq("role", "admin").maybeSingle();
      if (!roleData) {
        return new Response(JSON.stringify({ error: "Admin only" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }


    const body = await req.json().catch(() => ({} as Record<string, unknown>));
    const mode = (body?.mode as string) === "count" ? "count" : "send";

    // Audience éligible : regle d'indexabilite, cf. fonction SQL.
    const { data: profiles, error: pErr } = await service
      .rpc("sitters_awaiting_gallery_photo", { p_limit: RUN_LIMIT * 4 });

    if (pErr) throw pErr;

    const candidates: Candidate[] = (profiles || [])
      .filter((p: any) => typeof p.email === "string" && p.email.length > 0)
      .map((p: any) => ({
        id: p.id as string,
        email: (p.email as string).trim().toLowerCase(),
        first_name: (p.first_name as string | null) ?? null,
      }));

    if (candidates.length === 0) {
      return new Response(JSON.stringify({
        mode,
        count: 0,
        eligible: 0,
        ...(mode === "count" ? { prefsRows: 0 } : {}),
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const emails = candidates.map((c) => c.email);
    const userIds = candidates.map((c) => c.id);

    // Suppression list.
    const suppressedRows: Array<{ email: string }> = [];
    for (const emailBatch of chunk(emails, CHUNK_SIZE)) {
      const { data, error } = await service
        .from("suppressed_emails").select("email").in("email", emailBatch);
      if (error) throw error;
      suppressedRows.push(...(data || []));
    }
    const suppressedSet = new Set(suppressedRows.map((s) => s.email));

    // Opt-out produit.
    const prefs: Array<{ user_id: string; product_emails: boolean | null }> = [];
    for (const userIdBatch of chunk(userIds, CHUNK_SIZE)) {
      const { data, error } = await service
        .from("email_preferences")
        .select("user_id, product_emails")
        .in("user_id", userIdBatch);
      if (error) throw error;
      prefs.push(...(data || []));
    }
    const optedOut = new Set(
      prefs
        .filter((p) => p.product_emails === false)
        .map((p) => p.user_id),
    );

    // Dédup : déjà relancés par ce nudge.
    const alreadySent: Array<{ recipient_email: string }> = [];
    for (const emailBatch of chunk(emails, CHUNK_SIZE)) {
      const { data, error } = await service
        .from("email_send_log")
        .select("recipient_email")
        .eq("template_name", TEMPLATE_NAME)
        .in("recipient_email", emailBatch)
        .in("status", ["sent", "pending", "deferred"]);
      if (error) throw error;
      alreadySent.push(...(data || []));
    }
    const sentSet = new Set(
      alreadySent.map((s) => s.recipient_email.trim().toLowerCase()),
    );

    const targets = candidates
      .filter((c) =>
        !suppressedSet.has(c.email) &&
        !optedOut.has(c.id) &&
        !sentSet.has(c.email)
      )
      .slice(0, RUN_LIMIT);

    if (mode === "count") {
      return new Response(JSON.stringify({
        mode: "count",
        count: targets.length,
        rawCandidates: candidates.length,
        suppressed: suppressedSet.size,
        optedOut: optedOut.size,
        prefsRows: prefs.length,
        alreadySent: sentSet.size,
        sample: targets.slice(0, 5).map((t) => ({ id: t.id, email: t.email })),
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Lot REL5 : ville, portrait et présentation du destinataire, pour la fiche
    // montrée dans l'email. Lecture facultative, l'email part aussi en son absence.
    const fiches = new Map<string, { city: string | null; avatar_url: string | null; bio: string | null }>();
    try {
      for (const idBatch of chunk(targets.map((t) => t.id), 100)) {
        const { data: rows } = await service.from("profiles").select("id, city, avatar_url, bio").in("id", idBatch);
        for (const r of (rows ?? []) as any[]) fiches.set(r.id, { city: r.city ?? null, avatar_url: r.avatar_url ?? null, bio: r.bio ?? null });
      }
    } catch (ficheErr) {
      console.warn("[nudge-sitter-gallery-photo] fiche lookup failed", ficheErr);
    }

    // Mode send.
    let sent = 0;
    let errors = 0;
    const errorDetails: Array<Record<string, unknown>> = [];

    for (const t of targets) {
      try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/send-transactional-email`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SERVICE_KEY}`,
          },
          body: JSON.stringify({
            templateName: TEMPLATE_NAME,
            recipientEmail: t.email,
            idempotencyKey: `nudge-sitter-gallery-photo-${t.id}`,
            templateData: {
              firstName: t.first_name || "",
              city: fiches.get(t.id)?.city ?? null,
              avatarUrl: fiches.get(t.id)?.avatar_url ?? null,
              bio: fiches.get(t.id)?.bio ?? null,
            },
          }),
        });
        if (res.ok) {
          sent += 1;
        } else {
          errors += 1;
          const txt = await res.text();
          errorDetails.push({ email: t.email, status: res.status, body: txt.slice(0, 200) });
        }
      } catch (e) {
        errors += 1;
        errorDetails.push({ email: t.email, error: String(e) });
      }
      await new Promise((r) => setTimeout(r, 50));
    }

    return new Response(JSON.stringify({
      mode: "send",
      total: targets.length,
      sent,
      errors,
      errorDetails: errorDetails.slice(0, 10),
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[nudge-sitter-gallery-photo]", err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
}));
