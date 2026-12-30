import { saveQuietly } from "@/lib/checkedWrite";
import { fetchNoticePrefs, forgetNoticePrefs } from "@/lib/noticePrefs";
import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useCardTurn } from "./HomeCards";

/**
 * Lot RGPD1 (08/12/2026) : le membre voit une fois le choix de visibilité de
 * son profil (RGPD art. 25.2 : pas de publication à tous sans intervention de
 * la personne). La carte disparaît dès que le choix est vu ou modifié ;
 * notification_preferences.profile_visibility_seen_at en garde la trace.
 */
export default function VisibilityNoticeCard() {
  const { user } = useAuth();
  const [visibility, setVisibility] = useState<string | null>(null);
  const [show, setShow] = useState<boolean | null>(null);

  useEffect(() => {
    setShow(null);
    if (!user?.id) return;
    let current = true;
    (async () => {
      const { data, error } = await fetchNoticePrefs(user.id);
      if (!current) return;
      if (error) { setShow(false); return; }
      const row = data;
      if (row?.profile_visibility_seen_at) { setShow(false); return; }
      setVisibility(row?.profile_visibility ?? "all");
      setShow(true);
    })();
    return () => { current = false; };
  }, [user?.id]);

  const markSeen = async () => {
    if (!user?.id) return;
    setShow(false);
    await saveQuietly(supabase
      .from("notification_preferences")
      .upsert({ user_id: user.id, profile_visibility_seen_at: new Date().toISOString(), updated_at: new Date().toISOString() }, { onConflict: "user_id" }), "visibilite-vue");
    forgetNoticePrefs();
  };

  const myTurn = useCardTurn("visibilite", show);
  if (!myTurn) return null;
  const isPublic = (visibility ?? "all") === "all";
  return (
    <section aria-label="Visibilité de votre profil" className="mx-4 md:mx-auto md:max-w-5xl mt-4 rounded-xl border border-border bg-card p-4 space-y-3">
      <p className="text-sm text-foreground">
        {isPublic
          ? "Votre profil est visible par tous, y compris Google : votre prénom, votre photo, votre ville et votre présentation. Votre nom, votre email et votre adresse ne sont jamais publics."
          : "Votre profil est réservé aux membres connectés : il n'apparaît ni aux visiteurs ni dans les moteurs de recherche."}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="default" onClick={markSeen}>C'est noté</Button>
        <Button size="sm" variant="outline" asChild>
          <Link to="/settings?section=privacy" onClick={() => { void markSeen(); }}>Changer ce réglage</Link>
        </Button>
      </div>
    </section>
  );
}
