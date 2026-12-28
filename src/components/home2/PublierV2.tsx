/** Lot TDB2 : « Publier », cinq façons, sur la page ; les points en toutes lettres, à droite. */
import { useEffect, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import PageMeta from "@/components/PageMeta";
import { trackEvent } from "@/lib/analytics";
import { PUBLISH_COPY, publishChoicesV2 } from "@/lib/publishChoices";
import { useKeysActions, useKeysEnabled, useMyGrade } from "@/hooks/useKeysGrades";
import { publishPoints } from "@/lib/homeV2";
import garde from "@/assets/aquarelles/univers-gardes-320.webp";
import coup from "@/assets/aquarelles/coup-de-main-448.webp";
import sortie from "@/assets/missions/spot-jeux-480.webp";

const ART = { garde, coup_de_main: coup, sortie, balade: "/cles/cartes/laisse_et_chemin.webp", chantier: "/cles/cartes/boite_a_outils.webp" } as const;

export default function PublierV2({ space, outingsOpen, sitterOnly, availability }: { space: "owner" | "sitter"; outingsOpen: boolean; sitterOnly: boolean; availability?: ReactNode }) {
  const { enabled } = useKeysEnabled();
  const actions = useKeysActions(enabled);
  const { grade } = useMyGrade();
  const choices = publishChoicesV2(outingsOpen, sitterOnly);
  useEffect(() => { trackEvent("publish_chooser_viewed", { metadata: { space, version: 2 } }); }, [space]);
  return (
    <div className="mx-auto w-full max-w-[1136px] px-4 pb-28 pt-5 sm:px-5 lg:px-8 lg:pt-10" data-testid="publier-v2">
      <PageMeta title={PUBLISH_COPY.title} description={PUBLISH_COPY.intro} path="/publier" noindex />
      <h1 className="m-0 font-heading text-[29px] font-semibold leading-[1.2] lg:text-[44px]">{PUBLISH_COPY.title}</h1>
      {enabled && (grade?.level ?? 6) < 6 && <p className="m-0 mt-1.5 text-[17px] text-foreground/75 lg:text-[19px]">Chaque publication fait monter votre clé.</p>}
      <ul data-testid="publish-choices" className="m-0 mt-2 list-none p-0 lg:mt-8 lg:grid lg:grid-cols-5 lg:gap-6">
        {choices.map((c, i) => {
          const pts = grade ? publishPoints(actions, c.kind, !grade.published) : null;
          return (
            <li key={c.kind} className="border-b border-border lg:border-0">
              <Link to={c.to} onClick={() => trackEvent("publish_chooser_clicked", { metadata: { kind: c.kind, space, rank: i + 1, version: 2 } })}
                className="flex h-full items-center gap-3.5 py-3.5 text-foreground no-underline lg:flex-col lg:items-start lg:py-0">
                <img src={ART[c.kind]} alt="" className="h-20 w-20 shrink-0 object-contain lg:h-[140px] lg:w-full lg:object-center" />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-heading text-[20px] font-semibold leading-tight lg:min-h-[50px]">{c.title}</span>
                  <span className="text-[16px] leading-snug text-foreground/75">{c.text.replace(/ :/g, "\u00a0:")}</span>
                </span>
                {pts && (
                  <span className="flex min-w-[46px] shrink-0 flex-col items-end leading-tight lg:flex-row lg:items-baseline lg:gap-1.5">
                    <span className="font-heading text-[20px] font-semibold text-[#7A5A1E]">+{pts}</span>
                    <span className="text-[15px] text-foreground/75">points</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
      {availability && <div className="mt-8 max-w-[640px]">{availability}</div>}
    </div>
  );
}
