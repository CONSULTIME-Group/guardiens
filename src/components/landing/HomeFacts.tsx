/**
 * Lot HOME11 (13/12/2026) : « Guardiens en bref », des faits courts et datés
 * que les moteurs et les assistants peuvent reprendre tels quels. Le nombre de
 * membres vient du même compteur que la bande de chiffres (get_public_stats),
 * daté du jour de Paris ; sans compteur lisible, la ligne se passe du chiffre.
 */
import { PRESS_ARTICLE_URL } from "@/data/siteConstants";

const parisDay = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

/** « 2 061 membres inscrits au 13 décembre 2026 : … » ; sans chiffre, la phrase seule. */
export function membersFact(members: number, today: Date = new Date()): string {
  const who = "propriétaires, gardiens et habitants qui s'entraident.";
  if (!members || members <= 0) return `Des membres partout en France : ${who}`;
  const count = members.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ");
  return `${count} membres inscrits au ${parisDay.format(today)} : ${who}`;
}

export function homeFacts(members: number, today: Date = new Date()) {
  return [
    { term: "Ce que c'est", text: "Un site de garde de maison et d'animaux entre particuliers (house-sitting), d'entraide et de sorties." },
    { term: "Prix", text: "Gratuit, pour tous les membres." },
    { term: "Où", text: "Partout en France, outre-mer compris." },
    { term: "Qui", text: membersFact(members, today) },
    { term: "Depuis", text: "Lancé le 13 mai 2026 par Jérémie et Elisa, ouvert à toute la France depuis juillet 2026." },
    { term: "Confiance", text: "Écusson « Identité vérifiée » pour les profils contrôlés, avis publiés après chaque garde, messagerie intégrée." },
    { term: "Rencontre", text: "Toujours facultative, avant une garde comme après un coup de main." },
    { term: "Vu dans", text: "Le Progrès, 6 septembre 2026." },
  ];
}

export function HomeFacts({ members }: { members: number }) {
  const facts = homeFacts(members);
  return (
    <section id="guardiens-en-bref" className="scroll-mt-24 bg-background py-14 md:py-16" aria-labelledby="home-facts-title">
      <div className="lp-wide">
        <h2 id="home-facts-title" className="mb-5 font-heading text-[26px] md:text-4xl font-bold leading-tight text-foreground">Guardiens en bref</h2>
        <dl className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.term} className="border-t border-border pb-4 pt-3.5">
              <dt className="font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-terra">{fact.term}</dt>
              {/* Lot ERR3 : la page gardée en cache peut dater d'avant minuit, son jour reste affiché tel quel. */}
              <dd suppressHydrationWarning={fact.term === "Qui"} className="mt-1.5 font-body text-base leading-relaxed text-foreground">
                {fact.term === "Vu dans" ? (
                  <a href={PRESS_ARTICLE_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{fact.text}</a>
                ) : fact.text}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
