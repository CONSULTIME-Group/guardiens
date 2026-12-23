import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "@/lib/router-compat";
import { UrlFilterNotice } from "@/components/admin/UrlFilterNotice";
import { ErrorState } from "@/components/admin/ui";
import { reportAdminReadError, UNAVAILABLE_LABEL } from "@/lib/admin/readError";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { format, startOfWeek } from "date-fns";
import { fr } from "date-fns/locale";
import { ShieldCheck, ShieldX, RotateCcw, Clock, CheckCircle2, XCircle, AlertTriangle, Eye, ExternalLink } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { avatarImageUrl, storageImageUrl } from "@/lib/storageImage";

type HistoryFilter = "all" | "verified" | "rejected" | "pending" | "needs_review";

/** Lot OUT2 : qui a décidé. Les lignes d'avant le 23/12/2026 restent sans mention. */
const decidedBy = (log: { channel?: string | null }) => (log.channel === "team" ? " par l'équipe" : log.channel === "auto" ? " automatiquement" : "");

const AdminVerifications = () => {
  const [queue, setQueue] = useState<any[]>([]);
  // ?id= : met en avant la vérification de ce membre (liens depuis les signaux et l'accueil).
  const [urlParams, setUrlParams] = useSearchParams();
  const focusId = urlParams.get("id");
  const clearFocus = () => {
    const next = new URLSearchParams(urlParams);
    next.delete("id");
    setUrlParams(next, { replace: true });
  };
  const [loading, setLoading] = useState(true);
  // Lot ADM16 (lot B C2) : une lecture en échec se dit, jamais « 0 en attente ».
  const [queueError, setQueueError] = useState(false);
  const [historyError, setHistoryError] = useState(false);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const rejectingRef = useRef(false);
  const [metrics, setMetrics] = useState({ pending: 0, verifiedWeek: 0, rejectedWeek: 0 });
  const [rejectModal, setRejectModal] = useState<{ open: boolean; userId: string; reason: string; customReason: string }>({
    open: false, userId: "", reason: "", customReason: ""
  });

  // History state
  const [history, setHistory] = useState<any[]>([]);
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all");
  const [historyPage, setHistoryPage] = useState(0);
  const [historyTotal, setHistoryTotal] = useState(0);
  const PAGE_SIZE = 20;

  // Document viewer modal
  const [docModal, setDocModal] = useState<{ open: boolean; userId: string | null; docUrl: string | null; selfieUrl: string | null; name: string; status: string | null }>({
    open: false, userId: null, docUrl: null, selfieUrl: null, name: "", status: null
  });

  // Revoke modal
  const [revokeModal, setRevokeModal] = useState<{ open: boolean; userId: string; name: string; reason: string }>({
    open: false, userId: "", name: "", reason: ""
  });

  // Lot A13 : liens signés des pièces demandés à l'ouverture d'un dossier
  // seulement, jamais au chargement de la liste.
  const [assets, setAssets] = useState<Record<string, { docUrl: string | null; selfieUrl: string | null; loading: boolean }>>({});
  const loadAssets = async (userId: string) => {
    if (assets[userId] && !assets[userId].loading) return assets[userId];
    setAssets((prev) => ({ ...prev, [userId]: { docUrl: null, selfieUrl: null, loading: true } }));
    const { data, error } = await supabase.functions.invoke("admin-manage-identity-verification", {
      body: { action: "preview", userId },
    });
    if (error) console.error("identity preview error", userId, error);
    const entry = { docUrl: data?.docUrl ?? null, selfieUrl: data?.selfieUrl ?? null, loading: false };
    setAssets((prev) => ({ ...prev, [userId]: entry }));
    return entry;
  };
  const openDocs = async (user: any) => {
    setDocModal({ open: true, userId: user.id, docUrl: null, selfieUrl: null, name: `${user.first_name} ${user.last_name}`, status: user.identity_verification_status });
    const entry = await loadAssets(user.id);
    setDocModal((m) => (m.userId === user.id ? { ...m, docUrl: entry.docUrl, selfieUrl: entry.selfieUrl } : m));
  };

  const runIdentityAction = async (action: "approve" | "reject" | "request_resend" | "revoke" | "remind", userId: string, reason?: string) => {
    const { data, error } = await supabase.functions.invoke("admin-manage-identity-verification", {
      body: { action, userId, reason },
    });

    if (error) throw error;
    return data as { emailed?: boolean } | null;
  };

  const handleRemind = async (userId: string) => {
    setBusyUserId(userId);
    try {
      const res = await runIdentityAction("remind", userId);
      if (res?.emailed) toast.success("Relance envoyée par email et dans l'application");
      else toast.warning("Relance visible dans l'application. L'email n'est pas parti.");
    } catch (error: any) {
      toast.error(error?.message || "Impossible d'envoyer la relance");
    } finally {
      setBusyUserId(null);
    }
  };

  const fetchQueue = useCallback(async () => {
    setLoading(true);
    // Inclut : (a) les profils en "pending" (dossier complet à modérer)
    //          (b) les profils "not_submitted" qui ont quand même déposé au moins un fichier (selfie OU pièce) → dossier incomplet à relancer
    // NB : on fait deux requêtes séparées car PostgREST gère mal les `or()` imbriqués dans un `and()`.
    const SELECT = "id, first_name, last_name, email, avatar_url, identity_document_url, identity_selfie_url, identity_verification_status, created_at, updated_at";
    // (c) les profils en "needs_review" : refus proposé par l'IA (hors document
    //     illisible ou sans rapport, lot Y1), confiance insuffisante ou dates
    //     incohérentes selon le code ; arbitrage humain prioritaire.
    const [pendingFull, incompleteDoc, incompleteSelfie] = await Promise.all([
      supabase.from("profiles").select(SELECT).in("identity_verification_status", ["pending", "needs_review"]),
      supabase.from("profiles").select(SELECT).eq("identity_verification_status", "not_submitted").not("identity_document_url", "is", null),
      supabase.from("profiles").select(SELECT).eq("identity_verification_status", "not_submitted").not("identity_selfie_url", "is", null),
    ]);
    const queueFailed = [pendingFull, incompleteDoc, incompleteSelfie].find((r) => r.error);
    if (queueFailed) {
      reportAdminReadError("Vérifications : file", queueFailed.error);
      setQueueError(true);
      setQueue([]);
      setLoading(false);
      return;
    }
    const map = new Map<string, any>();
    [...(pendingFull.data || []), ...(incompleteDoc.data || []), ...(incompleteSelfie.data || [])].forEach((p: any) => {
      map.set(p.id, p);
    });
    // Les dossiers en révision IA remontent en tête : ils ont déjà été analysés
    // et jugés douteux, ils ne se traitent pas comme un dossier jamais examiné.
    const merged = Array.from(map.values()).sort((a, b) => {
      const rank = (u: any) => (u.identity_verification_status === "needs_review" ? 0 : 1);
      if (rank(a) !== rank(b)) return rank(a) - rank(b);
      return new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
    });
    setQueue(merged);

    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 }).toISOString();
    const [verifiedRes, rejectedRes] = await Promise.all([
      supabase.from("identity_verification_logs").select("id", { count: "exact", head: true }).eq("result", "verified").gte("created_at", weekStart),
      supabase.from("identity_verification_logs").select("id", { count: "exact", head: true }).eq("result", "rejected").gte("created_at", weekStart),
    ]);
    const countFailed = [verifiedRes, rejectedRes].find((r) => r.error);
    if (countFailed) {
      reportAdminReadError("Vérifications : compteurs", countFailed.error);
      setQueueError(true);
      setLoading(false);
      return;
    }
    setQueueError(false);
    setMetrics({
      pending: merged.length,
      verifiedWeek: verifiedRes.count || 0,
      rejectedWeek: rejectedRes.count || 0,
    });
    setLoading(false);
  }, []);

  const fetchHistory = useCallback(async () => {
    let query = supabase
      .from("profiles")
      .select("id, first_name, last_name, email, avatar_url, identity_document_url, identity_selfie_url, identity_verification_status, created_at, updated_at", { count: "exact" })
      .in("identity_verification_status", historyFilter === "all" ? ["verified", "rejected", "pending", "needs_review"] : [historyFilter])
      .order("updated_at", { ascending: false })
      .range(historyPage * PAGE_SIZE, (historyPage + 1) * PAGE_SIZE - 1);

    // Only include profiles that have actually submitted (not_submitted excluded)
    query = query.neq("identity_verification_status", "not_submitted");

    const { data, count, error } = await query;
    if (error) {
      reportAdminReadError("Vérifications : historique", error);
      setHistoryError(true);
      setHistory([]);
      return;
    }
    setHistoryError(false);
    setHistory(data || []);
    setHistoryTotal(count || 0);

    // Fetch rejection reasons from logs for rejected users
    if (data?.length) {
      const rejectedIds = data.filter((u: any) => u.identity_verification_status === "rejected").map((u: any) => u.id);
      if (rejectedIds.length) {
        const { data: logs } = await supabase
          .from("identity_verification_logs")
          .select("user_id, rejection_reason, created_at")
          .in("user_id", rejectedIds)
          .eq("result", "rejected")
          .order("created_at", { ascending: false });

        // Map latest rejection reason per user
        const reasonMap: Record<string, string> = {};
        logs?.forEach((log: any) => {
          if (!reasonMap[log.user_id]) reasonMap[log.user_id] = log.rejection_reason || "";
        });
        setHistory(prev => prev.map(u => ({ ...u, _rejectionReason: reasonMap[u.id] || "" })));
      }
    }
  }, [historyFilter, historyPage]);

  const [attemptCounts, setAttemptCounts] = useState<Record<string, number>>({});
  const [userLogs, setUserLogs] = useState<Record<string, Array<{ result: string; rejection_reason: string | null; document_type: string | null; channel?: string | null; created_at: string }>>>({});
  useEffect(() => {
    if (!queue.length) return;
    const ids = queue.map(u => u.id);
    supabase
      .from("identity_verification_logs")
      .select("user_id, result, rejection_reason, document_type, channel, created_at" as "*")
      .in("user_id", ids)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        const counts: Record<string, number> = {};
        const logs: Record<string, any[]> = {};
        data?.forEach((log: any) => {
          counts[log.user_id] = (counts[log.user_id] || 0) + 1;
          if (!logs[log.user_id]) logs[log.user_id] = [];
          logs[log.user_id].push(log);
        });
        setAttemptCounts(counts);
        setUserLogs(logs);
      });
  }, [queue]);

  useEffect(() => { fetchQueue(); }, [fetchQueue]);
  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const refreshAll = () => { fetchQueue(); fetchHistory(); };

  const handleApprove = async (userId: string) => {
    setBusyUserId(userId);
    try {
      await runIdentityAction("approve", userId);

      toast.success("Identité validée");
      refreshAll();
      window.dispatchEvent(new Event("admin-badges-refresh"));
    } catch (error: any) {
      toast.error(error?.message || "Impossible de valider cette vérification");
    } finally {
      setBusyUserId(null);
    }
  };

  const handleReject = async () => {
    const reason = rejectModal.reason === "Autre" ? rejectModal.customReason : rejectModal.reason;
    if (!reason) { toast.error("Veuillez préciser un motif"); return; }
    // Lot C3 : un seul refus par clic, même en clics répétés.
    if (rejectingRef.current) return;
    rejectingRef.current = true;

    setBusyUserId(rejectModal.userId);
    try {
      await runIdentityAction("reject", rejectModal.userId, reason);

      toast.success("Document refusé");
      setRejectModal({ open: false, userId: "", reason: "", customReason: "" });
      refreshAll();
      window.dispatchEvent(new Event("admin-badges-refresh"));
    } catch (error: any) {
      toast.error(error?.message || "Impossible de refuser cette vérification");
    } finally {
      rejectingRef.current = false;
      setBusyUserId(null);
    }
  };

  const handleRequestResend = async (userId: string) => {
    setBusyUserId(userId);
    try {
      await runIdentityAction("request_resend", userId);

      toast.success("Demande de nouveau document envoyée");
      refreshAll();
      window.dispatchEvent(new Event("admin-badges-refresh"));
    } catch (error: any) {
      toast.error(error?.message || "Impossible d'envoyer la demande");
    } finally {
      setBusyUserId(null);
    }
  };

  const handleRevoke = async () => {
    if (!revokeModal.reason.trim()) { toast.error("Précisez un motif"); return; }
    setBusyUserId(revokeModal.userId);
    try {
      await runIdentityAction("revoke", revokeModal.userId, revokeModal.reason);

      toast.success("Vérification révoquée");
      setRevokeModal({ open: false, userId: "", name: "", reason: "" });
      refreshAll();
      window.dispatchEvent(new Event("admin-badges-refresh"));
    } catch (error: any) {
      toast.error(error?.message || "Impossible de révoquer cette vérification");
    } finally {
      setBusyUserId(null);
    }
  };

  const rejectionReasons = ["Photo floue", "Document expiré", "Selfie ne correspond pas", "Document non conforme", "Autre"];

  const statusBadge = (status: string) => {
    switch (status) {
      case "verified": return <Badge className="bg-success-soft text-success border-0">Validée</Badge>;
      case "rejected": return <Badge className="bg-destructive/10 text-destructive border-0">Refusée</Badge>;
      case "pending": return <Badge className="bg-warning-soft text-warning-foreground border-0">En attente</Badge>;
      case "needs_review": return <Badge className="bg-info/10 text-info border-0">Revue humaine</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const totalPages = Math.ceil(historyTotal / PAGE_SIZE);

  if (loading) return <div className="text-muted-foreground py-8 text-center">Chargement…</div>;

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Pièces d'identité" description="Pièces envoyées par les membres, à valider ou refuser." />

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning-soft"><Clock className="h-5 w-5 text-warning" /></div>
            <div><p className="text-2xl font-bold">{queueError ? UNAVAILABLE_LABEL : metrics.pending}</p><p className="text-xs text-muted-foreground">En attente</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success-soft"><CheckCircle2 className="h-5 w-5 text-success" /></div>
            <div><p className="text-2xl font-bold">{queueError ? UNAVAILABLE_LABEL : metrics.verifiedWeek}</p><p className="text-xs text-muted-foreground">Validées cette semaine</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/10"><XCircle className="h-5 w-5 text-destructive" /></div>
            <div><p className="text-2xl font-bold">{queueError ? UNAVAILABLE_LABEL : metrics.rejectedWeek}</p><p className="text-xs text-muted-foreground">Refusées cette semaine</p></div>
          </CardContent>
        </Card>
      </div>

      {focusId && (
        <UrlFilterNotice
          label="Vérification de ce membre mise en avant"
          notFound={!loading && !queueError && !queue.some((u) => u.id === focusId)}
          notFoundText="Ce membre n'a aucune vérification en attente. Consultez l'historique ci-dessous."
          onClear={clearFocus}
        />
      )}

      {queueError && <ErrorState detail="La file des vérifications n'a pas pu être lue." onRetry={() => void fetchQueue()} />}

      {/* Pending Queue */}
      {queue.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-heading text-lg font-semibold">En attente de traitement ({queue.length})</h2>
          <div className="space-y-6">
            {(focusId && queue.some((u) => u.id === focusId) ? queue.filter((u) => u.id === focusId) : queue).map((user, idx) => {
              const attempts = attemptCounts[user.id] || 0;
              const hasDoc = !!user.identity_document_url;
              const hasSelfie = !!user.identity_selfie_url;
              const isIncomplete = user.identity_verification_status === "not_submitted" && (!hasDoc || !hasSelfie);
              const needsReview = user.identity_verification_status === "needs_review";
              // Motif renvoyé par l'IA lors de la mise en révision, s'il existe.
              const reviewReason = needsReview
                ? (userLogs[user.id] || []).find((l) => l.result === "needs_review")?.rejection_reason || null
                : null;
              return (
                <Card key={user.id} className="overflow-hidden">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3 min-w-0">
                        {user.avatar_url ? (
                          <img src={avatarImageUrl(user.avatar_url, 40)} alt="" className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-sm">{user.first_name?.charAt(0) || "?"}</div>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium break-words">{user.first_name} {user.last_name}</p>
                          <p className="text-xs text-muted-foreground break-all">ID: {user.id.slice(0, 8)}…</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {needsReview && (
                          <Badge className="bg-info/10 text-info border-0 text-xs">
                            <AlertTriangle className="h-3 w-3 mr-1" /> Revue humaine demandée
                          </Badge>
                        )}
                        {isIncomplete && (
                          <Badge className="bg-warning-soft text-warning-foreground border-0 text-xs">
                            <AlertTriangle className="h-3 w-3 mr-1" /> Dossier incomplet ({hasSelfie ? "pièce manquante" : "selfie manquant"})
                          </Badge>
                        )}
                        {attempts > 0 && <Badge variant="outline" className="text-xs"><AlertTriangle className="h-3 w-3 mr-1" /> Tentative n°{attempts + 1}</Badge>}
                        <Badge variant="secondary" className="text-xs"><Clock className="h-3 w-3 mr-1" /> {format(new Date(user.updated_at), "d MMM yyyy HH:mm", { locale: fr })}</Badge>
                        <span className="text-xs text-muted-foreground font-mono">#{idx + 1}</span>
                      </div>
                    </div>
                    {needsReview && (
                      <div className="rounded-lg border border-info/30 bg-info/5 p-3">
                        <p className="text-xs font-medium text-info uppercase tracking-wide">Proposition de l'IA, à confirmer</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {reviewReason
                            ? `Motif proposé par l'IA : ${reviewReason}`
                            : "Motif à établir : contrôlez la pièce à l'oeil."}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Dates contrôlées par le code. Le membre lit « Pièce en cours de vérification » et reçoit votre décision : Valider, ou Refuser avec un motif.
                        </p>
                      </div>
                    )}
                    {(hasDoc || hasSelfie) && !assets[user.id]?.docUrl && !assets[user.id]?.selfieUrl && (
                      <Button size="sm" variant="outline" disabled={assets[user.id]?.loading} onClick={() => void loadAssets(user.id)}>
                        <Eye className="h-3.5 w-3.5 mr-1.5" /> {assets[user.id]?.loading ? "Ouverture du dossier…" : "Ouvrir le dossier"}
                      </Button>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Document d'identité</p>
                        {assets[user.id]?.docUrl ? (
                          <img
                            src={assets[user.id]?.docUrl ?? undefined}
                            alt="Document"
                            className="w-full h-48 object-contain rounded-lg border bg-muted cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => setDocModal({
                              open: true,
                              userId: user.id,
                              docUrl: assets[user.id]?.docUrl ?? null,
                              selfieUrl: assets[user.id]?.selfieUrl ?? null,
                              name: `${user.first_name} ${user.last_name}`,
                              status: user.identity_verification_status,
                            })}
                          />
                        ) : (
                          <div className="w-full h-48 rounded-lg border bg-muted flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground px-2 text-center">
                            {user.identity_document_url && assets[user.id] && !assets[user.id].loading ? (
                              <>
                                <AlertTriangle className="h-4 w-4 text-warning" />
                                <span>Document déposé mais inaccessible</span>
                                <span className="text-[10px] opacity-70 break-all">{user.identity_document_url}</span>
                              </>
                            ) : (
                              <span>{user.identity_document_url ? "Pièce déposée, ouvrez le dossier pour la voir" : "Pièce d'identité non fournie"}</span>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Selfie</p>
                        {assets[user.id]?.selfieUrl ? (
                          <img src={assets[user.id]?.selfieUrl ?? undefined} alt="Selfie" className="w-full h-48 object-contain rounded-lg border bg-muted" />
                        ) : (
                          <div className="w-full h-48 rounded-lg border bg-muted flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground px-2 text-center">
                            {user.identity_selfie_url && assets[user.id] && !assets[user.id].loading ? (
                              <>
                                <AlertTriangle className="h-4 w-4 text-warning" />
                                <span>Selfie déposé mais inaccessible</span>
                                <span className="text-[10px] opacity-70 break-all">{user.identity_selfie_url}</span>
                              </>
                            ) : (
                              <span>{user.identity_selfie_url ? "Selfie déposé, ouvrez le dossier pour le voir" : "Selfie non fourni"}</span>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Photo de profil</p>
                        {user.avatar_url ? <img src={storageImageUrl(user.avatar_url, { width: 384, height: 384, resize: "contain" })} alt="Profil" className="w-full h-48 object-contain rounded-lg border bg-muted" /> : <div className="w-full h-48 rounded-lg border bg-muted flex items-center justify-center text-xs text-muted-foreground">Aucune photo</div>}
                      </div>
                    </div>
                    {(() => {
                      const logs = userLogs[user.id] || [];
                      const events: Array<{ ts: string; label: string; tone: "info" | "success" | "destructive" | "warning" | "muted"; detail?: string }> = [];
                      events.push({
                        ts: user.created_at,
                        label: "Inscription du membre",
                        tone: "muted",
                      });
                      if (user.identity_document_url) {
                        events.push({ ts: user.updated_at, label: "Pièce d'identité déposée", tone: "info" });
                      }
                      if (user.identity_selfie_url) {
                        events.push({ ts: user.updated_at, label: "Selfie déposé", tone: "info" });
                      }
                      logs.forEach((log) => {
                        events.push({
                          ts: log.created_at,
                          label:
                            log.result === "verified" ? `Validée${decidedBy(log)}` :
                            log.result === "rejected" ? `Refusée${decidedBy(log)}` :
                            log.result === "needs_review" ? "Mise en revue humaine" :
                            `Décision : ${log.result}`,
                          tone: log.result === "verified" ? "success" : log.result === "rejected" ? "destructive" : "warning",
                          detail: log.rejection_reason || log.document_type || undefined,
                        });
                      });
                      events.sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime());
                      if (!events.length) return null;
                      const toneClass = (t: string) =>
                        t === "success" ? "bg-success" :
                        t === "destructive" ? "bg-destructive" :
                        t === "warning" ? "bg-warning" :
                        t === "info" ? "bg-info" : "bg-muted-foreground/40";
                      return (
                        <div className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Historique du dossier</p>
                          <ol className="space-y-1.5">
                            {events.slice(0, 8).map((ev, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs">
                                <span className={`mt-1 h-1.5 w-1.5 rounded-full shrink-0 ${toneClass(ev.tone)}`} />
                                <span className="text-muted-foreground tabular-nums shrink-0 w-36">
                                  {format(new Date(ev.ts), "d MMM yyyy HH:mm", { locale: fr })}
                                </span>
                                <span className="font-medium">{ev.label}</span>
                                {ev.detail && <span className="text-muted-foreground italic">, {ev.detail}</span>}
                              </li>
                            ))}
                          </ol>
                        </div>
                      );
                    })()}
                    <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border">
                      <Button size="sm" className="gap-1.5" disabled={busyUserId === user.id} onClick={() => handleApprove(user.id)} title={isIncomplete ? "Dossier incomplet, validation possible sur la base des éléments fournis" : undefined}><ShieldCheck className="h-4 w-4" /> {busyUserId === user.id ? "Validation..." : "Valider"}</Button>
                      <Button size="sm" variant="destructive" className="gap-1.5" disabled={busyUserId === user.id} onClick={() => setRejectModal({ open: true, userId: user.id, reason: "", customReason: "" })} title={isIncomplete ? "Dossier incomplet, décision possible sur la base des éléments fournis" : undefined}><ShieldX className="h-4 w-4" /> Refuser</Button>
                      <Button size="sm" variant="outline" className="gap-1.5" disabled={busyUserId === user.id} onClick={() => handleRequestResend(user.id)}><RotateCcw className="h-4 w-4" /> {isIncomplete ? "Réinitialiser le dossier" : "Demander nouveau document"}</Button>
                      {isIncomplete && <Button size="sm" variant="secondary" className="gap-1.5" disabled={busyUserId === user.id} onClick={() => handleRemind(user.id)} title="Renvoyer une notification + email pour relancer le membre"><RotateCcw className="h-4 w-4" /> Relancer</Button>}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* History */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-heading text-lg font-semibold">Historique des vérifications</h2>
          <div className="flex flex-wrap gap-2">
            {(["all", "verified", "rejected", "pending", "needs_review"] as HistoryFilter[]).map(f => (
              <Button
                key={f}
                size="sm"
                variant={historyFilter === f ? "default" : "outline"}
                onClick={() => { setHistoryFilter(f); setHistoryPage(0); }}
              >
                {{ all: "Toutes", verified: "Validées", rejected: "Refusées", pending: "En attente", needs_review: "Revue humaine" }[f]}
              </Button>
            ))}
          </div>
        </div>

        {historyError ? (
          <ErrorState detail="L'historique n'a pas pu être lu." onRetry={() => void fetchHistory()} />
        ) : history.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <ShieldCheck className="h-12 w-12 mx-auto mb-3 text-primary/40" />
            <p className="font-medium">
              {historyFilter === "pending" ? "Aucune vérification en attente" : "Aucune vérification trouvée"}
            </p>
            {historyFilter === "pending" && <p className="text-sm">Toutes les demandes ont été traitées.</p>}
          </div>
        ) : (
          <>
            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12"></TableHead>
                    <TableHead>Membre</TableHead>
                      <TableHead className="hidden md:table-cell">Email</TableHead>
                      <TableHead className="hidden md:table-cell">Soumission</TableHead>
                      <TableHead className="hidden md:table-cell">Traitement</TableHead>
                    <TableHead>Statut</TableHead>
                      <TableHead className="hidden lg:table-cell">Motif</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map(user => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user.avatar_url || undefined} />
                          <AvatarFallback className="text-xs">{user.first_name?.charAt(0) || "?"}</AvatarFallback>
                        </Avatar>
                      </TableCell>
                      <TableCell className="font-medium">{user.first_name} {user.last_name}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground break-all">{user.email}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm">{format(new Date(user.created_at), "d MMM yyyy", { locale: fr })}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm">{format(new Date(user.updated_at), "d MMM yyyy", { locale: fr })}</TableCell>
                      <TableCell>{statusBadge(user.identity_verification_status)}</TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground max-w-[200px] truncate">
                        {user._rejectionReason || "·"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 gap-1 text-xs"
                            onClick={() => void openDocs(user)}
                          >
                            <Eye className="h-3.5 w-3.5" /> Doc
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 gap-1 text-xs"
                            onClick={() => window.open(`/profil/${user.id}`, "_blank")}
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> Profil
                          </Button>
                          {["pending", "needs_review"].includes(user.identity_verification_status) && (
                            <>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 gap-1 text-xs text-success hover:text-success"
                                disabled={busyUserId === user.id}
                                onClick={() => handleApprove(user.id)}
                              >
                                <ShieldCheck className="h-3.5 w-3.5" /> Valider
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 gap-1 text-xs text-destructive hover:text-destructive"
                                disabled={busyUserId === user.id}
                                onClick={() => setRejectModal({ open: true, userId: user.id, reason: "", customReason: "" })}
                              >
                                <ShieldX className="h-3.5 w-3.5" /> Invalider
                              </Button>
                            </>
                          )}
                          {user.identity_verification_status === "verified" && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 gap-1 text-xs text-destructive hover:text-destructive"
                              onClick={() => setRevokeModal({ open: true, userId: user.id, name: `${user.first_name} ${user.last_name}`, reason: "" })}
                            >
                              <ShieldX className="h-3.5 w-3.5" /> Révoquer
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{historyTotal} résultat{historyTotal > 1 ? "s" : ""}</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={historyPage === 0} onClick={() => setHistoryPage(p => p - 1)}>Précédent</Button>
                  <span className="text-sm py-2 px-2">{historyPage + 1} / {totalPages}</span>
                  <Button size="sm" variant="outline" disabled={historyPage >= totalPages - 1} onClick={() => setHistoryPage(p => p + 1)}>Suivant</Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Reject modal */}
      <Dialog open={rejectModal.open} onOpenChange={(o) => !o && setRejectModal({ open: false, userId: "", reason: "", customReason: "" })}>
        <DialogContent>
          <DialogHeader><DialogTitle>Refuser le document</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Sélectionnez le motif de refus :</p>
            <div className="flex flex-wrap gap-2">
              {rejectionReasons.map((r) => (
                <Button key={r} variant={rejectModal.reason === r ? "default" : "outline"} size="sm" onClick={() => setRejectModal((s) => ({ ...s, reason: r }))}>{r}</Button>
              ))}
            </div>
            {rejectModal.reason === "Autre" && (
              <Textarea value={rejectModal.customReason} onChange={(e) => setRejectModal((s) => ({ ...s, customReason: e.target.value }))} placeholder="Précisez le motif…" rows={2} />
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectModal({ open: false, userId: "", reason: "", customReason: "" })}>Annuler</Button>
            <Button variant="destructive" onClick={handleReject} disabled={busyUserId === rejectModal.userId || !rejectModal.reason || (rejectModal.reason === "Autre" && !rejectModal.customReason)}>{busyUserId === rejectModal.userId ? "Refus en cours..." : "Refuser"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Document viewer modal */}
      <Dialog open={docModal.open} onOpenChange={(o) => !o && setDocModal({ open: false, userId: null, docUrl: null, selfieUrl: null, name: "", status: null })}>
        <DialogContent className="max-w-3xl w-[calc(100vw-2rem)] max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Documents, {docModal.name}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase">Pièce d'identité</p>
              {docModal.docUrl ? <img src={docModal.docUrl} alt="Document" className="w-full rounded-lg border" /> : <div className="h-48 rounded-lg border bg-muted flex items-center justify-center text-sm text-muted-foreground">Non fourni</div>}
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase">Selfie</p>
              {docModal.selfieUrl ? <img src={docModal.selfieUrl} alt="Selfie" className="w-full rounded-lg border" /> : <div className="h-48 rounded-lg border bg-muted flex items-center justify-center text-sm text-muted-foreground">Non fourni</div>}
            </div>
          </div>
          {docModal.userId && docModal.status !== "verified" && (
            <DialogFooter className="gap-2 sm:gap-2 flex-wrap">
              <Button
                variant="outline"
                onClick={() => setDocModal({ open: false, userId: null, docUrl: null, selfieUrl: null, name: "", status: null })}
              >
                Fermer
              </Button>
              <Button
                variant="destructive"
                className="gap-1.5"
                disabled={busyUserId === docModal.userId}
                onClick={() => {
                  setRejectModal({ open: true, userId: docModal.userId!, reason: "", customReason: "" });
                  setDocModal({ open: false, userId: null, docUrl: null, selfieUrl: null, name: "", status: null });
                }}
                title={!docModal.docUrl || !docModal.selfieUrl ? "Dossier incomplet, décision possible sur la base des éléments fournis" : undefined}
              >
                <ShieldX className="h-4 w-4" /> Invalider
              </Button>
              <Button
                className="gap-1.5"
                disabled={busyUserId === docModal.userId}
                onClick={async () => {
                  const uid = docModal.userId!;
                  setDocModal({ open: false, userId: null, docUrl: null, selfieUrl: null, name: "", status: null });
                  await handleApprove(uid);
                }}
                title={!docModal.docUrl || !docModal.selfieUrl ? "Dossier incomplet, validation possible sur la base des éléments fournis (selfie + photo de profil)" : undefined}
              >
                <ShieldCheck className="h-4 w-4" /> Valider
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* Revoke modal */}
      <Dialog open={revokeModal.open} onOpenChange={(o) => !o && setRevokeModal({ open: false, userId: "", name: "", reason: "" })}>
        <DialogContent>
          <DialogHeader><DialogTitle>Révoquer la vérification</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Retirer le badge « ID vérifiée » de <strong>{revokeModal.name}</strong>. Cette action est irréversible.</p>
          <Textarea value={revokeModal.reason} onChange={(e) => setRevokeModal(s => ({ ...s, reason: e.target.value }))} placeholder="Motif de la révocation…" rows={3} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevokeModal({ open: false, userId: "", name: "", reason: "" })}>Annuler</Button>
            <Button variant="destructive" onClick={handleRevoke} disabled={!revokeModal.reason.trim()}>Révoquer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminVerifications;
