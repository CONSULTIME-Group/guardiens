import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  asSentence,
  decideIdentityOutcome,
  identityRejectionEmailAllowed,
} from "../_shared/identity-review.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Missing Supabase configuration");
    }

    // Authenticate the caller
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUser = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Use service role client for admin operations
    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Rate limit: max 5 attempts per day
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count: attemptsToday } = await supabaseAdmin
      .from("identity_verification_logs")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", oneDayAgo);

    if ((attemptsToday ?? 0) >= 5) {
      return new Response(
        JSON.stringify({ error: "Vous avez atteint la limite de 5 vérifications par jour. Réessayez demain." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get the user's profile to find the document path
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("identity_document_url, identity_verification_status")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return new Response(JSON.stringify({ error: "Profile not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const docPath = profile.identity_document_url;
    if (!docPath) {
      return new Response(JSON.stringify({ error: "No identity document uploaded" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Download the document from storage
    const { data: fileData, error: downloadError } = await supabaseAdmin.storage
      .from("identity-documents")
      .download(docPath);

    if (downloadError || !fileData) {
      console.error("Download error:", downloadError);
      return new Response(JSON.stringify({ error: "Could not download document" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Convert to base64 for the AI.
    // Parcours par tranches : le spread d'un Uint8Array volumineux dépasse la pile d'appels
    // (RangeError: Maximum call stack size exceeded) dès quelques centaines de kilooctets.
    const arrayBuffer = await fileData.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const CHUNK_SIZE = 8192;
    let binary = "";
    for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
      binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + CHUNK_SIZE)));
    }
    const base64 = btoa(binary);
    const mimeType = fileData.type || "image/jpeg";

    // Call Lovable AI with the image for verification
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3.1-pro-preview",
        messages: [
          {
            role: "system",
            content: `You are an identity document verification assistant. Analyze the submitted image.

Your task:
1. Determine if the image is a valid official identity document (passport, national ID card, driver's license, residence permit).
2. Check authenticity signals (security features visible, not obviously edited/screenshot of a screen).
3. Check that text is legible and a photo is visible.
4. Return a confidence score in [0,1] for your decision.
5. List red flags if any (blurry, edited, photocopy without official stamp, screen capture, partial document, etc.).
6. Read the issue date and the expiry date printed on the document and return them as YYYY-MM-DD in issue_date and expiry_date (empty string if not printed or not legible).

Rules:
- Do NOT try to verify the actual identity of the person. Just verify it's a real, legible ID document.
- Do NOT judge the dates yourself: never mention dates, expiry or validity in rejection_reason or red_flags. The dates are checked by code from issue_date and expiry_date.
- A watermark added by the holder over the image (diagonal or repeated text, a date, a mention such as "copie pour Guardiens" or "document réservé à ...") is a protection recommended by the French administration (service FiligraneFacile). It is NOT a sign of editing or tampering: never list it in red_flags, never set is_valid=false and never lower confidence because of it. Judge the document underneath the watermark. Only when the watermark hides the holder's name, the photo or the document number so that they cannot be read, set is_valid=false with rejection_category "other" and say in French which part is hidden.
- If anything is suspicious, set is_valid=false with a short French reason. A human reviews every refusal, except two cases.
- rejection_category, when is_valid=false: "unreadable" if the image is too blurry, dark, cropped or small to read the document; "not_identity_document" if the image shows something other than an identity document; "other" for any other doubt.
- Respond ONLY via the provided tool.`,
          },
          {
            role: "user",
            content: [
              { type: "image_url", image_url: { url: `data:${mimeType};base64,${base64}` } },
              { type: "text", text: "Vérifiez ce document d'identité." },
            ],
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "verify_document",
              description: "Return the verification result for the identity document",
              parameters: {
                type: "object",
                properties: {
                  is_valid: { type: "boolean", description: "Whether the document is a valid, legible identity document" },
                  document_type: {
                    type: "string",
                    enum: ["passport", "national_id", "drivers_license", "residence_permit", "other", "not_a_document"],
                  },
                  confidence: { type: "number", description: "Confidence score between 0 and 1" },
                  red_flags: { type: "array", items: { type: "string" }, description: "List of issues detected (in French)" },
                  rejection_reason: { type: "string", description: "If rejected, brief French reason, without any date" },
                  rejection_category: {
                    type: "string",
                    enum: ["unreadable", "not_identity_document", "other"],
                    description: "If rejected: unreadable, not_identity_document or other",
                  },
                  issue_date: { type: "string", description: "Issue date printed on the document, YYYY-MM-DD, empty if unknown" },
                  expiry_date: { type: "string", description: "Expiry date printed on the document, YYYY-MM-DD, empty if unknown" },
                },
                required: ["is_valid", "document_type", "confidence"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "verify_document" } },
      }),

    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Service temporairement surchargé, réessayez dans quelques instants." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "Service indisponible, veuillez réessayer plus tard." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await aiResponse.text();
      console.error("AI gateway error:", aiResponse.status, errorText);
      throw new Error(`AI gateway error: ${aiResponse.status}`);
    }

    const aiResult = await aiResponse.json();
    const toolCall = aiResult.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall) {
      console.error("No tool call in AI response:", JSON.stringify(aiResult));
      throw new Error("AI did not return a structured response");
    }

    const verification = JSON.parse(toolCall.function.arguments);
    console.log("Verification result:", JSON.stringify(verification));

    // Lot Y1 (P4-02) : le modèle propose, le code décide. Refus automatique
    // seulement pour un document illisible ou sans rapport avec une pièce
    // d'identité (libellé fixe), revue humaine pour tout autre refus proposé,
    // dates contrôlées par le code (_shared/identity-review.ts).
    const outcome = decideIdentityOutcome(verification);
    const finalStatus = outcome.status;
    const confidence = outcome.confidence;
    const redFlags = outcome.redFlags;

    // Log the verification attempt
    await supabaseAdmin.from("identity_verification_logs").insert({
      user_id: user.id,
      result: finalStatus,
      channel: "auto",
      document_type: outcome.documentType,
      rejection_reason: finalStatus === "rejected" ? outcome.memberReason : outcome.reviewReason,
    });

    // Récupère l'email pour les notifications transactionnelles
    let userEmail: string | null = null;
    try {
      const { data: authUser } = await supabaseAdmin.auth.admin.getUserById(user.id);
      userEmail = authUser?.user?.email ?? null;
    } catch (e) {
      console.warn("Could not fetch user email", e);
    }

    const sendEmail = async (templateName: string, idempotencyKey: string, templateData: Record<string, unknown> = {}) => {
      if (!userEmail) return;
      try {
        const _steRes = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-transactional-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
          body: JSON.stringify({ templateName, recipientEmail: userEmail, idempotencyKey, templateData }),
        });
        const _steTxt1 = _steRes.ok ? '' : await _steRes.text().catch(() => '');
        if (!_steRes.ok) console.error('send-transactional-email failed', _steRes.status, _steTxt1);
      } catch (e) {
        console.error("send-transactional-email failed", { templateName, error: e });
      }
    };

    if (finalStatus === "verified") {
      await supabaseAdmin
        .from("profiles")
        .update({ identity_verified: true, identity_verification_status: "verified" })
        .eq("id", user.id);

      await Promise.allSettled([
        supabaseAdmin.from("notifications").insert({
          user_id: user.id,
          type: "identity_verified",
          title: "Identité vérifiée",
          body: "Votre pièce d'identité a été validée avec succès. Vous avez maintenant accès à toutes les fonctionnalités.",
          link: "/settings?section=security&focus=identity",
        }),
        sendEmail("identity-verified", `identity-verified-${user.id}`),
      ]);
    } else if (finalStatus === "needs_review") {
      await supabaseAdmin
        .from("profiles")
        .update({ identity_verified: false, identity_verification_status: "needs_review" })
        .eq("id", user.id);

      await Promise.allSettled([
        supabaseAdmin.from("notifications").insert({
          user_id: user.id,
          type: "identity_pending",
          title: "Pièce en cours de vérification",
          body: "Votre pièce d'identité est en cours de vérification par l'équipe Guardiens.",
          link: "/settings?section=security&focus=identity",
        }),
        (async () => {
          const { data: existing } = await supabaseAdmin
            .from("admin_signals")
            .select("id")
            .eq("signal_type", "identity_needs_review")
            .eq("entity_id", user.id)
            .is("resolved_at", null)
            .maybeSingle();
          if (existing) return;
          const { error: sigErr } = await supabaseAdmin.from("admin_signals").insert({
            signal_type: "identity_needs_review",
            severity: "warning",
            entity_type: "profile",
            entity_id: user.id,
            metadata: {
              title: outcome.aiProposal === "reject"
                ? "Refus proposé par l'IA, décision de l'équipe attendue"
                : "Dossier d'identité en attente de décision humaine",
              confidence,
              document_type: outcome.documentType,
              ai_proposal: outcome.aiProposal,
              review_reason: outcome.reviewReason,
              date_check: outcome.dateCheck.status,
              red_flags: redFlags,
            },
          });
          if (sigErr) console.error("admin_signals insert failed", sigErr);
        })(),

      ]);
    } else {

      await supabaseAdmin
        .from("profiles")
        .update({ identity_verified: false, identity_verification_status: "rejected" })
        .eq("id", user.id);

      // Libellé fixe, jamais le texte libre du modèle.
      const reason = outcome.memberReason ?? "";
      // Au plus un email de refus par membre et par 24 heures.
      const emailAllowed = await identityRejectionEmailAllowed(supabaseAdmin, userEmail);
      await Promise.allSettled([
        supabaseAdmin.from("notifications").insert({
          user_id: user.id,
          type: "identity_rejected",
          title: "Nouvelle photo de votre pièce attendue",
          body: `${asSentence(reason)} Vous pouvez envoyer un nouveau document depuis vos paramètres.`,
          link: "/settings?section=security&focus=identity",
        }),
        emailAllowed
          ? sendEmail("identity-rejected", `identity-rejected-${user.id}-${Date.now()}`, { reason: asSentence(reason) })
          : Promise.resolve(),
      ]);
    }



    return new Response(
      JSON.stringify({
        verified: finalStatus === "verified",
        status: finalStatus,
        document_type: outcome.documentType,
        confidence,
        // Libellé fixe en cas de refus automatique ; en revue humaine, le
        // membre lit seulement que sa pièce est en cours de vérification.
        rejection_reason: outcome.memberReason,
      }),

      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (e) {
    // Journalisation explicite : nom, message et pile, pour que l'équipe voie l'échec réel.
    const errName = e instanceof Error ? e.name : "UnknownError";
    const errMessage = e instanceof Error ? e.message : String(e);
    console.error("verify-identity failure", JSON.stringify({
      error_name: errName,
      error_message: errMessage,
      stack: e instanceof Error ? e.stack?.slice(0, 1500) : undefined,
    }));
    return new Response(
      JSON.stringify({
        code: "auto_verification_failed",
        error_name: errName,
        error: errMessage,
      }),
      {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
