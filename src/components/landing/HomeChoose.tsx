/**
 * Lot HOME17 (31/12/2026) : l'affinité racontée comme une rencontre. Chacun dit ce qu'il
 * propose et ce qu'il cherche, dans les deux sens. Camille et Inès sont un exemple : leur
 * score est celui du vrai moteur, recalculé par src/__tests__/home17/.
 */
import { HOME_H2 } from "@/components/landing/homeCta";
import rencontre440 from "@/assets/aquarelles/accueil-rencontre-440.webp";
import rencontre880 from "@/assets/aquarelles/accueil-rencontre-880.webp";

export const AFFINITY_SCORE = 90;

export const AFFINITY_TALK = [
  { from: "owner", says: "À la campagne, il faut une voiture.", answer: "J'ai la mienne." },
  { from: "owner", says: "Mon chien prend un médicament.", answer: "Je sais en donner." },
  { from: "sitter", says: "Je télétravaille, je serai là en journée.", answer: "C'est ce que je cherchais." },
  { from: "sitter", says: "J'aime jardiner et marcher.", answer: "Moi aussi." },
] as const;

const NAMES = { owner: "Camille", sitter: "Inès" } as const;

function Line({ who, text, asks, side }: { who: string; text: string; asks: boolean; side: "left" | "right" }) {
  return (
    <p className={`font-heading text-lg leading-snug md:row-start-1 md:text-[21px] ${asks ? "font-semibold text-foreground" : "mt-1 font-medium text-primary md:mt-0"} ${side === "left" ? "text-left md:col-start-1 md:text-right" : "text-right md:col-start-3 md:text-left"}`}>
      <span className="sr-only">{who} : </span>«{"\u00a0"}{text}{"\u00a0"}»
    </p>
  );
}

export function HomeChoose() {
  const columns = "md:grid-cols-[minmax(0,1fr)_330px_minmax(0,1fr)] md:gap-x-11";
  return (
    <section id="vous-choisissez" className="scroll-mt-24 bg-[#E6EEE3] py-[50px] dark:bg-primary/10 md:py-[84px]" aria-labelledby="home-choose-title">
      <div className="lp-wide">
        <h2 id="home-choose-title" className={`${HOME_H2} md:mx-auto md:max-w-[820px] md:text-center`}>Vous choisissez qui vient chez vous, et chez qui vous allez</h2>
        <p className="mt-3.5 font-body text-lg leading-relaxed text-foreground md:mx-auto md:max-w-[680px] md:text-center">Chacun dit dans son profil ce qu'il propose et ce qu'il cherche. Guardiens rapproche les réponses, des deux côtés.</p>
        <div className={`mt-6 grid grid-cols-2 gap-x-4 md:mt-11 ${columns}`}>
          <img
            src={rencontre440}
            srcSet={`${rencontre440} 440w, ${rencontre880} 880w`}
            sizes="(min-width: 768px) 330px, 210px"
            alt="Aquarelle : le propriétaire tend ses clés à la gardienne, le chien les regarde."
            width={880}
            height={1167}
            loading="lazy"
            decoding="async"
            className="col-span-2 mx-auto h-auto w-[210px] -scale-x-100 md:col-span-1 md:col-start-2 md:row-span-2 md:row-start-1 md:w-full"
          />
          <div className="mt-2 md:col-start-1 md:row-start-1 md:mt-0 md:text-right">
            <h3 className="font-heading text-[22px] font-bold leading-tight text-foreground md:text-[28px]">{NAMES.owner}</h3>
            <p className="font-body text-lg text-foreground">part dix jours</p>
          </div>
          <div className="mt-2 text-right md:col-start-3 md:row-start-1 md:mt-0 md:text-left">
            <h3 className="font-heading text-[22px] font-bold leading-tight text-foreground md:text-[28px]">{NAMES.sitter}</h3>
            <p className="font-body text-lg text-foreground">cherche une garde</p>
          </div>
          <div className="col-span-2 mt-3.5 md:col-span-3 md:col-start-1 md:row-start-2 md:mt-6 md:grid md:content-start md:gap-[22px]" data-testid="home-affinity-talk">
            {AFFINITY_TALK.map((turn) => {
              const other = turn.from === "owner" ? "sitter" : "owner";
              const side = (who: keyof typeof NAMES) => (who === "owner" ? "left" : "right");
              return (
                <div key={turn.says} className={`border-t border-[#BFD0BE] py-[13px] dark:border-border md:grid md:items-baseline md:border-0 md:py-0 ${columns}`}>
                  <Line who={NAMES[turn.from]} text={turn.says} asks side={side(turn.from)} />
                  <Line who={NAMES[other]} text={turn.answer} asks={false} side={side(other)} />
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-2 flex items-start gap-4 border-t border-[#BFD0BE] pt-5 dark:border-border md:mt-10 md:items-center md:justify-center md:gap-[26px] md:border-0 md:pt-0">
          <p className="whitespace-nowrap font-heading text-[44px] font-bold leading-none text-primary lining-nums md:text-[64px]">{AFFINITY_SCORE}{"\u00a0"}%</p>
          <div className="font-body text-lg leading-relaxed text-foreground md:max-w-[640px]">
            <p><strong className="font-semibold">d'affinité entre Camille et Inès.</strong> À discuter{"\u00a0"}: elle n'a pas encore gardé de chat.</p>
            <p className="mt-2 md:mt-0">Le score est un repère. Vous regardez les avis et l'identité vérifiée, vous vous écrivez, puis vous décidez.</p>
          </div>
        </div>
        <p className="mt-5 border-t border-[#A9BFAB] pt-[18px] font-body text-lg leading-relaxed text-foreground dark:border-border md:mx-auto md:mt-[30px] md:max-w-[760px] md:pt-6 md:text-center">
          Couple de retraités ou solo en télétravail, avec ou sans voiture, rythme calme ou foyer animé{"\u00a0"}: plus votre profil est précis, plus le score est juste.
        </p>
      </div>
    </section>
  );
}
