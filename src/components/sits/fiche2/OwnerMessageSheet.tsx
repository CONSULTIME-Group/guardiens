/**
 * Lot FICHE2 (16/12/2026, choix 1 de Jérémie) : un message prêt pour le
 * propriétaire, modifiable, envoyé dans la conversation de la garde. Sert à
 * « Demander le guide à {prénom} ». Même chemin d'envoi que PrepareSitSheet
 * (modération, conversation sit_application, insertion du message).
 */
import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { startConversation } from "@/lib/conversation";
import { describeRetainedText, moderateContent } from "@/lib/moderation";
import { trackEvent, type EventType } from "@/lib/analytics";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sitId: string;
  ownerId: string;
  ownerFirstName?: string | null;
  userId: string;
  title: string;
  description: string;
  initialText: string;
  /** Nom de l'événement à l'envoi, avec sit_id et edited. */
  sentEvent: EventType;
  onSent?: () => void;
}

export default function OwnerMessageSheet({
  open,
  onOpenChange,
  sitId,
  ownerId,
  ownerFirstName,
  userId,
  title,
  description,
  initialText,
  sentEvent,
  onSent,
}: Props) {
  const [text, setText] = useState(initialText);
  const [busy, setBusy] = useState(false);
  const [retained, setRetained] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setText(initialText);
      setRetained(null);
    }
  }, [open, initialText]);

  const onSend = async () => {
    const body = text.trim();
    if (!body) return;
    setBusy(true);
    setRetained(null);
    try {
      const verdict = await moderateContent("message", body);
      if (verdict.status === "block") {
        setRetained(describeRetainedText("message", verdict));
        return;
      }
      const { conversationId } = await startConversation({ otherUserId: ownerId, context: "sit_application", sitId });
      if (!conversationId) throw new Error("conversation_missing");
      const { error } = await supabase.from("messages").insert({
        conversation_id: conversationId,
        sender_id: userId,
        content: body,
        is_system: false,
      });
      if (error) throw error;
      trackEvent(sentEvent, { source: "sit_detail", metadata: { sit_id: sitId, edited: body !== initialText.trim() } });
      toast.success(ownerFirstName ? `Message envoyé à ${ownerFirstName}.` : "Message envoyé.");
      onOpenChange(false);
      onSent?.();
    } catch {
      toast.error("L'envoi n'a pas abouti. Votre message est gardé, réessayez dans un instant.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="max-h-[90dvh] overflow-y-auto rounded-t-3xl px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:mx-auto md:max-w-xl"
        data-testid="fiche2-owner-message-sheet"
      >
        <SheetHeader className="pr-10 text-left">
          <SheetTitle className="font-heading text-[22px]">{title}</SheetTitle>
          <SheetDescription className="text-[15px]">{description}</SheetDescription>
        </SheetHeader>
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 1000))}
          rows={8}
          className="mt-4 text-[16px] leading-relaxed"
          aria-label="Votre message"
        />
        {retained && <p className="mt-2 text-sm text-destructive-text">{retained}</p>}
        <Button
          className="mt-4 w-full h-12 rounded-full text-base font-semibold"
          disabled={busy || !text.trim()}
          onClick={onSend}
          data-testid="fiche2-owner-message-send"
        >
          {busy ? "Envoi…" : "Envoyer"}
        </Button>
      </SheetContent>
    </Sheet>
  );
}
