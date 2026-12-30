import { saveOrWarn } from "@/lib/checkedWrite";
import { fetchMyProfile } from "@/lib/myProfile";
import { useState, useEffect } from "react";
import { alertRadiusOptions, clampAlertRadius, MUTUAL_AID_RADIUS_LINE, showMutualAidRadiusLine } from "@/lib/alertRadius";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import PostalCodeCityFields from "@/components/profile/PostalCodeCityFields";
import { Link } from "@/lib/router-compat";
import OutingAlertsCard from "@/components/settings/OutingAlertsCard";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { OUTINGS_FLAG } from "@/lib/outingsFlag";

interface AlertPref {
  id: string;
  label: string;
  zone_type: string;
  city: string | null;
  postal_code: string | null;
  radius_km: number | null;
  departement: string | null;
  region_code: string | null;
  alert_types: string[];
  heure_envoi: string;
  frequence: string;
  active: boolean;
  created_at: string;
}

interface EmailPrefs {
  product: boolean;
  alerts: boolean;
  digests: boolean;
  daily: boolean;
  frequency: string;
  radius: number;
}

const AlertsSection = ({ user }: { user: any }) => {
  const [alertes, setAlertes] = useState<AlertPref[]>([]);
  const [loadingAlertes, setLoadingAlertes] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingLabelId, setEditingLabelId] = useState<string | null>(null);
  const [editingLabelValue, setEditingLabelValue] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AlertPref | null>(null);

  // Lot SORT4 : réglage des alertes sorties, quand la rubrique est ouverte.
  const outingsOpen = useFeatureFlag(OUTINGS_FLAG).enabled;
  const [myPostalCode, setMyPostalCode] = useState<string | null>(null);
  // Lot REG1 : ce que lisent les envois (email_preferences), jamais l'ancien champ du profil.
  const [emailPrefs, setEmailPrefs] = useState<EmailPrefs | null>(null);
  const [resuming, setResuming] = useState(false);

  const [formLabel, setFormLabel] = useState("");
  const [formZoneType, setFormZoneType] = useState<"rayon" | "departement" | "region">("rayon");
  const [formCity, setFormCity] = useState("");
  const [formPostalCode, setFormPostalCode] = useState("");
  const [formRadiusKm, setFormRadiusKm] = useState(15);
  const [formDepartement, setFormDepartement] = useState("");
  const [formAlertTypes, setFormAlertTypes] = useState<string[]>(["gardes", "missions"]);
  const [formHeure, setFormHeure] = useState("08:00");
  const [formFrequence, setFormFrequence] = useState<"quotidien" | "hebdo">("quotidien");
  const [saving, setSaving] = useState(false);

  // Lot E20 : une alerte « Entraide » seule redescend à 30 km au plus.
  useEffect(() => {
    setFormRadiusKm((r) => clampAlertRadius(r, formAlertTypes));
  }, [formAlertTypes]);

  useEffect(() => {
    if (!user) return;
    supabase.from("alert_preferences").select("*").eq("user_id", user.id).order("created_at", { ascending: true })
      .then(({ data }) => { setAlertes((data as AlertPref[]) || []); setLoadingAlertes(false); });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    fetchMyProfile(user.id!, { fresh: true })
      .then(({ data }) => {
        setMyPostalCode(((data as any)?.postal_code as string | null) || null);
      });
    supabase.from("email_preferences")
      .select("product_emails, alert_emails, digest_emails, nearby_daily_digest, sit_alert_frequency, nearby_daily_radius_km")
      .eq("user_id", user.id).maybeSingle()
      .then(({ data, error }) => {
        if (error) return;
        setEmailPrefs({
          product: data?.product_emails !== false,
          alerts: data?.alert_emails !== false,
          digests: data?.digest_emails !== false,
          daily: data ? data.nearby_daily_digest === true : false,
          frequency: data?.sit_alert_frequency ?? "immediate",
          radius: data?.nearby_daily_radius_km ?? 30,
        });
      });
  }, [user]);

  const activeCount = alertes.filter((a) => a.active).length;

  const handleToggleActive = async (alerte: AlertPref) => {
    const newValue = !alerte.active;
    if (newValue && activeCount >= 3) {
      toast.error("Vous avez atteint le maximum de 3 zones actives.");
      return;
    }
    setAlertes((prev) => prev.map((a) => (a.id === alerte.id ? { ...a, active: newValue } : a)));
    const saved = await saveOrWarn(supabase.from("alert_preferences").update({ active: newValue }).eq("id", alerte.id).eq("user_id", user.id), "alerte-active");
    if (!saved) setAlertes((prev) => prev.map((a) => (a.id === alerte.id ? { ...a, active: !newValue } : a)));
  };

  const handleLabelBlur = async (alerte: AlertPref) => {
    setEditingLabelId(null);
    const trimmed = editingLabelValue.trim();
    if (!trimmed || trimmed === alerte.label) return;
    setAlertes((prev) => prev.map((a) => (a.id === alerte.id ? { ...a, label: trimmed } : a)));
    const saved = await saveOrWarn(supabase.from("alert_preferences").update({ label: trimmed }).eq("id", alerte.id).eq("user_id", user.id), "alerte-nom");
    if (!saved) setAlertes((prev) => prev.map((a) => (a.id === alerte.id ? { ...a, label: alerte.label } : a)));
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleteTarget(null);
    const deleted = await saveOrWarn(supabase.from("alert_preferences").delete().eq("id", id).eq("user_id", user.id), "alerte-suppression", "Alerte non supprimée. Réessayez dans un instant.");
    if (!deleted) return;
    setAlertes((prev) => prev.filter((a) => a.id !== id));
    toast.success("Alerte supprimée.");
  };

  const resetForm = () => {
    setFormLabel(""); setFormZoneType("rayon"); setFormCity(""); setFormPostalCode("");
    setFormRadiusKm(15); setFormDepartement(""); setFormAlertTypes(["gardes", "missions"]);
    setFormHeure("08:00"); setFormFrequence("quotidien"); setShowForm(false);
  };

  const handleCreate = async () => {
    if (!formLabel.trim()) { toast.error("Veuillez saisir un nom pour la zone."); return; }
    if (formAlertTypes.length === 0) { toast.error("Sélectionnez au moins un type d'annonce."); return; }
    if (formZoneType === "rayon" && !formCity) { toast.error("Veuillez saisir une ville."); return; }
    if (formZoneType === "departement" && !/^\d{2,3}$/.test(formDepartement)) {
      toast.error("Veuillez saisir un code département valide (2 ou 3 chiffres).");
      return;
    }
    setSaving(true);
    const { data, error } = await supabase.rpc("create_alert_preference", {
      p_label: formLabel.trim(),
      p_zone_type: formZoneType,
      p_city: (formZoneType === "rayon" ? formCity : null) as never,
      p_postal_code: (formZoneType === "rayon" ? formPostalCode : null) as never,
      p_radius_km: (formZoneType === "rayon" ? formRadiusKm : null) as never,
      p_departement: (formZoneType === "departement" ? formDepartement : null) as never,
      p_region_code: (formZoneType === "region" ? "FR" : null) as never,
      p_alert_types: formAlertTypes,
      p_heure_envoi: formHeure,
      p_frequence: formFrequence,
    });
    setSaving(false);
    if (error) {
      if (error.message?.includes("Maximum 3 zones")) toast.error("Vous avez atteint le maximum de 3 zones actives.");
      else toast.error("Une erreur est survenue. Veuillez réessayer.");
      return;
    }
    setAlertes((prev) => [...prev, {
      id: data as string, label: formLabel.trim(), zone_type: formZoneType,
      city: formZoneType === "rayon" ? formCity : null,
      postal_code: formZoneType === "rayon" ? formPostalCode : null,
      radius_km: formZoneType === "rayon" ? formRadiusKm : null,
      departement: formZoneType === "departement" ? formDepartement : null,
      region_code: formZoneType === "region" ? "FR" : null,
      alert_types: formAlertTypes, heure_envoi: formHeure, frequence: formFrequence,
      active: true, created_at: new Date().toISOString(),
    }]);
    toast.success("Alerte créée avec succès.");
    resetForm();
  };

  /** Le résumé part quand ses trois conditions sont réunies (send-nearby-daily-digest et son contrôle d'envoi). */
  const dailyOn = !!emailPrefs && emailPrefs.daily && emailPrefs.product && emailPrefs.digests;
  const zonesPaused = !!emailPrefs && (!emailPrefs.product || !emailPrefs.alerts) && alertes.some((a) => a.active);

  const handleDailyToggle = async (next: boolean) => {
    if (!emailPrefs) return;
    const previous = emailPrefs;
    setEmailPrefs({ ...emailPrefs, daily: next });
    const saved = await saveOrWarn(supabase.rpc("patch_my_email_preferences" as any, { p_nearby_daily_digest: next } as any), "resume-quotidien");
    if (!saved) setEmailPrefs(previous);
  };

  const handleResume = async () => {
    if (!emailPrefs) return;
    setResuming(true);
    const saved = await saveOrWarn(supabase.rpc("patch_my_email_preferences" as any, { p_product_emails: true, p_alert_emails: true } as any), "zones-reprise")
      && await saveOrWarn(supabase.rpc("lift_my_unsubscribe" as any), "zones-reprise-desinscription");
    setResuming(false);
    if (!saved) return;
    setEmailPrefs({ ...emailPrefs, product: true, alerts: true });
    toast.success("Vos zones d'alerte reprennent.");
  };

  const zoneDescription = (a: AlertPref) => {
    // Lot LIS11 : sans ville enregistrée, « null · 30 km » s'affichait.
    if (a.zone_type === "rayon") return a.city ? `${a.city} · ${a.radius_km} km` : `Dans un rayon de ${a.radius_km} km`;
    if (a.zone_type === "departement") return `Département ${a.departement}`;
    return "France entière";
  };

  // Lot E20 : une alerte « Entraide » seule propose au plus 30 km ; avec les
  // gardes, 50 et 100 km restent pour les gardes et une phrase dit la règle.
  const radiusOptions = alertRadiusOptions(formAlertTypes);
  const mutualAidLine = showMutualAidRadiusLine(formAlertTypes, formZoneType, formRadiusKm);

  return (
    <>
      {outingsOpen && <OutingAlertsCard postalCode={myPostalCode} />}
      <section>
        <div className="flex items-center gap-2 mb-1">
          <MapPin className="h-5 w-5 text-primary" />
          <h2 className="font-heading text-lg font-semibold">Alertes annonces</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Recevez un email quand de nouvelles annonces apparaissent dans vos zones configurées.
        </p>

        {zonesPaused && (
          <div data-testid="zones-paused" className="mb-4 space-y-3 rounded-lg border border-warning/30 bg-warning/10 p-4">
            <p className="text-sm">
              <strong>Vos zones sont en pause.</strong> Vous avez coupé une partie de nos emails, et ces alertes se sont arrêtées avec eux. Les rallumer remet aussi en route les conseils et les rappels d'avis.
            </p>
            <Button variant="outline" size="sm" onClick={() => void handleResume()} disabled={resuming}>
              {resuming ? "Enregistrement…" : "Rallumer ces emails"}
            </Button>
          </div>
        )}

        {loadingAlertes ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => (<Skeleton key={i} className="h-16 w-full rounded-lg" />))}</div>
        ) : alertes.length === 0 && !showForm ? (
          <div className="bg-muted rounded-lg p-6 text-center">
            <p className="text-sm text-muted-foreground mb-3">Vous n'avez pas encore configuré d'alerte.</p>
            <Button onClick={() => setShowForm(true)}>Créer votre première alerte</Button>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {alertes.map((alerte) => (
                <div key={alerte.id} className="bg-card border rounded-lg p-4 flex items-start gap-4">
                  <Switch aria-label={`Alerte ${alerte.label || "sans nom"}`} checked={alerte.active} onCheckedChange={() => handleToggleActive(alerte)} />
                  <div className="flex-1 min-w-0">
                    {editingLabelId === alerte.id ? (
                      <Input autoFocus value={editingLabelValue}
                        onChange={(e) => setEditingLabelValue(e.target.value)}
                        onBlur={() => handleLabelBlur(alerte)}
                        onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
                        className="h-7 text-sm font-medium px-1 py-0" />
                    ) : (
                      <span className="font-medium cursor-pointer hover:underline"
                        onClick={() => { setEditingLabelId(alerte.id); setEditingLabelValue(alerte.label); }}>
                        {alerte.label}
                      </span>
                    )}
                    <p className="text-sm text-muted-foreground">{zoneDescription(alerte)}</p>
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {alerte.alert_types.map((t) => (
                        <Badge key={t} variant="secondary" className="text-xs">
                          {t === "gardes" ? "Gardes" : "Entraide"}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {alerte.heure_envoi} · {alerte.frequence === "quotidien" ? "Tous les jours" : "Chaque lundi"}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" className="ml-auto shrink-0" onClick={() => setDeleteTarget(alerte)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            {activeCount < 3 ? (
              <Button variant="outline" className="w-full mt-3" onClick={() => setShowForm(true)} disabled={showForm}>
                <Plus className="h-4 w-4 mr-1" /> Ajouter une zone
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground text-center mt-3">
                Vous avez atteint le maximum de 3 zones actives.
              </p>
            )}
          </>
        )}

        {showForm && (
          <div className="mt-4 border-t pt-4 space-y-4">
            <div className="space-y-2">
              <Label>Nom de la zone</Label>
              <Input placeholder="Ex : Autour de Lyon" value={formLabel} onChange={(e) => setFormLabel(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Type de zone</Label>
              <div className="flex gap-2 flex-wrap">
                {([
                  { value: "rayon", label: "Par rayon" },
                  { value: "departement", label: "Par département" },
                  { value: "region", label: "France entière" },
                ] as const).map((opt) => (
                  <button key={opt.value} type="button" onClick={() => setFormZoneType(opt.value)}
                    className={`border rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      formZoneType === opt.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:bg-accent"
                    }`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {formZoneType === "rayon" && (
              <>
                <PostalCodeCityFields city={formCity} postalCode={formPostalCode}
                  onChange={(partial) => {
                    if (partial.city !== undefined) setFormCity(partial.city);
                    if (partial.postal_code !== undefined) setFormPostalCode(partial.postal_code);
                  }} required />
                <div className="space-y-2">
                  <Label>Rayon</Label>
                  <div className="flex gap-2 flex-wrap">
                    {radiusOptions.map((r) => (
                      <button key={r} type="button" onClick={() => setFormRadiusKm(r)}
                        className={`border rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                          formRadiusKm === r
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border text-muted-foreground hover:bg-accent"
                        }`}>
                        {r} km
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {formZoneType === "departement" && (
              <div className="space-y-2">
                <Label>Code département (ex : 69, 38, 01)</Label>
                <Input value={formDepartement}
                  onChange={(e) => setFormDepartement(e.target.value.replace(/\D/g, "").slice(0, 3))}
                  inputMode="numeric" maxLength={3} placeholder="69" className="w-24" />
              </div>
            )}

            {formZoneType === "region" && (
              <p className="text-sm text-muted-foreground">
                Vous recevrez les annonces publiées dans toute la France.
              </p>
            )}

            <div className="space-y-2">
              <Label>Je veux être alerté(e) pour</Label>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Checkbox id="alert-gardes" checked={formAlertTypes.includes("gardes")}
                    onCheckedChange={(checked) => setFormAlertTypes((prev) => checked ? [...prev, "gardes"] : prev.filter((t) => t !== "gardes"))} />
                  <Label htmlFor="alert-gardes" className="text-sm font-normal">Gardes</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="alert-missions" checked={formAlertTypes.includes("missions")}
                    onCheckedChange={(checked) => setFormAlertTypes((prev) => checked ? [...prev, "missions"] : prev.filter((t) => t !== "missions"))} />
                  <Label htmlFor="alert-missions" className="text-sm font-normal">Entraide</Label>
                </div>
              </div>
              {mutualAidLine && (
                <p className="text-sm text-muted-foreground">{MUTUAL_AID_RADIUS_LINE}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Heure de réception</Label>
              <Select value={formHeure} onValueChange={setFormHeure}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="08:00">8h00</SelectItem>
                  <SelectItem value="12:00">12h00</SelectItem>
                  <SelectItem value="18:00">18h00</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Fréquence</Label>
              <div className="flex gap-2">
                {([
                  { value: "quotidien", label: "Quotidien" },
                  { value: "hebdo", label: "Hebdomadaire (chaque lundi)" },
                ] as const).map((opt) => (
                  <button key={opt.value} type="button" onClick={() => setFormFrequence(opt.value)}
                    className={`border rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      formFrequence === opt.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:bg-accent"
                    }`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={resetForm}>Annuler</Button>
              <Button onClick={handleCreate} disabled={saving}>
                {saving ? "Enregistrement..." : "Enregistrer cette alerte"}
              </Button>
            </div>
          </div>
        )}
      </section>

      <Separator className="my-6" />

      <section>
        <h2 className="font-heading text-lg font-semibold mb-2">Autour de vous</h2>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm">Résumé quotidien</p>
            <p className="text-sm text-muted-foreground">
              Le matin, les annonces et coups de main publiés depuis la veille{emailPrefs ? ` à moins de ${emailPrefs.radius} km` : ""} de chez vous, quand il y en a.
            </p>
          </div>
          <Switch aria-label="Résumé quotidien des annonces" checked={dailyOn && emailPrefs?.frequency === "immediate"} onCheckedChange={handleDailyToggle}
            disabled={!emailPrefs || !emailPrefs.product || !emailPrefs.digests || emailPrefs.frequency !== "immediate"} />
        </div>
        {emailPrefs && (!emailPrefs.product || !emailPrefs.digests || emailPrefs.frequency !== "immediate") && (
          <p className="mt-2 text-sm text-muted-foreground">
            Ce résumé suit vos choix d'emails.{" "}
            <Link to="/email-preferences" className="text-primary underline underline-offset-2">Régler mes emails</Link>
          </p>
        )}
      </section>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer cette alerte ?</DialogTitle>
            <DialogDescription>
              Vous ne recevrez plus d'emails pour la zone « {deleteTarget?.label} ».
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Annuler</Button>
            <Button variant="destructive" onClick={handleDelete}>Supprimer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AlertsSection;
