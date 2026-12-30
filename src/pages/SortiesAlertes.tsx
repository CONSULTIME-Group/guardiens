import { useState } from "react";
import { Link, useSearchParams } from "@/lib/router-compat";
import PageMeta from "@/components/PageMeta";
import { Button } from "@/components/ui/button";
import { OUTING_ALERT_COPY } from "@/lib/outings";
import { setOutingAlertsByToken } from "@/lib/outingsData";
import { groupNewsByToken } from "@/lib/perronRoomData";
import { trackEvent } from "@/lib/analytics";

/** Lot PER4 : même page, pour les rappels des groupes (?groupes=1). */
const GROUP_COPY = {
  askTitle: "Arrêter les rappels de vos groupes ?", askButton: "Arrêter les rappels", stopTitle: "C'est arrêté", stopBody: "Les rappels et le résumé des messages de vos groupes s'arrêtent.",
  stopKept: "Le rendez-vous, ses changements et ce qui demande un geste de votre part arrivent toujours.", resumedTitle: "C'est reparti", resumedBody: "Les rappels et le résumé des messages reprennent.",
  resume: "Reprendre les rappels", invalid: "Ce lien a expiré. Le réglage se trouve aussi dans chacun de vos groupes.", settingsLink: "Voir les sorties",
};
type State = "ask" | "stopped" | "resumed" | "invalid";

/**
 * Lot SORT4 : arrivée du lien « Arrêter les alertes sorties » d'un email.
 * L'arrêt se fait d'un geste sur cette page, sans connexion, et se défait de même.
 * Ouvrir la page laisse le réglage tel quel : les messageries ouvrent les liens
 * d'un email pour les contrôler.
 * Seules les alertes sorties changent.
 */
const SortiesAlertes = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [state, setState] = useState<State>(token.length < 32 ? "invalid" : "ask");
  const [busy, setBusy] = useState(false);
  const groups = searchParams.get("groupes") === "1";
  const copy = groups ? GROUP_COPY : OUTING_ALERT_COPY;
  const set = groups ? groupNewsByToken : setOutingAlertsByToken;

  const stop = async () => {
    if (busy) return;
    setBusy(true);
    const ok = await set(token, false);
    setBusy(false);
    setState(ok ? "stopped" : "invalid");
    if (ok) trackEvent("outing_alert_stopped", { source: groups ? "email_link_groups" : "email_link", anonymous: true });
  };

  const resume = async () => {
    if (busy) return;
    setBusy(true);
    const ok = await set(token, true);
    setBusy(false);
    if (ok) { setState("resumed"); trackEvent("outing_alert_resumed", { source: groups ? "email_link_groups" : "email_link", anonymous: true }); }
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-5 py-8">
      <PageMeta title="Alertes sorties" description="Réglage des alertes sorties de Guardiens." path="/sorties/alertes" noindex />
      {state === "ask" && (
        <>
          <h1 className="font-heading text-2xl font-bold leading-tight">{copy.askTitle}</h1>
          <p className="text-[15px] leading-relaxed">{copy.stopKept}</p>
          <Button type="button" disabled={busy} onClick={stop} className="h-[52px] rounded-2xl text-base" data-testid="outing-alerts-stop">{copy.askButton}</Button>
        </>
      )}
      {(state === "stopped" || state === "resumed") && (
        <>
          <div role="status" className="flex flex-col gap-2 rounded-2xl bg-primary/10 px-4 py-4">
            <h1 className="font-heading text-2xl font-bold leading-tight">{state === "stopped" ? copy.stopTitle : copy.resumedTitle}</h1>
            <p className="text-base text-primary">{state === "stopped" ? copy.stopBody : copy.resumedBody}</p>
          </div>
          <p className="text-[15px] leading-relaxed">{copy.stopKept}</p>
          {state === "stopped" && (
            <Button type="button" variant="outline" disabled={busy} onClick={resume} className="h-[52px] rounded-2xl text-base">{copy.resume}</Button>
          )}
        </>
      )}
      {state === "invalid" && (
        <div role="alert" className="rounded-2xl border border-border bg-card px-4 py-4">
          <h1 className="font-heading text-xl font-bold">{copy.invalid}</h1>
        </div>
      )}
      {(
        <Link to={groups ? "/sorties" : "/settings?section=alerts"} className="flex min-h-11 items-center justify-center text-[15px] font-semibold">{copy.settingsLink}</Link>
      )}
    </div>
  );
};

export default SortiesAlertes;
