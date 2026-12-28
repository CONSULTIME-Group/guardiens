/**
 * Lot HOME14 (26/12/2026) : « Comment ça marche » et l'affinité ne font plus
 * qu'un bloc. À gauche les trois étapes, à droite un exemple d'affinité. Les
 * quatre critères montrés existent dans le moteur (product/affinite.md) ; un
 * critère seulement proche garde le score sous 100.
 */
import { trackEvent } from "@/lib/analytics";
import { HOME_H2 } from "@/components/landing/homeCta";

export const CHOOSE_STEPS = [
  { title: "Vous publiez", text: "Une garde, un coup de main ou une sortie." },
  { title: "Les membres proches répondent", text: "Vous lisez leur profil et leurs avis." },
  { title: "Vous décidez", text: "Le score d'affinité montre ce qui vous rapproche." },
] as const;

export const AFFINITY_ROWS = [
  { criterion: "Animaux", owner: "Un chien et deux chats", level: "ok", sitter: "Ont déjà gardé chiens et chats" },
  { criterion: "Rythme de vie", owner: "Plutôt calme", level: "near", sitter: "Plutôt actif" },
  { criterion: "Présence", owner: "Quelqu'un là dans la journée", level: "ok", sitter: "Présents la journée" },
  { criterion: "Distance", owner: "Le plus près possible", level: "ok", sitter: "À 12 km" },
] as const;

/** Lot AFF1, repris ici : les quatre autres critères se déplient. */
export const AFFINITY_MORE_ROWS = [
  { criterion: "Profil souhaité", owner: "Un couple de retraités", level: "ok", sitter: "Couple de retraités" },
  { criterion: "Voiture", owner: "Maison isolée, voiture utile", level: "ok", sitter: "Véhiculés" },
  { criterion: "Tabac", owner: "Non-fumeur", level: "ok", sitter: "Non-fumeurs" },
  { criterion: "Jardin", owner: "Un potager à arroser", level: "ok", sitter: "Aiment jardiner" },
] as const;

type AffinityRow = (typeof AFFINITY_ROWS)[number] | (typeof AFFINITY_MORE_ROWS)[number];

function Row({ row }: { row: AffinityRow }) {
  return (
    <li className="flex justify-between gap-[18px] border-t border-border py-[11px] font-body text-base leading-snug text-foreground">
      <span><span className="sr-only">{row.criterion} : </span>{row.owner}</span>
      <span className={`text-right font-semibold ${row.level === "ok" ? "text-primary" : "text-[#8A4A24] dark:text-terra"}`}>
        {row.sitter}<span className="sr-only">, {row.level === "ok" ? "correspond" : "proche"}</span>
      </span>
    </li>
  );
}

/** Score de l'exemple, affiché dans l'anneau. */
export const AFFINITY_SCORE = 88;
const RING = 2 * Math.PI * 48;

export function HomeChoose() {
  return (
    <section id="vous-choisissez" className="scroll-mt-24 bg-background pt-14 md:pt-[84px]" aria-labelledby="home-choose-title">
      <div className="lp-wide grid items-center gap-7 lg:grid-cols-2 lg:gap-[72px]">
        <div>
          <h2 id="home-choose-title" className={HOME_H2}>Vous choisissez qui vient chez vous</h2>
          <ol className="mt-[22px] border-b border-border">
            {CHOOSE_STEPS.map((step) => (
              <li key={step.title} className="border-t border-border py-[15px]">
                <h3 className="font-heading text-xl font-bold leading-snug text-foreground">{step.title}</h3>
                <p className="font-body text-base leading-relaxed text-foreground md:text-[17px]">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-[20px] bg-card p-5 shadow-[0_10px_34px_rgba(70,55,30,.09)] sm:p-[30px]">
          <div className="flex items-center gap-[22px]">
            <svg width="112" height="112" viewBox="0 0 112 112" role="img" aria-label={`Exemple d'affinité : ${AFFINITY_SCORE} pour cent`} className="flex-none">
              <circle cx="56" cy="56" r="48" fill="none" className="stroke-border" strokeWidth="9" />
              <circle cx="56" cy="56" r="48" fill="none" className="stroke-primary" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(RING * AFFINITY_SCORE) / 100} ${RING}`} transform="rotate(-90 56 56)" />
              <text x="56" y="65" textAnchor="middle" className="fill-foreground font-heading text-[27px] font-bold">{AFFINITY_SCORE} %</text>
            </svg>
            <p className="font-body text-base leading-relaxed text-foreground md:text-lg">
              <span className="block font-heading text-[22px] font-bold leading-snug">Camille part dix jours.</span>
              Annie et Gérard aiment garder.
            </p>
          </div>
          <ul className="mt-5">
            {AFFINITY_ROWS.map((row) => <Row key={row.criterion} row={row} />)}
          </ul>
          <details onToggle={(event) => { if (event.currentTarget.open) void trackEvent("home_affinity_unfolded", { source: "landing" }); }}>
            <summary className="flex min-h-12 cursor-pointer items-center border-t border-border font-body text-base font-semibold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Voir les huit critères</summary>
            <ul>{AFFINITY_MORE_ROWS.map((row) => <Row key={row.criterion} row={row} />)}</ul>
            <p className="border-t border-border pt-3 font-body text-[15px] leading-relaxed text-muted-foreground">Chaque critère compte selon son importance pour la garde. Un critère laissé vide reste neutre.</p>
          </details>
        </div>
      </div>
    </section>
  );
}
