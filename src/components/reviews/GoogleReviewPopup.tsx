/**
 * Lot GR1 (29/11/2026) : pop-up « Guardiens est gratuit, laissez-nous un avis
 * Google », affiché une seule fois par compte après la connexion.
 *
 * « Une seule fois » est garanti par la base : la ligne google_review_prompts
 * (clé = membre) est posée AVANT l'affichage ; si l'insertion échoue (ligne
 * déjà là, autre appareil, erreur), le pop-up ne s'ouvre pas.
 * Aucun tri par satisfaction : tous les comptes éligibles reçoivent la même
 * invitation (règle Google).
 */
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { openGoogleReview } from "@/lib/alma/googleReview";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  GOOGLE_REVIEW_POPUP_BODY,
  GOOGLE_REVIEW_POPUP_CTA,
  GOOGLE_REVIEW_POPUP_DELAY_MS,
  GOOGLE_REVIEW_POPUP_LATER,
  GOOGLE_REVIEW_POPUP_TITLE,
  isAccountOldEnough,
  isQuietRouteForGoogleReview,
} from "@/lib/googleReviewPopup";

export function GoogleReviewPopup({ paused }: { paused: boolean }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const userId = user?.id ?? null;
  const [open, setOpen] = useState(false);
  const checkedRef = useRef<string | null>(null);
  const actedRef = useRef(false);

  const eligibleNow = !!userId && !paused && !isQuietRouteForGoogleReview(pathname);

  useEffect(() => {
    if (!eligibleNow || !userId || checkedRef.current === userId) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        if (cancelled || document.visibilityState !== "visible") return;
        const { data: seen, error: seenError } = await supabase
          .from("google_review_prompts")
          .select("user_id")
          .eq("user_id", userId)
          .maybeSingle();
        if (cancelled || seenError) return;
        if (seen) { checkedRef.current = userId; return; }
        const { data: profile } = await supabase.from("profiles").select("created_at").eq("id", userId).maybeSingle();
        if (cancelled) return;
        if (!isAccountOldEnough(profile?.created_at)) { checkedRef.current = userId; return; }
        // Ligne posée avant l'affichage : garantit une seule apparition par compte.
        const { error: insertError } = await supabase.from("google_review_prompts").insert({ user_id: userId });
        if (cancelled || insertError) return;
        checkedRef.current = userId;
        actedRef.current = false;
        setOpen(true);
        void trackEvent("google_review_popup_shown");
      })();
    }, GOOGLE_REVIEW_POPUP_DELAY_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [eligibleNow, userId]);

  const record = (action: "review" | "later") => {
    if (!userId) return;
    void supabase
      .from("google_review_prompts")
      .update({ action, acted_at: new Date().toISOString() })
      .eq("user_id", userId);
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
      void trackEvent("google_review_popup_dismissed");
    }
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onLater(); }}>
      <DialogContent className="max-w-md" data-testid="google-review-popup">
        <DialogHeader>
          <DialogTitle className="font-heading">{GOOGLE_REVIEW_POPUP_TITLE}</DialogTitle>
          <DialogDescription>{GOOGLE_REVIEW_POPUP_BODY}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={onLater}>{GOOGLE_REVIEW_POPUP_LATER}</Button>
          <Button onClick={onReview}>{GOOGLE_REVIEW_POPUP_CTA}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default GoogleReviewPopup;
