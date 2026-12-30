/** Lot ALM7 : « Alma propose ». Une idée, son geste, puis la préparation à relire, sur place. */
import { useEffect, useRef, useState } from "react";
import AlmaAvatar from "@/components/ai/alma/AlmaAvatar";
import OutingPrepare from "@/components/ai/alma/OutingPrepare";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { useNavigate } from "@/lib/router-compat";
import { snoozeIdea, type AlmaIdea } from "@/lib/almaIdeas";

export const almaLinkClass = "inline-flex min-h-[44px] items-center text-left text-[15px] font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const almaFrameClass = (rail?: boolean) => (rail ? "rounded-[20px] border border-border bg-card p-[22px]" : "border-b border-border py-[20px]");

export const AlmaCardHead = ({ children }: { children: string }) => (
  <div className="flex items-center gap-[12px]">
    <span className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-primary/10"><AlmaAvatar size={40} mood="gentle" aria-hidden={true} /></span>
    <p className="text-[12px] font-bold uppercase text-terra [letter-spacing:.12em]">{children}</p>
  </div>
);

export default function AlmaIdeaCard({ userId, ideas, rail, start = "idea" }: { userId: string; ideas: AlmaIdea[]; rail?: boolean; /** Lot ALM14 : l'idée est déjà choisie. */ start?: "idea" | "prepare" }) {
  const [at, setAt] = useState(0);
  const [step, setStep] = useState<"idea" | "prepare" | "later">(start);
  const navigate = useNavigate();
  const seen = useRef(new Set<string>());
  const idea = ideas[at % ideas.length];

  useEffect(() => {
    if (step !== "idea" || seen.current.has(idea.id)) return;
    seen.current.add(idea.id);
    void trackEvent("alma_idea_shown", { source: "alma_accueil", metadata: { idea: idea.id } });
  }, [idea.id, step]);

  if (step === "later") {
    return (
      <section aria-label="Alma propose" className={almaFrameClass(rail)}>
        <p role="status" className="text-[16px] leading-[1.5] text-foreground/85">Entendu. Alma revient avec une autre idée la semaine prochaine.</p>
        <button type="button" onClick={() => setStep("idea")} className={almaLinkClass}>Revoir les idées</button>
      </section>
    );
  }

  const pick = () => {
    void trackEvent("alma_idea_picked", { source: "alma_accueil", metadata: { idea: idea.id } });
    if (idea.id === "coup_de_main" || idea.id === "maison") navigate(idea.path);
    else setStep("prepare");
  };

  return (
    <section aria-label="Alma propose" data-testid="alma-idea" className={almaFrameClass(rail)}>
      <AlmaCardHead>{idea.eyebrow}</AlmaCardHead>
      {step === "prepare" ? (
        <>
          <p className="mt-[14px] text-[16px] leading-[1.55] text-foreground/85">Je m'occupe de l'annonce. Dites-moi juste quand et où.</p>
          <OutingPrepare key={idea.id} path={idea.path} onFollow={(path) => navigate(path)} />
          <button type="button" onClick={() => setStep("idea")} className={almaLinkClass}>Revenir aux idées</button>
        </>
      ) : (
        <>
          <img src={idea.art} alt="" width={210} height={180} loading="lazy" decoding="async" className="mx-auto mt-[14px] h-[180px] w-[210px] object-contain" />
          <h2 className={`mt-[14px] font-heading font-semibold leading-[1.25] text-foreground ${rail ? "text-[22px]" : "text-[24px]"}`}>{idea.title}</h2>
          <p className="mt-[10px] text-[16px] leading-[1.55] text-foreground/85">{idea.text}</p>
          <Button type="button" variant="outline" onClick={pick} className="mt-[16px] h-auto min-h-[48px] whitespace-normal rounded-full border-primary px-[22px] text-[16px] font-semibold text-primary">{idea.cta}</Button>
          <div className="mt-[6px] flex flex-wrap gap-x-[24px]">
            <button type="button" onClick={() => setAt((n) => n + 1)} className={almaLinkClass}>Une autre idée</button>
            <button
              type="button"
              onClick={() => { snoozeIdea(userId); void trackEvent("alma_idea_later", { source: "alma_accueil", metadata: { idea: idea.id } }); setStep("later"); }}
              className={almaLinkClass}
            >
              Plus tard
            </button>
          </div>
        </>
      )}
    </section>
  );
}
