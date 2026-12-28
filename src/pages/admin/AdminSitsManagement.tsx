import { saveOrWarn } from "@/lib/checkedWrite";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useState, useEffect, useCallback, useRef } from "react";
import { fetchAllRows } from "@/lib/admin/fetchAllRows";
import { createSeqGuard } from "@/lib/admin/requestSeq";
import { canCancelGarde, canForceEnd, cancelGardeUpdate, cancelRecipientsLabel, countCancelledThisWeek, isOverdueGarde, reviewReceivedLabel } from "@/lib/admin/sitsActions";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { format, formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { AlertTriangle, Search, Eye, XCircle, Star, RotateCcw, User, Calendar, MapPin, ChevronRight } from "lucide-react";
import { Link, useNavigate } from "@/lib/router-compat";
import { useIsMobile } from "@/hooks/use-mobile";
import { getCountryName } from "@/lib/countries";
import { avatarImageUrl } from "@/lib/storageImage";
import { resolveSitStatusBadge } from "@/lib/sitStatus";
import { listingCity, sitSituation } from "@/lib/admin/listingSituation";
import { APPLICATION_STATUS_LABELS } from "@/lib/admin/listingHistory";
import { DossierHistory } from "@/components/admin/DossierDetailSheet";
import { listingLiveUrl } from "@/lib/admin/listingRowLinks";
import { displayName } from "@/lib/socialProofDisplay";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";
import { WriteToMemberDialog, type WriteToMemberTarget } from "./_components/users/WriteToMemberDialog";
import {
  CONFIRMED_TRAIL_STATUSES, GARDE_READ_STATUSES, PHASE_LABELS, compareGardes, gardeFilterMatches, gardePhase,
  isFrenchCountry, isGardeRow, isReviewMissingAfter14Days, reviewFollowupLine, reviewNeedsTeam, type GardePhase,
} from "@/lib/admin/gardesScope";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { calendarDate } from "@/lib/calendarDate";

const AdminSitsManagement = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [sits, setSits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [filterCountry, setFilterCountry] = useState<string>("all");
  const [sitters, setSitters] = useState<Record<string, { name: string; avatar: string | null; id?: string; firstName?: string }>>({});
  const [reviews, setReviews] = useState<Record<string, { owner: boolean; sitter: boolean }>>({});
  const [statsBySit, setStatsBySit] = useState<Record<string, { views: number; messages: number }>>({});
  const [cancelModal, setCancelModal] = useState<{ open: boolean; id: string; type: string; reason: string }>({ open: false, id: "", type: "", reason: "" });
  const [cancelling, setCancelling] = useState(false);
  const [forceCompleteModal, setForceCompleteModal] = useState<{ open: boolean; sit: any | null }>({ open: false, sit: null });
  const [forcingComplete, setForcingComplete] = useState(false);
  const [writeTarget, setWriteTarget] = useState<WriteToMemberTarget | null>(null);

  // Sheet state
  const [selectedSit, setSelectedSit] = useState<any | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetApplications, setSheetApplications] = useState<any[]>([]);
  const [sheetAppsLoading, setSheetAppsLoading] = useState(false);
  const [sheetStats, setSheetStats] = useState<{ view_count: number; message_count: number; conversation_count: number } | null>(null);
  const [showAllApps, setShowAllApps] = useState(false);

  const [loadError, setLoadError] = useState<string | null>(null);
  const [transitionConfirm, setTransitionConfirm] = useState<"in_progress" | "completed" | null>(null);
  const sitsSeq = useRef(createSeqGuard());
  /**
   * Lot GAR1 : une garde est une annonce qui a eu un gardien accepté, quel que
   * soit son statut (gardesScope.isGardeRow). Trois lectures : les annonces des
   * cinq statuts, le gardien accepté de chacune, et l'historique des annulées
   * et archivées (passage par « confirmée »). Le filtre se fait à l'écran.
   */
  const fetchSits = useCallback(async () => {
    const token = sitsSeq.current.next();
    setLoading(true);
    setLoadError(null);
    try {
      const { rows } = await fetchAllRows<any>((from, to) =>
        supabase
          .from("sits")
          .select("*, owner:profiles!sits_user_id_fkey(first_name, last_name, avatar_url, city)")
          .in("status", GARDE_READ_STATUSES as any)
          .order("created_at", { ascending: false })
          .order("id", { ascending: true })
          .range(from, to),
      );
      if (!sitsSeq.current.isCurrent(token)) return;
      const map: Record<string, { name: string; avatar: string | null; id?: string; firstName?: string }> = {};
      const ids = rows.map((r) => r.id);
      if (ids.length) {
        // RPC sécurisée : ne retourne que le gardien accepté (pas les candidatures non retenues)
        const { data, error } = await supabase.rpc("admin_get_accepted_sitters", { p_sit_ids: ids });
        if (error) throw error;
        (data || []).forEach((a: any) => {
          map[a.sit_id] = { name: `${a.first_name || ""} ${a.last_name || ""}`.trim(), firstName: (a.first_name || "").trim(), avatar: a.avatar_url, id: a.sitter_id };
        });
      }
      const closedIds = rows.filter((r) => r.status === "cancelled" || r.status === "archived").map((r) => r.id);
      const confirmedTrail = new Set<string>();
      if (closedIds.length) {
        const { data, error } = await supabase
          .from("sit_status_history")
          .select("sit_id")
          .in("sit_id", closedIds)
          .in("new_status", CONFIRMED_TRAIL_STATUSES as any);
        if (error) throw error;
        (data || []).forEach((h: any) => confirmedTrail.add(h.sit_id));
      }
      if (!sitsSeq.current.isCurrent(token)) return;
      const now = new Date();
      setSitters(map);
      setSits(rows
        .filter((d) => isGardeRow(d, { hasSitter: !!map[d.id], wentConfirmed: confirmedTrail.has(d.id) }))
        .map((d) => ({ ...d, _type: "sit", phase: gardePhase(d, !!map[d.id], now) })));
    } catch (e: any) {
      if (!sitsSeq.current.isCurrent(token)) return;
      console.error("[admin-sits] chargement", e);
      setLoadError(`Les gardes n'ont pas pu être chargées : ${e?.message || "erreur serveur"}.`);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchSits(); }, [fetchSits]);

  // Fetch reviews
  useEffect(() => {
    if (!sits.length) return;
    const ids = sits.filter(s => s._type === "sit").map(s => s.id);
    if (!ids.length) return;
    supabase.from("reviews").select("sit_id, reviewer_id, reviewee_id, review_type").in("sit_id", ids).then(({ data }) => {
      const map: Record<string, { owner: boolean; sitter: boolean }> = {};
      data?.forEach((r: any) => {
        if (!map[r.sit_id]) map[r.sit_id] = { owner: false, sitter: false };
        if (r.review_type === "garde") {
          if (r.reviewer_id === sits.find((s) => s.id === r.sit_id)?.user_id) map[r.sit_id].owner = true;
          else map[r.sit_id].sitter = true;
        }
      });
      setReviews(map);
    });
  }, [sits]);

  // Batch fetch view/message counts for the table
  useEffect(() => {
    if (!sits.length) { setStatsBySit({}); return; }
    const ids = sits.map(s => s.id);
    supabase.rpc("admin_get_sits_stats" as any, { p_sit_ids: ids }).then(({ data, error }) => {
      if (error) { console.error("admin_get_sits_stats:", error); return; }
      const map: Record<string, { views: number; messages: number }> = {};
      (data as any[] || []).forEach(r => {
        map[r.sit_id] = { views: Number(r.view_count) || 0, messages: Number(r.message_count) || 0 };
      });
      setStatsBySit(map);
    });
  }, [sits]);

  /** Lot GAR1 : déroulé dans le temps, lu sur la phase calculée au chargement (gardesScope.gardePhase). */
  const getTimingStatus = (sit: any) => {
    const phase: GardePhase = sit.phase ?? gardePhase(sit, !!sitters[sit.id]);
    const variant = phase === "cancelled" || phase === "overdue" ? "destructive" as const : phase === "in_progress" ? "default" as const : phase === "completed" ? "secondary" as const : "outline" as const;
    return { label: PHASE_LABELS[phase], variant, phase };
  };

  /** Lot GAR1 : écrire à la partie dont l'avis manque, lien vers le formulaire d'avis. */
  const writeForReview = (sit: any, role: "owner" | "sitter") => {
    const sitter = sitters[sit.id];
    const ownerFirst = (sit.owner?.first_name ?? "").trim();
    const userId = role === "owner" ? sit.user_id : sitter?.id;
    if (!userId) return;
    const first = role === "owner" ? ownerFirst : sitter?.firstName || "";
    const city = displayName(listingCity(sit).city) || null;
    setWriteTarget({
      userId,
      userName: first || (role === "owner" ? "le propriétaire" : "le gardien"),
      sitId: sit.id,
      // Email signé : seul canal qui porte le lien vers le formulaire d'avis.
      channel: "email",
      link: { linkLabel: "Déposer mon avis", linkUrl: `https://guardiens.fr/review/${sit.id}` },
      drafts: memberMessageDrafts("review_missing", { name: first, city, otherName: role === "owner" ? sitter?.firstName : ownerFirst, reviewRole: role }),
      context: { lines: [`${sit.title || "Garde sans titre"}${city ? `, ${city}` : ""}.`, reviewFollowupLine(sit, "completed", reviews[sit.id] || { owner: false, sitter: false }) || ""].filter(Boolean) },
    });
  };

  const forceComplete = async (sit: any) => {
    setForcingComplete(true);
    const { error } = await supabase.from("sits").update({ status: "completed" as any }).eq("id", sit.id);
    if (error) {
      toast.error(error.message || "Erreur");
      setForcingComplete(false);
      return;
    }
    // Journal d'audit admin
    const { data: userData } = await supabase.auth.getUser();
    const adminId = userData.user?.id;
    if (adminId) {
      await saveOrWarn(supabase.from("admin_action_logs").insert({
        admin_id: adminId,
        action: "force_complete_garde",
        target_type: "garde",
        target_id: sit.id,
        metadata: {
          title: sit.title ?? null,
          owner_id: sit.user_id ?? null,
          previous_status: sit.status ?? null,
          start_date: sit.start_date ?? null,
          end_date: sit.end_date ?? null,
        },
      }), "journal-equipe", "Action faite, journal de l'équipe à compléter.");
    }
    toast.success("Garde marquée terminée");
    setForcingComplete(false);
    setForceCompleteModal({ open: false, sit: null });
    fetchSits();
  };

  const handleCancel = async () => {
    const sit = sits.find(s => s.id === cancelModal.id);
    if (!sit) return;
    setCancelling(true);

    const { data: userData } = await supabase.auth.getUser();
    const adminId = userData.user?.id;
    if (!adminId) { toast.error("Session admin introuvable."); setCancelling(false); return; }
    const { data: touched, error } = await supabase
      .from("sits")
      .update(cancelGardeUpdate(adminId, cancelModal.reason, new Date().toISOString()) as any)
      .eq("id", cancelModal.id)
      .select("id");
    if (error || !touched?.length) {
      toast.error(error ? `Annulation impossible : ${error.message}` : "Annulation refusée : aucune garde modifiée.");
      setCancelling(false);
      return;
    }

    const body = `La garde "${sit.title}" a été annulée. Motif : ${cancelModal.reason.trim()}`;
    const recipients = [sit.user_id, sitters[sit.id]?.id].filter(Boolean) as string[];
    const failed: string[] = [];
    for (const uid of recipients) {
      const { error: nErr } = await supabase.from("notifications").insert({ user_id: uid, type: "sit_cancelled", title: "Garde annulée par l'équipe", body, link: `/sits/${sit.id}` });
      if (nErr) failed.push(nErr.message);
    }
    await saveOrWarn(supabase.from("admin_action_logs").insert({
      admin_id: adminId, action: "cancel_garde", target_type: "garde", target_id: sit.id,
      note: cancelModal.reason.trim(), metadata: { previous_status: sit.status ?? null, notified: recipients.length - failed.length },
    }), "journal-equipe", "Action faite, journal de l'équipe à compléter.");
    if (failed.length) toast.error(`Garde annulée, mais ${failed.length} notification${failed.length > 1 ? "s" : ""} non envoyée${failed.length > 1 ? "s" : ""}.`);
    else toast.success("Garde annulée");
    setCancelling(false);
    setCancelModal({ open: false, id: "", type: "", reason: "" });
    fetchSits();
  };

  // Sheet: open sit detail
  const openSitSheet = async (sit: any) => {
    setSelectedSit(sit);
    setSheetOpen(true);
    setShowAllApps(false);
    setSheetAppsLoading(true);
    setSheetStats(null);

    // RPC sécurisée : statut + date + gardien (id/prénom/avatar) sans message ni champs internes
    const [appsRes, statsRes] = await Promise.all([
      supabase.rpc("admin_get_sit_applications", { p_sit_id: sit.id }),
      supabase.rpc("admin_get_sit_stats", { p_sit_id: sit.id }),
    ]);
    const data = (appsRes.data || []).map((r: any) => ({
      id: r.id,
      status: r.status,
      created_at: r.created_at,
      sitter_id: r.sitter_id,
      sitter: { first_name: r.sitter_first_name, avatar_url: r.sitter_avatar_url },
    }));

    setSheetApplications(data);
    setSheetAppsLoading(false);
    const s = (statsRes.data as any)?.[0];
    if (s) setSheetStats({ view_count: Number(s.view_count) || 0, message_count: Number(s.message_count) || 0, conversation_count: Number(s.conversation_count) || 0 });
  };

  // Sheet: admin status transitions
  const handleSheetTransition = async (newStatus: string) => {
    if (!selectedSit) return;
    const { data: touched, error } = await supabase.from("sits").update({ status: newStatus as any }).eq("id", selectedSit.id).select("id");
    if (error || !touched?.length) {
      toast.error(error ? `Erreur : ${error.message}` : "Mise à jour refusée : aucune garde modifiée.");
      return;
    }
    const { data: userData } = await supabase.auth.getUser();
    if (userData.user?.id) {
      const { error: logErr } = await supabase.from("admin_action_logs").insert({
        admin_id: userData.user.id,
        action: newStatus === "in_progress" ? "mark_garde_in_progress" : "mark_garde_completed",
        target_type: "garde", target_id: selectedSit.id,
        metadata: { previous_status: selectedSit.status ?? null },
      });
      if (logErr) console.error("admin_action_logs transition", logErr);
    }
    setTransitionConfirm(null);
    toast.success(newStatus === "in_progress" ? "Garde marquée en cours" : "Garde marquée terminée");
    setSelectedSit((prev: any) => prev ? { ...prev, status: newStatus } : null);
    fetchSits();
  };

  const getStatusBadge = (status: string) => {
    const label = APPLICATION_STATUS_LABELS[status] ?? `Statut ${status}`;
    const variant = status === "accepted" ? "default" : status === "rejected" ? "destructive" : status === "withdrawn" || status === "cancelled" ? "secondary" : "outline";
    return <Badge variant={variant}>{label}</Badge>;
  };

  // Alerts
  const overdueConfirmed = sits.filter((s) => isOverdueGarde(s));
  const missingReviews14d = sits.filter((s) => isReviewMissingAfter14Days(s, s.phase, reviews[s.id] || { owner: false, sitter: false }));
  const cancelledThisWeekCount = countCancelledThisWeek(sits);

  const filtered = sits.filter(s => {
    if (!gardeFilterMatches(filterStatus, s.phase)) return false;
    // Lot GAR1 : l'outre-mer (Polynésie française, Réunion…) compte en France.
    if (filterCountry === "fr" && !isFrenchCountry(s.country)) return false;
    if (filterCountry === "intl" && isFrenchCountry(s.country)) return false;
    if (filterCountry !== "all" && filterCountry !== "fr" && filterCountry !== "intl" && (s.country || "FR") !== filterCountry) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return s.title?.toLowerCase().includes(q) || s.owner?.first_name?.toLowerCase().includes(q) || s.owner?.last_name?.toLowerCase().includes(q) || s.owner?.city?.toLowerCase().includes(q) || listingCity(s).city?.toLowerCase().includes(q) || sitters[s.id]?.name?.toLowerCase().includes(q);
  }).sort(compareGardes);

  const availableCountries = Array.from(new Set(sits.map(s => s.country || "FR").filter(Boolean))).sort();
  const intlSitsCount = sits.filter(s => !isFrenchCountry(s.country)).length;

  /** Lot GAR1 : état du dossier. Une annulée dit le motif sans répéter le badge du déroulé ; une archivée dit pourquoi elle a quitté les listes. */
  const dossierBlock = (sit: any) => {
    const dossier = resolveSitStatusBadge(sit.status);
    if (sit.status === "cancelled") {
      const precise = sitSituation(sit);
      return <p className="text-[11px] text-muted-foreground">{precise.label === "Annulée, motif non renseigné" ? "Motif et auteur non renseignés" : [precise.label, precise.detail].filter(Boolean).join(", ")}</p>;
    }
    return (
      <div>
        <Badge variant={dossier.variant}>{dossier.label}</Badge>
        {sit.status === "archived" && <p className="text-[11px] text-muted-foreground mt-0.5">Retirée des listes 30 jours après la fin</p>}
      </div>
    );
  };

  /** Lot GAR1 : avis reçus et relances, ou jour de la première demande. */
  const reviewsBlock = (sit: any) => {
    const rev = reviews[sit.id] || { owner: false, sitter: false };
    if (sit.phase === "cancelled") return <span className="text-muted-foreground">Sans objet, garde annulée</span>;
    if (sit.phase === "completed") {
      const line = reviewFollowupLine(sit, sit.phase, rev);
      return (
        <>
          <div>{reviewReceivedLabel("owner", rev.owner)}</div>
          <div>{reviewReceivedLabel("sitter", rev.sitter)}</div>
          {line && <div className="text-muted-foreground mt-0.5">{line}</div>}
        </>
      );
    }
    return <span className="text-muted-foreground">{reviewFollowupLine(sit, sit.phase, rev) ?? "·"}</span>;
  };

  const datesLabel = (sit: any) =>
    `${sit.start_date ? format(calendarDate(sit.start_date), "d MMM", { locale: fr }) : "·"} → ${sit.end_date ? format(calendarDate(sit.end_date), "d MMM yy", { locale: fr }) : "·"}`;

  const visibleApps = showAllApps ? sheetApplications : sheetApplications.slice(0, 3);

  return (
    <div className="space-y-6">
      <div>
        <AdminPageHeader title="Gardes" description="Gardes après acceptation : propriétaire et gardien, déroulé dans le temps, avis." />
        <p className="text-sm text-muted-foreground mt-1">
          Pour les annonces publiées (en recherche de gardien), les brouillons et les statistiques de trafic, consultez l'onglet{' '}
          <button
            onClick={() => navigate('/admin/listings')}
            className="font-medium text-foreground underline hover:text-primary transition-colors"
          >
            Annonces
          </button>.
        </p>
      </div>

      {/* Alerts */}
      {(overdueConfirmed.length > 0 || missingReviews14d.length > 0 || cancelledThisWeekCount > 0) && (
        <div className="space-y-2">
          {overdueConfirmed.length > 0 && (
            <Card className="border-warning-border bg-warning-soft">
              <CardContent className="p-3 flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-warning shrink-0" />
                <p className="text-sm flex-1">{overdueConfirmed.length} garde{overdueConfirmed.length > 1 ? "s" : ""} avec dates passées, encore confirmée{overdueConfirmed.length > 1 ? "s" : ""} ou en cours</p>
              </CardContent>
            </Card>
          )}
          {missingReviews14d.length > 0 && (
            <Card className="border-warning-border bg-warning-soft">
              <CardContent className="p-3 flex items-center gap-3">
                <Star className="h-5 w-5 text-warning shrink-0" />
                <p className="text-sm flex-1">{missingReviews14d.length} garde{missingReviews14d.length > 1 ? "s" : ""} avec un avis manquant 14 jours après la fin, gardes archivées comprises</p>
                <Button variant="outline" size="sm" data-testid="gardes-reviews-missing-show" onClick={() => setFilterStatus("completed")}>Voir les terminées</Button>
              </CardContent>
            </Card>
          )}
          {cancelledThisWeekCount > 0 && (
            <Card className="border-warning-border bg-warning-soft">
              <CardContent className="p-3 flex items-center gap-3">
                <XCircle className="h-5 w-5 text-warning shrink-0" />
                <p className="text-sm flex-1">{cancelledThisWeekCount} annulation{cancelledThisWeekCount > 1 ? "s" : ""} cette semaine</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Rechercher…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[200px]" aria-label="Où en est la garde"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les gardes</SelectItem>
            <SelectItem value="confirmed">À venir</SelectItem>
            <SelectItem value="in_progress">En cours</SelectItem>
            <SelectItem value="completed">Terminées</SelectItem>
            <SelectItem value="cancelled">Annulées</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterCountry} onValueChange={setFilterCountry}>
          <SelectTrigger className="w-[200px]" aria-label="Pays">
            <SelectValue placeholder="Pays" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous pays {intlSitsCount > 0 ? `(${intlSitsCount} hors FR)` : ""}</SelectItem>
            <SelectItem value="fr">France uniquement</SelectItem>
            <SelectItem value="intl">Hors France</SelectItem>
            {availableCountries.filter(c => c !== "FR").map(c => (
              <SelectItem key={c} value={c}>{getCountryName(c)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isMobile ? (
        /* Lot GAR1b : au téléphone, une carte par garde (le tableau faisait 1 442 px dans 320 px). */
        <div className="space-y-3" data-testid="garde-cards">
          {loadError ? (
            <p role="alert" className="text-center py-8 text-destructive">{loadError}</p>
          ) : loading ? (
            <p className="text-center py-8 text-muted-foreground">Chargement…</p>
          ) : filtered.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">Aucune garde</p>
          ) : filtered.map((sit) => {
            const timing = getTimingStatus(sit);
            const sitter = sitters[sit.id];
            const city = displayName(listingCity(sit).city);
            return (
              <Card key={sit.id} data-testid="garde-card" className={canForceEnd(sit) ? "border-warning-border" : undefined}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={timing.variant}>{timing.label}</Badge>
                    <span className="text-xs text-muted-foreground">{datesLabel(sit)}</span>
                  </div>
                  <Link to={listingLiveUrl(sit) ?? `/sits/${sit.id}`} target="_blank" rel="noopener" className="block font-medium line-clamp-2 underline-offset-2 hover:underline">
                    {sit.title || "Sans titre"}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {displayName(sit.owner?.first_name) || "Propriétaire"}
                    {sitter?.id ? ` avec ${displayName(sitter.firstName || sitter.name)}` : sit.phase === "cancelled" ? ", gardien retiré" : ""}
                    {city ? ` · ${city}` : ""}
                  </p>
                  {sit.status === "cancelled" && dossierBlock(sit)}
                  <div className="text-xs">{reviewsBlock(sit)}</div>
                  <Button variant="outline" className="w-full min-h-11" onClick={() => openSitSheet(sit)}>Voir le dossier</Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
      <div className="rounded-lg border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Annonce</TableHead>
              <TableHead>Propriétaire</TableHead>
              <TableHead>Gardien</TableHead>
              <TableHead>Ville</TableHead>
              <TableHead>Dates</TableHead>
              <TableHead>Activité</TableHead>
              <TableHead className="text-right whitespace-nowrap">Vues · msg</TableHead>
              <TableHead>Déroulé dans le temps</TableHead>
              <TableHead>État du dossier</TableHead>
              <TableHead>Avis</TableHead>
              <TableHead className="text-right sticky right-0 bg-card">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loadError ? (
              <TableRow><TableCell colSpan={11} role="alert" className="text-center py-8 text-destructive">{loadError}</TableCell></TableRow>
            ) : loading ? (
              <TableRow><TableCell colSpan={11} className="text-center py-8 text-muted-foreground">Chargement…</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={11} className="text-center py-8 text-muted-foreground">Aucune garde</TableCell></TableRow>
            ) : filtered.map((sit) => {
              const timing = getTimingStatus(sit);
              const sitter = sitters[sit.id];
              const isOverdue = canForceEnd(sit);
              return (
                <TableRow
                  key={sit.id}
                  className={`transition-colors hover:bg-muted/50 ${isOverdue ? "bg-warning-soft/50" : ""}`}
                >
                  <TableCell className="font-medium min-w-[180px] max-w-[220px]">
                    {/* Lot GAR1 : le titre ouvre l'annonce, sur deux lignes au plus. */}
                    <Link
                      to={listingLiveUrl(sit) ?? `/sits/${sit.id}`}
                      target="_blank"
                      rel="noopener"
                      title={sit.title || "Sans titre"}
                      data-testid="garde-title-link"
                      className="line-clamp-2 hover:underline underline-offset-2"
                    >
                      {sit.title || "Sans titre"}
                    </Link>
                  </TableCell>
                  <TableCell className="text-sm">
                    <Link to={`/gardiens/${sit.user_id}?tab=proprio`} target="_blank" rel="noopener" className="flex items-center gap-2 hover:underline underline-offset-2" data-testid="garde-owner-link">
                      {sit.owner?.avatar_url && <img src={avatarImageUrl(sit.owner.avatar_url, 20)} alt="" className="w-5 h-5 rounded-full object-cover" />}
                      <span>{displayName(`${sit.owner?.first_name ?? ""} ${sit.owner?.last_name ?? ""}`) || "·"}</span>
                    </Link>
                  </TableCell>
                  <TableCell className="text-sm">
                    {sitter?.id ? (
                      <Link to={`/gardiens/${sitter.id}`} target="_blank" rel="noopener" className="flex items-center gap-2 hover:underline underline-offset-2" data-testid="garde-sitter-link">
                        {sitter.avatar && <img src={avatarImageUrl(sitter.avatar, 20)} alt="" className="w-5 h-5 rounded-full object-cover" />}
                        <span>{displayName(sitter.name)}</span>
                      </Link>
                    ) : sit.phase === "cancelled" ? <span className="text-xs text-muted-foreground">Gardien retiré</span> : "·"}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <span>{displayName(listingCity(sit).city) || "·"}</span>
                      {listingCity(sit).fromOwner && <span className="text-[10px]" title="Ville du profil du propriétaire">(profil)</span>}
                      {sit.country && sit.country !== "FR" && !isFrenchCountry(sit.country) && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">{getCountryName(sit.country)}</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{datesLabel(sit)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                    {sit.updated_at ? formatDistanceToNow(new Date(sit.updated_at), { addSuffix: true, locale: fr }) : "·"}
                  </TableCell>
                  <TableCell className="text-right text-sm font-medium tabular-nums whitespace-nowrap">{statsBySit[sit.id]?.views ?? "·"} · {statsBySit[sit.id]?.messages ?? "·"}</TableCell>
                  <TableCell><Badge variant={timing.variant}>{timing.label}</Badge></TableCell>
                  <TableCell>{dossierBlock(sit)}</TableCell>
                  <TableCell className="text-xs max-w-[200px]" data-testid="garde-reviews-cell">{reviewsBlock(sit)}</TableCell>
                  <TableCell className="text-right sticky right-0 bg-card">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" title="Voir le dossier" aria-label="Voir le dossier" onClick={() => openSitSheet(sit)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      {isOverdue && (
                        <Button variant="ghost" size="icon" title="Forcer fin" onClick={() => setForceCompleteModal({ open: true, sit })} disabled={forcingComplete && forceCompleteModal.sit?.id === sit.id}>
                          <RotateCcw className="h-4 w-4 text-primary" />
                        </Button>
                      )}
                      {canCancelGarde(sit) && (
                        <Button variant="ghost" size="icon" title="Annuler" onClick={() => setCancelModal({ open: true, id: sit.id, type: sit._type, reason: "" })}>
                          <XCircle className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      )}

      {/* Cancel modal */}
      <Dialog open={cancelModal.open} onOpenChange={(o) => !o && setCancelModal({ open: false, id: "", type: "", reason: "" })}>
        <DialogContent>
          <DialogHeader><DialogTitle>Annuler cette garde ?</DialogTitle></DialogHeader>
          <DialogDescription>
            {cancelRecipientsLabel(!!sitters[cancelModal.id]?.id)}
          </DialogDescription>
          <Textarea value={cancelModal.reason} onChange={(e) => setCancelModal(s => ({ ...s, reason: e.target.value }))} placeholder="Motif d'annulation…" rows={3} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelModal({ open: false, id: "", type: "", reason: "" })} disabled={cancelling}>Annuler</Button>
            <Button variant="destructive" onClick={handleCancel} disabled={!cancelModal.reason.trim() || cancelling}>
              {cancelling ? "Annulation…" : "Confirmer l'annulation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sit detail Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="text-lg font-semibold">
              {selectedSit?.title || "Sans titre"}
            </SheetTitle>
          </SheetHeader>

          {selectedSit && (
            <div className="mt-6 space-y-6">
              {/* Section 1: Récapitulatif */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Récapitulatif</h3>

                <div className="space-y-3">
                  {/* Owner */}
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      {selectedSit.owner?.avatar_url ? (
                        <AvatarImage src={selectedSit.owner.avatar_url} />
                      ) : null}
                      <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-xs text-muted-foreground">Propriétaire</p>
                      <p className="text-sm font-medium">
                        {selectedSit.owner?.first_name || "·"}
                      </p>
                    </div>
                  </div>

                  {/* Sitter */}
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      {sitters[selectedSit.id]?.avatar ? (
                        <AvatarImage src={sitters[selectedSit.id].avatar!} />
                      ) : null}
                      <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-xs text-muted-foreground">Gardien assigné</p>
                      <p className="text-sm font-medium">
                        {sitters[selectedSit.id]?.name || "·"}
                      </p>
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Dates</p>
                      <p className="text-sm font-medium">
                        {selectedSit.start_date ? format(calendarDate(selectedSit.start_date), "d MMM yyyy", { locale: fr }) : "·"}
                        {" → "}
                        {selectedSit.end_date ? format(calendarDate(selectedSit.end_date), "d MMM yyyy", { locale: fr }) : "·"}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border p-3 space-y-1 text-sm">
                    {(() => { const sx = sitSituation(selectedSit); return (
                      <p><span className="text-muted-foreground">Situation : </span><span className="font-medium">{sx.label}</span>{sx.detail ? `, ${sx.detail}` : ""}</p>
                    ); })()}
                    <p>
                      <span className="text-muted-foreground">Gardien accepté : </span>
                      {sitters[selectedSit.id]?.name || "aucun actuellement. Cela ne dit pas si un gardien avait été confirmé auparavant."}
                    </p>
                    {selectedSit.cancelled_at && (
                      <p><span className="text-muted-foreground">Annulée le : </span>{format(new Date(selectedSit.cancelled_at), "d MMM yyyy", { locale: fr })}</p>
                    )}
                  </div>

                  {/* Status + Type */}
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getTimingStatus(selectedSit).variant}>
                        {getTimingStatus(selectedSit).label}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Section : Statistiques */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Statistiques</h3>
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg border p-3 text-center">
                    <p className="text-2xl font-semibold">{sheetStats?.view_count ?? "·"}</p>
                    <p className="text-xs text-muted-foreground mt-1">Vues</p>
                  </div>
                  <div className="rounded-lg border p-3 text-center">
                    <p className="text-2xl font-semibold">{sheetStats?.message_count ?? "·"}</p>
                    <p className="text-xs text-muted-foreground mt-1">Messages</p>
                  </div>
                  <div className="rounded-lg border p-3 text-center">
                    <p className="text-2xl font-semibold">{sheetStats?.conversation_count ?? "·"}</p>
                    <p className="text-xs text-muted-foreground mt-1">Conversations</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Section 2: Candidatures */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  Candidatures ({sheetApplications.length})
                </h3>

                {sheetAppsLoading ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">Chargement…</p>
                ) : sheetApplications.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">Aucune candidature</p>
                ) : (
                  <div className="space-y-2">
                    {visibleApps.map((app: any) => (
                      <div key={app.id} className="flex items-center justify-between rounded-lg border p-3">
                        <button
                          type="button"
                          onClick={() => app.sitter_id && navigate(`/gardiens/${app.sitter_id}`)}
                          disabled={!app.sitter_id}
                          className="flex items-center gap-3 text-left hover:text-primary transition-colors disabled:cursor-not-allowed disabled:hover:text-foreground"
                          title={app.sitter_id ? "Voir le profil du gardien" : undefined}
                        >
                          <Avatar className="h-7 w-7">
                            {app.sitter?.avatar_url ? (
                              <AvatarImage src={app.sitter.avatar_url} />
                            ) : null}
                            <AvatarFallback className="text-xs"><User className="h-3 w-3" /></AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium underline-offset-2 hover:underline">
                            {app.sitter?.first_name || "·"}
                          </span>
                        </button>
                        {getStatusBadge(app.status)}
                      </div>
                    ))}

                    {sheetApplications.length > 3 && !showAllApps && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full text-primary"
                        onClick={() => setShowAllApps(true)}
                      >
                        Afficher toutes ({sheetApplications.length})
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <Separator />

              <DossierHistory kind="sit" item={selectedSit} enabled={sheetOpen} />

              <Separator />

              {/* Section 3: Actions admin */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Actions</h3>

                {selectedSit.status === "confirmed" && (
                  <Button
                    className="w-full"
                    onClick={() => setTransitionConfirm("in_progress")}
                  >
                    Marquer en cours
                  </Button>
                )}

                {selectedSit.status === "in_progress" && (
                  <Button
                    className="w-full"
                    onClick={() => setTransitionConfirm("completed")}
                  >
                    Marquer terminée
                  </Button>
                )}

                {(() => {
                  // Lot GAR1 : une garde terminée dont un avis manque garde un geste.
                  // Les relances automatiques (J+1, J+5, J+10, J+20) passent d'abord ;
                  // une fois toutes parties, « Écrire à … » devient le geste conseillé.
                  if (selectedSit.status === "confirmed" || selectedSit.status === "in_progress") return null;
                  const phase: GardePhase = selectedSit.phase ?? gardePhase(selectedSit, !!sitters[selectedSit.id]);
                  const rev = reviews[selectedSit.id] || { owner: false, sitter: false };
                  const missing = phase === "completed" && (!rev.owner || !rev.sitter);
                  if (!missing) return <p className="text-sm text-muted-foreground text-center py-2">Cette garde ne demande aucune action.</p>;
                  const team = reviewNeedsTeam(selectedSit, phase, rev);
                  const sitter = sitters[selectedSit.id];
                  const ownerFirst = (selectedSit.owner?.first_name ?? "").trim() || "le propriétaire";
                  const sitterFirst = sitter?.firstName || "le gardien";
                  return (
                    <div className="space-y-2" data-testid="garde-reviews-actions">
                      <p className="text-sm">
                        {!rev.owner && !rev.sitter ? "Les deux avis restent à déposer." : !rev.owner ? `L'avis de ${ownerFirst} reste à déposer.` : `L'avis de ${sitterFirst} reste à déposer.`}
                      </p>
                      <p className="text-xs text-muted-foreground">{reviewFollowupLine(selectedSit, phase, rev)}</p>
                      <div className="flex flex-col gap-2">
                        {!rev.owner && (
                          <Button variant={team ? "default" : "outline"} className="w-full min-h-11" data-testid="garde-write-owner-review" onClick={() => writeForReview(selectedSit, "owner")}>
                            Écrire à {ownerFirst}
                          </Button>
                        )}
                        {!rev.sitter && sitter?.id && (
                          <Button variant={team ? "default" : "outline"} className="w-full min-h-11" data-testid="garde-write-sitter-review" onClick={() => writeForReview(selectedSit, "sitter")}>
                            Écrire à {sitterFirst}
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={forceCompleteModal.open}
        onOpenChange={(v) => { if (!v && !forcingComplete) setForceCompleteModal({ open: false, sit: null }); }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Forcer la fin de la garde « {forceCompleteModal.sit?.title ?? "sans titre"} » ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {(() => {
                const s = forceCompleteModal.sit;
                const ownerName = s?.owner ? `${s.owner.first_name ?? ""} ${s.owner.last_name ?? ""}`.trim() || null : null;
                const sitterName = s ? sitters[s.id]?.name || null : null;
                const parts: string[] = [];
                if (ownerName) parts.push(`Propriétaire : ${ownerName}`);
                if (sitterName) parts.push(`Gardien : ${sitterName}`);
                return (
                  <>
                    {parts.length > 0 && <span className="block mb-2 text-foreground">{parts.join(" · ")}</span>}
                    Cette action clôt la garde de force en la passant au statut « terminée »,
                    même si les dates ou l'accord des deux parties ne sont pas complets.
                    Elle sera tracée dans le journal d'audit.
                  </>
                );
              })()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={forcingComplete}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              disabled={forcingComplete}
              onClick={(e) => { e.preventDefault(); if (forceCompleteModal.sit) forceComplete(forceCompleteModal.sit); }}
            >
              {forcingComplete ? "Clôture…" : "Confirmer la clôture"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <WriteToMemberDialog target={writeTarget} onClose={() => setWriteTarget(null)} />

      <AlertDialog open={!!transitionConfirm} onOpenChange={(v) => { if (!v) setTransitionConfirm(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {transitionConfirm === "in_progress" ? "Marquer cette garde en cours ?" : "Marquer cette garde terminée ?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              « {selectedSit?.title ?? "Sans titre"} ». Le changement est enregistré dans le journal d'audit.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); if (transitionConfirm) handleSheetTransition(transitionConfirm); }}>
              Confirmer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminSitsManagement;
