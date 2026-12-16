import { useState } from "react";
import { storageImageUrl } from "@/lib/storageImage";
import { Check, CheckCheck, Video } from "lucide-react";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Button } from "@/components/ui/button";
import { PricingRecipientNotice } from "@/components/pricing/PricingNotices";

/** Lot UX-V1 : état de lecture en toutes lettres à côté des coches (« Lu » / « Envoyé »). */
export const ReadStatus = ({ readAt }: { readAt?: string | null }) =>
  readAt ? (
    <span className="inline-flex items-center gap-1 text-[10.5px] text-primary/80" data-testid="read-status">
      <CheckCheck className="h-3 w-3" aria-hidden="true" />Lu
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-[10.5px] text-muted-foreground" data-testid="read-status">
      <Check className="h-3 w-3" aria-hidden="true" />Envoyé
    </span>
  );


interface MessageBubbleProps {
  msg: {
    id: string;
    sender_id: string;
    content: string;
    photo_url: string | null;
    is_system: boolean;
    read_at: string | null;
    created_at: string;
    metadata?: { action?: string; actor?: string; actor_id?: string; actor_name?: string; dates?: string; kind?: string; room_url?: string; pricing_flag?: boolean } | null;
  };
  isMe: boolean;
  readerRole?: "proprio" | "gardien";
  /** N'afficher le timestamp que sur la dernière bulle d'une séquence consécutive */
  isLastInGroup?: boolean;
  /** Action gardien : rattacher la photo à sa galerie de gardes */
  canSaveToGallery?: boolean;
  isInGallery?: boolean;
  savingToGallery?: boolean;
  onSaveToGallery?: (photoUrl: string) => void;
  /** Une seule proposition d'appel vidéo reste active par conversation */
  videoInviteState?: "active" | "superseded" | "expired";
}


const systemMessageText = (
  metadata: { action?: string; actor?: string; actor_name?: string; dates?: string } | null | undefined,
  readerRole: "proprio" | "gardien",
  fallback: string,
): string => {
  // Fallback : détection par motif du contenu brut (messages legacy sans metadata).
  // On synthétise une action pour retomber sur le mapping ci-dessous.
  let action = metadata?.action;
  let name = metadata?.actor_name || "";
  const dates = metadata?.dates || "";
  if (!action && fallback) {
    const raw = fallback.trim();
    if (/vous invite.*reconsid[ée]rer/i.test(raw)) action = "reinvited";
    else if (/a rouvert votre candidature/i.test(raw)) action = "reopened";
    else if (/^la garde est confirm[ée]e/i.test(raw) || /^vous avez [ée]t[ée] choisi/i.test(raw)) action = "candidature_acceptee";
    else if (/le guide de la maison est disponible/i.test(raw)) action = "guide_available";
    else if (/le propri[ée]taire a choisi un autre gardien/i.test(raw)) action = "other_sitter_chosen";
    // Lot REJ1 : « Karine a choisi une autre personne pour « … ». » ; le gardien lit le texte tel quel.
    else if (/a choisi une autre personne pour/i.test(raw)) {
      if (readerRole === "gardien") return raw;
      action = "other_person_chosen";
    }
    else if (/votre candidature a [ée]t[ée] d[ée]clin[ée]e/i.test(raw)) action = "candidature_declinee_owner";
    else if (/^la garde.*a [ée]t[ée] annul[ée]e par/i.test(raw)) action = "garde_annulee_generique";
    else if (/un avis a [ée]t[ée] laiss[ée]/i.test(raw)) action = "review_left";

  }
  if (!action) return fallback;
  const map: Record<string, Record<string, string>> = {
    candidature_declinee: {
      proprio: metadata?.actor === "proprio" ? "Vous avez décliné cette candidature." : "Le gardien a retiré sa candidature.",
      gardien: metadata?.actor === "proprio" ? "Votre candidature a été déclinée." : "Vous avez retiré votre candidature.",
    },
    candidature_declinee_owner: {
      proprio: "Vous avez décliné cette candidature.",
      gardien: "Votre candidature a été déclinée pour cette garde.",
    },
    candidature_acceptee: {
      proprio: `Vous avez confirmé ${name || "ce gardien"} pour cette garde.`,
      gardien: "Votre candidature a été acceptée. La garde est confirmée.",
    },
    garde_confirmee: {
      proprio: `Garde confirmée avec ${name}${dates ? ", " + dates : ""}.`,
      gardien: `Garde confirmée avec ${name}${dates ? ", " + dates : ""}.`,
    },
    garde_annulee_proprio: {
      proprio: "Vous avez annulé cette garde.",
      gardien: "Le propriétaire a annulé la garde.",
    },
    garde_annulee_gardien: {
      proprio: "Le gardien a annulé la garde.",
      gardien: "Vous avez annulé cette garde.",
    },
    garde_annulee_generique: {
      proprio: "La garde a été annulée.",
      gardien: "La garde a été annulée.",
    },
    candidature_expiree: {
      proprio: "Candidature expirée, sans réponse dans les 48h.",
      gardien: "Candidature expirée, sans réponse dans les 48h.",
    },
    garde_en_cours: {
      proprio: `La garde a commencé. ${name || "Le gardien"} est sur place.`,
      gardien: "La garde a commencé. Bon séjour.",
    },
    garde_terminee: {
      proprio: "Garde terminée. Pensez à laisser un avis.",
      gardien: "Garde terminée. Pensez à laisser un avis.",
    },
    reinvited: {
      proprio: `Vous avez invité ${name || "ce gardien"} à reconsidérer sa candidature.`,
      gardien: "Le propriétaire vous invite à reconsidérer votre candidature.",
    },
    reopened: {
      proprio: `Vous avez rouvert la candidature de ${name || "ce gardien"}.`,
      gardien: `${name || "Le propriétaire"} a rouvert votre candidature. Vous pouvez reprendre la discussion.`,
    },

    guide_available: {
      proprio: "Vous avez rendu le guide de la maison disponible pour le gardien.",
      gardien: "Le guide de la maison est disponible. Vous y trouverez l'adresse, les codes d'accès, les contacts utiles et toutes les consignes.",
    },
    other_sitter_chosen: {
      proprio: "Vous avez choisi un autre gardien pour cette garde.",
      gardien: "Le propriétaire a choisi un autre gardien pour cette garde. Merci pour votre candidature.",
    },
    other_person_chosen: {
      proprio: "Vous avez choisi une autre personne pour cette garde. Ce candidat a reçu un message.",
      gardien: "",
    },
    review_left: {
      proprio: "Un avis a été déposé pour cette garde.",
      gardien: "Un avis a été déposé pour cette garde.",
    },
  };
  return map[action]?.[readerRole] || fallback;
};

const MessageBubble = ({
  msg,
  isMe,
  readerRole = "gardien",
  isLastInGroup = true,
  canSaveToGallery = false,
  isInGallery = false,
  savingToGallery = false,
  onSaveToGallery,
  videoInviteState,
}: MessageBubbleProps) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (msg.is_system) {
    const text = systemMessageText(msg.metadata, readerRole, msg.content);
    if (!text?.trim()) return null;
    return (
      <div className="flex justify-center px-6 py-1" role="status">
        <p className="font-heading italic text-[12.5px] text-muted-foreground text-center max-w-[80%] leading-relaxed">
          {text}
        </p>
      </div>
    );
  }

  if (msg.metadata?.kind === "video_call_invite" && msg.metadata?.room_url) {
    const roomUrl = msg.metadata.room_url;
    const state = videoInviteState ?? "active";
    const isActive = state === "active";
    return (
      <div className="flex justify-center px-4 py-2">
        <div
          className={[
            "w-full max-w-[360px] rounded-2xl border border-border bg-card px-4 py-3.5 shadow-[0_1px_2px_hsl(var(--foreground)/0.04)]",
            isActive ? "" : "opacity-70",
          ].join(" ")}
        >
          <div className="flex items-center gap-2.5 mb-2">
            <div className={`h-9 w-9 rounded-full ${isActive ? "bg-primary/12" : "bg-muted"} flex items-center justify-center shrink-0`}>
              <Video className={`h-[18px] w-[18px] ${isActive ? "text-primary" : "text-muted-foreground"}`} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-heading text-[14px] font-medium text-foreground leading-tight">
                Appel vidéo
              </p>
              <p className="text-[11.5px] text-muted-foreground leading-tight mt-0.5">
                {isMe ? "Vous avez proposé un appel vidéo" : "Un lien pour vous voir, si vous le souhaitez"}
              </p>
            </div>
          </div>
          {isActive ? (
            <>
              <Button
                asChild
                size="sm"
                className="w-full rounded-full"
              >
                <a href={roomUrl} target="_blank" rel="noopener noreferrer">
                  Rejoindre l'appel
                </a>
              </Button>
              <p className="text-[11px] text-muted-foreground text-center mt-2 leading-snug">
                Une option, pas une obligation. Vous restez libres de vous joindre autrement. Sans compte ni installation.
              </p>
            </>
          ) : (
            <p className="text-[11.5px] text-muted-foreground text-center leading-snug rounded-full border border-border px-3 py-2">
              {state === "superseded"
                ? "Proposition remplacée par une plus récente."
                : "Proposition expirée, le lien n'est plus valable."}
            </p>
          )}
          <div className={`flex items-center gap-1 mt-1.5 ${isMe ? "justify-end" : "justify-start"}`}>
            <span className="text-[10.5px] text-muted-foreground">
              {format(new Date(msg.created_at), "HH:mm")}
            </span>
            {isMe && isLastInGroup && (
              <ReadStatus readAt={msg.read_at} />
            )}
          </div>
        </div>
      </div>
    );
  }


  return (
    <>
      <div className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
      {/* w-full : la largeur maximale de la bulle (78 %) se mesure sur le fil, pas sur
          le texte. Sans elle, une bulle courte (« Stop ») se coupait lettre par lettre. */}
      <div className={`flex w-full ${isMe ? "justify-end" : "justify-start"}`} data-testid="message-bubble-row">
        <div
          className={[
            "max-w-[78%] px-4 py-2.5",
            "shadow-[0_1px_2px_hsl(var(--foreground)/0.04)]",
            isMe
              ? "rounded-[16px] rounded-br-[4px] bg-primary/[0.12] text-foreground"
              : "rounded-[16px] rounded-bl-[4px] bg-card border border-border text-foreground",
          ].join(" ")}
        >
          {msg.photo_url && (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="block mb-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Agrandir la photo partagée"
            >
              <img
                src={storageImageUrl(msg.photo_url, { width: 480, height: 208, resize: "contain" })}
                alt="Photo partagée dans la conversation"
                loading="lazy"
                className="max-w-full max-h-52 rounded-lg object-cover hover:opacity-90 transition-opacity cursor-zoom-in"
              />
            </button>
          )}
          {msg.photo_url && canSaveToGallery && (
            isInGallery ? (
              <p className="text-[11.5px] text-muted-foreground mb-1">Dans votre galerie</p>
            ) : (
              <button
                type="button"
                onClick={() => onSaveToGallery?.(msg.photo_url as string)}
                disabled={savingToGallery}
                className="text-[11.5px] text-primary hover:underline disabled:opacity-60 mb-1"
              >
                {savingToGallery ? "Ajout en cours…" : "Garder dans ma galerie"}
              </button>
            )
          )}

          {msg.content && (
            <p className="text-[14px] whitespace-pre-line break-words leading-[1.5] text-foreground">
              {msg.content}
            </p>
          )}
          {/* Timestamp + statut lecture : uniquement sur la dernière bulle du groupe */}
          {isLastInGroup && (
            <div className={`flex items-center gap-1 mt-1 ${isMe ? "justify-end" : "justify-start"}`}>
              <span className="text-[10.5px] text-muted-foreground">
                {format(new Date(msg.created_at), "HH:mm")}
              </span>
              {isMe && (
                <ReadStatus readAt={msg.read_at} />
              )}
            </div>
          )}
        </div>
      </div>
      {msg.metadata?.pricing_flag && !isMe && (
        <PricingRecipientNotice className="mt-1 max-w-[78%]" />
      )}
      </div>



      {msg.photo_url && (
        <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
          <DialogContent className="max-w-3xl p-2 bg-background border-none">
            <VisuallyHidden>
              <DialogTitle>Photo partagée</DialogTitle>
              <DialogDescription>Aperçu agrandi de la photo échangée dans cette conversation</DialogDescription>
            </VisuallyHidden>
            <img src={storageImageUrl(msg.photo_url, { width: 1200, height: 1200, resize: "contain" })} alt="Photo partagée en grand" className="w-full h-auto max-h-[80vh] object-contain rounded-lg" />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default MessageBubble;
