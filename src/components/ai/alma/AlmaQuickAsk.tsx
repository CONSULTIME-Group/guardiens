/**
 * Lot ALM16 : Alma repliée tient dans son portrait. Un toucher ouvre ce petit
 * panneau : on écrit ou on parle, la page reste visible derrière. La grande
 * conversation s'ouvre avec la réponse. Demande de Jérémie du 30/12/2026.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Mic, Send, Square, X } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useAlmaVoiceInput } from "@/hooks/useAlmaVoiceInput";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  greeting: string;
  placeholder: string;
  /** Ce qu'elle voulait dire, s'il y a quelque chose. */
  word?: ReactNode;
  onSend: (text: string, inputMode: "voice" | "keyboard") => void;
  onClose: () => void;
  onTyped?: () => void;
}

export default function AlmaQuickAsk({ greeting, placeholder, word, onSend, onClose, onTyped }: Props) {
  const [draft, setDraft] = useState("");
  const dictated = useRef(false);
  const box = useRef<HTMLDivElement | null>(null);
  const field = useRef<HTMLTextAreaElement | null>(null);
  const voice = useAlmaVoiceInput((text) => {
    dictated.current = true;
    setDraft((d) => (d ? `${d} ${text}` : text));
  });
  const recording = voice.status === "recording";
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  // À l'ordinateur le champ est prêt ; au téléphone le clavier attend qu'on choisisse d'écrire ou de parler.
  useEffect(() => {
    if (window.matchMedia?.("(pointer: fine)").matches) field.current?.focus({ preventScroll: true });
    else box.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && !box.current?.contains(t) && !t.closest?.('[data-testid^="alma-entry"]')) closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown, true);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onDown, true); };
  }, []);

  const send = () => {
    const text = draft.trim();
    if (text) onSend(text, dictated.current ? "voice" : "keyboard");
  };

  return (
    <div
      ref={box}
      role="dialog"
      aria-label="Demander à Alma"
      tabIndex={-1}
      data-testid="alma-quick-ask"
      className="pointer-events-auto w-full max-w-[26rem] rounded-[22px] border border-border bg-card p-4 text-left shadow-xl focus:outline-none md:w-[24rem]"
    >
      <div className="flex items-start gap-2">
        <p className="m-0 min-w-0 flex-1 pt-1.5 font-heading text-[19px] font-semibold leading-snug text-foreground">{greeting}</p>
        <button type="button" aria-label="Replier Alma" onClick={onClose} className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground/75 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X className="h-5 w-5" aria-hidden /></button>
      </div>
      {word}
      <div className="mt-3 flex items-end gap-2">
        <textarea
          ref={field}
          value={draft}
          rows={1}
          maxLength={2000}
          aria-label="Votre message pour Alma"
          placeholder={recording ? "Je vous écoute…" : placeholder}
          onChange={(e) => { if (!draft && e.target.value) onTyped?.(); setDraft(e.target.value); }}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          className="min-h-[52px] max-h-32 min-w-0 flex-1 resize-none rounded-[26px] border border-[#A89A85] bg-background px-[18px] py-[13px] text-[16px] leading-[1.5] text-foreground placeholder:text-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring [field-sizing:content]"
        />
        {draft.trim() ? (
          <Button type="button" size="icon" aria-label="Envoyer à Alma" onClick={send} className="h-[52px] w-[52px] shrink-0 rounded-full"><Send className="!size-5" aria-hidden /></Button>
        ) : (
          voice.supported && (
            <button
              type="button"
              aria-pressed={recording}
              disabled={voice.status === "transcribing"}
              onClick={voice.toggle}
              className={cn("flex h-[52px] shrink-0 items-center gap-2 rounded-full px-4 text-[16px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", recording ? "bg-destructive text-destructive-foreground" : "bg-primary/10 text-primary hover:bg-primary/15")}
            >
              {recording ? <Square className="h-4 w-4" aria-hidden /> : <Mic className="h-5 w-5" aria-hidden />}{recording ? "Terminer" : "Parler"}
            </button>
          )
        )}
      </div>
      <p aria-live="polite" className="m-0 mt-1.5 min-h-[20px] text-[14px] leading-snug text-foreground/75">
        {recording ? "Je vous écoute. Touchez « Terminer » quand vous avez fini." : voice.status === "transcribing" ? "J'écris ce que vous avez dit…" : voice.error ?? (draft && dictated.current ? "Relisez, puis envoyez." : "Alma, compagne IA de Guardiens")}
      </p>
      <Link to="/alma" onClick={onClose} className="mt-1 inline-flex min-h-11 items-center text-[16px] font-semibold text-primary underline underline-offset-4">Nos conversations</Link>
    </div>
  );
}
