/**
 * Lot ADM32 puis ADM35 (21/12/2026, maquette du lot B) : diffusion groupée des
 * annonces sans candidature. Une liste à cocher choisit les annonces et, pour
 * chacune, la distance de diffusion (demande de Jérémie du 21/12 : « on devrait
 * pouvoir choisir la distance »), avec une distance commune applicable à toutes.
 * Chaque diffusion ferme son signal (send-listing-proximity), la ligne passe
 * « En attente de réponse » pour 72 h (lot ADM23). Au-delà de 200 km, la
 * diffusion se confirme annonce par annonce : ces distances ne sont pas proposées ici.
 */
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { clampRadiusInput, LARGE_RADIUS_WARN_KM, needsRadiusConfirmation } from "@/lib/proximityRadius";
import { groupBroadcastTargets, type Gesture } from "@/lib/admin/gestures";
import { ownerAbsenceLabel } from "@/lib/admin/ownerAbsence";

/** Distances proposées, jusqu'au seuil de confirmation (200 km). */
export const GROUP_RADIUS_CHOICES = [10, 20, 30, 50, 80, 100, 150, LARGE_RADIUS_WARN_KM];

export function radiusOptions(proposed: number): number[] {
  return [...new Set([...GROUP_RADIUS_CHOICES, proposed])].filter((r) => r <= LARGE_RADIUS_WARN_KM).sort((a, b) => a - b);
}

const SELECT_CLASS = "h-11 rounded-lg border border-border bg-background px-2 text-sm text-foreground";

export const GroupBroadcastDialog = ({ open, onOpenChange, lines }: { open: boolean; onOpenChange: (v: boolean) => void; lines: Gesture[] }) => {
  const targets = useMemo(() => groupBroadcastTargets(lines, clampRadiusInput, needsRadiusConfirmation), [lines]);
  const aside = lines.length - targets.length;
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [radius, setRadius] = useState<Record<string, number>>({});
  const [sending, setSending] = useState(false);
  const qc = useQueryClient();

  // La page se relit derrière la fenêtre : le choix ne repart de zéro que si la liste change vraiment.
  const listKey = targets.map((t) => `${t.key}:${t.absentDays !== null}`).join("|");
  useEffect(() => {
    if (!open) return;
    // Propriétaire absent : la case se coche à la main, une candidature risque de rester sans réponse.
    setPicked(new Set(targets.filter((t) => t.absentDays === null).map((t) => t.key)));
    setRadius(Object.fromEntries(targets.map((t) => [t.key, t.radiusKm])));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, listKey]);

  const toggle = (key: string, on: boolean) => setPicked((p) => { const n = new Set(p); if (on) n.add(key); else n.delete(key); return n; });
  const setAll = (km: number) => setRadius(Object.fromEntries(targets.map((t) => [t.key, km])));

  const send = async () => {
    setSending(true);
    let queued = 0;
    let done = 0;
    const failed: string[] = [];
    for (const t of targets.filter((x) => picked.has(x.key))) {
      const km = radius[t.key] ?? t.radiusKm;
      const { data, error } = await supabase.functions.invoke("send-listing-proximity", {
        body: { mode: "send", sit_id: t.sitId, radius_km: km, signal_id: t.signalId },
      });
      if (error || (data as { error?: string } | null)?.error) { failed.push(t.label); continue; }
      done += 1;
      queued += Number((data as { queued?: number } | null)?.queued ?? 0);
    }
    setSending(false);
    onOpenChange(false);
    void qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
    if (done > 0) toast.success(`${done} ${done > 1 ? "annonces diffusées" : "annonce diffusée"}, ${queued} email${queued > 1 ? "s" : ""} mis en file.`);
    if (failed.length > 0) toast.error(`Diffusion impossible pour : ${failed.join(", ")}. Ces lignes restent dans la liste.`);
  };

  const common = Object.values(radius);
  const commonValue = common.length > 0 && common.every((v) => v === common[0]) ? String(common[0]) : "";
  return (
    <Dialog open={open} onOpenChange={(v) => !sending && onOpenChange(v)}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Diffuser les annonces sans candidature</DialogTitle>
          <DialogDescription>Les gardiens à proximité reçoivent un email par annonce. Ceux déjà prévenus dans les 7 derniers jours sont écartés.</DialogDescription>
        </DialogHeader>
        {targets.length > 0 && <div className="flex flex-wrap items-center gap-3 rounded-xl bg-muted/40 px-3 py-2">
          <label htmlFor="gb-radius-all" className="text-sm font-semibold text-foreground">Distance pour toutes</label>
          <select id="gb-radius-all" className={SELECT_CLASS} value={commonValue} disabled={sending} onChange={(e) => e.target.value && setAll(Number(e.target.value))}>
            <option value="">Selon l'annonce</option>
            {GROUP_RADIUS_CHOICES.map((km) => <option key={km} value={km}>{km} km</option>)}
          </select>
        </div>}
        <ul className="divide-y divide-border">
          {targets.map((t) => (
            <li key={t.key} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
              <Checkbox id={`gb-${t.key}`} checked={picked.has(t.key)} onCheckedChange={(v) => toggle(t.key, v === true)} disabled={sending} />
              <label htmlFor={`gb-${t.key}`} className="min-w-0 flex-[1_1_200px] cursor-pointer text-[15px] text-foreground">
                {t.label}
                <span className="block text-[13px] text-muted-foreground">{[t.chip, t.absentDays !== null ? ownerAbsenceLabel(t.absentDays) : ""].filter(Boolean).join(" · ")}</span>
              </label>
              <label className="sr-only" htmlFor={`gb-r-${t.key}`}>Distance de diffusion pour {t.label}</label>
              <select id={`gb-r-${t.key}`} className={SELECT_CLASS} value={radius[t.key] ?? t.radiusKm} disabled={sending} onChange={(e) => setRadius((r) => ({ ...r, [t.key]: Number(e.target.value) }))}>
                {radiusOptions(t.radiusKm).map((km) => <option key={km} value={km}>{km} km</option>)}
              </select>
            </li>
          ))}
        </ul>
        {targets.some((t) => t.absentDays !== null) && (
          <p className="text-[13px] text-muted-foreground" data-testid="group-broadcast-absent">
            Propriétaire absent : la case est décochée. Lui écrire d'abord évite aux gardiens une candidature sans réponse.
          </p>
        )}
        {aside > 0 && (
          <p className="text-[13px] text-muted-foreground" data-testid="group-broadcast-aside">
            {aside} {aside > 1 ? "annonces se traitent" : "annonce se traite"} une par une (distance au-delà de {LARGE_RADIUS_WARN_KM} km) : dépliez la ligne.
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" disabled={sending} onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button disabled={sending || picked.size === 0} onClick={() => void send()}>
            {sending ? "Diffusion en cours…" : `Diffuser la sélection (${picked.size})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
