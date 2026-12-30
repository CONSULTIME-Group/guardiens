import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useCardTurn } from "./HomeCards";

export const READ_DELAY = 2500;
interface EmailStatus { email: string; full: boolean; can_retry: boolean }

/**
 * Lot OUT3 (23/12/2026) : nos emails reviennent et l'adresse est coupée. Le
 * membre l'apprend ici et décide : l'adresse est bonne, ou il en change.
 * Une plainte ou un désabonnement n'affiche rien (my_email_status).
 */
export default function EmailAddressCard() {
  const { user } = useAuth();
  const [status, setStatus] = useState<EmailStatus | null>(null);
  const [state, setState] = useState<"ask" | "sending" | "done" | "failed">("ask");

  useEffect(() => {
    setStatus(null);
    setState("ask");
    if (!user?.id) return undefined;
    let current = true;
    // Hors du premier chargement (budget de lectures P3) : presque personne n'est concerné.
    const timer = setTimeout(async () => {
      const { data, error } = await supabase.rpc("my_email_status" as never);
      if (current && !error && data) setStatus(data as unknown as EmailStatus);
    }, READ_DELAY);
    return () => { current = false; clearTimeout(timer); };
  }, [user?.id]);

  const retry = async () => {
    setState("sending");
    const { data, error } = await supabase.rpc("retry_my_email" as never);
    setState(!error && (data as unknown) === true ? "done" : "failed");
  };

  const myTurn = useCardTurn("email", !!status);
  if (!status || !myTurn) return null;
  const frame = "mx-4 mt-4 rounded-2xl border border-border bg-card p-5 md:mx-auto md:max-w-5xl";
  if (state === "done") {
    return <section aria-label="Votre adresse email" className={frame}><p role="status" className="text-base text-foreground">Merci. Nos emails repartent vers {status.email}.</p></section>;
  }
  return (
    <section aria-labelledby="email-address-title" className={`${frame} space-y-3`} data-testid="email-address-card">
      <h2 id="email-address-title" className="font-heading text-xl font-semibold text-foreground sm:text-2xl">Vérifions votre adresse email</h2>
      <p className="text-base text-foreground">
        {!status.can_retry ? "Nos emails reviennent encore."
          : status.full ? "Nos derniers emails sont revenus : votre boîte était pleine."
          : "Nos derniers emails sont revenus sans vous parvenir."}
        {" "}Vos messages vous attendent ici, sur Guardiens.
      </p>
      <p className="text-base text-foreground"><span className="block text-sm text-muted-foreground">Votre adresse</span><strong className="break-all">{status.email}</strong></p>
      {state === "failed" && <p role="alert" className="text-base text-destructive">Le nouvel essai n'est pas passé. Réessayez dans un instant.</p>}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        {status.can_retry && <Button size="sm" className="min-h-12 rounded-full px-6 text-base" disabled={state === "sending"} onClick={() => void retry()}>Elle est bonne, réessayer</Button>}
        <Button size="sm" variant="outline" className="min-h-12 rounded-full px-6 text-base" asChild><Link to="/settings?section=account">Changer d'adresse</Link></Button>
      </div>
    </section>
  );
}
