import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { frenchDate } from "@/config/legalVersions";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { saveQuietly } from "@/lib/checkedWrite";
import { fetchNoticePrefs, forgetNoticePrefs } from "@/lib/noticePrefs";
import { selectLegalPageVersion } from "@/lib/legalPageVersion";
import { useCardTurn } from "./HomeCards";

/**
 * Nouvelle version des CGU publiée et pas encore en vigueur : une carte courte,
 * vue une fois. Elle disparaît au clic, ou à la date d'effet, où la fenêtre
 * d'acceptation (LegalReacceptGate) prend le relais.
 */
export default function LegalUpdateCard() {
  const { user } = useAuth();
  const [version, setVersion] = useState<{ version: string; effectiveOn: string } | null>(null);

  const [read, setRead] = useState(false);

  useEffect(() => {
    setVersion(null);
    setRead(false);
    const upcoming = selectLegalPageVersion("cgu", null).upcoming;
    if (!user?.id) return;
    if (!upcoming) { setRead(true); return; }
    let current = true;
    void (async () => {
      const { data, error } = await fetchNoticePrefs(user.id);
      if (!current) return;
      setRead(true);
      if (error || data?.legal_notice_seen === upcoming.version) return;
      setVersion(upcoming);
    })();
    return () => { current = false; };
  }, [user?.id]);

  const markSeen = async () => {
    if (!user?.id || !version) return;
    setVersion(null);
    await saveQuietly(supabase
      .from("notification_preferences")
      .upsert({ user_id: user.id, legal_notice_seen: version.version, updated_at: new Date().toISOString() }, { onConflict: "user_id" }), "cgu-annonce-vue");
    forgetNoticePrefs();
  };

  const myTurn = useCardTurn("conditions", version ? true : read ? false : null);
  if (!version || !myTurn) return null;
  return (
    <section aria-label="Nos conditions évoluent" className="mx-4 md:mx-auto md:max-w-5xl mt-4 rounded-xl border border-border bg-card p-4 space-y-3">
      <p className="text-sm text-foreground">
        <strong>Nos conditions évoluent le {frenchDate(version.effectiveOn)}.</strong>{" "}
        Nous pourrons montrer un extrait de vos avis et de vos annonces, sauf si vous préférez rester discret. Notre{" "}
        <Link to="/confidentialite?version=10" onClick={() => { void markSeen(); }} className="text-primary underline-offset-2 hover:underline">politique de confidentialité</Link>{" "}
        change aussi.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={markSeen}>C'est noté</Button>
        <Button size="sm" variant="outline" asChild>
          <Link to={`/cgu?version=${version.version}`} onClick={() => { void markSeen(); }}>Lire les conditions</Link>
        </Button>
      </div>
    </section>
  );
}
