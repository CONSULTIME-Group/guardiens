/**
 * Lot TDB2 : « Publier », cinq façons, les points en toutes lettres.
 * Lot PUBL1 (31/12/2026, prototype validé par Jérémie) : trois grandes portes, deux autres à côté, et une phrase libre
 * pour qui hésite. L'annonce déjà commencée se reprend d'ici.
 */
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import PageMeta from "@/components/PageMeta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PB_LINK } from "@/components/publier/PublishShell";
import { trackEvent } from "@/lib/analytics";
import { PUBLISH_COPY, PUBLISH_EXAMPLES, publishChoicesV2, publishVoice, type PublishChoiceV2 } from "@/lib/publishChoices";
import { readNeed, type PublishHint } from "@/lib/publishIdeas";
import { useKeysActions, useKeysEnabled, useMyGrade } from "@/hooks/useKeysGrades";
import { usePublishStart } from "@/hooks/usePublishStart";
import { keepDates, publishPoints, shortRange } from "@/lib/homeV2";
import { parisToday } from "@/lib/almaPublish";
import garde from "@/assets/aquarelles/univers-gardes-320.webp";
import coup from "@/assets/aquarelles/coup-de-main-448.webp";
import sortie from "@/assets/aquarelles/sortie-marcheurs-480.webp";

const ART = { garde, coup_de_main: coup, sortie, balade: "/cles/cartes/laisse_et_chemin.webp", chantier: "/cles/cartes/boite_a_outils.webp" } as const;
const OTHERS: ReadonlyArray<PublishChoiceV2["kind"]> = ["balade", "chantier"];

export default function PublierV2({ userId, space, outingsOpen, sitterOnly, availability }: { userId?: string; space: "owner" | "sitter"; outingsOpen: boolean; sitterOnly: boolean; availability?: ReactNode }) {
  const { enabled } = useKeysEnabled();
  const actions = useKeysActions(enabled);
  const { grade } = useMyGrade();
  const start = usePublishStart(userId, !sitterOnly);
  const [phrase, setPhrase] = useState("");
  const [answer, setAnswer] = useState<PublishHint | "vague" | null>(null);
  const choices = publishChoicesV2(outingsOpen, sitterOnly);
  const main = choices.filter((c) => !OTHERS.includes(c.kind));
  const others = choices.filter((c) => OTHERS.includes(c.kind));
  useEffect(() => { trackEvent("publish_chooser_viewed", { metadata: { space, version: 3 } }); }, [space]);

  const clicked = (kind: string, rank: number) => trackEvent("publish_chooser_clicked", { metadata: { kind, space, rank, version: 3 } });
  const points = (c: PublishChoiceV2) => {
    const n = grade ? publishPoints(actions, c.kind, !grade.published) : null;
    return n ? <span className="mt-1 block text-[16px] font-medium text-[#7A5A1E] dark:text-pastel-honey-ink">+{n} points</span> : null;
  };
  const find = (text: string) => { setPhrase(text); setAnswer(readNeed(text) ?? "vague"); };
  const submit = (e: FormEvent) => { e.preventDefault(); find(phrase); };
  const range = start?.draft ? shortRange(start.draft.start, start.draft.end, parisToday()) : null;

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pt-10" data-testid="publier-v2">
      <PageMeta title={PUBLISH_COPY.title} description={PUBLISH_COPY.intro} path="/publier" noindex />
      <h1 className="m-0 font-heading text-[29px] font-semibold leading-[1.2] lg:text-[44px]">{PUBLISH_COPY.title}</h1>
      {start?.draft && (
        <p data-testid="publish-draft" className="m-0 mt-4 flex flex-wrap items-center gap-x-6 rounded-2xl bg-pastel-sage px-5 py-2.5 text-[17px] text-pastel-sage-ink">
          <span><b className="font-semibold">Votre annonce vous attend.</b> {range ? keepDates(`${range[0].toUpperCase()}${range.slice(1)}.`) : "Il manque vos dates."}</span>
          <Link to={`/sits/create?resume=${start.draft.id}`} onClick={() => clicked("brouillon", 0)} className={PB_LINK}>Reprendre</Link>
        </p>
      )}
      <ul data-testid="publish-choices" className="pb-doors m-0 mt-4 list-none p-0 lg:mt-8">
        {main.map((c, i) => (
          <li key={c.kind}>
            <Link to={c.to} onClick={() => clicked(c.kind, i + 1)} className="pb-door h-full text-foreground no-underline">
              <img src={ART[c.kind]} alt="" />
              <span className="min-w-0">
                <span className="block font-heading text-[23px] font-semibold leading-tight lg:text-[28px]">{c.title}</span>
                <span className="mt-1 block text-[17px] leading-snug text-foreground/75 lg:text-[18px]">{publishVoice(c.kind, { pets: start?.pets ?? [], sitterOnly })}</span>
                {points(c)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:gap-16">
        <div>
          <h2 className="m-0 font-heading text-[22px] font-semibold lg:text-[24px]">Ou autre chose</h2>
          <ul data-testid="publish-others" className="m-0 mt-2 list-none p-0">
            {others.map((c, i) => (
              <li key={c.kind}>
                <Link to={c.to} onClick={() => clicked(c.kind, main.length + i + 1)} className="flex min-h-[76px] items-center gap-4 py-2 text-foreground no-underline">
                  <img src={ART[c.kind]} alt="" loading="lazy" className="h-[62px] w-[72px] shrink-0 object-contain" />
                  <span className="min-w-0"><span className="block font-heading text-[20px] font-semibold leading-tight">{c.title}</span><span className="mt-0.5 block text-[16px] leading-snug text-foreground/75">{publishVoice(c.kind, { pets: [], sitterOnly })}</span>{points(c)}</span>
                </Link>
              </li>
            ))}
          </ul>
          {availability && <div className="mt-5">{availability}</div>}
        </div>
        <section aria-labelledby="publier-phrase" className="rounded-3xl bg-pastel-honey p-5 lg:p-7">
          <h2 id="publier-phrase" className="m-0 font-heading text-[22px] font-semibold lg:text-[24px]">Vous hésitez ? Dites-le comme ça vient.</h2>
          <form onSubmit={submit} className="mt-4 flex flex-wrap items-center gap-3">
            <Input value={phrase} maxLength={100} aria-label="Votre besoin, en une phrase" placeholder="Je pars à Pâques, qui pour mon chat ?" onChange={(e) => { setPhrase(e.target.value); setAnswer(null); }} className="h-[52px] min-w-[220px] flex-1 bg-card text-[17px] md:text-[17px]" />
            <Button type="submit" size="lg" variant="outline" className="text-[17px]">Trouver</Button>
          </form>
          <div aria-live="polite" className="mt-3">
            {answer === "vague" ? <p className="m-0 text-[17px]">Écrivez un ou deux mots de plus.</p> : answer ? (
              <p className="m-0 flex flex-wrap items-center gap-x-5 text-[17px]" data-testid="publish-answer">
                <span><b className="font-semibold">{answer.title}</b> {answer.text}</span>
                <Link to={answer.to} onClick={() => clicked(`phrase_${answer.kind}`, 0)} className={PB_LINK}>{answer.cta}</Link>
              </p>
            ) : (
              <p className="m-0 flex flex-wrap gap-x-6">{PUBLISH_EXAMPLES.map((x) => <button key={x} type="button" onClick={() => find(x)} className="min-h-11 text-left text-[16px] underline underline-offset-4">{x}</button>)}</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
