/**
 * Lot HOME11 (13/12/2026, retour de Jérémie : « trop de texte, imbuvable, et
 * pas juste sous le hero ») : « Comment ça marche ? » en trois lignes, après
 * les usages et la vitrine. La définition longue vit dans « Guardiens en bref ».
 */
import { Link } from "@/lib/router-compat";

export const HOW_IT_WORKS_STEPS = [
  { title: "Vous publiez", text: "Une garde, un coup de main ou une sortie." },
  { title: "Les membres proches répondent", text: "Vous lisez leur profil et leurs avis." },
  { title: "Vous choisissez", text: "La rencontre se décide entre vous." },
] as const;

export function HomeHowItWorks() {
  return (
    <section id="comment-ca-marche" className="scroll-mt-24 border-b border-border bg-background py-12 md:py-[52px]" aria-labelledby="how-it-works-title">
      <div className="lp-wide grid items-start gap-5 md:grid-cols-[minmax(0,1.15fr)_repeat(3,minmax(0,1fr))] md:gap-8">
        <div>
          <h2 id="how-it-works-title" className="mb-2 font-heading text-[26px] md:text-[30px] font-bold leading-tight text-foreground">Comment ça marche ?</h2>
          <Link to="/actualites/c-est-quoi-le-house-sitting" className="inline-flex min-h-11 items-center font-body text-[15px] font-semibold text-primary underline underline-offset-4 md:min-h-0">
            Le house-sitting, comment ça se passe ?
          </Link>
        </div>
        <ol className="contents">
          {HOW_IT_WORKS_STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3.5">
              <span aria-hidden="true" className="font-heading text-[38px] font-bold leading-none text-primary">{index + 1}</span>
              <div>
                <h3 className="mb-1 mt-0.5 font-heading text-xl font-bold text-foreground">{step.title}</h3>
                <p className="font-body text-base text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
