import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Send, Image as ImageIcon, Video } from "lucide-react";
import { shouldWarnPricing } from "@/lib/pricingDetection";
import { useMyProStatus } from "@/hooks/useMyProStatus";
import { PricingAuthorWarning } from "@/components/pricing/PricingNotices";

interface MessageComposerProps {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onPickPhoto: (file: File) => void;
  onProposeVideoCall?: () => void;
  sending: boolean;
  sendingVideoInvite?: boolean;
  /** Lot VID1 : à l'ordinateur, « Proposer un appel » en toutes lettres. */
  videoLabel?: boolean;
  /** Lot MSG6 : ligne « suite à donner », au-dessus du champ. */
  top?: ReactNode;
}

/**
 * Champ de saisie auto-grow (1 → 6 lignes) avec Enter pour envoyer
 * et Shift+Enter pour nouvelle ligne.
 * Safe-area iOS : pb-[env(safe-area-inset-bottom)] pour le notch.
 */
const MessageComposer = ({ value, onChange, onSend, onPickPhoto, onProposeVideoCall, sending, sendingVideoInvite, videoLabel, top }: MessageComposerProps) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const proStatus = useMyProStatus();
  const pricingWarning = shouldWarnPricing(value, proStatus);


  // Lot MSG4 : hauteur de la barre publiée pour Alma, qui se pose au-dessus.
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty("--composer-h", `${bar.offsetHeight}px`);
    publish();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(publish);
    ro?.observe(bar);
    return () => { ro?.disconnect(); root.style.removeProperty("--composer-h"); };
  }, []);

  // Auto-grow : ajuste la hauteur au contenu, plafonnée à ~6 lignes
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    const lineH = 22; // line-height réel en px
    const maxLines = 6;
    const maxH = maxLines * lineH + 20; // + padding vertical
    ta.style.height = Math.min(ta.scrollHeight, maxH) + "px";
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Envoyer avec Enter (sans Shift) sur desktop uniquement
    // Sur mobile, le clavier virtuel n'envoie pas Enter de la même façon,
    // l'utilisateur peut utiliser le bouton d'envoi.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      // Lot MSG2 : pendant un envoi, Entrée ne relance rien.
      if (sending) { e.preventDefault(); return; }
      // Détection approximative desktop (pointer: fine)
      if (window.matchMedia("(pointer: fine)").matches) {
        e.preventDefault();
        onSend();
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onPickPhoto(file);
    e.target.value = "";
  };

  return (
    <div
      ref={barRef}
      className={[
        // Sticky bottom + safe-area iOS
        "sticky bottom-0 z-20",
        "border-t border-border bg-card/95 backdrop-blur-sm",
        "px-3 pt-2.5 pb-2.5",
        // Safe area iOS (notch / home indicator)
        "[padding-bottom:max(10px,env(safe-area-inset-bottom))]",
        "shadow-[0_-1px_0_0_hsl(var(--border)),0_-8px_16px_-8px_hsl(var(--foreground)/0.06)]",
      ].join(" ")}
    >
      {top}
      {pricingWarning && <PricingAuthorWarning className="mb-2" />}
      <div className="flex items-end gap-2">

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleFileChange}
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* Bouton photo, cible tactile 44 × 44 px */}
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="h-11 w-11 flex items-center justify-center rounded-full bg-background border border-border hover:bg-accent active:bg-accent/80 text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
        aria-label="Joindre une photo"
      >
        <ImageIcon className="h-[20px] w-[20px]" aria-hidden="true" />
      </button>

      {onProposeVideoCall && (
        <button
          type="button"
          onClick={onProposeVideoCall}
          disabled={sendingVideoInvite}
          className={[
            videoLabel ? "h-11 min-w-11 px-3 gap-2 text-[14px]" : "h-11 w-11",
            "flex items-center justify-center rounded-full bg-background border border-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0",
            sendingVideoInvite
              ? "opacity-50 cursor-not-allowed text-muted-foreground"
              : "hover:bg-accent active:bg-accent/80 text-muted-foreground",
          ].join(" ")}
          aria-label="Proposer un appel vidéo"
          title="Proposer un appel vidéo"
        >
          <Video className="h-[20px] w-[20px]" aria-hidden="true" />
          {videoLabel && <span>Proposer un appel</span>}
        </button>
      )}

      {/* Champ texte autosize */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Écrire un message…"
        aria-label="Écrire un message"
        rows={1}
        className={[
          "min-w-0 flex-1 resize-none",
          "rounded-2xl border border-border bg-background",
          "px-4 py-[10px] text-sm leading-[22px]",
          "min-h-[44px]",
          "placeholder:text-muted-foreground placeholder:whitespace-nowrap",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "transition-[height] duration-100",
        ].join(" ")}
      />

      {/* Bouton envoi, 44 × 44 px, ombre pin (seule ombre colorée de l'écran) */}
      <Button
        size="icon"
        onClick={onSend}
        disabled={sending || !value.trim()}
        className="rounded-full shrink-0 h-11 w-11 transition-all active:scale-95 shadow-[0_6px_14px_hsl(var(--primary)/0.24)]"
        aria-label="Envoyer le message"
      >
        <Send className="h-[18px] w-[18px]" aria-hidden="true" />
      </Button>
      </div>
    </div>

  );
};

export default MessageComposer;

