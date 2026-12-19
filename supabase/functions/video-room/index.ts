/**
 * video-room (lot VID1, 17/12/2026 ; salle Jitsi depuis VID2, 19/12/2026)
 *
 * Rend l'adresse d'entrée d'un appel vidéo accepté. La règle (membre de la
 * conversation, appel accepté, de 10 minutes avant à une heure après le
 * créneau) vit en base : video_call_room_context, lue avec le jeton du
 * membre. La salle est une salle meet.jit.si au nom propre à l'appel
 * (jitsiRoomName), posée une seule fois dans video_calls
 * (video_call_set_room). Aucun secret : le service de visio demande une
 * connexion Google, GitHub ou Facebook à la première personne qui ouvre la
 * salle, l'autre entre ensuite directement.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { jitsiRoomName, jitsiRoomUrl, joinUrl, ruleReason } from "../_shared/video-room.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ ok: false, reason: "method" }, 405);

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const auth = req.headers.get("Authorization") ?? "";
    if (!/^Bearer\s+\S+/i.test(auth)) return json({ ok: false, reason: "unauthenticated" }, 401);

    const body = await req.json().catch(() => ({}));
    const callId = typeof body?.call_id === "string" ? body.call_id.trim() : "";
    if (!UUID_RE.test(callId)) return json({ ok: false, reason: "bad_request" }, 400);

    const asMember = createClient(SUPABASE_URL, ANON_KEY, {
      auth: { persistSession: false },
      global: { headers: { Authorization: auth } },
    });
    const { data: rows, error: ctxError } = await asMember.rpc("video_call_room_context", { p_call_id: callId });
    if (ctxError) {
      const reason = ruleReason(ctxError.message);
      if (reason) return json({ ok: false, reason }, 409);
      console.error("[video-room] context", ctxError.message);
      return json({ ok: false, reason: "error" }, 500);
    }
    const ctx = Array.isArray(rows) ? rows[0] : rows;
    if (!ctx) return json({ ok: false, reason: "not_participant" }, 409);

    // La salle ne dépend d'aucun service : son nom se déduit de l'appel. La base la garde une fois.
    let roomName: string = ctx.room_name ?? "";
    let roomUrl: string = ctx.room_url ?? "";
    if (!roomName || !roomUrl) {
      roomName = jitsiRoomName(callId);
      roomUrl = jitsiRoomUrl(roomName);
      const service = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
      const { error: setError } = await service.rpc("video_call_set_room", { p_call_id: callId, p_room_name: roomName, p_room_url: roomUrl });
      // Un échec d'écriture n'empêche pas l'appel : l'adresse se déduit toujours de l'identifiant.
      if (setError) console.error("[video-room] set_room", setError.message);
    }

    return json({
      ok: true,
      url: joinUrl(roomUrl, String(ctx.my_first_name ?? "")),
      other_first_name: ctx.other_first_name ?? null,
      slot_at: ctx.slot_at,
    });
  } catch (e) {
    console.error("[video-room]", e instanceof Error ? e.message : String(e));
    return json({ ok: false, reason: "error" }, 500);
  }
});
