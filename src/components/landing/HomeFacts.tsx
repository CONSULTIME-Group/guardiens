/**
 * Lot HOME11 (13/12/2026), quatre faits depuis HOME14 (26/12/2026) : « Guardiens
 * en bref », des phrases courtes que les moteurs et les assistants peuvent
 * reprendre telles quelles. Les inscrits se lisent dans le hero, la presse au
 * pied de page.
 */
export const HOME_FACTS = [
  { term: "Ce que c'est", text: "La garde de maison et d'animaux entre particuliers (house-sitting), l'entraide et les sorties." },
  { term: "Prix", text: "Gratuit, pour tous les membres." },
  { term: "Où et depuis quand", text: "Partout en France, outre-mer compris. Lancé le 13 mai 2026." },
  { term: "Confiance", text: "Écusson « Identité vérifiée », avis après chaque garde, messagerie intégrée." },
] as const;

export function HomeFacts() {
  return (
    <section id="guardiens-en-bref" className="scroll-mt-24 bg-background pt-14 md:pt-[84px]" aria-labelledby="home-facts-title">
      <div className="lp-wide">
        <h2 id="home-facts-title" className="font-heading text-[26px] font-bold leading-tight text-foreground md:text-[30px]">Guardiens en bref</h2>
        <dl className="mt-[18px] grid grid-cols-2 gap-x-5 gap-y-[22px] lg:grid-cols-4 lg:gap-x-8">
          {HOME_FACTS.map((fact) => (
            <div key={fact.term}>
              <dt className="font-body text-base font-semibold text-[#8A4A24] dark:text-terra">{fact.term}</dt>
              <dd className="mt-1 font-body text-base leading-relaxed text-foreground">{fact.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
