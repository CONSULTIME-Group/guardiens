/** Lot TDB2 : « Près de chez vous », trois portes au plus, des gestes réels d'abord. */
import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { useLocalUsefulActions } from "@/hooks/useLocalUsefulActions";
import { readStoredLocalActionRadius, selectLocalUsefulActions } from "@/lib/localUsefulActions";
import { useNearOuting } from "@/hooks/useHomeV2Data";
import { outingDateLabel, outingPath } from "@/lib/outings";
import { formatCityLabel } from "@/lib/cityLabel";
import { capFirst, inLetters, kmLabel } from "@/lib/homeV2";
import { useMyProfile } from "@/lib/myProfile";
import { usePerronIdea } from "@/hooks/usePerronIdea";
import { OUTING_FORM_PATH } from "@/lib/outingPrefill";
import { useAlmaIdea } from "@/hooks/useAlmaIdea";
import type { AlmaIdea } from "@/lib/almaIdeas";
import AlmaAvatar from "@/components/ai/alma/AlmaAvatar";
import AlmaIdeaCard from "@/components/dashboard/story/AlmaIdeaCard";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";
import { PUBLISH_PATH } from "@/lib/publishChoices";
import { DESK_LINK, Heading, LINK, SOFT, trackHome } from "./parts";
import coup from "@/assets/aquarelles/coup-de-main-448.webp";
import jeux from "@/assets/missions/spot-jeux-480.webp";

export interface NearRow { key: string; img: string; alma?: boolean; title: string; sub: string; cta: string; to: string }

/** Alma prend la place de la première porte sans contenu réel : une seule ligne, jamais un bloc de plus. */
export function withAlma(rows: NearRow[], idea: AlmaIdea | null | undefined): NearRow[] {
  if (!idea) return rows;
  const row: NearRow = { key: `alma_${idea.id}`, img: "", alma: true, title: idea.title, sub: "Une idée d'Alma, à relire avant de publier.", cta: idea.cta, to: idea.path };
  const same = idea.id === "coup_de_main" ? "aide_demander" : "sortie_proposer";
  const at = [same, "sortie_proposer", "aide_demander", "balade"].map((k) => rows.findIndex((r) => r.key === k)).find((i) => i >= 0);
  return at === undefined ? rows : rows.map((r, i) => (i === at ? row : r));
}

export function useNearRows(): { rows: NearRow[]; ideas: AlmaIdea[] | null } {
  const { user } = useAuth();
  const { near, open } = useNearOuting();
  const { data: profile } = useMyProfile(user?.id);
  // Lot PER5 : quand le bloc des sorties est là, « Près de chez vous » ne propose pas une autre sortie.
  const perron = usePerronIdea();
  const invited = perron.pending || perron.shown;
  const all = useAlmaIdea({ userId: user?.id, city: formatCityLabel(profile?.city) || null, allowed: true });
  const ideas = invited ? all?.filter((i) => !i.path.startsWith(OUTING_FORM_PATH)) ?? null : all;
  const { data: src } = useLocalUsefulActions(user?.id);
  const help = src?.point && user?.id
    ? selectLocalUsefulActions(src.actions, { point: src.point, skills: src.skills, interests: src.interests, radiusKm: readStoredLocalActionRadius(user.id) }).find((a) => a.kind !== "association")
    : undefined;
  const rows: NearRow[] = [];
  if (near && !(perron.idea?.state === "outing" && perron.idea.outing.id === near.outing.id)) {
    const o = near.outing;
    const taken = o.taken > 0 ? ` ${capFirst(inLetters(o.taken))} ${o.taken > 1 ? "inscrits" : "personne inscrite"}.` : "";
    rows.push({ key: "sortie", img: jeux, title: o.title, sub: `${outingDateLabel(o.starts_at)}, ${kmLabel(near.km)}.${taken}`, cta: "Je viens", to: outingPath(o.slug) });
  } else if (open && !invited) {
    rows.push({ key: "sortie_proposer", img: jeux, title: "Une belote, un repas, un jeu", sub: "Vous choisissez le jour et les places.", cta: "Proposer une sortie", to: "/sorties/proposer" });
  }
  rows.push(help
    ? { key: "aide", img: coup, title: help.title, sub: `${formatCityLabel(help.city)}, ${kmLabel(help.distanceKm)}.`, cta: "Je peux", to: help.href }
    : { key: "aide_demander", img: coup, title: "Un coup de main", sub: "Jardin, courses, trajet : une phrase suffit.", cta: "Demander de l'aide", to: "/petites-missions/creer" });
  rows.push({ key: "balade", img: "/cles/cartes/laisse_et_chemin.webp", title: "Votre balade préférée", sub: "Elle rejoint le guide de votre ville.", cta: "La partager", to: "/balades/partager" });
  return { rows: withAlma(rows, ideas?.[0]), ideas };
}

export default function NearYou({ space }: { space: "owner" | "sitter" }) {
  const { user } = useAuth();
  const { rows, ideas } = useNearRows();
  // Lot ALM14 : l'idée d'Alma se prépare sur place, avec « Une autre idée » et « Plus tard ».
  const [preparing, setPreparing] = useState(false);
  const shown = rows.find((r) => r.alma)?.key;
  useEffect(() => {
    if (shown) void trackEvent("alma_idea_shown", { source: "alma_accueil", metadata: { idea: shown.replace("alma_", "") } });
  }, [shown]);
  return (
    <section data-testid="home2-near">
      <Heading side={<Link to={PUBLISH_PATH} onClick={() => trackHome(space, "proposer")} className={DESK_LINK}>Proposer quelque chose</Link>}>Près de chez vous</Heading>
      <ul className={cn("m-0 mt-1 list-none p-0 lg:mt-4 lg:grid lg:gap-8", rows.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3")}>
        {rows.map((r) => (
          <li key={r.key} className="border-b border-border lg:border-0">
            <Link to={r.to} onClick={(e) => { trackHome(space, r.key); if (r.alma && ideas?.[0] && !["coup_de_main", "maison"].includes(ideas[0].id)) { e.preventDefault(); void trackEvent("alma_idea_picked", { source: "alma_accueil", metadata: { idea: ideas[0].id } }); setPreparing(true); } }} data-testid={`home2-near-${r.key}`} className="flex items-center gap-3.5 py-3 text-foreground no-underline lg:items-start">
              {r.alma
                ? <span className="flex h-[72px] w-[76px] shrink-0 items-center justify-center"><AlmaAvatar size={56} mood="gentle" aria-hidden={true} /></span>
                : <img src={r.img} alt="" loading="lazy" decoding="async" className="h-[72px] w-[76px] shrink-0 object-contain" />}
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-heading text-[18px] font-semibold leading-tight">{r.title}</span>
                <span className={SOFT}>{r.sub}</span>
                <span className="mt-0.5 text-[16px] font-semibold text-primary">{r.cta}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {preparing && ideas && user?.id && <div className="max-w-[560px]" data-testid="home2-alma-idea"><AlmaIdeaCard userId={user.id} ideas={ideas} start="prepare" /></div>}
      <p className="m-0 mt-1 text-center lg:hidden"><Link to={PUBLISH_PATH} onClick={() => trackHome(space, "proposer")} className={LINK}>Proposer quelque chose</Link></p>
    </section>
  );
}
