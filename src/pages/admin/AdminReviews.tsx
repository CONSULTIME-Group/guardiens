import { saveOrWarn } from "@/lib/checkedWrite";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useState, useEffect, useCallback, useRef } from "react";
import { refreshAdminBadges } from "@/hooks/useAdminBadges";
import { fetchAllRows } from "@/lib/admin/fetchAllRows";
import { createSeqGuard } from "@/lib/admin/requestSeq";
import { supabase } from "@/integrations/supabase/client";
import { ErrorState } from "@/components/admin/ui";
import { reportAdminReadError } from "@/lib/admin/readError";
import { sendTransactionalEmail } from "@/lib/sendTransactionalEmail";
import { DecisionFields } from "@/components/admin/moderation/DecisionFields";
import { findModerationRule } from "../../../supabase/functions/_shared/moderation-rules.ts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Eye, EyeOff, FileText, Trash2, Star, AlertTriangle, CheckCircle2, XCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { avatarImageUrl } from "@/lib/storageImage";

const PAGE_SIZE = 50;

/** Lot A9 : sens de l'avis lu depuis la garde jointe. */
export function reviewDirectionLabel(review: { review_type?: string | null; reviewer_id?: string; sit?: { user_id?: string | null } | null }): string {
  if (review.review_type === "annulation") return "Avis d'annulation";
  if (review.review_type === "mission") return "Entraide";
  const ownerId = review.sit?.user_id;
  if (!ownerId) return "Garde";
  return review.reviewer_id === ownerId ? "Propriétaire vers gardien" : "Gardien vers propriétaire";
}

export const MODERATION_LABELS: Record<string, string> = { en_attente: "En attente", valide: "Validé", refuse: "Refusé" };
export const RESPONSE_LABELS: Record<string, string> = { aucune: "Aucune", en_attente: "En attente", validee: "Validée", refusee: "Refusée" };

/** Lot A9 : un masquage marque moderation_hidden_at, la republication l'efface
 * (le trigger notify_review_published ne renotifie pas dans ce cas).
 * Lot Z : « Publier » pose aussi moderation_status = 'valide', sans quoi
 * l'avis restait invisible des visiteurs (politique « Anon can view published
 * reviews » : published et moderation_status valide). Le masquage garde le
 * statut de modération tel quel. */
export function togglePublishedUpdate(published: boolean, adminId: string | null, now: string) {
  return published
    ? { published: false, moderation_hidden_at: now, moderation_hidden_by: adminId }
    : { published: true, moderation_status: "valide", moderation_hidden_at: null, moderation_hidden_by: null };
}

/** Jointures de l'annonce concernée : garde (sits) ou entraide (small_missions, via mission_id). */
const LISTING_JOINS = `sit:sits!reviews_sit_id_fkey(id, user_id, title, city, start_date, end_date),
        mission:small_missions!reviews_mission_id_fkey(id, title, city, date_needed, end_date)`;

export type ReviewListingRef = {
  kind: "garde" | "entraide";
  available: boolean;
  title: string | null;
  city: string | null;
  dates: string | null;
  href: string | null;
  reference: string | null;
};

const fmtDay = (d?: string | null) => {
  if (!d) return null;
  const date = new Date(d);
  return isNaN(date.getTime()) ? null : format(date, "d MMM yyyy", { locale: fr });
};

/** Annonce rattachée à un avis : uniquement la source réellement jointe, jamais déduite. */
export function reviewListingRef(review: any): ReviewListingRef {
  const isMission = review?.review_type === "mission" || (!review?.sit_id && !!review?.mission_id);
  if (isMission) {
    const m = review?.mission;
    const reference = review?.mission_id ?? null;
    if (!m?.id) return { kind: "entraide", available: false, title: null, city: null, dates: null, href: null, reference };
    const a = fmtDay(m.date_needed), b = fmtDay(m.end_date);
    return {
      kind: "entraide", available: true, title: m.title?.trim() || "Entraide sans titre", city: m.city || null,
      dates: a && b && a !== b ? `${a} au ${b}` : a, href: `/petites-missions/${m.id}`, reference,
    };
  }
  const s = review?.sit;
  const reference = review?.sit_id ?? null;
  if (!s?.id) return { kind: "garde", available: false, title: null, city: null, dates: null, href: null, reference };
  const a = fmtDay(s.start_date), b = fmtDay(s.end_date);
  return {
    kind: "garde", available: true, title: s.title?.trim() || "Garde sans titre", city: s.city || null,
    dates: a && b ? `${a} au ${b}` : a || b, href: `/sits/${s.id}`, reference,
  };
}

function ReviewListingCell({ review }: { review: any }) {
  const ref = reviewListingRef(review);
  if (!ref.available) {
    return (
      <span className="text-xs text-muted-foreground">
        Annonce indisponible{ref.reference ? ` (réf. ${String(ref.reference).slice(0, 8)})` : ""}
      </span>
    );
  }
  const meta = [ref.kind === "entraide" ? "Entraide" : null, ref.city, ref.dates].filter(Boolean).join(", ");
  return (
    <span className="flex w-full min-w-0 flex-col">
      <a href={ref.href!} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline truncate">
        {ref.title}
      </a>
      {meta && <span className="text-xs text-muted-foreground truncate">{meta}</span>}
    </span>
  );
}


const AdminReviews = () => {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  // Lot ADM16 (lot B D2) : lecture en échec dite, jamais « Aucun avis ».
  const [loadError, setLoadError] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState<"date" | "rating">("date");
  const [detailReview, setDetailReview] = useState<any | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<any | null>(null);
  const [hideConfirm, setHideConfirm] = useState<any | null>(null);
  // Lot OUT2 : masquer ou supprimer un avis dit à son auteur la règle et les faits (CGU 14.5).
  const [ruleId, setRuleId] = useState("");
  const [facts, setFacts] = useState("");
  const measureReady = !!ruleId && !!facts.trim();
  const closeMeasure = () => { setHideConfirm(null); setDeleteConfirm(null); setRuleId(""); setFacts(""); };
  const [validateConfirm, setValidateConfirm] = useState<{ review: any; field: "moderation_status" | "response_status" } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [badgeCounts, setBadgeCounts] = useState<Record<string, number>>({});


  // Cancellation moderation state
  const [cancellationReviews, setCancellationReviews] = useState<any[]>([]);
  const [cancellationLoading, setCancellationLoading] = useState(true);
  const [cancellationError, setCancellationError] = useState<string | null>(null);
  const [rejectReasonModal, setRejectReasonModal] = useState<{ id: string; type: "review" | "response"; review: any } | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const reviewsSeq = useRef(createSeqGuard());
  const fetchReviews = useCallback(async () => {
    const token = reviewsSeq.current.next();
    setLoading(true);
    const from = page * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    let query = supabase
      .from("reviews")
      .select(`
        *,
        reviewer:profiles!reviews_reviewer_id_fkey(first_name, last_name, avatar_url),
        reviewee:profiles!reviews_reviewee_id_fkey(first_name, last_name, avatar_url),
        ${LISTING_JOINS}
      `, { count: "exact" })
      .or("review_type.is.null,review_type.neq.annulation");

    if (filterStatus === "published") query = query.eq("published", true);
    if (filterStatus === "unpublished") query = query.eq("published", false);
    if (filterStatus === "low") query = query.lte("overall_rating", 2);

    if (sortBy === "rating") query = query.order("overall_rating", { ascending: true });
    else query = query.order("created_at", { ascending: false });
    query = query.order("id", { ascending: true });

    const { data, error, count } = await query.range(from, to);
    if (!reviewsSeq.current.isCurrent(token)) return;
    if (error) {
      reportAdminReadError("Avis : liste", error);
      setReviews([]);
      setLoadError(true);
    } else {
      setLoadError(false);
      setReviews(data || []);
      setTotal(count ?? 0);
      const sitIds = [...new Set((data || []).map(r => r.sit_id))];
      if (sitIds.length) {
        const { data: badges } = await supabase.from("badge_attributions").select("sit_id").in("sit_id", sitIds);
        const counts: Record<string, number> = {};
        if (!reviewsSeq.current.isCurrent(token)) return;
        badges?.forEach((b: any) => { counts[b.sit_id] = (counts[b.sit_id] || 0) + 1; });
        setBadgeCounts(counts);
      } else {
        setBadgeCounts({});
      }
    }
    setLoading(false);
  }, [filterStatus, sortBy, page]);



  const fetchCancellationReviews = useCallback(async () => {
    setCancellationLoading(true);
    setCancellationError(null);
    const { rows } = await fetchAllRows<any>((from, to) =>
      supabase
        .from("reviews")
        .select(`
          *,
          reviewer:profiles!reviews_reviewer_id_fkey(first_name, last_name, avatar_url),
          reviewee:profiles!reviews_reviewee_id_fkey(first_name, last_name, avatar_url),
          ${LISTING_JOINS}
        `)
        .eq("review_type", "annulation")
        .order("created_at", { ascending: false })
        .order("id", { ascending: true })
        .range(from, to),
    ).catch((e) => {
      console.error("[admin-reviews] avis d'annulation", e);
      setCancellationError("Les avis d'annulation n'ont pas pu être chargés. Rechargez la page.");
      return { rows: [] as any[] };
    });
    setCancellationReviews(rows);
    setCancellationLoading(false);
  }, []);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);
  // Les avis d'annulation ne dépendent ni de la page ni des filtres : une seule lecture.
  useEffect(() => { fetchCancellationReviews(); }, [fetchCancellationReviews]);

  const logAdminAction = async (
    action: string,
    targetId: string,
    metadata: Record<string, any>,
  ) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await saveOrWarn(supabase.from("admin_action_logs").insert({
      admin_id: user.id,
      action,
      target_type: "review",
      target_id: targetId,
      metadata,
    }), "journal-equipe", "Action faite, journal de l'équipe à compléter.");
  };

  const tellAuthor = async (review: any, action: "hide" | "delete") => {
    const sent = await sendTransactionalEmail({
      templateName: "moderation-decision",
      recipientUserId: review.reviewer_id,
      idempotencyKey: `moderation-review-${review.id}-${action}-${Date.now()}`,
      templateData: {
        firstName: review.reviewer?.first_name || undefined, action, targetType: "review", origin: "initiative", automated: "none",
        ruleStatement: findModerationRule(ruleId)?.statement, facts: facts.trim(),
      },
    });
    return sent.success;
  };

  const performTogglePublished = async (review: any) => {
    const willHide = review.published;
    setBusyId(review.id);
    const { data: { user } } = await supabase.auth.getUser();
    const { data: touched, error } = await supabase
      .from("reviews")
      .update(togglePublishedUpdate(!!review.published, user?.id ?? null, new Date().toISOString()) as any)
      .eq("id", review.id)
      .select("id");
    if (error || !touched?.length) {
      toast.error(error ? `Erreur : ${error.message}` : "Mise à jour refusée : aucun avis modifié.");
      setBusyId(null);
      return;
    }
    await logAdminAction(willHide ? "review_hide" : "review_show", review.id, {
      rating: review.overall_rating,
      reviewer_id: review.reviewer_id,
      reviewee_id: review.reviewee_id,
      review_type: review.review_type ?? null,
      ...(willHide ? { rule_id: ruleId, facts: facts.trim() } : {}),
    });
    if (!willHide) toast.success("Avis publié");
    else if (await tellAuthor(review, "hide")) toast.success("Avis masqué, son auteur est prévenu");
    else toast.warning("Avis masqué. L'email à son auteur reste à envoyer.");
    setBusyId(null);
    closeMeasure();
    fetchReviews();
  };

  const togglePublished = (review: any) => {
    if (review.published) {
      setHideConfirm(review);
    } else {
      performTogglePublished(review);
    }
  };

  const deleteReview = async (review: any) => {
    setBusyId(review.id);
    const { error } = await supabase
      .from("reviews")
      .update({ published: false, moderation_status: "refuse", comment: "[Supprimé par l'admin]" })
      .eq("id", review.id);
    if (error) {
      toast.error(`Erreur : ${error.message}`);
      setBusyId(null);
      return;
    }
    await logAdminAction("review_delete", review.id, {
      rating: review.overall_rating,
      reviewer_id: review.reviewer_id,
      reviewee_id: review.reviewee_id,
      review_type: review.review_type ?? null,
      original_comment: review.comment ?? null,
      rule_id: ruleId,
      facts: facts.trim(),
    });
    if (await tellAuthor(review, "delete")) toast.success("Avis supprimé, son auteur est prévenu");
    else toast.warning("Avis supprimé. L'email à son auteur reste à envoyer.");
    setBusyId(null);
    closeMeasure();
    fetchReviews();
  };

  const handleModerationAction = async (
    review: any,
    action: "valide" | "refuse",
    field: "moderation_status" | "response_status",
  ) => {
    const reviewId = review.id;
    if (action === "refuse" && !rejectReason.trim()) {
      toast.error("Veuillez indiquer une raison de refus.");
      return;
    }

    const update: any = { [field]: action === "valide" ? "valide" : "refuse" };
    if (field === "response_status" && action === "valide") update.response_status = "validee";
    if (field === "response_status" && action === "refuse") update.response_status = "refusee";

    setBusyId(reviewId);
    // La RLS peut filtrer la ligne sans erreur : on relit ce qui a été touché.
    const { data: touched, error } = await supabase.from("reviews").update(update).eq("id", reviewId).select("id");
    if (error || !touched || touched.length === 0) {
      if (!error) console.error("[admin-reviews] mise à jour sans effet", reviewId);
      toast.error(error ? "Erreur lors de la mise à jour." : "Mise à jour refusée : aucun avis modifié.");
      setBusyId(null);
      return;
    }

    const auditAction =
      field === "moderation_status"
        ? action === "valide" ? "review_cancellation_approve" : "review_cancellation_reject"
        : action === "valide" ? "review_cancellation_response_approve" : "review_cancellation_response_reject";

    await logAdminAction(auditAction, reviewId, {
      review_type: "annulation",
      field,
      reviewer_id: review.reviewer_id,
      reviewee_id: review.reviewee_id,
      cancelled_by_role: review.cancelled_by_role ?? null,
      reject_reason: action === "refuse" ? rejectReason.trim() : null,
    });

    if (action === "refuse") {
      // Lot A9 : le motif promis part réellement, à l'auteur du texte refusé.
      const sent = await sendTransactionalEmail({
        templateName: "review-refused",
        recipientUserId: field === "moderation_status" ? review.reviewer_id : review.reviewee_id,
        idempotencyKey: `review-refused-${reviewId}-${field}`,
        templateData: {
          firstName: (field === "moderation_status" ? review.reviewer?.first_name : review.reviewee?.first_name) || undefined,
          reason: rejectReason.trim(),
        },
      });
      if (!sent.success) toast.error("Refus enregistré, mais l'email du motif n'est pas parti.");
    }

    if (action === "valide") {
      if (field === "moderation_status") {
        await sendTransactionalEmail({
          templateName: "cancellation-review-published",
          recipientUserId: review.reviewee_id,
          idempotencyKey: `cancellation-review-published-${reviewId}`,
          templateData: {
            targetFirstName: review.reviewee?.first_name || "membre",
            profileUrl: `https://guardiens.fr/gardiens/${review.reviewee_id}`,
          },
        });
      } else if (field === "response_status") {
        await sendTransactionalEmail({
          templateName: "cancellation-response-published",
          recipientUserId: review.reviewer_id,
          idempotencyKey: `cancellation-response-published-${reviewId}`,
          templateData: {
            responderFirstName: review.reviewee?.first_name || "membre",
            profileUrl: `https://guardiens.fr/gardiens/${review.reviewee_id}`,
          },
        });
      }
    }

    toast.success(action === "valide" ? "Validé" : "Refus enregistré, motif envoyé à l'auteur");
    refreshAdminBadges();
    setBusyId(null);
    setRejectReasonModal(null);
    setRejectReason("");
    setValidateConfirm(null);
    fetchCancellationReviews();
  };

  const renderStars = (rating: number) => (
    <div className="flex">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={`h-3.5 w-3.5 ${i < rating ? "text-warning fill-warning" : "text-muted"}`} />
      ))}
    </div>
  );

  const lowRatingCount = reviews.filter(r => r.overall_rating <= 2).length;
  const pendingCancellations = cancellationReviews.filter(r => r.moderation_status === "en_attente");
  const pendingResponses = cancellationReviews.filter(r => r.response_status === "en_attente");

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Avis" description="Avis de garde et avis d'annulation à modérer." />

      <Tabs defaultValue="reviews">
        <TabsList>
          <TabsTrigger value="reviews">Avis classiques</TabsTrigger>
          <TabsTrigger value="cancellations" className="gap-1.5">
            Annulations en attente
            {(pendingCancellations.length + pendingResponses.length) > 0 && (
              <span className="bg-destructive text-destructive-foreground rounded-full px-1.5 py-0.5 text-xs ml-1">
                {pendingCancellations.length + pendingResponses.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* ── Classical reviews tab ── */}
        <TabsContent value="reviews" className="space-y-6 mt-4">
          {lowRatingCount > 0 && filterStatus === "all" && (
            <Card className="border-warning-border bg-warning-soft">
              <CardContent className="p-3 flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-warning shrink-0" />
                <p className="text-sm">{lowRatingCount} avis avec note ≤ 2 étoiles à surveiller</p>
                <Button size="sm" variant="outline" className="ml-auto" onClick={() => setFilterStatus("low")}>Voir</Button>
              </CardContent>
            </Card>
          )}

          <div className="flex gap-3 flex-wrap">
            <Select value={filterStatus} onValueChange={(v) => { setFilterStatus(v); setPage(0); }}>
              <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="published">Publiés</SelectItem>
                <SelectItem value="unpublished">Non publiés</SelectItem>
                <SelectItem value="low">Notes ≤ 2</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={(v) => { setSortBy(v as any); setPage(0); }}>
              <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Plus récents</SelectItem>
                <SelectItem value="rating">Note croissante</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg border bg-card overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Auteur → Destinataire</TableHead>
                  <TableHead>Annonce</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Note</TableHead>
                  <TableHead>Badges</TableHead>
                  <TableHead>Commentaire</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">Chargement…</TableCell></TableRow>
                ) : loadError ? (
                  <TableRow><TableCell colSpan={9}><ErrorState detail="Les avis n'ont pas pu être lus." onRetry={() => void fetchReviews()} /></TableCell></TableRow>
                ) : reviews.length === 0 ? (
                  <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">Aucun avis</TableCell></TableRow>
                ) : reviews.map((review) => (
                  <TableRow key={review.id} className={review.overall_rating <= 2 ? "bg-destructive/5" : ""}>
                    <TableCell className="text-sm">
                      <div className="flex items-center gap-2">
                        {review.reviewer?.avatar_url && <img src={avatarImageUrl(review.reviewer.avatar_url, 24)} className="w-6 h-6 rounded-full object-cover" />}
                        <span className="font-medium">{review.reviewer?.first_name} {review.reviewer?.last_name}</span>
                        <span className="text-muted-foreground">→</span>
                        <span>{review.reviewee?.first_name} {review.reviewee?.last_name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[240px] overflow-hidden"><ReviewListingCell review={review} /></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{reviewDirectionLabel(review)}</TableCell>
                    <TableCell>{renderStars(review.overall_rating)}</TableCell>
                    <TableCell>
                      {badgeCounts[review.sit_id] ? (
                        <Badge variant="outline" className="text-xs">{badgeCounts[review.sit_id]} badge{badgeCounts[review.sit_id] > 1 ? "s" : ""}</Badge>
                      ) : <span className="text-xs text-muted-foreground">,</span>}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">{review.comment || "·"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{format(new Date(review.created_at), "d MMM yyyy", { locale: fr })}</TableCell>
                    <TableCell>
                      <Badge variant={review.published ? "default" : "outline"}>{review.published ? "Publié" : "Masqué"}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" title="Voir le détail" aria-label="Voir le détail" onClick={() => setDetailReview(review)}>
                          <FileText className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" disabled={busyId === review.id} title={review.published ? "Masquer" : "Publier"} aria-label={review.published ? "Masquer l'avis" : "Publier l'avis"} onClick={() => togglePublished(review)}>
                          {review.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                        <Button variant="ghost" size="icon" disabled={busyId === review.id} title="Supprimer" onClick={() => setDeleteConfirm(review)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {total > PAGE_SIZE && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {total} avis · page {page + 1}/{Math.max(1, Math.ceil(total / PAGE_SIZE))}
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" disabled={page === 0 || loading} onClick={() => setPage(p => p - 1)}>
                  <ChevronLeft className="h-4 w-4 mr-1" /> Précédent
                </Button>
                <Button variant="outline" size="sm" disabled={page >= Math.ceil(total / PAGE_SIZE) - 1 || loading} onClick={() => setPage(p => p + 1)}>
                  Suivant <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>


        {/* ── Cancellation moderation tab ── */}
        <TabsContent value="cancellations" className="space-y-6 mt-4">
          {/* Pending review moderation */}
          <div>
            <h2 className="font-heading font-semibold text-lg mb-3">
              Avis d'annulation en attente ({pendingCancellations.length})
            </h2>
            {cancellationError ? (
              <p role="alert" className="text-sm text-destructive py-4">{cancellationError}</p>
            ) : cancellationLoading ? (
              <p className="text-sm text-muted-foreground">Chargement…</p>
            ) : pendingCancellations.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">Aucun avis d'annulation en attente.</p>
            ) : (
              <div className="space-y-4">
                {pendingCancellations.map((review) => (
                  <Card key={review.id} className="border border-border">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm">
                          {review.reviewer?.avatar_url && <img src={avatarImageUrl(review.reviewer.avatar_url, 24)} className="w-6 h-6 rounded-full object-cover" />}
                          <span className="font-medium">{review.reviewer?.first_name} {review.reviewer?.last_name}</span>
                          <span className="text-muted-foreground">→</span>
                          {review.reviewee?.avatar_url && <img src={avatarImageUrl(review.reviewee.avatar_url, 24)} className="w-6 h-6 rounded-full object-cover" />}
                          <span>{review.reviewee?.first_name} {review.reviewee?.last_name}</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          Annulée par {review.cancelled_by_role === "proprio" ? "le propriétaire" : "le gardien"}
                        </Badge>
                      </div>

                      <div className="text-xs"><ReviewListingCell review={review} /></div>

                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="text-sm italic">{review.cancellation_reason}</p>
                      </div>

                      <p className="text-xs text-muted-foreground">
                        Soumis le {format(new Date(review.created_at), "d MMMM yyyy à HH:mm", { locale: fr })}
                      </p>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          disabled={busyId === review.id}
                          onClick={() => setValidateConfirm({ review, field: "moderation_status" })}
                          className="gap-1.5"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Valider
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === review.id}
                          onClick={() => setRejectReasonModal({ id: review.id, type: "review", review })}
                          className="gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Refuser
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Pending response moderation */}
          <div>
            <h2 className="font-heading font-semibold text-lg mb-3">
              Réponses en attente ({pendingResponses.length})
            </h2>
            {pendingResponses.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">Aucune réponse en attente.</p>
            ) : (
              <div className="space-y-4">
                {pendingResponses.map((review) => (
                  <Card key={review.id} className="border border-border">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium">Réponse de {review.reviewee?.first_name} {review.reviewee?.last_name}</span>
                        <span className="text-muted-foreground">à l'avis de</span>
                        <span>{review.reviewer?.first_name} {review.reviewer?.last_name}</span>
                      </div>
                      <div className="text-xs"><ReviewListingCell review={review} /></div>

                      <div className="bg-muted/30 rounded-lg p-3 border-l-2 border-muted-foreground/20">
                        <p className="text-xs text-muted-foreground mb-1">Avis original :</p>
                        <p className="text-sm italic">{review.cancellation_reason}</p>
                      </div>

                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">Réponse :</p>
                        <p className="text-sm">{review.cancellation_response}</p>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          disabled={busyId === review.id}
                          onClick={() => setValidateConfirm({ review, field: "response_status" })}
                          className="gap-1.5"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Valider la réponse
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === review.id}
                          onClick={() => setRejectReasonModal({ id: review.id, type: "response", review })}
                          className="gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Refuser
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* All cancellation reviews list */}
          <div>
            <h2 className="font-heading font-semibold text-lg mb-3">
              Historique des annulations ({cancellationReviews.length})
            </h2>
            <div className="rounded-lg border bg-card overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Auteur → Cible</TableHead>
                    <TableHead>Annonce</TableHead>
                    <TableHead>Annulé par</TableHead>
                    <TableHead>Raison</TableHead>
                    <TableHead>Modération</TableHead>
                    <TableHead>Réponse</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cancellationReviews.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="text-sm">
                        {r.reviewer?.first_name} → {r.reviewee?.first_name}
                      </TableCell>
                      <TableCell className="max-w-[240px]"><ReviewListingCell review={r} /></TableCell>
                      <TableCell className="text-sm capitalize">{r.cancelled_by_role || "·"}</TableCell>
                      <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">{r.cancellation_reason || "·"}</TableCell>
                      <TableCell>
                        <Badge variant={r.moderation_status === "valide" ? "default" : r.moderation_status === "refuse" ? "destructive" : "outline"}>
                          {MODERATION_LABELS[r.moderation_status] || "En attente"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{RESPONSE_LABELS[r.response_status || "aucune"] || "Aucune"}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{format(new Date(r.created_at), "d MMM yyyy", { locale: fr })}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Detail Modal */}
      <Dialog open={!!detailReview} onOpenChange={(o) => !o && setDetailReview(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Détail de l'avis</DialogTitle></DialogHeader>
          {detailReview && (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                {detailReview.reviewer?.avatar_url && <img src={avatarImageUrl(detailReview.reviewer.avatar_url, 32)} className="w-8 h-8 rounded-full object-cover" />}
                <div><strong>De :</strong> {detailReview.reviewer?.first_name} {detailReview.reviewer?.last_name}</div>
              </div>
              <div className="flex items-center gap-3">
                {detailReview.reviewee?.avatar_url && <img src={avatarImageUrl(detailReview.reviewee.avatar_url, 32)} className="w-8 h-8 rounded-full object-cover" />}
                <div><strong>Pour :</strong> {detailReview.reviewee?.first_name} {detailReview.reviewee?.last_name}</div>
              </div>
              <div><strong>Type :</strong> {reviewDirectionLabel(detailReview)}</div>
              <div><strong>Annonce :</strong> <ReviewListingCell review={detailReview} /></div>
              <div className="flex items-center gap-2"><strong>Note globale :</strong> {renderStars(detailReview.overall_rating)} <span className="text-muted-foreground">({detailReview.overall_rating}/5)</span></div>
              {detailReview.communication_rating && <div><strong>Communication :</strong> {detailReview.communication_rating}/5</div>}
              {detailReview.reliability_rating && <div><strong>Fiabilité :</strong> {detailReview.reliability_rating}/5</div>}
              {detailReview.animal_care_rating && <div><strong>Soin des animaux :</strong> {detailReview.animal_care_rating}/5</div>}
              {detailReview.housing_respect_rating && <div><strong>Respect du logement :</strong> {detailReview.housing_respect_rating}/5</div>}
              {detailReview.welcome_rating && <div><strong>Accueil :</strong> {detailReview.welcome_rating}/5</div>}
              {detailReview.housing_condition_rating && <div><strong>État du logement :</strong> {detailReview.housing_condition_rating}/5</div>}
              {detailReview.listing_accuracy_rating && <div><strong>Fidélité annonce :</strong> {detailReview.listing_accuracy_rating}/5</div>}
              {detailReview.instructions_clarity_rating && <div><strong>Clarté instructions :</strong> {detailReview.instructions_clarity_rating}/5</div>}
              <div><strong>Recommande :</strong> {detailReview.would_recommend ? "Oui" : "Non"}</div>
              <div><strong>Commentaire :</strong></div>
              <p className="bg-muted p-3 rounded-lg">{detailReview.comment || "Aucun commentaire"}</p>
              <div className="flex gap-2 pt-2 border-t border-border">
                <Button size="sm" variant={detailReview.published ? "outline" : "default"} onClick={() => { togglePublished(detailReview); setDetailReview(null); }}>
                  {detailReview.published ? "Masquer" : "Publier"}
                </Button>
                <Button size="sm" variant="destructive" onClick={() => { setDeleteConfirm(detailReview); setDetailReview(null); }}>
                  Supprimer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Hide confirmation */}
      <AlertDialog open={!!hideConfirm} onOpenChange={(o) => !o && closeMeasure()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Masquer cet avis ?</AlertDialogTitle>
            <AlertDialogDescription>
              {hideConfirm && (
                <>
                  Avis de <strong>{hideConfirm.reviewer?.first_name} {hideConfirm.reviewer?.last_name}</strong>
                  {" sur "}
                  <strong>{hideConfirm.reviewee?.first_name} {hideConfirm.reviewee?.last_name}</strong>
                  {" ("}{hideConfirm.overall_rating}/5{"). "}
                  Il quitte le site, et son auteur reçoit un email avec la règle et les faits. Vous pourrez le ré-afficher.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <DecisionFields id="review-hide" ruleId={ruleId} facts={facts} onRule={setRuleId} onFacts={setFacts} disabled={!!busyId} placeholder="Par exemple : l'avis cite le nom de famille d'un tiers." />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={!!busyId}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              disabled={!!busyId || !measureReady}
              onClick={(e) => { e.preventDefault(); if (hideConfirm) performTogglePublished(hideConfirm); }}
            >
              {busyId ? "Masquage…" : "Masquer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={(o) => !o && closeMeasure()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cet avis ?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteConfirm && (
                <>
                  Avis de <strong>{deleteConfirm.reviewer?.first_name} {deleteConfirm.reviewer?.last_name}</strong>
                  {" sur "}
                  <strong>{deleteConfirm.reviewee?.first_name} {deleteConfirm.reviewee?.last_name}</strong>.
                  {" "}Cette action est irréversible. Le commentaire sera remplacé par « [Supprimé par l'admin] », et son auteur reçoit un email avec la règle et les faits.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <DecisionFields id="review-delete" ruleId={ruleId} facts={facts} onRule={setRuleId} onFacts={setFacts} disabled={!!busyId} placeholder="Par exemple : l'avis cite le nom de famille d'un tiers." />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={!!busyId}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              disabled={!!busyId || !measureReady}
              onClick={(e) => { e.preventDefault(); if (deleteConfirm) deleteReview(deleteConfirm); }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {busyId ? "Suppression…" : "Confirmer la suppression"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Validate cancellation moderation confirmation */}
      <AlertDialog open={!!validateConfirm} onOpenChange={(o) => !o && setValidateConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {validateConfirm?.field === "moderation_status" ? "Valider cet avis d'annulation ?" : "Valider cette réponse ?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {validateConfirm && (
                <>
                  Auteur : <strong>{validateConfirm.review.reviewer?.first_name} {validateConfirm.review.reviewer?.last_name}</strong>.
                  {validateConfirm.field === "moderation_status"
                    ? " L'avis est validé et reste privé, consultable par l'équipe seule. La personne concernée reçoit un email qui le lui explique."
                    : " La réponse est validée et son auteur reçoit un email."}
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={!!busyId}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              disabled={!!busyId}
              onClick={(e) => { e.preventDefault(); if (validateConfirm) handleModerationAction(validateConfirm.review, "valide", validateConfirm.field); }}
            >
              {busyId ? "Validation…" : "Valider"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reject reason modal */}
      <Dialog open={!!rejectReasonModal} onOpenChange={(o) => { if (!o) { setRejectReasonModal(null); setRejectReason(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {rejectReasonModal?.type === "review" ? "Refuser cet avis d'annulation" : "Refuser cette réponse"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              La raison du refus sera envoyée par email à l'auteur.
            </p>
            <Textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Raison du refus..."
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setRejectReasonModal(null); setRejectReason(""); }}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              disabled={!rejectReason.trim() || !!busyId}
              onClick={() => {
                if (rejectReasonModal) {
                  handleModerationAction(
                    rejectReasonModal.review,
                    "refuse",
                    rejectReasonModal.type === "review" ? "moderation_status" : "response_status",
                  );
                }
              }}
            >
              {busyId ? "Envoi…" : "Confirmer le refus"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminReviews;
