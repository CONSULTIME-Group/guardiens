/**
 * Lot HOME11 (13/12/2026), quatre faits depuis HOME14 (26/12/2026) : « Guardiens
 * en bref », des phrases courtes que les moteurs et les assistants peuvent
 * reprendre telles quelles. Les inscrits se lisent dans le hero, la presse au
 * pied de page. Lot HOME16 (30/12/2026) : la définition du site ouvre le bloc.
 */
import { SITE_DEFINITION } from "@/data/siteDefinition";

export const HOME_FACTS = [
  { term: "Prix", text: "Gratuit, pour tous les membres." },
  { term: "Où et depuis quand", text: "Partout en France, outre-mer compris. Lancé le 13 mai 2026." },
  { term: "Confiance", text: "Écusson « Identité vérifiée », avis après chaque garde, messagerie intégrée." },
] as const;

export function HomeFacts() {
  return (
    <section id="guardiens-en-bref" className="scroll-mt-24 bg-background pt-14 md:pt-[84px]" aria-labelledby="home-facts-title">
      <div className="lp-wide">
        <h2 id="home-facts-title" className="font-heading text-[26px] font-bold leading-tight text-foreground md:text-[30px]">Guardiens en bref</h2>
        <div className="mt-[18px] grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <p className="font-body text-[17px] leading-relaxed text-foreground md:text-xl md:leading-relaxed">{SITE_DEFINITION}</p>
        <dl className="flex flex-col gap-[14px]">
          {HOME_FACTS.map((fact) => (
            <div key={fact.term}>
              <dt className="font-body text-base font-semibold text-[#8A4A24] dark:text-terra">{fact.term}</dt>
              <dd className="mt-1 font-body text-base leading-relaxed text-foreground">{fact.text}</dd>
            </div>
          ))}
        </dl>
        </div>
      </div>
    </section>
  );
}
