import { useState } from "react";
import { Link, useSearchParams } from "@/lib/router-compat";
import PageMeta from "@/components/PageMeta";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

type State = "ask" | "stopped" | "invalid" | "failed";

/**
 * Lot ASSO-5c : arrivée du lien « Arrêter ces messages » d'un appel d'association.
 * L'arrêt se fait d'un geste, sans connexion. Ouvrir la page laisse le réglage tel quel :
 * les messageries ouvrent les liens d'un email pour les contrôler.
 */
const AssociationsAlertes = () => {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [state, setState] = useState<State>(token.length < 32 ? "invalid" : "ask");
  const [busy, setBusy] = useState(false);

  const stop = async () => {
    setBusy(true);
    const { data, error } = await supabase.rpc("association_calls_stop_by_token" as never, { p_token: token } as never);
    setBusy(false);
    if (error) setState("failed");
    else setState((data as { ok?: boolean } | null)?.ok ? "stopped" : "invalid");
  };

  const title = { ask: "Arrêter les messages des associations ?", stopped: "C'est arrêté", invalid: "Ce lien a expiré", failed: "L'arrêt n'a pas pu se faire" }[state];
  const text = {
    ask: "Vos réponses restent dans votre profil, et vos autres emails continuent.",
    stopped: "Vous ne recevrez plus d'email quand une association cherche de l'aide. Vos réponses restent dans votre profil.",
    invalid: "Vous pouvez arrêter ces messages depuis votre profil, dans « Donner de mon temps à une association ».",
    failed: "Réessayez dans un instant.",
  }[state];

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-5 py-10">
      <PageMeta title="Messages des associations" description="Réglage des messages des associations sur Guardiens." path="/associations/alertes" noindex />
      <div role={state === "ask" ? undefined : "status"} className="flex flex-col gap-3">
        <h1 className="font-heading text-[28px] font-bold leading-tight">{title}</h1>
        <p className="text-[17px] leading-relaxed">{text}</p>
      </div>
      {(state === "ask" || state === "failed") && (
        <Button type="button" disabled={busy} onClick={stop} className="h-[52px] rounded-full text-[17px]">Arrêter ces messages</Button>
      )}
      <Link to="/associations" className="flex min-h-11 items-center text-[17px] font-semibold text-primary underline underline-offset-4">Voir les associations</Link>
    </div>
  );
};

export default AssociationsAlertes;
