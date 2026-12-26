/** Lot ANN9 : « Retirer, propriétaire sans réponse ». Retrait, email au propriétaire et mot aux candidats en une fenêtre. */
import { useEffect, useId, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState } from "@/components/admin/ui";
import { isOpenApplicationStatus } from "@/lib/applicationSitState";
import { dayMonth, properName } from "@/lib/admin/gestures";
import { candidateWithdrawDrafts, longDay, ownerWithdrawDrafts, withdrawListingUpdate } from "@/lib/admin/listingWithdraw";
import { readFollow } from "@/lib/admin/listingBoard";
import { fetchMemberMail } from "@/lib/admin/memberMail";
import { MailCutNotice } from "@/components/admin/MemberMailNotice";
import { NAME_SLOT, personalize } from "./NotifyCandidatesDialog";

export interface WithdrawTarget {
  sitId: string;
  ownerId: string | null;
  city: string | null;
  ownerFirst: string;
  ownerLastSeenAt: string | null;
  startDate: string | null;
  endDate: string | null;
}
interface Candidate { id: string; name: string }

export const WithdrawListingDialog = ({ target, onClose, onDone }: { target: WithdrawTarget | null; onClose: () => void; onDone: () => void }) => {
  const uid = useId();
  const [people, setPeople] = useState<Candidate[] | null>(null);
  /** Candidats sans aucune nouvelle de l'équipe. */
  const [untold, setUntold] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [mailOwner, setMailOwner] = useState(true);
  const [tellPeople, setTellPeople] = useState(false);
  const [subject, setSubject] = useState("");
  const [ownerBody, setOwnerBody] = useState("");
  const [peopleBody, setPeopleBody] = useState("");
  const [ownerVersion, setOwnerVersion] = useState(0);
  const [peopleVersion, setPeopleVersion] = useState(0);
  const [requestId, setRequestId] = useState("");
  const [withdrawn, setWithdrawn] = useState(false);
  /** Lot ANN10 : adresse coupée, le texte part dans la messagerie. */
  const [cutAt, setCutAt] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!target) return;
    let stale = false;
    setPeople(null); setUntold([]); setFailed(false); setWithdrawn(false); setCutAt(null); setMailOwner(!!target.ownerId);
    setOwnerVersion(0); setPeopleVersion(0); setRequestId(crypto.randomUUID());
    void Promise.all([
      supabase.rpc("admin_get_listing_applications" as any, { p_sit_id: target.sitId }),
      supabase.rpc("admin_listings_follow" as any, { p_sit_ids: [target.sitId] }),
      // Lecture en panne : l'email est tenté, et son échec se dit après l'envoi.
      target.ownerId ? fetchMemberMail([target.ownerId]).catch((e) => { console.error("retrait, état des emails:", e); return null; }) : null,
    ]).then(([apps, follow, mail]) => {
      if (stale) return;
      setCutAt((target.ownerId && mail?.get(target.ownerId)?.cut?.at) || null);
      if (apps.error || follow.error) { console.error("retrait, lecture des candidats:", apps.error ?? follow.error); setFailed(true); return; }
      const open = ((apps.data as any[]) ?? []).filter((a) => isOpenApplicationStatus(a.status));
      const row = ((follow.data as any[]) ?? [])[0];
      const toNotify = new Set(row ? readFollow(row).toNotifyIds : []);
      const fresh = open.filter((a) => toNotify.has(a.sitter_id) || a.status === "discussing").map((a) => a.sitter_id as string);
      const list = open.map((a) => ({ id: a.sitter_id as string, name: properName(a.first_name ?? "") }));
      const first = ownerWithdrawDrafts({ name: target.ownerFirst, city: target.city, startDate: target.startDate, endDate: target.endDate, candidates: list.length })[0];
      setSubject(first.subject);
      setOwnerBody(first.body);
      setPeopleBody(candidateWithdrawDrafts(NAME_SLOT, target.city, target.ownerFirst)[0]);
      setPeople(list);
      setUntold(fresh);
      setTellPeople(fresh.length > 0);
    });
    return () => { stale = true; };
  }, [target, nonce]);

  const total = people?.length ?? 0;
  /** Certains n'ont rien reçu : eux seuls. Tous prévenus : cocher la case écrit à tous. */
  const recipients = (people ?? []).filter((p) => (untold.length ? untold.includes(p.id) : true));
  const n = recipients.length;
  const owner = target?.ownerFirst || "le propriétaire";
  const willTell = tellPeople && n > 0;
  const started = !!target?.startDate && target.startDate.slice(0, 10) < new Date().toISOString().slice(0, 10);

  const nextOwner = () => {
    if (!target) return;
    const drafts = ownerWithdrawDrafts({ name: target.ownerFirst, city: target.city, startDate: target.startDate, endDate: target.endDate, candidates: total });
    const v = (ownerVersion + 1) % drafts.length;
    setOwnerVersion(v); setSubject(drafts[v].subject); setOwnerBody(drafts[v].body);
  };
  const nextPeople = () => {
    if (!target) return;
    const drafts = candidateWithdrawDrafts(NAME_SLOT, target.city, target.ownerFirst);
    const v = (peopleVersion + 1) % drafts.length;
    setPeopleVersion(v); setPeopleBody(drafts[v]);
  };

  const logGesture = async (kind: "owner_written" | "candidates_notified", ids: string[]) => {
    const { error } = await supabase.rpc("admin_log_listing_gesture" as any, { p_sit_id: target?.sitId, p_kind: kind, p_target_ids: ids });
    if (error) { console.error("admin_log_listing_gesture:", error); toast.error("Message parti, mais le geste n'est pas inscrit au suivi."); }
  };

  const submit = async () => {
    if (!target || !people) return;
    setBusy(true);
    try {
      if (!withdrawn) {
        const { data, error } = await supabase.from("sits").update(withdrawListingUpdate(new Date().toISOString()) as any)
          .eq("id", target.sitId).eq("status", "published").select("id");
        if (error) { console.error("retrait de l'annonce:", error); toast.error("L'annonce est restée en ligne, le retrait n'est pas passé. Aucun message n'est parti."); return; }
        if (!data?.length) { toast.error("Cette annonce a changé entre-temps. Aucun message n'est parti."); onDone(); onClose(); return; }
        setWithdrawn(true);
        const { data: u } = await supabase.auth.getUser();
        if (u?.user?.id) {
          const { error: logErr } = await supabase.from("admin_action_logs").insert({ admin_id: u.user.id, action: "withdraw_listing", target_type: "sit", target_id: target.sitId, note: "Propriétaire sans réponse" } as any);
          if (logErr) console.error("admin_action_logs withdraw_listing:", logErr);
        }
      }
      let ownerLeft = false;
      if (mailOwner && target.ownerId) {
        if (cutAt) {
          const { error } = await supabase.rpc("admin_send_message_to_user", { p_target_user_id: target.ownerId, p_content: ownerBody.trim() });
          ownerLeft = !!error;
          if (error) console.error("retrait, message au propriétaire:", error);
        } else {
          const { data, error } = await supabase.functions.invoke("admin-personal-message", { body: {
            mode: "send", recipientUserId: target.ownerId, subject: subject.trim(), body: ownerBody.trim(),
            linkLabel: "Voir mes annonces", linkUrl: "https://guardiens.fr/sits", sitId: target.sitId, requestId,
          } });
          const res = data as { sent?: boolean; success?: boolean; deferred?: boolean } | null;
          ownerLeft = !!error || !(res?.sent || res?.success || res?.deferred);
          if (ownerLeft) console.error("retrait, email au propriétaire:", error ?? data);
        }
        if (ownerLeft) setMailOwner(true);
        else {
          setMailOwner(false);
          await logGesture("owner_written", [target.ownerId]);
        }
      }
      const sent: string[] = [];
      if (willTell) {
        for (const p of recipients) {
          const { error } = await supabase.rpc("admin_send_message_to_user", { p_target_user_id: p.id, p_content: personalize(peopleBody, p.name).trim() });
          if (error) console.error("admin_send_message_to_user:", error); else sent.push(p.id);
        }
        if (sent.length) await logGesture("candidates_notified", sent);
      }
      const missed = willTell ? recipients.filter((p) => !sent.includes(p.id)) : [];
      onDone();
      if (!ownerLeft && !missed.length) {
        toast.success("Annonce retirée, les candidatures sont conservées.");
        onClose();
        return;
      }
      // L'annonce est retirée : seuls restent les messages qui ne sont pas partis.
      if (missed.length) { setPeople(missed); setUntold(missed.map((p) => p.id)); } else setTellPeople(false);
      toast.error(`Annonce retirée. À renvoyer : ${[ownerLeft ? `${cutAt ? "le message" : "l'email"} à ${owner}` : "", missed.length ? `le message à ${missed.map((p) => p.name || "un gardien").join(", ")}` : ""].filter(Boolean).join(" et ")}.`);
    } finally { setBusy(false); }
  };

  const cta = withdrawn
    ? "Renvoyer"
    : mailOwner && willTell ? "Retirer et prévenir tout le monde"
      : mailOwner ? `Retirer et ${cutAt ? "écrire à" : "prévenir"} ${owner}`
        : willTell ? `Retirer et prévenir ${n > 1 ? "les candidats" : "le candidat"}` : "Retirer sans message";
  const invalid = (mailOwner && ((!cutAt && !subject.trim()) || !ownerBody.trim())) || (willTell && !peopleBody.trim()) || (withdrawn && !mailOwner && !willTell);

  return (
    <Dialog open={!!target} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Retirer l'annonce{target?.city ? ` de ${target.city}` : ""}</DialogTitle>
          <DialogDescription>
            {target?.startDate && `La garde ${started ? "a commencé" : "commence"} le ${longDay(target.startDate)}. `}
            {target?.ownerLastSeenAt && `Dernière visite de ${owner} : ${dayMonth(target.ownerLastSeenAt)}.`}
          </DialogDescription>
        </DialogHeader>
        {failed ? <ErrorState detail="Candidats de l'annonce" onRetry={() => setNonce((v) => v + 1)} /> : !people ? (
          <p role="status" className="text-sm text-muted-foreground">Lecture des candidats…</p>
        ) : (
          <div className="space-y-4">
            <p className="text-[15px] leading-relaxed text-foreground" data-testid="withdraw-effect">
              {withdrawn ? "L'annonce est retirée du site." : "L'annonce quitte le site tout de suite."}
              {total > 1 ? ` Les ${total} candidatures sont conservées.` : total === 1 ? " La candidature est conservée." : ""} {target?.ownerFirst || "Le propriétaire"} peut la remettre en ligne depuis « Mes annonces ».
            </p>
            {cutAt && <MailCutNotice who={target?.ownerFirst || "Ce propriétaire"} since={dayMonth(cutAt)} />}
            {target?.ownerId && (
              <section className="space-y-2 rounded-2xl border border-border bg-card p-4">
                <label htmlFor={`${uid}-o`} className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold text-foreground">
                  <Checkbox id={`${uid}-o`} checked={mailOwner} disabled={busy} onCheckedChange={(v) => setMailOwner(v === true)} data-testid="withdraw-mail-owner" />
                  {cutAt ? `Écrire à ${owner} dans sa messagerie` : `Prévenir ${owner} par email`}
                </label>
                {mailOwner && (<>
                  {!cutAt && (<>
                    <Label htmlFor={`${uid}-s`} className="text-sm text-muted-foreground">Objet</Label>
                    <Input id={`${uid}-s`} value={subject} maxLength={200} disabled={busy} onChange={(e) => setSubject(e.target.value)} />
                  </>)}
                  <Label htmlFor={`${uid}-b`} className="text-sm text-muted-foreground">{cutAt ? "Votre message" : "Texte, signé Jérémie"}</Label>
                  <Textarea id={`${uid}-b`} rows={10} value={ownerBody} maxLength={5000} disabled={busy} onChange={(e) => setOwnerBody(e.target.value)} className="text-[15px] leading-relaxed" />
                  <Button type="button" variant="outline" className="min-h-11 rounded-full" disabled={busy} onClick={nextOwner}>Autre version</Button>
                </>)}
              </section>
            )}
            {total > 0 && (
              <section className="space-y-2 rounded-2xl border border-border bg-card p-4">
                <label htmlFor={`${uid}-c`} className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold text-foreground">
                  <Checkbox id={`${uid}-c`} checked={tellPeople} disabled={busy} onCheckedChange={(v) => setTellPeople(v === true)} data-testid="withdraw-tell-people" />
                  {n > 1 ? `Prévenir les ${n} candidats` : "Prévenir le candidat"}
                </label>
                <p className="text-sm text-muted-foreground" data-testid="withdraw-people-note">
                  {untold.length === 0
                    ? total > 1 ? "Déjà prévenus : case décochée pour éviter un deuxième message." : "Déjà prévenu : case décochée pour éviter un deuxième message."
                    : n < total ? "Seuls ceux qui n'ont encore rien reçu de l'équipe." : "Chacun reçoit son propre message dans sa messagerie."}
                </p>
                {tellPeople && (<>
                  <Label htmlFor={`${uid}-p`} className="text-sm text-muted-foreground">Votre message, le prénom de chacun remplace {NAME_SLOT}</Label>
                  <Textarea id={`${uid}-p`} rows={9} value={peopleBody} disabled={busy} onChange={(e) => setPeopleBody(e.target.value)} className="text-[15px] leading-relaxed" />
                  <Button type="button" variant="outline" className="min-h-11 rounded-full" disabled={busy} onClick={nextPeople}>Autre version</Button>
                </>)}
              </section>
            )}
          </div>
        )}
        <DialogFooter className="gap-2">
          <Button variant="ghost" className="min-h-11 rounded-full" disabled={busy} onClick={onClose}>{withdrawn ? "Fermer" : "Annuler"}</Button>
          <Button className="min-h-11 whitespace-normal rounded-full" disabled={busy || !people || failed || invalid} onClick={() => void submit()} data-testid="withdraw-submit">
            {busy ? "Un instant…" : cta}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
