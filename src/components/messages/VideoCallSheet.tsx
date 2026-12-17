/**
 * Lot VID1 (17/12/2026) : proposer un appel vidéo, avec un moment et un mot,
 * puis « Envoyer l'invitation ». Rien ne part d'un seul toucher. Sert aussi
 * à « Un autre moment » (réponse de l'invité) et à « Changer le moment ».
 */
import { useEffect, useMemo, useState } from "react";
import { Check, CalendarDays, Lock } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { pinceauProps } from "@/lib/lookPreview";
import { describeRetainedText, moderateContent } from "@/lib/moderation";
import { toast } from "@/hooks/use-toast";
import {
  VIDEO_CALL_DEFAULT_NOTE,
  callErrorMessage,
  customSlot,
  slotChips,
  slotError,
  type SlotChip,
} from "@/lib/videoCall";

interface VideoCallSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversationId: string;
  otherFirstName: string;
  /** Contexte de la conversation, pour la phrase d'accroche. */
  context: "garde" | "entraide" | "autre";
  /** Réponse « Un autre moment » à cette proposition (video_call_answer other_time). */
  answerCallId?: string | null;
  onSent: () => void;
}

export function videoCallLead(otherFirstName: string, context: VideoCallSheetProps["context"]): string {
  const why = context === "garde"
    ? "Pour faire connaissance, montrer la maison et présenter les animaux."
    : context === "entraide"
      ? "Pour faire connaissance et préparer le coup de main."
      : "Pour faire connaissance de vive voix.";
  return `${why} ${otherFirstName} accepte, propose un autre moment ou continue par écrit, comme il lui convient.`;
}

const VideoCallSheet = ({ open, onOpenChange, conversationId, otherFirstName, context, answerCallId, onSent }: VideoCallSheetProps) => {
  const chips = useMemo(() => slotChips(new Date()), [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const offered = answerCallId ? chips.filter((c) => !c.now) : chips;
  const [choice, setChoice] = useState<string>("tomorrow");
  const [customOpen, setCustomOpen] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("18:00");
  const [note, setNote] = useState(VIDEO_CALL_DEFAULT_NOTE);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setChoice("tomorrow");
    setCustomOpen(false);
    setNote(answerCallId ? "" : VIDEO_CALL_DEFAULT_NOTE);
    setError(null);
    void trackEvent("video_call_sheet_opened", { metadata: { mode: answerCallId ? "other_time" : "propose" } });
  }, [open, answerCallId]);

  const chosen: SlotChip | null = customOpen ? null : offered.find((c) => c.key === choice) ?? null;
  const slot = customOpen ? customSlot(date, time) : chosen?.at ?? null;
  const isNow = !customOpen && !!chosen?.now;

  const send = async () => {
    if (busy) return;
    const problem = isNow ? null : slotError(slot);
    if (problem) { setError(problem); return; }
    setBusy(true);
    setError(null);
    try {
      const trimmed = note.trim();
      if (trimmed) {
        const verdict = await moderateContent("message", trimmed);
        if (verdict.status === "block") {
          setError(describeRetainedText("message", verdict));
          return;
        }
      }
      const { error: rpcError } = answerCallId
        ? await (supabase as any).rpc("video_call_answer", {
            p_call_id: answerCallId, p_answer: "other_time", p_slot_at: slot?.toISOString() ?? null, p_note: trimmed || null,
          })
        : await (supabase as any).rpc("video_call_propose", {
            p_conversation_id: conversationId, p_slot_at: isNow ? null : slot?.toISOString() ?? null, p_now: isNow, p_note: trimmed || null,
          });
      if (rpcError) {
        setError(callErrorMessage(rpcError.message));
        return;
      }
      void trackEvent("video_call_proposed", {
        metadata: { mode: answerCallId ? "other_time" : "propose", slot: isNow ? "now" : customOpen ? "custom" : choice },
      });
      toast({ title: `Invitation envoyée à ${otherFirstName}` });
      onOpenChange(false);
      onSent();
    } finally {
      setBusy(false);
    }
  };

  const label = "Envoyer l'invitation";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="max-h-[92dvh] overflow-y-auto rounded-t-3xl px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:mx-auto md:max-w-xl"
        data-testid="video-call-sheet"
      >
        <SheetHeader className="pr-10 text-left space-y-1.5">
          <p className="m-0 text-[13px] font-bold tracking-[0.12em] text-primary">APPEL VIDÉO</p>
          <SheetTitle className="font-heading text-[24px] leading-tight">
            {answerCallId ? `Proposer un autre moment à ${otherFirstName}` : `Proposer un appel à ${otherFirstName}`}
          </SheetTitle>
          <SheetDescription className="text-[16px] leading-relaxed text-foreground/85">
            {videoCallLead(otherFirstName, context)}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-5">
          <fieldset className="space-y-2.5">
            <legend className="text-[17px] font-semibold">Quand ?</legend>
            <div className="flex flex-wrap gap-2">
              {offered.map((c) => {
                const on = !customOpen && choice === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => { setChoice(c.key); setCustomOpen(false); setError(null); }}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[16px] transition-colors ${
                      on ? "bg-primary font-semibold text-primary-foreground" : "border border-[#CFC4B3] text-foreground"
                    }`}
                    data-testid={`video-slot-${c.key}`}
                  >
                    {on && <Check className="h-4 w-4" aria-hidden="true" />}
                    {c.label}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={customOpen}
                onClick={() => { setCustomOpen(true); setError(null); }}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[16px] ${
                  customOpen ? "bg-primary font-semibold text-primary-foreground" : "border border-dashed border-[#CFC4B3] text-foreground"
                }`}
                data-testid="video-slot-custom"
              >
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                Un autre moment
              </button>
            </div>
            {customOpen && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <label className="space-y-1 text-[15px]">
                  <span>Le jour</span>
                  <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-12 text-[16px]" data-testid="video-slot-date" />
                </label>
                <label className="space-y-1 text-[15px]">
                  <span>L'heure</span>
                  <Input type="time" value={time} step={900} onChange={(e) => setTime(e.target.value)} className="h-12 text-[16px]" data-testid="video-slot-time" />
                </label>
              </div>
            )}
            {isNow && (
              <p className="m-0 text-[15px] text-muted-foreground">
                {otherFirstName} reçoit une notification et peut répondre pendant 30 minutes.
              </p>
            )}
          </fieldset>

          <label className="block space-y-2">
            <span className="text-[17px] font-semibold">Votre mot</span>
            <Textarea
              value={note}
              maxLength={300}
              rows={2}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Un mot pour accompagner l'invitation"
              className="resize-none rounded-2xl text-[16px] leading-snug"
              data-testid="video-call-note"
            />
          </label>

          <p className="m-0 flex items-start gap-2.5 text-[15px] leading-relaxed text-muted-foreground">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            L'appel s'ouvre depuis Guardiens, dans le navigateur, par un lien réservé à vous deux et valable pour ce créneau.
          </p>

          {error && (
            <p role="alert" className="m-0 rounded-xl bg-destructive/10 px-3 py-2 text-[15px] text-destructive" data-testid="video-call-error">
              {error}
            </p>
          )}

          <Button
            className="h-[56px] w-full rounded-full text-[17px]"
            disabled={busy}
            onClick={send}
            data-testid="video-call-send"
            {...pinceauProps(label)}
          >
            {busy ? "Envoi…" : label}
          </Button>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="mx-auto flex min-h-[44px] items-center text-[16px] text-muted-foreground"
          >
            Revenir à la conversation
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default VideoCallSheet;
