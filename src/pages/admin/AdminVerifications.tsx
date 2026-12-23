import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "@/lib/router-compat";
import { UrlFilterNotice } from "@/components/admin/UrlFilterNotice";
import { ErrorState } from "@/components/admin/ui";
import { reportAdminReadError } from "@/lib/admin/readError";
import { IdentityCaseCard } from "./_components/verifications/IdentityCaseCard";
import { WriteToMemberDialog, type WriteToMemberTarget } from "./_components/users/WriteToMemberDialog";
import { REFUSAL_REASONS, TOOL_RULES, hasPiece, monthLine, queueTitle, questionDraft, readCase, type IdentityCheckRow } from "@/lib/admin/identityCase";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ShieldCheck, ShieldX, Eye, ExternalLink } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
  const [monthLogs, setMonthLogs] = useState<{ result: string; channel: string | null }[] | null>(null);
  const [checks, setChecks] = useState<Record<string, IdentityCheckRow>>({});
  const [write, setWrite] = useState<WriteToMemberTarget | null>(null);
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

  const runIdentityAction = async (action: "approve" | "reject" | "revoke" | "remind", userId: string, reason?: string) => {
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

    setQueueError(false);

    // Lot IDN1 : ce que l'outil a lu, puis ce qu'il a décidé seul sur 30 jours.
    const [checksRes, monthRes] = await Promise.all([
      merged.length
        ? supabase.from("identity_checks" as never).select("*").in("user_id", merged.map((u) => u.id))
        : Promise.resolve({ data: [], error: null }),
      supabase.from("identity_verification_logs").select("result, channel" as "*").gte("created_at", new Date(Date.now() - 30 * 86_400_000).toISOString()).limit(1000),
    ]);
    if (checksRes.error) {
      reportAdminReadError("Vérifications : lecture de l'outil", checksRes.error);
      toast.error("La lecture de l'outil est indisponible : comparez vous-même la photo et le compte.");
    }
    setChecks(Object.fromEntries(((checksRes.data ?? []) as unknown as IdentityCheckRow[]).map((c) => [c.user_id, c])));
    if (monthRes.error) reportAdminReadError("Vérifications : 30 jours", monthRes.error);
    setMonthLogs(monthRes.error ? null : ((monthRes.data ?? []) as never));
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
        const logs: Record<string, any[]> = {};
        data?.forEach((log: any) => {
          if (!logs[log.user_id]) logs[log.user_id] = [];
          logs[log.user_id].push(log);
        });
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

      toast.success("Pièce refusée, une nouvelle photo est demandée");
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

  const statusBadge = (status: string) => {
    switch (status) {
      case "verified": return <Badge className="bg-success-soft text-success border-0">Validée</Badge>;
      case "rejected": return <Badge className="bg-destructive/10 text-destructive border-0">Refusée</Badge>;
      case "pending": return <Badge className="bg-warning-soft text-warning-foreground border-0">En attente</Badge>;
      case "needs_review": return <Badge className="bg-info/10 text-info border-0">À relire</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const totalPages = Math.ceil(historyTotal / PAGE_SIZE);

  const shown = focusId && queue.some((u) => u.id === focusId) ? queue.filter((u) => u.id === focusId) : queue;
  const pieces = queue.filter(hasPiece).length;
  const labelOf = (log: { result: string; rejection_reason: string | null; channel?: string | null }) =>
    `${log.result === "verified" ? `Validée${decidedBy(log)}` : log.result === "rejected" ? `Refusée${decidedBy(log)}` : "Transmise à l'équipe"}${log.rejection_reason ? ` : ${log.rejection_reason}` : ""}`;

  if (loading) return <div className="text-muted-foreground py-8 text-center">Chargement…</div>;

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Pièces d'identité" description="L'outil valide ce qui est clair et vous transmet le reste. Il ne refuse jamais." />

      {focusId && (
        <UrlFilterNotice
          label="Vérification de ce membre mise en avant"
          notFound={!loading && !queueError && !queue.some((u) => u.id === focusId)}
          notFoundText="Ce membre n'a aucune vérification en attente. Consultez l'historique ci-dessous."
          onClear={clearFocus}
        />
      )}

      {queueError && <ErrorState detail="La file des vérifications n'a pas pu être lue." onRetry={() => void fetchQueue()} />}

      {!queueError && (
        <section className="space-y-5" aria-label="À relire">
          <h2 className="font-heading text-2xl font-semibold">{queueTitle(pieces, queue.length - pieces)}</h2>
          {queue.length === 0 && <p className="text-base text-muted-foreground">Une pièce qui pose question arrive ici, dans la Vue d'ensemble et dans l'email du matin.</p>}
          {shown.map((user) => {
            const check = checks[user.id];
            const logs = userLogs[user.id] || [];
            const reading = readCase(user, check);
            const firstName = user.first_name?.trim() || "ce membre";
            return (
              <IdentityCaseCard
                key={user.id}
                title={`${user.first_name?.trim() || "Membre sans prénom"}, inscription le ${format(new Date(user.created_at), "d MMMM", { locale: fr })}`}
                subtitle={`${hasPiece(user) ? "Pièce envoyée" : "Selfie envoyé"} le ${format(new Date(check?.checked_at ?? user.updated_at), "d MMMM 'à' H 'h' mm", { locale: fr })}${logs.length <= 1 ? ", premier envoi" : ""}.`}
                avatarUrl={user.avatar_url}
                docPath={user.identity_document_url}
                selfiePath={user.identity_selfie_url}
                asset={assets[user.id]}
                reading={reading}
                firstName={firstName}
                busy={busyUserId === user.id}
                history={logs.slice(1, 9).map((l) => ({ ts: l.created_at, text: `${format(new Date(l.created_at), "d MMM yyyy", { locale: fr })} : ${labelOf(l)}` }))}
                onOpen={() => void loadAssets(user.id)}
                onApprove={() => void handleApprove(user.id)}
                onWrite={() => setWrite({
                  userId: user.id,
                  userName: firstName,
                  draft: questionDraft(user, check?.reasons ?? []),
                  context: { lines: [hasPiece(user) ? `${reading.title}.` : "La pièce manque."] },
                  link: { linkLabel: "Ouvrir ma vérification", linkUrl: "https://guardiens.fr/settings?section=security&focus=identity" },
                })}
                onReject={() => setRejectModal({ open: true, userId: user.id, reason: "", customReason: "" })}
                onRemind={() => void handleRemind(user.id)}
              />
            );
          })}
        </section>
      )}

      <section className="rounded-2xl border border-border bg-card px-4 pb-2 pt-5 sm:px-6">
        <h2 className="font-heading text-xl font-semibold sm:text-[22px]">Ce que l'outil décide seul</h2>
        {monthLogs && <p className="mt-1 text-[15px] text-muted-foreground">{monthLine(monthLogs)}</p>}
        <dl className="mt-3 divide-y divide-border border-t border-border text-base">
          {TOOL_RULES.map(([when, then]) => (
            <div key={when} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:justify-between sm:gap-6"><dt>{when}</dt><dd className="font-semibold">{then}</dd></div>
          ))}
        </dl>
      </section>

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
                {{ all: "Toutes", verified: "Validées", rejected: "Refusées", pending: "En attente", needs_review: "À relire" }[f]}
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
          <DialogHeader><DialogTitle>Refuser cette pièce</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">La personne reçoit ce motif par notification et par email, avec une demande de nouvelle photo.</p>
            <div className="flex flex-wrap gap-2">
              {REFUSAL_REASONS.map((r) => (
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

      <WriteToMemberDialog target={write} onClose={() => setWrite(null)} />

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
