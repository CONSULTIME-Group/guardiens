import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useState, useEffect, useCallback } from "react";
import { refreshAdminBadges } from "@/hooks/useAdminBadges";
import { supabase } from "@/integrations/supabase/client";
import { ErrorState } from "@/components/admin/ui";
import { logAdminAction } from "@/lib/admin/adminJournal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { reportAdminReadError } from "@/lib/admin/readError";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, XCircle, Clock, MessageSquare, Image, Briefcase } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { avatarImageUrl } from "@/lib/storageImage";

import { sendTransactionalEmail } from "@/lib/sendTransactionalEmail";

type StatusFilter = "pending" | "verified" | "rejected";

const AdminExperienceVerification = () => {
  const [experiences, setExperiences] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  // Lot ADM16 (lot C EX1) : lectures en échec dites, jamais « Toutes vérifiées » ni 0.
  const [listError, setListError] = useState(false);
  const [countsError, setCountsError] = useState(false);
  const [activeTab, setActiveTab] = useState<StatusFilter>("pending");
  const [counts, setCounts] = useState({ pending: 0, verified: 0, rejected: 0 });
  const [rejectModal, setRejectModal] = useState<{ open: boolean; id: string; reason: string; customReason: string }>({
    open: false, id: "", reason: "", customReason: ""
  });
  const [complementModal, setComplementModal] = useState<{ open: boolean; id: string; userId: string; message: string }>({
    open: false, id: "", userId: "", message: ""
  });
  const [zoomedImg, setZoomedImg] = useState<string | null>(null);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});

  const hydrateSignedUrls = async (paths: string[]) => {
    if (paths.length === 0) return;
    const newUrls: Record<string, string> = {};
    await Promise.all(
      paths.map(async (path) => {
        if (signedUrls[path]) return;
        const { data } = await supabase.storage.from("experience-screenshots").createSignedUrl(path, 3600);
        if (data?.signedUrl) newUrls[path] = data.signedUrl;
      })
    );
    if (Object.keys(newUrls).length > 0) {
      setSignedUrls(prev => ({ ...prev, ...newUrls }));
    }
  };

  const fetchCounts = useCallback(async () => {
    const [p, v, r] = await Promise.all([
      supabase.from("external_experiences").select("id", { count: "exact", head: true }).eq("verification_status", "pending"),
      supabase.from("external_experiences").select("id", { count: "exact", head: true }).eq("verification_status", "verified"),
      supabase.from("external_experiences").select("id", { count: "exact", head: true }).eq("verification_status", "rejected"),
    ]);
    const failed = [p, v, r].find((x) => x.error);
    if (failed) {
      reportAdminReadError("Expériences : compteurs", failed.error);
      setCountsError(true);
      return;
    }
    setCountsError(false);
    setCounts({ pending: p.count || 0, verified: v.count || 0, rejected: r.count || 0 });
  }, []);

  const fetchExperiences = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("external_experiences")
      .select("*, profile:profiles!external_experiences_user_id_fkey(first_name, last_name, avatar_url, role)")
      .eq("verification_status", activeTab)
      .order("created_at", { ascending: activeTab === "pending" });
    if (error) {
      reportAdminReadError("Expériences : liste", error);
      setListError(true);
      setExperiences([]);
      setLoading(false);
      return;
    }
    setListError(false);
    const exps = data || [];
    const allPaths = exps.flatMap((exp: any) => exp.screenshot_urls || []);
    await hydrateSignedUrls(allPaths);
    setExperiences(exps);
    setLoading(false);
  }, [activeTab]);

  useEffect(() => { fetchExperiences(); fetchCounts(); }, [fetchExperiences, fetchCounts]);

  const handleVerify = async (id: string, userId: string) => {
    const { error } = await supabase.from("external_experiences").update({ verification_status: "verified" }).eq("id", id);
    if (error) { toast.error("Erreur"); return; }
    // Lot ADM18 (lot C EX2) : notification et journal contrôlés, le toast dit ce qui manque.
    const { error: notifError } = await supabase.from("notifications").insert({
      user_id: userId, type: "experience_verified",
      title: "Expérience vérifiée",
      body: "Votre expérience externe a été validée et apparaît maintenant sur votre profil.",
      link: "/profile",
    });
    const { ok: logged } = await logAdminAction({ action: "experience_verified", targetType: "profile", targetId: userId, metadata: { experience_id: id } });
    setExperiences(prev => prev.filter(e => e.id !== id));
    setCounts(prev => ({ ...prev, pending: prev.pending - 1, verified: prev.verified + 1 }));
    if (notifError) toast.warning("Expérience validée, notification du membre à refaire.");
    else if (!logged) toast.warning("Expérience validée, journal à compléter.");
    else toast.success("Expérience validée");
    refreshAdminBadges();
  };

  /** Lot OUT2 : refus ou complément, la personne le lit aussi par email ; le toast dit ce qui manque. */
  const tellMember = async (exp: any, kind: "experience_refused" | "experience_complement", message: string, notification: { title: string; body: string }) => {
    const [notif, mail, log] = await Promise.all([
      supabase.from("notifications").insert({ user_id: exp.user_id, type: kind === "experience_refused" ? "experience_rejected" : "experience_complement", ...notification, link: "/profile" }),
      sendTransactionalEmail({ templateName: "member-check-update", recipientUserId: exp.user_id, idempotencyKey: `${kind}-${exp.id}-${Date.now()}`, templateData: { kind, firstName: exp.profile?.first_name || undefined, message } }),
      logAdminAction({ action: kind, targetType: "profile", targetId: exp.user_id, metadata: { experience_id: exp.id, message } }),
    ]);
    return [notif.error ? "notification" : "", mail.success ? "" : "email", log.ok ? "" : "journal"].filter(Boolean);
  };

  const handleReject = async () => {
    const reason = rejectModal.reason === "Autre" ? rejectModal.customReason : rejectModal.reason;
    if (!reason) { toast.error("Veuillez préciser un motif"); return; }
    const exp = experiences.find(e => e.id === rejectModal.id);
    const { error } = await supabase.from("external_experiences").update({ verification_status: "rejected", admin_note: reason }).eq("id", rejectModal.id);
    if (error) { toast.error("Erreur"); return; }
    if (exp) {
      const missing = await tellMember(exp, "experience_refused", reason, { title: "Votre expérience attend une autre preuve", body: `Motif : ${reason}.` });
      if (missing.length) toast.warning(`Expérience refusée. À refaire : ${missing.join(", ")}.`);
      else toast.success("Expérience refusée, la personne est prévenue.");
    }
    setExperiences(prev => prev.filter(e => e.id !== rejectModal.id));
    setCounts(prev => ({ ...prev, pending: prev.pending - 1, rejected: prev.rejected + 1 }));
    setRejectModal({ open: false, id: "", reason: "", customReason: "" });
    refreshAdminBadges();
  };

  const handleComplement = async () => {
    if (!complementModal.message.trim()) { toast.error("Veuillez écrire un message"); return; }
    const exp = experiences.find((e) => e.id === complementModal.id);
    if (!exp) return;
    const missing = await tellMember(exp, "experience_complement", complementModal.message.trim(), { title: "Une précision sur votre expérience", body: complementModal.message.trim() });
    if (missing.includes("email")) toast.error("La demande n'est pas partie par email, réessayez.");
    else toast.success("Demande envoyée par email et dans l'application");
    setComplementModal({ open: false, id: "", userId: "", message: "" });
  };

  const rejectionReasons = ["Capture illisible", "Contenu incohérent", "Autre"];

  const renderExperienceCard = (exp: any, idx: number) => (
    <Card key={exp.id} className="overflow-hidden">
      <CardContent className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {exp.profile?.avatar_url ? (
              <img src={avatarImageUrl(exp.profile.avatar_url, 40)} alt="" className="w-10 h-10 rounded-full object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-sm">
                {exp.profile?.first_name?.charAt(0) || "?"}
              </div>
            )}
            <div>
              <p className="font-medium text-sm">{exp.profile?.first_name} {exp.profile?.last_name}</p>
              <p className="text-xs text-muted-foreground capitalize">{exp.profile?.role || "·"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={activeTab === "verified" ? "default" : activeTab === "rejected" ? "destructive" : "secondary"} className="text-xs">
              {activeTab === "verified" && <><CheckCircle2 className="h-3 w-3 mr-1" /> Validée</>}
              {activeTab === "rejected" && <><XCircle className="h-3 w-3 mr-1" /> Refusée</>}
              {activeTab === "pending" && <><Clock className="h-3 w-3 mr-1" /> #{idx + 1}</>}
            </Badge>
          </div>
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Plateforme</p>
            <p className="font-medium">{exp.platform_name || "Non renseigné"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Durée</p>
            <p className="font-medium">{exp.duration || "Non renseigné"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Date</p>
            <p className="font-medium">{exp.experience_date || "Non renseigné"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Lieu</p>
            <p className="font-medium">{[exp.city, exp.country].filter(Boolean).join(", ") || "Non renseigné"}</p>
          </div>
        </div>

        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Animaux</p>
          <p className="text-sm">{exp.animal_types || "Non renseigné"}</p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Résumé</p>
          <p className="text-sm whitespace-pre-line bg-muted/50 p-3 rounded-lg">{exp.summary}</p>
        </div>

        {/* Admin note for rejected */}
        {exp.admin_note && activeTab === "rejected" && (
          <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-3">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Motif de refus</p>
            <p className="text-sm text-destructive">{exp.admin_note}</p>
          </div>
        )}

        {/* Submitted date */}
        <p className="text-xs text-muted-foreground">
          Soumise le {format(new Date(exp.created_at), "dd MMMM yyyy", { locale: fr })}
        </p>

        {/* Screenshots */}
        {exp.screenshot_urls?.length > 0 && (
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1">
              <Image className="h-3 w-3" /> Captures ({exp.screenshot_urls.length})
            </p>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {exp.screenshot_urls.map((path: string, i: number) => {
                const url = signedUrls[path];
                if (!url) return <div key={i} className="h-52 w-40 bg-muted rounded-lg animate-pulse" />;
                return (
                  <img
                    key={i}
                    src={url}
                    alt={`Capture ${i + 1}`}
                    className="h-52 rounded-lg border border-border object-contain bg-muted cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => setZoomedImg(url)}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Actions, only for pending */}
        {activeTab === "pending" && (
          <div className="flex items-center gap-3 pt-2 border-t border-border">
            <ConfirmDialog
              trigger={<Button size="sm" className="gap-1.5"><CheckCircle2 className="h-4 w-4" /> Valider</Button>}
              title="Valider cette expérience ?"
              description="Elle apparaît sur le profil public du membre, qui reçoit une notification."
              confirmLabel="Valider"
              onConfirm={() => handleVerify(exp.id, exp.user_id)}
            />
            <Button size="sm" variant="destructive" className="gap-1.5" onClick={() => setRejectModal({ open: true, id: exp.id, reason: "", customReason: "" })}>
              <XCircle className="h-4 w-4" /> Refuser
            </Button>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setComplementModal({ open: true, id: exp.id, userId: exp.user_id, message: "" })}>
              <MessageSquare className="h-4 w-4" /> Demander un complément
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Expériences" description="Expériences de garde déclarées hors Guardiens, à vérifier." />

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as StatusFilter)}>
        <TabsList>
          <TabsTrigger value="pending" className="gap-1.5">
            <Clock className="h-3.5 w-3.5" /> En attente
            {(countsError || counts.pending > 0) && <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">{countsError ? "?" : counts.pending}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="verified" className="gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" /> Validées ({countsError ? "?" : counts.verified})
          </TabsTrigger>
          <TabsTrigger value="rejected" className="gap-1.5">
            <XCircle className="h-3.5 w-3.5" /> Refusées ({countsError ? "?" : counts.rejected})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          {loading ? (
            <div className="text-muted-foreground py-8 text-center">Chargement…</div>
          ) : listError ? (
            <ErrorState detail="Les expériences n'ont pas pu être lues." onRetry={() => void fetchExperiences()} />
          ) : experiences.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">
                {activeTab === "pending" && "Toutes les expériences ont été vérifiées."}
                {activeTab === "verified" && "Aucune expérience validée pour le moment"}
                {activeTab === "rejected" && "Aucune expérience refusée"}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {experiences.map((exp, idx) => renderExperienceCard(exp, idx))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Zoomed image modal */}
      <Dialog open={!!zoomedImg} onOpenChange={(o) => !o && setZoomedImg(null)}>
        <DialogContent className="max-w-3xl">
          <DialogTitle className="sr-only">Capture d'écran agrandie</DialogTitle>
          <DialogDescription className="sr-only">Aperçu agrandi de la capture d'écran soumise.</DialogDescription>
          {zoomedImg && <img src={zoomedImg} alt="Capture" className="w-full rounded-lg" />}
        </DialogContent>
      </Dialog>

      {/* Reject modal */}
      <Dialog open={rejectModal.open} onOpenChange={(o) => !o && setRejectModal({ open: false, id: "", reason: "", customReason: "" })}>
        <DialogContent>
          <DialogHeader><DialogTitle>Refuser l'expérience</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Sélectionnez le motif de refus :</p>
            <div className="flex flex-wrap gap-2">
              {rejectionReasons.map((r) => (
                <Button key={r} variant={rejectModal.reason === r ? "default" : "outline"} size="sm"
                  onClick={() => setRejectModal((s) => ({ ...s, reason: r }))}>
                  {r}
                </Button>
              ))}
            </div>
            {rejectModal.reason === "Autre" && (
              <Textarea value={rejectModal.customReason} onChange={(e) => setRejectModal((s) => ({ ...s, customReason: e.target.value }))} placeholder="Précisez…" rows={2} />
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectModal({ open: false, id: "", reason: "", customReason: "" })}>Annuler</Button>
            <Button variant="destructive" onClick={handleReject} disabled={!rejectModal.reason || (rejectModal.reason === "Autre" && !rejectModal.customReason)}>Refuser</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Complement modal */}
      <Dialog open={complementModal.open} onOpenChange={(o) => !o && setComplementModal({ open: false, id: "", userId: "", message: "" })}>
        <DialogContent>
          <DialogHeader><DialogTitle>Demander un complément</DialogTitle></DialogHeader>
          <Textarea value={complementModal.message} onChange={(e) => setComplementModal((s) => ({ ...s, message: e.target.value }))} placeholder="Que manque-t-il ? Exemple : une capture plus lisible, des dates précises…" rows={3} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setComplementModal({ open: false, id: "", userId: "", message: "" })}>Annuler</Button>
            <Button onClick={handleComplement} disabled={!complementModal.message.trim()}>Envoyer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminExperienceVerification;