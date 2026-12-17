/**
 * video-room (lot VID1, 17/12/2026)
 *
 * Ouvre la salle Daily d'un appel vidéo accepté et rend l'adresse d'entrée
 * du membre. La règle (membre de la conversation, appel accepté, de
 * 10 minutes avant à une heure après le créneau) vit en base :
 * video_call_room_context, lue avec le jeton du membre. La salle est privée,
 * deux personnes au plus, fermée à la fin du créneau plus une heure ; elle
 * n'est créée qu'une fois (video_call_set_room ne pose la salle que si
 * elle manque). Le jeton d'entrée est propre au membre et porte son prénom.
 *
 * Secret attendu : DAILY_API_KEY. Sans lui, réponse 503 video_unavailable.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { dailyRoomName, joinUrl, roomExpiry, ruleReason } from "../_shared/video-room.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const DAILY_API = "https://api.daily.co/v1";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function daily(path: string, key: string, body: unknown) {
  const res = await fetch(`${DAILY_API}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data: data as Record<string, unknown> };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ ok: false, reason: "method" }, 405);

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const DAILY_KEY = Deno.env.get("DAILY_API_KEY") ?? "";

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

    if (!DAILY_KEY) return json({ ok: false, reason: "video_unavailable" }, 503);

    const service = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
    const exp = roomExpiry(ctx.slot_at, ctx.duration_min);
    let roomName: string | null = ctx.room_name ?? null;
    let roomUrl: string | null = ctx.room_url ?? null;

    if (!roomName || !roomUrl) {
      const created = await daily("/rooms", DAILY_KEY, {
        name: dailyRoomName(callId),
        privacy: "private",
        properties: {
          exp,
          eject_at_room_exp: true,
          max_participants: 2,
          enable_prejoin_ui: true,
          enable_chat: false,
          enable_recording: false,
          lang: "fr",
        },
      });
      let name = typeof created.data.name === "string" ? created.data.name : null;
      let url = typeof created.data.url === "string" ? created.data.url : null;
      if (!created.ok || !name || !url) {
        // La salle existe déjà (deux membres au même instant) : on relit la ligne.
        const { data: again } = await service.from("video_calls").select("room_name, room_url").eq("id", callId).maybeSingle();
        name = again?.room_name ?? null;
        url = again?.room_url ?? null;
        if (!name || !url) {
          console.error("[video-room] daily room", created.status, JSON.stringify(created.data).slice(0, 300));
          return json({ ok: false, reason: "video_unavailable" }, 503);
        }
      } else {
        await service.rpc("video_call_set_room", { p_call_id: callId, p_room_name: name, p_room_url: url });
        const { data: stored } = await service.from("video_calls").select("room_name, room_url").eq("id", callId).maybeSingle();
        name = stored?.room_name ?? name;
        url = stored?.room_url ?? url;
      }
      roomName = name;
      roomUrl = url;
    }

    const token = await daily("/meeting-tokens", DAILY_KEY, {
      properties: {
        room_name: roomName,
        user_name: String(ctx.my_first_name ?? "").trim() || "Membre Guardiens",
        exp,
        is_owner: false,
        lang: "fr",
      },
    });
    const value = typeof token.data.token === "string" ? token.data.token : null;
    if (!token.ok || !value) {
      console.error("[video-room] daily token", token.status, JSON.stringify(token.data).slice(0, 300));
      return json({ ok: false, reason: "video_unavailable" }, 503);
    }

    return json({ ok: true, url: joinUrl(roomUrl!, value), other_first_name: ctx.other_first_name ?? null, slot_at: ctx.slot_at });
  } catch (e) {
    console.error("[video-room]", e instanceof Error ? e.message : String(e));
    return json({ ok: false, reason: "error" }, 500);
  }
});
