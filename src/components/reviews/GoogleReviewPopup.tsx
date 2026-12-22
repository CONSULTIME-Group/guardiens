/**
 * Lots GR1, GR1b et GR1c (29/11/2026) : pop-up « Guardiens est gratuit », invitation
 * à laisser un avis Google, affiché une seule fois par compte, à partir de la
 * première reconnexion. Après « Plus tard », il revient une seule fois,
 * 15 jours plus tard (lot GR1c).
 *
 * « Une seule fois » est garanti par la base : la ligne google_review_prompts
 * (clé = membre) est posée AVANT l'affichage ; si l'insertion échoue (ligne
 * déjà là, autre appareil, erreur), le pop-up ne s'ouvre pas.
 * Aucun tri par satisfaction : tous les comptes éligibles reçoivent la même
 * invitation (règle Google).
 */
import { useEffect, useRef, useState } from "react";
import { useLocation } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { openGoogleReview } from "@/lib/alma/googleReview";
import { surveyHoldsGoogle } from "@/lib/surveyRules";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  GOOGLE_REVIEW_POPUP_BODY,
  GOOGLE_REVIEW_POPUP_CTA,
  GOOGLE_REVIEW_POPUP_DELAY_MS,
  GOOGLE_REVIEW_POPUP_LATER,
  GOOGLE_REVIEW_POPUP_SIGNATURE,
  GOOGLE_REVIEW_POPUP_THANKS,
  GOOGLE_REVIEW_POPUP_TITLE,
  isLaterReminderDue,
  isQuietRouteForGoogleReview,
  isReturningMember,
} from "@/lib/googleReviewPopup";

const illustration = new URL("../../assets/aquarelles/merci-bouquet-260.webp", import.meta.url).href;

function Star() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="#C99A4B">
      <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />
    </svg>
  );
}

export function GoogleReviewPopup({ paused }: { paused: boolean }) {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  const userId = user?.id ?? null;
  const [open, setOpen] = useState(false);
  const checkedRef = useRef<string | null>(null);
  const actedRef = useRef(false);
  const reminderRef = useRef(false);

  const eligibleNow = !!userId && !paused && !isQuietRouteForGoogleReview(pathname) && !surveyHoldsGoogle(pathname, search);

  useEffect(() => {
    if (!eligibleNow || !userId || checkedRef.current === userId) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        if (cancelled || document.visibilityState !== "visible") return;
        // Visite de l'inscription : jamais. Le contrôle vaut pour tout l'onglet.
        const { data: sessionData } = await supabase.auth.getSession();
        const authUser = sessionData?.session?.user;
        if (cancelled) return;
        if (!authUser || authUser.id !== userId
          || !isReturningMember({ createdAt: authUser.created_at, lastSignInAt: authUser.last_sign_in_at })) {
          checkedRef.current = userId;
          return;
        }
        const { data: seen, error: seenError } = await supabase
          .from("google_review_prompts")
          .select("user_id, action, shown_at, acted_at")
          .eq("user_id", userId)
          .maybeSingle();
        if (cancelled || seenError) return;
        let reminder = false;
        if (seen) {
          if (!isLaterReminderDue(seen)) { checkedRef.current = userId; return; }
          // Rappel à 15 jours : n'avance shown_at que si la ligne n'a pas bougé
          // (un autre appareil ne peut donc pas l'afficher aussi).
          const { data: claimed, error: claimError } = await supabase
            .from("google_review_prompts")
            .update({ shown_at: new Date().toISOString() })
            .eq("user_id", userId)
            .eq("action", "later")
            .eq("shown_at", seen.shown_at)
            .select("user_id");
          if (cancelled || claimError || !claimed || claimed.length !== 1) { checkedRef.current = userId; return; }
          reminder = true;
        } else {
          // Ligne posée avant l'affichage : garantit une seule apparition par compte.
          const { error: insertError } = await supabase.from("google_review_prompts").insert({ user_id: userId });
          if (cancelled || insertError) return;
        }
        reminderRef.current = reminder;
        checkedRef.current = userId;
        actedRef.current = false;
        setOpen(true);
        void trackEvent("google_review_popup_shown", { metadata: { reminder } });
      })();
    }, GOOGLE_REVIEW_POPUP_DELAY_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [eligibleNow, userId]);

  const record = (action: "review" | "later") => {
    if (!userId) return;
    // Second « Plus tard » (rappel) : acted_at reste celui du premier, ce qui
    // clôt les rappels. Une requête Supabase ne part qu'une fois attendue.
    const patch = action === "later" && reminderRef.current
      ? { action }
      : { action, acted_at: new Date().toISOString() };
    void supabase
      .from("google_review_prompts")
      .update(patch)
      .eq("user_id", userId)
      .then(() => undefined, () => undefined);
  };

  const onReview = () => {
    actedRef.current = true;
    record("review");
    openGoogleReview("popup");
    setOpen(false);
  };

  const onLater = () => {
    if (!actedRef.current) {
      actedRef.current = true;
      record("later");
      void trackEvent("google_review_popup_dismissed", { metadata: { reminder: reminderRef.current } });
    }
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onLater(); }}>
      <DialogContent
        data-testid="google-review-popup"
        className="max-w-[440px] gap-4 border-0 px-6 pb-7 pt-7 shadow-2xl sm:rounded-3xl sm:px-8 sm:pb-6 sm:pt-8 max-sm:bottom-0 max-sm:top-auto max-sm:translate-y-0 max-sm:rounded-t-3xl"
      >
        <img src={illustration} alt="" width={120} height={184} className="mx-auto h-[160px] w-auto sm:h-[184px]" />
        <div className="space-y-2.5 text-center">
          <DialogTitle className="font-heading text-[26px] leading-tight sm:text-[28px]">{GOOGLE_REVIEW_POPUP_TITLE}</DialogTitle>
          <DialogDescription className="text-base leading-relaxed text-foreground/80">{GOOGLE_REVIEW_POPUP_BODY}</DialogDescription>
        </div>
        <div className="flex justify-center gap-1.5" aria-hidden="true">
          <Star /><Star /><Star /><Star /><Star />
        </div>
        <div className="flex flex-col gap-1.5">
          <Button onClick={onReview} className="h-12 text-base shadow-lg shadow-primary/25">{GOOGLE_REVIEW_POPUP_CTA}</Button>
          <Button variant="ghost" onClick={onLater} className="h-11 text-muted-foreground">{GOOGLE_REVIEW_POPUP_LATER}</Button>
        </div>
        <div className="border-t border-border pt-3.5 text-center">
          <p className="font-heading text-[17px] italic">{GOOGLE_REVIEW_POPUP_THANKS}</p>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{GOOGLE_REVIEW_POPUP_SIGNATURE}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default GoogleReviewPopup;
