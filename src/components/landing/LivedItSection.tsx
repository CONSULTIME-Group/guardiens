import { useQuery } from "@tanstack/react-query";
import { getHomeSocialProof, hasEnoughHomeSocialProof } from "@/lib/homeSocialProof";
import { displayName, proofExcerpt } from "@/lib/socialProofDisplay";

const formatter = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "Europe/Paris" });

export function LivedItSection() {
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["home-social-proof"],
    queryFn: getHomeSocialProof,
    staleTime: 5 * 60 * 1000,
  });
  if (isLoading || isError || !hasEnoughHomeSocialProof(data)) return null;
  return (
    <section id="ils-lont-vecu" className="bg-muted/30 py-[52px] scroll-mt-24 md:py-20" aria-labelledby="lived-title">
      <div className="lp-wide">
        <p className="mb-4 text-center text-xs font-medium uppercase tracking-[0.2em] text-primary">Ils l'ont vécu</p>
        {/* Lot HOME11 : intertitre sur les mots recherchés, l'émotion passe au surtitre. */}
        <h2 id="lived-title" className="text-center font-heading text-3xl font-semibold text-foreground md:text-5xl">Les avis des membres</h2>
        <p className="mx-auto mt-4 max-w-2xl text-center font-body text-base text-muted-foreground">Ici, on finit par se connaître. Après chaque garde, chacun laisse un avis sur l'autre.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.map((item, index) => (
            <article key={`${item.proof_type}-${item.happened_at}-${index}`} className="rounded-lg border border-border bg-card p-6">
              <p className="font-heading text-lg leading-relaxed text-foreground">« {proofExcerpt(item.proof_text)} »</p>
              <p className="mt-5 text-sm font-semibold text-foreground">{displayName(item.first_name)}{item.city ? `, ${displayName(item.city)}` : ""}</p>
              <time className="mt-1 block text-xs text-muted-foreground" dateTime={item.happened_at}>{formatter.format(new Date(item.happened_at))}</time>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}