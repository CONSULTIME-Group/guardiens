import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Heart, CheckCircle2, MessageSquare, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import MissionBadgesReceived from "@/components/missions/MissionBadgesReceived";
import { avatarImageUrl } from "@/lib/storageImage";
import VerifiedBadge from "@/components/profile/VerifiedBadge";
import { responderTrust } from "@/lib/responderTrust";
import { sitterProfileHref } from "@/lib/sitterProfileV2";

interface Props {
  response: any;
  isAuthor: boolean;
  currentUserId?: string;
  missionOwnerId: string;
  processing: boolean;
  pendingCount?: number;
  onSelect: (mode: "keep" | "decline_others") => void;
  onDecline: () => void;
  onOpenMessages: () => void | Promise<void>;
  /**
   * Lot X2 : « projet » pour la liste du porteur d'un projet participatif
   * (statut affiché, conversation ouverte pour chaque candidature). Lot X3b
   * (décision du 13/10/2026) : « Choisir » revient, le projet passe en cours,
   * les autres candidatures restent en attente et le porteur peut rouvrir les
   * candidatures. Défaut « mission » : rendu de la fiche besoin inchangé.
   */
  variant?: "mission" | "projet";
}

/** Statut lisible d'une candidature de projet, côté porteur (lot X2). */
export const PROJET_RESPONSE_STATUS_LABELS: Record<string, string> = {
  pending: "Nouvelle candidature",
  accepted: "Personne retenue",
  declined: "Candidature écartée",
};

/**
 * Carte "réponse" (esprit commentaire) sur une petite mission.
 * - Lecture privée : seuls l'auteur de la réponse, l'auteur de la mission et les
 *   administrateurs peuvent lire cette réponse (policies de small_mission_responses).
 * - L'auteur de la mission peut « Choisir {prénom} » ou décliner.
 * - Seul l'auteur de la mission peut dire « Merci » (helpful_count).
 */
const MissionResponseCard = ({
  response: r,
  isAuthor,
  currentUserId,
  missionOwnerId,
  processing,
  pendingCount = 0,
  onSelect,
  onDecline,
  onOpenMessages,
  variant = "mission",
}: Props) => {
  const isProjet = variant === "projet";
  const { toast } = useToast();
  const [count, setCount] = useState<number>(r.helpful_count ?? 0);
  const [thanked, setThanked] = useState(false);
  // Lot E23 : « Écrire à » occupé pendant l'ouverture de la conversation.
  const [opening, setOpening] = useState(false);
  const openMessages = async () => {
    if (opening) return;
    setOpening(true);
    try { await onOpenMessages(); } finally { setOpening(false); }
  };
  const [busy, setBusy] = useState(false);
  const [acceptMode, setAcceptMode] = useState<"keep" | "decline_others">("decline_others");

  const isOwnResponse = currentUserId && r.responder_id === currentUserId;
  // Seul l'auteur de la mission lit ces réponses, lui seul peut donc remercier.
  const canThank = !!currentUserId && !isOwnResponse && currentUserId === missionOwnerId;

  useEffect(() => {
    if (!currentUserId) return;
    let cancelled = false;
    supabase
      .from("small_mission_response_thanks" as any)
      .select("response_id")
      .eq("response_id", r.id)
      .eq("user_id", currentUserId)
      .maybeSingle()
      .then(({ data }) => { if (!cancelled) setThanked(!!data); });
    return () => { cancelled = true; };
  }, [r.id, currentUserId]);

  const toggleThanks = async () => {
    if (!currentUserId || busy) return;
    setBusy(true);
    if (thanked) {
      const { error } = await supabase
        .from("small_mission_response_thanks" as any)
        .delete()
        .eq("response_id", r.id)
        .eq("user_id", currentUserId);
      if (!error) { setThanked(false); setCount((c) => Math.max(c - 1, 0)); }
    } else {
      const { error } = await supabase
        .from("small_mission_response_thanks" as any)
        .insert({ response_id: r.id, user_id: currentUserId });
      if (error) {
        toast({ variant: "destructive", title: "Merci non enregistré", description: error.message });
      } else {
        setThanked(true); setCount((c) => c + 1);
      }
    }
    setBusy(false);
  };

  const isWithdrawn = r.status === "withdrawn";

  /**
   * « Ce que je propose volontiers » : la phrase libre du profil de la
   * personne. Lue seulement par l'auteur de la demande, au moment où il
   * choisit, jamais affichée publiquement.
   */
  const [helpsWith, setHelpsWith] = useState<string | null>(null);
  useEffect(() => {
    if (!isAuthor || !r.responder_id) return;
    let cancelled = false;
    // Lot Y2 (P3-12) : profiles n'est lisible que de son titulaire, la
    // phrase vient de la vue public_helpers (personnes disponibles).
    (supabase as any)
      .from("public_helpers")
      .select("id, helps_with")
      .eq("id", r.responder_id)
      .maybeSingle()
      .then(({ data }: { data: unknown }) => { if (!cancelled) setHelpsWith((data as any)?.helps_with ?? null); });
    return () => { cancelled = true; };
  }, [isAuthor, r.responder_id]);

  const distanceKm =
    typeof r.distance_km === "number" ? Math.round(r.distance_km) : null;

  // Lot E19 : identité vérifiée et ancienneté, ce qui rassure avant d'ouvrir sa porte.
  const trust = responderTrust(r.responder);

  return (
    <article
      className={cn(
        "bg-card rounded-2xl border p-4 md:p-5 transition-colors",
        r.status === "accepted" && "border-success/40 bg-success-soft/30",
        !r.status || r.status === "pending" ? "border-border" : "",
        isWithdrawn && "border-border opacity-60 grayscale",
      )}
    >
      <div className="flex items-start gap-3 md:gap-4">
        {r.responder?.avatar_url ? (
          <Link to={sitterProfileHref(r.responder_id, "coup-de-main")} className="shrink-0">
            <img src={avatarImageUrl(r.responder.avatar_url, 48)} alt="" className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover" />
          </Link>
        ) : (
          <Link to={sitterProfileHref(r.responder_id, "coup-de-main")} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-muted flex items-center justify-center font-bold shrink-0">
            {r.responder?.first_name?.charAt(0) || "?"}
          </Link>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
            <Link
              to={sitterProfileHref(r.responder_id, "coup-de-main")}
              className="font-semibold text-sm hover:underline inline-flex items-center gap-1.5"
            >
              {r.responder?.first_name || "Un membre"}
              {r.status === "accepted" && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-success bg-success/10 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="h-3 w-3" /> Personne retenue
                </span>
              )}
              <MissionBadgesReceived profileId={r.responder_id} variant="compact" />
            </Link>
            <p className="text-xs text-muted-foreground">
              {format(new Date(r.created_at), "d MMM à HH:mm", { locale: fr })}
            </p>
          </div>
          {isProjet && isAuthor && r.status !== "accepted" && !isWithdrawn && PROJET_RESPONSE_STATUS_LABELS[r.status || "pending"] && (
            <p className="text-xs font-semibold text-muted-foreground mb-1" data-testid="projet-response-status">
              {PROJET_RESPONSE_STATUS_LABELS[r.status || "pending"]}
            </p>
          )}
          {(trust.verified || trust.memberSince) && (
            <p className="text-xs text-muted-foreground mb-1 flex flex-wrap items-center gap-1.5" data-testid="response-trust">
              {trust.verified && (
                <span className="inline-flex items-center gap-1 font-medium text-primary" data-testid="response-verified">
                  <VerifiedBadge size="sm" />
                  Identité vérifiée
                </span>
              )}
              {trust.verified && trust.memberSince && <span aria-hidden="true">·</span>}
              {trust.memberSince && <span data-testid="response-member-since">{trust.memberSince}</span>}
            </p>
          )}
          {distanceKm !== null && (
            <p className="text-xs text-muted-foreground mb-1">À {distanceKm} km de vous</p>
          )}
          <p className="text-sm text-foreground/85 leading-relaxed whitespace-pre-wrap">{r.message}</p>
          {helpsWith && (
            <div className="mt-2 rounded-xl border border-border bg-muted/30 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Ce que je propose volontiers
              </p>
              <p className="mt-0.5 text-sm text-foreground/85">{helpsWith}</p>
            </div>
          )}


          <div className="flex items-center gap-2 mt-3 flex-wrap">
            {/* Merci : réservé à l'auteur de la mission */}
            {canThank && (
              <button
                type="button"
                onClick={toggleThanks}
                disabled={busy}
                aria-pressed={thanked}
                aria-busy={busy}
                aria-label={`${thanked ? "Retirer le merci" : "Dire merci"} à ${r.responder?.first_name || "cette personne"}${count > 0 ? ` (${count} merci${count > 1 ? "s" : ""} pour l'instant)` : ""}`}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                  thanked
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-foreground/70 border-border hover:bg-accent",
                )}
              >
                <Heart aria-hidden="true" className={cn("h-3.5 w-3.5", thanked && "fill-current")} />
                <span>Merci {count > 0 && <span className="tabular-nums">· {count}</span>}</span>
              </button>
            )}
            {!canThank && count > 0 && (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground" aria-label={`${count} merci${count > 1 ? "s" : ""} reçu${count > 1 ? "s" : ""}`}>
                <Heart aria-hidden="true" className="h-3.5 w-3.5" /> <span aria-hidden="true">{count} merci{count > 1 ? "s" : ""}</span>
              </span>
            )}

            {/* Actions auteur */}
            {isProjet && isAuthor && (!r.status || r.status === "pending" || r.status === "accepted") && (
              <Button
                size="sm"
                variant="outline"
                onClick={onOpenMessages}
                aria-label={`${r.conversation_id ? "Ouvrir la conversation avec" : "Écrire à"} ${r.responder?.first_name || "cette personne"}`}
                className="rounded-full gap-2 ml-auto min-h-11"
              >
                <MessageSquare aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{r.conversation_id ? "Ouvrir la conversation" : `Écrire à ${r.responder?.first_name || "cette personne"}`}</span>
              </Button>
            )}
            {isProjet && isAuthor && (!r.status || r.status === "pending") && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="sm"
                    disabled={processing}
                    aria-disabled={processing}
                    aria-busy={processing}
                    aria-label={`Choisir ${r.responder?.first_name || "cette personne"}`}
                    className="rounded-full min-h-11"
                  >
                    <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 mr-1" />
                    <span>{processing ? "Enregistrement en cours..." : `Choisir ${r.responder?.first_name || "cette personne"}`}</span>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Choisir {r.responder?.first_name || "cette personne"} ?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Le projet passe en cours et les candidatures se ferment. Les autres candidatures restent
                      en attente, et vous pouvez rouvrir les candidatures à tout moment depuis cette page.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onSelect("keep")}>Choisir {r.responder?.first_name || "cette personne"}</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
            {isProjet && isAuthor && (!r.status || r.status === "pending") && (
              <Button
                size="sm"
                variant="ghost"
                onClick={onDecline}
                disabled={processing}
                aria-disabled={processing}
                aria-label={`Écarter la candidature de ${r.responder?.first_name || "cette personne"}`}
                className="rounded-full text-muted-foreground min-h-11"
              >
                Écarter
              </Button>
            )}
            {!isProjet && isAuthor && r.status === "pending" && (
              <>
                {/* Lot E23 : écrire avant de choisir, pour répondre à une question. */}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void openMessages()}
                  disabled={processing || opening}
                  aria-busy={opening}
                  data-write-before-choose
                  aria-label={`${r.conversation_id ? "Ouvrir la conversation avec" : "Écrire à"} ${r.responder?.first_name || "cette personne"}`}
                  className="rounded-full gap-2 ml-auto min-h-11"
                >
                  <MessageSquare aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{r.conversation_id ? "Ouvrir la conversation" : `Écrire à ${r.responder?.first_name || "cette personne"}`}</span>
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="sm"
                      disabled={processing}
                      aria-disabled={processing}
                      aria-busy={processing}
                      aria-label={`Choisir ${r.responder?.first_name || "cette personne"}`}
                      className="rounded-full min-h-11"
                    >
                      <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 mr-1" />
                      <span>{processing ? "Enregistrement en cours..." : `Choisir ${r.responder?.first_name || "cette personne"}`}</span>
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Choisir {r.responder?.first_name || "cette personne"} ?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Vous confirmez publiquement que cette personne vous aide sur cette mission.
                        Elle apparaîtra comme « Personne retenue » ici et sur son profil public.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    {pendingCount > 1 && (
                      <div className="rounded-xl border border-border bg-muted/40 p-3">
                        <p className="text-xs font-semibold text-foreground mb-2">
                          {pendingCount - 1} autre{pendingCount - 1 > 1 ? "s" : ""} réponse{pendingCount - 1 > 1 ? "s" : ""} en attente
                        </p>
                        <RadioGroup
                          value={acceptMode}
                          onValueChange={(v) => setAcceptMode(v as "keep" | "decline_others")}
                          className="space-y-2"
                        >
                          <div className="flex items-start gap-2">
                            <RadioGroupItem value="decline_others" id={`mode-decline-${r.id}`} className="mt-0.5" />
                            <Label htmlFor={`mode-decline-${r.id}`} className="text-sm font-normal leading-snug cursor-pointer">
                              Prévenir les autres que la place est prise (recommandé)
                            </Label>
                          </div>
                          <div className="flex items-start gap-2">
                            <RadioGroupItem value="keep" id={`mode-keep-${r.id}`} className="mt-0.5" />
                            <Label htmlFor={`mode-keep-${r.id}`} className="text-sm font-normal leading-snug cursor-pointer">
                              Laisser les autres réponses en attente
                            </Label>
                          </div>
                        </RadioGroup>
                      </div>
                    )}
                    <AlertDialogFooter>
                      <AlertDialogCancel>Annuler</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onSelect(acceptMode)}>Choisir {r.responder?.first_name || "cette personne"}</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onDecline}
                  disabled={processing}
                  aria-disabled={processing}
                  aria-label={`Écarter la réponse de ${r.responder?.first_name || "cette personne"}`}
                  className="rounded-full text-muted-foreground min-h-11"
                >
                  Écarter
                </Button>
              </>
            )}
            {!isProjet && isAuthor && r.status === "accepted" && (
              <Button
                size="sm"
                variant="outline"
                onClick={onOpenMessages}
                aria-label={`Ouvrir la messagerie avec ${r.responder?.first_name || "cette personne"}`}
                className="rounded-full gap-2 ml-auto min-h-11"
              >
                <MessageSquare aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Messagerie</span>
              </Button>
            )}
            {!isAuthor && r.status === "declined" && (
              <span className="text-[10px] text-muted-foreground italic ml-auto" role="status">Non retenu(e)</span>
            )}
            {isWithdrawn && (
              <span className="text-[10px] text-muted-foreground italic ml-auto" role="status">Réponse retirée</span>
            )}
          </div>

        </div>
      </div>
    </article>
  );
};

export default MissionResponseCard;
