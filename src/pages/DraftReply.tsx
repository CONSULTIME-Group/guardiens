/**
 * /brouillon/reponse?t=…&r=dates|solution (lot BRO1, 24/12/2026)
 * Réponse au second rappel de brouillon, sans connexion. Rien n'est enregistré
 * à l'ouverture (les antivirus ouvrent les liens) : la personne confirme.
 */
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import PageMeta from "@/components/PageMeta";
import { supabase } from "@/integrations/supabase/client";

export type DraftAnswer = "dates" | "solution";
interface ReplyResult { state: "open" | "saved" | "moved" | "invalid" | "error"; sit_id?: string; title?: string | null; first_name?: string | null }

export const ANSWERS: Record<DraftAnswer, { ask: string; effect: string; confirm: string; done: string; doneText: string }> = {
  dates: {
    ask: "Vos dates bougent encore ?",
    effect: "Nous vous écrirons dans un mois. D'ici là, votre annonce vous attend, comme vous l'avez laissée.",
    confirm: "Oui, écrivez-moi dans un mois",
    done: "C'est noté, à dans un mois",
    doneText: "Votre annonce vous attend. Vous pouvez la reprendre dès que vos dates sont fixées.",
  },
  solution: {
    ask: "Vous avez trouvé une solution ?",
    effect: "Tant mieux. Nos rappels s'arrêtent, et votre annonce reste à vous pour une prochaine fois.",
    confirm: "Oui, arrêtez les rappels",
    done: "C'est noté, bon départ",
    doneText: "Nos rappels sur cette annonce s'arrêtent. Vous la retrouvez dans vos annonces.",
  },
};

const isAnswer = (v: string | null): v is DraftAnswer => v === "dates" || v === "solution";

export default function DraftReply() {
  const [params] = useSearchParams();
  const token = params.get("t") ?? "";
  const [answer, setAnswer] = useState<DraftAnswer | null>(() => { const r = params.get("r"); return isAnswer(r) ? r : null; });
  const [result, setResult] = useState<ReplyResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const call = async (p_answer?: DraftAnswer): Promise<ReplyResult> => {
    const { data, error } = await supabase.rpc("draft_reminder_reply", p_answer ? { p_token: token, p_answer } : { p_token: token });
    return error ? { state: "error" } : (data as unknown as ReplyResult);
  };

  useEffect(() => {
    let live = true;
    void call().then((r) => { if (live) setResult(r); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const confirm = async (a: DraftAnswer) => {
    setBusy(true);
    setFailed(false);
    const r = await call(a);
    setBusy(false);
    if (r.state === "error") setFailed(true);
    else { setAnswer(a); setResult(r); }
  };

  const resume = result?.sit_id ? `/sits/create?resume=${result.sit_id}` : "/dashboard";
  const h1 = "font-heading text-[28px] leading-tight text-foreground";
  const p = "mt-3 text-[17px] leading-relaxed text-foreground";
  const wide = "h-auto min-h-[50px] w-full whitespace-normal rounded-full px-6 py-3 text-[16px]";

  return (
    <main className="min-h-screen min-w-0 bg-background px-5 py-10">
      <PageMeta title="Votre annonce en préparation | Guardiens" description="Dites-nous où vous en êtes, en un geste." noindex />
      <div className="mx-auto w-full max-w-[480px]" aria-live="polite">
        {!result && <p className="text-[17px] text-muted-foreground">Un instant…</p>}

        {result?.state === "open" && answer && (
          <section>
            <h1 className={h1}>{ANSWERS[answer].ask}</h1>
            {result.title ? <p className="mt-2 text-[16px] text-muted-foreground">{result.title}</p> : null}
            <p className={p}>{ANSWERS[answer].effect}</p>
            {failed && <p role="alert" className="mt-4 text-[16px] text-destructive">Votre réponse est restée en chemin. Réessayez dans un instant.</p>}
            <div className="mt-6 flex flex-col gap-3">
              <Button className={wide} disabled={busy} onClick={() => confirm(answer)}>{busy ? "Un instant…" : ANSWERS[answer].confirm}</Button>
              <Button asChild variant="outline" className={wide}><Link to={resume}>Je reprends mon annonce</Link></Button>
            </div>
          </section>
        )}

        {result?.state === "open" && !answer && (
          <section>
            <h1 className={h1}>Où en êtes-vous ?</h1>
            <div className="mt-6 flex flex-col gap-3">
              <Button asChild className={wide}><Link to={resume}>Je reprends mon annonce</Link></Button>
              <Button variant="outline" className={wide} onClick={() => setAnswer("dates")}>Mes dates bougent encore</Button>
              <Button variant="outline" className={wide} onClick={() => setAnswer("solution")}>J'ai trouvé une solution</Button>
            </div>
          </section>
        )}

        {result?.state === "saved" && answer && (
          <section>
            <h1 className={h1}>{ANSWERS[answer].done}</h1>
            <p className={p}>{ANSWERS[answer].doneText}</p>
            <Button asChild variant="outline" className={`mt-6 ${wide}`}>
              {answer === "dates" ? <Link to={resume}>Reprendre mon annonce</Link> : <Link to="/dashboard">Aller à mon tableau de bord</Link>}
            </Button>
          </section>
        )}

        {(result?.state === "moved" || result?.state === "invalid" || result?.state === "error") && (
          <section>
            <h1 className={h1}>{result.state === "moved" ? "Votre annonce a avancé depuis cet email" : result.state === "error" ? "La page se repose un instant" : "Ce lien a expiré"}</h1>
            <p className={p}>{result.state === "error" ? "Rechargez-la dans quelques secondes." : "Vous la retrouvez dans votre tableau de bord."}</p>
            <Button asChild className={`mt-6 ${wide}`}><Link to="/dashboard">Aller à mon tableau de bord</Link></Button>
          </section>
        )}
      </div>
    </main>
  );
}
