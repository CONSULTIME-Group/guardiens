/**
 * send-mass-email-proximity : envoi ciblé d'une annonce d'entraide de proximité.
 *
 * Deux modes :
 *  - "preview" : renvoie la liste des destinataires (prénom, ville, distance km, email)
 *  - "send"    : envoie un email personnalisé par destinataire (jamais de CC groupé)
 *
 * Ciblage : profils avec latitude/longitude non nuls dans un rayon (km) autour de
 * la mission (fallback : coordonnées du profil auteur), en excluant :
 *  - l'auteur de la mission
 *  - les emails supprimés (suppressed_emails)
 *  - les opt-out product (email_preferences.product_emails = false)
 *  - les membres qui ont coupé « nouveaux besoins d'entraide » (new_mission_digest)
 *  - les personnes bloquées par l'auteur, ou qui l'ont bloqué
 *
 * Lot ENT8 : hors projets, seules les personnes prêtes à aider dans leur propre
 * rayon (mission_helpers_left, 30 km au plus) reçoivent le besoin.
 *
 * Autres exclusions :
 *  - les comptes non actifs (account_status <> 'active')
 *  - les emails vides / doublons
 *
 * Traçage : ligne dans mass_emails + une ligne par destinataire dans mass_email_sends
 * (segment = "proximity", filters = { mission_id, radius_km }).
 *
 * Sécurité : admin uniquement (user_roles.role = 'admin'). Aucun envoi automatique :
 * ce endpoint n'agit que sur appel explicite (mode="send") de l'admin.
 */
import { massOpenPixelHtml, withOpenPixel } from "../_shared/open-pixel.ts";
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { isAccountBlockedForMarketing } from "../_shared/account-email-block.ts";
import { resendFetch } from "../_shared/resend-guard.ts";
import { SENDER_FROM, REPLY_TO_ADDRESS } from "../_shared/sender-address.ts";
import { expectedCountMismatch } from "../_shared/mass-email-dedupe.ts";
import { proximityBlockReason, type DiffusableMission } from "../_shared/mission-diffusion-guard.ts";
import {
  buildSubject,
  ctaLabel as ctaLabelFor,
  deliverProximity,
  loadProximityHistory,
  missionKind,
  missionUrl as missionUrlFor,
  splitByHistory,
  type MissionKind,
} from "./logic.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const CATEGORY_LABEL: Record<string, string> = {
  walk: "Promenade", visit: "Visite à domicile", feeding: "Repas / gamelle",
  transport: "Transport", vet: "Visite vétérinaire", house: "Coup de main maison",
  animals: "Animaux", garden: "Jardin", errand: "Courses", tech: "Technique",
  company: "Compagnie", other: "Coup de main", projet: "Projet participatif",
};

function fmtDateFr(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

function buildHtml(params: {
  recipientFirstName: string;
  authorFirstName: string;
  missionTitle: string;
  missionExcerpt: string;
  missionUrl: string;
  subject: string;
  missionType: MissionKind;
  missionCity: string;
  missionCategory: string | null;
  missionDateNeeded: string | null;
  missionPhotoUrl: string | null;
}): string {
  const {
    recipientFirstName,
    authorFirstName,
    missionTitle,
    missionExcerpt,
    missionUrl,
    subject,
    missionType,
    missionCity,
    missionCategory,
    missionDateNeeded,
    missionPhotoUrl,
  } = params;
  const greeting = recipientFirstName ? `Bonjour ${escapeHtml(recipientFirstName)},` : "Bonjour,";
  const author = escapeHtml(authorFirstName || "un membre du coin");
  const title = escapeHtml(missionTitle);
  const url = escapeHtml(missionUrl);
  const excerptHtml = missionExcerpt
    ? `<p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#555;font-style:italic">${escapeHtml(missionExcerpt)}</p>`
    : "";
  const isProjet = missionType === "projet";
  const leadLine = isProjet
    ? "Sur Guardiens, il n'y a pas que la garde de maison. Il y a aussi des projets à réaliser ensemble."
    : "Sur Guardiens, il n'y a pas que la garde de maison. Il y a aussi l'entraide, gratuite, entre gens du coin.";
  const introLine = isProjet
    ? `Près de chez vous, ${author} a publié un projet ouvert à la participation.`
    : missionType === "offre"
      ? `En ce moment, tout près de vous, ${author} propose son aide.`
      : `En ce moment, tout près de vous, ${author} cherche un coup de main.`;
  const ctaLabel = ctaLabelFor(missionType);
  const closingLine = isProjet
    ? "La date, le lieu et la façon de participer sont précisés sur la fiche du projet."
    : missionType === "offre"
      ? "C'est aussi ça, Guardiens : des gens du coin qui donnent de leur temps, sans rien attendre en retour."
      : "C'est aussi ça, Guardiens : des gens du coin qui se rendent service, sans rien attendre en retour.";

  const catLabel = missionCategory ? (CATEGORY_LABEL[missionCategory] ?? missionCategory) : "";
  const dateLabel = fmtDateFr(missionDateNeeded);
  const metaBits: string[] = [];
  if (missionCity) metaBits.push(escapeHtml(missionCity));
  if (catLabel) metaBits.push(escapeHtml(catLabel));
  if (dateLabel) metaBits.push(`pour le ${escapeHtml(dateLabel)}`);
  const metaLine = metaBits.length > 0
    ? `<p style="margin:0 0 8px;font-size:13px;color:#5b5b5b">${metaBits.join(' &middot; ')}</p>`
    : "";
  const photoHtml = missionPhotoUrl
    ? `<img src="${escapeHtml(missionPhotoUrl)}" alt="" width="520" style="display:block;width:100%;max-width:520px;height:auto;border:0;border-radius:10px;margin:0 0 12px"/>`
    : "";
  const cardHtml = `
<div style="background:#FAF9F6;border:1px solid #E7E5E0;border-radius:12px;padding:16px;margin:8px 0 18px">
  ${photoHtml}
  <p style="margin:0 0 6px;font-size:16px;line-height:1.35;color:#1a1a1a;font-weight:700">${title}</p>
  ${metaLine}
  ${excerptHtml}
  <a href="${url}" style="display:inline-block;margin-top:4px;padding:10px 20px;background:#2C6E49;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px">${escapeHtml(ctaLabel)}</a>
</div>`;

  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background-color:#FAF9F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF9F6;padding:32px 16px">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.04)">
<tr><td style="padding:0;background:linear-gradient(135deg,#2C6E49 0%,#3a8a5d 100%);height:6px;line-height:6px;font-size:0">&nbsp;</td></tr>
<tr><td style="padding:32px 40px 8px;text-align:center;background-color:#ffffff">
<img src="https://guardiens.fr/logo-guardiens.png" alt="Guardiens" width="120" style="display:block;margin:0 auto;height:auto"/>
</td></tr>
<tr><td style="padding:24px 40px 8px">
<h1 style="margin:0 0 20px;font-size:22px;line-height:1.35;color:#1a1a1a;font-weight:700">${escapeHtml(subject)}</h1>
<p style="margin:0 0 14px;font-size:15px;line-height:1.7;color:#3a3a3a">${greeting}</p>
<p style="margin:0 0 14px;font-size:15px;line-height:1.7;color:#3a3a3a">${leadLine}</p>
<p style="margin:0 0 8px;font-size:15px;line-height:1.7;color:#3a3a3a">${introLine}</p>
${cardHtml}
</td></tr>
<tr><td style="padding:0 40px 8px">
<p style="margin:0 0 14px;font-size:15px;line-height:1.7;color:#3a3a3a">${closingLine}</p>
<p style="margin:0 0 4px;font-size:15px;line-height:1.7;color:#3a3a3a">À bientôt,</p>
<p style="margin:0 0 14px;font-size:15px;line-height:1.7;color:#3a3a3a">L'équipe Guardiens</p>
</td></tr>
<tr><td style="padding:24px 40px 32px"></td></tr>
<tr><td style="padding:20px 40px;border-top:1px solid #eee;background-color:#FAF9F6;text-align:center">
<p style="margin:0 0 6px;font-size:13px;color:#555;font-weight:600">Guardiens</p>
<p style="margin:0;font-size:12px;color:#888;line-height:1.6">L'entraide locale entre propriétaires et gardiens d'animaux.</p>
<p style="margin:14px 0 0;font-size:11px;color:#aaa">
<a href="https://guardiens.fr" style="color:#aaa;text-decoration:none">guardiens.fr</a>
&nbsp;·&nbsp;
<a href="https://guardiens.fr/unsubscribe" style="color:#aaa;text-decoration:underline">Se désinscrire</a>
</p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function buildExcerpt(desc: string | null | undefined, maxLen = 220): string {
  const clean = (desc ?? "").toString().replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen - 3).trimEnd() + "...";
}

interface Recipient {
  user_id: string;
  first_name: string;
  city: string;
  email: string;
  distance_km: number;
}

async function computeRecipients(
  // deno-lint-ignore no-explicit-any
  serviceClient: SupabaseClient<any, any, any>,
  missionId: string,
  radiusKm: number,
): Promise<{
  mission: {
    id: string;
    title: string;
    description: string | null;
    mission_type: "besoin" | "offre";
    slug: string | null;
    category: string | null;
    user_id: string;
    latitude: number | null;
    longitude: number | null;
  };
  authorFirstName: string;
  centerLat: number;
  centerLon: number;
  recipients: Recipient[];
}> {
  const { data: mission, error: mErr } = await serviceClient
    .from("small_missions")
    .select("id, slug, title, description, mission_type, user_id, latitude, longitude, city, category, date_needed, photos")
    .eq("id", missionId)
    .maybeSingle();
  if (mErr || !mission) throw new Error(`Mission introuvable (${missionId})`);

  const { data: author, error: aErr } = await serviceClient
    .from("profiles")
    .select("id, first_name, latitude, longitude")
    .eq("id", (mission as any).user_id)
    .maybeSingle();
  if (aErr || !author) throw new Error("Auteur introuvable pour cette mission");

  const centerLat =
    ((mission as any).latitude as number | null) ?? ((author as any).latitude as number | null);
  const centerLon =
    ((mission as any).longitude as number | null) ?? ((author as any).longitude as number | null);
  if (centerLat == null || centerLon == null) {
    throw new Error("Aucune coordonnée disponible (ni sur la mission, ni sur l'auteur)");
  }

  // Pré-filtre bounding box pour limiter le volume DB (approx).
  const latDelta = radiusKm / 111;
  const lonDelta = radiusKm / (111 * Math.cos((centerLat * Math.PI) / 180) || 1);

  const all: Recipient[] = [];
  const PAGE = 1000;
  let from = 0;
  while (true) {
    const { data, error } = await serviceClient
      .from("profiles")
      .select("id, first_name, email, city, latitude, longitude, account_status, suspended_at, suspended_until")
      .not("latitude", "is", null)
      .not("longitude", "is", null)
      .gte("latitude", centerLat - latDelta)
      .lte("latitude", centerLat + latDelta)
      .gte("longitude", centerLon - lonDelta)
      .lte("longitude", centerLon + lonDelta)
      .range(from, from + PAGE - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;
    for (const p of data as any[]) {
      if (!p.email) continue;
      // Lot W0 (point 7) : compte inactif ou suspendu, jamais destinataire.
      if (isAccountBlockedForMarketing(p)) continue;
      if (p.id === (mission as any).user_id) continue;
      const d = haversineKm(centerLat, centerLon, Number(p.latitude), Number(p.longitude));
      if (d <= radiusKm) {
        all.push({
          user_id: p.id,
          first_name: p.first_name || "",
          city: p.city || "",
          email: String(p.email).trim(),
          distance_km: Math.round(d * 10) / 10,
        });
      }
    }
    if (data.length < PAGE) break;
    from += PAGE;
  }

  // Opt-out product
  const ids = all.map((r) => r.user_id);
  const optedOut = new Set<string>();
  if (ids.length > 0) {
    const CHUNK = 150;
    for (let i = 0; i < ids.length; i += CHUNK) {
      const { data: prefs, error: prefErr } = await serviceClient
        .from("email_preferences")
        .select("user_id, product_emails, new_mission_digest")
        .in("user_id", ids.slice(i, i + CHUNK));
      if (prefErr) throw new Error(`préférences illisibles : ${prefErr.message}`);
      for (const p of (prefs || []) as any[]) {
        if (p.product_emails === false || p.new_mission_digest === false) optedOut.add(p.user_id);
      }
    }
  }

  // Lot ENT8 : blocages dans les deux sens, puis, hors projets, les seules
  // personnes prêtes à aider. Une lecture en échec bloque l'envoi.
  const authorId = (mission as any).user_id as string;
  const { data: blocks, error: blockErr } = await serviceClient
    .from("blocked_users")
    .select("blocker_id, blocked_id")
    .or(`blocker_id.eq.${authorId},blocked_id.eq.${authorId}`);
  if (blockErr) throw new Error(`blocages illisibles : ${blockErr.message}`);
  for (const b of (blocks || []) as any[]) optedOut.add(b.blocker_id === authorId ? b.blocked_id : b.blocker_id);
  let ready: Set<string> | null = null;
  if (missionKind(mission as any) !== "projet") {
    const { data: helpers, error: helpErr } = await serviceClient.rpc("mission_helpers_left", { p_mission_id: missionId });
    if (helpErr || !Array.isArray(helpers)) throw new Error(`personnes prêtes à aider illisibles : ${helpErr?.message ?? "réponse vide"}`);
    ready = new Set((helpers as any[]).map((h) => h.helper_id as string));
  }

  // Suppressed emails (bounces / plaintes)
  const emailsLower = new Set(all.map((r) => r.email.toLowerCase()));
  const suppressed = new Set<string>();
  if (emailsLower.size > 0) {
    const list = [...emailsLower];
    const CHUNK = 150;
    for (let i = 0; i < list.length; i += CHUNK) {
      const { data: sups, error: supErr } = await serviceClient
        .from("suppressed_emails")
        .select("email")
        .in("email", list.slice(i, i + CHUNK));
      if (supErr) throw new Error(`suppressions illisibles : ${supErr.message}`);
      for (const s of (sups || []) as any[]) {
        if (s.email) suppressed.add(String(s.email).toLowerCase());
      }
    }
  }

  // Dédup par email + application des exclusions
  const seenEmail = new Set<string>();
  const filtered: Recipient[] = [];
  for (const r of all.sort((a, b) => a.distance_km - b.distance_km)) {
    const key = r.email.toLowerCase();
    if (seenEmail.has(key)) continue;
    if (suppressed.has(key)) continue;
    if (optedOut.has(r.user_id)) continue;
    if (ready && !ready.has(r.user_id)) continue;
    seenEmail.add(key);
    filtered.push(r);
  }

  return {
    mission: mission as any,
    authorFirstName: (author as any).first_name || "",
    centerLat,
    centerLon,
    recipients: filtered,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userErr } = await userClient.auth.getUser();
    if (userErr || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const serviceClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: roleData } = await serviceClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleData) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const payload = await req.json();
    const mode: unknown = payload.mode ?? "preview";
    // Lot ENT8 : un mode inconnu est refusé, il partait en envoi.
    if (mode !== "preview" && mode !== "send") {
      return new Response(JSON.stringify({ error: "Mode inconnu" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const missionId: string = payload.mission_id;
    const radiusKm: number = Math.max(1, Math.min(500, Number(payload.radius_km) || 50));
    if (!missionId) {
      return new Response(JSON.stringify({ error: "mission_id requis" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Garde-fou (audit du 10/10/2026) : AVANT tout calcul de destinataires,
    // aperçu compris, une publication close, masquée ou périmée est refusée.
    const { data: state, error: stateErr } = await serviceClient
      .from("small_missions")
      .select("status, mission_type, hidden_by, hidden_at, moderation_hidden_at, closed_at, date_needed, end_date")
      .eq("id", missionId)
      .maybeSingle();
    if (stateErr || !state) {
      return new Response(JSON.stringify({ error: "Mission introuvable" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const blocked = proximityBlockReason(state as DiffusableMission);
    if (blocked) {
      return new Response(JSON.stringify({ error: blocked, blocked: true }), {
        status: 409,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { mission, authorFirstName, recipients } = await computeRecipients(
      serviceClient,
      missionId,
      radiusKm,
    );

    const missionType = missionKind(mission as any);
    const subject = buildSubject(authorFirstName, missionType, mission.title);
    const excerpt = buildExcerpt((mission as any).description);
    const missionUrl = missionUrlFor(mission as any);
    const ctaLabel = ctaLabelFor(missionType);

    // Historique inter-campagnes : partagé par l'aperçu et l'envoi. Une erreur
    // de lecture lève et bloque tout (catch global, 500).
    const history = await loadProximityHistory(serviceClient, missionId);
    const { fresh, already } = splitByHistory(recipients, history);

    if (mode === "preview") {
      // Limite l'aperçu pour rester léger côté UI.
      const PREVIEW_LIMIT = 500;
      return new Response(
        JSON.stringify({
          count: fresh.length,
          already_notified: already.length,
          author_first_name: authorFirstName,
          mission: {
            id: mission.id,
            title: mission.title,
            mission_type: missionType,
            excerpt,
            url: missionUrl,
          },
          subject,
          recipients: fresh.slice(0, PREVIEW_LIMIT).map((r) => ({
            first_name: r.first_name,
            city: r.city,
            distance_km: r.distance_km,
          })),
          truncated: fresh.length > PREVIEW_LIMIT,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Mode SEND
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");
    if (expectedCountMismatch(payload.expected_count, fresh.length)) {
      return new Response(JSON.stringify({
        error: `Le nombre de nouveaux destinataires a changé (${fresh.length}). Relancez l'aperçu.`,
        count: fresh.length,
      }), { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (fresh.length === 0) {
      return new Response(JSON.stringify({
        error: "Aucun nouveau destinataire : tout le monde dans ce rayon a déjà été prévenu.",
        already_notified: already.length,
      }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Log de campagne
    const { data: campaign, error: campErr } = await serviceClient
      .from("mass_emails")
      .insert({
        segment: "proximity",
        filters: { mission_id: missionId, radius_km: radiusKm, mission_type: missionType } as any,
        subject,
        body: `Annonce ${missionType === "projet" ? "projet" : `d'entraide (${missionType})`} (${mission.title}) à ${radiusKm} km, auteur ${authorFirstName}`,
        cta_label: ctaLabel,
        cta_url: missionUrl,
        recipients_count: 0,
        status: "sending",
        sent_by: user.id,
      })
      .select("id")
      .single();
    if (campErr || !campaign) {
      throw new Error(`Failed to create campaign row: ${campErr?.message}`);
    }
    const campaignId = campaign.id as string;
    const photo = Array.isArray((mission as any).photos) && typeof (mission as any).photos[0] === "string" && (mission as any).photos[0]
      ? (mission as any).photos[0] : null;

    const report = await deliverProximity({
      db: serviceClient,
      sendBatch: async (emails, idempotencyKey) => {
        try {
          const res = await resendFetch("https://api.resend.com/emails/batch", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${RESEND_API_KEY}`,
              "Idempotency-Key": idempotencyKey,
            },
            body: JSON.stringify(emails),
          }, { functionName: "send-mass-email-proximity" });
          return { status: res.status, body: await res.text() };
        } catch (e) {
          console.error("Proximity batch error:", e);
          return { status: null, body: String(e) };
        }
      },
    }, {
      missionId,
      campaignId,
      recipients: fresh,
      buildEmail: (r) => ({
        from: SENDER_FROM,
        reply_to: REPLY_TO_ADDRESS,
        to: [r.email],
        subject,
        html: withOpenPixel(buildHtml({
          recipientFirstName: r.first_name,
          authorFirstName,
          missionTitle: mission.title,
          missionExcerpt: excerpt,
          missionUrl,
          subject,
          missionType,
          missionCity: (mission as any).city || "",
          missionCategory: (mission as any).category || null,
          missionDateNeeded: (mission as any).date_needed || null,
          missionPhotoUrl: photo,
        }), massOpenPixelHtml(SUPABASE_URL, campaignId, { userId: r.user_id })),
        tracking: { opens: false, clicks: true },
        tags: [
          { name: "campaign_id", value: campaignId },
          { name: "campaign_type", value: "proximity" },
        ],
      }),
    });
    const sent = report.sent;
    const errors = report.failed + report.uncertain + report.blocked + report.journalFailed + report.finishFailed;

    const { error: updErr } = await serviceClient
      .from("mass_emails")
      .update({
        recipients_count: sent,
        status: report.needsReconciliation || (errors > 0 && sent === 0) ? "error" : "sent",
      })
      .eq("id", campaignId);
    if (updErr) console.error("mass_emails update error:", updErr);

    return new Response(JSON.stringify({
      ...report, sent, errors, campaign_update_failed: !!updErr,
      campaign_id: campaignId, already_notified: already.length,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("send-mass-email-proximity error:", err);
    return new Response(JSON.stringify({ error: String((err as Error).message || err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
