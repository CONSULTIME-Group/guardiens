/** Lot TDB2, refait par le lot TDB3 : les membres autour de soi, puis quelques portes, des gestes réels d'abord. */
import { Suspense, lazy, useEffect, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "@/lib/router-compat";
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
import { ofCity } from "@/lib/cityWords";
import { capitalizeFirstName } from "@/lib/displayName";
import { avatarImageUrl } from "@/lib/storageImage";
import { useMembersAround } from "@/hooks/useMembersAround";
import { useOutingGestures } from "@/hooks/useOutingGestures";
import { aroundTitle, sittersLine, tastesLine, type AroundPerson } from "@/lib/homeAround";
import { TASTES_PATH, askLine, roomLine, type Idea } from "@/lib/perronRoom";
import { activityVerb, familyOf, isNamedActivity, monthName } from "@/lib/perrons";
import type { HomeMode } from "@/lib/weekGesture";
import { FAMILY_ART } from "@/components/perrons/PerronUI";
import { isStop } from "./OutingStop";
import { useGestureDoor } from "./WeekGestureBand";
import { TRUSTPILOT_PREVIEW_PARAM } from "@/lib/trustpilotInvite";
import { H2, LEAD, LINK, SOFT, WRAP, trackHome } from "./parts";
import coup from "@/assets/aquarelles/coup-de-main-448.webp";
import jeux from "@/assets/missions/spot-jeux-480.webp";

// Lot TRU3 : la ligne Trustpilot et son message, chargés après la page.
const TrustpilotInvite = lazy(() => import("./TrustpilotInvite"));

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
    rows.push({ key: "sortie_proposer", img: jeux, title: "Une belote, un repas, un jeu", sub: "Vous choisissez le jour et les places.", cta: "Proposer", to: "/sorties/proposer" });
  }
  rows.push(help
    ? { key: "aide", img: coup, title: help.title, sub: `${formatCityLabel(help.city)}, ${kmLabel(help.distanceKm)}.`, cta: "Je peux", to: help.href }
    : { key: "aide_demander", img: coup, title: "Un coup de main", sub: "Jardin, courses, trajet.", cta: "Demander", to: "/petites-missions/creer" });
  rows.push({ key: "balade", img: "/cles/cartes/laisse_et_chemin.webp", title: "Votre balade préférée", sub: profile?.city ? `Pour le guide ${ofCity(formatCityLabel(profile.city))}.` : "Pour le guide de votre ville.", cta: "Partager", to: "/balades/partager" });
  return { rows: withAlma(rows, ideas?.[0]), ideas };
}

const TINTS = [["#EFE6D8", "#7A5233"], ["#DCE8DD", "#2C6E4F"], ["#F1DDCF", "#9A4F2A"], ["#E5E3D2", "#66602F"], ["#E6DFE4", "#6B4A5E"]] as const;

/** Sous 400 px, et à l'ordinateur étroit, quatre visages : les prénoms restent entiers. */
function Faces({ people, space }: { people: AroundPerson[]; space: "owner" | "sitter" }) {
  return (
    <ul className="m-0 mt-4 flex list-none gap-2 p-0 lg:mt-5 xl:gap-4 2xl:gap-6" data-testid="home2-faces">
      {people.map((p, i) => {
        const name = capitalizeFirstName(p.first_name) || "Un membre";
        return (
          <li key={p.id} className={cn("min-w-0 max-w-[88px] flex-1", i === 4 && "max-[399px]:hidden lg:max-xl:hidden")}>
            <Link to={`/gardiens/${p.id}`} onClick={() => trackHome(space, `autour_${i + 1}`)} className="flex flex-col items-center text-center text-foreground no-underline">
              {p.avatar_url
                ? <img src={avatarImageUrl(p.avatar_url, 88)} alt="" loading="lazy" decoding="async" className="aspect-square w-full max-w-[72px] rounded-full object-cover lg:max-w-none" />
                : <span aria-hidden="true" className="flex aspect-square w-full max-w-[72px] items-center justify-center rounded-full font-heading text-[26px] font-semibold lg:max-w-none lg:text-[32px]" style={{ background: TINTS[i % 5][0], color: TINTS[i % 5][1] }}>{name.charAt(0)}</span>}
              <span className="mt-1.5 max-w-full truncate text-[16px] font-semibold leading-tight">{name}</span>
              <span className="text-[15px] text-foreground/75">{p.km}{"\u00a0"}km</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

const ROW = "flex w-full items-center gap-3 border-t border-border py-3 text-left text-foreground no-underline";
const CTA = "shrink-0 text-[16px] font-semibold text-primary underline underline-offset-4";
const RowBody = ({ img, title, sub, cta }: { img: ReactNode; title: string; sub: string; cta: string }) => (
  <>
    {img}
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="text-[17px] font-semibold leading-tight">{title}</span>
      <span className={SOFT}>{sub}</span>
    </span>
    <span className={CTA}>{cta}</span>
  </>
);
const Pic = ({ src }: { src: string }) => <img src={src} alt="" loading="lazy" decoding="async" className="h-12 w-12 shrink-0 object-contain" />;

/** La sortie en une ligne, quand le chemin porte autre chose (propriétaire). */
function OutingDoor({ idea, space }: { idea: Exclude<Idea, { state: "none" }>; space: "owner" | "sitter" }) {
  const { busy, error, yes } = useOutingGestures(space);
  const img = <Pic src={FAMILY_ART[familyOf(idea.activity).key]} />;
  if (idea.state === "ask") {
    return (
      <li>
        <button type="button" disabled={busy} aria-busy={busy || undefined} onClick={() => void yes(idea)} data-testid="home2-near-envie" className={ROW}>
          <RowBody img={img} title={`${isNamedActivity(idea.activity) ? activityVerb(idea.activity) : ""} en ${monthName(idea.month)}`} sub={`${askLine(idea)} À partir de deux, le groupe se forme.`} cta="Ça me tente" />
        </button>
        {error && <p role="alert" className="m-0 pb-3 text-base text-destructive">{error}</p>}
      </li>
    );
  }
  const to = idea.state === "outing" ? outingPath(idea.outing.slug) : `/perron/${idea.slug}`;
  const row = idea.state === "outing"
    ? { title: idea.outing.title, sub: `${outingDateLabel(idea.outing.starts_at)}.`, cta: "Je viens" }
    : idea.state === "waiting"
      ? { title: idea.title, sub: `C'est noté pour ${monthName(idea.month)}. On vous prévient dès qu'une deuxième personne dit oui.`, cta: "Voir" }
      : { title: idea.title, sub: roomLine(idea).text, cta: "Ouvrir" };
  return <li><Link to={to} onClick={() => trackHome(space, "sortie_entrer")} data-testid="home2-near-envie" className={ROW}><RowBody img={img} {...row} /></Link></li>;
}

/** `outing` : la sortie n'est pas sur le chemin, elle prend une ligne ici. */
export default function NearYou({ space, mode, outing = false }: { space: "owner" | "sitter"; mode: HomeMode; outing?: boolean }) {
  const { user } = useAuth();
  const { rows: all, ideas } = useNearRows();
  const around = useMembersAround(space === "owner");
  const door = useGestureDoor(mode);
  const { idea } = usePerronIdea();
  const [params] = useSearchParams();
  const preview = params.get(TRUSTPILOT_PREVIEW_PARAM) === "1";
  // Lot ALM14 : l'idée d'Alma se prépare sur place, avec « Une autre idée » et « Plus tard ».
  const [preparing, setPreparing] = useState(false);
  // Le geste de la semaine remplace la porte qui mène au même endroit.
  const rows = all.filter((r) => !door || r.to.split("?")[0] !== door.to.split("?")[0]);
  const shown = rows.find((r) => r.alma)?.key;
  useEffect(() => {
    if (shown) void trackEvent("alma_idea_shown", { source: "alma_accueil", metadata: { idea: shown.replace("alma_", "") } });
  }, [shown]);
  const lead = around?.members === 0
    ? "Vous êtes parmi les premiers ici. Une balade partagée ou un coup de main donne envie aux suivants."
    : (space === "owner" ? sittersLine(around) : null) ?? tastesLine(around);
  const showOuting = outing && isStop(idea);
  const tastes = space === "sitter" && rows.length + (door ? 1 : 0) < 3;
  return (
    <section data-testid="home2-near" className={cn(WRAP, "mt-12 lg:mt-16")}>
      <div className="lg:grid lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className={H2}>{aroundTitle(around)}</h2>
          {lead && <p className={LEAD}>{lead}</p>}
          {!!around?.people.length && <Faces people={around.people} space={space} />}
          <p className="m-0 mt-3 hidden lg:block"><MoreLink space={space} /></p>
        </div>
        <div>
          <ul className="m-0 mt-6 list-none p-0 lg:mt-0">
            {door && <li><Link to={door.to} onClick={() => door.onClick(space)} data-testid="home2-near-geste" className={ROW}><RowBody img={<Pic src={door.img} />} title={door.title} sub={door.sub} cta="J'y vais" /></Link></li>}
            {showOuting && <OutingDoor idea={idea} space={space} />}
            {rows.map((r) => (
              <li key={r.key}>
                <Link to={r.to} onClick={(e) => { trackHome(space, r.key); if (r.alma && ideas?.[0] && !["coup_de_main", "maison"].includes(ideas[0].id)) { e.preventDefault(); void trackEvent("alma_idea_picked", { source: "alma_accueil", metadata: { idea: ideas[0].id } }); setPreparing(true); } }} data-testid={`home2-near-${r.key}`} className={ROW}>
                  <RowBody img={r.alma ? <span className="flex h-12 w-12 shrink-0 items-center justify-center"><AlmaAvatar size={40} mood="gentle" aria-hidden={true} /></span> : <Pic src={r.img} />} title={r.title} sub={r.sub} cta={r.alma ? "Voir" : r.cta} />
                </Link>
              </li>
            ))}
            {tastes && <li><Link to={TASTES_PATH} onClick={() => trackHome(space, "gouts")} data-testid="home2-near-gouts" className={ROW}><RowBody img={<Pic src={FAMILY_ART.cuisiner} />} title="Vos goûts" sub="Ils choisissent vos sorties." cta="Changer" /></Link></li>}
            <Suspense fallback={null}><TrustpilotInvite preview={preview} rowClass={ROW} ctaClass={CTA} /></Suspense>
          </ul>
          {preparing && ideas && user?.id && <div className="max-w-[560px]" data-testid="home2-alma-idea"><AlmaIdeaCard userId={user.id} ideas={ideas} start="prepare" /></div>}
          <p className="m-0 mt-1 text-center lg:hidden"><MoreLink space={space} /></p>
        </div>
      </div>
    </section>
  );
}

/** Côté propriétaire, la suite est la liste des gardiens ; côté gardien, proposer quelque chose. */
const MoreLink = ({ space }: { space: "owner" | "sitter" }) => space === "owner"
  ? <Link to="/search?role=sitter" onClick={() => trackHome(space, "gardiens")} className={LINK}>Voir les gardiens</Link>
  : <Link to={PUBLISH_PATH} onClick={() => trackHome(space, "proposer")} className={LINK}>Proposer quelque chose</Link>;
