/**
 * Lot INV1 (30/11/2026) : bandeau du gardien invité à candidater, sur la
 * fiche de la garde (SitterSitView), au-dessus de la barre de candidature.
 *
 * Maquette Claude Design « Guardiens, décliner une invitation : avant /
 * après ». Un seul bouton plein sur la page : « Postuler pour cette garde »
 * reste dans la barre juste en dessous ; le bandeau porte le geste
 * « Indisponible à ces dates » en contour, qui ouvre la fenêtre « Répondre à
 * {prénom} » avec un mot proposé. Le mot part dans la conversation de la
 * garde (respond_sit_invitation), le propriétaire le reçoit comme tout
 * message. Une fois la réponse partie, le bandeau le dit et mène à la
 * conversation ; la garde reste ouverte à la candidature.
 */
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { trackEvent } from "@/lib/analytics";
import { avatarImageUrl } from "@/lib/storageImage";
import {
  DECLINE_LABEL,
  type MySitInvitation,
  defaultDeclineMessage,
  invitationErrorMessage,
  invitationFailureReason,
  respondSitInvitation,
  invitationQuote,
  respondedDayLabel,
} from "@/lib/sitInvitation";

interface InvitationBannerProps {
  invitation: MySitInvitation;
  state: "open" | "declined";
  sitId: string;
  sitPeriod?: string | null;
  ownerFirstName?: string | null;
  ownerAvatarUrl?: string | null;
  /** Lien du mail : la fenêtre s'ouvre seule, une fois. */
  autoOpen?: boolean;
  onDeclined: (next: MySitInvitation, conversationId: string) => void;
}

const InvitationBanner = ({
  invitation,
  state,
  sitId,
  sitPeriod,
  ownerFirstName,
  ownerAvatarUrl,
  autoOpen = false,
  onDeclined,
}: InvitationBannerProps) => {
  const navigate = useNavigate();
  const owner = (ownerFirstName ?? "").trim() || "le propriétaire";
  const Owner = owner.charAt(0).toUpperCase() + owner.slice(1);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(() => defaultDeclineMessage(ownerFirstName));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const autoOpened = useRef(false);
  const quote = invitationQuote(invitation.message);

  const openDialog = (source: "banner" | "email") => {
    setError(null);
    setOpen(true);
    trackEvent("sit_invitation_decline_opened", { source, metadata: { sit_id: sitId, invitation_id: invitation.id } });
  };

  useEffect(() => {
    if (!autoOpen || autoOpened.current || state !== "open") return;
    autoOpened.current = true;
    openDialog("email");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpen, state]);

  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await respondSitInvitation(invitation.id, note);
      trackEvent("sit_invitation_declined", {
        metadata: { sit_id: sitId, invitation_id: invitation.id, edited: note.trim() !== defaultDeclineMessage(ownerFirstName) },
      });
      setConversationId(res.conversation_id);
      setOpen(false);
      const now = new Date().toISOString();
      onDeclined({ ...invitation, status: "declined", responded_at: now, viewed_at: invitation.viewed_at ?? now }, res.conversation_id);
    } catch (e) {
      setError(invitationErrorMessage(e));
      // Lot INV2 : un échec laisse une trace, même quand aucune requête n'est partie.
      trackEvent("sit_invitation_decline_failed", {
        metadata: { sit_id: sitId, invitation_id: invitation.id, reason: invitationFailureReason(e) },
      });
    } finally {
      setBusy(false);
    }
  };

  const openConversation = async () => {
    if (conversationId) {
      navigate(`/messages?c=${conversationId}`);
      return;
    }
    const { startConversationAndNavigate } = await import("@/lib/conversation");
    await startConversationAndNavigate(
      { otherUserId: invitation.owner_id, context: "sit_application", sitId },
      navigate,
    );
  };

  if (state === "declined") {
    const day = respondedDayLabel(invitation.responded_at);
    return (
      <section
        role="status"
        aria-label="Réponse envoyée"
        data-testid="invitation-banner-declined"
        className="mt-4 mb-4 rounded-[20px] bg-primary/10 px-4 py-4 md:px-6"
      >
        <h2 className="text-[17px] font-semibold text-foreground">Votre réponse est partie chez {Owner}</h2>
        <p className="mt-1 text-[15px] leading-relaxed text-foreground/80">
          Vous lui avez répondu{day ? ` ${day}` : ""}. Vos dates changent ? La garde reste ouverte, vous pouvez postuler quand vous voulez.
        </p>
        <button
          type="button"
          onClick={() => void openConversation()}
          className="mt-1 inline-flex min-h-11 items-center text-[15px] font-semibold text-primary underline-offset-4 hover:underline"
          data-testid="invitation-open-conversation"
        >
          Voir la conversation avec {Owner}
        </button>
      </section>
    );
  }

  return (
    <>
      <section
        aria-label={`Invitation de ${Owner}`}
        data-testid="invitation-banner"
        className="mt-4 mb-4 flex flex-col gap-3 rounded-[20px] bg-[hsl(var(--hero-paper))] px-4 py-4 md:flex-row md:items-center md:gap-5 md:px-6"
      >
        <div className="flex min-w-0 flex-1 items-start gap-3 md:items-center">
          {ownerAvatarUrl ? (
            <img
              src={avatarImageUrl(ownerAvatarUrl, 96)}
              alt=""
              className="h-11 w-11 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-lg font-semibold text-secondary-foreground"
            >
              {Owner.charAt(0)}
            </span>
          )}
          <div className="min-w-0 space-y-1">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-secondary">Invitation</p>
            <h2 className="text-[17px] font-semibold leading-snug text-foreground">{Owner} vous invite à candidater</h2>
            {quote && (
              <p className="line-clamp-3 text-[15px] italic leading-relaxed text-foreground/80" data-testid="invitation-message">
                « {quote} »
              </p>
            )}
            <p className="text-[14px] leading-relaxed text-foreground/75">
              Ces dates vous vont ? Postulez juste en dessous. Elles tombent mal ? Prévenez {Owner} en un mot.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => openDialog("banner")}
          className="h-11 w-full shrink-0 rounded-full border-secondary bg-card px-6 text-[15px] font-semibold md:w-auto"
          data-testid="invitation-decline-open"
        >
          {DECLINE_LABEL}
        </Button>
      </section>

      <Dialog open={open} onOpenChange={(o) => { if (!busy) setOpen(o); }}>
        <DialogContent
          className="max-w-[520px] gap-3 rounded-3xl p-6 max-sm:bottom-0 max-sm:top-auto max-sm:translate-y-0 max-sm:rounded-b-none max-sm:rounded-t-3xl"
          data-testid="invitation-decline-dialog"
        >
          <DialogTitle className="font-heading text-[22px] font-semibold">Répondre à {Owner}</DialogTitle>
          <DialogDescription className="text-[15px] leading-relaxed text-foreground/80">
            {Owner} reçoit votre mot dans la messagerie{sitPeriod ? `, avec la garde ${sitPeriod.charAt(0).toLowerCase()}${sitPeriod.slice(1)}` : ""}. Vous gardez le contact pour une prochaine fois.
          </DialogDescription>
          <label htmlFor="invitation-decline-note" className="text-[14px] font-semibold text-foreground">
            Votre mot pour {Owner}
          </label>
          <Textarea
            id="invitation-decline-note"
            rows={5}
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 1000))}
            className="text-[16px]"
          />
          <p className="text-[13px] text-muted-foreground">Texte proposé, à modifier librement.</p>
          {error && (
            <p role="alert" className="text-[14px] font-medium text-destructive">
              {error}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" className="h-11" disabled={busy} onClick={() => setOpen(false)}>
              Retour
            </Button>
            <Button
              type="button"
              className="h-12 rounded-full px-7 text-base font-semibold"
              disabled={busy}
              onClick={() => void send()}
              data-testid="invitation-decline-send"
            >
              {busy ? "Envoi…" : "Envoyer ma réponse"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default InvitationBanner;
