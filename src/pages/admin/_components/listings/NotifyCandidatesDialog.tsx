/** Lot ANN8 : prévenir en une fois les candidats d'un propriétaire absent, un message séparé chacun. */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState } from "@/components/admin/ui";
import { dayMonth, properName } from "@/lib/admin/gestures";
import { shortDay } from "@/lib/admin/listingBoard";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";

export interface NotifyTarget {
  sitId: string;
  city: string;
  ownerFirst: string;
  ownerLastSeenAt: string | null;
  datesLabel: string;
  sitterIds: string[];
}
interface Candidate { id: string; name: string; at: string }

export const NAME_SLOT = "[prénom]";
/** Prénom de chacun à la place du repère ; sans prénom, « Bonjour, ». */
export const personalize = (body: string, name: string) =>
  name ? body.split(NAME_SLOT).join(name) : body.split(` ${NAME_SLOT}`).join("").split(NAME_SLOT).join("");

export const NotifyCandidatesDialog = ({ target, onClose, onDone }: { target: NotifyTarget | null; onClose: () => void; onDone: () => void }) => {
  const [people, setPeople] = useState<Candidate[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [version, setVersion] = useState(0);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const drafts = target ? memberMessageDrafts("candidate_owner_away", {
    name: NAME_SLOT, city: target.city, ownerName: target.ownerFirst,
    ownerAwaySince: target.ownerLastSeenAt ? dayMonth(target.ownerLastSeenAt) : null,
  }) : [];

  useEffect(() => {
    if (!target) return;
    setVersion(0);
    setBody(drafts[0]?.body ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  useEffect(() => {
    if (!target) return;
    let stale = false;
    setPeople(null);
    setFailed(false);
    void supabase.rpc("admin_get_listing_applications" as any, { p_sit_id: target.sitId }).then(({ data, error }) => {
      if (stale) return;
      if (error) { console.error("admin_get_listing_applications:", error); setFailed(true); return; }
      const list = ((data as any[]) ?? [])
        .filter((a) => target.sitterIds.includes(a.sitter_id))
        .map((a) => ({ id: a.sitter_id as string, name: properName(a.first_name ?? ""), at: a.created_at as string }))
        .sort((a, b) => a.at.localeCompare(b.at));
      setPeople(list);
      setPicked(new Set(list.map((p) => p.id)));
    });
    return () => { stale = true; };
  }, [target, nonce]);

  const n = picked.size;
  const send = async () => {
    if (!target || !people) return;
    setSending(true);
    const sent: string[] = [];
    const missed: string[] = [];
    for (const p of people.filter((x) => picked.has(x.id))) {
      const { error } = await supabase.rpc("admin_send_message_to_user", { p_target_user_id: p.id, p_content: personalize(body, p.name).trim() });
      if (error) { console.error("admin_send_message_to_user:", error); missed.push(p.name || "un gardien"); } else sent.push(p.id);
    }
    if (sent.length) {
      const { error } = await supabase.rpc("admin_log_listing_gesture" as any, { p_sit_id: target.sitId, p_kind: "candidates_notified", p_target_ids: sent });
      if (error) toast.error("Messages partis, mais le geste n'est pas inscrit : l'annonce reste dans « À vous de jouer ».");
      toast.success(sent.length > 1 ? `${sent.length} candidats prévenus.` : "Candidat prévenu.");
      onDone();
    }
    setSending(false);
    if (missed.length) {
      // Seuls restent ceux à qui le message n'est pas parti : un second envoi ne double personne.
      toast.error(`Message non parti pour : ${missed.join(", ")}.`);
      setPeople(people.filter((p) => !sent.includes(p.id)));
      setPicked(new Set([...picked].filter((id) => !sent.includes(id))));
    } else onClose();
  };

  return (
    <Dialog open={!!target} onOpenChange={(o) => !o && !sending && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{(target?.sitterIds.length ?? 0) > 1 ? `Prévenir les ${target?.sitterIds.length} candidats` : "Prévenir le candidat"}</DialogTitle>
          <DialogDescription>
            {target && `${target.city}, ${target.datesLabel}${target.ownerLastSeenAt ? ` · Dernière visite de ${target.ownerFirst || "ce propriétaire"} : ${dayMonth(target.ownerLastSeenAt)}` : ""}`}
          </DialogDescription>
        </DialogHeader>
        {failed ? <ErrorState detail="Candidats de l'annonce" onRetry={() => setNonce((v) => v + 1)} /> : !people ? (
          <p role="status" className="text-sm text-muted-foreground">Lecture des candidats…</p>
        ) : (
          <fieldset className="rounded-xl border border-border bg-card px-4 py-2">
            <legend className="px-1.5 text-sm font-semibold text-muted-foreground">Date de candidature</legend>
            <div className="grid grid-cols-1 gap-x-3 min-[420px]:grid-cols-2 sm:grid-cols-3">
              {people.map((p) => (
                <label key={p.id} htmlFor={`nc-${p.id}`} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px]">
                  <Checkbox id={`nc-${p.id}`} checked={picked.has(p.id)} disabled={sending} onCheckedChange={(v) => setPicked((s) => { const x = new Set(s); if (v === true) x.add(p.id); else x.delete(p.id); return x; })} />
                  <span>{p.name || "Gardien"} <span className="text-muted-foreground">· {shortDay(p.at)}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <div className="space-y-2">
          <label htmlFor="nc-body" className="text-sm font-semibold text-muted-foreground">Votre message, le prénom de chacun remplace {NAME_SLOT}</label>
          <Textarea id="nc-body" rows={11} value={body} disabled={sending} onChange={(e) => setBody(e.target.value)} className="text-[15px] leading-relaxed" />
          <p className="text-sm text-muted-foreground">Chacun reçoit son propre message dans sa messagerie. L'annonce passe ensuite en attente, ici et dans la Vue d'ensemble.</p>
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          <Button variant="outline" className="min-h-11 rounded-full" disabled={sending} onClick={() => { const v = (version + 1) % drafts.length; setVersion(v); setBody(drafts[v].body); }}>Autre version</Button>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" className="min-h-11 rounded-full" disabled={sending} onClick={onClose}>Annuler</Button>
            <Button className="min-h-11 rounded-full" disabled={sending || !people || n === 0 || !body.trim()} onClick={() => void send()} data-testid="notify-send">
              {sending ? "Envoi en cours…" : `Envoyer à ${n} candidat${n > 1 ? "s" : ""}`}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
