/**
 * Lot VID1 (17/12/2026) : écran d'avant-appel, /appel/:callId. Le créneau,
 * avec qui, des idées pour l'appel, puis « Entrer dans l'appel » : la
 * fonction video-room rend l'adresse de la salle Jitsi de l'appel (VID2,
 * 19/12/2026, à la place de Daily). L'appel se tient dans un nouvel onglet (la caméra est
 * fermée aux pages de guardiens.fr par leur Permissions-Policy).
 */
import { useEffect, useState } from "react";
import { Link, useParams } from "@/lib/router-compat";
import { ChevronLeft, Lock, Video } from "lucide-react";
import PageMeta from "@/components/PageMeta";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { pinceauProps } from "@/lib/lookPreview";
import { avatarImageUrl } from "@/lib/storageImage";
import { formatFirstName } from "@/lib/formatFirstName";
import { callView, hourLabel, joinOpensAt, relativeWhen, type VideoCallRow } from "@/lib/videoCall";

export function callTips(context: "garde" | "entraide" | "autre"): string {
  if (context === "garde") return "Un tour de la maison, les animaux qui disent bonjour, l'arrivée et la remise des clés.";
  if (context === "entraide") return "Le lieu, le moment, ce qu'il faut prévoir pour le coup de main.";
  return "Quelques mots sur vous deux et sur ce qui vous a amenés à échanger.";
}

export function roomFailureText(reason: string | null | undefined, otherFirstName: string): string {
  if (reason === "too_early") return "La salle n'est pas encore ouverte. Elle s'ouvre 10 minutes avant l'heure prévue.";
  if (reason === "too_late") return "Le créneau de cet appel est passé. Proposez un autre moment dans la conversation.";
  if (reason === "not_accepted") return `L'appel attend encore la réponse de ${otherFirstName}.`;
  if (reason === "not_participant") return "Cet appel est réservé aux deux membres de la conversation.";
  return `La salle vidéo est indisponible pour le moment. Prévenez ${otherFirstName} dans la conversation.`;
}

const VideoCall = () => {
  const { callId } = useParams<{ callId: string }>();
  const { user } = useAuth();
  useHideBottomNav(true);
  const [call, setCall] = useState<VideoCallRow | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [other, setOther] = useState<{ first_name: string | null; avatar_url: string | null } | null>(null);
  const [context, setContext] = useState<"garde" | "entraide" | "autre">("autre");
  const [place, setPlace] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => setTick((n) => n + 1), 30_000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (!callId || !user) return;
    let alive = true;
    (async () => {
      const { data } = await (supabase as any)
        .from("video_calls")
        .select("id, conversation_id, proposer_id, invitee_id, slot_at, is_now, duration_min, note, status, created_at")
        .eq("id", callId)
        .maybeSingle();
      if (!alive) return;
      const row = (data as VideoCallRow | null) ?? null;
      setCall(row);
      setLoaded(true);
      if (!row) return;
      const otherId = row.proposer_id === user.id ? row.invitee_id : row.proposer_id;
      const [{ data: prof }, { data: conv }] = await Promise.all([
        supabase.from("public_profiles").select("first_name, avatar_url").eq("id", otherId).maybeSingle(),
        supabase.from("conversations").select("sit_id, small_mission_id").eq("id", row.conversation_id).maybeSingle(),
      ]);
      if (!alive) return;
      setOther((prof as { first_name: string | null; avatar_url: string | null } | null) ?? null);
      const c = conv as { sit_id: string | null; small_mission_id: string | null } | null;
      setContext(c?.sit_id ? "garde" : c?.small_mission_id ? "entraide" : "autre");
      if (c?.sit_id) {
        const { data: sit } = await supabase.from("sits").select("title").eq("id", c.sit_id).maybeSingle();
        if (alive) setPlace((sit as { title: string | null } | null)?.title ?? null);
      }
    })();
    return () => { alive = false; };
  }, [callId, user]);

  const otherName = formatFirstName(other?.first_name ?? "") || "votre contact";
  const view = call && user ? callView(call, user.id) : null;
  const backTo = call ? `/messages/${call.conversation_id}` : "/messages";

  const enter = async () => {
    if (!call || joining) return;
    setJoining(true);
    setFailure(null);
    // L'onglet s'ouvre au clic, avant la réponse, sinon le navigateur le bloque.
    const tab = window.open("about:blank", "_blank");
    try {
      const { data, error } = await supabase.functions.invoke("video-room", { body: { call_id: call.id } });
      const reason = (data as { reason?: string } | null)?.reason ?? null;
      const url = (data as { url?: string } | null)?.url ?? null;
      if (error || !url) {
        tab?.close();
        setFailure(roomFailureText(reason, otherName));
        void trackEvent("video_call_room_failed", { metadata: { reason: reason ?? "error" } });
        return;
      }
      void trackEvent("video_call_room_opened", { metadata: { now: call.is_now } });
      if (tab) tab.location.href = url;
      else window.location.assign(url);
    } finally {
      setJoining(false);
    }
  };

  const label = "Entrer dans l'appel";

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-xl flex-col bg-background px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]" data-testid="video-call-page">
      <PageMeta title="Appel vidéo" description="Votre appel vidéo sur Guardiens." noindex nofollow noCanonical />
      <div className="flex h-[60px] items-center">
        <Link to={backTo} className="-ml-2 flex min-h-[44px] items-center gap-1 px-2 text-[17px] font-semibold text-foreground">
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />Conversation
        </Link>
      </div>

      {!loaded ? (
        <p className="mt-10 text-center text-muted-foreground">Chargement de l'appel…</p>
      ) : !call || !view ? (
        <div className="mt-10 space-y-4 text-center">
          <h1 className="font-heading text-[26px] font-semibold">Cet appel est introuvable</h1>
          <p className="text-[16px] text-muted-foreground">Il a peut-être été remplacé par une autre proposition.</p>
          <Link to="/messages" className="inline-flex min-h-[48px] items-center font-semibold text-primary underline underline-offset-4">Revenir aux messages</Link>
        </div>
      ) : (
        <>
          <div className="space-y-1.5">
            <p className="m-0 text-[13px] font-bold tracking-[0.12em] text-primary">
              APPEL VIDÉO{call.is_now ? " · MAINTENANT" : ` · ${hourLabel(new Date(call.slot_at)).toUpperCase()}`}
            </p>
            <h1 className="m-0 font-heading text-[28px] font-semibold leading-tight">Avec {otherName}</h1>
            <p className="m-0 text-[16px] text-muted-foreground">
              {place ? `${place} · ` : ""}{call.is_now ? "maintenant" : relativeWhen(new Date(call.slot_at))}
            </p>
          </div>

          <div className="mt-5 flex h-[230px] flex-col items-center justify-center gap-3 rounded-[22px] bg-[#2B2A25] text-[#FAF8F5]">
            {other?.avatar_url ? (
              <img src={avatarImageUrl(other.avatar_url, 192)} alt="" width={96} height={96} className="h-24 w-24 rounded-full object-cover" />
            ) : (
              <span className="flex h-24 w-24 items-center justify-center rounded-full bg-[#C9B8A3] font-heading text-[40px]" aria-hidden="true">
                {otherName.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="flex items-center gap-2 text-[15px]"><Video className="h-4 w-4" aria-hidden="true" />{otherName}</span>
          </div>

          <div className="mt-4 space-y-2 rounded-[18px] border border-border bg-card px-4 py-3.5">
            <p className="m-0 font-heading text-[18px] font-semibold">Idées pour l'appel</p>
            <p className="m-0 text-[16px] leading-relaxed text-foreground/85">{callTips(context)}</p>
          </div>

          <p className="mt-4 flex items-start gap-2.5 text-[15px] leading-relaxed text-muted-foreground">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <span data-testid="video-call-howto">
              La première personne arrivée ouvre la salle en se connectant avec Google, GitHub ou Facebook (c'est le service de visio qui le demande). L'autre entre ensuite d'un toucher. Votre navigateur demande l'accès à la caméra et au micro en entrant.
            </span>
          </p>

          <div className="mt-auto space-y-3 pt-6">
            {failure && (
              <p role="alert" className="m-0 rounded-xl bg-destructive/10 px-3 py-2 text-[15px] text-destructive" data-testid="video-call-failure">{failure}</p>
            )}
            {view === "open" ? (
              <Button className="h-[58px] w-full rounded-full text-[18px]" disabled={joining} onClick={enter} data-testid="video-call-enter" {...pinceauProps(label)}>
                {joining ? "Ouverture de la salle…" : label}
              </Button>
            ) : view === "planned" ? (
              <p className="m-0 text-center text-[16px] text-foreground/85" data-testid="video-call-opens">
                La salle s'ouvre à {hourLabel(joinOpensAt(call))}. Revenez ici à l'heure, ou depuis le rappel.
              </p>
            ) : view === "to_answer" || view === "waiting" ? (
              <p className="m-0 text-center text-[16px] text-foreground/85">
                {view === "to_answer" ? `Répondez à ${otherName} dans la conversation.` : `L'appel attend la réponse de ${otherName}.`}
              </p>
            ) : (
              <p className="m-0 text-center text-[16px] text-foreground/85">Ce créneau est passé. Un autre moment se propose dans la conversation.</p>
            )}
            <Link to={backTo} className="mx-auto flex min-h-[44px] w-fit items-center text-[16px] text-muted-foreground">
              Revenir à la conversation
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default VideoCall;
