/**
 * La proposition de sortie du tableau de bord, pour les gardiens comme pour les propriétaires (lot PER3), refaite par le
 * lot PER5 : une question tirée des goûts du profil, et le chemin d'un groupe toujours visible à côté. Sans goût ou
 * sans commune, le bloc demande ce qui manque. Éteint avec le drapeau « perrons ».
 */
import { lazy, Suspense, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { perronIdeaKey, usePerronIdea } from "@/hooks/usePerronIdea";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "@/lib/router-compat";
import { EYEBROW, SOFT, trackHome } from "@/components/home2/parts";
import { FAMILY_ART, LINK } from "@/components/perrons/PerronUI";
import PerronPath from "@/components/perrons/PerronPath";
import { joinGroup, sayOtherDay, sayYes } from "@/lib/perronsData";
import { declineIdea } from "@/lib/perronRoomData";
import { TASTES_PATH, askLine, nameOf, type AskIdea, type Idea } from "@/lib/perronRoom";
import { activityVerb, count, familyOf, isNamedActivity, monthName, refusalText } from "@/lib/perrons";
import { useMyProfile } from "@/lib/myProfile";
import { parisDate } from "@/lib/calendarDate";
import type { OutingCategory } from "@/lib/outings";
import { outingDateLabel, outingPath } from "@/lib/outings";
import { cn } from "@/lib/utils";
import lavis from "@/assets/sorties/lavis-240.webp";

const PerronTastes = lazy(() => import("@/components/perrons/PerronTastes"));

type Answer = { ok: boolean; reason?: string; state?: string; slug?: string };

export default function PerronInvite({ space, askPlace = true }: { space: "owner" | "sitter"; /** Faux quand le haut de l'écran demande déjà la ville. */ askPlace?: boolean }) {
  const { user } = useAuth();
  const { idea: read, shown } = usePerronIdea();
  const { data: profile } = useMyProfile(user?.id);
  const client = useQueryClient();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [another, setAnother] = useState(false);
  if (!read || !shown) return null;
  // « Une autre idée » : l'envie en attente cède la place à la question suivante.
  const idea: Idea = another && read.state === "waiting" && read.next ? read.next : read;
  if (idea.state === "none" && idea.why === "place" && !askPlace) return null;

  const reload = () => client.invalidateQueries({ queryKey: perronIdeaKey(user?.id) });
  const act = async (go: () => Promise<Answer>, after?: (r: Answer) => void) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const r = await go();
    setBusy(false);
    if (!r.ok) { setError(refusalText(r.reason)); return; }
    after?.(r);
    await reload();
    setAnother(false);
  };
  const yes = (i: AskIdea) => {
    trackHome(space, "sortie_oui");
    const enter = (r: Answer) => { if ((r.state === "opened" || r.state === "joined") && r.slug) navigate(`/perron/${r.slug}`); };
    if (i.perron) return act(() => joinGroup(i.perron!), enter);
    return act(() => sayYes({ category: i.category as OutingCategory, activity: i.activity, month: i.month }) as Promise<Answer>, enter);
  };
  const decline = (i: AskIdea) => { trackHome(space, "sortie_non"); return act(() => declineIdea(i.activity, i.month)); };
  const otherDay = (i: AskIdea) => {
    trackHome(space, "sortie_autre_jour");
    return act(() => sayOtherDay({ category: i.category as OutingCategory, activity: i.activity, month: i.month }), (r) => { if (r.slug && r.state !== "waiting") navigate(`/perron/${r.slug}`); });
  };

  const me = { first_name: (profile?.first_name as string | null | undefined) ?? user?.firstName ?? null, avatar_url: (profile?.avatar_url as string | null | undefined) ?? null };
  let eyebrow: string;
  let title: string;
  let text: string;
  let gestures: ReactNode;
  let path: ReactNode = <PerronPath done={0} me={me} />;

  if (idea.state === "none") {
    eyebrow = "Des sorties près de chez vous";
    if (idea.why === "tastes") {
      title = "Qu'est-ce que vous aimez\u00a0?";
      text = "On vous propose une sortie avec des membres qui ont les mêmes goûts.";
      gestures = <Suspense fallback={<span aria-hidden="true" className="block h-[330px] lg:h-[190px]" />}><PerronTastes onSaved={() => { trackHome(space, "sortie_gouts"); return reload(); }} onAll={() => trackHome(space, "sortie_tous_gouts")} /></Suspense>;
    } else {
      title = "Vous habitez où\u00a0?";
      text = "Avec votre commune, on vous propose des sorties à 30\u00a0km au plus.";
      gestures = <Button asChild size="lg" className="text-lg"><Link to="/profile?focus=postal_code" onClick={() => trackHome(space, "sortie_commune")}>Ajouter ma commune</Link></Button>;
    }
  } else if (idea.state === "outing") {
    const o = idea.outing;
    eyebrow = "Une sortie selon vos goûts";
    title = `${outingDateLabel(o.starts_at).replace(/(\d+) h/, "$1\u00a0h").replace(/h (\d+)/, "h\u00a0$1")}, ça vous tente\u00a0?`;
    text = `${o.title}. Rendez-vous : ${o.meeting}. ${count(o.people, "personne y va", "personnes y vont")}, ${count(o.left, "place à prendre", "places à prendre").toLowerCase()}.`;
    path = null;
    gestures = (
      <>
        <Button asChild size="lg" className="min-w-[132px] text-lg"><Link to={outingPath(o.slug)} onClick={() => trackHome(space, "sortie_je_viens")}>Je viens</Link></Button>
        <Button type="button" size="lg" variant="outline" className="text-base" disabled={busy} onClick={() => void otherDay(idea)}>Un autre jour</Button>
        <button type="button" className={LINK} disabled={busy} onClick={() => void decline(idea)}>Pas ce mois-ci</button>
      </>
    );
  } else if (idea.state === "ask") {
    eyebrow = "Une sortie selon vos goûts";
    title = `${isNamedActivity(idea.activity) ? activityVerb(idea.activity) : ""} en ${monthName(idea.month)}, ça vous tente\u00a0?`;
    text = askLine(idea);
    gestures = (
      <>
        <Button type="button" size="lg" className="min-w-[132px] text-lg" disabled={busy} aria-busy={busy || undefined} onClick={() => void yes(idea)}>Oui</Button>
        <Button type="button" size="lg" variant="outline" className="text-base" disabled={busy} onClick={() => void decline(idea)}>Pas ce mois-ci</Button>
      </>
    );
  } else if (idea.state === "waiting") {
    eyebrow = idea.title;
    title = `C'est noté pour ${monthName(idea.month)}.`;
    text = "On vous prévient dès qu'une deuxième personne dit oui.";
    path = <PerronPath done={1} me={me} />;
    gestures = (
      <span className="flex flex-wrap gap-x-6">
        <Link to={`/perron/${idea.slug}`} onClick={() => trackHome(space, "sortie_attente")} className={LINK}>Voir ou changer d'avis</Link>
        {idea.next && isNamedActivity(idea.next.activity) && <button type="button" className={LINK} onClick={() => { trackHome(space, "sortie_autre_idee"); setAnother(true); }}>Une autre idée</button>}
      </span>
    );
  } else {
    const dated = idea.status === "dated" && !!idea.starts_at;
    eyebrow = idea.title;
    title = dated ? outingDateLabel(idea.starts_at!) : `Vous êtes ${count(idea.people.length + 1, "", "").trim().toLowerCase()} à vouloir y aller.`;
    text = dated ? `Rendez-vous : ${idea.meeting}.` : idea.turn === "meeting" ? "À vous de fixer le rendez-vous."
      : idea.turn === "days" ? (idea.people.length === 1 ? `Dites à ${nameOf(idea.people[0])} quels jours vous vont.` : "Dites aux autres quels jours vous vont.")
        : idea.needs_me ? "Le groupe attend votre réponse." : "Vos jours sont donnés, le groupe choisit.";
    const open = dated ? "Voir le rendez-vous" : idea.turn === "meeting" ? "Fixer le rendez-vous" : idea.turn === "days" ? "Choisir mes jours" : idea.needs_me ? "Entrer et répondre" : "Voir le groupe";
    path = <PerronPath done={dated ? 3 : 2} me={me} others={idea.people} day={dated ? parisDate(idea.starts_at!).getDate() : null} />;
    gestures = <Button asChild size="lg" className="min-w-[160px] text-lg"><Link to={`/perron/${idea.slug}`} onClick={() => trackHome(space, "sortie_entrer")}>{open}</Link></Button>;
  }

  const rule = idea.state === "ask" || idea.state === "none";
  return (
    <section aria-label="Une sortie près de chez vous" data-testid="perron-invite" data-state={idea.state}
      className={cn("mt-9 border-t border-border pt-7 lg:mt-12 lg:pt-10", path && "lg:grid lg:grid-cols-[minmax(0,1fr)_372px] lg:items-center lg:gap-12")}>
      <div className={cn("min-w-0", idea.state !== "none" && "lg:flex lg:items-center lg:gap-10")}>
        {idea.state !== "none" && (
          <span aria-hidden="true" className="relative mx-auto flex h-[176px] w-[230px] shrink-0 items-center justify-center lg:mx-0 lg:h-[230px] lg:w-[250px]">
            <img src={lavis} alt="" loading="lazy" className="absolute inset-0 h-full w-full dark:opacity-20" />
            <img src={FAMILY_ART[familyOf(idea.activity).key]} alt="" loading="lazy" className="relative h-[84%] max-w-[90%] object-contain" />
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col items-start">
          <p className={cn("m-0 mt-3 lg:mt-0", EYEBROW)}>{eyebrow}</p>
          <h2 className="m-0 mt-1 font-heading text-[27px] font-semibold leading-tight [text-wrap:balance] lg:text-[32px]">{title}</h2>
          <p className="m-0 mt-2 max-w-xl text-[17px] leading-relaxed text-foreground/80">{text}</p>
          {idea.state === "none" && idea.why === "tastes" ? gestures : <div className="mt-5 flex flex-wrap items-center gap-3">{gestures}</div>}
          {error && <p role="alert" className="m-0 mt-2 text-base text-destructive">{error} <Link to="/profile" className={LINK}>Ouvrir mon profil</Link></p>}
        </div>
      </div>
      {path && (
        <div className="mt-7 lg:mt-0 lg:border-l lg:border-border lg:pl-10">
          {path}
          {rule && (
            <p className={cn("m-0 mt-4", SOFT)}>
              À 30&nbsp;km au plus. Votre oui reste privé tant que personne d'autre n'a dit oui.
              {idea.state === "ask" && <> <Link to={TASTES_PATH} onClick={() => trackHome(space, "sortie_changer_gouts")} className="whitespace-nowrap font-semibold text-primary underline underline-offset-4">Changer mes goûts</Link></>}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
