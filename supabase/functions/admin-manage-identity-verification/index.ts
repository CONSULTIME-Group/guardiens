import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { asSentence, identityRejectionEmailAllowed } from "../_shared/identity-review.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Action = "preview" | "approve" | "reject" | "request_resend" | "revoke" | "remind";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return json({ error: "Non autorisé" }, 401);
    const token = authHeader.replace("Bearer ", "").trim();

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Validation du jeton côté serveur avec la clé service_role
    // (évite les 401 liés à une clé anon obsolète / aux clés de signature).
    const { data: userData, error: userError } = await adminClient.auth.getUser(token);
    const caller = userData?.user;
    if (userError || !caller) {
      console.error("auth.getUser failed", userError?.message);
      return json({ error: "Non autorisé" }, 401);
    }

    const { data: isAdmin, error: roleError } = await adminClient.rpc("has_role", {
      _user_id: caller.id,
      _role: "admin",
    });
    if (roleError) console.error("has_role failed", roleError.message);

    if (!isAdmin) return json({ error: "Accès refusé" }, 403);


    const { action, userId, reason } = await req.json() as { action?: Action; userId?: string; reason?: string };

    if (!action || !userId) return json({ error: "action et userId sont requis" }, 400);

    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("id, first_name, last_name, identity_document_url, identity_selfie_url")
      .eq("id", userId)
      .single();

    if (profileError || !profile) return json({ error: "Profil introuvable" }, 404);

    if (action === "preview") {
      const [docSigned, selfieSigned] = await Promise.all([
        profile.identity_document_url
          ? adminClient.storage.from("identity-documents").createSignedUrl(profile.identity_document_url, 3600)
          : Promise.resolve({ data: null, error: null }),
        profile.identity_selfie_url
          ? adminClient.storage.from("identity-documents").createSignedUrl(profile.identity_selfie_url, 3600)
          : Promise.resolve({ data: null, error: null }),
      ]);

      return json({
        docUrl: docSigned.data?.signedUrl ?? null,
        selfieUrl: selfieSigned.data?.signedUrl ?? null,
      });
    }

    // Referme le signal admin "dossier en attente de décision humaine" dès qu'une décision est prise
    const resolveNeedsReviewSignal = async (uid: string, actionTaken: string) => {
      const { error } = await adminClient
        .from("admin_signals")
        .update({ resolved_at: new Date().toISOString(), action_taken: actionTaken })
        .eq("signal_type", "identity_needs_review")
        .eq("entity_id", uid)
        .is("resolved_at", null);
      if (error) console.error("resolveNeedsReviewSignal failed", error.message);
    };

    // Lot OUT2 : le journal dit qui a décidé.
    const byTeam = { channel: "team", decided_by: caller.id };
    const checkEmail = async (uid: string, kind: string, data: Record<string, unknown> = {}) => {
      const to = await getUserEmail(uid);
      return to ? await sendEmail("member-check-update", to, `member-check-${kind}-${uid}-${Date.now()}`, { kind, firstName: profile.first_name || undefined, ...data }) : false;
    };

    // Helper: récupère l'email de l'utilisateur depuis auth.users
    const getUserEmail = async (uid: string): Promise<string | null> => {
      const { data, error } = await adminClient.auth.admin.getUserById(uid);
      if (error || !data?.user?.email) return null;
      return data.user.email;
    };

    const sendEmail = async (templateName: string, recipientEmail: string, idempotencyKey: string, templateData: Record<string, unknown> = {}) => {
      try {
        const _steRes = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-transactional-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
          body: JSON.stringify({ templateName, recipientEmail, idempotencyKey, templateData }),
        });
        const _steTxt1 = _steRes.ok ? '' : await _steRes.text().catch(() => '');
        if (!_steRes.ok) console.error('send-transactional-email failed', _steRes.status, _steTxt1);
        return _steRes.ok;
      } catch (e) {
        console.error("send-transactional-email failed", { templateName, recipientEmail, error: e });
        return false;
      }
    };

    if (action === "approve") {
      const { error } = await adminClient
        .from("profiles")
        .update({ identity_verified: true, identity_verification_status: "verified" })
        .eq("id", userId);
      if (error) return json({ error: error.message }, 500);

      const email = await getUserEmail(userId);

      await Promise.allSettled([
        adminClient.from("identity_verification_logs").insert({ user_id: userId, result: "verified", ...byTeam }),
        adminClient.from("notifications").insert({
          user_id: userId,
          type: "identity_verified",
          title: "Identité vérifiée",
          body: "Votre identité a été vérifiée. Le badge apparaît maintenant sur votre profil.",
          link: "/profile",
        }),
        email ? sendEmail("identity-verified", email, `identity-verified-${userId}`) : Promise.resolve(),
      ]);

      await resolveNeedsReviewSignal(userId, "approve");

      return json({ success: true });
    }

    if (action === "reject") {
      if (!reason?.trim()) return json({ error: "Motif requis" }, 400);

      // Lot C3 (11/10/2026) : transition atomique. Un dossier déjà refusé
      // n'est ni re-journalisé ni re-notifié : le 29/09/2026, des clics
      // répétés ont produit 9 refus et 9 emails en 16 secondes.
      const { data: updated, error } = await adminClient
        .from("profiles")
        .update({ identity_verified: false, identity_verification_status: "rejected" })
        .eq("id", userId)
        .or("identity_verification_status.is.null,identity_verification_status.neq.rejected")
        .select("id");
      if (error) return json({ error: error.message }, 500);
      if (!updated || updated.length === 0) return json({ success: true, already: "rejected" });

      const email = await getUserEmail(userId);
      // Lot Y1 (P4-02) : au plus un email de refus par membre et par 24 heures,
      // y compris après un nouvel envoi (_shared/identity-review.ts).
      const emailAllowed = email ? await identityRejectionEmailAllowed(adminClient, email) : false;

      await Promise.allSettled([
        adminClient.from("identity_verification_logs").insert({ user_id: userId, result: "rejected", rejection_reason: reason, ...byTeam }),
        adminClient.from("notifications").insert({
          user_id: userId,
          type: "identity_rejected",
          title: "Nouvelle photo de votre pièce attendue",
          body: `Motif : ${asSentence(reason)} Vous pouvez envoyer un nouveau document depuis vos paramètres.`,
          link: "/settings?section=security&focus=identity",
        }),
        email && emailAllowed
          ? sendEmail("identity-rejected", email, `identity-rejected-${userId}-${Date.now()}`, { reason: asSentence(reason) })
          : Promise.resolve(),
      ]);

      await resolveNeedsReviewSignal(userId, "reject");

      return json({ success: true });
    }

    if (action === "request_resend") {
      const { error } = await adminClient
        .from("profiles")
        .update({ identity_verified: false, identity_verification_status: "not_submitted" })
        .eq("id", userId);
      if (error) return json({ error: error.message }, 500);

      await adminClient.from("notifications").insert({
        user_id: userId,
        type: "identity_resend_request",
        title: "Nouveau document demandé",
        body: "Nous avons besoin d'un nouveau document d'identité. Veuillez en soumettre un depuis vos paramètres.",
        link: "/settings",
      });

      const emailed = await checkEmail(userId, "identity_resend");
      await resolveNeedsReviewSignal(userId, "request_resend");

      return json({ success: true, emailed });
    }

    if (action === "revoke") {
      if (!reason?.trim()) return json({ error: "Motif requis" }, 400);

      if (profile.identity_document_url) {
        await adminClient.storage.from("identity-documents").remove([profile.identity_document_url]);
      }
      if (profile.identity_selfie_url) {
        await adminClient.storage.from("identity-documents").remove([profile.identity_selfie_url]);
      }

      // Lot IDN1 : les noms lus partent avec la pièce.
      await adminClient.from("identity_checks").delete().eq("user_id", userId);

      const { error } = await adminClient
        .from("profiles")
        .update({ identity_verified: false, identity_verification_status: "not_submitted", identity_document_url: null, identity_selfie_url: null })
        .eq("id", userId);
      if (error) return json({ error: error.message }, 500);

      await Promise.allSettled([
        adminClient.from("identity_verification_logs").insert({ user_id: userId, result: "rejected", rejection_reason: `Révocation : ${reason}`, ...byTeam }),
        adminClient.from("notifications").insert({
          user_id: userId,
          type: "identity_rejected",
          title: "Badge ID vérifiée retiré",
          body: `Votre badge d'identité vérifiée a été retiré. Raison : ${reason}. Vous pouvez soumettre un nouveau document.`,
          link: "/settings",
        }),
      ]);

      const emailed = await checkEmail(userId, "identity_removed", { message: reason });
      await resolveNeedsReviewSignal(userId, "revoke");

      return json({ success: true, emailed });
    }

    if (action === "remind") {
      const hasDoc = !!profile.identity_document_url;
      const hasSelfie = !!profile.identity_selfie_url;
      const missing = !hasDoc && !hasSelfie
        ? "votre pièce d'identité et votre selfie"
        : !hasDoc
          ? "votre pièce d'identité"
          : !hasSelfie
            ? "votre selfie"
            : null;

      // Dossier complet : la décision revient à l'équipe, le membre n'a rien à faire.
      if (!missing) return json({ error: "Dossier complet : validez ou refusez la pièce." }, 409);
      await adminClient.from("notifications").insert({
        user_id: userId,
        type: "identity_remind_complete",
        title: "Complétez votre vérification d'identité",
        body: `Il manque ${missing} pour finaliser votre vérification. Rendez-vous dans vos paramètres.`,
        link: "/settings?section=security&focus=identity",
      });
      const emailed = await checkEmail(userId, "identity_missing", { missing });
      return json({ success: true, missing, emailed });
    }

    return json({ error: "Action inconnue" }, 400);
  } catch (error) {
    console.error("admin-manage-identity-verification error", error);
    return json({ error: error instanceof Error ? error.message : "Erreur interne" }, 500);
  }
});