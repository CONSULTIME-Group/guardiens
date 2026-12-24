import { saveOrWarn } from "@/lib/checkedWrite";
import { adminLabel } from "@/lib/admin/labels";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useState, useEffect, useCallback } from "react";
import { refreshAdminBadges } from "@/hooks/useAdminBadges";
import { supabase } from "@/integrations/supabase/client";
import { reportAdminReadError, UNAVAILABLE_LABEL } from "@/lib/admin/readError";
import { ErrorState } from "@/components/admin/ui";
import { competenceInsertError } from "@/lib/admin/competenceErrors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, X, Pencil, AlertTriangle, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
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

interface SkillRow {
  id: string;
  label: string;
  normalized_label: string;
  category: string | null;
  status: string;
  usage_count: number;
  created_at: string;
  first_submitted_by: string | null;
  merged_into: string | null;
  ai_verdict: string | null;
  ai_reason: string | null;
  ai_duplicate_of_label: string | null;
  ai_suggested_label: string | null;
  ai_checked_at: string | null;
}

interface CompetenceRow {
  id: string;
  label: string;
  categorie: string;
  usage_count: number;
  created_at: string;
}

type FilterStatus = "pending" | "approved" | "rejected" | "all";

const CATEGORY_LABELS: Record<string, string> = {
  jardin: "Jardin",
  animaux: "Animaux",
  competences: "Compétences",
  competences_savoirs: "Compétences & Savoirs",
  coups_de_main: "Coups de main",
};

const AdminSkills = () => {
  const { toast } = useToast();
  const [skills, setSkills] = useState<SkillRow[]>([]);
  const [competences, setCompetences] = useState<CompetenceRow[]>([]);
  const [filter, setFilter] = useState<FilterStatus>("pending");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0, members: 0 });
  const [staleCount, setStaleCount] = useState(0);
  // Lot ADM16 (lot C CO1) : lectures en échec dites, jamais « Référentiel (0) ».
  const [skillsError, setSkillsError] = useState(false);
  const [competencesError, setCompetencesError] = useState(false);
  const [newCompLabel, setNewCompLabel] = useState("");
  const [newCompCategorie, setNewCompCategorie] = useState("jardin");
  const [pendingCompetences, setPendingCompetences] = useState<{ label: string; count: number; sources: string[] }[]>([]);
  const [rejectModal, setRejectModal] = useState<{ open: boolean; label: string; count: number }>({
    open: false, label: "", count: 0,
  });
  const [rejecting, setRejecting] = useState(false);

  const fetchSkills = useCallback(async () => {
    setLoading(true);

    let query = supabase
      .from("skills_library")
      .select("*")
      .order("usage_count", { ascending: false });

    if (filter !== "all") {
      query = query.eq("status", filter);
    }

    const { data, error: listError } = await query;
    if (listError) {
      reportAdminReadError("Compétences libres : liste", listError);
      setSkillsError(true);
      setSkills([]);
      setLoading(false);
      return;
    }
    setSkills((data as any as SkillRow[]) || []);

    // Fetch counts
    const [pendingRes, approvedRes, rejectedRes, staleRes] = await Promise.all([
      supabase.from("skills_library").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("skills_library").select("id", { count: "exact", head: true }).eq("status", "approved"),
      supabase.from("skills_library").select("id", { count: "exact", head: true }).eq("status", "rejected"),
      supabase.from("skills_library").select("id", { count: "exact", head: true })
        .eq("status", "pending")
        .lt("created_at", new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()),
    ]);

    const memberRes = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .neq("custom_skills", "[]");

    const countFailed = [pendingRes, approvedRes, rejectedRes, staleRes, memberRes].find((r) => r.error);
    if (countFailed) {
      reportAdminReadError("Compétences libres : compteurs", countFailed.error);
      setSkillsError(true);
      setLoading(false);
      return;
    }
    setSkillsError(false);
    setCounts({
      pending: pendingRes.count || 0,
      approved: approvedRes.count || 0,
      rejected: rejectedRes.count || 0,
      members: memberRes.count || 0,
    });
    setStaleCount(staleRes.count || 0);
    setLoading(false);
  }, [filter]);

  const fetchCompetences = useCallback(async () => {
    const { data, error } = await supabase
      .from("competences_validees")
      .select("*")
      .order("usage_count", { ascending: false });
    if (error) {
      reportAdminReadError("Compétences : référentiel", error);
      setCompetencesError(true);
      setCompetences([]);
      return;
    }
    setCompetencesError(false);
    setCompetences((data as any as CompetenceRow[]) || []);
  }, []);

  // Lot A10 : fonction admin sans plafond, même définition que la pastille du menu.
  const [pendingLoaded, setPendingLoaded] = useState(false);
  const [pendingError, setPendingError] = useState(false);
  const fetchPendingCompetences = useCallback(async () => {
    const { data, error } = await supabase.rpc("admin_a10_pending_competences" as any);
    if (error) {
      setPendingError(true);
      reportAdminReadError("Compétences en attente", error);
    } else {
      setPendingError(false);
      setPendingCompetences(
        ((data ?? []) as unknown as Array<{ label: string; usage_count: number }>).map((r) => ({
          label: r.label, count: Number(r.usage_count) || 0, sources: [],
        })),
      );
    }
    setPendingLoaded(true);
  }, []);

  const [tab, setTab] = useState<string>("competences");
  const [tabChosen, setTabChosen] = useState(false);
  useEffect(() => {
    if (tabChosen || !pendingLoaded || loading) return;
    if (pendingCompetences.length > 0) setTab("pending");
    else if (counts.pending > 0) setTab("legacy");
    setTabChosen(true);
  }, [tabChosen, pendingLoaded, loading, pendingCompetences.length, counts.pending]);

  useEffect(() => { fetchSkills(); }, [fetchSkills]);
  useEffect(() => { fetchCompetences(); fetchPendingCompetences(); }, [fetchCompetences, fetchPendingCompetences]);

  const handleApprove = async (skill: SkillRow, newLabel?: string) => {
    const { error } = await supabase.rpc("admin_update_skill_status", {
      p_skill_id: skill.id,
      p_new_status: "approved",
      p_new_label: (newLabel || null) as never,
    });
    if (error) { toast({ description: "Erreur lors de l'approbation." }); return; }
    setEditingId(null);
    toast({ description: `Compétence "${newLabel || skill.label}" approuvée.` });
    fetchSkills();
    refreshAdminBadges();
  };

  const handleReject = async (skill: SkillRow) => {
    const { error } = await supabase.rpc("admin_update_skill_status", {
      p_skill_id: skill.id,
      p_new_status: "rejected",
      p_new_label: null as never,
    });
    if (error) { toast({ description: "Erreur lors du refus." }); return; }
    toast({ description: `Compétence "${skill.label}" refusée.` });
    fetchSkills();
    refreshAdminBadges();
  };

  const handleValidateCompetence = async (label: string) => {
    const { error } = await supabase.from("competences_validees").insert({
      label,
      categorie: "competences_savoirs",
    } as any);
    if (error) {
      toast({ variant: "destructive", description: competenceInsertError(error, label) });
      return;
    }
    toast({ description: `"${label}" ajoutée au référentiel.` });
    fetchCompetences();
    fetchPendingCompetences();
    refreshAdminBadges();
  };

  const confirmRejectCompetence = async () => {
    const label = rejectModal.label;
    if (!label) return;
    setRejecting(true);
    const { data, error } = await supabase.rpc("admin_reject_competence_label", { p_label: label });
    if (error) {
      toast({ description: "Erreur lors du refus." });
      setRejecting(false);
      return;
    }
    const affected = (data as number | null) ?? 0;
    // Audit trail
    const { data: userData } = await supabase.auth.getUser();
    const adminId = userData.user?.id;
    if (adminId) {
      await saveOrWarn(supabase.from("admin_action_logs").insert({
        admin_id: adminId,
        action: "reject_competence_label",
        target_type: "competence",
        target_id: null,
        metadata: { label, affected_profiles: affected, submissions: rejectModal.count },
      }), "journal-equipe", "Action faite, journal de l'équipe à compléter.");
    }
    toast({ description: `"${label}" refusée et retirée de ${affected} profil(s).` });
    setRejecting(false);
    setRejectModal({ open: false, label: "", count: 0 });
    fetchPendingCompetences();
    refreshAdminBadges();
  };


  const handleAddCompetence = async () => {
    if (!newCompLabel.trim()) return;
    const { error } = await supabase.from("competences_validees").insert({
      label: newCompLabel.trim(),
      categorie: newCompCategorie,
    } as any);
    if (error) {
      toast({ variant: "destructive", description: competenceInsertError(error, newCompLabel.trim()) });
      return;
    }
    setNewCompLabel("");
    toast({ description: `"${newCompLabel.trim()}" ajoutée.` });
    fetchCompetences();
  };

  const isStale = (createdAt: string) => {
    return new Date(createdAt) < new Date(Date.now() - 48 * 60 * 60 * 1000);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Compétences" description="Référentiel des compétences et libellés proposés par les membres." />

      <Tabs value={tab} onValueChange={(v) => { setTab(v); setTabChosen(true); }}>
        <TabsList>
          <TabsTrigger value="competences">Référentiel ({competencesError ? UNAVAILABLE_LABEL : competences.length})</TabsTrigger>
          <TabsTrigger value="pending">En attente ({pendingError ? UNAVAILABLE_LABEL : pendingCompetences.length})</TabsTrigger>
          <TabsTrigger value="legacy">Compétences libres ({skillsError ? UNAVAILABLE_LABEL : counts.pending})</TabsTrigger>
        </TabsList>

        {/* Tab: Référentiel competences_validees */}
        <TabsContent value="competences" className="space-y-4 mt-4">
          {/* Add new */}
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label className="text-xs text-muted-foreground">Nouvelle compétence</label>
              <Input value={newCompLabel} onChange={e => setNewCompLabel(e.target.value)} placeholder="Ex : Toilettage canin" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Catégorie</label>
              <select
                value={newCompCategorie}
                onChange={e => setNewCompCategorie(e.target.value)}
                className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="jardin">Jardin</option>
                <option value="animaux">Animaux</option>
                <option value="competences_savoirs">Compétences & Savoirs</option>
                <option value="coups_de_main">Coups de main</option>
              </select>
            </div>
            <Button onClick={handleAddCompetence} disabled={!newCompLabel.trim()} size="sm">
              <Plus className="h-4 w-4 mr-1" /> Ajouter
            </Button>
          </div>

          {competencesError && <ErrorState detail="Le référentiel n'a pas pu être lu." onRetry={() => void fetchCompetences()} />}
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Libellé</th>
                  <th className="text-left px-4 py-3 font-medium">Catégorie</th>
                  <th className="text-center px-4 py-3 font-medium">Utilisations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {competences.map(c => (
                  <tr key={c.id}>
                    <td className="px-4 py-3">{c.label}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs bg-primary/10 text-primary rounded-full px-2 py-0.5">
                        {CATEGORY_LABELS[c.categorie] || adminLabel(c.categorie)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">{c.usage_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Tab: Pending competences from profiles */}
        <TabsContent value="pending" className="space-y-4 mt-4">
          {pendingCompetences.length === 0 ? (
            <p className="text-muted-foreground text-sm py-8 text-center">{pendingError ? "Liste indisponible, la lecture a échoué." : "Aucune compétence en attente de validation."}</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">Libellé proposé</th>
                    <th className="text-center px-4 py-3 font-medium">Soumissions</th>
                    <th className="text-right px-4 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pendingCompetences.map(pc => (
                    <tr key={pc.label}>
                      <td className="px-4 py-3 font-medium">{pc.label}</td>
                      <td className="px-4 py-3 text-center">{pc.count}×</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 justify-end">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 px-2 text-primary"
                            onClick={() => handleValidateCompetence(pc.label)}
                            title="Valider et ajouter au référentiel"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 px-2 text-destructive"
                            onClick={() => setRejectModal({ open: true, label: pc.label, count: pc.count })}
                            disabled={rejecting && rejectModal.label === pc.label}
                            title="Refuser et retirer des profils"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        {/* Tab: Legacy skills_library */}
        <TabsContent value="legacy" className="space-y-4 mt-4">
          <p className="text-sm text-muted-foreground">
            {skillsError ? UNAVAILABLE_LABEL : `${counts.pending} en attente · ${counts.approved} approuvées · ${counts.members || 0} membres concernés`}
          </p>

          {staleCount > 0 && (
            <div className="flex items-center gap-3 rounded-xl border border-warning/20 bg-warning-soft p-4">
              <AlertTriangle className="h-5 w-5 text-warning shrink-0" />
              <p className="text-sm text-warning-foreground font-medium">
                {staleCount} compétence(s) en attente depuis plus de 48h.
              </p>
            </div>
          )}

          <div className="flex gap-2 flex-wrap">
            {(["pending", "approved", "rejected", "all"] as FilterStatus[]).map(s => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  filter === s
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground hover:bg-muted/80"
                }`}
              >
                {s === "pending" && `En attente (${counts.pending})`}
                {s === "approved" && "Approuvées"}
                {s === "rejected" && "Refusées"}
                {s === "all" && "Toutes"}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="text-muted-foreground text-sm py-8 text-center">Chargement...</p>
          ) : skillsError ? (
            <ErrorState detail="Les compétences libres n'ont pas pu être lues." onRetry={() => void fetchSkills()} />
          ) : skills.length === 0 ? (
            <p className="text-muted-foreground text-sm py-8 text-center">Aucune compétence dans ce filtre.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">Libellé proposé</th>
                    <th className="text-left px-4 py-3 font-medium">Normalisé</th>
                    <th className="text-left px-4 py-3 font-medium">Catégorie</th>
                    <th className="text-left px-4 py-3 font-medium">Journal IA</th>
                    <th className="text-center px-4 py-3 font-medium">Utilisations</th>
                    <th className="text-left px-4 py-3 font-medium">Date</th>
                    <th className="text-right px-4 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {skills.map(skill => {
                    const verdictMeta = (() => {
                      switch (skill.ai_verdict) {
                        case "inappropriate":
                          return { label: "Inapproprié", cls: "bg-destructive/10 text-destructive" };
                        case "duplicate":
                          return { label: "Doublon", cls: "bg-warning/15 text-warning-foreground" };
                        case "to_review":
                          return { label: "À examiner", cls: "bg-info/10 text-info-foreground" };
                        default:
                          return null;
                      }
                    })();
                    return (
                    <tr
                      key={skill.id}
                      className={skill.status === "pending" && isStale(skill.created_at) ? "bg-warning-soft/40" : ""}
                    >
                      <td className="px-4 py-3">{skill.label}</td>
                      <td className="px-4 py-3 text-muted-foreground">{skill.normalized_label}</td>
                      <td className="px-4 py-3">
                        {skill.category ? (
                          <span className="text-xs bg-primary/10 text-primary rounded-full px-2 py-0.5">
                            {CATEGORY_LABELS[skill.category] || adminLabel(skill.category)}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">,</span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {verdictMeta ? (
                          <div className="flex flex-col gap-1 max-w-xs">
                            <span className={`inline-flex w-fit text-xs rounded-full px-2 py-0.5 font-medium ${verdictMeta.cls}`}>
                              {verdictMeta.label}
                            </span>
                            {skill.ai_suggested_label && skill.ai_suggested_label !== skill.label && (
                              <span className="text-xs text-muted-foreground">
                                Suggestion : <em>{skill.ai_suggested_label}</em>
                              </span>
                            )}
                            {skill.ai_duplicate_of_label && (
                              <span className="text-xs text-muted-foreground">
                                Doublon de : <em>{skill.ai_duplicate_of_label}</em>
                              </span>
                            )}
                            {skill.ai_reason && (
                              <span className="text-xs text-muted-foreground italic line-clamp-2" title={skill.ai_reason}>
                                {skill.ai_reason}
                              </span>
                            )}
                            {skill.ai_checked_at && (
                              <span className="text-[10px] text-muted-foreground">
                                Analysé le {format(new Date(skill.ai_checked_at), "dd MMM HH:mm", { locale: fr })}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">Non analysé</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">{skill.usage_count}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {format(new Date(skill.created_at), "dd MMM yyyy", { locale: fr })}
                      </td>
                      <td className="px-4 py-3">
                        {skill.status === "pending" ? (
                          <div className="flex items-center gap-1 justify-end">
                            {editingId === skill.id ? (
                              <>
                                <Input
                                  value={editLabel}
                                  onChange={e => setEditLabel(e.target.value)}
                                  className="h-8 w-40 text-xs"
                                />
                                <Button size="sm" variant="ghost" className="h-8 px-2 text-primary" onClick={() => handleApprove(skill, editLabel)}>
                                  <Check className="h-4 w-4" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => setEditingId(null)}>
                                  <X className="h-4 w-4" />
                                </Button>
                              </>
                            ) : (
                              <>
                                <Button size="sm" variant="ghost" className="h-8 px-2 text-primary" onClick={() => handleApprove(skill)} title="Approuver">
                                  <Check className="h-4 w-4" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => { setEditingId(skill.id); setEditLabel(skill.label); }} title="Modifier + Approuver">
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <ConfirmDialog
                                  trigger={
                                    <Button size="sm" variant="ghost" className="h-8 px-2 text-destructive" title="Refuser">
                                      <X className="h-4 w-4" />
                                    </Button>
                                  }
                                  title="Refuser cette compétence ?"
                                  description={<>« <strong>{skill.label}</strong> » sera marquée comme refusée et ne sera plus proposée aux gardiens.</>}
                                  confirmLabel="Refuser"
                                  destructive
                                  onConfirm={() => handleReject(skill)}
                                />
                              </>
                            )}
                          </div>
                        ) : (
                          <span className={`text-xs font-medium ${
                            skill.status === "approved" ? "text-success" : "text-destructive"
                          }`}>
                            {skill.status === "approved" ? "Approuvée" : "Refusée"}
                          </span>
                        )}
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog
        open={rejectModal.open}
        onOpenChange={(v) => { if (!v && !rejecting) setRejectModal({ open: false, label: "", count: 0 }); }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Refuser la compétence « {rejectModal.label} » ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette compétence sera <strong>retirée de TOUS les profils</strong> qui la portent
              actuellement ({rejectModal.count} soumission{rejectModal.count > 1 ? "s" : ""}).
              Chaque personne reçoit une notification, et le refus rejoint le journal d'audit.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={rejecting}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              disabled={rejecting}
              onClick={(e) => { e.preventDefault(); confirmRejectCompetence(); }}
            >
              {rejecting ? "Suppression…" : "Confirmer le refus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminSkills;
