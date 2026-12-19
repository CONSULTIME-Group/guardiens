/**
 * Lot VID1 (17/12/2026) : carte d'un appel vidéo dans le fil (message de
 * kind video_call). L'invité accepte, propose un autre moment ou continue
 * par écrit ; un appel accepté montre son créneau, « Rejoindre l'appel »
 * quand la salle est ouverte, l'agenda et « Changer le moment ». Une
 * proposition remplacée tient en une ligne.
 */
import { useState } from "react";
import { Link } from "@/lib/router-compat";
import { CalendarDays, ChevronDown, Video } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { toast } from "@/hooks/use-toast";
import {
  VIDEO_CALL_DURATION_LABEL,
  callErrorMessage,
  callView,
  hourLabel,
  icsContent,
  joinOpensAt,
  relativeWhen,
  whenLabel,
  type VideoCallRow,
} from "@/lib/videoCall";

interface VideoCallCardProps {
  call: VideoCallRow | undefined;
  userId: string;
  otherFirstName: string;
  onChanged: () => void;
  onOtherTime: (callId: string) => void;
  onNewProposal: () => void;
  /** Série de propositions remplacées : la première ligne peut déplier les autres. */
  hiddenCount?: number;
}

function downloadIcs(call: VideoCallRow, otherFirstName: string) {
  const blob = new Blob([icsContent(call, otherFirstName, window.location.origin)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "appel-guardiens.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const pill = "flex min-h-[46px] flex-1 items-center justify-center rounded-full px-3 text-[15px] text-center";

const VideoCallCard = ({ call, userId, otherFirstName, onChanged, onOtherTime, onNewProposal, hiddenCount = 0 }: VideoCallCardProps) => {
  const [busy, setBusy] = useState(false);

  if (!call) {
    return (
      <div className="flex justify-center px-4 py-1.5">
        <p className="m-0 flex items-center gap-2 text-[14px] text-muted-foreground">
          <Video className="h-4 w-4" aria-hidden="true" />Proposition d'appel vidéo
        </p>
      </div>
    );
  }

  const view = callView(call, userId);
  const at = new Date(call.slot_at);
  const when = call.is_now ? "maintenant" : whenLabel(at);

  const answer = async (value: "accepted" | "written") => {
    if (busy) return;
    setBusy(true);
    try {
      const { error } = await (supabase as any).rpc("video_call_answer", { p_call_id: call.id, p_answer: value, p_slot_at: null, p_note: null });
      if (error) {
        toast({ title: callErrorMessage(error.message), variant: "destructive" });
        return;
      }
      void trackEvent("video_call_answered", { metadata: { answer: value, now: call.is_now } });
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  if (view === "superseded") {
    return (
      <div className="flex justify-center px-4 py-1" data-testid="video-call-superseded">
        <p className="m-0 flex items-center gap-1.5 text-[14px] text-muted-foreground">
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
          {hiddenCount > 0 ? `${hiddenCount + 1} propositions d'appel précédentes, remplacées` : "Une proposition d'appel précédente, remplacée"}
        </p>
      </div>
    );
  }

  if (view === "declined" || view === "expired" || view === "past") {
    const line = view === "declined"
      ? (call.invitee_id === userId ? "Vous avez choisi de continuer par écrit." : `${otherFirstName} préfère continuer par écrit pour l'instant.`)
      : view === "expired"
        ? `La proposition d'appel ${call.is_now ? "immédiat" : `du ${when}`} est passée.`
        : `Appel vidéo du ${when}.`;
    return (
      <div className="flex justify-center px-4 py-1.5" data-testid={`video-call-${view}`}>
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="m-0 flex items-center gap-2 text-[14px] text-muted-foreground">
            <Video className="h-4 w-4" aria-hidden="true" />{line}
          </p>
          {view !== "declined" && (
            <button type="button" onClick={onNewProposal} className="min-h-[40px] text-[14px] font-semibold text-primary underline underline-offset-4">
              Proposer un autre appel
            </button>
          )}
        </div>
      </div>
    );
  }

  const eyebrow = view === "to_answer" ? "INVITATION · APPEL VIDÉO" : view === "waiting" ? "INVITATION ENVOYÉE" : "APPEL PRÉVU";
  const title = view === "to_answer"
    ? `${otherFirstName} vous propose un appel`
    : view === "waiting"
      ? `Appel proposé à ${otherFirstName}`
      : call.is_now ? `Maintenant, avec ${otherFirstName}` : `${relativeWhen(at).replace(/^./, (c) => c.toUpperCase())}, avec ${otherFirstName}`;

  return (
    <div className="flex justify-center px-3 py-2">
      <div
        className="w-full max-w-[380px] space-y-3 rounded-[20px] border border-border bg-card p-4 shadow-[0_6px_18px_hsl(var(--foreground)/0.06)]"
        data-testid={`video-call-${view}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/12 text-primary" aria-hidden="true">
              <Video className="h-5 w-5" />
            </span>
            <span className="text-[13px] font-bold tracking-[0.12em] text-primary">{eyebrow}</span>
          </span>
          {view === "open" && (
            <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary">
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />Ouvert
            </span>
          )}
        </div>

        <p className="m-0 font-heading text-[21px] font-semibold leading-tight">{title}</p>

        {(view === "to_answer" || view === "waiting") && (
          <div className="flex items-center gap-2.5 rounded-xl bg-[#F4EFE6] px-3 py-2.5">
            <CalendarDays className="h-5 w-5 shrink-0 text-[#8A5D3B]" aria-hidden="true" />
            <span className="flex flex-col">
              <span className="text-[17px] font-bold">{call.is_now ? "Maintenant, si vous êtes disponible" : when.replace(/^./, (c) => c.toUpperCase())}</span>
              <span className="text-[15px] text-muted-foreground">{VIDEO_CALL_DURATION_LABEL}</span>
            </span>
          </div>
        )}

        {call.note && (view === "to_answer" || view === "waiting") && (
          <p className="m-0 text-[16px] italic leading-relaxed text-foreground/85">« {call.note} »</p>
        )}

        {view === "to_answer" && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => answer("accepted")}
              className="flex min-h-[50px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-semibold text-primary-foreground disabled:opacity-60"
              data-testid="video-call-accept"
            >
              Accepter l'appel
            </button>
            <div className="flex gap-2">
              {!call.is_now && (
                <button type="button" disabled={busy} onClick={() => onOtherTime(call.id)} className={`${pill} border-[1.5px] border-primary font-semibold text-primary`} data-testid="video-call-other-time">
                  Un autre moment
                </button>
              )}
              <button type="button" disabled={busy} onClick={() => answer("written")} className={`${pill} border border-[#CFC4B3] text-foreground/85`} data-testid="video-call-written">
                Continuer par écrit
              </button>
            </div>
            <p className="m-0 text-center text-[14px] text-muted-foreground">Facultatif : répondez comme vous préférez.</p>
          </>
        )}

        {view === "waiting" && (
          <p className="m-0 text-[15px] text-muted-foreground">
            {otherFirstName} accepte, propose un autre moment ou continue par écrit. Sa réponse arrive ici.
          </p>
        )}

        {(view === "planned" || view === "open") && (
          <>
            <p className="m-0 text-[16px] leading-relaxed text-foreground/85">
              {view === "open"
                ? "La salle est ouverte. L'appel s'ouvre dans votre navigateur."
                : `La salle s'ouvre à ${hourLabel(joinOpensAt(call))}. Un rappel arrive une heure avant, à vous deux.`}
            </p>
            {view === "open" ? (
              <Link
                to={`/appel/${call.id}`}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-primary text-[17px] font-semibold text-primary-foreground"
                data-testid="video-call-join"
              >
                <Video className="h-5 w-5" aria-hidden="true" />Rejoindre l'appel
              </Link>
            ) : (
              <Link
                to={`/appel/${call.id}`}
                className="flex min-h-[48px] w-full items-center justify-center rounded-full border-[1.5px] border-primary text-[16px] font-semibold text-primary"
                data-testid="video-call-prepare"
              >
                Préparer l'appel
              </Link>
            )}
            <div className="flex gap-2">
              {!call.is_now && (
                <button type="button" onClick={() => downloadIcs(call, otherFirstName)} className={`${pill} border border-[#CFC4B3] text-foreground/85`} data-testid="video-call-ics">
                  Ajouter à mon agenda
                </button>
              )}
              <button type="button" onClick={onNewProposal} className={`${pill} border border-[#CFC4B3] text-foreground/85`} data-testid="video-call-change">
                Changer le moment
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default VideoCallCard;
