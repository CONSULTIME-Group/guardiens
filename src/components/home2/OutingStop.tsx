/** Lot TDB3 : la sortie proposée, étape du chemin (gardien) ou ligne « autour de vous » (propriétaire). Mêmes gestes que PerronInvite. */
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import { FAMILY_ART, LINK } from "@/components/perrons/PerronUI";
import { usePerronIdea } from "@/hooks/usePerronIdea";
import { useOutingGestures } from "@/hooks/useOutingGestures";
import { askLine, roomLine, type AskIdea, type Idea } from "@/lib/perronRoom";
import { activityVerb, count, familyOf, isNamedActivity, monthName } from "@/lib/perrons";
import { outingDateLabel, outingPath } from "@/lib/outings";
import { cn } from "@/lib/utils";
import { Leaf, Stop } from "./WeeksPath";
import { SOFT, trackHome } from "./parts";

export const GROUP_RULE = "À partir de deux, le groupe se forme. Le jour se choisit ensemble.";
const PRIVATE = "Votre oui reste privé tant que personne d'autre n'a dit oui.";
const parisYmd = (iso: string): string => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));

/** L'idée se pose-t-elle sur le chemin ? Sans goût ou sans commune, le bloc PerronInvite demande ce qui manque. */
export const isStop = (idea: Idea | null): idea is Exclude<Idea, { state: "none" }> =>
  !!idea && idea.state !== "none" && (idea.state === "waiting" || idea.state === "room" || isNamedActivity(idea.activity));

/** « 14 h » reste d'un seul tenant. */
const when = (iso: string): string => outingDateLabel(iso).replace(/(\d) h/g, "$1\u00a0h");

const QUIET = "min-h-[46px] text-[16px] font-semibold text-foreground/75 underline underline-offset-4 disabled:opacity-60";

export function OutingAnswer({ idea, space, painted, className }: { idea: AskIdea; space: "owner" | "sitter"; /** Vrai quand la sortie est l'action principale de l'écran. */ painted?: boolean; className?: string }) {
  const { busy, error, yes, decline } = useOutingGestures(space);
  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <Button type="button" size="lg" variant={painted ? "default" : "outline"} className={cn("text-[17px]", painted ? "min-w-[150px] flex-1 text-lg lg:flex-none" : "min-w-[92px] border-primary text-primary")} disabled={busy} aria-busy={busy || undefined} onClick={() => void yes(idea)}>Oui</Button>
        <button type="button" className={QUIET} disabled={busy} onClick={() => void decline(idea)}>Pas ce mois-ci</button>
      </div>
      <p className={cn("m-0 mt-2 lg:text-balance", SOFT)}>{painted ? PRIVATE : "À partir de deux, le groupe se forme. D'ici là, votre oui reste privé."}</p>
      {error && <p role="alert" className="m-0 mt-2 text-base text-destructive">{error} <Link to="/profile" className={LINK}>Ouvrir mon profil</Link></p>}
    </div>
  );
}

export default function OutingStop({ space }: { space: "owner" | "sitter" }) {
  const { idea: read } = usePerronIdea();
  const [another, setAnother] = useState(false);
  const { busy, error, otherDay, decline } = useOutingGestures(space);
  if (!isStop(read)) return null;
  const idea = another && read.state === "waiting" && read.next ? read.next : read;
  const art = FAMILY_ART[familyOf(idea.activity).key];

  if (idea.state === "ask") {
    return (
      <Stop testId="home2-outing" leaf={<Leaf month={idea.month} />} art={art} title={`${isNamedActivity(idea.activity) ? activityVerb(idea.activity) : ""}, ça vous tente\u00a0?`} sub={askLine(idea)}>
        <OutingAnswer idea={idea} space={space} className="mt-3" />
      </Stop>
    );
  }
  if (idea.state === "outing") {
    const o = idea.outing;
    return (
      <Stop testId="home2-outing" leaf={<Leaf date={parisYmd(o.starts_at)} />} art={art} title={o.title} sub={`${when(o.starts_at)}. Rendez-vous : ${o.meeting}.`} note={`${count(o.left, "place à prendre", "places à prendre")}`}>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
          <Button asChild size="lg" variant="outline" className="border-primary text-[17px] text-primary"><Link to={outingPath(o.slug)} onClick={() => trackHome(space, "sortie_je_viens")}>Je viens</Link></Button>
          <button type="button" className={QUIET} disabled={busy} onClick={() => void otherDay(idea)}>Un autre jour</button>
          <button type="button" className={QUIET} disabled={busy} onClick={() => void decline(idea)}>Pas ce mois-ci</button>
        </div>
        {error && <p role="alert" className="m-0 mt-2 text-base text-destructive">{error}</p>}
      </Stop>
    );
  }
  if (idea.state === "waiting") {
    return (
      <Stop testId="home2-outing" leaf={<Leaf month={idea.month} muted />} art={art} title={`C'est noté pour ${monthName(idea.month)}.`} sub={`${idea.title}. On vous prévient dès qu'une deuxième personne dit oui.`}>
        <span className="mt-1 flex flex-wrap gap-x-6">
          <Link to={`/perron/${idea.slug}`} onClick={() => trackHome(space, "sortie_attente")} className={LINK}>Voir ou changer d'avis</Link>
          {idea.next && isNamedActivity(idea.next.activity) && <button type="button" className={LINK} onClick={() => { trackHome(space, "sortie_autre_idee"); setAnother(true); }}>Une autre idée</button>}
        </span>
      </Stop>
    );
  }
  const dated = idea.status === "dated" && !!idea.starts_at;
  const { text, open } = roomLine(idea);
  return (
    <Stop testId="home2-outing" leaf={<Leaf date={dated ? parisYmd(idea.starts_at!) : null} month={idea.month} />} art={art} title={idea.title} sub={dated ? `${when(idea.starts_at!)}. ${text}` : text} note={dated ? null : `Vous êtes ${count(idea.people.length + 1, "", "").trim().toLowerCase()}`}>
      <Button asChild size="lg" variant="outline" className="mt-3 self-start border-primary text-[17px] text-primary"><Link to={`/perron/${idea.slug}`} onClick={() => trackHome(space, "sortie_entrer")}>{open}</Link></Button>
    </Stop>
  );
}
