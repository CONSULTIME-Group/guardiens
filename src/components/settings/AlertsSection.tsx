import { useState, useEffect } from "react";
import { saveOrWarn } from "@/lib/checkedWrite";
import { alertRadiusOptions, clampAlertRadius, MUTUAL_AID_RADIUS_LINE, showMutualAidRadiusLine } from "@/lib/alertRadius";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import LoadFailed from "@/components/shared/LoadFailed";
import PostalCodeCityFields from "@/components/profile/PostalCodeCityFields";
import { LINK, SwitchRow } from "@/components/settings/kit";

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

/** Les distances proposées, et celle déjà enregistrée quand elle sort de la liste. */
const radiiFor = (a: AlertPref) =>
  [...new Set([...alertRadiusOptions(a.alert_types), ...(a.radius_km ? [a.radius_km] : [])])].sort((x, y) => x - y);

/**
 * Lot REG2 : les lieux surveillés, dans la page Emails et alertes. Chaque lieu
 * garde sa ville, sa distance, son horaire et son rythme : 112 lieux sur 511
 * ont une distance propre (30/12/2026). L'horaire et le rythme ne se proposent
 * plus à la création (8 h, chaque jour, pour 634 lieux sur 645).
 */
const AlertsSection = ({ user, rhythm }: { user: any; rhythm: "immediate" | "weekly" | "none" | null }) => {
  const [alertes, setAlertes] = useState<AlertPref[]>([]);
  const [loadingAlertes, setLoadingAlertes] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AlertPref | null>(null);

  const [formZoneType, setFormZoneType] = useState<"rayon" | "departement" | "region">("rayon");
  const [formCity, setFormCity] = useState("");
  const [formPostalCode, setFormPostalCode] = useState("");
  const [formRadiusKm, setFormRadiusKm] = useState(15);
  const [formDepartement, setFormDepartement] = useState("");
  const [formAlertTypes, setFormAlertTypes] = useState<string[]>(["gardes", "missions"]);
  const [saving, setSaving] = useState(false);

  // Lot E20 : une alerte « Entraide » seule redescend à 30 km au plus.
  useEffect(() => {
    setFormRadiusKm((r) => clampAlertRadius(r, formAlertTypes));
  }, [formAlertTypes]);

  useEffect(() => {
    if (!user) return;
    let current = true;
    setFailed(false);
    supabase.from("alert_preferences").select("*").eq("user_id", user.id).order("created_at", { ascending: true })
      .then(({ data, error }) => {
        if (!current) return;
        if (error) setFailed(true); else setAlertes((data as AlertPref[]) || []);
        setLoadingAlertes(false);
      });
    return () => { current = false; };
  }, [user, attempt]);

  const activeCount = alertes.filter((a) => a.active).length;

  const handleToggleActive = async (alerte: AlertPref) => {
    const newValue = !alerte.active;
    if (newValue && activeCount >= 3) {
      toast.error("Vous suivez déjà 3 lieux, le maximum. Mettez-en un en pause pour en ajouter un autre.");
      return;
    }
    setAlertes((prev) => prev.map((a) => (a.id === alerte.id ? { ...a, active: newValue } : a)));
    const saved = await saveOrWarn(supabase.from("alert_preferences").update({ active: newValue }).eq("id", alerte.id).eq("user_id", user.id), "alerte-active");
    if (!saved) setAlertes((prev) => prev.map((a) => (a.id === alerte.id ? { ...a, active: !newValue } : a)));
  };

  const handleRadius = async (alerte: AlertPref, radius: number) => {
    const previous = alerte.radius_km;
    setAlertes((prev) => prev.map((a) => (a.id === alerte.id ? { ...a, radius_km: radius } : a)));
    const saved = await saveOrWarn(supabase.from("alert_preferences").update({ radius_km: radius }).eq("id", alerte.id).eq("user_id", user.id), "alerte-distance");
    if (saved) toast.success("Réglage enregistré");
    else setAlertes((prev) => prev.map((a) => (a.id === alerte.id ? { ...a, radius_km: previous } : a)));
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleteTarget(null);
    const deleted = await saveOrWarn(supabase.from("alert_preferences").delete().eq("id", id).eq("user_id", user.id), "alerte-suppression", "Lieu non supprimé. Réessayez dans un instant.");
    if (!deleted) return;
    setAlertes((prev) => prev.filter((a) => a.id !== id));
    toast.success("Lieu supprimé.");
  };

  const resetForm = () => {
    setFormZoneType("rayon"); setFormCity(""); setFormPostalCode("");
    setFormRadiusKm(15); setFormDepartement(""); setFormAlertTypes(["gardes", "missions"]);
    setShowForm(false);
  };

  const handleCreate = async () => {
    if (formAlertTypes.length === 0) { toast.error("Sélectionnez au moins un type d'annonce."); return; }
    if (formZoneType === "rayon" && !formCity) { toast.error("Veuillez saisir une ville."); return; }
    if (formZoneType === "departement" && !/^\d{2,3}$/.test(formDepartement)) {
      toast.error("Veuillez saisir un code département valide (2 ou 3 chiffres).");
      return;
    }
    const label = (formZoneType === "rayon" ? formCity : formZoneType === "departement" ? `Département ${formDepartement}` : "France entière");
    setSaving(true);
    const { data, error } = await supabase.rpc("create_alert_preference", {
      p_label: label,
      p_zone_type: formZoneType,
      p_city: (formZoneType === "rayon" ? formCity : null) as never,
      p_postal_code: (formZoneType === "rayon" ? formPostalCode : null) as never,
      p_radius_km: (formZoneType === "rayon" ? formRadiusKm : null) as never,
      p_departement: (formZoneType === "departement" ? formDepartement : null) as never,
      p_region_code: (formZoneType === "region" ? "FR" : null) as never,
      p_alert_types: formAlertTypes,
      p_heure_envoi: "08:00",
      p_frequence: "quotidien",
    });
    setSaving(false);
    if (error) {
      if (error.message?.includes("Maximum 3 zones")) toast.error("Vous suivez déjà 3 lieux, le maximum. Mettez-en un en pause pour en ajouter un autre.");
      else toast.error("Une erreur est survenue. Veuillez réessayer.");
      return;
    }
    setAlertes((prev) => [...prev, {
      id: data as string, label, zone_type: formZoneType,
      city: formZoneType === "rayon" ? formCity : null,
      postal_code: formZoneType === "rayon" ? formPostalCode : null,
      radius_km: formZoneType === "rayon" ? formRadiusKm : null,
      departement: formZoneType === "departement" ? formDepartement : null,
      region_code: formZoneType === "region" ? "FR" : null,
      alert_types: formAlertTypes, heure_envoi: "08:00", frequence: "quotidien",
      active: true, created_at: new Date().toISOString(),
    }]);
    toast.success("Lieu ajouté.");
    resetForm();
  };

  const typesLabel = (types: string[]) => {
    const gardes = types.some((t) => t !== "missions");
    return gardes && types.includes("missions") ? "Gardes et coups de main" : gardes ? "Gardes" : "Coups de main";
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

  const paused = rhythm === "none" || rhythm === "weekly";
  const pill = (on: boolean) => `min-h-11 rounded-full px-4 text-[15px] ${on ? "bg-primary/15 font-semibold text-primary" : "text-muted-foreground hover:bg-accent"}`;

  if (failed) return <LoadFailed className="mt-3" what="Vos lieux n'ont pas pu s'afficher." onRetry={() => setAttempt((n) => n + 1)} />;

  return (
    <div className="mt-2">
      {paused && activeCount > 0 && (
        <p data-testid="zones-paused" className="mb-2 text-base leading-relaxed text-foreground">
          {rhythm === "weekly"
            ? "Vos lieux sont en pause : vous recevez un seul email, le mercredi."
            : "Vos lieux sont en pause tant que « Gardes » est sur « Jamais »."}
        </p>
      )}

      {loadingAlertes ? (
        <Skeleton className="h-11 w-full rounded-lg" />
      ) : (
        <ul>
          {alertes.map((alerte) => {
            const open = openId === alerte.id;
            return (
              <li key={alerte.id}>
                <div className="flex min-h-[52px] items-center justify-between gap-3 py-1">
                  <span className="min-w-0 text-base leading-snug text-foreground">
                    <span className="block">{zoneDescription(alerte)}</span>
                    <span className="block text-[15px] text-muted-foreground">{alerte.active ? typesLabel(alerte.alert_types) : "En pause"}</span>
                  </span>
                  <button type="button" aria-expanded={open} aria-label={`Modifier ${zoneDescription(alerte)}`} onClick={() => setOpenId(open ? null : alerte.id)}
                    className={`${LINK} min-h-11 shrink-0`}>{open ? "Fermer" : "Modifier"}</button>
                </div>
                {open && (
                  <div className="border-l-2 border-primary/30 pb-3 pl-4">
                    <SwitchRow id={`lieu-${alerte.id}`} name="Suivre ce lieu" checked={alerte.active} onChange={() => void handleToggleActive(alerte)} />
                    {alerte.zone_type === "rayon" && (
                      <div role="group" aria-label="Distance" className="flex flex-wrap gap-1">
                        {radiiFor(alerte).map((r) => (
                          <button key={r} type="button" aria-pressed={alerte.radius_km === r} onClick={() => alerte.radius_km !== r && void handleRadius(alerte, r)} className={pill(alerte.radius_km === r)}>{r} km</button>
                        ))}
                      </div>
                    )}
                    <button type="button" onClick={() => setDeleteTarget(alerte)} className="mt-1 min-h-11 text-base text-destructive underline underline-offset-4">Supprimer ce lieu</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {!loadingAlertes && !showForm && (activeCount < 3
        ? <button type="button" onClick={() => setShowForm(true)} className={`${LINK} min-h-11 text-left`}>Ajouter un lieu</button>
        : <p className="text-[15px] text-muted-foreground">Vous suivez 3 lieux, le maximum.</p>)}

      {showForm && (
        <div className="mt-3 space-y-5 border-y border-border py-5">
          <div role="group" aria-label="Type de lieu" className="flex flex-wrap gap-1">
            {([
              { value: "rayon", label: "Autour d'une ville" },
              { value: "departement", label: "Un département" },
              { value: "region", label: "France entière" },
            ] as const).map((opt) => (
              <button key={opt.value} type="button" aria-pressed={formZoneType === opt.value} onClick={() => setFormZoneType(opt.value)} className={pill(formZoneType === opt.value)}>{opt.label}</button>
            ))}
          </div>

          {formZoneType === "rayon" && (
            <>
              <PostalCodeCityFields city={formCity} postalCode={formPostalCode}
                onChange={(partial) => {
                  if (partial.city !== undefined) setFormCity(partial.city);
                  if (partial.postal_code !== undefined) setFormPostalCode(partial.postal_code);
                }} required />
              <div role="group" aria-label="Distance" className="flex flex-wrap gap-1">
                {radiusOptions.map((r) => (
                  <button key={r} type="button" aria-pressed={formRadiusKm === r} onClick={() => setFormRadiusKm(r)} className={pill(formRadiusKm === r)}>{r} km</button>
                ))}
              </div>
            </>
          )}

          {formZoneType === "departement" && (
            <div className="space-y-2">
              <Label htmlFor="lieu-departement" className="text-base">Numéro du département (69, 38, 01)</Label>
              <Input id="lieu-departement" value={formDepartement}
                onChange={(e) => setFormDepartement(e.target.value.replace(/\D/g, "").slice(0, 3))}
                inputMode="numeric" maxLength={3} placeholder="69" className="h-12 w-24 text-base" />
            </div>
          )}

          <div>
            <p className="text-base font-semibold">Être prévenu pour</p>
            {([["gardes", "Gardes"], ["missions", "Coups de main"]] as const).map(([type, label]) => (
              <div key={type} className="flex min-h-11 items-center gap-3">
                <Checkbox id={`alert-${type}`} checked={formAlertTypes.includes(type)}
                  onCheckedChange={(checked) => setFormAlertTypes((prev) => checked ? [...prev, type] : prev.filter((t) => t !== type))} />
                <Label htmlFor={`alert-${type}`} className="text-base font-normal">{label}</Label>
              </div>
            ))}
            {mutualAidLine && <p className="text-[15px] text-muted-foreground">{MUTUAL_AID_RADIUS_LINE}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button variant="outline" size="lg" onClick={handleCreate} disabled={saving}>{saving ? "Enregistrement…" : "Ajouter ce lieu"}</Button>
            <button type="button" onClick={resetForm} className="min-h-11 text-base text-muted-foreground underline underline-offset-4">Annuler</button>
          </div>
        </div>
      )}

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer ce lieu ?</DialogTitle>
            <DialogDescription>
              Les annonces publiées là ne vous seront plus signalées : {deleteTarget ? zoneDescription(deleteTarget) : ""}.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Garder ce lieu</Button>
            <Button variant="destructive" onClick={handleDelete}>Supprimer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AlertsSection;
