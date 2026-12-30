/**
 * Lot PRF3 (30/12/2026) : après « partout en France », un seul geste pour recevoir aussi ces annonces.
 * Rien ne se crée sans ce geste. Il ne s'offre que si l'email part vraiment à la publication ; sinon, et
 * pour une région ou un pays précis, la ligne mène au réglage. Même alerte et même « Annuler » qu'Alma.
 */
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { ALERT_SETTINGS_PATH } from "@/components/entraide/MutualAidRadiusLine";
import { LINK } from "@/components/ma-page/Phrase";
import { alertZonesFull, buildAlertZoneChoices } from "@/lib/alertZoneOptions";
import { loadAlertZones, saveAlertZone, undoAlertZone } from "@/lib/almaGestures";

async function load() {
  const [zones, state] = await Promise.all([loadAlertZones(), supabase.rpc("my_alert_email_state")]);
  if (!zones || state.error) return null;
  return { zones, immediate: state.data === "immediate" };
}

export default function AlerteFrance({ offer }: { offer: boolean }) {
  const { user } = useAuth();
  const userId = user?.id ?? "";
  const client = useQueryClient();
  const key = ["alerte-france", userId];
  const { data, isPending } = useQuery({ queryKey: key, queryFn: load, enabled: offer && !!userId, staleTime: 60_000 });
  const [created, setCreated] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const settings = (text: string) => <Link to={ALERT_SETTINGS_PATH} className={LINK}>{text}</Link>;

  if (offer && isPending) return null;
  const choice = data ? buildAlertZoneChoices(data.zones).find((c) => c.kind === "france") : undefined;
  const run = async (act: () => Promise<boolean>) => {
    setBusy(true); setFailed(false);
    setFailed(!(await act()));
    setBusy(false);
  };

  if (created) return (
    <p className="mt-2" role="status">
      C'est noté : un email à chaque nouvelle garde, partout en France.{" "}
      <button type="button" disabled={busy} className={LINK} onClick={() => void run(async () => {
        const ok = await undoAlertZone(userId, created);
        if (ok) { setCreated(null); void client.invalidateQueries({ queryKey: key }); }
        return ok;
      })}>Annuler</button>
      {failed && <span className="block text-destructive">L'alerte est toujours là. Réessayez dans un instant.</span>}
    </p>
  );
  if (offer && data?.immediate && !choice && data.zones.open_sits?.france != null) return <p className="mt-2">Vous recevez les nouvelles gardes de toute la France. {settings("Changer")}</p>;
  if (!offer || !data?.immediate || !choice || alertZonesFull(data.zones)) return <p className="mt-2">Pour recevoir aussi les annonces lointaines : {settings("choisir mes alertes")}</p>;
  return (
    <div className="mt-3">
      <Button type="button" variant="outline" disabled={busy} size="lg" onClick={() => void run(async () => {
        const out = await saveAlertZone(userId, choice, data.zones, "ma_page");
        if (out.ok) setCreated(out.id);
        return out.ok;
      })}>Recevoir aussi ces annonces</Button>
      <p className="mt-2 text-muted-foreground">Un email à chaque nouvelle garde, où qu'elle soit en France.{choice.countLine && ` ${choice.countLine}.`}</p>
      {failed && <p role="alert" className="text-destructive">L'alerte n'a pas pu être créée. Réessayez dans un instant.</p>}
    </div>
  );
}
