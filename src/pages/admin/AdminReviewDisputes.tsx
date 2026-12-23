import { adminLabel } from "@/lib/admin/labels";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useEffect, useState } from "react";
import { refreshAdminBadges } from "@/hooks/useAdminBadges";
import Head from "@/components/seo/Head";
import { supabase } from "@/integrations/supabase/client";
import { ErrorState } from "@/components/admin/ui";
import { reportAdminReadError } from "@/lib/admin/readError";
import { useAdmin } from "@/hooks/useAdmin";
import { Navigate } from "@/lib/router-compat";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Loader2, AlertTriangle, CheckCircle2, XCircle, Clock, Star } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";
import { findModerationRule } from "../../../supabase/functions/_shared/moderation-rules.ts";
import StarRating from "@/components/reviews/StarRating";
import { avatarImageUrl } from "@/lib/storageImage";
import { sendTransactionalEmail } from "@/lib/sendTransactionalEmail";

type DisputeStatus = "pending" | "accepted" | "rejected";

interface DisputeRow {
  id: string;
  review_id: string;
  disputer_id: string;
  category: string;
  reason: string;
  status: DisputeStatus;
  admin_note: string | null;
  resolved_at: string | null;
  created_at: string;
  review?: any;
  disputer?: { first_name: string | null; avatar_url: string | null };
  reviewer?: { first_name: string | null; avatar_url: string | null };
}

const CATEGORY_LABELS: Record<string, string> = {
  faux: "Avis manifestement faux",
  diffamation: "Diffamation / injures",
  inapproprie: "Contenu inapproprié",
  erreur_identite: "Erreur d'identité",
  autre: "Autre",
};

const STATUS_META: Record<DisputeStatus, { label: string; icon: any; cls: string }> = {
  pending: { label: "En attente", icon: Clock, cls: "bg-warning/10 text-warning border-warning/20" },
  accepted: { label: "Acceptée", icon: CheckCircle2, cls: "bg-success/10 text-success border-success/20" },
  rejected: { label: "Refusée", icon: XCircle, cls: "bg-muted text-muted-foreground border-border" },
};

const AdminReviewDisputes = () => {
  const { isAdmin, loading: adminLoading } = useAdmin();
  const [disputes, setDisputes] = useState<DisputeRow[]>([]);
  const [loading, setLoading] = useState(true);
  // Lot ADM16 (lot C CT1) : lecture en échec dite, jamais « Aucune contestation ».
  const [loadError, setLoadError] = useState(false);
  const [tab, setTab] = useState<DisputeStatus>("pending");
  const [resolveTarget, setResolveTarget] = useState<{ dispute: DisputeRow; action: "accepted" | "rejected" } | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [memberMessage, setMemberMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data: dispData, error } = await supabase
      .from("review_disputes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      reportAdminReadError("Contestations : liste", error);
      setLoadError(true);
      setLoading(false);
      return;
    }

    const reviewIds = [...new Set((dispData || []).map((d) => d.review_id))];
    const userIds = [...new Set((dispData || []).map((d) => d.disputer_id))];

    const [revRes, profRes] = await Promise.all([
      reviewIds.length
        ? supabase.from("reviews").select("*").in("id", reviewIds)
        : Promise.resolve({ data: [] as any[] }),
      userIds.length
        ? supabase.from("public_profiles").select("id, first_name, avatar_url").in("id", userIds)
        : Promise.resolve({ data: [] as any[] }),
    ]);

    // Les avis sont lus pour chaque carte : sans eux, rien n'est tranchable.
    if ((revRes as { error?: unknown }).error) {
      reportAdminReadError("Contestations : avis", (revRes as { error?: unknown }).error);
      setLoadError(true);
      setLoading(false);
      return;
    }
    setLoadError(false);
    const reviewMap = new Map((revRes.data || []).map((r: any) => [r.id, r]));
    const profMap = new Map((profRes.data || []).map((p: any) => [p.id, p]));

    // Hydrater aussi le reviewer
    const reviewerIds = [...new Set((revRes.data || []).map((r: any) => r.reviewer_id).filter(Boolean))];
    const { data: reviewerProfs } = reviewerIds.length
      ? await supabase.from("public_profiles").select("id, first_name, avatar_url").in("id", reviewerIds)
      : { data: [] as any[] };
    const reviewerMap = new Map((reviewerProfs || []).map((p: any) => [p.id, p]));

    const enriched: DisputeRow[] = (dispData || []).map((d: any) => {
      const rev = reviewMap.get(d.review_id);
      return {
        ...d,
        review: rev,
        disputer: profMap.get(d.disputer_id),
        reviewer: rev ? reviewerMap.get(rev.reviewer_id) : undefined,
      };
    });

    setDisputes(enriched);
    setLoading(false);
  };

  useEffect(() => {
    if (isAdmin) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const handleResolve = async () => {
    if (!resolveTarget) return;
    setSubmitting(true);
    const { error } = await supabase.rpc("resolve_review_dispute_v2", {
      p_dispute_id: resolveTarget.dispute.id,
      p_decision: resolveTarget.action,
      p_admin_note: adminNote.trim() || undefined,
      p_member_message: memberMessage.trim() || undefined,
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message || "Erreur lors de la résolution");
      return;
    }
    refreshAdminBadges();

    // Notification email au contestataire (best-effort)
    try {
      const disputerId = resolveTarget.dispute.disputer_id;
      const { data: recipientEmail } = await supabase.rpc("admin_get_user_email", { p_user_id: disputerId });
      if (recipientEmail) {
        await supabase.functions.invoke("send-transactional-email", {
          body: {
            templateName: "dispute-resolved",
            recipientEmail,
            idempotencyKey: `dispute-resolved-${resolveTarget.dispute.id}-${resolveTarget.action}`,
            templateData: {
              firstName: resolveTarget.dispute.disputer?.first_name || undefined,
              decision: resolveTarget.action,
              category: resolveTarget.dispute.category,
              // Lot A9 : seul le message au membre part, la note interne reste interne.
              memberMessage: memberMessage.trim() || undefined,
            },
          },
        });
      }
    } catch (e) {
      console.error("[dispute-resolved] email send failed", e);
    }

    // Lot OUT2 : l'avis retiré, son auteur l'apprend aussi (CGU 14.5).
    if (resolveTarget.action === "accepted" && resolveTarget.dispute.review?.reviewer_id) {
      const sent = await sendTransactionalEmail({
        templateName: "moderation-decision",
        recipientUserId: resolveTarget.dispute.review.reviewer_id,
        idempotencyKey: `dispute-review-hidden-${resolveTarget.dispute.id}`,
        templateData: {
          firstName: resolveTarget.dispute.reviewer?.first_name || undefined, action: "hide", targetType: "review", origin: "report", automated: "none",
          facts: `La personne concernée a contesté cet avis au motif « ${CATEGORY_LABELS[resolveTarget.dispute.category] || adminLabel(resolveTarget.dispute.category)} ».`,
          // Règle citée seulement quand le motif la désigne.
          ruleStatement: ["faux", "diffamation", "inapproprie"].includes(resolveTarget.dispute.category) ? findModerationRule("cgu-10-contenu")?.statement : undefined,
        },
      });
      if (!sent.success) toast.warning("L'email à l'auteur de l'avis reste à envoyer.");
    }

    toast.success(
      resolveTarget.action === "accepted"
        ? "Contestation acceptée : l'avis est retiré du profil"
        : "Contestation refusée : l'avis reste en ligne"
    );
    setResolveTarget(null);
    setAdminNote("");
    setMemberMessage("");
    load();
  };

  if (adminLoading) {
    return (
      <div className="p-8 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  const filtered = disputes.filter((d) => d.status === tab);
  const counts = {
    pending: disputes.filter((d) => d.status === "pending").length,
    accepted: disputes.filter((d) => d.status === "accepted").length,
    rejected: disputes.filter((d) => d.status === "rejected").length,
  };

  return (
    <div className="space-y-6">
      <Head>
        <title>Contestations d'avis, Admin Guardiens</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>

      <AdminPageHeader
        title="Contestations"
        description="Examinez les demandes de retrait d'avis soumises par les membres."
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as DisputeStatus)}>
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="pending">En attente ({loadError ? "?" : counts.pending})</TabsTrigger>
          <TabsTrigger value="accepted">Acceptées ({loadError ? "?" : counts.accepted})</TabsTrigger>
          <TabsTrigger value="rejected">Refusées ({loadError ? "?" : counts.rejected})</TabsTrigger>
        </TabsList>

        <TabsContent value={tab}>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : loadError ? (
            <ErrorState detail="Les contestations n'ont pas pu être lues." onRetry={() => void load()} />
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-8 text-center">
              <p className="text-sm text-muted-foreground">Aucune contestation {STATUS_META[tab].label.toLowerCase()}.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((d) => (
                <DisputeCard
                  key={d.id}
                  dispute={d}
                  onResolve={(action) => {
                    setAdminNote(d.admin_note || "");
                    setMemberMessage("");
                    setResolveTarget({ dispute: d, action });
                  }}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialog de résolution */}
      <Dialog open={!!resolveTarget} onOpenChange={(o) => !o && setResolveTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {resolveTarget?.action === "accepted" ? "Accepter la contestation" : "Refuser la contestation"}
            </DialogTitle>
            <DialogDescription>
              {resolveTarget?.action === "accepted"
                ? "L'avis est retiré du profil public dès la confirmation. Le membre reçoit une notification et un email."
                : "L'avis reste en ligne. Le membre reçoit une notification et un email."}
            </DialogDescription>
          </DialogHeader>

          <div className="py-2 space-y-4">
            <div>
            <label htmlFor="dispute-member-message" className="text-sm font-medium mb-1.5 block">
              Message au membre (envoyé par email)
            </label>
            <Textarea
              id="dispute-member-message"
              placeholder="Le texte que le membre lira dans l'email."
              value={memberMessage}
              onChange={(e) => setMemberMessage(e.target.value)}
              rows={3}
              maxLength={2000}
              className="resize-none"
            />
            </div>
            <div>
            <label htmlFor="dispute-admin-note" className="text-sm font-medium mb-1.5 block">
              Note interne (jamais envoyée)
            </label>
            <Textarea
              id="dispute-admin-note"
              placeholder="Justification, contexte ou décision motivée…"
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              rows={4}
              className="resize-none"
            />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setResolveTarget(null)} disabled={submitting}>
              Annuler
            </Button>
            <Button
              onClick={handleResolve}
              disabled={submitting}
              variant={resolveTarget?.action === "accepted" ? "default" : "destructive"}
            >
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {resolveTarget?.action === "accepted" ? "Confirmer l'acceptation" : "Confirmer le refus"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const DisputeCard = ({
  dispute,
  onResolve,
}: {
  dispute: DisputeRow;
  onResolve: (action: "accepted" | "rejected") => void;
}) => {
  const meta = STATUS_META[dispute.status];
  const StatusIcon = meta.icon;
  const r = dispute.review;

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Soumise le {format(new Date(dispute.created_at), "d MMM yyyy 'à' HH:mm", { locale: fr })}</span>
        </div>
        <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${meta.cls}`}>
          <StatusIcon className="h-3 w-3" />
          {meta.label}
        </span>
      </div>

      <div className="p-4 space-y-4">
        {/* Demandeur */}
        <div className="flex items-center gap-3">
          {dispute.disputer?.avatar_url ? (
            <img src={avatarImageUrl(dispute.disputer.avatar_url, 36)} alt="" className="w-9 h-9 rounded-full object-cover" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground">
              {(dispute.disputer?.first_name || "?").charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground">
              {dispute.disputer?.first_name || "Membre"} conteste un avis reçu
            </p>
            <p className="text-xs text-muted-foreground">
              Motif : <span className="font-medium text-foreground">{CATEGORY_LABELS[dispute.category] || adminLabel(dispute.category)}</span>
            </p>
          </div>
        </div>

        {/* Explication du contestant */}
        <div className="rounded-md bg-muted/40 p-3">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-semibold mb-1">
            Explication du membre
          </p>
          <p className="text-sm text-foreground/90 whitespace-pre-line">{dispute.reason}</p>
        </div>

        {/* Avis contesté */}
        {r ? (
          <div className="rounded-md border border-border p-3">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                {dispute.reviewer?.avatar_url ? (
                  <img src={avatarImageUrl(dispute.reviewer.avatar_url, 28)} alt="" className="w-7 h-7 rounded-full object-cover" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                    {(dispute.reviewer?.first_name || "?").charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-xs font-medium text-foreground">
                    Avis de {dispute.reviewer?.first_name || "Membre"}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {format(new Date(r.created_at), "d MMM yyyy", { locale: fr })}
                    {!r.published && (
                      <span className="ml-2 inline-flex items-center rounded-full bg-destructive/10 text-destructive px-1.5 py-0.5 text-[10px]">
                        Dépublié
                      </span>
                    )}
                  </p>
                </div>
              </div>
              {r.overall_rating ? <StarRating value={r.overall_rating} readonly size="sm" /> : null}
            </div>
            {r.cancellation_reason && (
              <p className="text-sm text-foreground/80 italic">{r.cancellation_reason}</p>
            )}
            {r.comment && (
              <p className="text-sm text-foreground/80 whitespace-pre-line">{r.comment}</p>
            )}
            {!r.comment && !r.cancellation_reason && (
              <p className="text-xs text-muted-foreground italic">Pas de commentaire écrit.</p>
            )}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground italic">Avis introuvable (peut-être supprimé).</p>
        )}

        {/* Note admin si déjà résolue */}
        {dispute.admin_note && dispute.status !== "pending" && (
          <div className="rounded-md bg-primary/5 border border-primary/10 p-3">
            <p className="text-[11px] uppercase tracking-wide text-primary font-semibold mb-1">Note interne admin</p>
            <p className="text-sm text-foreground/80 whitespace-pre-line">{dispute.admin_note}</p>
            {dispute.resolved_at && (
              <p className="text-[11px] text-muted-foreground mt-1">
                Résolue le {format(new Date(dispute.resolved_at), "d MMM yyyy 'à' HH:mm", { locale: fr })}
              </p>
            )}
          </div>
        )}

        {/* Actions */}
        {dispute.status === "pending" && (
          <div className="flex items-center gap-2 pt-2 border-t border-border">
            <ConfirmDialog
              trigger={
                <Button size="sm" className="gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Accepter & retirer l'avis
                </Button>
              }
              title="Accepter la contestation et retirer l'avis ?"
              description="L'avis litigieux sera retiré du profil public et la contestation marquée comme acceptée. Cette action est définitive."
              confirmLabel="Accepter & retirer"
              destructive
              onConfirm={() => onResolve("accepted")}
            />
            <ConfirmDialog
              trigger={
                <Button size="sm" variant="outline" className="gap-1.5">
                  <XCircle className="h-4 w-4" />
                  Refuser
                </Button>
              }
              title="Refuser cette contestation ?"
              description="L'avis sera maintenu et la contestation marquée comme refusée. L'auteur de la contestation en sera informé."
              confirmLabel="Refuser la contestation"
              onConfirm={() => onResolve("rejected")}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReviewDisputes;
