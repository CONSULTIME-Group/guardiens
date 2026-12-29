/**
 * /envies?t=…&e=coup|sortie|projet|garde (lot ENV1, 29/12/2026, maquette
 * https://claude.ai/artifact/RTWq8PfcRAumzvxupD4jHp)
 * Réponse à la lettre du troisième jour, sans connexion. Rien n'est enregistré
 * à l'ouverture (les antivirus ouvrent les liens) : la personne envoie.
 */
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Link, useSearchParams } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import PageMeta from "@/components/PageMeta";
import { supabase } from "@/integrations/supabase/client";
import { formatFirstName } from "@/lib/formatFirstName";
import {
  cleanEnvies, ENVIE_LINE, ENVIE_TITLE, ENVIES, ENVIES_WORD_MAX, isEnvie, leadEnvie, nextStepFor,
  type Envie, type EnviesResult,
} from "@/lib/envies";
import imgCoup from "@/assets/aquarelles/univers-entraide-320.webp";
import imgSortie from "@/assets/missions/spot-jeux-480.webp";
import imgProjet from "@/assets/aquarelles/univers-ensemble-320.webp";
import imgGarde from "@/assets/aquarelles/univers-gardes-320.webp";

const ART: Record<Envie, string> = { coup: imgCoup, sortie: imgSortie, projet: imgProjet, garde: imgGarde };
const LINK = "inline-flex min-h-11 items-center text-[17px] text-primary underline underline-offset-4";
const H1 = "font-heading text-[28px] font-semibold leading-tight text-foreground md:text-[40px]";
const WIDE = "h-auto min-h-[56px] w-full whitespace-normal px-6 py-3 text-[18px] md:w-auto md:min-w-[320px]";

export default function MesEnvies() {
  const [params] = useSearchParams();
  const token = params.get("t") ?? "";
  const e = params.get("e");
  const clicked = isEnvie(e) ? e : null;
  const [chosen, setChosen] = useState<Envie[]>(clicked ? [clicked] : []);
  const [word, setWord] = useState("");
  const [result, setResult] = useState<EnviesResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    void supabase.rpc("mes_envies", { p_token: token }).then(({ data, error }) => {
      if (!live) return;
      const r = error ? ({ state: "error" } as EnviesResult) : (data as unknown as EnviesResult);
      setResult(r);
      // Une réponse déjà donnée revient cochée, avec l'envie cliquée en plus.
      const saved = cleanEnvies(r.envies);
      if (saved.length > 0) setChosen((now) => ENVIES.filter((x) => now.includes(x) || saved.includes(x)));
      if (r.word) setWord(r.word);
    });
    return () => { live = false; };
  }, [token]);

  const toggle = (x: Envie) => {
    setProblem(null);
    setChosen((now) => (now.includes(x) ? now.filter((y) => y !== x) : ENVIES.filter((y) => y === x || now.includes(y))));
  };

  const send = async () => {
    if (chosen.length === 0) { setProblem("Choisissez au moins une envie."); return; }
    setBusy(true);
    setProblem(null);
    const { data, error } = await supabase.rpc("mes_envies", { p_token: token, p_envies: chosen, p_word: word.trim() });
    setBusy(false);
    const r = data as unknown as EnviesResult | null;
    if (error || !r || r.state === "empty") { setProblem("Votre réponse est restée en chemin. Réessayez dans un instant."); return; }
    setResult(r);
    window.scrollTo?.(0, 0);
  };

  const name = formatFirstName(result?.first_name ?? "");
  const saved = result?.state === "saved" ? cleanEnvies(result.envies) : [];
  const lead = leadEnvie(saved, clicked);
  const next = result?.state === "saved" ? nextStepFor(lead, result) : null;

  return (
    <main className="min-h-screen min-w-0 bg-background px-5 py-8 md:py-12">
      <PageMeta title="Vos envies | Guardiens" description="Dites-nous ce que vous aimeriez faire avec Guardiens." noindex />
      <div className="mx-auto w-full max-w-[1080px]" aria-live="polite">
        <Link to="/" className="font-heading text-2xl font-bold text-foreground"><span className="text-primary">g</span>uardiens</Link>

        {!result && <p className="mt-10 text-[17px] text-muted-foreground">Un instant…</p>}

        {result?.state === "open" && (
          <section className="mt-7 md:mt-9" data-testid="envies-form">
            <h1 className={H1}>{name ? `Vos envies, ${name}` : "Vos envies"}</h1>
            <p className="mt-3 text-[17px] leading-relaxed text-foreground md:text-[18px]">
              {clicked ? "Votre choix est coché. Ajoutez-en d'autres si le cœur vous en dit." : "Choisissez ce qui vous plaît, une ou plusieurs réponses."}
            </p>
            <div role="group" aria-label="Vos envies" className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
              {ENVIES.map((x) => {
                const on = chosen.includes(x);
                return (
                  <button
                    key={x}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(x)}
                    data-testid={`envie-${x}`}
                    className={`relative flex min-h-[88px] w-full items-center gap-3 rounded-[18px] border-2 p-2 pr-14 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:flex-col lg:items-stretch lg:gap-3.5 lg:p-5 ${on ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40"}`}
                  >
                    <img src={ART[x]} alt="" width={82} height={70} className="h-[70px] w-[82px] shrink-0 object-contain lg:h-[150px] lg:w-full" />
                    <span className="min-w-0">
                      <span className="block text-[18px] font-semibold text-foreground lg:text-[20px]">{ENVIE_TITLE[x]}</span>
                      <span className="mt-0.5 block text-[15px] leading-snug text-muted-foreground lg:text-base">{ENVIE_LINE[x]}</span>
                    </span>
                    <span aria-hidden="true" className={`absolute right-3.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border-2 lg:right-4 lg:top-4 lg:translate-y-0 ${on ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/60 bg-card"}`}>
                      {on ? <Check className="h-4 w-4" strokeWidth={3} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:gap-7">
              <div className="flex flex-1 flex-col gap-2">
                <label htmlFor="envies-mot" className="text-[17px] font-semibold text-foreground">Une idée précise ? <span className="font-normal text-muted-foreground">(facultatif)</span></label>
                <textarea
                  id="envies-mot"
                  rows={3}
                  maxLength={ENVIES_WORD_MAX}
                  value={word}
                  onChange={(ev) => setWord(ev.target.value)}
                  placeholder="Par exemple : une belote le jeudi, de l'aide au potager en avril"
                  className="w-full resize-none rounded-[14px] border border-input bg-card px-4 py-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <Button size="xl" className={WIDE} disabled={busy} onClick={() => void send()}>{busy ? "Un instant…" : "Envoyer ma réponse"}</Button>
            </div>
            {problem && <p role="alert" className="mt-4 text-[16px] text-destructive">{problem}</p>}
            <p className="mt-5 max-w-[680px] text-[15px] leading-relaxed text-muted-foreground md:text-base">
              Votre réponse est lue par Elisa et Jérémie et sert à choisir ce que Guardiens vous envoie. Pour la changer, rouvrez simplement ce lien.
            </p>
          </section>
        )}

        {next && (
          <section className="mt-6 flex flex-col gap-5 md:mt-10 md:flex-row md:items-center md:gap-14" data-testid="envies-merci">
            <img src={ART[lead]} alt="" width={480} height={420} className="mx-auto h-[200px] w-[250px] shrink-0 object-contain md:h-[400px] md:w-[440px]" />
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <h1 className={`${H1} text-center md:text-left`}>{name ? `C'est noté, merci ${name}` : "C'est noté, merci"}</h1>
              <p className="text-center text-[17px] leading-relaxed text-foreground md:text-left md:text-[18px]">{next.text}</p>
              <Button asChild size="xl" className={`${WIDE} md:self-start`}><Link to={next.main.to}>{next.main.label}</Link></Button>
              {next.alert && (
                <p className="border-y border-border py-4 text-[17px] leading-relaxed text-foreground" data-testid="envies-alerte">
                  {next.alert.text}
                  {next.alert.link ? <> <Link to={next.alert.link.to} className="text-primary underline underline-offset-4">{next.alert.link.label}</Link></> : null}
                </p>
              )}
              <div className="flex flex-col md:flex-row md:flex-wrap md:gap-x-7">
                {next.other && <Link to={next.other.to} className={LINK}>{next.other.label}</Link>}
                {saved.filter((x) => x !== lead).map((x) => {
                  const s = nextStepFor(x, result!);
                  return <Link key={x} to={s.main.to} className={LINK}>{s.main.label}</Link>;
                })}
                <Link to="/dashboard" className={LINK}>Aller à mon espace</Link>
              </div>
            </div>
          </section>
        )}

        {(result?.state === "invalid" || result?.state === "error") && (
          <section className="mt-9 max-w-[560px]" data-testid="envies-lien">
            <h1 className={H1}>{result.state === "error" ? "La page se repose un instant" : "Ce lien a expiré"}</h1>
            <p className="mt-3 text-[17px] leading-relaxed text-foreground">
              {result.state === "error" ? "Rechargez-la dans quelques secondes." : "Vous pouvez nous répondre par email, ou retrouver votre espace."}
            </p>
            <Button asChild size="xl" className={`mt-6 ${WIDE}`}><Link to="/dashboard">Aller à mon espace</Link></Button>
          </section>
        )}
      </div>
    </main>
  );
}
