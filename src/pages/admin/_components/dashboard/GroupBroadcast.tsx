/**
 * Lot ADM32 (21/12/2026, maquette du lot B) : « Gestes en groupe ». Les annonces sans
 * candidature se diffusent d'un seul geste, chacune à son rayon proposé ; une liste à
 * cocher choisit lesquelles. Chaque diffusion ferme son signal (send-listing-proximity),
 * la ligne passe donc « En attente de réponse » pour 72 h (lot ADM23).
 */
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { clampRadiusInput, needsRadiusConfirmation } from "@/lib/proximityRadius";
import { groupBroadcastTargets, type Gesture } from "@/lib/admin/gestures";

export const GroupBroadcast = ({ gestures }: { gestures: Gesture[] }) => {
  const targets = useMemo(() => groupBroadcastTargets(gestures, clampRadiusInput, needsRadiusConfirmation), [gestures]);
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState(false);
  const qc = useQueryClient();
  if (targets.length < 2) return null;

  const openDialog = () => { setPicked(new Set(targets.map((t) => t.key))); setOpen(true); };
  const toggle = (key: string, on: boolean) => setPicked((p) => { const n = new Set(p); if (on) n.add(key); else n.delete(key); return n; });

  const send = async () => {
    setSending(true);
    let queued = 0;
    let done = 0;
    const failed: string[] = [];
    for (const t of targets.filter((x) => picked.has(x.key))) {
      const { data, error } = await supabase.functions.invoke("send-listing-proximity", {
        body: { mode: "send", sit_id: t.sitId, radius_km: t.radiusKm, signal_id: t.signalId },
      });
      if (error || (data as { error?: string } | null)?.error) { failed.push(t.label); continue; }
      done += 1;
      queued += Number((data as { queued?: number } | null)?.queued ?? 0);
    }
    setSending(false);
    setOpen(false);
    void qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
    if (done > 0) toast.success(`${done} ${done > 1 ? "annonces diffusées" : "annonce diffusée"}, ${queued} email${queued > 1 ? "s" : ""} mis en file.`);
    if (failed.length > 0) toast.error(`Diffusion impossible pour : ${failed.join(", ")}. Ces lignes restent dans la liste.`);
  };

  const count = picked.size;
  return (
    <div className="rounded-2xl border border-border bg-muted/30 px-4 py-4 sm:px-5" data-testid="pilotage-group-broadcast">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-[1_1_280px]">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">Geste en groupe</p>
          <p className="mt-1 text-[15px] font-semibold text-foreground">Diffuser les {targets.length} annonces sans candidature</p>
          <p className="mt-0.5 text-[13px] text-muted-foreground">Chaque annonce part à son rayon proposé, puis passe en attente de réponse pour 72 h.</p>
        </div>
        <Button className="min-h-12 rounded-full px-5" onClick={openDialog}>Choisir et diffuser</Button>
      </div>
      <Dialog open={open} onOpenChange={(v) => !sending && setOpen(v)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Diffuser les annonces sans candidature</DialogTitle>
            <DialogDescription>Les gardiens à proximité reçoivent un email par annonce. Ceux déjà prévenus dans les 7 derniers jours sont écartés.</DialogDescription>
          </DialogHeader>
          <ul className="divide-y divide-border">
            {targets.map((t) => (
              <li key={t.key}>
                <label htmlFor={`gb-${t.key}`} className="flex min-h-12 cursor-pointer items-center gap-3 py-2">
                  <Checkbox id={`gb-${t.key}`} checked={picked.has(t.key)} onCheckedChange={(v) => toggle(t.key, v === true)} disabled={sending} />
                  <span className="min-w-0 flex-1 text-[15px] text-foreground">{t.label}</span>
                  <span className="text-[13px] text-muted-foreground">{t.chip}, {t.radiusKm} km</span>
                </label>
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button variant="outline" disabled={sending} onClick={() => setOpen(false)}>Annuler</Button>
            <Button disabled={sending || count === 0} onClick={() => void send()}>
              {sending ? "Diffusion en cours…" : `Diffuser la sélection (${count})`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
