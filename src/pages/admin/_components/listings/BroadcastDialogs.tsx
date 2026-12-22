/** Lot ANN8 : diffusion utile. Ce qui est déjà parti, puis les seules distances qui touchent quelqu'un. */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { bestReach, shortDay, type ListingReach } from "@/lib/admin/listingBoard";

export interface BroadcastTarget { sitId: string; city: string; subtitle: string; reach: ListingReach }
interface Past { at: string; emails: number; clicks: number }
const s = (n: number) => (n > 1 ? "s" : "");

/** Envoi à une distance ; renvoie le nombre d'emails mis en file, ou null en cas d'échec. */
export async function sendBroadcast(sitId: string, km: number): Promise<number | null> {
  const { data, error } = await supabase.functions.invoke("send-listing-proximity", { body: { mode: "send", sit_id: sitId, radius_km: km } });
  if (error || (data as any)?.error) { console.error("send-listing-proximity:", error ?? data); return null; }
  const queued = Number((data as any)?.queued) || 0;
  if (queued > 0) {
    const { error: e } = await supabase.rpc("admin_log_listing_gesture" as any, { p_sit_id: sitId, p_kind: "broadcast_sent", p_target_ids: [] });
    if (e) console.error("admin_log_listing_gesture:", e);
  }
  return queued;
}

/** Distances proposées : une par nombre différent de gardiens. */
export const usefulTiers = (reach: ListingReach) =>
  reach.tiers.filter((t, i) => t.count > 0 && t.count !== reach.tiers[i - 1]?.count);

export const BroadcastDialog = ({ target, onClose, onDone, onMore }: {
  target: BroadcastTarget | null; onClose: () => void; onDone: () => void;
  /** Ouvre l'écran complet : destinataires, objet, France entière. */
  onMore: (scope: "radius" | "national", km: number) => void;
}) => {
  const [km, setKm] = useState<number | null>(null);
  const [past, setPast] = useState<Past[] | null>(null);
  const [pastError, setPastError] = useState(false);
  const [sending, setSending] = useState(false);
  const tiers = target ? usefulTiers(target.reach) : [];

  useEffect(() => {
    if (!target) return;
    const best = bestReach(target.reach);
    const t = usefulTiers(target.reach);
    setKm(best && !best.national ? best.km : t[t.length - 1]?.km ?? null);
    let stale = false;
    setPast(null); setPastError(false);
    void (async () => {
      const m = await supabase.from("mass_emails").select("id, created_at").eq("segment", "listing_proximity").eq("filters->>sit_id", target.sitId).order("created_at");
      const ids = ((m.data as any[]) ?? []).map((x) => x.id);
      const r = ids.length ? await supabase.from("mass_email_sends").select("mass_email_id, status, first_clicked_at").in("mass_email_id", ids).not("status", "in", "(skipped,failed,suppressed)") : { data: [], error: null };
      if (stale) return;
      if (m.error || r.error) { setPastError(true); return; }
      setPast(((m.data as any[]) ?? []).map((x) => {
        const sends = ((r.data as any[]) ?? []).filter((q) => q.mass_email_id === x.id);
        return { at: x.created_at, emails: sends.length, clicks: sends.filter((q) => q.first_clicked_at).length };
      }).filter((p) => p.emails > 0));
    })();
    return () => { stale = true; };
  }, [target]);

  const count = tiers.find((t) => t.km === km)?.count ?? 0;
  const empty = target?.reach.tiers.filter((t) => t.count === 0).pop();
  const send = async () => {
    if (!target || km === null) return;
    setSending(true);
    const queued = await sendBroadcast(target.sitId, km);
    setSending(false);
    if (queued === null) { toast.error("Diffusion impossible, aucun email n'est parti."); return; }
    if (queued === 0) toast.warning("Aucun gardien à prévenir : la liste a changé entre-temps.");
    else toast.success(`${queued} email${s(queued)} en route.`);
    onDone();
    onClose();
  };

  return (
    <Dialog open={!!target} onOpenChange={(o) => !o && !sending && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Diffuser l'annonce : {target?.city}</DialogTitle>
          <DialogDescription>{target?.subtitle}</DialogDescription>
        </DialogHeader>
        <div className="rounded-xl bg-muted px-4 py-3 text-[15px] leading-relaxed" data-testid="broadcast-past">
          <p className="font-semibold">Déjà fait</p>
          {pastError ? <p>Historique indisponible.</p> : !past ? <p>Lecture…</p> : past.length === 0 ? <p>Première diffusion de cette annonce.</p>
            : past.map((p) => <p key={p.at}>Le {shortDay(p.at)} : {p.emails} email{s(p.emails)}, {p.clicks} clic{s(p.clicks)}</p>)}
          {empty && <p>Jusqu'à {empty.km} km, tous les gardiens sont déjà prévenus.</p>}
        </div>
        <fieldset className="space-y-2.5">
          <legend className="pb-2 text-sm font-semibold text-muted-foreground">Jusqu'où aller</legend>
          {tiers.map((t) => (
            <label key={t.km} className={`flex min-h-[60px] cursor-pointer items-center gap-3 rounded-xl border bg-card px-4 ${km === t.km ? "border-primary" : "border-border"}`}>
              <input type="radio" name="bd-km" className="h-5 w-5 accent-primary" checked={km === t.km} disabled={sending} onChange={() => setKm(t.km)} />
              <span><span className="block font-semibold">À {t.km} km</span><span className="block text-sm text-muted-foreground">{t.count} gardien{s(t.count)} encore à prévenir</span></span>
            </label>
          ))}
        </fieldset>
        <div className="flex flex-wrap gap-x-5">
          <Button variant="link" className="min-h-11 px-0" disabled={sending || km === null} onClick={() => km !== null && onMore("radius", km)}>Voir les destinataires et l'objet</Button>
          <Button variant="link" className="min-h-11 px-0" disabled={sending} onClick={() => onMore("national", 1000)}>Diffuser à toute la France</Button>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="ghost" className="min-h-11 rounded-full" disabled={sending} onClick={onClose}>Annuler</Button>
          <Button className="min-h-11 rounded-full" disabled={sending || count === 0} onClick={() => void send()} data-testid="broadcast-send">
            {sending ? "Envoi en cours…" : `Envoyer à ${count} gardien${s(count)}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export interface GroupItem { sitId: string; city: string; chip: string; km: number; count: number }

export const GroupListingsBroadcast = ({ open, items, onClose, onDone }: { open: boolean; items: GroupItem[]; onClose: () => void; onDone: () => void }) => {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState(false);
  // Choix posés à l'ouverture seulement : un calcul qui finit ensuite ne recoche rien.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) setPicked(new Set(items.map((i) => i.sitId))); }, [open]);
  const chosen = items.filter((i) => picked.has(i.sitId));
  const emails = chosen.reduce((a, i) => a + i.count, 0);
  const send = async () => {
    setSending(true);
    let queued = 0;
    const failed: string[] = [];
    for (const i of chosen) {
      const q = await sendBroadcast(i.sitId, i.km);
      if (q === null) failed.push(i.city); else queued += q;
    }
    setSending(false);
    if (queued > 0) toast.success(`${queued} email${s(queued)} en route.`);
    if (failed.length) toast.error(`Diffusion impossible pour : ${failed.join(", ")}.`);
    onDone();
    onClose();
  };
  return (
    <Dialog open={open} onOpenChange={(o) => !o && !sending && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Diffuser en groupe</DialogTitle>
          <DialogDescription>Chaque annonce part à la distance qui touche assez de gardiens.</DialogDescription>
        </DialogHeader>
        <ul className="divide-y divide-border">
          {items.map((i) => (
            <li key={i.sitId}>
              <label htmlFor={`gl-${i.sitId}`} className="flex min-h-14 cursor-pointer items-center gap-3 py-2">
                <Checkbox id={`gl-${i.sitId}`} checked={picked.has(i.sitId)} disabled={sending} onCheckedChange={(v) => setPicked((p) => { const n = new Set(p); if (v === true) n.add(i.sitId); else n.delete(i.sitId); return n; })} />
                <span><span className="block font-semibold">{i.city}</span><span className="block text-sm text-muted-foreground">{i.chip} · {i.count} gardien{s(i.count)} à {i.km} km</span></span>
              </label>
            </li>
          ))}
        </ul>
        <DialogFooter className="gap-2">
          <Button variant="ghost" className="min-h-11 rounded-full" disabled={sending} onClick={onClose}>Annuler</Button>
          <Button className="min-h-11 rounded-full" disabled={sending || !chosen.length} onClick={() => void send()}>{sending ? "Envoi en cours…" : `Envoyer ${emails} email${s(emails)}`}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
