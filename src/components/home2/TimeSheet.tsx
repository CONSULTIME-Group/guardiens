/**
 * Lot TDB2 : « J'ai besoin de temps ». Un mot à chaque candidat, relu avant envoi, dans sa conversation.
 * Le message compte comme une réponse (barème, email de nouveau message habituel). Aucun statut ne change.
 */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import { startConversation } from "@/lib/conversation";
import { describeRetainedText, moderateContent } from "@/lib/moderation";
import { pinceauProps } from "@/lib/lookPreview";
import { TIME_CHOICES, inLetters, moveTimeMessage, timeChoiceLabel, timeMessage } from "@/lib/homeV2";
import { thankForPoints } from "@/lib/keysThanks";
import { cn } from "@/lib/utils";
import { trackHome } from "./parts";

export interface TimeTarget { sitId: string; sitterId: string; name: string }

export default function TimeSheet({ open, onOpenChange, targets, userId, today, onSent }: {
  open: boolean; onOpenChange: (o: boolean) => void; targets: TimeTarget[]; userId: string; today: string; onSent?: () => void;
}) {
  const [days, setDays] = useState<number>(3);
  const [text, setText] = useState(() => timeMessage(3, today));
  const [edited, setEdited] = useState(false);
  const [busy, setBusy] = useState(false);
  const [retained, setRetained] = useState<string | null>(null);
  const [sent, setSent] = useState<string[]>([]);
  useEffect(() => { if (!edited) setText(timeMessage(days, today)); }, [days, edited, today]);

  const left = targets.filter((t) => !sent.includes(`${t.sitId}:${t.sitterId}`));
  const label = left.length === 0 ? "Envoyé" : left.length === 1 ? `Envoyer à ${left[0].name}` : left.length === 2 ? "Envoyer aux deux" : `Envoyer aux ${inLetters(left.length)}`;

  const send = async () => {
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    setRetained(null);
    const done: string[] = [];
    try {
      const verdict = await moderateContent("message", body);
      if (verdict.status === "block") {
        setRetained(describeRetainedText("message", verdict));
        return;
      }
      for (const t of left) {
        const { conversationId } = await startConversation({ otherUserId: t.sitterId, context: "sit_application", sitId: t.sitId });
        if (!conversationId) continue;
        const { error } = await supabase.from("messages").insert({ conversation_id: conversationId, sender_id: userId, content: body, is_system: false });
        if (!error) done.push(`${t.sitId}:${t.sitterId}`);
      }
    } catch {
      /* le compte des envois réussis décide du message */
    } finally {
      setBusy(false);
    }
    setSent((s) => [...s, ...done]);
    trackHome("owner", `temps_envoye_${done.length}`);
    if (done.length === left.length && done.length > 0) {
      toast.success(done.length > 1 ? "Chacun a reçu votre mot." : `${left[0].name} a reçu votre mot.`);
      void thankForPoints(userId);
      onSent?.();
      onOpenChange(false);
    } else {
      toast.error(done.length ? "Un envoi n'a pas abouti. Touchez à nouveau le bouton pour terminer." : "L'envoi n'a pas abouti. Votre message est gardé, réessayez dans un instant.");
    }
  };

  return (
    <Sheet open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <SheetContent side="bottom" data-testid="time-sheet" className="mx-auto max-h-[90dvh] max-w-[560px] overflow-y-auto rounded-t-3xl px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <SheetHeader className="pr-10 text-left">
          <SheetTitle className="font-heading text-[25px]">Dites-leur où vous en êtes</SheetTitle>
          <SheetDescription className="text-[16px]">{left.map((t) => t.name).join(", ")}</SheetDescription>
        </SheetHeader>
        <p id="time-when" className="mb-2 mt-4 text-[17px] font-semibold">Vous leur répondez avant :</p>
        <div role="group" aria-labelledby="time-when" className="flex gap-2">
          {TIME_CHOICES.map((d) => (
            <button key={d} type="button" aria-pressed={days === d} onClick={() => { if (edited) setText((t) => moveTimeMessage(t, days, d, today)); setDays(d); }}
              className={cn("min-h-[52px] flex-1 rounded-[14px] border-[1.5px] border-primary px-2 text-[16px] font-semibold", days === d ? "bg-primary text-primary-foreground" : "bg-card text-primary")}>
              {timeChoiceLabel(d, today)}
            </button>
          ))}
        </div>
        <label htmlFor="time-text" className="mb-2 mt-5 block text-[17px] font-semibold">Votre message</label>
        <textarea id="time-text" value={text} rows={5} maxLength={1000} onChange={(e) => { setEdited(true); setText(e.target.value); }}
          className="w-full rounded-[14px] border-[1.5px] border-[#A89A85] bg-card p-3.5 text-[17px] leading-relaxed" />
        {retained && <p role="alert" className="mt-2 text-[15px] text-destructive">{retained}</p>}
        {left.length > 1 && <p className="mt-2 text-[15px] text-foreground/75">Chaque personne le reçoit séparément.</p>}
        {/* La marge du pinceau est imposée en hiver : la neige du trait prend son souffle ici. */}
        <div className="pt-4">
        <button type="button" onClick={() => void send()} disabled={busy || !text.trim() || left.length === 0} {...pinceauProps(label)}
          className="flex min-h-[52px] w-full items-center justify-center rounded-full bg-primary px-6 text-[18px] font-semibold text-primary-foreground disabled:opacity-60">
          {busy ? "Envoi…" : label}
        </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
