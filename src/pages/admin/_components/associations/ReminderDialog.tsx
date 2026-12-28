/** Lot OUT4 : un seul rappel de la demande d'accord, relu avant l'envoi. Une association qui a déjà écrit n'est pas cochée. */
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { functionError } from "@/hooks/useContents";
import { ASSOCIATION_REMINDER_SUBJECT, buildAssociationReminderText, reminderRefusal } from "../../../../../supabase/functions/_shared/association-consent-email";

export interface ReminderRow {
  id: string; slug: string; name: string; status: string; contact_email: string | null; consent_status: string;
  consent_requested_at: string | null; consent_reminded_at: string | null; consent_note: string | null;
}
const answered = (r: ReminderRow) => (r.consent_note ?? "").split(/\n|\s\|\s/).filter((t) => t.trim()).length > 1;

export const ReminderDialog = ({ rows, onClose, onSent }: { rows: ReminderRow[]; onClose: () => void; onSent: () => unknown }) => {
  const ready = rows.filter((r) => !reminderRefusal(r));
  const out = rows.filter((r) => reminderRefusal(r));
  const [picked, setPicked] = useState<Set<string>>(() => new Set(ready.filter((r) => !answered(r)).map((r) => r.id)));
  const [progress, setProgress] = useState<number | null>(null);
  const chosen = ready.filter((r) => picked.has(r.id));
  const sample = chosen[0] ?? ready[0];
  const n = chosen.length;

  const send = async () => {
    const ko: string[] = [];
    for (const [i, r] of chosen.entries()) {
      setProgress(i + 1);
      const { error } = await supabase.functions.invoke("send-association-consent-email", { body: { slug: r.slug, mode: "remind" } });
      if (error) ko.push(`${r.name} (${await functionError(error, "envoi refusé")})`);
    }
    setProgress(null);
    if (ko.length) toast.error(`${n - ko.length} rappel${n - ko.length > 1 ? "s" : ""} parti${n - ko.length > 1 ? "s" : ""}. Sans envoi : ${ko.join(", ")}`, { duration: 20_000 });
    else toast.success(n > 1 ? `${n} rappels envoyés` : "Rappel envoyé");
    await onSent();
    if (!ko.length) onClose();
  };

  return (
    <Dialog open onOpenChange={(o) => { if (!o && progress === null) onClose(); }}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Un seul rappel, relu par vous</DialogTitle>
          <DialogDescription>Chaque association reçoit son propre email. Les réponses arrivent sur contact@guardiens.fr.</DialogDescription>
        </DialogHeader>
        <ul className="max-h-64 divide-y divide-border overflow-y-auto rounded-xl border border-border px-4">
          {ready.map((r) => (
            <li key={r.id}>
              <label className="flex min-h-12 items-center gap-3 py-2 text-base">
                <Checkbox checked={picked.has(r.id)} onCheckedChange={(on) => setPicked((old) => { const next = new Set(old); if (on) next.add(r.id); else next.delete(r.id); return next; })} />
                <span><span className="block font-semibold text-foreground">{r.name}</span><span className="block text-sm text-muted-foreground">{answered(r) ? "A déjà écrit, sans accord : à relire avant un rappel" : r.contact_email}</span></span>
              </label>
            </li>
          ))}
        </ul>
        {out.length > 0 && <p className="text-[15px] text-muted-foreground">Sans rappel : {out.map((r) => `${r.name} (${reminderRefusal(r)})`).join(", ")}.</p>}
        {sample && (
          <div className="rounded-xl border border-border bg-background p-4">
            <p className="text-base font-semibold text-foreground">{ASSOCIATION_REMINDER_SUBJECT}</p>
            <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-foreground" data-testid="reminder-text">{buildAssociationReminderText({ name: sample.name, ficheUrl: `https://guardiens.fr/associations/${sample.slug}`, requestedAt: sample.consent_requested_at! })}</p>
          </div>
        )}
        <ConfirmDialog
          trigger={<Button className="min-h-12 text-base" disabled={n === 0 || progress !== null}>{progress !== null ? `Envoi ${progress} sur ${n}…` : n > 1 ? `Envoyer le rappel à ${n} associations` : "Envoyer le rappel"}</Button>}
          title={n > 1 ? `Envoyer ${n} rappels ?` : "Envoyer ce rappel ?"}
          description="Les emails partent tout de suite. Une association ne peut recevoir qu'un seul rappel."
          confirmLabel="Envoyer"
          onConfirm={send}
        />
      </DialogContent>
    </Dialog>
  );
};
